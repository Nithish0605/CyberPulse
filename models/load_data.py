
import pandas as pd
from pathlib import Path

dataset_path = Path(__file__).resolve().parent.parent / "dataset"
csv_files = sorted(dataset_path.rglob("*.csv"))

print("CYBERPULSE - DATASET ANALYSIS")
print("Total CSV files:", len(csv_files))

if not csv_files:
    print("No CSV files found!")
    exit()

for file in csv_files:
    print(file.name)

df = pd.read_csv(csv_files[0])
df.columns = df.columns.str.strip()

print("\nDataset Shape:", df.shape)
print("\nFirst 5 Records:")
print(df.head())

print("\nMissing Values:", df.isnull().sum().sum())
print("\nDataset loaded successfully!")
