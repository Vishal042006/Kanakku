from datetime import datetime
from typing import Optional, Any
from pydantic import BaseModel, ConfigDict

class ExtractedServiceDetails(BaseModel):
    category: str
    appliance: Optional[str] = None
    repair_type: str
    problem_description: str
    technician_recommendation: str
    quoted_amount: Optional[int] = None
    labour_charges: Optional[int] = None
    material_charges: Optional[int] = None
    labour_included: bool = True
    location: Optional[str] = None
    urgency: Optional[str] = "normal"
    missing_information: list[str] = []

class PriceBenchmarkResponse(BaseModel):
    id: str
    category: str
    subcategory: Optional[str] = None
    repair_type: str
    name: str
    description: Optional[str] = None
    parts_cost_min: int
    parts_cost_max: int
    labour_min: int
    labour_max: int
    typical_range_min: int
    typical_range_max: int
    confidence: str
    source_name: str
    source_type: str
    city_tier: str
    notes: Optional[str] = None
    last_updated: datetime

    model_config = ConfigDict(from_attributes=True)

class ServiceAnalysisRequest(BaseModel):
    conversation_id: Optional[str] = None
    category: str
    repair_type: str
    problem_description: str
    technician_recommendation: str
    quoted_amount: int
    labour_charges: Optional[int] = None
    material_charges: Optional[int] = None
    city: Optional[str] = "Chennai"
    user_notes: Optional[str] = None

class ServiceAnalysisResponse(BaseModel):
    id: str
    conversation_id: Optional[str] = None
    category: str
    repair_type: str
    problem_description: str
    technician_recommendation: str
    quoted_amount: int
    labour_charges: Optional[int] = None
    material_charges: Optional[int] = None
    indicative_low: int
    indicative_typical: int
    indicative_high: int
    parts_cost_min: int
    parts_cost_max: int
    labour_cost_min: int
    labour_cost_max: int
    price_classification: str # within_range | above_range | below_range | insufficient_data
    price_difference: int
    explanation: str
    necessity_assessment: str
    questions_to_ask: list[str] = []
    alternatives: list[str] = []
    source_name: str
    source_type: str
    confidence: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
