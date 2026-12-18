from django.contrib import admin
from django.urls import include, path
from graphene_django.views import GraphQLView
from django.views.decorators.csrf import csrf_exempt
from api.schema import schema

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("api.urls")),
    path("api/v1/", include(("api.urls", "api"), namespace="v1")),
    path("api/v2/", include(("api.urls", "api_v2"), namespace="v2")),
    path("api/", include("todos.urls")),
    path("api/auth/", include("hello_api.urls")),
    path("graphql/", csrf_exempt(GraphQLView.as_view(graphiql=True, schema=schema))),
]
