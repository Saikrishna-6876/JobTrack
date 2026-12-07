from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from .models import JobApplication
from .serializers import JobApplicationSerializer
from rest_framework.exceptions import PermissionDenied
from .models import Interview
from .serializers import InterviewSerializer
from .models import Reminder
from .serializers import ReminderSerializer

class JobApplicationListCreateView(generics.ListCreateAPIView):

    serializer_class = JobApplicationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return JobApplication.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class JobApplicationDetailView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = JobApplicationSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return JobApplication.objects.filter(user=self.request.user)

class InterviewListCreateView(generics.ListCreateAPIView):

    serializer_class = InterviewSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):

        return Interview.objects.filter(
            application__user=self.request.user
        ).select_related('application')

    def perform_create(self, serializer):

        application = serializer.validated_data['application']

        if application.user != self.request.user:
            raise PermissionDenied(
                "You cannot schedule an interview for another user's application."
            )

        serializer.save()


class InterviewDetailView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = InterviewSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):

        return Interview.objects.filter(
            application__user=self.request.user
        ).select_related('application')

class ReminderListCreateView(generics.ListCreateAPIView):

    serializer_class = ReminderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):

        return Reminder.objects.filter(
            user=self.request.user
        ).select_related(
            'application',
            'interview'
        )

    def perform_create(self, serializer):

        serializer.save(user=self.request.user)


class ReminderDetailView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = ReminderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):

        return Reminder.objects.filter(
            user=self.request.user
        ).select_related(
            'application',
            'interview'
        )