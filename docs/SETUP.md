# Setup Guide

## Requirements
- Python 3.12 (or a version supported by the pinned Django release)
- Node.js and npm compatible with the Vite version
- Git (optional)

## Backend (Windows PowerShell)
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

Admin: `/admin/`; Swagger: `/api/docs/`; ReDoc: `/api/redoc/`.

## Frontend
In a second terminal from the repository root:

```powershell
cd frontend
Copy-Item .env.example .env
# Edit .env only if your Django API is not at http://127.0.0.1:8000/api
npm ci
npm run dev
```

Use the local URL printed by Vite.

## Environment
The root `.env.example` documents Django variables; Django reads process environment variables and does not automatically load a `.env` file. `frontend/.env.example` documents `VITE_API_BASE_URL`; Vite loads the frontend `.env` file automatically. Never commit real credentials.

## Checks
Run `python manage.py check` and `python manage.py test` from `backend/`; run `npm run lint` and `npm run build` from `frontend/`.
