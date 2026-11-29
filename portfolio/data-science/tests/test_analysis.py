import unittest
from pathlib import Path
import sys

PROJECT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT))
from analyze import load_data, summarise  # noqa: E402


class AnalysisTests(unittest.TestCase):
    def test_dataset_loads_and_has_expected_rows(self):
        frame = load_data(PROJECT / "data" / "student_performance.csv")
        self.assertEqual(len(frame), 30)

    def test_summary_has_expected_keys(self):
        result = summarise(load_data(PROJECT / "data" / "student_performance.csv"))
        self.assertIn("mean_final_score", result)
        self.assertIn("correlations", result)
        self.assertGreaterEqual(result["mean_final_score"], 0)
        self.assertLessEqual(result["mean_final_score"], 100)


if __name__ == "__main__":
    unittest.main()
