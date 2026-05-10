from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    StudentRegisterView,
    IndustrySupervisorRegisterView,
    AcademicSupervisorRegisterView,
    MyTokenObtainPairView,
    StudentListView,
    StudentDetailView,
    ClaimStudentView,
    MeView,
    ProfileImageUploadView,
)

urlpatterns = [
    # Registration
    path('register/student/', StudentRegisterView.as_view(), name='student_register'),
    path('register/industry/', IndustrySupervisorRegisterView.as_view(), name='industry_register'),
    path('register/academic/', AcademicSupervisorRegisterView.as_view(), name='academic_register'),

    # Login (JWT)
    path('login/', MyTokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('login/refresh/', TokenRefreshView.as_view(), name='token_refresh'),

    # Identity / discovery
    path('me/', MeView.as_view(), name='me'),
    path('me/profile-image/', ProfileImageUploadView.as_view(), name='me_profile_image'),
    path('students/', StudentListView.as_view(), name='student_list'),
    path('students/<int:pk>/', StudentDetailView.as_view(), name='student_detail'),
    path('students/claim/', ClaimStudentView.as_view(), name='student_claim'),
]
