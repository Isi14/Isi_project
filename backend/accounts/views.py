from django.db.models import Count, Max, Q
from rest_framework import generics, status, permissions
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework.permissions import AllowAny
from rest_framework_simplejwt.views import TokenObtainPairView
from .models import User, StudentProfile, IndustrySupervisorProfile, AcademicSupervisorProfile
from .serializers import (
    StudentRegistrationSerializer,
    IndustrySupervisorRegistrationSerializer,
    AcademicSupervisorRegistrationSerializer,
    MyTokenObtainPairSerializer,
    StudentProfileSerializer,
    StudentSummarySerializer,
    IndustrySupervisorProfileSerializer,
    AcademicSupervisorProfileSerializer,
)
from .permissions import IsIndustrySupervisor, IsAcademicSupervisor


class StudentRegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = (AllowAny,)
    serializer_class = StudentRegistrationSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response({
            "message": "Student account created successfully.",
            "username": user.username,
            "role": user.role
        }, status=status.HTTP_201_CREATED)


class IndustrySupervisorRegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = (AllowAny,)
    serializer_class = IndustrySupervisorRegistrationSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response({
            "message": "Industry Supervisor account created successfully.",
            "username": user.username,
            "role": user.role
        }, status=status.HTTP_201_CREATED)


class AcademicSupervisorRegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    permission_classes = (AllowAny,)
    serializer_class = AcademicSupervisorRegistrationSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response({
            "message": "Academic Supervisor account created successfully.",
            "username": user.username,
            "role": user.role
        }, status=status.HTTP_201_CREATED)


class MyTokenObtainPairView(TokenObtainPairView):
    serializer_class = MyTokenObtainPairSerializer


def _student_progress_payload(student):
    """Returns enriched student data including computed progress metrics."""
    total_weeks = student.weekly_summaries.count()
    endorsed_weeks = student.weekly_summaries.filter(is_endorsed_by_industry=True).count()
    reviewed_weeks = student.weekly_summaries.filter(is_reviewed_by_academic=True).count()
    last_log = student.daily_entries.order_by('-date').first()
    return {
        'id': student.id,
        'full_name': student.full_name,
        'matric_number': student.matric_number,
        'institution': student.institution,
        'department': student.department,
        'company_name': student.company_name,
        'company_address': student.company_address,
        'industry_supervisor_name': (
            student.industry_supervisor.user.get_full_name() or student.industry_supervisor.user.username
        ) if student.industry_supervisor else None,
        'industry_supervisor_company': student.industry_supervisor.company_name if student.industry_supervisor else None,
        'current_week': total_weeks,
        'progress_percent': min(100, int((total_weeks / 24) * 100)) if total_weeks else 0,
        'endorsed_weeks': endorsed_weeks,
        'reviewed_weeks': reviewed_weeks,
        'total_daily_entries': student.daily_entries.count(),
        'pending_daily_entries': student.daily_entries.filter(is_endorsed_by_industry=False).count(),
        'last_log_date': last_log.date if last_log else None,
    }


class StudentListView(generics.ListAPIView):
    """Lists students visible to the current supervisor with progress info."""
    permission_classes = [permissions.IsAuthenticated]
    pagination_class = None

    def list(self, request, *args, **kwargs):
        user = request.user
        if user.role == 'INDUSTRY':
            qs = StudentProfile.objects.filter(industry_supervisor=user.industry_profile)
        elif user.role == 'ACADEMIC':
            qs = StudentProfile.objects.filter(institution=user.academic_profile.institution)
        else:
            qs = StudentProfile.objects.none()
        return Response([_student_progress_payload(s) for s in qs])


class StudentDetailView(generics.RetrieveAPIView):
    """Single student detail with progress for supervisors."""
    permission_classes = [permissions.IsAuthenticated]
    queryset = StudentProfile.objects.all()

    def retrieve(self, request, *args, **kwargs):
        student = self.get_object()
        user = request.user
        # Authorize
        if user.role == 'INDUSTRY' and student.industry_supervisor_id != getattr(user.industry_profile, 'id', None):
            return Response({'detail': 'Not allowed.'}, status=403)
        if user.role == 'ACADEMIC' and student.institution != user.academic_profile.institution:
            return Response({'detail': 'Not allowed.'}, status=403)
        return Response(_student_progress_payload(student))


class ClaimStudentView(APIView):
    """Industry supervisor claims a student by matric number."""
    permission_classes = [IsIndustrySupervisor]

    def post(self, request):
        matric = (request.data.get('matric_number') or '').strip()
        if not matric:
            return Response({'detail': 'matric_number is required.'}, status=400)
        try:
            student = StudentProfile.objects.get(matric_number=matric)
        except StudentProfile.DoesNotExist:
            return Response({'detail': 'No student found with that matric number.'}, status=404)
        if student.industry_supervisor and student.industry_supervisor != request.user.industry_profile:
            return Response({'detail': 'Student is already assigned to another industry supervisor.'}, status=409)
        student.industry_supervisor = request.user.industry_profile
        # Optionally update company_name to supervisor's company if blank
        if not student.company_name:
            student.company_name = request.user.industry_profile.company_name or student.company_name
        student.save()
        return Response(_student_progress_payload(student), status=200)


class MeView(APIView):
    """Returns the currently authenticated user with role-specific profile."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        user = request.user
        payload = {
            'username': user.username,
            'email': user.email,
            'role': user.role,
            'full_name': user.get_full_name() or user.username,
        }
        if user.role == 'STUDENT' and hasattr(user, 'student_profile'):
            payload['student_profile'] = StudentProfileSerializer(user.student_profile).data
        elif user.role == 'INDUSTRY' and hasattr(user, 'industry_profile'):
            payload['industry_profile'] = IndustrySupervisorProfileSerializer(user.industry_profile).data
        elif user.role == 'ACADEMIC' and hasattr(user, 'academic_profile'):
            payload['academic_profile'] = AcademicSupervisorProfileSerializer(user.academic_profile).data
        return Response(payload)
