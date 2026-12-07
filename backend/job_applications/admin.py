from django.contrib import admin
from .models import JobApplication, Interview, Reminder, PushSubscription


@admin.register(JobApplication)
class JobApplicationAdmin(admin.ModelAdmin):
    list_display = (
        'company_name',
        'job_role',
        'user',
        'status',
        'job_type',
        'applied_date',
    )

    list_filter = ('status', 'job_type')

    search_fields = ('company_name', 'job_role')


@admin.register(Interview)
class InterviewAdmin(admin.ModelAdmin):
    list_display = (
        'application',
        'interview_round',
        'interview_mode',
        'interview_at',
        'status',
    )

    list_filter = ('interview_round', 'interview_mode', 'status')


@admin.register(Reminder)
class ReminderAdmin(admin.ModelAdmin):
    list_display = (
        'title',
        'user',
        'remind_at',
        'priority',
        'created_at',
    )

    list_filter = ('priority', 'created_at')

    search_fields = ('title', 'user__email')


@admin.register(PushSubscription)
class PushSubscriptionAdmin(admin.ModelAdmin):
    list_display = ('user', 'endpoint', 'created_at')

    search_fields = ('user__email', 'endpoint')