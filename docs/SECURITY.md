# Security Review Notes

This document is a preparation checklist, not a security certification.

## Changes in this preparation
- Django's secret key is read from `DJANGO_SECRET_KEY`; the fallback is for local development only.
- `DEBUG`, `ALLOWED_HOSTS` and CORS origins are configurable through environment variables.
- Keep environment files, local databases and uploaded user media out of source control.

## Required before deployment
1. Generate a unique secret and set `DJANGO_SECRET_KEY`; rotate the old hardcoded key if it was ever committed or shared.
2. Set `DJANGO_DEBUG=False` and exact production hostnames in `DJANGO_ALLOWED_HOSTS`.
3. Configure HTTPS, secure cookies, HSTS, trusted origins and reverse-proxy settings.
4. Restrict CORS to the actual frontend origin(s).
5. Audit object-level permissions, especially student detail, milestone ownership, visit creation/updates and notification ownership.
6. Add approval or invitation controls for supervisor accounts; inspected registration endpoints currently allow public registration.
7. Review JWT lifetime, refresh handling and browser token storage.
8. Validate upload content, size and storage permissions.
9. Use a production database, backups, monitoring and least-privilege credentials.
10. Run Django deployment checks and dependency vulnerability checks. The current frontend lockfile produced an npm audit summary of 16 vulnerabilities (1 low, 3 moderate and 12 high) during CI dependency installation; review `npm audit` and apply compatible updates before any public deployment.

Never commit credentials, production databases, user records or private keys. If a secret is exposed, rotate it; removing it from the latest commit is not enough.
