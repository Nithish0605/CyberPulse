
import pandas as pd
from pathlib import Path
import json

BASE_DIR = Path(__file__).resolve().parent.parent
REPORT_DIR = BASE_DIR / "reports"
DATA_PATH = BASE_DIR / "processed_data" / "cleaned_data.csv"

normal = 0
suspicious = 0

for chunk in pd.read_csv(
    DATA_PATH,
    usecols=["Target"],
    chunksize=100000
):
    normal += int((chunk["Target"] == 0).sum())
    suspicious += int((chunk["Target"] == 1).sum())

models = pd.read_csv(
    REPORT_DIR / "model_comparison.csv"
)

best = models.loc[models["F1 Score"].idxmax()]

summary = {
    "project": "CyberPulse",
    "dataset": "CIC-IDS2017",
    "total_records": normal + suspicious,
    "normal_records": normal,
    "suspicious_records": suspicious,
    "models_compared": len(models),
    "best_model": str(best["Model"]),
    "accuracy": float(best["Accuracy"]),
    "precision": float(best["Precision"]),
    "recall": float(best["Recall"]),
    "f1_score": float(best["F1 Score"]),
    "evaluation": "Initial random-split benchmark",
    "monitoring": "Recorded dataset replay",
    "frameworks": [
        "FastAPI",
        "React",
        "Scikit-learn",
        "XGBoost"
    ]
}

with open(
    REPORT_DIR / "project_summary.json",
    "w",
    encoding="utf-8"
) as file:
    json.dump(summary, file, indent=4)

print(json.dumps(summary, indent=4))
print("\nProject summary generated successfully!")
