import uuid
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models.pricing import PriceBenchmark, ServiceAnalysis
from app.schemas.pricing import (
    PriceBenchmarkResponse, ServiceAnalysisRequest, ServiceAnalysisResponse
)
from app.services.pricing_engine import pricing_engine
from app.services.repair_explainer import repair_explainer

router = APIRouter(prefix="/api/pricing", tags=["pricing"])

@router.get("/benchmarks", response_model=list[PriceBenchmarkResponse])
async def list_benchmarks(
    category: str = Query(None, description="Filter by category"),
    search: str = Query(None, description="Search keyword in name or description"),
    db: AsyncSession = Depends(get_db)
):
    stmt = select(PriceBenchmark)
    if category:
        stmt = stmt.where(PriceBenchmark.category == category)
    if search:
        search_fmt = f"%{search.lower()}%"
        stmt = stmt.where(
            (PriceBenchmark.name.ilike(search_fmt)) |
            (PriceBenchmark.description.ilike(search_fmt)) |
            (PriceBenchmark.repair_type.ilike(search_fmt))
        )
    stmt = stmt.order_by(PriceBenchmark.category, PriceBenchmark.name)
    res = await db.execute(stmt)
    return res.scalars().all()

@router.get("/benchmarks/{benchmark_id}", response_model=PriceBenchmarkResponse)
async def get_benchmark(benchmark_id: str, db: AsyncSession = Depends(get_db)):
    stmt = select(PriceBenchmark).where(PriceBenchmark.id == benchmark_id)
    res = await db.execute(stmt)
    item = res.scalar_one_or_none()
    if not item:
        raise HTTPException(status_code=404, detail="Benchmark not found")
    return item

@router.post("/analyze", response_model=ServiceAnalysisResponse)
async def analyze_quotation(req: ServiceAnalysisRequest, db: AsyncSession = Depends(get_db)):
    evaluation = await pricing_engine.evaluate_quote(
        session=db,
        category=req.category,
        repair_type=req.repair_type,
        quoted_amount=req.quoted_amount,
        city=req.city or "Chennai"
    )

    explanation_data = repair_explainer.explain_repair(
        category=req.category,
        repair_type=req.repair_type,
        problem_description=req.problem_description,
        technician_recommendation=req.technician_recommendation,
        quoted_amount=req.quoted_amount,
        pricing_data=evaluation
    )

    analysis_id = f"analysis_{uuid.uuid4().hex[:12]}"
    analysis = ServiceAnalysis(
        id=analysis_id,
        conversation_id=req.conversation_id,
        category=req.category,
        repair_type=req.repair_type,
        problem_description=req.problem_description,
        technician_recommendation=req.technician_recommendation,
        quoted_amount=req.quoted_amount,
        labour_charges=req.labour_charges,
        material_charges=req.material_charges,
        indicative_low=evaluation["indicative_low"],
        indicative_typical=evaluation["indicative_typical"],
        indicative_high=evaluation["indicative_high"],
        price_classification=evaluation["classification"],
        price_difference=evaluation["price_difference"],
        explanation=evaluation["explanation"],
        necessity_assessment=explanation_data["necessity_assessment"],
        questions_to_ask=explanation_data["questions_to_ask"],
        alternatives=explanation_data["alternatives"],
        source_name=evaluation["source_name"],
        source_type=evaluation["source_type"],
        confidence=evaluation["confidence"]
    )
    db.add(analysis)
    await db.commit()
    await db.refresh(analysis)

    return ServiceAnalysisResponse(
        id=analysis.id,
        conversation_id=analysis.conversation_id,
        category=analysis.category,
        repair_type=analysis.repair_type,
        problem_description=analysis.problem_description,
        technician_recommendation=analysis.technician_recommendation,
        quoted_amount=analysis.quoted_amount,
        labour_charges=analysis.labour_charges,
        material_charges=analysis.material_charges,
        indicative_low=analysis.indicative_low,
        indicative_typical=analysis.indicative_typical,
        indicative_high=analysis.indicative_high,
        parts_cost_min=evaluation["parts_cost_min"],
        parts_cost_max=evaluation["parts_cost_max"],
        labour_cost_min=evaluation["labour_cost_min"],
        labour_cost_max=evaluation["labour_cost_max"],
        price_classification=analysis.price_classification,
        price_difference=analysis.price_difference,
        explanation=analysis.explanation,
        necessity_assessment=analysis.necessity_assessment,
        questions_to_ask=analysis.questions_to_ask or [],
        alternatives=analysis.alternatives or [],
        source_name=analysis.source_name,
        source_type=analysis.source_type,
        confidence=analysis.confidence,
        created_at=analysis.created_at
    )
