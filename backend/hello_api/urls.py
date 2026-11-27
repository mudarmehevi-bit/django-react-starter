from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import hello_api, BookViewSet

router = DefaultRouter()
router.register(r"books", BookViewSet, basename="book")

urlpatterns = [
    path("hello", hello_api, name="hello_api"),
    path("", include(router.urls)),
]