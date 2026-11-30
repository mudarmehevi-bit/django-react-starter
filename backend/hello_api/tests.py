import pytest
from django.urls import reverse
from rest_framework.test import APIClient
from hello_api.models import Book


@pytest.mark.django_db
def test_book_str_returns_title():
    book = Book.objects.create(
        title="Designing Data-Intensive Applications",
        author="Martin Kleppmann",
        isbn="9781449373320",
    )
    assert str(book) == "Designing Data-Intensive Applications"


@pytest.mark.django_db
def test_books_list_and_create_endpoints():
    client = APIClient()
    url = reverse("book-list")

    create_resp = client.post(
        url,
        {
            "title": "Clean Architecture",
            "author": "Robert C. Martin",
            "isbn": "9780134494166",
        },
        format="json",
    )
    assert create_resp.status_code == 201

    list_resp = client.get(url)
    assert list_resp.status_code == 200
    assert any(item["title"] == "Clean Architecture" for item in list_resp.json())