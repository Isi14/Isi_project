from django.utils import timezone
from rest_framework import generics, permissions, status, viewsets
from rest_framework.response import Response
from rest_framework.decorators import action
from .models import DailyEntry, WeeklySummary, Milestone, Visit, Notification
from .serializers import (
    DailyEntrySerializer,
    DailyEntryEndorsementSerializer,
    WeeklySummarySerializer,
    IndustryEndorsementSerializer,
    AcademicGradingSerializer,
    MilestoneSerializer,
    VisitSerializer,
    NotificationSerializer,
)
from accounts.models import StudentProfile, IndustrySupervisorProfile, AcademicSupervisorProfile
from accounts.permissions import IsStudent, IsIndustrySupervisor, IsAcademicSupervisor


def filter_for_academic(qs, profile):
    """Restrict a queryset (with a `student` FK) to the students an academic
    supervisor may see: same institution, and same assigned state when one is set."""
    qs = qs.filter(student__institution=profile.institution)
    assigned_state = (profile.assigned_state or '').strip()
    if assigned_state:
        qs = qs.filter(student__state=assigned_state)
    return qs


def notify_supervisors_of_log(student, *, title, message, link):
    """Notify a student's industry supervisor that a new log was submitted."""
    supervisor = student.industry_supervisor
    if supervisor:
        Notification.objects.create(
            recipient=supervisor.user,
            title=title,
            message=message,
            notification_type=Notification.NotificationType.SYSTEM,
            link=link,
        )


class DailyEntryListCreateView(generics.ListCreateAPIView):
    serializer_class = DailyEntrySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        qs = DailyEntry.objects.none()
        if user.role == 'STUDENT':
            qs = DailyEntry.objects.filter(student=user.student_profile)
        elif user.role == 'INDUSTRY':
            qs = DailyEntry.objects.filter(student__industry_supervisor=user.industry_profile)
        elif user.role == 'ACADEMIC':
            qs = filter_for_academic(DailyEntry.objects.all(), user.academic_profile)

        student_id = self.request.query_params.get('student')
        if student_id:
            qs = qs.filter(student_id=student_id)
        return qs

    def perform_create(self, serializer):
        instance = serializer.save()
        notify_supervisors_of_log(
            instance.student,
            title="New daily log submitted",
            message=f"{instance.student.full_name} logged an activity for {instance.date}.",
            link='/industry/logs',
        )


class DailyEntryDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = DailyEntrySerializer
    permission_classes = [IsStudent]

    def get_queryset(self):
        return DailyEntry.objects.filter(student=self.request.user.student_profile)


class DailyEntryEndorsementView(generics.UpdateAPIView):
    queryset = DailyEntry.objects.all()
    serializer_class = DailyEntryEndorsementSerializer
    permission_classes = [IsIndustrySupervisor]

    def get_queryset(self):
        return DailyEntry.objects.filter(student__industry_supervisor=self.request.user.industry_profile)

    def perform_update(self, serializer):
        instance = serializer.save()
        if instance.is_endorsed_by_industry and not instance.endorsed_at:
            instance.endorsed_at = timezone.now()
            instance.save(update_fields=['endorsed_at'])
        # Notify the student
        Notification.objects.create(
            recipient=instance.student.user,
            title="Daily entry endorsed" if instance.is_endorsed_by_industry else "Daily entry feedback",
            message=f"Your entry for {instance.date} has been reviewed by your industry supervisor.",
            notification_type=Notification.NotificationType.ENDORSEMENT,
            link='/student/logs',
        )


class WeeklySummaryListCreateView(generics.ListCreateAPIView):
    serializer_class = WeeklySummarySerializer

    def get_permissions(self):
        if self.request.method == 'POST':
            return [IsStudent()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        qs = WeeklySummary.objects.none()
        if user.role == 'STUDENT':
            qs = WeeklySummary.objects.filter(student=user.student_profile)
        elif user.role == 'INDUSTRY':
            qs = WeeklySummary.objects.filter(student__industry_supervisor=user.industry_profile)
        elif user.role == 'ACADEMIC':
            qs = filter_for_academic(WeeklySummary.objects.all(), user.academic_profile)

        student_id = self.request.query_params.get('student')
        if student_id:
            qs = qs.filter(student_id=student_id)
        return qs

    def perform_create(self, serializer):
        instance = serializer.save(student=self.request.user.student_profile)
        notify_supervisors_of_log(
            instance.student,
            title="New weekly summary submitted",
            message=f"{instance.student.full_name} submitted the Week {instance.week_number} summary.",
            link='/industry/logs',
        )


class WeeklySummaryDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = WeeklySummarySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'STUDENT':
            return WeeklySummary.objects.filter(student=user.student_profile)
        elif user.role == 'INDUSTRY':
            return WeeklySummary.objects.filter(student__industry_supervisor=user.industry_profile)
        elif user.role == 'ACADEMIC':
            return filter_for_academic(WeeklySummary.objects.all(), user.academic_profile)
        return WeeklySummary.objects.none()


class IndustryEndorsementView(generics.UpdateAPIView):
    queryset = WeeklySummary.objects.all()
    serializer_class = IndustryEndorsementSerializer
    permission_classes = [IsIndustrySupervisor]

    def get_queryset(self):
        return WeeklySummary.objects.filter(student__industry_supervisor=self.request.user.industry_profile)

    def perform_update(self, serializer):
        instance = serializer.save()
        Notification.objects.create(
            recipient=instance.student.user,
            title="Weekly summary endorsed" if instance.is_endorsed_by_industry else "Weekly summary feedback",
            message=f"Week {instance.week_number} summary has been reviewed by your industry supervisor.",
            notification_type=Notification.NotificationType.ENDORSEMENT,
            link='/student/logs',
        )


class AcademicGradingView(generics.UpdateAPIView):
    queryset = WeeklySummary.objects.all()
    serializer_class = AcademicGradingSerializer
    permission_classes = [IsAcademicSupervisor]

    def get_queryset(self):
        return filter_for_academic(WeeklySummary.objects.all(), self.request.user.academic_profile)

    def perform_update(self, serializer):
        instance = serializer.save()
        Notification.objects.create(
            recipient=instance.student.user,
            title="Weekly summary graded",
            message=f"Week {instance.week_number} summary received an academic score of {instance.academic_score}.",
            notification_type=Notification.NotificationType.REVIEW,
            link='/student/logs',
        )


class DashboardStatsView(generics.GenericAPIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, *args, **kwargs):
        user = request.user
        data = {}

        if user.role == 'INDUSTRY':
            profile = user.industry_profile
            data = {
                "assigned_students": profile.students.count(),
                "pending_endorsements": WeeklySummary.objects.filter(
                    student__industry_supervisor=profile,
                    is_endorsed_by_industry=False
                ).count(),
                "completed_endorsements": WeeklySummary.objects.filter(
                    student__industry_supervisor=profile,
                    is_endorsed_by_industry=True
                ).count(),
                "pending_daily_entries": DailyEntry.objects.filter(
                    student__industry_supervisor=profile,
                    is_endorsed_by_industry=False,
                ).count(),
            }
        elif user.role == 'ACADEMIC':
            profile = user.academic_profile
            students = StudentProfile.objects.filter(institution=profile.institution)
            assigned_state = (profile.assigned_state or '').strip()
            if assigned_state:
                students = students.filter(state=assigned_state)
            summaries = filter_for_academic(WeeklySummary.objects.all(), profile)
            data = {
                "total_students": students.count(),
                "pending_reviews": summaries.filter(
                    is_endorsed_by_industry=True,
                    is_reviewed_by_academic=False
                ).count(),
                "completed_reviews": summaries.filter(
                    is_reviewed_by_academic=True
                ).count(),
                "scheduled_visits": Visit.objects.filter(
                    supervisor=profile,
                    status=Visit.Status.SCHEDULED,
                ).count(),
            }
        elif user.role == 'STUDENT':
            profile = user.student_profile
            data = {
                "total_daily_entries": profile.daily_entries.count(),
                "total_weekly_summaries": profile.weekly_summaries.count(),
                "pending_milestones": profile.milestones.filter(is_completed=False).count(),
                "endorsed_entries": profile.daily_entries.filter(is_endorsed_by_industry=True).count(),
            }

        return Response(data)


class MilestoneViewSet(viewsets.ModelViewSet):
    serializer_class = MilestoneSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        qs = Milestone.objects.none()
        if user.role == 'STUDENT':
            qs = Milestone.objects.filter(student=user.student_profile)
        elif user.role == 'INDUSTRY':
            qs = Milestone.objects.filter(student__industry_supervisor=user.industry_profile)
        elif user.role == 'ACADEMIC':
            qs = filter_for_academic(Milestone.objects.all(), user.academic_profile)
        student_id = self.request.query_params.get('student')
        if student_id:
            qs = qs.filter(student_id=student_id)
        return qs

    def perform_create(self, serializer):
        serializer.save()


class VisitViewSet(viewsets.ModelViewSet):
    serializer_class = VisitSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_permissions(self):
        if self.request.method in {"POST", "PUT", "PATCH", "DELETE"}:
            return [IsAcademicSupervisor()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        user = self.request.user
        if user.role == 'ACADEMIC':
            return Visit.objects.filter(supervisor=user.academic_profile)
        elif user.role == 'STUDENT':
            return Visit.objects.filter(student=user.student_profile)
        elif user.role == 'INDUSTRY':
            return Visit.objects.filter(student__industry_supervisor=user.industry_profile)
        return Visit.objects.none()

    def perform_create(self, serializer):
        # Only academic supervisors can create visits
        user = self.request.user
        if user.role != 'ACADEMIC':
            raise permissions.PermissionDenied("Only academic supervisors can schedule visits.")
        instance = serializer.save(supervisor=user.academic_profile)
        Notification.objects.create(
            recipient=instance.student.user,
            title="Site visit scheduled",
            message=f"Your academic supervisor scheduled a visit on {instance.scheduled_date}.",
            notification_type=Notification.NotificationType.VISIT,
            link='/student/dashboard',
        )

    @action(detail=True, methods=['post'], url_path='verify')
    def verify(self, request, pk=None):
        visit = self.get_object()
        if request.user.role != 'ACADEMIC':
            return Response({'detail': 'Only academic supervisors may verify visits.'}, status=403)
        notes = request.data.get('notes', visit.notes)
        visit.notes = notes
        visit.status = Visit.Status.VERIFIED
        visit.completed_at = timezone.now()
        visit.save()
        return Response(VisitSerializer(visit).data)


class NotificationViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = NotificationSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Notification.objects.filter(recipient=self.request.user)

    @action(detail=True, methods=['post'], url_path='mark-read')
    def mark_read(self, request, pk=None):
        notif = self.get_object()
        notif.is_read = True
        notif.save(update_fields=['is_read'])
        return Response(NotificationSerializer(notif).data)

    @action(detail=False, methods=['post'], url_path='mark-all-read')
    def mark_all_read(self, request):
        Notification.objects.filter(recipient=request.user, is_read=False).update(is_read=True)
        return Response({'status': 'ok'})
