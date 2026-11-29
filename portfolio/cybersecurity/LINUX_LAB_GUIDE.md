# Safe Linux Practice Lab (Windows + WSL)

This guide provides a beginner-friendly way to practise Linux commands and inspect fabricated authentication logs. Use only your own computer or an authorised lab.

## 1. Install a Linux environment

On supported Windows 10/11 systems, open PowerShell as Administrator and run:

    wsl --install -d Ubuntu

Restart if Windows requests it, launch Ubuntu from the Start menu, and create a Linux username and password. The password is not displayed while typing.

If WSL is unavailable on your Windows edition or managed device, use an approved university lab or a virtual machine you control. Do not change organisation-managed security settings without permission.

## 2. Practise basic commands

In the Ubuntu terminal:

    pwd
    whoami
    uname -a
    ls -la
    mkdir -p ~/security-practice
    cd ~/security-practice
    touch notes.txt
    printf 'Linux practice\n' > notes.txt
    cat notes.txt
    cp notes.txt notes-copy.txt
    mv notes-copy.txt notes-final.txt

Understand what each command does before running it. Avoid commands copied from unknown sources, especially commands using sudo, recursive deletion or remote scripts.

## 3. Understand authentication logs

On Ubuntu, authentication events may be recorded in /var/log/auth.log, depending on the system's logging configuration.

Check whether the file exists:

    ls -l /var/log/auth.log

If permitted, inspect recent entries:

    sudo tail -n 30 /var/log/auth.log

Do not publish or upload real logs. They may contain usernames, IP addresses and operational details. If the file is absent, use the fabricated sample_auth.log in this repository.

## 4. Run the portfolio analyser

From the repository's cybersecurity folder:

    python3 analyzer.py sample_auth.log --threshold 3
    python3 -m unittest discover -s tests -v

Expected interpretation for the supplied fabricated log: four failed-password events are parsed. The sample contains three failures from the TEST-NET address 192.0.2.10, so the threshold of three flags that address for review. This is a synthetic teaching example, not evidence of an actual attack.

## 5. Record what you learned

Write a short lab note covering:
- Commands practised and their purpose.
- Where authentication logs may be found on your Linux distribution.
- What the analyser counts and what it ignores.
- Why repeated failures may be suspicious but are not proof of malicious activity.
- How you would validate an alert before escalating it.

## Safety boundaries

Do not scan public IP ranges, attempt password guessing, access systems without permission, or share real authentication logs. This exercise is offline log review and basic Linux familiarisation.
