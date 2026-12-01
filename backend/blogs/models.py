

from django.db import models
from django.utils.text import slugify
from django.utils import timezone


class BlogCategory(models.Model):
    name = models.CharField(max_length=100, unique=True)
    slug = models.SlugField(max_length=120, unique=True, blank=True)
    description = models.TextField(blank=True)

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Blog Category"
        verbose_name_plural = "Blog Categories"
        ordering = ["name"]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.name)

        super().save(*args, **kwargs)

    def __str__(self):
        return self.name


class BlogPost(models.Model):

    category = models.ForeignKey(
        BlogCategory,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="posts"
    )

    title = models.CharField(max_length=250)

    slug = models.SlugField(
        max_length=280,
        unique=True,
        blank=True
    )

    excerpt = models.TextField(
        max_length=500,
        help_text="Short description displayed on blog cards."
    )

    content = models.TextField(
        help_text="Complete blog article content."
    )

    cover_image = models.ImageField(
        upload_to="blogs/covers/",
        blank=True,
        null=True
    )

    author = models.CharField(
        max_length=150,
        default="ASARA Editorial Team"
    )

    published_at = models.DateTimeField(
        default=timezone.now
    )

    is_published = models.BooleanField(default=False)

    is_featured = models.BooleanField(default=False)

    meta_title = models.CharField(
        max_length=250,
        blank=True
    )

    meta_description = models.CharField(
        max_length=320,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Blog Post"
        verbose_name_plural = "Blog Posts"
        ordering = ["-published_at", "-created_at"]

    def save(self, *args, **kwargs):
        if not self.slug:
            self.slug = slugify(self.title)

        super().save(*args, **kwargs)

    def __str__(self):
        return self.title
