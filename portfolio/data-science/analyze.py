"""Exploratory analysis of a synthetic student-performance dataset."""
from pathlib import Path
import pandas as pd
import matplotlib.pyplot as plt

ROOT = Path(__file__).resolve().parent
DATA_PATH = ROOT / "data" / "student_performance.csv"
OUTPUT_DIR = ROOT / "outputs"
REQUIRED_COLUMNS = {
    "student_id", "study_hours_per_week", "attendance_percent",
    "previous_score", "final_score",
}


def load_data(path: Path = DATA_PATH) -> pd.DataFrame:
    """Load CSV data and validate required columns and numeric ranges."""
    df = pd.read_csv(path)
    missing_columns = REQUIRED_COLUMNS.difference(df.columns)
    if missing_columns:
        raise ValueError(f"Missing required columns: {sorted(missing_columns)}")
    numeric = [
        "study_hours_per_week", "attendance_percent",
        "previous_score", "final_score",
    ]
    for column in numeric:
        df[column] = pd.to_numeric(df[column], errors="coerce")
    if df[numeric].isna().any().any():
        raise ValueError("Numeric columns contain missing or invalid values.")
    if not df["attendance_percent"].between(0, 100).all():
        raise ValueError("Attendance must be between 0 and 100.")
    if not df[["previous_score", "final_score"]].apply(
        lambda col: col.between(0, 100).all()
    ).all():
        raise ValueError("Scores must be between 0 and 100.")
    return df


def summarise(df: pd.DataFrame) -> dict:
    """Return transparent descriptive statistics and correlations."""
    return {
        "records": int(len(df)),
        "mean_final_score": round(float(df["final_score"].mean()), 2),
        "median_final_score": round(float(df["final_score"].median()), 2),
        "mean_attendance": round(float(df["attendance_percent"].mean()), 2),
        "correlations": df[
            ["study_hours_per_week", "attendance_percent",
             "previous_score", "final_score"]
        ].corr()["final_score"].round(3).to_dict(),
    }


def create_visualisation(df: pd.DataFrame, output_path: Path) -> None:
    """Save a histogram of final scores."""
    output_path.parent.mkdir(parents=True, exist_ok=True)
    fig, ax = plt.subplots(figsize=(8, 5))
    ax.hist(df["final_score"], bins=8, edgecolor="black")
    ax.set(title="Final-score distribution (synthetic data)",
           xlabel="Final score", ylabel="Number of records")
    fig.tight_layout()
    fig.savefig(output_path, dpi=150)
    plt.close(fig)


def main() -> None:
    df = load_data()
    print("Dataset: synthetic demonstration data")
    print(f"Rows: {len(df)}")
    print("\nMissing values:\n", df.isna().sum().to_string())
    print("\nSummary:\n", df.describe().round(2).to_string())
    print("\nFinal-score analysis:\n", summarise(df))
    create_visualisation(df, OUTPUT_DIR / "score_distribution.png")
    print(f"\nChart saved to {OUTPUT_DIR / 'score_distribution.png'}")


if __name__ == "__main__":
    main()
