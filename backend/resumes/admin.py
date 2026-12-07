from django.contrib import admin
from .models import Resume


@admin.register(Resume)
class ResumeAdmin(admin.ModelAdmin):

    list_display = (
        'id',
        'name',
        'user',
        'created_at',
    )

    search_fields = (
        'name',
        'user__email',
    )

    list_filter = ('created_at',)