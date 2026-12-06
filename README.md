
# CyberPulse – Intelligent Threat Detection

AI-Powered Network Security Analytics Platform

## Overview

CyberPulse is an end-to-end machine learning
and cybersecurity analytics platform designed
to analyze recorded network traffic, classify
suspicious activity, identify unusual patterns,
and visualize security intelligence through
an interactive web dashboard.

## Key Features

- Machine Learning based traffic classification
- Multiple ML model comparison
- Isolation Forest anomaly detection experiment
- Explainable AI using SHAP
- Recorded network traffic replay
- Interactive security analytics dashboard
- Downloadable security summary reports
- REST API using FastAPI
- Responsive React.js frontend

## Dataset

CIC-IDS2017 – Canadian Institute for Cybersecurity

https://www.unb.ca/cic/datasets/ids-2017.html

| Parameter | Value |
|---|---:|
| Cleaned Records | 2,520,798 |
| Normal Records | 2,095,057 |
| Suspicious Records | 425,741 |
| Numerical Features | 78 |

## Model Performance

| Model | Accuracy | Precision | Recall | F1 Score |
|---|---|---|---|---|
| Logistic Regression | 93.85% | 74.11% | 97.66% | 84.27% |
| Random Forest | 99.86% | 99.55% | 99.60% | 99.58% |
| XGBoost | 99.88% | 99.67% | 99.60% | 99.64% |

XGBoost achieved the highest F1-score
in the initial random-split benchmark.

## Technology Stack

### Machine Learning

- Python
- Pandas
- NumPy
- Scikit-learn
- XGBoost
- SHAP
- Joblib

### Backend

- FastAPI
- Uvicorn

### Frontend

- React.js
- Vite
- Recharts
- Axios
- Lucide React
- CSS

## System Architecture

Recorded Dataset
        |
Data Preprocessing
        |
Machine Learning Models
        |
Evaluation and Explainable AI
        |
FastAPI Backend
        |
React Dashboard

## Model Evaluation

### Model Comparison

![Model Comparison](reports/model_comparison.png)

### Confusion Matrix

![Confusion Matrix](reports/confusion_matrix.png)

### ROC Curve

![ROC Curve](reports/roc_curve.png)

### Explainable AI

![SHAP Analysis](reports/shap_importance_distribution.png)

## Installation

Install Python and Node.js.

Create and activate a Python virtual environment:

    python -m venv venv
    venv\Scripts\activate.bat

Install Python dependencies:

    python -m pip install -r requirements.txt

Download the CIC-IDS2017 MachineLearningCSV
dataset and extract the CSV files into dataset/.

Generate the processed data and models:

    python models/preprocess.py
    python models/eda.py
    python models/train.py
    python models/compare_models.py
    python models/evaluate.py
    python models/validate.py
    python models/explain.py
    python models/anomaly_detection.py
    python models/project_summary.py

## Run Backend

From the project root:

    python -m uvicorn backend.main:app --reload

API Documentation:

http://127.0.0.1:8000/docs

## Run Frontend

Open a separate terminal:

    cd frontend
    npm install
    npm run dev -- --port 5173 --strictPort

Dashboard:

http://localhost:5173

## Limitations

- Designed for recorded dataset analysis.
- Monitoring is a replay simulation.
- Benchmark accuracy does not establish
  real-world intrusion detection performance.
- External validation remains pending.
- Live network capture and online model
  inference are not implemented.

## Future Enhancements

- Independent dataset validation
- Saved-model inference integration
- Automated security reporting
- Cloud deployment

## Author

NITHISH S

B.Tech – Artificial Intelligence and Machine Learning

## Disclaimer

This project is developed for educational,
research, and defensive cybersecurity purposes.


## Application Showcase

### CyberPulse 3.0 — Premium Edition

A premium white, indigo and violet interface with
interactive security analytics and machine learning
visualizations.

### Dashboard Overview
![Overview](screenshots/overview.png)

### Traffic Monitor
![Traffic Monitor](screenshots/traffic-monitor.png)

### Security Analytics
![Security Analytics](screenshots/security-analytics.png)

### Machine Learning Models
![ML Models](screenshots/ml-models.png)

### Evaluation Reports
![Reports](screenshots/reports.png)

### System Status
![System Status](screenshots/system-status.png)
