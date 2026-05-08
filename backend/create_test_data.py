"""
Seeds the database with realistic SIWES test data:
  - 2 industry supervisors (different companies)
  - 2 academic supervisors (different institutions)
  - 10 students distributed across both
  - Multiple daily entries per student (varied endorsement state)
  - Weekly summaries (mixed pending / endorsed / reviewed)
  - Milestones per student
  - Scheduled and verified visits
  - Notifications

Run from the backend directory:
    python create_test_data.py
Login credentials for every account: password123
"""
import os
import random
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from datetime import date, timedelta, datetime
from django.utils import timezone

from accounts.models import User, StudentProfile, IndustrySupervisorProfile, AcademicSupervisorProfile
from logbook.models import DailyEntry, WeeklySummary, Milestone, Visit, Notification

random.seed(42)

PASSWORD = 'password123'


def upsert_user(username, role, email=None, full_name=None):
    user, created = User.objects.get_or_create(
        username=username,
        defaults={'email': email or '', 'role': role}
    )
    if created or not user.has_usable_password():
        user.set_password(PASSWORD)
    if email:
        user.email = email
    if full_name:
        parts = full_name.split(' ', 1)
        user.first_name = parts[0]
        user.last_name = parts[1] if len(parts) > 1 else ''
    user.role = role
    user.save()
    return user


def upsert_industry_supervisor(username, full_name, supervisor_id, company_name):
    """Upsert by supervisor_id (unique) so reruns reuse existing rows
    rather than colliding on the unique constraint."""
    user = upsert_user(username, User.Role.INDUSTRY, email=username, full_name=full_name)
    profile = IndustrySupervisorProfile.objects.filter(supervisor_id=supervisor_id).first()
    if profile is None:
        profile = IndustrySupervisorProfile.objects.filter(user=user).first()
    if profile is None:
        profile = IndustrySupervisorProfile.objects.create(
            user=user, supervisor_id=supervisor_id, company_name=company_name
        )
    else:
        profile.user = user
        profile.supervisor_id = supervisor_id
        profile.company_name = company_name
        profile.save()
    return profile


def upsert_academic_supervisor(username, full_name, institutional_id, institution, department):
    user = upsert_user(username, User.Role.ACADEMIC, email=username, full_name=full_name)
    profile = AcademicSupervisorProfile.objects.filter(institutional_id=institutional_id).first()
    if profile is None:
        profile = AcademicSupervisorProfile.objects.filter(user=user).first()
    if profile is None:
        profile = AcademicSupervisorProfile.objects.create(
            user=user, institutional_id=institutional_id,
            institution=institution, department=department,
        )
    else:
        profile.user = user
        profile.institutional_id = institutional_id
        profile.institution = institution
        profile.department = department
        profile.save()
    return profile


# 1. INDUSTRY SUPERVISORS -----------------------------------------------------
ind1_profile = upsert_industry_supervisor(
    'industry@techsolutions.com', 'Adaeze Okonkwo', 'IND-001', 'Tech Solutions Ltd'
)
ind2_profile = upsert_industry_supervisor(
    'industry@mainone.com', 'Olusegun Adebayo', 'IND-002', 'MainOne Data Center'
)

# 2. ACADEMIC SUPERVISORS -----------------------------------------------------
acad1_profile = upsert_academic_supervisor(
    'acad@stateuni.edu.ng', 'Prof. Funmi Adeyemi', 'ACAD-99', 'State University', 'Computer Science'
)
acad2_profile = upsert_academic_supervisor(
    'acad@unilag.edu.ng', 'Dr. Kunle Bankole', 'ACAD-77', 'University of Lagos', 'Engineering'
)

# 3. STUDENTS -----------------------------------------------------------------
STUDENTS = [
    # (matric, full_name, institution, department, company, supervisor_profile)
    ('STU/2026/001', 'John Doe',           'State University',     'Computer Science',     'Tech Solutions Ltd', ind1_profile),
    ('STU/2026/002', 'Adewale Johnson',    'State University',     'Computer Science',     'Tech Solutions Ltd', ind1_profile),
    ('STU/2026/003', 'Chioma Okoro',       'State University',     'Computer Science',     'Tech Solutions Ltd', ind1_profile),
    ('STU/2026/004', 'Blessing Nwachukwu', 'State University',     'Software Engineering', 'Tech Solutions Ltd', ind1_profile),
    ('STU/2026/005', 'Musa Ibrahim',       'State University',     'Civil Engineering',    'Julius Berger',      None),
    ('UNI/2026/006', 'Fatima Zahra',       'University of Lagos',  'Electrical Engineering','MainOne Data Center', ind2_profile),
    ('UNI/2026/007', 'Uche Eze',           'University of Lagos',  'Information Tech.',    'MainOne Data Center', ind2_profile),
    ('UNI/2026/008', 'Babatunde Lawal',    'University of Lagos',  'Mechanical Engineering','MainOne Data Center', ind2_profile),
    ('UNI/2026/009', 'Ngozi Eze',          'University of Lagos',  'Computer Engineering', 'MainOne Data Center', ind2_profile),
    ('UNI/2026/010', 'Ifeanyi Obi',        'University of Lagos',  'Information Tech.',    'Andela Africa',       None),
]

ACTIVITY_TEMPLATES = [
    "Configured Django REST Framework endpoints and tested JWT authentication flows.",
    "Built a React component for user dashboards using TanStack Query for state synchronization.",
    "Performed network diagnostics on the data centre's edge routers using Wireshark.",
    "Wrote unit tests for the payment processing module and resolved 3 failing cases.",
    "Inspected structural beams on the construction site and updated the project compliance log.",
    "Reviewed motor control schematics and assisted in soldering a prototype circuit board.",
    "Drafted user stories for the upcoming sprint and groomed the backlog with the lead engineer.",
    "Migrated legacy database tables to PostgreSQL and verified data integrity post-migration.",
    "Shadowed the lead DevOps engineer on a Kubernetes cluster upgrade.",
    "Documented internal API endpoints using OpenAPI/Swagger specifications.",
    "Assisted senior engineer in load-testing the staging environment before tomorrow's release.",
    "Attended a knowledge-sharing session on industrial safety protocols.",
]

LESSONS_TEMPLATES = [
    "Decoupled authentication via JWT improves scalability across microservices.",
    "Memoization is critical when dealing with large component trees in React.",
    "Always benchmark before optimizing — many bottlenecks are not where intuition suggests.",
    "Documentation is as much a deliverable as the code itself.",
    "Pair-programming dramatically reduces silly mistakes.",
    "Edge cases discovered during code review save days of debugging later.",
]

today = date.today()
created_students = []

for matric, name, institution, department, company, ind_supervisor in STUDENTS:
    user = upsert_user(matric, User.Role.STUDENT, full_name=name)
    # Look up by unique matric_number to avoid colliding on existing records.
    profile = StudentProfile.objects.filter(matric_number=matric).first()
    if profile is None:
        profile = StudentProfile.objects.filter(user=user).first()
    payload = {
        'full_name': name,
        'matric_number': matric,
        'institution': institution,
        'department': department,
        'company_name': company,
        'company_address': f"{random.randint(10, 200)} Industrial Avenue, Lagos, Nigeria",
        'industry_supervisor': ind_supervisor,
    }
    if profile is None:
        profile = StudentProfile.objects.create(user=user, **payload)
    else:
        profile.user = user
        for k, v in payload.items():
            setattr(profile, k, v)
        profile.save()
    created_students.append(profile)

# 4. DAILY ENTRIES, WEEKLY SUMMARIES, MILESTONES, NOTIFICATIONS ---------------
DailyEntry.objects.all().delete()
WeeklySummary.objects.all().delete()
Milestone.objects.all().delete()
Visit.objects.all().delete()
Notification.objects.all().delete()

for idx, student in enumerate(created_students):
    # Spread training start dates so progress varies
    weeks_in = random.randint(2, 14)
    training_start = today - timedelta(weeks=weeks_in)

    # Daily entries — 3-5 per week, some endorsed
    entry_count = 0
    for w in range(weeks_in):
        for d in range(random.randint(3, 5)):
            entry_date = training_start + timedelta(weeks=w, days=d)
            if entry_date > today:
                continue
            endorsed = random.random() < 0.55
            entry = DailyEntry.objects.create(
                student=student,
                date=entry_date,
                activity_description=random.choice(ACTIVITY_TEMPLATES),
                lessons_learned=random.choice(LESSONS_TEMPLATES),
                is_endorsed_by_industry=endorsed,
                industry_comment="Excellent technical narrative." if endorsed and random.random() < 0.5 else None,
                endorsed_at=timezone.now() if endorsed else None,
            )
            entry_count += 1

    # Weekly summaries
    for week_no in range(1, weeks_in + 1):
        start = training_start + timedelta(weeks=week_no - 1)
        end = start + timedelta(days=6)
        # Decide state: most older weeks fully reviewed, recent ones pending
        roll = random.random()
        if week_no <= weeks_in - 2:
            # Older weeks
            is_endorsed = True
            is_reviewed = roll < 0.7
        else:
            is_endorsed = roll < 0.5
            is_reviewed = False
        WeeklySummary.objects.create(
            student=student,
            week_number=week_no,
            start_date=start,
            end_date=end,
            industry_comment="Solid week of progress." if is_endorsed else None,
            is_endorsed_by_industry=is_endorsed,
            academic_comment="Meets curriculum learning outcomes." if is_reviewed else None,
            is_reviewed_by_academic=is_reviewed,
            academic_score=random.randint(70, 95) if is_reviewed else 0,
        )

    # Milestones per student
    milestone_data = [
        ('Industry Supervisor First Visit', Milestone.MilestoneType.VISIT, today - timedelta(days=20), True),
        ('Monthly Progress Report - Month 1', Milestone.MilestoneType.MONTHLY_REPORT, today - timedelta(days=5), random.random() < 0.6),
        ('Monthly Progress Report - Month 2', Milestone.MilestoneType.MONTHLY_REPORT, today + timedelta(days=25), False),
        ('Final SIWES Evaluation', Milestone.MilestoneType.FINAL_EVALUATION, today + timedelta(days=60), False),
    ]
    for title, mtype, due, completed in milestone_data:
        Milestone.objects.create(
            student=student,
            title=title,
            description=f"Required milestone for {student.full_name}'s SIWES placement at {student.company_name}.",
            milestone_type=mtype,
            due_date=due,
            is_completed=completed,
            completed_at=timezone.now() if completed else None,
        )

# 5. VISITS (academic supervisors) --------------------------------------------
for student in created_students:
    if student.institution == 'State University':
        supervisor = acad1_profile
    else:
        supervisor = acad2_profile

    # 1 verified historic visit + 1 scheduled future visit (some random skips)
    if random.random() < 0.7:
        Visit.objects.create(
            supervisor=supervisor,
            student=student,
            scheduled_date=today - timedelta(days=random.randint(15, 40)),
            location=student.company_address,
            distance_km=random.randint(5, 60),
            status=Visit.Status.VERIFIED,
            notes="Site verified. Student is integrated and producing valid technical work.",
            completed_at=timezone.now() - timedelta(days=random.randint(15, 40)),
        )
    Visit.objects.create(
        supervisor=supervisor,
        student=student,
        scheduled_date=today + timedelta(days=random.randint(3, 30)),
        location=student.company_address,
        distance_km=random.randint(5, 60),
        status=random.choice([Visit.Status.SCHEDULED, Visit.Status.PENDING_EVIDENCE]),
    )

# 6. NOTIFICATIONS ------------------------------------------------------------
for student in created_students:
    Notification.objects.create(
        recipient=student.user,
        title="Welcome to the SIWES portal",
        message="Your placement has been registered. Begin recording your daily activities.",
        notification_type=Notification.NotificationType.SYSTEM,
        link='/student/dashboard',
    )
    if student.industry_supervisor:
        Notification.objects.create(
            recipient=student.user,
            title="Industry supervisor assigned",
            message=f"{student.industry_supervisor.user.get_full_name() or 'Your industry supervisor'} from "
                    f"{student.industry_supervisor.company_name} is now linked to your account.",
            notification_type=Notification.NotificationType.SYSTEM,
            link='/student/profile',
        )

for sup in [ind1_profile, ind2_profile]:
    Notification.objects.create(
        recipient=sup.user,
        title="Pending endorsements",
        message=f"You have {sup.students.count()} student(s) with weekly journals awaiting your endorsement.",
        notification_type=Notification.NotificationType.ENDORSEMENT,
        link='/industry/dashboard',
    )

for sup in [acad1_profile, acad2_profile]:
    Notification.objects.create(
        recipient=sup.user,
        title="Visit calendar updated",
        message="Your scheduled site visits for this period have been generated.",
        notification_type=Notification.NotificationType.VISIT,
        link='/academic/visits',
    )


# REPORT ---------------------------------------------------------------------
print("\n=== SIWES Test Data Seeded Successfully ===")
print(f"Students: {len(created_students)}")
print(f"Daily entries: {DailyEntry.objects.count()}")
print(f"Weekly summaries: {WeeklySummary.objects.count()}")
print(f"Milestones: {Milestone.objects.count()}")
print(f"Visits: {Visit.objects.count()}")
print(f"Notifications: {Notification.objects.count()}")
print("\n--- Sample Login Credentials (password = password123) ---")
print("Industry  : industry@techsolutions.com")
print("Industry  : industry@mainone.com")
print("Academic  : acad@stateuni.edu.ng")
print("Academic  : acad@unilag.edu.ng")
print("Student   : STU/2026/001 (John Doe)")
print("Student   : STU/2026/002 (Adewale Johnson)")
print("Student   : UNI/2026/006 (Fatima Zahra)")
