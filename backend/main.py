
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path
import pandas as pd

BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_DIR = BASE_DIR / "saved_models"
REPORT_DIR = BASE_DIR / "reports"
DATA_PATH = BASE_DIR / "processed_data" / "cleaned_data.csv"

app = FastAPI(
    title="CyberPulse API",
    description="AI-Powered Network Security Analytics",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173"
    ],
    allow_credentials=False,
    allow_methods=["GET"],
    allow_headers=["*"]
)

app.mount(
    "/reports",
    StaticFiles(directory=str(REPORT_DIR)),
    name="reports"
)

@app.get("/")
def home():
    return {
        "project": "CyberPulse",
        "status": "Online",
        "version": "1.0.0"
    }

@app.get("/api/health")
def health():
    return {
        "backend": "Running",
        "xgboost": (
            MODEL_DIR / "xgboost.pkl"
        ).exists(),
        "isolation_forest": (
            MODEL_DIR / "isolation_forest.pkl"
        ).exists()
    }

@app.get("/api/statistics")
def statistics():

    if not DATA_PATH.exists():
        raise HTTPException(
            status_code=404,
            detail="Dataset not found"
        )

    normal = 0
    suspicious = 0

    for chunk in pd.read_csv(
        DATA_PATH,
        usecols=["Target"],
        chunksize=100000
    ):
        normal += int((chunk["Target"] == 0).sum())
        suspicious += int((chunk["Target"] == 1).sum())

    total = normal + suspicious

    return {
        "total_records": total,
        "normal_records": normal,
        "suspicious_records": suspicious,
        "normal_percentage": round(
            normal / total * 100, 2
        ) if total else 0,
        "suspicious_percentage": round(
            suspicious / total * 100, 2
        ) if total else 0
    }

@app.get("/api/model-performance")
def model_performance():

    file = REPORT_DIR / "model_comparison.csv"

    if not file.exists():
        raise HTTPException(
            status_code=404,
            detail="Model report not found"
        )

    df = pd.read_csv(file)

    return {
        "models": df.to_dict(orient="records"),
        "evaluation": "Initial random-split benchmark"
    }

@app.get("/api/reports")
def reports():

    files = sorted(REPORT_DIR.glob("*.png"))

    return {
        "reports": [
            {
                "name": file.stem,
                "url": f"/reports/{file.name}"
            }
            for file in files
        ]
    }
from functools import lru_cache

@lru_cache(maxsize=1)
def recorded_traffic_summary():

    batches = []

    for index, chunk in enumerate(
        pd.read_csv(
            DATA_PATH,
            usecols=["Target"],
            chunksize=10000
        )
    ):
        batches.append({
            "batch": index + 1,
            "normal": int((chunk["Target"] == 0).sum()),
            "suspicious": int((chunk["Target"] == 1).sum()),
            "total": len(chunk)
        })

    return batches

@app.get("/api/traffic-monitor")
def traffic_monitor():
    return {
        "mode": "Recorded dataset replay",
        "batches": recorded_traffic_summary()
    }