from pathlib import Path
from typing import List
import joblib
import shap
import pandas as pd
import matplotlib.pyplot as plt

EXPLAINER_PATH = Path("models/shap_explainer.joblib")


def save_feature_importance(explainer, shap_values, feature_names: List[str], output_path: Path):
    plt.figure(figsize=(10, 6))
    shap.summary_plot(shap_values, feature_names=feature_names, show=False)
    plt.tight_layout()
    output_path.parent.mkdir(parents=True, exist_ok=True)
    plt.savefig(output_path, dpi=200)
    plt.close()


def build_explainer(model, training_data: pd.DataFrame):
    explainer = shap.Explainer(model.predict_proba, training_data)
    joblib.dump(explainer, EXPLAINER_PATH)
    return explainer


def explain_sample(explainer, sample: pd.DataFrame):
    shap_values = explainer(sample)
    return shap_values
