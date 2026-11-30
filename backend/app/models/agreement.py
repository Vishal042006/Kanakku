from datetime import datetime, timezone
from sqlalchemy import Column, String, Integer, DateTime, Text, JSON, Boolean, ForeignKey
from sqlalchemy.orm import relationship
from app.database import Base

def utc_now():
    return datetime.now(timezone.utc)

class ServiceAgreement(Base):
    __tablename__ = "service_agreements"

    id = Column(String, primary_key=True, index=True)
    provider_name = Column(String, nullable=False)
    provider_phone = Column(String, nullable=True)
    category = Column(String, nullable=False)
    repair_summary = Column(Text, nullable=False)
    agreed_amount = Column(Integer, nullable=False)
    
    labour_included = Column(Boolean, default=True)
    materials_included = Column(Boolean, default=True)
    materials_cost = Column(Integer, nullable=True)
    labour_cost = Column(Integer, nullable=True)
    
    date = Column(String, nullable=False) # YYYY-MM-DD
    warranty_period = Column(String, nullable=True) # e.g. "3 months", "6 months", "No warranty"
    status = Column(String, default="agreed") # agreed, in_progress, completed, disputed
    notes = Column(Text, nullable=True)
    
    created_at = Column(DateTime, default=utc_now)
    updated_at = Column(DateTime, default=utc_now, onupdate=utc_now)

    bill_comparisons = relationship("BillComparison", back_populates="agreement", cascade="all, delete-orphan")

class BillComparison(Base):
    __tablename__ = "bill_comparisons"

    id = Column(String, primary_key=True, index=True)
    agreement_id = Column(String, ForeignKey("service_agreements.id"), nullable=False, index=True)
    
    final_amount = Column(Integer, nullable=False)
    difference = Column(Integer, nullable=False) # final_amount - agreed_amount
    bill_image_url = Column(String, nullable=True)
    
    line_items = Column(JSON, nullable=True)
    discrepancies = Column(JSON, nullable=True) # list of identified discrepancies
    verdict = Column(String, nullable=False) # matches_agreement, minor_variance, significant_discrepancy
    notes = Column(Text, nullable=True)
    
    created_at = Column(DateTime, default=utc_now)

    agreement = relationship("ServiceAgreement", back_populates="bill_comparisons")
