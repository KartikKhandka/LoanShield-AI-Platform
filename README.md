# LoanShield AI

**LoanShield AI** is a premium, enterprise-grade banking platform designed for intelligent credit risk analysis and automated debt recovery strategies. Built with a modern monolithic-style architecture utilizing a Python/FastAPI backend and a React/Vite frontend, it provides actionable insights to credit analysts and recovery teams.

## Key Features

### 1. Enterprise Dashboard
A centralized command center offering real-time portfolio intelligence:
- **Portfolio Health Insights:** AI-generated executive summaries of portfolio risk.
- **KPI Metrics:** Track total borrowers, average loan amounts, default rates, and recovery success rates at a glance.
- **Risk Distribution:** Visualized breakdown (High, Medium, Low Risk) utilizing optimized doughnut charts and histograms.

### 2. Portfolio Management
A clean, data-dense table view for browsing all borrowers in the system:
- **Dynamic Filtering:** Filter borrowers instantly by their risk category.
- **Deep Dive Drawer:** Clicking on a borrower opens a smooth, animated side-drawer containing their full financial profile, current risk score, and detailed loan attributes without losing page context.

### 3. AI Risk Prediction
A neural network-backed prediction engine for evaluating new or existing borrowers:
- **Dynamic Heuristics:** Calculates default probability based on debt-to-income ratio, credit score, employment history, loan terms, and payment history.
- **Instant Categorization:** Automatically segments borrowers into High, Medium, or Low Risk.
- **Explainability:** Provides plain-text rationale explaining exactly *why* a borrower was placed into a specific risk tier based on their financial features.

### 4. Intelligent Recovery Strategies
An AI-powered engine designed to maximize ROI on defaulted or high-risk loans:
- **Executive Summaries:** High-level overviews of the best recovery path.
- **SHAP Feature Impact:** Visual charts explaining which factors (e.g., missed payments, low income) are driving the AI's recommendation.
- **Channel Effectiveness:** AI determines the highest probability communication channels (SMS, Phone, Email, WhatsApp) for each specific borrower persona.
- **Actionable Timelines:** A step-by-step, multi-week collection and escalation timeline to guide human agents.
- **One-Click Export:** Export recovery strategies to PDF, CSV, or JSON for external compliance and reporting.

### 5. Activity Timeline
An immutable, system-wide log tracking all critical events:
- **Event Tracking:** Records when predictions are generated, when recovery plans are accessed, and when reports are exported.
- **User Attribution:** Tracks which system or user initiated the action to maintain a secure audit trail.

## Technology Stack
- **Frontend:** React, TypeScript, Vite, Framer Motion (for premium micro-animations), Recharts (for data visualization), Lucide React (for iconography).
- **Backend:** Python, FastAPI, SQLAlchemy (SQLite), scikit-learn, joblib.
- **Design Language:** A luxurious, monochromatic dark mode aesthetic with deep glassmorphism and subtle purple accents, inspired by top-tier modern enterprise tools.
