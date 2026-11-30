from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, Float, DateTime, Text, JSON, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

def utc_now():
    return datetime.now(timezone.utc)

class PriceBenchmark(Base):
    __tablename__ = "price_benchmarks"

    id = Column(String, primary_key=True, index=True)
    category = Column(String, nullable=False, index=True) # plumbing, electrical, ac_refrigeration, etc.
    subcategory = Column(String, nullable=True)
    repair_type = Column(String, nullable=False, index=True) # kitchen_sink_waste_pipe, etc.
    name = Column(String, nullable=False) # Human-readable title
    description = Column(Text, nullable=True)
    
    parts_cost_min = Column(Integer, nullable=False, default=0)
    parts_cost_max = Column(Integer, nullable=False, default=0)
    labour_min = Column(Integer, nullable=False, default=0)
    labour_max = Column(Integer, nullable=False, default=0)
    
    typical_range_min = Column(Integer, nullable=False)
    typical_range_max = Column(Integer, nullable=False)
    
    confidence = Column(String, nullable=False, default="high") # high, medium, low
    source_name = Column(String, nullable=False) # e.g. "Urban Company / Hardware Retail Index 2026"
    source_type = Column(String, nullable=False, default="verified") # verified, published, community, ai_estimated
    city_tier = Column(String, default="Tier 1 & 2 Metro")
    notes = Column(Text, nullable=True)
    last_updated = Column(DateTime, default=utc_now)

class ServiceAnalysis(Base):
    __tablename__ = "service_analyses"

    id = Column(String, primary_key=True, index=True)
    conversation_id = Column(String, ForeignKey("conversations.id"), nullable=True, index=True)
    
    category = Column(String, nullable=False)
    repair_type = Column(String, nullable=False)
    problem_description = Column(Text, nullable=False)
    technician_recommendation = Column(Text, nullable=False)
    
    quoted_amount = Column(Integer, nullable=False)
    labour_charges = Column(Integer, nullable=True)
    material_charges = Column(Integer, nullable=True)
    
    indicative_low = Column(Integer, nullable=False)
    indicative_typical = Column(Integer, nullable=False)
    indicative_high = Column(Integer, nullable=False)
    
    price_classification = Column(String, nullable=False) # within_range, above_range, below_range, insufficient_data
    price_difference = Column(Integer, nullable=False, default=0) # positive if above range, negative if below
    
    explanation = Column(Text, nullable=False)
    necessity_assessment = Column(Text, nullable=True)
    questions_to_ask = Column(JSON, nullable=True)
    alternatives = Column(JSON, nullable=True)
    
    source_name = Column(String, nullable=False)
    source_type = Column(String, default="verified")
    confidence = Column(String, default="high")
    
    created_at = Column(DateTime, default=utc_now)

    conversation = relationship("Conversation", back_populates="analyses")
