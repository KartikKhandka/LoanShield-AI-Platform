from typing import Dict, List
from pathlib import Path
import joblib
import shap

EXPLAINER_PATH = Path("models/shap_explainer.joblib")


class ExplainabilityAgent:
    def __init__(self):
        self.explainer = None
        if EXPLAINER_PATH.exists():
            self.explainer = joblib.load(EXPLAINER_PATH)

    def explain(self, borrower: Dict, prediction: Dict) -> str:
        reasons = []
        if prediction["risk_category"] == "High Risk":
            reasons.append("High default probability driven by unfavorable financial ratios.")
        if borrower.get("debt_to_income_ratio", 0) > 0.4:
            reasons.append("High debt-to-income ratio")
        if borrower.get("credit_score", 0) < 650:
            reasons.append("Below-threshold credit score")
        if borrower.get("delinquency_count", 0) > 1:
            reasons.append("Multiple delinquencies")
        if borrower.get("payment_history_score", 0) < 0.7:
            reasons.append("Weak payment history")
        if not reasons:
            reasons.append("Borrower exhibits a stable profile with low current risk signals.")
        return ". ".join(reasons)

    def global_feature_importance(self, feature_names: List[str], shap_values):
        if self.explainer is None:
            raise RuntimeError("SHAP explainer is not trained yet.")
        shap.summary_plot(shap_values, feature_names=feature_names)
