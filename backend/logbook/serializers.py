from django.utils import timezone
from rest_framework import serializers
from .models import DailyEntry, WeeklySummary, Milestone, Visit, Notification
from rest_framework.validators import UniqueTogetherValidator


def validate_student_access(user, student):
    """Prevent API writes that attach a record to a student outside the caller's scope."""
    if not user or not user.is_authenticated:
        raise serializers.ValidationError("Authentication is required.")
    if user.is_superuser or user.role == "ADMIN":
        return student
    if user.role == "STUDENT":
        allowed = student.user_id == user.pk
    elif user.role == "INDUSTRY":
        profile = getattr(user, "industry_profile", None)
        allowed = profile is not None and student.industry_supervisor_id == profile.pk
    elif user.role == "ACADEMIC":
        profile = getattr(user, "academic_profile", None)
        assigned_state = (profile.assigned_state or "").strip() if profile else ""
        allowed = (
            profile is not None
            and student.institution == profile.institution
            and (not assigned_state or student.state == assigned_state)
        )
    else:
        allowed = False
    if not allowed:
        raise serializers.ValidationError(
            "You are not allowed to create or assign records for this student."
        )
    return student

class CurrentStudentProfileDefault:
    requires_context = True
    def __call__(self, serializer_field):
        return serializer_field.context['request'].user.student_profile
    def __repr__(self):
        return '%s()' % self.__class__.__name__

class DailyEntrySerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.full_name', read_only=True)
    student_matric = serializers.CharField(source='student.matric_number', read_only=True)
    student_profile_image = serializers.ImageField(source='student.profile_image', read_only=True)
    student = serializers.HiddenField(default=CurrentStudentProfileDefault())

    class Meta:
        model = DailyEntry
        fields = [
            'id', 'date', 'activity_description', 'lessons_learned',
            'is_endorsed_by_industry', 'industry_comment', 'endorsed_at',
            'created_at', 'updated_at',
            'student_name', 'student_matric', 'student_profile_image', 'student'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at', 'student_name', 'student_matric', 'student_profile_image',
                            'is_endorsed_by_industry', 'industry_comment', 'endorsed_at']
        validators = [
            UniqueTogetherValidator(
                queryset=DailyEntry.objects.all(),
                fields=['student', 'date'],
                message="You have already recorded an entry for this date."
            )
        ]

    def validate_date(self, value):
        if value > timezone.localdate():
            raise serializers.ValidationError("You cannot log an activity for a future date.")
        return value


class DailyEntryEndorsementSerializer(serializers.ModelSerializer):
    class Meta:
        model = DailyEntry
        fields = ['industry_comment', 'is_endorsed_by_industry']


class WeeklySummarySerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.full_name', read_only=True)
    student_matric = serializers.CharField(source='student.matric_number', read_only=True)
    student_course = serializers.CharField(source='student.department', read_only=True)
    student_company = serializers.CharField(source='student.company_name', read_only=True)
    student_profile_image = serializers.ImageField(source='student.profile_image', read_only=True)

    class Meta:
        model = WeeklySummary
        fields = [
            'id', 'week_number', 'start_date', 'end_date',
            'industry_comment', 'is_endorsed_by_industry',
            'academic_comment', 'is_reviewed_by_academic',
            'academic_score', 'attached_sketch', 'created_at',
            'student_name', 'student_matric', 'student_course', 'student_company',
            'student_profile_image'
        ]
        read_only_fields = ['id', 'industry_comment', 'is_endorsed_by_industry', 'academic_comment',
                            'is_reviewed_by_academic', 'academic_score', 'created_at']

    def validate(self, attrs):
        start = attrs.get('start_date')
        end = attrs.get('end_date')
        if start and start > timezone.localdate():
            raise serializers.ValidationError({'start_date': "The week cannot start in the future."})
        if start and end and end < start:
            raise serializers.ValidationError({'end_date': "End date cannot be before the start date."})
        return attrs

class IndustryEndorsementSerializer(serializers.ModelSerializer):
    class Meta:
        model = WeeklySummary
        fields = ['industry_comment', 'is_endorsed_by_industry']

class AcademicGradingSerializer(serializers.ModelSerializer):
    class Meta:
        model = WeeklySummary
        fields = ['academic_comment', 'is_reviewed_by_academic', 'academic_score']

    def update(self, instance, validated_data):
        if not instance.is_endorsed_by_industry:
            raise serializers.ValidationError("This summary must be endorsed by the industry supervisor first.")
        instance.academic_comment = validated_data.get('academic_comment', instance.academic_comment)
        instance.is_reviewed_by_academic = validated_data.get('is_reviewed_by_academic', instance.is_reviewed_by_academic)
        instance.academic_score = validated_data.get('academic_score', instance.academic_score)
        instance.save()
        return instance

class MilestoneSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.full_name', read_only=True)

    class Meta:
        model = Milestone
        fields = '__all__'
        read_only_fields = ['id', 'created_at', 'student_name']

    def validate_student(self, student):
        return validate_student_access(self.context["request"].user, student)


class VisitSerializer(serializers.ModelSerializer):
    student_name = serializers.CharField(source='student.full_name', read_only=True)
    student_matric = serializers.CharField(source='student.matric_number', read_only=True)
    student_company = serializers.CharField(source='student.company_name', read_only=True)
    student_company_address = serializers.CharField(source='student.company_address', read_only=True)
    supervisor_name = serializers.CharField(source='supervisor.user.get_full_name', read_only=True)

    class Meta:
        model = Visit
        fields = [
            'id', 'student', 'supervisor', 'scheduled_date', 'location',
            'distance_km', 'status', 'notes', 'completed_at', 'created_at',
            'student_name', 'student_matric', 'student_company', 'student_company_address',
            'supervisor_name'
        ]
        read_only_fields = ['id', 'created_at', 'supervisor', 'student_name', 'student_matric',
                            'student_company', 'student_company_address', 'supervisor_name']

    def validate_student(self, student):
        return validate_student_access(self.context["request"].user, student)


class NotificationSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notification
        fields = ['id', 'title', 'message', 'notification_type', 'link', 'is_read', 'created_at']
        read_only_fields = ['id', 'created_at']
