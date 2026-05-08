import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'core.settings')
django.setup()

from logbook.models import DailyEntry, WeeklySummary
from accounts.models import User, StudentProfile

def diagnose():
    print("--- SIWES DATA DIAGNOSIS ---")
    users = User.objects.all()
    print(f"Total Users: {users.count()}")
    for u in users:
        print(f"User: {u.username}, Role: {u.role}")

    profiles = StudentProfile.objects.all()
    print(f"\nTotal Student Profiles: {profiles.count()}")
    for p in profiles:
        entry_cnt = DailyEntry.objects.filter(student=p).count()
        summary_cnt = WeeklySummary.objects.filter(student=p).count()
        print(f"Profile: {p.full_name}, User: {p.user.username}, Entries: {entry_cnt}, Summaries: {summary_cnt}")

    all_entries = DailyEntry.objects.all()
    print(f"\nTotal Daily Entries in DB: {all_entries.count()}")
    for e in all_entries:
        print(f"Entry ID: {e.id}, Date: {e.date}, Student Profile ID: {e.student_id}")

if __name__ == "__main__":
    diagnose()
