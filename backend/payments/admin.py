

from django.contrib import admin
from .models import Payment


@admin.register(Payment)
class PaymentAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "order",
        "payment_method",
        "amount",
        "status",
        "upi_transaction_id",
        "verified_by",
        "verified_at",
        "payment_gateway",
        "created_at",
    )

    list_filter = (
        "payment_method",
        "status",
        "payment_gateway",
        "verified_at",
        "created_at",
    )

    search_fields = (
        "transaction_id",
        "upi_transaction_id",
        "order__order_number",
        "order__customer_name",
        "order__email",
    )

    readonly_fields = (
        "created_at",
        "updated_at",
        "verified_by",
        "verified_at",
    )

    fieldsets = (
        ("Order Details", {
            "fields": (
                "order",
                "payment_method",
                "amount",
            )
        }),
        ("Payment Details", {
            "fields": (
                "status",
                "payment_gateway",
                "gateway_order_id",
                "transaction_id",
                "upi_transaction_id",
                "gateway_response",
            )
        }),
        ("UPI Verification", {
            "fields": (
                "verified_by",
                "verified_at",
            )
        }),
        ("Timestamps", {
            "fields": (
                "created_at",
                "updated_at",
            )
        }),
    )

    ordering = ("-created_at",)
