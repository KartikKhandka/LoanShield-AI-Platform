import pandas as pd
import numpy as np
from datetime import datetime, timedelta

np.random.seed(42)

n_samples = 2000



credit_score = np.random.normal(680, 80, n_samples).clip(300, 850).astype(int)
annual_income = np.random.lognormal(mean=10.8, sigma=0.5, size=n_samples).clip(18000, 300000)
loan_amount = (annual_income * np.random.uniform(0.15, 0.8, n_samples)).clip(1000, 100000)
employment_length_years = np.random.exponential(scale=5, size=n_samples).clip(0, 40).round(1)
debt_to_income_ratio = np.random.beta(2, 5, n_samples).clip(0.05, 0.65).round(3)
open_accounts = np.random.poisson(lam=6, size=n_samples).clip(1, 25)
payment_history_score = (credit_score / 850 * np.random.uniform(0.7, 1.15, n_samples)).clip(0, 1).round(3)
loan_term_months = np.random.choice([12, 24, 36, 48, 60, 84, 120], n_samples, p=[0.03, 0.07, 0.30, 0.15, 0.30, 0.10, 0.05])
interest_rate = (25 - (credit_score - 300) / 550 * 20 + np.random.normal(0, 2, n_samples)).clip(3.5, 28.0).round(2)
delinquency_count = np.random.poisson(lam=0.4, size=n_samples).clip(0, 8)
home_ownership = np.random.choice(
    ["RENT", "OWN", "MORTGAGE", "OTHER"],
    n_samples,
    p=[0.40, 0.15, 0.40, 0.05],
)
purpose = np.random.choice(
    ["debt_consolidation", "credit_card", "home_improvement", "major_purchase", "small_business", "medical", "other"],
    n_samples,
    p=[0.30, 0.20, 0.15, 0.10, 0.10, 0.08, 0.07],
)


risk_score = (
    -0.004 * credit_score
    + 0.000005 * loan_amount
    - 0.000003 * annual_income
    + 2.5 * debt_to_income_ratio
    + 0.25 * delinquency_count
    - 1.5 * payment_history_score
    + 0.02 * interest_rate
    - 0.01 * employment_length_years
    + np.random.normal(0, 0.4, n_samples)
)
default_prob = 1 / (1 + np.exp(-risk_score))
default = (np.random.uniform(0, 1, n_samples) < default_prob).astype(int)


base_date = datetime(2025, 1, 1)
days_range = 180
created_at = [base_date + timedelta(days=int(np.random.uniform(0, days_range))) for _ in range(n_samples)]

data = {
    "loan_amount": loan_amount.round(2),
    "annual_income": annual_income.round(2),
    "employment_length_years": employment_length_years,
    "credit_score": credit_score,
    "debt_to_income_ratio": debt_to_income_ratio,
    "open_accounts": open_accounts,
    "payment_history_score": payment_history_score,
    "loan_term_months": loan_term_months,
    "interest_rate": interest_rate,
    "delinquency_count": delinquency_count,
    "home_ownership": home_ownership,
    "purpose": purpose,
    "default": default,
    "created_at": created_at,
}

df = pd.DataFrame(data)

print(f"Generated {len(df)} records")
print(f"Default rate: {df['default'].mean():.2%}")
print(f"Credit score range: {df['credit_score'].min()} - {df['credit_score'].max()}")
print(f"Date range: {df['created_at'].min().date()} to {df['created_at'].max().date()}")

df.to_csv("data/loan_portfolio.csv", index=False)
print("Saved to data/loan_portfolio.csv")
