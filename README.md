# Loan Default Prediction & Recovery Agent for NBFCs

## Project Overview

A production-quality AI/ML solution designed to help NBFCs predict borrower defaults, segment risk, explain model decisions, recommend recovery strategies, and generate personalized communications.

The system includes:
- End-to-end model training with explainability
- Multi-agent risk analysis flow
- FastAPI backend for predictions and recovery recommendations
- Built-in web dashboard served by FastAPI
- PostgreSQL persistence for borrower profiles and recommendations
- Docker support for containerized deployment

## Repository Structure

loan-default-recovery-agent/

├── data/                      # Dataset storage and ingestion helpers
├── notebooks/                 # Exploratory analysis and model development notebooks
├── models/                    # Training, prediction, and explainability modules
├── agents/                    # Multi-agent workflow implementation
├── backend/                   # FastAPI application and database models
├── frontend/                  # Web dashboard (HTML/JS/CSS served by FastAPI)
├── database/                  # Database initialization and SQL schema
├── reports/                   # Architecture, diagrams, and business documentation
├── shap_analysis/             # SHAP reports and saved plots
├── tests/                     # Unit tests and integration test helpers
├── requirements.txt
├── Dockerfile
├── docker-compose.yml
├── .env.example
└── main.py

## Setup

1. Create and activate a Python environment.
2. Install dependencies:

```bash
pip install -r requirements.txt
```

3. Copy environment variables:

```bash
cp .env.example .env
```

4. Initialize the database:

```bash
python database/init_db.py
```

5. Train the baseline models using your dataset:

```bash
python models/trainer.py --data-path data/loan_portfolio.csv
```

6. Start the application:

```bash
uvicorn backend.app:app --reload
```

The web dashboard will be available at `http://localhost:8000`.

## Deployment

- Backend can be deployed on Render or any Docker-compatible cloud provider.
- Use `docker-compose up --build` for a local multi-container environment.

## Key Features

- Loan default probability prediction
- Risk segmentation and borrower profiling
- SHAP explainability for global and local model insights
- Personalized SMS / Email / WhatsApp recovery messaging
- Dashboard KPIs, analytics, and risk reports
- Modular architecture for ML, backend, and agent orchestration

