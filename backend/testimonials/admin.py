

from django.contrib import admin
from django.utils.html import format_html

from .models import Testimonial


@admin.register(Testimonial)
class TestimonialAdmin(admin.ModelAdmin):

    list_display = (
        "customer_name",
        "designation",
        "photo_preview",
        "rating",
        "is_featured",
        "is_active",
        "display_order",
    )

    list_filter = (
        "rating",
        "is_featured",
        "is_active",
    )

    search_fields = (
        "customer_name",
        "designation",
        "message",
    )

    list_editable = (
        "is_featured",
        "is_active",
        "display_order",
    )

    readonly_fields = (
        "photo_preview",
        "created_at",
        "updated_at",
    )

    fieldsets = (
        ("Customer Information", {
            "fields": (
                "customer_name",
                "designation",
                "customer_photo",
                "photo_preview",
            )
        }),

        ("Testimonial Content", {
            "fields": (
                "message",
                "rating",
            )
        }),

        ("Display Settings", {
            "fields": (
                "is_featured",
                "is_active",
                "display_order",
            )
        }),

        ("Timestamps", {
            "fields": (
                "created_at",
                "updated_at",
            ),
            "classes": ("collapse",),
        }),
    )

    def photo_preview(self, obj):
        if obj.customer_photo:
            return format_html(
                '<img src="{}" width="65" height="65" '
                'style="object-fit:cover;border-radius:50%;" />',
                obj.customer_photo.url
            )

        return "No Photo"

    photo_preview.short_description = "Customer Photo"
