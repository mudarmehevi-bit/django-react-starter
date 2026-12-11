from django.contrib.auth import get_user_model
from django.db import transaction
from django.utils.translation import gettext_lazy as _
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .tasks import send_welcome_email

User = get_user_model()


class RegisterView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request):
        username = (request.data.get("username") or "").strip()
        email = (request.data.get("email") or "").strip()
        password = request.data.get("password") or ""

        if not username or not password:
            return Response(
                {"detail": _("Both username and password are required.")},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not email:
            email = f"{username}@example.com"

        if User.objects.filter(username=username).exists():
            return Response(
                {"detail": _("Username already exists.")},
                status=status.HTTP_400_BAD_REQUEST,
            )

        with transaction.atomic():
            user = User.objects.create_user(username=username, email=email, password=password)
            transaction.on_commit(
                lambda u=user.username, e=user.email: send_welcome_email.delay(u, e)
            )

        return Response(
            {
                "id": user.id,
                "username": user.username,
                "email": user.email,
                "message": "User registered; welcome email queued.",
            },
            status=status.HTTP_201_CREATED,
        )