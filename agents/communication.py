from typing import Dict, List


class CommunicationAgent:
    def generate(self, borrower: Dict, recovery_strategy: List[str]) -> Dict[str, str]:
        name = borrower.get("first_name") or "Customer"
        repayment_due_message = (
            f"Dear {name}, our records indicate that your next EMI payment is approaching. "
            "We are here to support your repayment journey with flexible options."
        )
        escalation_message = (
            f"Dear {name}, based on your current account status, we recommend reviewing a repayment plan together. "
            "Please contact our support team to avoid escalation."
        )
        appreciation_message = (
            f"Dear {name}, thank you for maintaining your account. "
            "Continue your regular payments to keep your credit standing strong."
        )

        return {
            "sms": repayment_due_message,
            "email": (
                f"Subject: Personalized Repayment Support for {name}\n\n"
                f"{repayment_due_message}\n\n"
                "Recommended strategy:\n"
                + "\n".join([f"- {action}" for action in recovery_strategy])
            ),
            "whatsapp": (
                f"{name}, our team is ready to help you stay on track with your EMI payments. "
                "Reply to this message to explore repayment flexibility."
            ),
        }
