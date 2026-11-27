from rest_framework import viewsets
from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Book
from .serializers import BookSerializer


@api_view(["GET"])
def hello_api(request):
    name = request.query_params.get("name", "World")
    return Response({
        "message": f"Hello, {name}! Served from Django REST API.",
        "status": "ok",
    })


class BookViewSet(viewsets.ModelViewSet):
    queryset = Book.objects.all().order_by("-id")
    serializer_class = BookSerializer