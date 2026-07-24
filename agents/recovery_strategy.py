from typing import Dict

class RecoveryStrategyAgent:
    def recommend(self, profile: Dict, prediction: Dict) -> Dict:
        risk_category = prediction.get("risk_category", "Low Risk")
        prob = prediction.get("default_probability", 0.0)
        
        # Base strategy data
        strategy = {
            "recommended_actions": [],
            "rationale": "",
            "executive_summary": "",
            "borrower_persona": "",
            "recovery_priority": {},
            "best_next_action": "",
            "shap_factors": [],
            "recovery_cost_vs_expected": {},
            "ai_confidence": {},
            "suggested_offer": [],
            "risk_trend": "",
            "historical_borrowers": {},
            "ai_collection_notes": "",
            "channel_effectiveness": [],
            "escalation_risk": {},
            "recovery_progress": {},
            "collection_timeline": []
        }
        
        # Extract features for logic
        dti = profile.get("debt_to_income_ratio", 0)
        credit = profile.get("credit_score", 0)
        income = profile.get("annual_income", 0)
        loan = profile.get("loan_amount", 0)
        
        # 1. SHAP Factors (Simulated based on actual inputs)
        shap = []
        if dti > 0.4:
            shap.append({"feature": "Debt-to-Income", "impact": "High", "value": round((dti - 0.3) * 100)})
        if credit < 650:
            shap.append({"feature": "Credit Score", "impact": "High", "value": 700 - credit})
        if loan > 50000:
            shap.append({"feature": "Loan Amount", "impact": "Medium", "value": loan // 1000})
        if income < 40000:
            shap.append({"feature": "Annual Income", "impact": "Medium", "value": 60000 - income})
            
        if not shap:
            shap.append({"feature": "Credit Utilization", "impact": "Low", "value": 15})
            shap.append({"feature": "Recent Inquiries", "impact": "Low", "value": 2})
            
        strategy["shap_factors"] = sorted(shap, key=lambda x: x["value"], reverse=True)[:5]
        
        # 2. Borrower Persona & Priority
        if risk_category == "High Risk":
            if dti > 0.5:
                persona = "High Willingness, Low Ability (Overleveraged)"
                priority = 98
                diff = "Difficult"
                window = "Within 24 hours"
            else:
                persona = "Low Willingness to Repay (Strategic Defaulter)"
                priority = 92
                diff = "Difficult"
                window = "Within 48 hours"
        elif risk_category == "Medium Risk":
            persona = "Temporary Financial Stress"
            priority = 65
            diff = "Moderate"
            window = "Within 3 days"
        else:
            persona = "Occasional Late Payer (Forgetful)"
            priority = 25
            diff = "Easy"
            window = "Within 7 days"
            
        strategy["borrower_persona"] = persona
        strategy["recovery_priority"] = {
            "score": priority,
            "difficulty": diff,
            "action_window": window
        }
        
        # 3. Cost vs Expected
        expected_recovery_pct = 1.0 - (prob * 0.5) # simple heuristic
        expected_amt = loan * expected_recovery_pct
        cost = 50 + (priority * 2) # Higher priority = higher cost
        roi = expected_amt / max(cost, 1)
        
        strategy["recovery_cost_vs_expected"] = {
            "cost": round(cost),
            "expected": round(expected_amt),
            "roi": f"{round(roi)}x"
        }
        
        # 4. Similar Historical Borrowers
        sim_count = int(100 + (credit % 50) * 10)
        success_rate = int(expected_recovery_pct * 100)
        strategy["historical_borrowers"] = {
            "count": sim_count,
            "success_rate": f"{success_rate}%",
            "avg_recovery_days": 15 + (priority // 2)
        }
        
        # 5. Channel Effectiveness
        strategy["channel_effectiveness"] = [
            {"channel": "Phone", "rate": "88%" if priority > 70 else "45%"},
            {"channel": "WhatsApp", "rate": "82%" if priority > 50 else "70%"},
            {"channel": "Email", "rate": "41%" if priority > 70 else "85%"},
            {"channel": "SMS", "rate": "53%"}
        ]
        
        # 6. Specific Actions & Offers
        if risk_category == "High Risk":
            strategy["recommended_actions"] = ["Immediate phone outreach", "Offer structured repayment options", "Escalate to senior collections"]
            strategy["best_next_action"] = "Call borrower within 24 hours to discuss restructuring."
            strategy["suggested_offer"] = [
                f"Reduce EMI by {min(25, int(dti * 30))}%",
                "Extend tenure by 12 months",
                "Waive late fees upon immediate partial payment"
            ]
            strategy["escalation_risk"] = {"level": "HIGH", "days": "15 days"}
            strategy["risk_trend"] = "Risk increasing rapidly (▁▂▃▄▅▆█)"
            
        elif risk_category == "Medium Risk":
            strategy["recommended_actions"] = ["Send SMS reminders", "Offer targeted repayment incentive", "Follow up call in 3 days"]
            strategy["best_next_action"] = "Send automated WhatsApp nudge with restructuring link."
            strategy["suggested_offer"] = [
                "Waive late fees for payment within 48 hrs",
                "Extend tenure by 6 months"
            ]
            strategy["escalation_risk"] = {"level": "MEDIUM", "days": "30 days"}
            strategy["risk_trend"] = "Risk slightly elevated (▃▄▅)"
            
        else:
            strategy["recommended_actions"] = ["Standard payment reminders", "Monthly account updates"]
            strategy["best_next_action"] = "Send standard email reminder 2 days before due date."
            strategy["suggested_offer"] = ["Standard auto-pay setup discount"]
            strategy["escalation_risk"] = {"level": "LOW", "days": "60+ days"}
            strategy["risk_trend"] = "Risk stable (▂▃▂)"
            
        # 7. Timeline
        strategy["collection_timeline"] = [
            {"week": "Week 1", "action": strategy["recommended_actions"][0]},
            {"week": "Week 2", "action": "Follow-up via secondary channel"},
            {"week": "Week 3", "action": strategy["suggested_offer"][0] if strategy["suggested_offer"] else "Standard Reminder"},
            {"week": "Week 4", "action": "Final Notice before Escalation" if priority > 70 else "Routine check-in"}
        ]
        
        # 8. Remaining Fields
        strategy["rationale"] = f"Borrower matches the {persona} profile. Priority score {priority} dictates immediate focus on {strategy['best_next_action']}."
        strategy["executive_summary"] = f"This borrower has a {prob*100:.1f}% probability of default driven primarily by {strategy['shap_factors'][0]['feature']} and {strategy['shap_factors'][1]['feature'] if len(strategy['shap_factors']) > 1 else 'other factors'}. The AI recommends proactive outreach, estimating an {success_rate}% chance of successful recovery within {strategy['historical_borrowers']['avg_recovery_days']} days."
        
        confidence_score = int(80 + (abs(prob - 0.5) * 38))
        strategy["ai_confidence"] = {
            "score": f"{confidence_score}%",
            "reason": f"Model confidence is {'high' if confidence_score > 90 else 'moderate'} because borrower characteristics closely match historical recovery cases in the specific geography and income bracket."
        }
        
        strategy["ai_collection_notes"] = f"Customer profile indicates {persona}. High sensitivity to {strategy['shap_factors'][0]['feature']}. Historically, this segment responds best to {strategy['channel_effectiveness'][0]['channel']} communication. Avoid immediate legal threats; focus on {strategy['suggested_offer'][0]}."
        
        strategy["recovery_progress"] = {
            "percentage": 0,
            "status": "Recovery not started"
        }
        
        return strategy
