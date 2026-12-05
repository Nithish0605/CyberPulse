
import pandas as pd
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
import seaborn as sns
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
DATA_PATH = BASE_DIR / "processed_data" / "cleaned_data.csv"
REPORT_DIR = BASE_DIR / "reports"

REPORT_DIR.mkdir(exist_ok=True)

print("CYBERPULSE - EXPLORATORY DATA ANALYSIS")

df = pd.read_csv(
    DATA_PATH,
    usecols=["Target", "Label", "Flow Duration"]
)

print("Total records:", len(df))

plt.style.use("dark_background")
sns.set_theme(style="darkgrid")
plt.style.use("dark_background")

# Chart 1: Traffic Distribution

counts = df["Target"].value_counts().reindex([0, 1])

plt.figure(figsize=(8, 6))
plt.pie(
    counts,
    labels=["Normal", "Suspicious"],
    autopct="%1.2f%%",
    colors=["#22c55e", "#ef4444"],
    wedgeprops={"width": 0.4}
)

plt.title("CyberPulse - Traffic Distribution")
plt.tight_layout()
plt.savefig(REPORT_DIR / "traffic_distribution.png", dpi=300)
plt.close()

# Chart 2: Traffic Class Comparison

plt.figure(figsize=(8, 6))

bars = plt.bar(
    ["Normal", "Suspicious"],
    counts,
    color=["#22c55e", "#ef4444"]
)

plt.bar_label(bars, fmt="%.0f", padding=5)
plt.title("Network Traffic Class Comparison")
plt.ylabel("Number of Records")
plt.margins(y=0.15)
plt.tight_layout()
plt.savefig(REPORT_DIR / "class_comparison.png", dpi=300)
plt.close()

# Chart 3: Flow Duration Distribution

sample = df.sample(
    n=min(50000, len(df)),
    random_state=42
)

plt.figure(figsize=(10, 6))

sns.histplot(
    data=sample,
    x="Flow Duration",
    bins=50,
    color="#38bdf8"
)

plt.title("Network Flow Duration Distribution")
plt.tight_layout()
plt.savefig(REPORT_DIR / "flow_duration.png", dpi=300)
plt.close()

print("\nAll charts generated successfully!")
print("Saved location:", REPORT_DIR)
