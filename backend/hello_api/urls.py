from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import hello_api, obtain_token_view, current_user_view, BookViewSet

router = DefaultRouter()
router.register(r"books", BookViewSet, basename="book")

urlpatterns = [
    path("hello", hello_api, name="hello_api"),
    path("token/", obtain_token_view, name="token_obtain"),
    path("auth/me/", current_user_view, name="auth_me"),
    path("", include(router.urls)),
]