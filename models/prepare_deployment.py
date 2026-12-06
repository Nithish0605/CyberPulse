import pandas as pd
import json
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_PATH = BASE_DIR / "processed_data" / "cleaned_data.csv"
OUTPUT_DIR = BASE_DIR / "backend" / "data"

OUTPUT_DIR.mkdir(exist_ok=True)

batches = []
normal = 0
suspicious = 0

for index, chunk in enumerate(
    pd.read_csv(
        DATA_PATH,
        usecols=["Target"],
        chunksize=10000
    )
):
    n = int((chunk["Target"] == 0).sum())
    s = int((chunk["Target"] == 1).sum())

    normal += n
    suspicious += s

    batches.append({
        "batch": index + 1,
        "normal": n,
        "suspicious": s,
        "total": n + s
    })

total = normal + suspicious

data = {
    "statistics": {
        "total_records": total,
        "normal_records": normal,
        "suspicious_records": suspicious,
        "normal_percentage": round(normal / total * 100, 2),
        "suspicious_percentage": round(suspicious / total * 100, 2)
    },
    "traffic_monitor": {
        "mode": "Recorded dataset replay",
        "batches": batches
    }
}

with open(
    OUTPUT_DIR / "dashboard_data.json",
    "w",
    encoding="utf-8"
) as file:
    json.dump(data, file, indent=4)

print("Deployment data generated successfully!")
print("Total records:", total)
print("Saved location:", OUTPUT_DIR)