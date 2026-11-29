# Linux Authentication Log Analyser

A defensive, offline Python utility for learning how to inspect authentication events. It reads a supplied text file, counts failed-login events by source IP and reports sources that meet a configurable threshold.

## Skills demonstrated

- Linux authentication-log concepts.
- Text parsing and defensive input handling.
- Counting events and identifying repeated failures.
- Producing a concise incident-review report.
- Unit testing with Python's standard library.

## Safety and scope

This tool only analyses a local text file. It does not scan networks, attempt logins, exploit systems, block addresses or access remote machines. The included log is fabricated for training. A threshold match is an alert for human review, not proof of an attack; NAT, shared networks and misconfigured clients can produce repeated failures.

## Run

Python 3.10 or newer; no third-party dependencies required.

```bash
python analyzer.py sample_auth.log --threshold 3
```

Run tests:

```bash
python -m unittest discover -s tests -v
```

## Linux practice extension

On a Linux machine you control, inspect the authentication log location appropriate to that distribution (commonly `/var/log/auth.log` on Debian/Ubuntu or `/var/log/secure` on some RHEL-derived systems). Access may require administrator privileges. Do not upload real logs publicly: they can contain usernames, IP addresses and other sensitive operational details.

## Limitations and next steps

- Log formats vary; this parser supports common OpenSSH-style failed-password lines.
- It does not correlate events across hosts or understand successful-login context.
- Add structured JSON output, timestamps, allowlists and tests for additional log formats.
- In a real environment, integrate with approved monitoring and incident-response procedures.

## Author

Okupa Isidahome Osagie
