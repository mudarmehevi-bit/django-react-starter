import graphene
from graphene_django import DjangoObjectType
from .models import Book


class BookType(DjangoObjectType):
    published_date = graphene.String(source="published_date")

    class Meta:
        model = Book
        fields = ("id", "title", "author", "published_date")


class Query(graphene.ObjectType):
    books = graphene.List(BookType)

    def resolve_books(self, info, **kwargs):
        return Book.objects.all().order_by("id")


schema = graphene.Schema(query=Query)