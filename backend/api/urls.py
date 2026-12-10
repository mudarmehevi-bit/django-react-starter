from .auth_views import RegisterView
from .metrics_views import MetricsView
from django.urls import path
from .views import hello_api

urlpatterns = [
    path("auth/register/", RegisterView.as_view(), name="api-register"),
    path("metrics/", MetricsView.as_view(), name="api-metrics"),
    path("hello", hello_api, name="hello_api"),
]
