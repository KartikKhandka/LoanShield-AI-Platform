import os
from pydantic import ConfigDict
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    database_url: str = os.getenv("DATABASE_URL", "postgresql://postgres:postgres@localhost:5432/loan_recovery_db")
    model_path: str = os.getenv("MODEL_PATH", "models/best_model.joblib")
    explainer_path: str = os.getenv("EXPLAINER_PATH", "models/shap_explainer.joblib")
    fastapi_host: str = os.getenv("FASTAPI_HOST", "0.0.0.0")
    fastapi_port: int = int(os.getenv("FASTAPI_PORT", 8000))
    app_secret_key: str = os.getenv("APP_SECRET_KEY", "replace-with-a-secure-secret")

    model_config = ConfigDict(env_file=".env")


settings = Settings()
