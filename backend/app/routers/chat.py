import uuid
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models.conversation import Conversation, Message
from app.models.pricing import ServiceAnalysis
from app.schemas.conversation import (
    ConversationCreate, ConversationResponse, MessageCreate, MessageResponse,
    ChatQueryRequest, ChatQueryResponse
)
from app.schemas.pricing import ServiceAnalysisResponse
from app.services.ai_extractor import ai_extractor
from app.services.pricing_engine import pricing_engine
from app.services.repair_explainer import repair_explainer

router = APIRouter(prefix="/api/chat", tags=["chat"])

@router.post("/query", response_model=ChatQueryResponse)
async def process_chat_query(req: ChatQueryRequest, db: AsyncSession = Depends(get_db)):
    # 1. Get or create conversation
    conv_id = req.conversation_id
    if not conv_id:
        conv_id = f"conv_{uuid.uuid4().hex[:12]}"
        conversation = Conversation(
            id=conv_id,
            title=req.message[:40] + ("..." if len(req.message) > 40 else ""),
            language=req.language,
            city=req.city or "Chennai"
        )
        db.add(conversation)
        await db.commit()
    else:
        stmt = select(Conversation).where(Conversation.id == conv_id)
        res = await db.execute(stmt)
        conversation = res.scalar_one_or_none()
        if not conversation:
            conversation = Conversation(
                id=conv_id,
                title=req.message[:40] + ("..." if len(req.message) > 40 else ""),
                language=req.language,
                city=req.city or "Chennai"
            )
            db.add(conversation)
            await db.commit()

    # 2. Save user message
    user_msg_id = f"msg_{uuid.uuid4().hex[:12]}"
    user_msg = Message(
        id=user_msg_id,
        conversation_id=conv_id,
        sender="user",
        content=req.message
    )
    db.add(user_msg)
    await db.commit()

    # 3. Retrieve conversation history for contextual extraction
    history_stmt = select(Message).where(Message.conversation_id == conv_id).order_by(Message.created_at)
    history_res = await db.execute(history_stmt)
    history_messages = [
        {"sender": m.sender, "content": m.content} for m in history_res.scalars().all()
    ]

    # 4. Extract structured details
    extracted = await ai_extractor.extract_details(req.message, history_messages)

    needs_followup = False
    followup_q = None
    analysis_data = None

    category = extracted.get("category", "plumbing")
    repair_type = extracted.get("repair_type", "kitchen_sink_waste_pipe")
    quoted_amount = extracted.get("quoted_amount")

    # If quoted price is missing, ask for the amount
    if quoted_amount is None:
        needs_followup = True
        followup_q = (
            "Understood your repair issue. How much is the technician asking or quoting for this job?"
        )
        assistant_content = followup_q
    else:
        # We have the price! Check if this is the first turn and we can offer contextual follow-up or complete evaluation
        pricing_eval = await pricing_engine.evaluate_quote(
            session=db,
            category=category,
            repair_type=repair_type,
            quoted_amount=quoted_amount,
            city=conversation.city or "Chennai"
        )
        
        explanation_data = repair_explainer.explain_repair(
            category=category,
            repair_type=repair_type,
            problem_description=extracted.get("problem_description", "Reported repair issue"),
            technician_recommendation=extracted.get("technician_recommendation", "Component replacement"),
            quoted_amount=quoted_amount,
            pricing_data=pricing_eval
        )

        analysis_id = f"analysis_{uuid.uuid4().hex[:12]}"
        analysis_record = ServiceAnalysis(
            id=analysis_id,
            conversation_id=conv_id,
            category=category,
            repair_type=repair_type,
            problem_description=extracted.get("problem_description", "Repair issue"),
            technician_recommendation=extracted.get("technician_recommendation", "Component replacement"),
            quoted_amount=quoted_amount,
            labour_charges=extracted.get("labour_charges"),
            material_charges=extracted.get("material_charges"),
            indicative_low=pricing_eval["indicative_low"],
            indicative_typical=pricing_eval["indicative_typical"],
            indicative_high=pricing_eval["indicative_high"],
            price_classification=pricing_eval["classification"],
            price_difference=pricing_eval["price_difference"],
            explanation=pricing_eval["explanation"],
            necessity_assessment=explanation_data["necessity_assessment"],
            questions_to_ask=explanation_data["questions_to_ask"],
            alternatives=explanation_data["alternatives"],
            source_name=pricing_eval["source_name"],
            source_type=pricing_eval["source_type"],
            confidence=pricing_eval["confidence"]
        )
        db.add(analysis_record)
        await db.commit()

        analysis_data = {
            "id": analysis_id,
            "conversation_id": conv_id,
            "category": category,
            "repair_type": repair_type,
            "problem_description": extracted.get("problem_description"),
            "technician_recommendation": extracted.get("technician_recommendation"),
            "quoted_amount": quoted_amount,
            "indicative_low": pricing_eval["indicative_low"],
            "indicative_typical": pricing_eval["indicative_typical"],
            "indicative_high": pricing_eval["indicative_high"],
            "parts_cost_min": pricing_eval["parts_cost_min"],
            "parts_cost_max": pricing_eval["parts_cost_max"],
            "labour_cost_min": pricing_eval["labour_cost_min"],
            "labour_cost_max": pricing_eval["labour_cost_max"],
            "price_classification": pricing_eval["classification"],
            "price_difference": pricing_eval["price_difference"],
            "explanation": pricing_eval["explanation"],
            "necessity_assessment": explanation_data["necessity_assessment"],
            "questions_to_ask": explanation_data["questions_to_ask"],
            "alternatives": explanation_data["alternatives"],
            "source_name": pricing_eval["source_name"],
            "source_type": pricing_eval["source_type"],
            "confidence": pricing_eval["confidence"],
            "created_at": analysis_record.created_at.isoformat()
        }

        # Formulate a natural, conversational response for speech synthesis
        status_phrase = ""
        if pricing_eval["classification"] == "above_range":
            status_phrase = f"The quote of ₹{quoted_amount:,} is above our indicative benchmark (₹{pricing_eval['indicative_low']:,} – ₹{pricing_eval['indicative_high']:,}) by about ₹{pricing_eval['price_difference']:,}."
        elif pricing_eval["classification"] == "within_range":
            status_phrase = f"The quote of ₹{quoted_amount:,} is fair and within the typical benchmark of ₹{pricing_eval['indicative_low']:,} – ₹{pricing_eval['indicative_high']:,}."
        else:
            status_phrase = f"The quote is ₹{quoted_amount:,}. We evaluated it against available service records."

        assistant_content = (
            f"Got it. I have analyzed your {category.replace('_', ' ')} inquiry. {status_phrase} "
            f"Check the breakdown report below for key questions you should ask the technician before agreeing."
        )

    # 5. Save assistant response message
    asst_msg_id = f"msg_{uuid.uuid4().hex[:12]}"
    asst_msg = Message(
        id=asst_msg_id,
        conversation_id=conv_id,
        sender="assistant",
        content=assistant_content,
        extracted_data=extracted
    )
    db.add(asst_msg)
    await db.commit()

    return ChatQueryResponse(
        conversation_id=conv_id,
        user_message=MessageResponse(
            id=user_msg.id,
            conversation_id=conv_id,
            sender="user",
            content=user_msg.content,
            audio_url=None,
            extracted_data=None,
            created_at=user_msg.created_at
        ),
        assistant_message=MessageResponse(
            id=asst_msg.id,
            conversation_id=conv_id,
            sender="assistant",
            content=asst_msg.content,
            audio_url=None,
            extracted_data=extracted,
            created_at=asst_msg.created_at
        ),
        extracted_data=extracted,
        needs_followup=needs_followup,
        followup_question=followup_q,
        analysis=analysis_data
    )

@router.get("/conversations", response_model=list[ConversationResponse])
async def list_conversations(db: AsyncSession = Depends(get_db)):
    stmt = select(Conversation).order_by(Conversation.updated_at.desc()).limit(20)
    res = await db.execute(stmt)
    return res.scalars().all()

@router.get("/conversations/{conv_id}", response_model=ConversationResponse)
async def get_conversation(conv_id: str, db: AsyncSession = Depends(get_db)):
    stmt = select(Conversation).where(Conversation.id == conv_id)
    res = await db.execute(stmt)
    conv = res.scalar_one_or_none()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    return conv

@router.delete("/conversations/{conv_id}")
async def delete_conversation(conv_id: str, db: AsyncSession = Depends(get_db)):
    stmt = select(Conversation).where(Conversation.id == conv_id)
    res = await db.execute(stmt)
    conv = res.scalar_one_or_none()
    if not conv:
        raise HTTPException(status_code=404, detail="Conversation not found")
    await db.delete(conv)
    await db.commit()
    return {"ok": True, "message": "Conversation deleted"}
