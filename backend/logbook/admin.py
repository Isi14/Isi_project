from django.contrib import admin

from .models import DailyEntry, WeeklySummary, Milestone, Visit, Notification


@admin.register(DailyEntry)
class DailyEntryAdmin(admin.ModelAdmin):
    list_display = ("student", "date", "is_endorsed_by_industry", "created_at")
    list_filter = ("is_endorsed_by_industry", "date")
    search_fields = ("student__full_name", "student__matric_number", "activity_description")
    date_hierarchy = "date"


@admin.register(WeeklySummary)
class WeeklySummaryAdmin(admin.ModelAdmin):
    list_display = ("student", "week_number", "is_endorsed_by_industry", "is_reviewed_by_academic")
    list_filter = ("is_endorsed_by_industry", "is_reviewed_by_academic")
    search_fields = ("student__full_name", "student__matric_number")


@admin.register(Milestone)
class MilestoneAdmin(admin.ModelAdmin):
    list_display = ("title", "student", "milestone_type", "due_date", "is_completed")
    list_filter = ("milestone_type", "is_completed")
    search_fields = ("title", "student__full_name", "student__matric_number")


@admin.register(Visit)
class VisitAdmin(admin.ModelAdmin):
    list_display = ("student", "supervisor", "scheduled_date", "status")
    list_filter = ("status", "scheduled_date")
    search_fields = ("student__full_name", "student__matric_number", "supervisor__user__username")


@admin.register(Notification)
class NotificationAdmin(admin.ModelAdmin):
    list_display = ("recipient", "title", "notification_type", "is_read", "created_at")
    list_filter = ("notification_type", "is_read", "created_at")
    search_fields = ("recipient__username", "title", "message")
