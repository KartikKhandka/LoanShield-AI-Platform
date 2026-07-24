from pathlib import Path
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import FileResponse

from backend.database import engine, Base
from backend.schemas import (
    BorrowerProfile,
    PredictionResponse,
    RecoveryPlanResponse,
    MessageRequest,
    MessageResponse,
    DashboardMetricsResponse,
    RiskTrendResponse,
    BorrowerListResponse,
    BatchPredictRequest,
    BatchPredictResponse,
    FullAnalysisResponse,
)
from backend.services import (
    analyze_borrower_profile,
    predict_default_risk,
    generate_recovery_plan,
    generate_recovery_message,
    fetch_dashboard_metrics,
    fetch_risk_trend,
    list_borrowers_with_risk,
    batch_predict,
    full_analysis,
    persist_prediction,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(
    title="Loan Default Prediction & Recovery Agent API",
    description="Production API for borrower risk prediction, SHAP explainability, recovery strategy generation, and dashboard analytics.",
    version="1.0.0",
    lifespan=lifespan,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


import uuid
from datetime import datetime

audit_log_data = [
    {
        "id": str(uuid.uuid4()),
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "action": "System Initialized",
        "user": "System",
        "status": "Success"
    }
]

FRONTEND_DIR = Path(__file__).resolve().parent.parent / "frontend" / "dist"
ASSETS_DIR = FRONTEND_DIR / "assets"

if ASSETS_DIR.exists():
    app.mount("/assets", StaticFiles(directory=str(ASSETS_DIR)), name="assets")

@app.get("/api/v1/audit-log", tags=["Audit Log"])
def get_audit_log():
    return {"logs": list(reversed(audit_log_data))}

@app.post("/api/v1/audit-log", tags=["Audit Log"])
def add_audit_log(entry: dict):
    new_entry = {
        "id": str(uuid.uuid4()),
        "timestamp": datetime.utcnow().isoformat() + "Z",
        "action": entry.get("action", "Unknown Action"),
        "user": entry.get("user", "System"),
        "status": entry.get("status", "Success")
    }
    audit_log_data.append(new_entry)
    # keep only last 100
    if len(audit_log_data) > 100:
        audit_log_data.pop(0)
    return new_entry

if ASSETS_DIR.exists():
    app.mount("/assets", StaticFiles(directory=str(ASSETS_DIR)), name="assets")



@app.get("/", include_in_schema=False)
def serve_frontend():
    index_path = FRONTEND_DIR / "index.html"
    if index_path.exists():
        return FileResponse(str(index_path), media_type="text/html")
    return {"message": "Loan Default Prediction API v1.0.0", "docs": "/docs"}

@app.get("/favicon.ico", include_in_schema=False)
def serve_favicon():
    favicon_path = FRONTEND_DIR / "vite.svg"
    if favicon_path.exists():
        return FileResponse(str(favicon_path))
    raise HTTPException(status_code=404, detail="Favicon not found")






@app.post("/api/v1/analyze", response_model=dict, tags=["Analysis"])
def api_analyze(profile: BorrowerProfile):
    """Analyze a borrower profile and return risk factors and strengths."""
    summary = analyze_borrower_profile(profile.model_dump())
    return {"borrower_summary": summary}


@app.post("/api/v1/predict", response_model=PredictionResponse, tags=["Prediction"])
def api_predict(profile: BorrowerProfile):
    """Predict default risk for a single borrower."""
    try:
        data = profile.model_dump()
        prediction = predict_default_risk(data)
        
        persist_prediction(data, prediction, {"recommended_actions": [], "rationale": ""}, {})
        add_audit_log({"action": f"Prediction generated for {data.get('first_name', '')} {data.get('last_name', '')}"})
        return prediction
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@app.post("/api/v1/full-analysis", response_model=FullAnalysisResponse, tags=["Analysis"])
def api_full_analysis(profile: BorrowerProfile):
    """Run complete pipeline: predict → recovery plan → generate messages."""
    try:
        data = profile.model_dump()
        result = full_analysis(data)
        
        persist_prediction(data, result["prediction"], result["recovery"], result["messages"])
        add_audit_log({"action": f"Full analysis run for {data.get('first_name', '')} {data.get('last_name', '')}"})
        return result
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@app.post("/api/v1/recovery-plan", response_model=RecoveryPlanResponse, tags=["Recovery"])
def api_recovery_plan(profile: BorrowerProfile):
    """Generate a recovery strategy based on borrower risk prediction."""
    try:
        prediction = predict_default_risk(profile.model_dump())
        plan = generate_recovery_plan(profile.model_dump(), prediction)
        add_audit_log({"action": f"Recovery plan generated for {profile.first_name} {profile.last_name}"})
        return plan
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))


@app.post("/api/v1/generate-message", response_model=MessageResponse, tags=["Recovery"])
def api_message(payload: MessageRequest):
    """Generate personalized recovery messages across SMS, Email, and WhatsApp channels."""
    content = generate_recovery_message(payload.profile.model_dump(), payload.recovery_strategy)
    return {"messages": content}


@app.post("/api/v1/batch-predict", response_model=BatchPredictResponse, tags=["Prediction"])
def api_batch_predict(payload: BatchPredictRequest):
    """Run predictions on multiple borrower profiles at once."""
    try:
        profiles = [p.model_dump() for p in payload.profiles]
        result = batch_predict(profiles)
        return result
    except Exception as exc:
        raise HTTPException(status_code=500, detail=str(exc))






@app.get("/api/v1/dashboard/metrics", response_model=DashboardMetricsResponse, tags=["Dashboard"])
def api_dashboard_metrics():
    """Return dashboard KPIs including risk counts and model performance."""
    return fetch_dashboard_metrics()


@app.get("/api/v1/dashboard/risk-trend", response_model=RiskTrendResponse, tags=["Dashboard"])
def api_risk_trend():
    """Return monthly risk category trend data."""
    trend = fetch_risk_trend()
    return {"trend": trend}






@app.get("/api/v1/borrowers", response_model=BorrowerListResponse, tags=["Portfolio"])
def api_list_borrowers(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(20, ge=1, le=100, description="Items per page"),
    search: str = Query(None, description="Search by name or borrower ID"),
):
    """List borrower profiles with pagination and optional search."""
    return list_borrowers_with_risk(page=page, page_size=page_size, search=search)


@app.get("/api/v1/borrowers/{borrower_id}", response_model=BorrowerProfile, tags=["Portfolio"])
def api_get_borrower(borrower_id: int):
    """Retrieve the full profile of a specific borrower."""
    from backend.services import get_borrower_profile
    profile = get_borrower_profile(borrower_id)
    if not profile:
        raise HTTPException(status_code=404, detail="Borrower not found")
    return profile



@app.post("/analyze", response_model=dict, include_in_schema=False)
def legacy_analyze(profile: BorrowerProfile):
    return api_analyze(profile)

@app.post("/predict", response_model=PredictionResponse, include_in_schema=False)
def legacy_predict(profile: BorrowerProfile):
    return api_predict(profile)

@app.post("/generate-recovery-plan", response_model=RecoveryPlanResponse, include_in_schema=False)
def legacy_recovery_plan(profile: BorrowerProfile):
    return api_recovery_plan(profile)

@app.get("/dashboard-metrics", response_model=DashboardMetricsResponse, include_in_schema=False)
def legacy_dashboard_metrics():
    return api_dashboard_metrics()
