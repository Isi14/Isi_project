# Electronic Logbook System: Security Action Plan

This plan is based on the repository's current docs/SECURITY.md review. It is a development hardening checklist, not a penetration test or security certification.

## Priority 1 — before any public deployment

1. **Secrets:** supply a unique DJANGO_SECRET_KEY through a secure environment/secret manager. If a real key was committed or shared, rotate it. A development fallback is not suitable for production.
2. **Production configuration:** set DJANGO_DEBUG=False, exact DJANGO_ALLOWED_HOSTS, HTTPS, trusted CSRF origins and narrowly scoped CORS origins.
3. **Object-level permissions:** test that students and supervisors can only read or change records they are authorised to access. Review submitted foreign keys and every write endpoint for milestones, visits and student relationships.
4. **Supervisor onboarding:** replace unrestricted public supervisor registration with invitation or approval controls.
5. **Authentication storage:** review JWT expiry, refresh/revocation and browser storage. The current frontend stores tokens in browser local storage; assess a safer session design and its CSRF implications.
6. **Dependencies:** review the frontend npm audit advisories from the latest lockfile and apply compatible updates with regression tests.

## Priority 2 — before handling real records

- Validate uploaded file types, size and storage permissions.
- Use a production database with tested backups.
- Configure monitoring, least-privilege credentials and recovery procedures.
- Verify reverse-proxy HTTPS behaviour before enabling HSTS.
- Run Django deployment checks and dependency audits.

## Evidence and status

The repository contains a docs/SECURITY.md note describing configurable environment settings and outstanding risks. GitHub Actions validates the portfolio Python projects; this does not validate the web application's authorisation or deployment security.

## Safe presentation

Describe the Electronic Logbook System as a development/portfolio application. Do not call it production-ready, penetration-tested or security-certified until those claims are independently evidenced.
