# Software Engineering Portfolio: Electronic Logbook System

## At a glance

| Item | Details |
|---|---|
| Project type | Full-stack web application |
| Purpose | Digitise SIWES activity logging and supervisor review |
| Backend | Python, Django, Django REST Framework |
| Frontend | React, Vite, TanStack Query, Axios |
| Authentication | Simple JWT |
| Database | SQLite for local development |
| API documentation | drf-spectacular (Swagger UI and ReDoc) |
| Automation | GitHub Actions, Django tests, ESLint and Vite build |

## Problem and motivation

Students completing the Student Industrial Work Experience Scheme (SIWES) need to document their daily activities and submit periodic summaries. Supervisors need a consistent way to review progress. Paper-based records can make submissions, tracking and review more difficult.

This project explores a centralised digital workflow for students, industry supervisors, academic supervisors and administrators.

## Main workflows

- **Students:** register, use a dashboard, create and manage daily entries, submit weekly summaries, track milestones and view notifications.
- **Industry supervisors:** view assigned students and review or endorse daily entries.
- **Academic supervisors:** review progress, grade weekly summaries and manage supervisor visits.
- **Administrators:** manage application users and records through Django Admin.

The exact capabilities should always be described in line with the current source code. In particular, the repository snapshot does not contain a dedicated backend Task model, so a task-management workflow is not claimed here as a verified backend feature.

## Architecture

The React/Vite client communicates with a Django REST Framework API over HTTP using JSON. The backend contains account and role-profile functionality alongside logbook resources. Django handles request validation, application operations and persistence; SQLite is the default local database.

See the repository's [Architecture Overview](../../docs/ARCHITECTURE.md) for more detail.

## Engineering practices

- Separate backend and frontend applications.
- Environment-based configuration with an example environment file.
- API schema generation and interactive API documentation.
- Backend automated tests.
- Frontend linting and production build checks.
- GitHub Actions workflow for repeatable quality checks.
- Written setup, testing, architecture and security documentation.

The repository's Actions tab is the source of truth for the latest workflow result. Do not rely on an old status when reporting current build health.

## Running the application

Follow the root [README setup instructions](../../README.md#run-locally) and the more detailed [Setup Guide](../../docs/SETUP.md). The backend API documentation is available at `/api/docs/` and `/api/redoc/` while the local server is running.

## Testing

The project includes Django tests and frontend lint/build checks. See the [Testing Guide](../../docs/TESTING.md) for commands and test scope.

## Security, limitations and responsible presentation

This is a development and portfolio project, not a production deployment, independent security audit or security certification.

Known areas requiring further work include:

- Complete object-level authorization tests for every role and related record.
- Rotate any development secret that may have appeared in Git history.
- Resolve and retest frontend dependency audit findings.
- Review supervisor-account approval and onboarding.
- Harden token storage and session handling.
- Validate uploads and configure production database, HTTPS, backups and monitoring.

Do not publish real student records, credentials, private academic documents or unredacted operational logs.

## Individual contribution

This repository is presented as an individual SIWES logbook management project. The author worked on the application structure, backend API, frontend integration, role-aware workflows, testing and documentation. In an application or interview, describe only the components personally implemented and be ready to explain the relevant code and design decisions.

## Future improvements

1. Expand role-based and object-level permission tests.
2. Address dependency advisories with compatible upgrades and regression tests.
3. Add a production database and deployment configuration.
4. Improve authentication/session handling and supervisor onboarding.
5. Add privacy-conscious user documentation and a deployment guide.

## Related documentation

- [Root project README](../../README.md)
- [Architecture overview](../../docs/ARCHITECTURE.md)
- [Setup guide](../../docs/SETUP.md)
- [Testing guide](../../docs/TESTING.md)
- [Security review](../../docs/SECURITY.md)
- [Security action plan](SECURITY_ACTION_PLAN.md)
- [Technical portfolio index](../README.md)

## Author

Okupa Isidahome Osagie  
Computer Science graduate, Benson Idahosa University
