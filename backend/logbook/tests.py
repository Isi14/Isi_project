from datetime import date
from django.db import IntegrityError, transaction
from django.test import TestCase
from types import SimpleNamespace
from accounts.models import User, StudentProfile, IndustrySupervisorProfile, AcademicSupervisorProfile
from .models import DailyEntry, WeeklySummary, Milestone, Notification
from .serializers import MilestoneSerializer, VisitSerializer


class LogbookModelTests(TestCase):
    def setUp(self):
        user = User.objects.create_user(username="logbook-student", password="SafeTestPass123!")
        self.student = StudentProfile.objects.create(
            user=user, full_name="Logbook Student", matric_number="LOG/001",
            institution="Test University", department="Computer Science",
            company_name="Example Ltd", company_address="Example Street"
        )

    def test_daily_entry_is_created_for_student(self):
        entry = DailyEntry.objects.create(
            student=self.student, date=date(2026, 1, 5),
            activity_description="Configured a workstation"
        )
        self.assertEqual(entry.student, self.student)
        self.assertFalse(entry.is_endorsed_by_industry)

    def test_student_cannot_have_two_daily_entries_for_same_date(self):
        DailyEntry.objects.create(
            student=self.student, date=date(2026, 1, 6), activity_description="First entry"
        )
        with self.assertRaises(IntegrityError):
            with transaction.atomic():
                DailyEntry.objects.create(
                    student=self.student, date=date(2026, 1, 6), activity_description="Duplicate entry"
                )

    def test_weekly_summary_defaults_to_unreviewed(self):
        summary = WeeklySummary.objects.create(
            student=self.student, week_number=1, start_date=date(2026, 1, 5), end_date=date(2026, 1, 9)
        )
        self.assertFalse(summary.is_endorsed_by_industry)
        self.assertFalse(summary.is_reviewed_by_academic)
        self.assertEqual(summary.academic_score, 0)

    def test_milestone_defaults_to_incomplete(self):
        milestone = Milestone.objects.create(student=self.student, title="Submit weekly report")
        self.assertFalse(milestone.is_completed)

    def test_notification_defaults_to_unread(self):
        notification = Notification.objects.create(
            recipient=self.student.user, title="Test notification", message="Test message"
        )
        self.assertFalse(notification.is_read)


class StudentOwnershipSerializerTests(TestCase):
    def setUp(self):
        self.industry_user = User.objects.create_user(
            username="industry-owner", password="SafeTestPass123!", role=User.Role.INDUSTRY
        )
        self.industry = IndustrySupervisorProfile.objects.create(
            user=self.industry_user, supervisor_id="SUP-OWNER", company_name="Owner Company"
        )
        self.other_industry_user = User.objects.create_user(
            username="industry-other", password="SafeTestPass123!", role=User.Role.INDUSTRY
        )
        self.other_industry = IndustrySupervisorProfile.objects.create(
            user=self.other_industry_user, supervisor_id="SUP-OTHER", company_name="Other Company"
        )
        self.assigned_student = self.make_student(
            "assigned-student", "OWN/001", self.industry
        )
        self.other_student = self.make_student(
            "other-student", "OTHER/001", self.other_industry
        )

    def make_student(self, username, matric, supervisor):
        user = User.objects.create_user(username=username, password="SafeTestPass123!")
        return StudentProfile.objects.create(
            user=user,
            full_name=username,
            matric_number=matric,
            institution="Test University",
            department="Computer Science",
            company_name="Example Ltd",
            company_address="Example Street",
            industry_supervisor=supervisor,
        )

    def test_industry_supervisor_cannot_create_milestone_for_unassigned_student(self):
        serializer = MilestoneSerializer(
            data={"student": self.other_student.pk, "title": "Unauthorized milestone"},
            context={"request": SimpleNamespace(user=self.industry_user)},
        )
        self.assertFalse(serializer.is_valid())
        self.assertIn("student", serializer.errors)

    def test_industry_supervisor_can_create_milestone_for_assigned_student(self):
        serializer = MilestoneSerializer(
            data={"student": self.assigned_student.pk, "title": "Assigned milestone"},
            context={"request": SimpleNamespace(user=self.industry_user)},
        )
        self.assertTrue(serializer.is_valid(), serializer.errors)

    def test_industry_supervisor_cannot_schedule_visit_for_unassigned_student(self):
        serializer = VisitSerializer(
            data={"student": self.other_student.pk, "scheduled_date": "2026-11-30"},
            context={"request": SimpleNamespace(user=self.industry_user)},
        )
        self.assertFalse(serializer.is_valid())
        self.assertIn("student", serializer.errors)
