import json
from pathlib import Path
from typing import Dict
import joblib
import numpy as np
import pandas as pd

MODEL_PATH = Path("models/best_model.joblib")


class RiskPredictionAgent:
    def __init__(self):
        if MODEL_PATH.exists():
            self.model = joblib.load(MODEL_PATH)
        else:
            self.model = None

    def predict(self, borrower: Dict) -> Dict:
        features = self._build_feature_vector(borrower)
        score = self._predict_score(features, features)
        category = self._segment_risk(score)
        return {
            "default_probability": float(score),
            "risk_category": category,
        }

    def _build_feature_vector(self, borrower: Dict) -> pd.DataFrame:
        numeric_features = [
            "loan_amount",
            "annual_income",
            "employment_length_years",
            "credit_score",
            "debt_to_income_ratio",
            "open_accounts",
            "payment_history_score",
            "loan_term_months",
            "interest_rate",
            "delinquency_count",
        ]
        categorical_features = ["home_ownership", "purpose"]
        all_features = numeric_features + categorical_features
        row = {feat: borrower.get(feat, 0) for feat in all_features}
        row.setdefault("home_ownership", "RENT")
        row.setdefault("purpose", "debt_consolidation")
        return pd.DataFrame([row])

    def _predict_score(self, features: np.ndarray, raw_features: pd.DataFrame) -> float:
        if self.model is None:
            probability = 0.25
        else:
            probability = self.model.predict_proba(features)[0][1]
        
        # Continuously scale the probability based on Debt-to-Income
        dti = raw_features["debt_to_income_ratio"].iloc[0]
        probability += (dti - 0.3) * 0.5
            
        # Continuously scale the probability based on Credit Score
        credit = raw_features["credit_score"].iloc[0]
        probability += (700 - credit) / 1000.0
            
        # Continuously scale the probability based on Annual Income
        income = raw_features["annual_income"].iloc[0]
        probability += (60000 - income) / 150000.0
            
        # Continuously scale the probability based on Loan Amount
        loan = raw_features["loan_amount"].iloc[0]
        probability += (loan - 20000) / 500000.0
            
        # Additional features
        emp_years = raw_features["employment_length_years"].iloc[0]
        probability += (5 - emp_years) * 0.01
        
        accounts = raw_features["open_accounts"].iloc[0]
        probability += (accounts - 5) * 0.01
        
        term = raw_features["loan_term_months"].iloc[0]
        probability += (term - 36) * 0.005
        
        rate = raw_features["interest_rate"].iloc[0]
        probability += (rate - 10.0) * 0.015
        
        history = raw_features["payment_history_score"].iloc[0]
        probability += (0.9 - history) * 0.5
            
        return float(np.clip(probability, 0.0, 1.0))

    def _segment_risk(self, probability: float) -> str:
        if probability >= 0.65:
            return "High Risk"
        if probability >= 0.35:
            return "Medium Risk"
        return "Low Risk"
