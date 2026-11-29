# Electronic Logbook System

A full-stack SIWES (Student Industrial Work Experience Scheme) logbook application built with **Django REST Framework** and **React**. It provides a shared workflow for students to record industrial training activities and for industry and academic supervisors to review progress.

[![CI](https://github.com/Isi14/Isi_project/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Isi14/Isi_project/actions/workflows/ci.yml)

## Project overview

The application is organized around role-based workflows:

| Role | Main workflow |
|---|---|
| Student | Register, access a dashboard, create and manage daily entries, submit weekly summaries, track milestones and view notifications. |
| Industry supervisor | View assigned students and review or endorse daily entries. |
| Academic supervisor | Review student progress, grade weekly summaries and manage supervisor visits. |
| Administrator | Manage application users and records through Django Admin. |

**Implementation note:** The backend source currently defines daily entries, weekly summaries, milestones, visits and notifications. The running local version was manually reported to include a task workflow, but this repository snapshot does not contain a dedicated Task model; that workflow is therefore not presented as a confirmed backend capability.

## Technology stack

- **Backend:** Python, Django, Django REST Framework, Simple JWT
- **Frontend:** React, Vite, React Router, TanStack Query, Axios
- **Database:** SQLite by default
- **API documentation:** drf-spectacular (Swagger UI and ReDoc)
- **Automation:** GitHub Actions, ESLint and Django's test runner

## Architecture

```text
React + Vite browser application
          |
          | HTTP / JSON (JWT authentication)
          v
Django REST Framework API
   | accounts: users and role profiles
   | logbook: entries, summaries, milestones,
   |          supervisor visits and notifications
          |
          v
        SQLite
```

The frontend communicates with the Django API. Django handles authentication, role information, business operations and persistence. See [Architecture Overview](docs/ARCHITECTURE.md).

## Repository structure

```text
backend/                         Django project, accounts and logbook API
frontend/                        React + Vite application
docs/                            Setup, architecture, testing and security guides
portfolio/
  software-engineering/          Main application case study and security action plan
  data-science/                  Synthetic student-performance analysis
  cybersecurity/                 Offline authentication-log analyser
.github/workflows/               Continuous integration workflows
requirements.txt                 Python dependencies
.env.example                     Django environment-variable example
README.md                         Project overview and setup
```

## Run locally

**Requirements:** Python 3.12, Node.js and npm.

### 1. Start the backend (Windows PowerShell)

From the repository root:

```powershell
py -3.12 -m venv .venv
.venv\Scripts\Activate.ps1
python -m pip install --upgrade pip
pip install -r requirements.txt
$env:DJANGO_SECRET_KEY = "replace-with-a-long-random-local-secret"
$env:DJANGO_DEBUG = "True"
$env:DJANGO_ALLOWED_HOSTS = "localhost,127.0.0.1"
$env:DJANGO_CORS_ALLOWED_ORIGINS = "http://localhost:5173,http://127.0.0.1:5173"
cd backend
python manage.py migrate
python manage.py createsuperuser
python manage.py runserver
```

### 2. Start the frontend

Open a second terminal from the repository root:

```powershell
cd frontend
Copy-Item .env.example .env
npm ci
npm run dev
```

Open the local URL printed by Vite. The full [Setup Guide](docs/SETUP.md) includes environment and troubleshooting notes.

## API documentation

When the backend is running:

- Swagger UI: `http://127.0.0.1:8000/api/docs/`
- ReDoc: `http://127.0.0.1:8000/api/redoc/`

API routes are grouped under `/api/auth/` and `/api/logbook/`.

## Quality checks

Run the backend checks from `backend/`:

```bash
python manage.py check
python manage.py test
```

Run frontend checks from `frontend/`:

```bash
npm ci
npm run lint
npm run build
```

GitHub Actions runs the backend checks, frontend lint and production build on pushes and pull requests. The badge above links to the workflow history. See [Testing Guide](docs/TESTING.md) for the current automated and owner-reported manual test record.

## Security and known limitations

This is a **development and portfolio project**, not a production deployment or security certification.

- Configure a unique `DJANGO_SECRET_KEY`, `DJANGO_DEBUG=False`, exact production `DJANGO_ALLOWED_HOSTS`, HTTPS, CSRF and CORS origins before deployment.
- A previous version of the Django settings contained a hardcoded development secret. Rotate any secret that may have been used; removing it from the latest file does not remove it from Git history.
- Review the frontend dependency audit findings documented in [Security Review](docs/SECURITY.md).
- Further object-level authorization tests, supervisor-account approval, JWT storage hardening, upload validation, production database configuration, backups and monitoring remain necessary.
- Do not commit real credentials, `.env` files, local databases, uploaded user data or private academic documents.

Read [Security Review](docs/SECURITY.md) before deploying.

## Author

**Okupa Isidahome Osagie**  
Computer Science graduate, Benson Idahosa University.

Built as an individual SIWES logbook management project.

## Technical portfolio extensions

The [technical portfolio](portfolio/README.md) contains three complementary projects:

- [Electronic Logbook System — Software Engineering](portfolio/software-engineering/README.md): full-stack application case study, architecture, testing and security considerations.
- [Student Academic Performance Analysis — Data Science](portfolio/data-science/README.md): reproducible Python exploratory analysis using clearly labelled synthetic data.
- [Linux Authentication Log Analyser — Cybersecurity](portfolio/cybersecurity/README.md): offline defensive log-review utility using fabricated sample events.

These are learning and portfolio demonstrations, not production systems or research findings. Each project includes its own scope notes and instructions.
