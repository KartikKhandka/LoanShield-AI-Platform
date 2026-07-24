import argparse
import json
from pathlib import Path
from typing import Tuple, Dict
import pandas as pd
import numpy as np
from sklearn.compose import ColumnTransformer
from sklearn.impute import SimpleImputer
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import OneHotEncoder, StandardScaler
from sklearn.model_selection import train_test_split
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from xgboost import XGBClassifier
from lightgbm import LGBMClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score
import joblib

MODEL_DIR = Path("models")
MODEL_DIR.mkdir(parents=True, exist_ok=True)

NUMERIC_FEATURES = [
    "loan_amount",
    "annual_income",
    "employment_length_years",
    "credit_score",
    "debt_to_income_ratio",
    "open_accounts",
    "payment_history_score",
    "loan_term_months",
    "interest_rate",
    "delinquency_count",
]
CATEGORICAL_FEATURES = ["home_ownership", "purpose"]


class LoanModelTrainer:
    def __init__(self, data_path: Path):
        self.data_path = data_path
        self.model_path = MODEL_DIR / "best_model.joblib"
        self.explainer_path = MODEL_DIR / "shap_explainer.joblib"

    def load_data(self) -> pd.DataFrame:
        raw = pd.read_csv(self.data_path)
        return raw

    def preprocess(self, df: pd.DataFrame) -> Tuple[pd.DataFrame, pd.Series]:
        df = df.copy()
        df = df.rename(columns={"default": "target"})
        df["employment_length_years"] = df["employment_length_years"].fillna(df["employment_length_years"].median())
        df["debt_to_income_ratio"] = df["debt_to_income_ratio"].replace([np.inf, -np.inf], np.nan).fillna(0.0)
        df["payment_history_score"] = df["payment_history_score"].fillna(df["payment_history_score"].median())
        df["delinquency_count"] = df["delinquency_count"].fillna(0)

        df = df.dropna(subset=NUMERIC_FEATURES + ["target"])
        X = df[NUMERIC_FEATURES + CATEGORICAL_FEATURES]
        y = df["target"].astype(int)
        return X, y

    def build_pipeline(self) -> Pipeline:
        numeric_pipeline = Pipeline(
            steps=[
                ("imputer", SimpleImputer(strategy="median")),
                ("scaler", StandardScaler()),
            ]
        )
        categorical_pipeline = Pipeline(
            steps=[
                ("imputer", SimpleImputer(strategy="constant", fill_value="missing")),
                ("encoder", OneHotEncoder(handle_unknown="ignore")),
            ]
        )
        full_preprocess = ColumnTransformer(
            transformers=[
                ("num", numeric_pipeline, NUMERIC_FEATURES),
                ("cat", categorical_pipeline, CATEGORICAL_FEATURES),
            ]
        )
        pipeline = Pipeline(
            steps=[
                ("preprocess", full_preprocess),
                ("classifier", RandomForestClassifier(class_weight="balanced_subsample", max_depth=5, random_state=42, n_jobs=-1)),
            ]
        )
        return pipeline

    def train(self) -> Dict:
        df = self.load_data()
        X, y = self.preprocess(df)
        x_train, x_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
        pipeline = self.build_pipeline()
        pipeline.fit(x_train, y_train)

        predictions = pipeline.predict(x_test)
        probabilities = pipeline.predict_proba(x_test)[:, 1]
        metrics = {
            "accuracy": accuracy_score(y_test, predictions),
            "precision": precision_score(y_test, predictions, zero_division=0),
            "recall": recall_score(y_test, predictions, zero_division=0),
            "f1_score": f1_score(y_test, predictions, zero_division=0),
            "roc_auc": roc_auc_score(y_test, probabilities),
        }
        joblib.dump(pipeline, self.model_path)
        metrics_path = MODEL_DIR / "metrics.json"
        with open(metrics_path, "w") as f:
            json.dump(metrics, f, indent=2)
        return {"metrics": metrics, "model_path": str(self.model_path)}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Train loan default prediction models.")
    parser.add_argument("--data-path", type=str, required=True, help="Path to training CSV file.")
    args = parser.parse_args()

    trainer = LoanModelTrainer(Path(args.data_path))
    result = trainer.train()
    print("Training complete")
    print(result)
