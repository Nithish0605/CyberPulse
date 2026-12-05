
import pandas as pd
import numpy as np
import joblib
import matplotlib

matplotlib.use("Agg")

import matplotlib.pyplot as plt

from pathlib import Path
from sklearn.ensemble import IsolationForest
from sklearn.model_selection import train_test_split

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_PATH = BASE_DIR / "processed_data" / "cleaned_data.csv"
MODEL_DIR = BASE_DIR / "saved_models"
REPORT_DIR = BASE_DIR / "reports"

print("=" * 50)
print("CYBERPULSE - ANOMALY DETECTION")
print("=" * 50)

samples = []

for chunk in pd.read_csv(DATA_PATH, chunksize=100000):

    normal = chunk[chunk["Target"] == 0]

    if not normal.empty:
        samples.append(
            normal.sample(frac=0.03, random_state=42)
        )

df = pd.concat(samples, ignore_index=True)

X = df.drop(columns=["Label", "Target"])
X = X.select_dtypes(include=np.number)
X = X.drop_duplicates()

X_train, X_test = train_test_split(
    X,
    test_size=0.2,
    random_state=42
)

print("Training records:", len(X_train))
print("Testing records:", len(X_test))

model = IsolationForest(
    n_estimators=100,
    contamination=0.05,
    random_state=42,
    n_jobs=-1
)

print("\nTraining Isolation Forest...")

model.fit(X_train)

predictions = model.predict(X_test)

normal_count = int((predictions == 1).sum())
anomaly_count = int((predictions == -1).sum())

print("\nANOMALY ANALYSIS")
print("Normal records:", normal_count)
print("Flagged records:", anomaly_count)

joblib.dump(
    model,
    MODEL_DIR / "isolation_forest.pkl"
)

plt.style.use("dark_background")

plt.figure(figsize=(8, 6))

bars = plt.bar(
    ["Normal", "Flagged"],
    [normal_count, anomaly_count],
    color=["#22c55e", "#f59e0b"]
)

plt.bar_label(bars, padding=5)
plt.title("CyberPulse - Anomaly Analysis")
plt.ylabel("Number of Records")
plt.margins(y=0.15)
plt.tight_layout()

plt.savefig(
    REPORT_DIR / "anomaly_detection.png",
    dpi=300
)

plt.close()

print("\nAnomaly detection model saved!")
print("Analysis chart generated successfully!")
