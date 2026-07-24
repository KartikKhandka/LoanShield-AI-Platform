from typing import Dict


class BorrowerAnalysisAgent:
    def analyze(self, borrower: Dict) -> Dict:
        summary = {
            "borrower_id": borrower.get("borrower_id"),
            "risk_factors": [],
            "strengths": [],
            "notes": [],
        }

        if borrower.get("debt_to_income_ratio", 0) > 0.4:
            summary["risk_factors"].append("High debt-to-income ratio")
        if borrower.get("delinquency_count", 0) > 1:
            summary["risk_factors"].append("Multiple previous delinquencies")
        if borrower.get("credit_score", 0) < 650:
            summary["risk_factors"].append("Below-average credit score")
        if borrower.get("payment_history_score", 0) < 0.7:
            summary["risk_factors"].append("Weak payment history")
        if borrower.get("annual_income", 0) < 30000:
            summary["risk_factors"].append("Lower income band")

        if borrower.get("credit_score", 0) >= 700:
            summary["strengths"].append("Strong credit score")
        if borrower.get("payment_history_score", 0) >= 0.8:
            summary["strengths"].append("Stable payment history")
        if borrower.get("debt_to_income_ratio", 0) < 0.25:
            summary["strengths"].append("Healthy debt-to-income ratio")

        if not summary["risk_factors"]:
            summary["notes"].append("Borrower appears low risk based on core financial indicators.")
        else:
            summary["notes"].append("Borrower profile contains risk signals that need targeted recovery action.")

        return summary
