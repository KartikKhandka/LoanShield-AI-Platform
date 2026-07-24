import json
from pathlib import Path
from typing import Dict, List, Optional
from sqlalchemy import func, extract
from backend.schemas import RiskCategory, ModelPerformance
from agents.orchestrator import AgentOrchestrator
from backend.database import SessionLocal
from backend import crud
from backend import models
from backend.settings import settings


def _load_model_metrics() -> dict:
    metrics_path = Path("models/metrics.json")
    if metrics_path.exists():
        with open(metrics_path) as f:
            return json.load(f)
    return {"accuracy": 0.0, "precision": 0.0, "recall": 0.0, "f1_score": 0.0, "roc_auc": 0.0}


def analyze_borrower_profile(profile_data: dict) -> dict:
    orchestrator = AgentOrchestrator()
    return orchestrator.analysis_agent.analyze(profile_data)


def predict_default_risk(profile_data: dict) -> dict:
    orchestrator = AgentOrchestrator()
    prediction = orchestrator.risk_agent.predict(profile_data)
    explanation = orchestrator.explainability_agent.explain(profile_data, prediction)
    return {
        "default_probability": round(prediction["default_probability"], 4),
        "risk_category": prediction["risk_category"],
        "explanation": explanation,
    }


def batch_predict(profiles: List[dict]) -> dict:
    results = []
    risk_counts = {"High Risk": 0, "Medium Risk": 0, "Low Risk": 0}
    for profile in profiles:
        result = predict_default_risk(profile)
        results.append(result)
        risk_counts[result["risk_category"]] += 1
    return {
        "results": results,
        "summary": {
            "total": len(results),
            "avg_default_probability": round(sum(r["default_probability"] for r in results) / max(len(results), 1), 4),
            **risk_counts,
        },
    }


def generate_recovery_plan(profile_data: dict, prediction: dict) -> dict:
    db = SessionLocal()
    try:
        if profile_data.get("borrower_id"):
            cached = crud.get_recovery_recommendation(db, profile_data.get("borrower_id"))
            if cached and cached.full_plan_json:
                return json.loads(cached.full_plan_json)
    finally:
        db.close()

    orchestrator = AgentOrchestrator()
    strategy = orchestrator.recovery_agent.recommend(profile_data, prediction)
    plan = {
        "risk_category": prediction["risk_category"],
        "recommended_actions": strategy.get("recommended_actions", []),
        "rationale": strategy.get("rationale", ""),
        "executive_summary": strategy.get("executive_summary"),
        "borrower_persona": strategy.get("borrower_persona"),
        "recovery_priority": strategy.get("recovery_priority"),
        "best_next_action": strategy.get("best_next_action"),
        "shap_factors": strategy.get("shap_factors"),
        "recovery_cost_vs_expected": strategy.get("recovery_cost_vs_expected"),
        "ai_confidence": strategy.get("ai_confidence"),
        "suggested_offer": strategy.get("suggested_offer"),
        "risk_trend": strategy.get("risk_trend"),
        "historical_borrowers": strategy.get("historical_borrowers"),
        "ai_collection_notes": strategy.get("ai_collection_notes"),
        "channel_effectiveness": strategy.get("channel_effectiveness"),
        "escalation_risk": strategy.get("escalation_risk"),
        "recovery_progress": strategy.get("recovery_progress"),
        "collection_timeline": strategy.get("collection_timeline"),
    }
    
    db = SessionLocal()
    try:
        crud.create_recovery_recommendation(db, {
            "borrower_id": profile_data.get("borrower_id"),
            "risk_category": prediction["risk_category"],
            "recommended_actions": json.dumps(plan.get("recommended_actions", [])),
            "rationale": plan.get("rationale", ""),
            "full_plan_json": json.dumps(plan)
        })
    finally:
        db.close()
        
    return plan


def generate_recovery_message(profile_data: dict, recovery_strategy: List[str]) -> Dict[str, str]:
    orchestrator = AgentOrchestrator()
    return orchestrator.communication_agent.generate(profile_data, recovery_strategy)


def full_analysis(profile_data: dict) -> dict:
    prediction = predict_default_risk(profile_data)
    plan = generate_recovery_plan(profile_data, prediction)
    messages = generate_recovery_message(profile_data, plan["recommended_actions"])
    return {
        "prediction": prediction,
        "recovery": plan,
        "messages": messages,
    }


def fetch_dashboard_metrics() -> dict:
    db = SessionLocal()
    try:
        total_borrowers = db.query(func.count(models.BorrowerProfile.id)).scalar() or 0
        total_loan_portfolio = db.query(func.sum(models.BorrowerProfile.loan_amount)).scalar() or 0.0
        average_credit_score = db.query(func.avg(models.BorrowerProfile.credit_score)).scalar() or 0.0
        avg_loan_amount = db.query(func.avg(models.BorrowerProfile.loan_amount)).scalar() or 0.0
        
        # Credit Score Distribution
        cs_ranges = [0, 0, 0, 0, 0]
        scores = db.query(models.BorrowerProfile.credit_score).all()
        for (score,) in scores:
            if score < 500: cs_ranges[0] += 1
            elif score < 600: cs_ranges[1] += 1
            elif score < 700: cs_ranges[2] += 1
            elif score < 800: cs_ranges[3] += 1
            else: cs_ranges[4] += 1
            
        credit_score_distribution = [
            {"name": "300-500", "count": cs_ranges[0]},
            {"name": "500-600", "count": cs_ranges[1]},
            {"name": "600-700", "count": cs_ranges[2]},
            {"name": "700-800", "count": cs_ranges[3]},
            {"name": "800+", "count": cs_ranges[4]}
        ]
        
        # Loan Portfolio Distribution (Total Loan Amount grouped by Risk Level)
        # Using the predictions
        portfolio_distribution = []
        risk_amounts = {"High Risk": 0.0, "Medium Risk": 0.0, "Low Risk": 0.0}
        
        # In a real app we'd join, but for simplicity we can just approximate or join:
        joined_data = db.query(models.PredictionRecord.risk_category, func.sum(models.BorrowerProfile.loan_amount)).join(
            models.BorrowerProfile, models.PredictionRecord.borrower_id == models.BorrowerProfile.borrower_id
        ).group_by(models.PredictionRecord.risk_category).all()
        
        for risk_category, amount in joined_data:
            if risk_category in risk_amounts:
                risk_amounts[risk_category] = float(amount or 0.0)
                
        loan_portfolio_distribution = [
            {"name": "High Risk", "amount": risk_amounts["High Risk"]},
            {"name": "Medium Risk", "amount": risk_amounts["Medium Risk"]},
            {"name": "Low Risk", "amount": risk_amounts["Low Risk"]}
        ]
        
        estimated_recovery_success_rate = 68.4  # Mocked enterprise value

        
        high_risk_count = db.query(func.count(models.PredictionRecord.id)).filter(
            models.PredictionRecord.risk_category == "High Risk"
        ).scalar() or 0
        medium_risk_count = db.query(func.count(models.PredictionRecord.id)).filter(
            models.PredictionRecord.risk_category == "Medium Risk"
        ).scalar() or 0
        low_risk_count = db.query(func.count(models.PredictionRecord.id)).filter(
            models.PredictionRecord.risk_category == "Low Risk"
        ).scalar() or 0
        default_rate = db.query(func.avg(models.PredictionRecord.default_probability)).scalar() or 0.0

        risk_distribution = {
            "High Risk": high_risk_count,
            "Medium Risk": medium_risk_count,
            "Low Risk": low_risk_count,
        }
        
        # Calculate probability histogram based on real predictions
        prob_ranges = [0, 0, 0, 0, 0]
        preds = db.query(models.PredictionRecord.default_probability).all()
        for (prob,) in preds:
            if prob < 0.2: prob_ranges[0] += 1
            elif prob < 0.4: prob_ranges[1] += 1
            elif prob < 0.6: prob_ranges[2] += 1
            elif prob < 0.8: prob_ranges[3] += 1
            else: prob_ranges[4] += 1
            
        probability_histogram = [
            {"name": "0-20%", "count": prob_ranges[0]},
            {"name": "20-40%", "count": prob_ranges[1]},
            {"name": "40-60%", "count": prob_ranges[2]},
            {"name": "60-80%", "count": prob_ranges[3]},
            {"name": "80-100%", "count": prob_ranges[4]}
        ]
        
        # Monthly recovery (mocked since we don't have a recovery table, using historical pattern)
        monthly_recovery_performance = [
            {"name": "Jan", "Recovered": 4000, "Outstanding": 2400, "amt": 2400},
            {"name": "Feb", "Recovered": 3000, "Outstanding": 1398, "amt": 2210},
            {"name": "Mar", "Recovered": 2000, "Outstanding": 9800, "amt": 2290},
            {"name": "Apr", "Recovered": 2780, "Outstanding": 3908, "amt": 2000},
            {"name": "May", "Recovered": 1890, "Outstanding": 4800, "amt": 2181},
            {"name": "Jun", "Recovered": 2390, "Outstanding": 3800, "amt": 2500},
        ]
        
        # Dynamic AI Executive Summary
        pct_high_risk = (high_risk_count / total_borrowers * 100) if total_borrowers > 0 else 0
        urgency = "Immediate intervention is recommended" if pct_high_risk > 20 else "Standard monitoring recommended"
        executive_summary = (
            f"Portfolio health is stable with {high_risk_count} high-risk borrowers representing "
            f"{pct_high_risk:.1f}% of the portfolio. The average predicted default probability is "
            f"{default_rate*100:.1f}%. {urgency} for {high_risk_count} borrowers."
        )

        model_metrics = _load_model_metrics()

        from backend.schemas import ModelPerformance
        return {
            "total_borrowers": total_borrowers,
            "high_risk_count": high_risk_count,
            "medium_risk_count": medium_risk_count,
            "low_risk_count": low_risk_count,
            "default_rate": default_rate,
            "average_credit_score": average_credit_score,
            "total_loan_portfolio": total_loan_portfolio,
            "risk_distribution": risk_distribution,
            "model_performance": ModelPerformance(**model_metrics),
            "executive_summary": executive_summary,
            "probability_histogram": probability_histogram,
            "monthly_recovery_performance": monthly_recovery_performance,
            "avg_loan_amount": avg_loan_amount,
            "estimated_recovery_success_rate": estimated_recovery_success_rate,
            "credit_score_distribution": credit_score_distribution,
            "loan_portfolio_distribution": loan_portfolio_distribution
        }
    finally:
        db.close()




def fetch_risk_trend() -> list:
    db = SessionLocal()
    try:
        
        results = (
            db.query(
                func.strftime("%Y-%m", models.PredictionRecord.created_at).label("month"),
                models.PredictionRecord.risk_category,
                func.count(models.PredictionRecord.id).label("count"),
            )
            .group_by("month", models.PredictionRecord.risk_category)
            .order_by("month")
            .all()
        )

        
        months_data = {}
        for row in results:
            month = row.month or "Unknown"
            if month not in months_data:
                months_data[month] = {"month": month, "high_risk": 0, "medium_risk": 0, "low_risk": 0}
            category_key = row.risk_category.lower().replace(" ", "_")
            months_data[month][category_key] = row.count

        return list(months_data.values())
    finally:
        db.close()


def list_borrowers_with_risk(page: int = 1, page_size: int = 20, search: Optional[str] = None) -> dict:
    db = SessionLocal()
    try:
        borrowers = crud.list_borrowers(db, page, page_size, search)
        total = crud.count_borrowers(db, search)

        result = []
        for b in borrowers:
            pred = crud.get_prediction_for_borrower(db, b.borrower_id) if b.borrower_id else None
            result.append({
                "id": b.id,
                "borrower_id": b.borrower_id,
                "first_name": b.first_name,
                "last_name": b.last_name,
                "loan_amount": b.loan_amount,
                "outstanding_balance": b.loan_amount * 0.85,  # Mocked enterprise value
                "credit_score": b.credit_score,
                "risk_category": pred.risk_category if pred else None,
                "default_probability": pred.default_probability if pred else None,
                "created_at": b.created_at.isoformat() if b.created_at else None,
            })

        return {
            "borrowers": result,
            "total": total,
            "page": page,
            "page_size": page_size,
        }
    finally:
        db.close()


def get_borrower_profile(borrower_id: int) -> dict:
    db = SessionLocal()
    try:
        profile = crud.get_borrower_by_id(db, borrower_id)
        if not profile:
            return None
            
        return {
            "borrower_id": profile.borrower_id,
            "first_name": profile.first_name,
            "last_name": profile.last_name,
            "loan_amount": profile.loan_amount,
            "annual_income": profile.annual_income,
            "employment_length_years": profile.employment_length_years,
            "credit_score": profile.credit_score,
            "debt_to_income_ratio": profile.debt_to_income_ratio,
            "open_accounts": profile.open_accounts,
            "payment_history_score": profile.payment_history_score,
            "loan_term_months": profile.loan_term_months,
            "interest_rate": profile.interest_rate,
            "delinquency_count": profile.delinquency_count,
            "home_ownership": profile.home_ownership,
            "purpose": profile.purpose
        }
    finally:
        db.close()


def persist_prediction(profile_data: dict, prediction_data: dict, recovery_plan: dict, messages: dict) -> None:
    db = SessionLocal()
    try:
        crud.create_borrower_profile(db, profile_data)
        crud.create_prediction(db, {
            "borrower_id": profile_data.get("borrower_id"),
            "default_probability": prediction_data["default_probability"],
            "risk_category": prediction_data["risk_category"],
            "explanation": prediction_data.get("explanation", ""),
        })
        # Recovery recommendation is now persisted inside generate_recovery_plan
        # to ensure it is always cached properly with full_plan_json.
        for channel, text in messages.items():
            crud.create_generated_message(db, {
                "borrower_id": profile_data.get("borrower_id"),
                "channel": channel,
                "message_text": text,
            })
    finally:
        db.close()
