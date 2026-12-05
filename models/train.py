
import pandas as pd
import numpy as np
import joblib
from pathlib import Path

from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.pipeline import Pipeline
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    classification_report
)

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_PATH = BASE_DIR / "processed_data" / "cleaned_data.csv"
MODEL_DIR = BASE_DIR / "saved_models"

MODEL_DIR.mkdir(exist_ok=True)

print("=" * 50)
print("CYBERPULSE - BASELINE MODEL TRAINING")
print("=" * 50)

print("Loading dataset...")

samples = []

for chunk in pd.read_csv(DATA_PATH, chunksize=100000):
    samples.append(chunk.sample(frac=0.1, random_state=42))

df = pd.concat(samples, ignore_index=True)

print("Training dataset shape:", df.shape)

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

model = Pipeline([
    ("scaler", StandardScaler()),
    ("classifier", LogisticRegression(
        max_iter=1000,
        class_weight="balanced",
        random_state=42
    ))
])

print("\nTraining Logistic Regression...")
model.fit(X_train, y_train)

predictions = model.predict(X_test)

print("\nMODEL PERFORMANCE")
print("Accuracy:", accuracy_score(y_test, predictions))
print("Precision:", precision_score(y_test, predictions))
print("Recall:", recall_score(y_test, predictions))
print("F1 Score:", f1_score(y_test, predictions))

print("\nClassification Report:")
print(classification_report(
    y_test,
    predictions,
    target_names=["Normal", "Suspicious"]
))

joblib.dump(
    model,
    MODEL_DIR / "logistic_regression.pkl"
)

print("\nModel saved successfully!")
