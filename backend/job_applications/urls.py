from django.urls import path

from .views import (
    JobApplicationListCreateView,
    JobApplicationDetailView,
    InterviewListCreateView,
    InterviewDetailView,
    ReminderListCreateView,
    ReminderDetailView,
)

from .push_views import PushSubscriptionView


urlpatterns = [

    # Job Applications
    path(
        '',
        JobApplicationListCreateView.as_view(),
        name='application-list-create'
    ),

    path(
        '<int:pk>/',
        JobApplicationDetailView.as_view(),
        name='application-detail'
    ),

    # Interviews
    path(
        'interviews/',
        InterviewListCreateView.as_view(),
        name='interview-list-create'
    ),

    path(
        'interviews/<int:pk>/',
        InterviewDetailView.as_view(),
        name='interview-detail'
    ),

    # Reminders
    path(
        'reminders/',
        ReminderListCreateView.as_view(),
        name='reminder-list-create'
    ),

    path(
        'reminders/<int:pk>/',
        ReminderDetailView.as_view(),
        name='reminder-detail'
    ),

    # Push Notifications
    path(
        'push-subscriptions/',
        PushSubscriptionView.as_view(),
        name='push-subscriptions'
    ),

]