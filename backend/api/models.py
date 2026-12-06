from django.db import models


class Book(models.Model):
    title = models.CharField(
        max_length=255,
        verbose_name="Title",
        help_text="Title of the book",
    )
    author = models.CharField(
        max_length=255,
        verbose_name="Author",
        help_text="Primary author of the book",
    )
    published_date = models.DateField(
        null=True,
        blank=True,
        verbose_name="Published Date",
        help_text="Date the book was published",
    )

    def __str__(self):
        return f"{self.title} ({self.author})"