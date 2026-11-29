# Student Academic Performance Analysis

A beginner-friendly, reproducible data-analysis project using Python. It explores how study time, attendance and previous assessment scores relate to a synthetic final score.

## Learning objectives

- Load a CSV dataset and validate its structure.
- Check missing values and data types.
- Load the CSV into SQLite and run SQL aggregation queries.
- Calculate descriptive statistics and grouped summaries.
- Explore relationships between numeric variables.
- Produce a chart and communicate limitations.

## Dataset

`data/student_performance.csv` is **synthetic demonstration data** generated for this portfolio. It does not describe real students, a real institution or a research sample. Do not use its results to make claims about actual student populations.

Columns:
- `student_id`: anonymous synthetic row identifier
- `study_hours_per_week`: reported weekly study hours
- `attendance_percent`: attendance percentage
- `previous_score`: previous assessment score out of 100
- `final_score`: final assessment score out of 100

## Setup

Python 3.10 or newer is recommended.

```bash
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python analyze.py
```

The script prints a summary and writes `outputs/score_distribution.png`. Run `python sql_analysis.py` to load the CSV into an in-memory SQLite database and execute the example SQL analysis. The standalone queries are also documented in `sql/queries.sql`.

## Tests

```bash
python -m unittest discover -s tests -v
python sql_analysis.py
```

## Interpretation

The script calculates descriptive statistics and Pearson correlations. Correlation is not causation. Because the data are synthetic and small, the output is for demonstrating a workflow only; it is not evidence about educational outcomes.

## Possible extensions

- Replace the synthetic data with a properly licensed public dataset.
- Add SQL storage and reproducible queries.
- Compare multiple models only after checking data quality and avoiding leakage.
- Add a notebook documenting the analysis decisions.

## Author

Okupa Isidahome Osagie
