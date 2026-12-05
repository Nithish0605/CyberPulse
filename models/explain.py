import pandas as pd
import numpy as np
import joblib
import shap
import matplotlib

matplotlib.use("Agg")

import matplotlib.pyplot as plt
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_PATH = BASE_DIR / "processed_data" / "cleaned_data.csv"
MODEL_DIR = BASE_DIR / "saved_models"
REPORT_DIR = BASE_DIR / "reports"

REPORT_DIR.mkdir(exist_ok=True)

print("=" * 50)
print("CYBERPULSE - EXPLAINABLE AI")
print("=" * 50)

model = joblib.load(MODEL_DIR / "xgboost.pkl")

samples = []

for chunk in pd.read_csv(DATA_PATH, chunksize=100000):
    samples.append(
        chunk.sample(frac=0.001, random_state=42)
    )

df = pd.concat(samples, ignore_index=True)

X = df.drop(columns=["Label", "Target"])
X = X.select_dtypes(include=np.number)
X = X[model.feature_names_in_]

X_sample = X.sample(
    n=min(1000, len(X)),
    random_state=42
)

print("Calculating SHAP values...")

explainer = shap.TreeExplainer(model)
shap_values = explainer(X_sample)

global_importance = np.abs(shap_values.values).mean(axis=0)

plt.style.use("dark_background")

plt.figure(figsize=(8, 5))
plt.hist(
    global_importance,
    bins=20,
    color="#38bdf8",
    edgecolor="white"
)

plt.title("CyberPulse - Global Feature Importance Distribution")
plt.xlabel("Mean absolute SHAP value")
plt.ylabel("Feature count")
plt.tight_layout()

plt.savefig(
    REPORT_DIR / "shap_importance_distribution.png",
    dpi=300
)

plt.close()

print("\nExplainable AI analysis completed!")
print("Features analyzed:", X_sample.shape[1])
print("Records analyzed:", len(X_sample))
print("Chart saved successfully!")