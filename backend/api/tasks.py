from celery import shared_task
from django.conf import settings
from django.core.mail import send_mail
from .models import TaskExecutionLog


@shared_task(bind=True, autoretry_for=(Exception,), retry_backoff=5, retry_kwargs={"max_retries": 2})
def send_welcome_email(self, username, email):
    subject = "Welcome to Our Platform!"
    message = (
        f"Hi {username},\n\n"
        "Welcome aboard! Your account has been created successfully.\n\n"
        "Best regards,\nThe Team"
    )
    from_email = getattr(settings, "DEFAULT_FROM_EMAIL", "noreply@example.com")

    try:
        send_mail(
            subject=subject,
            message=message,
            from_email=from_email,
            recipient_list=[email],
            fail_silently=False,
        )
        TaskExecutionLog.objects.create(
            task_name="api.tasks.send_welcome_email",
            recipient_email=email,
            status="SUCCESS",
            detail=f"Welcome email sent to {username} ({email}).",
        )
        return {"status": "sent", "email": email}
    except Exception as exc:
        TaskExecutionLog.objects.create(
            task_name="api.tasks.send_welcome_email",
            recipient_email=email,
            status="FAILURE",
            detail=str(exc),
        )
        raise