from django.contrib import admin
from .models import DailyEntry, WeeklySummary

@admin.register(DailyEntry)
class DailyEntryAdmin(admin.ModelAdmin):
    list_display = ('student', 'date', 'created_at')
    list_filter = ('student', 'date')
    search_fields = ('student__full_name', 'activity_description')

@admin.register(WeeklySummary)
class WeeklySummaryAdmin(admin.ModelAdmin):
    list_display = ('student', 'week_number', 'is_endorsed_by_industry', 'is_reviewed_by_academic')
    list_filter = ('is_endorsed_by_industry', 'is_reviewed_by_academic')
    search_fields = ('student__full_name',)
