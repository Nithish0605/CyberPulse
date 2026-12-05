
import pandas as pd
import numpy as np
from pathlib import Path
from sklearn.model_selection import train_test_split

BASE_DIR = Path(__file__).resolve().parent.parent

DATA_PATH = BASE_DIR / "processed_data" / "cleaned_data.csv"

print("=" * 50)
print("CYBERPULSE - DATA VALIDATION")
print("=" * 50)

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

train_hashes = pd.util.hash_pandas_object(
    X_train, index=False
)

test_hashes = pd.util.hash_pandas_object(
    X_test, index=False
)

overlap = test_hashes.isin(train_hashes)

print("Training records:", len(X_train))
print("Testing records:", len(X_test))
print("Numerical features:", X.shape[1])

print("\nDuplicate feature records across splits:",
      int(overlap.sum()))

print("Missing values:", X.isnull().sum().sum())
print("Infinite values:", np.isinf(X.to_numpy()).sum())

if overlap.sum() == 0:
    print("\nNo exact feature overlap detected.")
else:
    print("\nFeature overlap detected.")
    print("Further cleaning is required.")

print("\nValidation check completed!")
# Remove overlapping testing records

X_test_clean = X_test.loc[~overlap].copy()
y_test_clean = y_test.loc[~overlap].copy()

clean_hashes = pd.util.hash_pandas_object(
    X_test_clean, index=False
)

remaining_overlap = clean_hashes.isin(train_hashes).sum()

print("\n" + "=" * 50)
print("FEATURE OVERLAP CORRECTION")
print("=" * 50)

print("Original test records:", len(X_test))
print("Removed records:", int(overlap.sum()))
print("Clean test records:", len(X_test_clean))
print("Remaining overlap:", remaining_overlap)

if remaining_overlap == 0:
    print("\nExact feature overlap removed successfully!")
import joblib
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score
)

model = joblib.load(
    BASE_DIR / "saved_models" / "xgboost.pkl"
)

predictions = model.predict(X_test_clean)

print("\nCORRECTED MODEL PERFORMANCE")
print("=" * 50)

print("Accuracy:",
      accuracy_score(y_test_clean, predictions))

print("Precision:",
      precision_score(y_test_clean, predictions))

print("Recall:",
      recall_score(y_test_clean, predictions))

print("F1 Score:",
      f1_score(y_test_clean, predictions))

print("\nCorrected evaluation completed!")