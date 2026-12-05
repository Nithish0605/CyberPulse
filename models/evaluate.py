
import pandas as pd
import numpy as np
import joblib
import matplotlib

matplotlib.use("Agg")

import matplotlib.pyplot as plt
import seaborn as sns

from pathlib import Path
from sklearn.model_selection import train_test_split
from sklearn.metrics import (
    confusion_matrix,
    classification_report,
    roc_curve,
    roc_auc_score,
    precision_recall_curve,
    average_precision_score
)

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_PATH = BASE_DIR / "processed_data" / "cleaned_data.csv"
MODEL_DIR = BASE_DIR / "saved_models"
REPORT_DIR = BASE_DIR / "reports"

REPORT_DIR.mkdir(exist_ok=True)

print("=" * 50)
print("CYBERPULSE - MODEL EVALUATION")
print("=" * 50)

# Load the same dataset sample

samples = []

for chunk in pd.read_csv(DATA_PATH, chunksize=100000):
    samples.append(
        chunk.sample(frac=0.1, random_state=42)
    )

df = pd.concat(samples, ignore_index=True)

X = df.drop(columns=["Label", "Target"])
X = X.select_dtypes(include=np.number)
y = df["Target"]

X_train, X_test, y_train, y_test = train_test_split(
    X,
    y,
    test_size=0.2,
    random_state=42,
    stratify=y
)

# Load trained model

model = joblib.load(MODEL_DIR / "xgboost.pkl")

predictions = model.predict(X_test)
probabilities = model.predict_proba(X_test)[:, 1]

plt.style.use("dark_background")

# 1. Confusion Matrix

cm = confusion_matrix(y_test, predictions)

plt.figure(figsize=(8, 6))

sns.heatmap(
    cm,
    annot=True,
    fmt="d",
    cmap="Blues",
    xticklabels=["Normal", "Suspicious"],
    yticklabels=["Normal", "Suspicious"]
)

plt.title("CyberPulse - Confusion Matrix")
plt.xlabel("Predicted Class")
plt.ylabel("Actual Class")
plt.tight_layout()
plt.savefig(
    REPORT_DIR / "confusion_matrix.png",
    dpi=300
)
plt.close()

# 2. ROC Curve

fpr, tpr, _ = roc_curve(y_test, probabilities)
auc_score = roc_auc_score(y_test, probabilities)

plt.figure(figsize=(8, 6))

plt.plot(
    fpr,
    tpr,
    color="#38bdf8",
    linewidth=2,
    label=f"AUC = {auc_score:.4f}"
)

plt.plot([0, 1], [0, 1], "--", color="gray")
plt.xlabel("False Positive Rate")
plt.ylabel("True Positive Rate")
plt.title("CyberPulse - ROC Curve")
plt.legend()
plt.tight_layout()
plt.savefig(REPORT_DIR / "roc_curve.png", dpi=300)
plt.close()

# 3. Precision-Recall Curve

precision, recall, _ = precision_recall_curve(
    y_test,
    probabilities
)

ap = average_precision_score(y_test, probabilities)

plt.figure(figsize=(8, 6))

plt.plot(
    recall,
    precision,
    color="#22c55e",
    linewidth=2,
    label=f"AP = {ap:.4f}"
)

plt.xlabel("Recall")
plt.ylabel("Precision")
plt.title("CyberPulse - Precision Recall Curve")
plt.legend()
plt.tight_layout()
plt.savefig(
    REPORT_DIR / "precision_recall_curve.png",
    dpi=300
)
plt.close()

# 4. Evaluation Statistics

tn, fp, fn, tp = cm.ravel()

false_positive_rate = fp / (fp + tn)

print("\nClassification Report:")
print(classification_report(
    y_test,
    predictions,
    target_names=["Normal", "Suspicious"]
))

print("True Negatives:", tn)
print("False Positives:", fp)
print("False Negatives:", fn)
print("True Positives:", tp)

print("\nROC AUC:", round(auc_score, 6))
print("Average Precision:", round(ap, 6))
print(
    "False Positive Rate:",
    round(false_positive_rate * 100, 4),
    "%"
)

print("\nAll evaluation charts saved successfully!")
print("Saved location:", REPORT_DIR)
