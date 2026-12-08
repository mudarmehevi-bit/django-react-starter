from .metrics_views import MetricsView
from django.urls import path
from .views import hello_api

urlpatterns = [
    path("metrics/", MetricsView.as_view(), name="api-metrics"),
    path("hello", hello_api, name="hello_api"),
]
