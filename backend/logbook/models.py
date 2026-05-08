from django.db import models
from django.conf import settings
from accounts.models import StudentProfile, IndustrySupervisorProfile, AcademicSupervisorProfile

class DailyEntry(models.Model):
    student = models.ForeignKey(StudentProfile, on_delete=models.CASCADE, related_name='daily_entries')
    date = models.DateField()
    activity_description = models.TextField()
    lessons_learned = models.TextField(blank=True, null=True)
    is_endorsed_by_industry = models.BooleanField(default=False)
    industry_comment = models.TextField(blank=True, null=True)
    endorsed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name_plural = "Daily Entries"
        unique_together = ['student', 'date']
        ordering = ['-date']

    def __str__(self):
        return f"{self.student.full_name} - {self.date}"

class WeeklySummary(models.Model):
    student = models.ForeignKey(StudentProfile, on_delete=models.CASCADE, related_name='weekly_summaries')
    week_number = models.PositiveIntegerField()
    start_date = models.DateField()
    end_date = models.DateField()
    
    # Industry Supervisor Endorsement
    industry_comment = models.TextField(blank=True, null=True)
    is_endorsed_by_industry = models.BooleanField(default=False)
    
    # Academic Supervisor Review
    academic_comment = models.TextField(blank=True, null=True)
    is_reviewed_by_academic = models.BooleanField(default=False)
    academic_score = models.PositiveIntegerField(default=0)
    attached_sketch = models.ImageField(upload_to='weekly_sketches/', blank=True, null=True)
    
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name_plural = "Weekly Summaries"
        unique_together = ['student', 'week_number']
        ordering = ['week_number']

    def __str__(self):
        return f"{self.student.full_name} - Week {self.week_number}"

class Milestone(models.Model):
    class MilestoneType(models.TextChoices):
        VISIT = 'VISIT', 'Industry Supervisor Visit'
        MONTHLY_REPORT = 'MONTHLY_REPORT', 'Monthly Progress Report'
        FINAL_EVALUATION = 'FINAL_EVALUATION', 'Final Evaluation'
        OTHER = 'OTHER', 'Other Milestone'

    student = models.ForeignKey(StudentProfile, on_delete=models.CASCADE, related_name='milestones')
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    milestone_type = models.CharField(max_length=50, choices=MilestoneType.choices, default=MilestoneType.OTHER)
    due_date = models.DateField(null=True, blank=True)
    is_completed = models.BooleanField(default=False)
    completed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['due_date', 'created_at']

    def __str__(self):
        return f"{self.student.full_name} - {self.title}"


class Visit(models.Model):
    class Status(models.TextChoices):
        SCHEDULED = 'SCHEDULED', 'Scheduled'
        PENDING_EVIDENCE = 'PENDING_EVIDENCE', 'Pending Evidence'
        VERIFIED = 'VERIFIED', 'Verified'
        CANCELLED = 'CANCELLED', 'Cancelled'

    supervisor = models.ForeignKey(AcademicSupervisorProfile, on_delete=models.CASCADE, related_name='visits')
    student = models.ForeignKey(StudentProfile, on_delete=models.CASCADE, related_name='visits')
    scheduled_date = models.DateField()
    location = models.CharField(max_length=255, blank=True, null=True)
    distance_km = models.PositiveIntegerField(default=0)
    status = models.CharField(max_length=30, choices=Status.choices, default=Status.SCHEDULED)
    notes = models.TextField(blank=True, null=True)
    completed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-scheduled_date']

    def __str__(self):
        return f"{self.student.full_name} - {self.scheduled_date}"


class Notification(models.Model):
    class NotificationType(models.TextChoices):
        ENDORSEMENT = 'ENDORSEMENT', 'Endorsement'
        REVIEW = 'Review', 'Review'
        VISIT = 'VISIT', 'Visit'
        MILESTONE = 'MILESTONE', 'Milestone'
        SYSTEM = 'SYSTEM', 'System'

    recipient = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='notifications')
    title = models.CharField(max_length=255)
    message = models.TextField()
    notification_type = models.CharField(max_length=30, choices=NotificationType.choices, default=NotificationType.SYSTEM)
    link = models.CharField(max_length=255, blank=True, null=True)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.recipient.username} - {self.title}"
