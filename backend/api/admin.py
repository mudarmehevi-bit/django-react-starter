from django.contrib import admin
from .models import Book, RenderMetric, TaskExecutionLog


@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "author", "published_date")
    search_fields = ("title", "author")
    list_filter = ("published_date",)


@admin.register(RenderMetric)
class RenderMetricAdmin(admin.ModelAdmin):
    list_display = ("id", "component_name", "phase", "actual_duration", "base_duration", "created_at")
    list_filter = ("phase", "created_at")
    search_fields = ("component_name",)
    readonly_fields = ("created_at",)


@admin.register(TaskExecutionLog)
class TaskExecutionLogAdmin(admin.ModelAdmin):
    list_display = ("id", "task_name", "recipient_email", "status", "created_at")
    list_filter = ("status", "created_at")
    search_fields = ("task_name", "recipient_email")
    readonly_fields = ("created_at",)
