from rest_framework import serializers
from .models import JobApplication, Interview, Reminder


class JobApplicationSerializer(serializers.ModelSerializer):

    class Meta:
        model = JobApplication
        fields = '__all__'
        read_only_fields = ['user', 'created_at', 'updated_at']

    def validate_resume(self, resume):

        if resume and resume.user != self.context['request'].user:
            raise serializers.ValidationError(
                "You can only select your own resumes."
            )

        return resume


class InterviewSerializer(serializers.ModelSerializer):

    company_name = serializers.CharField(
        source='application.company_name',
        read_only=True
    )

    job_role = serializers.CharField(
        source='application.job_role',
        read_only=True
    )

    class Meta:
        model = Interview

        fields = [
            'id',
            'application',
            'company_name',
            'job_role',
            'interview_round',
            'interview_mode',
            'interview_at',
            'status',
            'meeting_link',
            'location',
            'notes',
            'created_at',
        ]

        read_only_fields = ['id', 'created_at']

    def validate_application(self, application):

        user = self.context['request'].user

        if application.user != user:
            raise serializers.ValidationError(
                "You cannot select another user's application."
            )

        return application


class ReminderSerializer(serializers.ModelSerializer):

    application_company = serializers.CharField(
        source='application.company_name',
        read_only=True
    )

    interview_round = serializers.CharField(
        source='interview.interview_round',
        read_only=True
    )

    class Meta:
        model = Reminder

        fields = [
            'id',
            'title',
            'description',
            'remind_at',
            'priority',
            'application',
            'interview',
            'application_company',
            'interview_round',
            'created_at',
        ]

        read_only_fields = ['id', 'created_at']

    def validate(self, attrs):

        user = self.context['request'].user

        application = attrs.get(
            'application',
            getattr(self.instance, 'application', None)
        )

        interview = attrs.get(
            'interview',
            getattr(self.instance, 'interview', None)
        )

        if application and application.user != user:

            raise serializers.ValidationError({
                'application': 'Invalid application.'
            })

        if interview and interview.application.user != user:

            raise serializers.ValidationError({
                'interview': 'Invalid interview.'
            })

        if (
            application
            and interview
            and interview.application_id != application.id
        ):

            raise serializers.ValidationError(
                'The selected interview does not belong to this application.'
            )

        return attrs

    def update(self, instance, validated_data):

        new_remind_at = validated_data.get(
            'remind_at',
            instance.remind_at
        )

        if new_remind_at != instance.remind_at:
            instance.notification_sent_at = None

        return super().update(instance, validated_data)