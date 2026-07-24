from pathlib import Path
from typing import Dict, List
import joblib
import numpy as np
import pandas as pd

MODEL_PATH = Path("models/best_model.joblib")


class RiskPredictor:
    def __init__(self):
        self.model = None
        if MODEL_PATH.exists():
            self.model = joblib.load(MODEL_PATH)

    def predict(self, borrower: Dict) -> Dict:
        X = self._build_features(borrower)
        probability = self._predict_probability(X)
        return {
            "default_probability": float(probability),
            "risk_category": self._segment_risk(probability),
        }

    def _build_features(self, borrower: Dict) -> pd.DataFrame:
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

    def _predict_probability(self, X: np.ndarray) -> float:
        if self.model is None:
            return 0.15
        probability = self.model.predict_proba(X)[0][1]
        return float(max(0.0, min(1.0, probability)))

    def _segment_risk(self, probability: float) -> str:
        if probability >= 0.7:
            return "High Risk"
        if probability >= 0.4:
            return "Medium Risk"
        return "Low Risk"
