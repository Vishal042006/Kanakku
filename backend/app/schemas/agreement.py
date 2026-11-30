from datetime import datetime
from typing import Optional, Any
from pydantic import BaseModel, ConfigDict

class ServiceAgreementCreate(BaseModel):
    provider_name: str
    provider_phone: Optional[str] = None
    category: str
    repair_summary: str
    agreed_amount: int
    labour_included: bool = True
    materials_included: bool = True
    materials_cost: Optional[int] = None
    labour_cost: Optional[int] = None
    date: str
    warranty_period: Optional[str] = "None"
    notes: Optional[str] = None

class ServiceAgreementUpdate(BaseModel):
    provider_name: Optional[str] = None
    provider_phone: Optional[str] = None
    agreed_amount: Optional[int] = None
    status: Optional[str] = None
    warranty_period: Optional[str] = None
    notes: Optional[str] = None

class ServiceAgreementResponse(BaseModel):
    id: str
    provider_name: str
    provider_phone: Optional[str] = None
    category: str
    repair_summary: str
    agreed_amount: int
    labour_included: bool
    materials_included: bool
    materials_cost: Optional[int] = None
    labour_cost: Optional[int] = None
    date: str
    warranty_period: Optional[str] = None
    status: str
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime

    model_config = ConfigDict(from_attributes=True)

class BillComparisonRequest(BaseModel):
    agreement_id: str
    final_amount: int
    bill_image_base64: Optional[str] = None
    line_items: Optional[list[dict[str, Any]]] = None
    notes: Optional[str] = None

class BillComparisonResponse(BaseModel):
    id: str
    agreement_id: str
    final_amount: int
    agreed_amount: int
    difference: int
    verdict: str # matches_agreement | minor_variance | significant_discrepancy
    discrepancies: list[str] = []
    line_items: list[dict[str, Any]] = []
    notes: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
