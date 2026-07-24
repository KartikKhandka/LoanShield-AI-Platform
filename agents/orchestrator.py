from agents.borrower_analysis import BorrowerAnalysisAgent
from agents.risk_prediction import RiskPredictionAgent
from agents.explainability import ExplainabilityAgent
from agents.recovery_strategy import RecoveryStrategyAgent
from agents.communication import CommunicationAgent


class AgentOrchestrator:
    def __init__(self):
        self.analysis_agent = BorrowerAnalysisAgent()
        self.risk_agent = RiskPredictionAgent()
        self.explainability_agent = ExplainabilityAgent()
        self.recovery_agent = RecoveryStrategyAgent()
        self.communication_agent = CommunicationAgent()

    def execute(self, borrower: dict) -> dict:
        analysis_summary = self.analysis_agent.analyze(borrower)
        prediction = self.risk_agent.predict(borrower)
        explanation = self.explainability_agent.explain(borrower, prediction)
        recovery = self.recovery_agent.recommend(prediction)
        messages = self.communication_agent.generate(borrower, recovery["recommended_actions"])

        return {
            "analysis": analysis_summary,
            "prediction": prediction,
            "explanation": explanation,
            "recovery": recovery,
            "messages": messages,
        }
