import uuid
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.database import get_db
from app.models.agreement import ServiceAgreement, BillComparison
from app.schemas.agreement import (
    ServiceAgreementCreate, ServiceAgreementUpdate, ServiceAgreementResponse,
    BillComparisonRequest, BillComparisonResponse
)
from app.services.bill_comparator import bill_comparator

router = APIRouter(prefix="/api/agreements", tags=["agreements"])

@router.post("", response_model=ServiceAgreementResponse)
async def create_agreement(req: ServiceAgreementCreate, db: AsyncSession = Depends(get_db)):
    agreement_id = f"agr_{uuid.uuid4().hex[:12]}"
    agreement = ServiceAgreement(
        id=agreement_id,
        provider_name=req.provider_name,
        provider_phone=req.provider_phone,
        category=req.category,
        repair_summary=req.repair_summary,
        agreed_amount=req.agreed_amount,
        labour_included=req.labour_included,
        materials_included=req.materials_included,
        materials_cost=req.materials_cost,
        labour_cost=req.labour_cost,
        date=req.date,
        warranty_period=req.warranty_period or "None",
        notes=req.notes
    )
    db.add(agreement)
    await db.commit()
    await db.refresh(agreement)
    return agreement

@router.get("", response_model=list[ServiceAgreementResponse])
async def list_agreements(db: AsyncSession = Depends(get_db)):
    stmt = select(ServiceAgreement).order_by(ServiceAgreement.created_at.desc())
    res = await db.execute(stmt)
    return res.scalars().all()

@router.get("/{agr_id}", response_model=ServiceAgreementResponse)
async def get_agreement(agr_id: str, db: AsyncSession = Depends(get_db)):
    stmt = select(ServiceAgreement).where(ServiceAgreement.id == agr_id)
    res = await db.execute(stmt)
    agr = res.scalar_one_or_none()
    if not agr:
        raise HTTPException(status_code=404, detail="Agreement not found")
    return agr

@router.put("/{agr_id}", response_model=ServiceAgreementResponse)
async def update_agreement(agr_id: str, req: ServiceAgreementUpdate, db: AsyncSession = Depends(get_db)):
    stmt = select(ServiceAgreement).where(ServiceAgreement.id == agr_id)
    res = await db.execute(stmt)
    agr = res.scalar_one_or_none()
    if not agr:
        raise HTTPException(status_code=404, detail="Agreement not found")
    
    update_data = req.model_dump(exclude_unset=True)
    for field, val in update_data.items():
        setattr(agr, field, val)
        
    await db.commit()
    await db.refresh(agr)
    return agr

@router.delete("/{agr_id}")
async def delete_agreement(agr_id: str, db: AsyncSession = Depends(get_db)):
    stmt = select(ServiceAgreement).where(ServiceAgreement.id == agr_id)
    res = await db.execute(stmt)
    agr = res.scalar_one_or_none()
    if not agr:
        raise HTTPException(status_code=404, detail="Agreement not found")
    await db.delete(agr)
    await db.commit()
    return {"ok": True, "message": "Agreement deleted"}

@router.post("/compare-bill", response_model=BillComparisonResponse)
async def compare_final_bill(req: BillComparisonRequest, db: AsyncSession = Depends(get_db)):
    stmt = select(ServiceAgreement).where(ServiceAgreement.id == req.agreement_id)
    res = await db.execute(stmt)
    agr = res.scalar_one_or_none()
    if not agr:
        raise HTTPException(status_code=404, detail="Service agreement not found")

    result = bill_comparator.compare_bill(
        agreed_amount=agr.agreed_amount,
        final_amount=req.final_amount,
        line_items=req.line_items
    )

    comp_id = f"bill_{uuid.uuid4().hex[:12]}"
    bill_record = BillComparison(
        id=comp_id,
        agreement_id=agr.id,
        final_amount=req.final_amount,
        difference=result["difference"],
        bill_image_url=req.bill_image_base64[:50] if req.bill_image_base64 else None,
        line_items=req.line_items or [],
        discrepancies=result["discrepancies"],
        verdict=result["verdict"],
        notes=req.notes or result["explanation"]
    )
    db.add(bill_record)
    
    # Update agreement status
    if result["verdict"] == "significant_discrepancy":
        agr.status = "disputed"
    else:
        agr.status = "completed"
        
    await db.commit()
    await db.refresh(bill_record)

    return BillComparisonResponse(
        id=bill_record.id,
        agreement_id=agr.id,
        final_amount=bill_record.final_amount,
        agreed_amount=agr.agreed_amount,
        difference=bill_record.difference,
        verdict=bill_record.verdict,
        discrepancies=bill_record.discrepancies or [],
        line_items=bill_record.line_items or [],
        notes=bill_record.notes,
        created_at=bill_record.created_at
    )
