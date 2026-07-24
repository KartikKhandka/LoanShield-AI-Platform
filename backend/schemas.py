from typing import List, Literal, Optional, Dict
from pydantic import BaseModel, Field

RiskCategory = Literal["Low Risk", "Medium Risk", "High Risk"]


class BorrowerProfile(BaseModel):
    borrower_id: Optional[str] = Field(None, description="Unique borrower identifier")
    first_name: Optional[str] = Field(None, description="Borrower first name")
    last_name: Optional[str] = Field(None, description="Borrower last name")
    loan_amount: float
    annual_income: float
    employment_length_years: float
    credit_score: int
    outstanding_balance: float = 0.0
    debt_to_income_ratio: float
    open_accounts: int
    payment_history_score: float
    loan_term_months: int
    interest_rate: float
    delinquency_count: int = 0
    home_ownership: Optional[str] = "RENT"
    purpose: Optional[str] = "debt_consolidation"


class PredictionResponse(BaseModel):
    default_probability: float
    risk_category: RiskCategory
    explanation: str


class RecoveryPlanResponse(BaseModel):
    risk_category: RiskCategory
    recommended_actions: List[str]
    rationale: str
    
    # v2 Enterprise Fields (Optional for backward compatibility)
    executive_summary: Optional[str] = None
    borrower_persona: Optional[str] = None
    recovery_priority: Optional[dict] = None
    best_next_action: Optional[str] = None
    shap_factors: Optional[list] = None
    recovery_cost_vs_expected: Optional[dict] = None
    ai_confidence: Optional[dict] = None
    suggested_offer: Optional[list] = None
    risk_trend: Optional[str] = None
    historical_borrowers: Optional[dict] = None
    ai_collection_notes: Optional[str] = None
    channel_effectiveness: Optional[list] = None
    escalation_risk: Optional[dict] = None
    recovery_progress: Optional[dict] = None
    collection_timeline: Optional[list] = None


class MessageRequest(BaseModel):
    profile: BorrowerProfile
    recovery_strategy: List[str]


class MessageResponse(BaseModel):
    messages: dict


class ModelPerformance(BaseModel):
    accuracy: float = 0.0
    precision: float = 0.0
    recall: float = 0.0
    f1_score: float = 0.0
    roc_auc: float = 0.0


class DashboardMetricsResponse(BaseModel):
    total_borrowers: int
    high_risk_count: int
    medium_risk_count: int
    low_risk_count: int
    default_rate: float
    average_credit_score: float
    total_loan_portfolio: float
    risk_distribution: dict
    model_performance: ModelPerformance
    executive_summary: str
    probability_histogram: list
    monthly_recovery_performance: list
    avg_loan_amount: float
    estimated_recovery_success_rate: float
    credit_score_distribution: list
    loan_portfolio_distribution: list

class AuditLogEntry(BaseModel):
    id: str
    timestamp: str
    action: str
    user: str
    status: str


class RiskTrendPoint(BaseModel):
    month: str
    high_risk: int
    medium_risk: int
    low_risk: int


class RiskTrendResponse(BaseModel):
    trend: List[RiskTrendPoint]


class BorrowerSummary(BaseModel):
    id: int
    borrower_id: Optional[str]
    first_name: Optional[str]
    last_name: Optional[str]
    loan_amount: float
    credit_score: int
    outstanding_balance: float = 0.0
    risk_category: Optional[str] = None
    default_probability: Optional[float] = None
    created_at: Optional[str] = None


class BorrowerListResponse(BaseModel):
    borrowers: List[BorrowerSummary]
    total: int
    page: int
    page_size: int


class BatchPredictRequest(BaseModel):
    profiles: List[BorrowerProfile]


class BatchPredictResponse(BaseModel):
    results: List[PredictionResponse]
    summary: dict


class FullAnalysisResponse(BaseModel):
    prediction: PredictionResponse
    recovery: RecoveryPlanResponse
    messages: dict
