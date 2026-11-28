from django.test import TestCase
from .models import User, StudentProfile, IndustrySupervisorProfile, AcademicSupervisorProfile


class UserRoleModelTests(TestCase):
    def test_user_defaults_to_student_role(self):
        user = User.objects.create_user(username="student-001", password="SafeTestPass123!")
        self.assertEqual(user.role, User.Role.STUDENT)

    def test_supervisor_roles_can_be_created(self):
        industry = User.objects.create_user(
            username="industry@example.test", password="SafeTestPass123!", role=User.Role.INDUSTRY
        )
        academic = User.objects.create_user(
            username="academic@example.test", password="SafeTestPass123!", role=User.Role.ACADEMIC
        )
        self.assertEqual(industry.role, User.Role.INDUSTRY)
        self.assertEqual(academic.role, User.Role.ACADEMIC)

    def test_student_profile_is_linked_to_user(self):
        user = User.objects.create_user(username="student-002", password="SafeTestPass123!")
        profile = StudentProfile.objects.create(
            user=user, full_name="Test Student", matric_number="TEST/001",
            institution="Test University", department="Computer Science",
            company_name="Example Ltd", company_address="Example Street"
        )
        self.assertEqual(user.student_profile, profile)

    def test_supervisor_profiles_are_linked_to_users(self):
        industry_user = User.objects.create_user(
            username="industry2@example.test", password="SafeTestPass123!", role=User.Role.INDUSTRY
        )
        academic_user = User.objects.create_user(
            username="academic2@example.test", password="SafeTestPass123!", role=User.Role.ACADEMIC
        )
        industry_profile = IndustrySupervisorProfile.objects.create(user=industry_user)
        academic_profile = AcademicSupervisorProfile.objects.create(user=academic_user)
        self.assertEqual(industry_user.industry_profile, industry_profile)
        self.assertEqual(academic_user.academic_profile, academic_profile)
