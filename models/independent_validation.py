import pandas as pd
import numpy as np

from pathlib import Path
from sklearn.pipeline import Pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import classification_report, accuracy_score

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_DIR = BASE_DIR / "dataset"

files = sorted(DATA_DIR.rglob("*.csv"))

train_data = []
test_data = []

print("CYBERPULSE - HELD-OUT DAY VALIDATION")

for file in files:

    df = pd.read_csv(file, low_memory=False)
    df.columns = df.columns.str.strip()

    df = df.replace([np.inf, -np.inf], np.nan)
    df = df.dropna().drop_duplicates()

    df = df.sample(frac=0.05, random_state=42)

    if "friday" in file.name.lower():
        test_data.append(df)
    else:
        train_data.append(df)

if not train_data or not test_data:
    raise ValueError("Required dataset files not found")

train = pd.concat(train_data, ignore_index=True)
test = pd.concat(test_data, ignore_index=True)

y_train = (train["Label"].str.strip() != "BENIGN").astype(int)
y_test = (test["Label"].str.strip() != "BENIGN").astype(int)

X_train = train.drop(columns=["Label"])
X_train = X_train.select_dtypes(include=np.number)

X_test = test[X_train.columns]

train_hash = pd.util.hash_pandas_object(
    X_train, index=False
)

test_hash = pd.util.hash_pandas_object(
    X_test, index=False
)

keep = ~test_hash.isin(train_hash)

X_test = X_test.loc[keep]
y_test = y_test.loc[keep]

model = Pipeline([
    ("scaler", StandardScaler()),
    ("classifier", LogisticRegression(
        max_iter=1000,
        class_weight="balanced",
        random_state=42
    ))
])

print("Training records:", len(X_train))
print("Testing records:", len(X_test))

model.fit(X_train, y_train)

predictions = model.predict(X_test)

print("\nHeld-out day accuracy:",
      accuracy_score(y_test, predictions))

print("\nClassification Report:")
print(classification_report(
    y_test,
    predictions,
    labels=[0, 1],
    target_names=["Normal", "Suspicious"],
    digits=4,
    zero_division=0
))

print("\nIndependent validation experiment completed!")