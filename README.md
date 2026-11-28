# Electronic Logbook System

A web-based SIWES logbook management application built with Django REST Framework and React. Students record industrial training activities while industry and academic supervisors review progress.

> **Status:** The project owner reports that the Django automated tests and frontend production build completed successfully, in addition to the manual workflow checks documented in [docs/TESTING.md](docs/TESTING.md). This is a development/portfolio project, not a production-ready service.

## Features

- **Students:** registration, dashboard, daily logbook entries, weekly summaries, milestones, tasks (reported in the running local version), and notifications.
- **Industry supervisors:** assigned-student views, daily-entry review and endorsement.
- **Academic supervisors:** student review, weekly-summary grading and supervisor visits.
- **Administrators:** Django Admin at `/admin/`.

**Source-snapshot note:** The backend snapshot contains a Milestone model but no dedicated Task model. The current custom Django Admin registrations in the inspected source cover DailyEntry and WeeklySummary. The owner reported broader task and Admin workflows in the running local version; reconcile these differences before treating those features as fully represented by this source snapshot.

## Technology

- Backend: Python, Django 6, Django REST Framework, Simple JWT
- Frontend: React 19, Vite, React Router, TanStack Query, Axios
- Database: SQLite by default
- API documentation: drf-spectacular (Swagger UI and ReDoc)

## Repository layout

```text
backend/       Django project, accounts and logbook API
frontend/      React/Vite application
docs/          Setup, architecture, testing and security documentation
requirements.txt
```

## Setup

See [docs/SETUP.md](docs/SETUP.md). In brief:

1. Create a Python virtual environment and install `requirements.txt`.
2. Set the Django environment variables shown in `.env.example` (the settings do not automatically load a .env file).
3. Run migrations and create an administrator from `backend/`.
4. Run `npm ci` and `npm run dev` from `frontend/`.

## API

The API is grouped under `/api/auth/` and `/api/logbook/`. Key routes include student/supervisor registration, JWT login and refresh, current-user details, daily entries, weekly summaries, milestones, visits and notifications. API documentation is available at `/api/docs/` and `/api/redoc/` when the backend is running.

## Checks

```bash
cd backend && python manage.py check && python manage.py test
cd ../frontend && npm ci && npm run lint && npm run build
```

The project includes a GitHub Actions workflow to run these checks on pushes and pull requests. A local success report does not imply that the GitHub Actions workflow has run; check the Actions tab after the branch is pushed.

## Security and limitations

- Set a unique `DJANGO_SECRET_KEY`, `DJANGO_DEBUG=False` and production `DJANGO_ALLOWED_HOSTS` before deployment.
- Rotate the old hardcoded secret if it was ever shared or committed.
- Review object-level permissions, supervisor account approval, JWT storage, HTTPS, CORS, uploads, backups and production database configuration.
- Do not commit credentials, .env files, local databases, uploaded user data or private academic reports.
- The current automated tests are a starting point; endpoint permission and frontend interaction coverage should be expanded.

See [docs/SECURITY.md](docs/SECURITY.md).

## Author

**Okupa Isidahome Osagie** — Computer Science, Benson Idahosa University.

Individual SIWES logbook management project.
