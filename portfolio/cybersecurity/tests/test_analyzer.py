import unittest
from pathlib import Path
import sys

PROJECT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(PROJECT))
from analyzer import analyse_lines  # noqa: E402


class AnalyzerTests(unittest.TestCase):
    def test_flags_repeated_failures(self):
        lines = [
            "Nov 20 10:01:02 host sshd[1]: Failed password for admin from 192.0.2.1 port 22 ssh2",
            "Nov 20 10:01:03 host sshd[2]: Failed password for admin from 192.0.2.1 port 23 ssh2",
        ]
        result = analyse_lines(lines, threshold=2)
        self.assertEqual(result["failed_events"], 2)
        self.assertEqual(result["alerts"][0]["ip"], "192.0.2.1")

    def test_ignores_successful_login_lines(self):
        result = analyse_lines([
            "Nov 20 10:01:03 host sshd[2]: Accepted password for user from 192.0.2.1 port 22 ssh2"
        ])
        self.assertEqual(result["failed_events"], 0)

    def test_rejects_invalid_threshold(self):
        with self.assertRaises(ValueError):
            analyse_lines([], threshold=0)


if __name__ == "__main__":
    unittest.main()
