
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from pathlib import Path
from functools import lru_cache
import pandas as pd
import json
import os

BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_DIR = BASE_DIR / "saved_models"
REPORT_DIR = BASE_DIR / "reports"
DATA_PATH = BASE_DIR / "processed_data" / "cleaned_data.csv"
DEPLOYMENT_DATA = BASE_DIR / "backend" / "data" / "dashboard_data.json"

app = FastAPI(
    title="CyberPulse API",
    description="AI-Powered Network Security Analytics",
    version="3.0.0"
)

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173"
]

frontend_url = os.getenv("FRONTEND_URL")

if frontend_url:
    origins.append(frontend_url.rstrip("/"))

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=False,
    allow_methods=["GET"],
    allow_headers=["*"]
)

REPORT_DIR.mkdir(parents=True, exist_ok=True)

app.mount(
    "/reports",
    StaticFiles(directory=str(REPORT_DIR)),
    name="reports"
)


@lru_cache(maxsize=1)
def load_deployment_data():

    if not DEPLOYMENT_DATA.exists():
        raise HTTPException(
            status_code=404,
            detail="Deployment data not found"
        )

    with open(DEPLOYMENT_DATA, encoding="utf-8") as file:
        return json.load(file)


@app.get("/")
def home():

    return {
        "project": "CyberPulse",
        "status": "Online",
        "version": "3.0.0"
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
        ).exists(),
        "deployment_data": DEPLOYMENT_DATA.exists(),
        "mode": (
            "Local Dataset"
            if DATA_PATH.exists()
            else "Cloud Demo"
        )
    }


@app.get("/api/statistics")
def statistics():

    if not DATA_PATH.exists():
        return load_deployment_data()["statistics"]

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


@lru_cache(maxsize=1)
def recorded_traffic_summary():

    if not DATA_PATH.exists():
        return load_deployment_data()[
            "traffic_monitor"
        ]["batches"]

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
