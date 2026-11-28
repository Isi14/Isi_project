from django.contrib import admin
from django.contrib.auth.admin import UserAdmin

from .models import (
    User,
    StudentProfile,
    IndustrySupervisorProfile,
    AcademicSupervisorProfile,
)


@admin.register(User)
class CustomUserAdmin(UserAdmin):
    list_display = ("username", "email", "role", "is_staff", "is_active")
    list_filter = ("role", "is_staff", "is_active")
    fieldsets = UserAdmin.fieldsets + (
        ("Application role", {"fields": ("role",)}),
    )
    add_fieldsets = UserAdmin.add_fieldsets + (
        ("Application role", {"fields": ("role",)}),
    )


@admin.register(StudentProfile)
class StudentProfileAdmin(admin.ModelAdmin):
    list_display = ("full_name", "matric_number", "institution", "department", "industry_supervisor")
    search_fields = ("full_name", "matric_number", "institution", "company_name")
    list_filter = ("institution", "state")


@admin.register(IndustrySupervisorProfile)
class IndustrySupervisorProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "supervisor_id", "company_name", "state")
    search_fields = ("user__username", "user__email", "supervisor_id", "company_name")
    list_filter = ("state",)


@admin.register(AcademicSupervisorProfile)
class AcademicSupervisorProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "institutional_id", "institution", "department", "assigned_state")
    search_fields = ("user__username", "user__email", "institutional_id", "institution")
    list_filter = ("institution", "assigned_state")
