from rest_framework import serializers
from .models import User, StudentProfile, IndustrySupervisorProfile, AcademicSupervisorProfile

class StudentRegistrationSerializer(serializers.ModelSerializer):
    # Profile fields mapped from the UI
    full_name = serializers.CharField(write_only=True)
    matric_number = serializers.CharField(write_only=True)
    institution = serializers.CharField(write_only=True)
    department = serializers.CharField(write_only=True)
    company_name = serializers.CharField(write_only=True)
    company_address = serializers.CharField(write_only=True)
    state = serializers.CharField(write_only=True, required=False, allow_blank=True)
    industry_supervisor_id = serializers.CharField(write_only=True, required=False, allow_blank=True)
    password = serializers.CharField(write_only=True, style={'input_type': 'password'})

    class Meta:
        model = User
        fields = ['matric_number', 'password', 'full_name', 'institution', 'department', 'company_name', 'company_address', 'state', 'industry_supervisor_id']

    def create(self, validated_data):
        # 1. Create the User (using matric_number as the login username)
        user = User.objects.create_user(
            username=validated_data['matric_number'],
            password=validated_data['password'],
            role=User.Role.STUDENT
        )
        
        # 2. Create the associated Profile
        # Look up supervisor if ID is provided
        supervisor_id = validated_data.get('industry_supervisor_id')
        supervisor = None
        if supervisor_id:
            supervisor = IndustrySupervisorProfile.objects.filter(supervisor_id=supervisor_id).first()

        StudentProfile.objects.create(
            user=user,
            full_name=validated_data['full_name'],
            matric_number=validated_data['matric_number'],
            institution=validated_data['institution'],
            department=validated_data['department'],
            company_name=validated_data['company_name'],
            company_address=validated_data['company_address'],
            state=validated_data.get('state', ''),
            industry_supervisor=supervisor
        )
        return user


class IndustrySupervisorRegistrationSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(write_only=True)
    password = serializers.CharField(write_only=True, style={'input_type': 'password'})
    full_name = serializers.CharField(write_only=True)
    supervisor_id = serializers.CharField(write_only=True, required=False, allow_blank=True)
    company_name = serializers.CharField(write_only=True)
    company_address = serializers.CharField(write_only=True, required=False, allow_blank=True)
    state = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ['email', 'password', 'full_name', 'supervisor_id', 'company_name', 'company_address', 'state']

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['email'],
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data['full_name'],
            role=User.Role.INDUSTRY
        )
        IndustrySupervisorProfile.objects.create(
            user=user,
            supervisor_id=validated_data.get('supervisor_id') or '',
            company_name=validated_data['company_name'],
            company_address=validated_data.get('company_address') or '',
            state=validated_data.get('state') or '',
        )
        return user


class AcademicSupervisorRegistrationSerializer(serializers.ModelSerializer):
    email = serializers.EmailField(write_only=True)
    password = serializers.CharField(write_only=True, style={'input_type': 'password'})
    full_name = serializers.CharField(write_only=True)
    institutional_id = serializers.CharField(write_only=True)
    institution = serializers.CharField(write_only=True)
    department = serializers.CharField(write_only=True)
    assigned_state = serializers.CharField(write_only=True, required=False, allow_blank=True)

    class Meta:
        model = User
        fields = ['email', 'password', 'full_name', 'institutional_id', 'institution', 'department', 'assigned_state']

    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['email'],
            email=validated_data['email'],
            password=validated_data['password'],
            first_name=validated_data['full_name'],
            role=User.Role.ACADEMIC
        )
        AcademicSupervisorProfile.objects.create(
            user=user,
            institutional_id=validated_data['institutional_id'],
            institution=validated_data['institution'],
            department=validated_data['department'],
            assigned_state=validated_data.get('assigned_state') or '',
        )
        return user


class StudentProfileSerializer(serializers.ModelSerializer):
    industry_supervisor_name = serializers.CharField(source='industry_supervisor.user.get_full_name', read_only=True)
    institution_name = serializers.CharField(source='institution', read_only=True)
    profile_image = serializers.ImageField(read_only=True)

    class Meta:
        model = StudentProfile
        fields = ['id', 'full_name', 'matric_number', 'institution', 'institution_name', 'department', 'company_name', 'company_address', 'state', 'industry_supervisor_name', 'profile_image']


class StudentSummarySerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentProfile
        fields = ['id', 'full_name', 'matric_number', 'department', 'company_name', 'state', 'profile_image']

class IndustrySupervisorProfileSerializer(serializers.ModelSerializer):
    profile_image = serializers.ImageField(read_only=True)

    class Meta:
        model = IndustrySupervisorProfile
        fields = ['company_name', 'supervisor_id', 'company_address', 'state', 'profile_image']

class AcademicSupervisorProfileSerializer(serializers.ModelSerializer):
    profile_image = serializers.ImageField(read_only=True)

    class Meta:
        model = AcademicSupervisorProfile
        fields = ['institutional_id', 'institution', 'department', 'assigned_state', 'profile_image']

from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

class MyTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        data = super().validate(attrs)
        user = self.user

        user_data = {
            'username': user.username,
            'email': user.email,
            'role': user.role,
            'full_name': user.get_full_name() or user.username,
        }

        if user.role == User.Role.STUDENT:
            try:
                profile = user.student_profile
                user_data['student_profile'] = StudentProfileSerializer(profile).data
            except StudentProfile.DoesNotExist:
                pass
        elif user.role == User.Role.INDUSTRY:
            try:
                profile = user.industry_profile
                user_data['industry_profile'] = IndustrySupervisorProfileSerializer(profile).data
            except IndustrySupervisorProfile.DoesNotExist:
                pass
        elif user.role == User.Role.ACADEMIC:
            try:
                profile = user.academic_profile
                user_data['academic_profile'] = AcademicSupervisorProfileSerializer(profile).data
            except AcademicSupervisorProfile.DoesNotExist:
                pass

        data['user'] = user_data
        data['role'] = user.role
        return data