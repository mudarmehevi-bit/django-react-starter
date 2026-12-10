from django.contrib import admin
from .models import Book, RenderMetric, TaskExecutionLog


@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    list_display = ("id", "title", "author", "published_date")
    search_fields = ("title", "author")


@admin.register(RenderMetric)
class RenderMetricAdmin(admin.ModelAdmin):
    list_display = ("id", "component_name", "phase", "actual_duration", "base_duration", "created_at")
    list_filter = ("phase", "component_name")
    search_fields = ("component_name",)


@admin.register(TaskExecutionLog)
class TaskExecutionLogAdmin(admin.ModelAdmin):
    list_display = ("id", "task_name", "recipient_email", "status", "created_at")
    list_filter = ("status", "task_name")
    search_fields = ("recipient_email", "detail")