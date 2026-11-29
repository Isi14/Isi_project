"""Load the portfolio CSV into SQLite and run example analytical queries."""
from pathlib import Path
import sqlite3
import pandas as pd

ROOT = Path(__file__).resolve().parent
DATA_PATH = ROOT / "data" / "student_performance.csv"


def run_sql_analysis(csv_path: Path = DATA_PATH) -> dict:
    frame = pd.read_csv(csv_path)
    with sqlite3.connect(":memory:") as connection:
        frame.to_sql("student_performance", connection, index=False, if_exists="replace")
        total = connection.execute(
            "SELECT COUNT(*) FROM student_performance"
        ).fetchone()[0]
        averages = connection.execute(
            """SELECT ROUND(AVG(study_hours_per_week), 2),
                      ROUND(AVG(attendance_percent), 2),
                      ROUND(AVG(final_score), 2)
               FROM student_performance"""
        ).fetchone()
        attendance_groups = connection.execute(
            """SELECT CASE
                       WHEN attendance_percent < 70 THEN 'Below 70%'
                       WHEN attendance_percent < 85 THEN '70–84%'
                       ELSE '85% and above'
                   END AS attendance_band,
                   COUNT(*) AS records,
                   ROUND(AVG(final_score), 2) AS average_final_score
               FROM student_performance
               GROUP BY attendance_band
               ORDER BY attendance_band"""
        ).fetchall()
    return {
        "records": total,
        "average_study_hours": averages[0],
        "average_attendance": averages[1],
        "average_final_score": averages[2],
        "attendance_groups": attendance_groups,
    }


if __name__ == "__main__":
    print("SQLite analysis of synthetic demonstration data")
    for key, value in run_sql_analysis().items():
        print(f"{key}: {value}")
