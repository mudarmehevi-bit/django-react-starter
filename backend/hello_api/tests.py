import pytest
from django.urls import reverse
from rest_framework.test import APIClient
from .models import Book


@pytest.mark.django_db
def test_book_str_returns_title():
    book = Book.objects.create(
        title="Designing Data-Intensive Applications",
        author="Martin Kleppmann",
        isbn="9781449373320",
    )
    assert str(book) == "Designing Data-Intensive Applications"


@pytest.mark.django_db
def test_books_list_endpoint_returns_200():
    Book.objects.create(
        title="Clean Architecture",
        author="Robert C. Martin",
        isbn="9780134494166",
    )
    client = APIClient()
    url = reverse("book-list")
    response = client.get(url)
    assert response.status_code == 200