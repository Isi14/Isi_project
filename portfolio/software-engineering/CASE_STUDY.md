# Software Engineering Case Study: Electronic Logbook System

## Project summary

The Electronic Logbook System is a full-stack application designed to support the recording and review of Student Industrial Work Experience Scheme (SIWES) activities. Students can maintain daily records and weekly summaries, while supervisors review progress through role-based workflows.

## Problem addressed

Paper-based industrial-training logbooks can make it difficult to maintain consistent records, follow up on submissions and coordinate student, industry-supervisor and academic-supervisor reviews. This project explores a centralised digital workflow.

## Technology

- Backend: Python, Django and Django REST Framework
- Frontend: React and Vite
- Client data and requests: TanStack Query and Axios
- Authentication: JSON Web Tokens
- API documentation: drf-spectacular
- Database: SQLite for the default local setup
- Quality automation: Django tests, ESLint, Vite production build and GitHub Actions

## Implemented capabilities evidenced in the repository

- Role-aware account and profile structures.
- Student daily logbook entries.
- Weekly summaries and academic review fields.
- Milestones and supervisor-visit records.
- Notifications.
- API schema and interactive API documentation.
- Django administration for application records.

The current repository README intentionally does not claim a dedicated backend Task model because one is not present in the inspected source snapshot.

## Architecture

The React application communicates with a Django REST Framework API over HTTP using JSON. The API handles authentication, validation, role-aware workflows and persistence. SQLite is used by default for local development.

See [Architecture Overview](../../docs/ARCHITECTURE.md) for the component-level description.

## Individual contribution

The repository is presented as an individual SIWES logbook management project. The author worked on the application structure, backend API, frontend integration, role-based workflows, testing and project documentation. When describing the project in an application or interview, explain only the parts personally implemented and be prepared to walk through the relevant code.

## Quality assurance

The repository includes backend tests and frontend lint/build checks. The project also has GitHub Actions automation. The latest status should be checked in the repository's Actions tab before citing a current passing result.

## Security and limitations

This is a development and portfolio project, not a production deployment or security certification. The security review documents important remaining work, including secret rotation, frontend dependency advisories, object-level permission review, supervisor-account approval, token-storage hardening and production infrastructure.

Do not use real student records or credentials in public demonstrations.

## Reflection and future work

Potential next steps include:
- Complete object-level authorization tests for every role and related record.
- Resolve dependency audit findings with compatible upgrades and regression tests.
- Add a production database and deployment configuration.
- Improve authentication/session handling and supervisor onboarding.
- Add privacy-conscious demonstration screenshots and a short walkthrough.

## Author

Okupa Isidahome Osagie
