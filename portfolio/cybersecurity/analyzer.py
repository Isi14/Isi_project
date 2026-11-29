"""Offline analyser for common OpenSSH failed-password log entries."""
from collections import Counter
from pathlib import Path
import argparse
import re

FAILED_PASSWORD = re.compile(
    r"Failed password for (?:invalid user )?(?P<user>\S+) from "
    r"(?P<ip>(?:\d{1,3}\.){3}\d{1,3}) port \d+"
)


def analyse_lines(lines, threshold=5):
    """Return event count, per-IP counts and threshold alerts."""
    if threshold < 1:
        raise ValueError("threshold must be at least 1")
    counts = Counter()
    events = []
    for line in lines:
        match = FAILED_PASSWORD.search(line)
        if match:
            event = {"user": match.group("user"), "ip": match.group("ip")}
            events.append(event)
            counts[event["ip"]] += 1
    alerts = [
        {"ip": ip, "failed_attempts": count}
        for ip, count in sorted(counts.items())
        if count >= threshold
    ]
    return {
        "failed_events": len(events),
        "unique_source_ips": len(counts),
        "counts_by_ip": dict(sorted(counts.items())),
        "alerts": alerts,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("logfile", type=Path, help="Local text log to analyse")
    parser.add_argument("--threshold", type=int, default=5,
                        help="Alert after this many failures from one IP")
    args = parser.parse_args()
    if not args.logfile.is_file():
        parser.error(f"file not found: {args.logfile}")
    result = analyse_lines(args.logfile.read_text(
        encoding="utf-8", errors="replace"
    ).splitlines(), args.threshold)
    print("OFFLINE AUTHENTICATION LOG REVIEW")
    print(f"Failed-password events: {result['failed_events']}")
    print(f"Unique source IPs: {result['unique_source_ips']}")
    print("Counts by source IP:")
    for ip, count in result["counts_by_ip"].items():
        print(f"  {ip}: {count}")
    print("Threshold alerts (review required):")
    if not result["alerts"]:
        print("  None")
    for alert in result["alerts"]:
        print(f"  {alert['ip']}: {alert['failed_attempts']} failures")


if __name__ == "__main__":
    main()
