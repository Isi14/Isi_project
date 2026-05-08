from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import (
    DailyEntryListCreateView,
    DailyEntryDetailView,
    DailyEntryEndorsementView,
    WeeklySummaryListCreateView,
    WeeklySummaryDetailView,
    IndustryEndorsementView,
    AcademicGradingView,
    DashboardStatsView,
    MilestoneViewSet,
    VisitViewSet,
    NotificationViewSet,
)

router = DefaultRouter()
router.register(r'milestones', MilestoneViewSet, basename='milestone')
router.register(r'visits', VisitViewSet, basename='visit')
router.register(r'notifications', NotificationViewSet, basename='notification')

urlpatterns = [
    path('daily-entries/', DailyEntryListCreateView.as_view(), name='daily_entry_list'),
    path('daily-entries/<int:pk>/', DailyEntryDetailView.as_view(), name='daily_entry_detail'),
    path('daily-entries/<int:pk>/industry-endorse/', DailyEntryEndorsementView.as_view(), name='daily_entry_endorse'),
    path('weekly-summaries/', WeeklySummaryListCreateView.as_view(), name='weekly_summary_list'),
    path('weekly-summaries/<int:pk>/', WeeklySummaryDetailView.as_view(), name='weekly_summary_detail'),
    path('weekly-summaries/<int:pk>/industry-endorse/', IndustryEndorsementView.as_view(), name='industry_endorse'),
    path('weekly-summaries/<int:pk>/academic-grade/', AcademicGradingView.as_view(), name='academic_grade'),

    # Stats
    path('stats/', DashboardStatsView.as_view(), name='dashboard_stats'),

    # Milestones, visits, notifications via router
    path('', include(router.urls)),
]
