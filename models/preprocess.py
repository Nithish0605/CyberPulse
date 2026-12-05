
import pandas as pd
import numpy as np
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATASET_DIR = BASE_DIR / "dataset"
OUTPUT_DIR = BASE_DIR / "processed_data"

OUTPUT_DIR.mkdir(exist_ok=True)

files = sorted(DATASET_DIR.rglob("*.csv"))

print("=" * 50)
print("CYBERPULSE - DATA PREPROCESSING")
print("=" * 50)

if not files:
    raise FileNotFoundError("No CSV files found")

dataframes = []

for file in files:
    print("Loading:", file.name)

    df = pd.read_csv(file, low_memory=False)
    df.columns = df.columns.str.strip()

    df["Label"] = df["Label"].str.strip()
    df = df.replace([np.inf, -np.inf], np.nan)
    df = df.dropna()
    df = df.drop_duplicates()

    dataframes.append(df)

data = pd.concat(dataframes, ignore_index=True)
del dataframes

print("\nCombined dataset shape:", data.shape)

data = data.drop_duplicates()

print("Cleaned dataset shape:", data.shape)
print("Missing values:", data.isnull().sum().sum())

data["Target"] = (data["Label"] != "BENIGN").astype(int)

print("\nTraffic distribution:")
print(data["Target"].value_counts())

output_file = OUTPUT_DIR / "cleaned_data.csv"
data.to_csv(output_file, index=False)

print("\nCleaned dataset saved successfully!")
print("Saved location:", output_file)
