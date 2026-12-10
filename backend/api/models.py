from django.db import models


class Book(models.Model):
    title = models.CharField(
        max_length=255,
        verbose_name="Title",
        help_text="Title of the book",
    )
    author = models.CharField(
        max_length=255,
        verbose_name="Author",
        help_text="Primary author of the book",
    )
    published_date = models.DateField(
        null=True,
        blank=True,
        verbose_name="Published Date",
        help_text="Date the book was published",
    )

    def __str__(self):
        return f"{self.title} ({self.author})"

class RenderMetric(models.Model):
    component_name = models.CharField(
        max_length=120,
        verbose_name="Component Name",
        help_text="Name of the profiled React component",
    )
    phase = models.CharField(
        max_length=32,
        default="update",
        verbose_name="Render Phase",
        help_text="React Profiler phase (mount, update, nested-update)",
    )
    actual_duration = models.FloatField(
        verbose_name="Actual Duration (ms)",
        help_text="Time spent rendering the current update in milliseconds",
    )
    base_duration = models.FloatField(
        default=0.0,
        verbose_name="Base Duration (ms)",
        help_text="Estimated time to render the entire subtree without memoization",
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name="Recorded At",
    )

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Render Metric"
        verbose_name_plural = "Render Metrics"

    def __str__(self):
        return f"{self.component_name} [{self.phase}] - {self.actual_duration:.2f}ms"


class TaskExecutionLog(models.Model):
    STATUS_CHOICES = [
        ("SUCCESS", "Success"),
        ("FAILURE", "Failure"),
    ]

    task_name = models.CharField(
        max_length=150,
        verbose_name="Task Name",
    )
    recipient_email = models.EmailField(
        blank=True,
        default="",
        verbose_name="Recipient Email",
    )
    status = models.CharField(
        max_length=16,
        choices=STATUS_CHOICES,
        verbose_name="Execution Status",
    )
    detail = models.TextField(
        blank=True,
        default="",
        verbose_name="Details / Error",
    )
    created_at = models.DateTimeField(
        auto_now_add=True,
        verbose_name="Logged At",
    )

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Task Execution Log"
        verbose_name_plural = "Task Execution Logs"

    def __str__(self):
        return f"{self.task_name} [{self.status}] - {self.recipient_email}"
