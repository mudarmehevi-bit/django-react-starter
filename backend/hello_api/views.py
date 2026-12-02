from django.contrib.auth import authenticate, get_user_model
from rest_framework import status, viewsets
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from .jwt_auth import create_jwt
from .models import Book
from .pagination import BookPageNumberPagination
from .serializers import BookSerializer


@api_view(["GET"])
@permission_classes([AllowAny])
def hello_api(request):
    name = request.query_params.get("name", "World")
    return Response({
        "message": f"Hello, {name}! Served from Django REST API.",
        "status": "ok",
    })


@api_view(["POST"])
@permission_classes([AllowAny])
def obtain_token_view(request):
    username = (request.data.get("username") or "").strip()
    password = request.data.get("password") or ""

    if not username or not password:
        return Response(
            {"detail": "Username and password are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    user = authenticate(request, username=username, password=password)
    if user is None:
        User = get_user_model()
        matched_user = User.objects.filter(email__iexact=username).first()
        if matched_user:
            user = authenticate(request, username=matched_user.username, password=password)

    if user is None:
        return Response(
            {"detail": "Invalid credentials."},
            status=status.HTTP_401_UNAUTHORIZED,
        )

    token = create_jwt({"user_id": user.id, "username": user.username})
    return Response({
        "access": token,
        "token": token,
        "user": {
            "id": user.id,
            "username": user.username,
            "email": user.email,
        },
    })


@api_view(["GET"])
@permission_classes([IsAuthenticated])
def current_user_view(request):
    return Response({
        "id": request.user.id,
        "username": request.user.username,
        "email": request.user.email,
    })


class BookViewSet(viewsets.ModelViewSet):
    queryset = Book.objects.all().order_by("id")
    serializer_class = BookSerializer
    pagination_class = BookPageNumberPagination