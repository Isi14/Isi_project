from django.contrib.auth.models import AbstractUser
from django.core.validators import RegexValidator
from django.db import models


# Matric numbers (e.g. "RUN/CSC/20/1234") and emails are both used as usernames,
# so the validator must permit "/".
username_validator = RegexValidator(
    regex=r'^[\w./@+\- ]+$',
    message="Identifier may contain letters, digits, and / . @ + - _",
)


class User(AbstractUser):
    class Role(models.TextChoices):
        STUDENT = 'STUDENT', 'Student'
        INDUSTRY = 'INDUSTRY', 'Industry Supervisor'
        ACADEMIC = 'ACADEMIC', 'Academic Supervisor'
        ADMIN = 'ADMIN', 'Admin'

    username = models.CharField(
        max_length=150,
        unique=True,
        validators=[username_validator],
        error_messages={'unique': "A user with that identifier already exists."},
    )
    role = models.CharField(max_length=20, choices=Role.choices, default=Role.STUDENT)

    def __str__(self):
        return f"{self.username} - {self.role}"

class StudentProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='student_profile')
    full_name = models.CharField(max_length=255)
    matric_number = models.CharField(max_length=50, unique=True)
    institution = models.CharField(max_length=255)
    department = models.CharField(max_length=255)
    profile_image = models.ImageField(upload_to='profile_images/', blank=True, null=True)

    company_name = models.CharField(max_length=255)
    company_address = models.TextField()
    state = models.CharField(max_length=64, blank=True, default='')
    industry_supervisor = models.ForeignKey('IndustrySupervisorProfile', on_delete=models.SET_NULL, null=True, blank=True, related_name='students')

    def __str__(self):
        return self.full_name

class IndustrySupervisorProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='industry_profile')
    supervisor_id = models.CharField(max_length=100, unique=True, null=True, blank=True)
    company_name = models.CharField(max_length=255, null=True, blank=True)
    company_address = models.TextField(null=True, blank=True)
    state = models.CharField(max_length=64, blank=True, default='')
    profile_image = models.ImageField(upload_to='profile_images/', blank=True, null=True)

    def __str__(self):
        return self.user.username

class AcademicSupervisorProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='academic_profile')
    institutional_id = models.CharField(max_length=100, unique=True, null=True, blank=True)
    institution = models.CharField(max_length=255, null=True, blank=True)
    department = models.CharField(max_length=255, null=True, blank=True)
    assigned_state = models.CharField(max_length=64, blank=True, default='')
    profile_image = models.ImageField(upload_to='profile_images/', blank=True, null=True)

    def __str__(self):
        return self.user.username