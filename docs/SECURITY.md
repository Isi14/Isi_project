# Security Review Notes

This document records baseline hardening and outstanding risks; it is not a penetration test or security certification.

## Changes in this preparation
- Django's secret key is read from `DJANGO_SECRET_KEY`; the fallback is for local development only.
- `DEBUG`, `ALLOWED_HOSTS`, CORS origins and CSRF trusted origins are configurable through environment variables.
- Production mode enables secure session and CSRF cookies, content-type sniffing protection, frame denial and a same-origin referrer policy.
- HSTS is configurable and deliberately defaults to disabled until HTTPS and reverse-proxy behaviour have been verified.
- Django Admin now registers application users, profiles, daily entries, weekly summaries, milestones, visits and notifications.

## Required before deployment
1. Generate a unique secret and set `DJANGO_SECRET_KEY`; rotate the old hardcoded key if it was ever committed or shared.
2. Set `DJANGO_DEBUG=False` and exact production hostnames in `DJANGO_ALLOWED_HOSTS`.
3. Configure HTTPS, reverse-proxy headers and `DJANGO_CSRF_TRUSTED_ORIGINS`; enable HSTS only after verifying all subdomains and HTTPS redirects.
4. Restrict CORS to the actual frontend origin(s).
5. Add and test object-level permissions for milestone create/update, visit scheduling/update and all supervisor-to-student relationships. In particular, review whether students or supervisors can submit a different student's foreign key in write requests.
6. Add approval or invitation controls for supervisor accounts; inspected registration endpoints currently allow public registration and immediately return tokens.
7. Review JWT lifetime, refresh handling and browser token storage. The frontend currently uses browser local storage for tokens.
8. Validate upload content, size and storage permissions.
9. Use a production database, backups, monitoring and least-privilege credentials.
10. Run Django deployment checks and dependency vulnerability checks. The current frontend lockfile produced an npm audit summary of 16 vulnerabilities (1 low, 3 moderate and 12 high) during CI dependency installation. Review the exact advisories and apply compatible updates before public deployment.

Never commit credentials, production databases, user records or private keys. If a secret is exposed, rotate it; removing it from the latest commit is not enough.
