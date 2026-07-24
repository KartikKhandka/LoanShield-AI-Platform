export interface BorrowerProfile {
  id?: number;
  borrower_id?: string;
  first_name: string;
  last_name: string;
  loan_amount: number;
  annual_income: number;
  employment_length_years: number;
  credit_score: number;
  debt_to_income_ratio: number;
  open_accounts: number;
  payment_history_score: number;
  loan_term_months: number;
  interest_rate: number;
  delinquency_count: number;
  home_ownership: string;
  purpose: string;
  outstanding_balance?: number;
  risk_category?: string;
  default_probability?: number;
}

export interface PredictionResponse {
  default_probability: number;
  risk_category: string;
  explanation?: string;
}

export interface RecoveryPlan {
  risk_category: string;
  recommended_actions: string[];
  rationale: string;
  executive_summary: string;
  borrower_persona: string;
  recovery_priority: {
    score: number;
    difficulty: string;
    action_window: string;
  };
  best_next_action: string;
  shap_factors: { feature: string; impact: string; value: number }[];
  recovery_cost_vs_expected: {
    cost: number;
    expected: number;
    roi: string;
  };
  ai_confidence: {
    score: string;
    reason: string;
  };
  suggested_offer: string[];
  risk_trend: string;
  historical_borrowers: {
    count: number;
    success_rate: string;
    avg_recovery_days: number;
  };
  ai_collection_notes: string;
  channel_effectiveness: { channel: string; rate: string }[];
  escalation_risk: { level: string; days: string };
  recovery_progress: { percentage: number; status: string };
  collection_timeline: { week: string; action: string }[];
}

export interface DashboardMetrics {
  total_borrowers: number;
  high_risk_count: number;
  medium_risk_count: number;
  low_risk_count: number;
  default_rate: number;
  average_credit_score: number;
  total_loan_portfolio: number;
  avg_loan_amount: number;
  estimated_recovery_success_rate: number;
  executive_summary: string;
  risk_distribution: {
    "High Risk": number;
    "Medium Risk": number;
    "Low Risk": number;
  };
  probability_histogram: { name: string; count: number }[];
  credit_score_distribution: { name: string; count: number }[];
  loan_portfolio_distribution: { name: string; amount: number }[];
  monthly_recovery_performance: any[];
}
