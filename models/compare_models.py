
import pandas as pd
import numpy as np
import joblib
import matplotlib

matplotlib.use("Agg")

import matplotlib.pyplot as plt
from pathlib import Path
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score
)
from xgboost import XGBClassifier

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_PATH = BASE_DIR / "processed_data" / "cleaned_data.csv"
MODEL_DIR = BASE_DIR / "saved_models"
REPORT_DIR = BASE_DIR / "reports"

print("CYBERPULSE - MODEL COMPARISON")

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

models = {
    "Logistic Regression": joblib.load(
        MODEL_DIR / "logistic_regression.pkl"
    ),

    "Random Forest": RandomForestClassifier(
        n_estimators=50,
        max_depth=15,
        class_weight="balanced",
        random_state=42,
        n_jobs=-1
    ),

    "XGBoost": XGBClassifier(
        n_estimators=100,
        max_depth=6,
        learning_rate=0.1,
        eval_metric="logloss",
        random_state=42,
        n_jobs=-1
    )
}

results = []

for name, model in models.items():

    print("\nProcessing:", name)

    if name != "Logistic Regression":
        model.fit(X_train, y_train)

    predictions = model.predict(X_test)

    results.append({
        "Model": name,
        "Accuracy": accuracy_score(y_test, predictions),
        "Precision": precision_score(y_test, predictions),
        "Recall": recall_score(y_test, predictions),
        "F1 Score": f1_score(y_test, predictions)
    })

    filename = name.lower().replace(" ", "_") + ".pkl"

    joblib.dump(model, MODEL_DIR / filename)

    print(name, "- Completed")

results_df = pd.DataFrame(results)

print("\nMODEL COMPARISON RESULTS")
print(results_df.to_string(index=False))

results_df.to_csv(
    REPORT_DIR / "model_comparison.csv",
    index=False
)

plt.style.use("dark_background")

ax = results_df.set_index("Model").plot(
    kind="bar",
    figsize=(12, 7),
    color=["#38bdf8", "#22c55e", "#f59e0b", "#a78bfa"]
)

plt.title("CyberPulse - ML Model Comparison")
plt.ylabel("Performance Score")
plt.ylim(0, 1.1)
plt.xticks(rotation=0)
plt.legend(loc="lower right")
plt.tight_layout()

plt.savefig(
    REPORT_DIR / "model_comparison.png",
    dpi=300
)

plt.close()

print("\nModel comparison completed successfully!")
