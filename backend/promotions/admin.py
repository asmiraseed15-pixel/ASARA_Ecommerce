


from django.contrib import admin
from .models import Offer


@admin.register(Offer)
class OfferAdmin(admin.ModelAdmin):

    list_display = (
        "title",
        "offer_scope",
        "offer_type",
        "discount_type",
        "discount_value",
        "coupon_code",
        "starts_at",
        "expires_at",
        "is_active",
        "is_current",
    )

    list_filter = (
        "offer_type",
        "discount_type",
        "is_active",
        "starts_at",
        "expires_at",
    )

    search_fields = (
        "title",
        "description",
        "product__name",
        "coupon_code",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
    )

    date_hierarchy = "created_at"

    ordering = ("-created_at",)

    @admin.display(description="Applies To")
    def offer_scope(self, obj):
        if obj.product is None:
            return "All Products"
        return obj.product.name

    fieldsets = (
        ("Offer Information", {
            "fields": (
                "title",
                "description",
                "product",
                "offer_type",
            )
        }),
        ("Discount Details", {
            "fields": (
                "discount_type",
                "discount_value",
                "coupon_code",
                "minimum_order_amount",
                "maximum_discount",
            )
        }),
        ("Validity", {
            "fields": (
                "starts_at",
                "expires_at",
                "is_active",
            )
        }),
        ("Terms & Conditions", {
            "fields": (
                "terms_and_conditions",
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
