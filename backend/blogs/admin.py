

from django.contrib import admin
from django.utils.html import format_html

from .models import BlogCategory, BlogPost


@admin.register(BlogCategory)
class BlogCategoryAdmin(admin.ModelAdmin):

    list_display = (
        "name",
        "slug",
        "is_active",
        "created_at",
    )

    list_filter = ("is_active",)

    search_fields = ("name", "description")

    prepopulated_fields = {
        "slug": ("name",)
    }


@admin.register(BlogPost)
class BlogPostAdmin(admin.ModelAdmin):

    list_display = (
        "title",
        "category",
        "author",
        "image_preview",
        "is_published",
        "is_featured",
        "published_at",
    )

    list_filter = (
        "category",
        "is_published",
        "is_featured",
        "published_at",
    )

    search_fields = (
        "title",
        "excerpt",
        "content",
        "author",
    )

    prepopulated_fields = {
        "slug": ("title",)
    }

    readonly_fields = (
        "image_preview",
        "created_at",
        "updated_at",
    )

    fieldsets = (
        ("Blog Information", {
            "fields": (
                "title",
                "slug",
                "category",
                "author",
                "excerpt",
                "content",
            )
        }),

        ("Cover Image", {
            "fields": (
                "cover_image",
                "image_preview",
            )
        }),

        ("Publishing", {
            "fields": (
                "published_at",
                "is_published",
                "is_featured",
            )
        }),

        ("SEO Settings", {
            "fields": (
                "meta_title",
                "meta_description",
            ),
            "classes": ("collapse",),
        }),

        ("Timestamps", {
            "fields": (
                "created_at",
                "updated_at",
            ),
            "classes": ("collapse",),
        }),
    )

    def image_preview(self, obj):
        if obj.cover_image:
            return format_html(
                '<img src="{}" width="90" height="65" '
                'style="object-fit:cover;border-radius:8px;" />',
                obj.cover_image.url
            )

        return "No Image"

    image_preview.short_description = "Preview"
