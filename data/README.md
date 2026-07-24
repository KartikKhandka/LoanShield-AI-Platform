# Data Directory

Place cleaned loan portfolio CSV files under this folder.

Expected columns:
- loan_amount
- annual_income
- employment_length_years
- credit_score
- debt_to_income_ratio
- open_accounts
- payment_history_score
- loan_term_months
- interest_rate
- delinquency_count
- home_ownership
- purpose
- default

Use the `models/trainer.py` script with `--data-path data/your_file.csv`.
