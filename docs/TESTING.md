# Testing Guide and Current Test Record

## Automated checks
The project owner reports successful execution of:
- Django automated tests (`python manage.py test`).
- Frontend production build (`npm run build`).

The owner also reports successful manual lint/build checks and the functional workflows below. These results are owner-reported; the current GitHub Actions workflow still needs to run on GitHub after publication.

The included Django tests cover selected model behaviour: default and supervisor roles, one-to-one profile links, daily-entry creation and date uniqueness, weekly-summary review defaults, milestone completion defaults and notification read defaults.

## Manual functional test record
The project owner reported successful local browser tests for:
- Student registration, login, dashboard, daily-entry CRUD and persistence.
- Weekly-summary, milestone and task CRUD and persistence.
- Industry supervisor login, assigned-student visibility, daily-entry review/endorsement and student-side confirmation.
- Academic supervisor login, assigned-student visibility, entry review/grading and supervisor-visit CRUD.
- Notification generation, marking as read and persistence.
- Role separation, logout, protected-route behaviour, session invalidation and re-login.
- Django Admin login, user inspection and reported management of logbook-related records.

## Source snapshot qualifications
The inspected backend source defines a Milestone model but no dedicated Task model. Its custom Admin registrations explicitly cover DailyEntry and WeeklySummary. The owner-reported running application exposed additional task/Admin workflows; reconcile these differences against the exact local version before claiming they are implemented in this repository snapshot.

## Recommended next automated tests
1. Anonymous users cannot access protected endpoints.
2. One student cannot access another student's entries, summaries or milestones.
3. Supervisors can act only within their assigned student scope.
4. Registration/profile updates cannot escalate user roles.
5. Weekly grading respects endorsement prerequisites.
6. Notifications are visible and mutable only by their recipient.
7. Invalid dates, duplicates and malformed uploads are rejected.
8. Frontend authentication, route guards, forms and error states have automated coverage.
