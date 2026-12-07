import os

from django.http import FileResponse
from django.shortcuts import get_object_or_404

from rest_framework import generics, permissions
from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.parsers import MultiPartParser, FormParser

from .models import Resume
from .serializers import ResumeSerializer


# List all resumes and upload a new resume
class ResumeListCreateView(generics.ListCreateAPIView):

    serializer_class = ResumeSerializer

    permission_classes = [permissions.IsAuthenticated]

    parser_classes = [MultiPartParser, FormParser]

    def get_queryset(self):
        return Resume.objects.filter(
            user=self.request.user
        ).order_by('-created_at')

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


# Retrieve, update and delete a resume
class ResumeDetailView(generics.RetrieveUpdateDestroyAPIView):

    serializer_class = ResumeSerializer

    permission_classes = [permissions.IsAuthenticated]

    parser_classes = [MultiPartParser, FormParser]

    def get_queryset(self):
        return Resume.objects.filter(
            user=self.request.user
        )

    def perform_update(self, serializer):

        old_file = self.get_object().file

        updated_resume = serializer.save()

        new_file = updated_resume.file

        if old_file and old_file.name != new_file.name:
            old_file.delete(save=False)

    def perform_destroy(self, instance):

        file = instance.file

        instance.delete()

        if file:
            file.delete(save=False)


# Download a resume
class ResumeDownloadView(APIView):

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, pk):

        resume = get_object_or_404(
            Resume,
            pk=pk,
            user=request.user
        )

        if not resume.file:
            return Response(
                {"detail": "Resume file not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        filename = os.path.basename(resume.file.name)

        return FileResponse(
            resume.file.open('rb'),
            as_attachment=True,
            filename=filename,
            content_type='application/pdf'
        )