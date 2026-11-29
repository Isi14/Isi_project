import unittest
from pathlib import Path
import sys

PROJECT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT))
from sql_analysis import run_sql_analysis  # noqa: E402


class SqlAnalysisTests(unittest.TestCase):
    def test_sql_query_returns_all_rows_and_groups(self):
        result = run_sql_analysis(PROJECT / "data" / "student_performance.csv")
        self.assertEqual(result["records"], 30)
        self.assertGreater(len(result["attendance_groups"]), 0)
        self.assertGreater(result["average_final_score"], 0)


if __name__ == "__main__":
    unittest.main()
