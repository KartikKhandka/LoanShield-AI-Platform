from sqlalchemy import Column, Integer, String, Float, DateTime, Text
from sqlalchemy.sql import func
from backend.database import Base

class BorrowerProfile(Base):
    __tablename__ = "borrower_profiles"

    id = Column(Integer, primary_key=True, index=True)
    borrower_id = Column(String(64), unique=True, nullable=True)
    first_name = Column(String(100), nullable=True)
    last_name = Column(String(100), nullable=True)
    loan_amount = Column(Float, nullable=False)
    annual_income = Column(Float, nullable=False)
    employment_length_years = Column(Float, nullable=False)
    credit_score = Column(Integer, nullable=False)
    debt_to_income_ratio = Column(Float, nullable=False)
    open_accounts = Column(Integer, nullable=False)
    payment_history_score = Column(Float, nullable=False)
    loan_term_months = Column(Integer, nullable=False)
    interest_rate = Column(Float, nullable=False)
    delinquency_count = Column(Integer, nullable=False, default=0)
    home_ownership = Column(String(50), nullable=True)
    purpose = Column(String(100), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class PredictionRecord(Base):
    __tablename__ = "predictions"

    id = Column(Integer, primary_key=True, index=True)
    borrower_id = Column(String(64), nullable=True)
    default_probability = Column(Float, nullable=False)
    risk_category = Column(String(50), nullable=False)
    explanation = Column(Text, nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class RecoveryRecommendation(Base):
    __tablename__ = "recovery_recommendations"

    id = Column(Integer, primary_key=True, index=True)
    borrower_id = Column(String(64), nullable=True)
    risk_category = Column(String(50), nullable=False)
    recommended_actions = Column(Text, nullable=False)
    rationale = Column(Text, nullable=True)
    full_plan_json = Column(Text, nullable=True)  # Cache of the entire generated plan
    created_at = Column(DateTime(timezone=True), server_default=func.now())

class GeneratedMessage(Base):
    __tablename__ = "generated_messages"

    id = Column(Integer, primary_key=True, index=True)
    borrower_id = Column(String(64), nullable=True)
    channel = Column(String(20), nullable=False)
    message_text = Column(Text, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
