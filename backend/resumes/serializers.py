from rest_framework import serializers
from .models import Resume


class ResumeSerializer(serializers.ModelSerializer):

    class Meta:
        model = Resume

        fields = [
            'id',
            'name',
            'file',
            'created_at',
            'updated_at',
        ]

        read_only_fields = [
            'id',
            'created_at',
            'updated_at',
        ]

    def validate_file(self, file):

        # Check file size
        if file.size > 10 * 1024 * 1024:
            raise serializers.ValidationError(
                "Resume cannot exceed 10 MB."
            )

        # Check PDF file signature
        file.seek(0)
        file_header = file.read(5)
        file.seek(0)

        if file_header != b'%PDF-':
            raise serializers.ValidationError(
                "Please upload a valid PDF file."
            )

        return file