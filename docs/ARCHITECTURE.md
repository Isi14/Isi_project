# Architecture Overview

The application uses a React single-page frontend communicating with a Django REST Framework API. Django manages authentication, role information, persistence and business operations. SQLite is the configured default database.

```text
Browser (React + Vite)
        | HTTP / JSON + JWT
        v
Django REST Framework API
   | accounts: users and profiles
   | logbook: entries, summaries, milestones, visits, notifications
        |
        v
      SQLite
```

## Accounts
- Custom `User` model extends Django `AbstractUser`.
- Roles include Student, Industry Supervisor, Academic Supervisor and Admin.
- Student and supervisor profiles are separate one-to-one records.
- Registration, JWT login/refresh, current-user and student discovery routes are under `/api/auth/`.

## Logbook
- `DailyEntry`: student activity for a date; student/date uniqueness is enforced in model metadata.
- `WeeklySummary`: weekly reporting and industry/academic review fields.
- `Milestone`: student progress milestone.
- `Visit`: academic supervisor visit record.
- `Notification`: recipient-specific notification and read status.

## Frontend
React pages cover authentication, student workflows and both supervisor roles. React Router handles navigation; Axios and TanStack Query handle API communication and server state.

## Implementation notes
- JWT authentication is configured as the DRF default.
- The default database is SQLite.
- CORS defaults target local development origins; configure production origins explicitly.
- Model relationships and endpoint-level authorisation are separate concerns. Test object-level permissions for every endpoint.
