

from django.contrib import admin
from .models import Order, OrderItem, OrderTrackingUpdate


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0

    readonly_fields = (
        "product_name",
        "sku",
        "variant_name",
        "color_name",
        "quantity",
        "unit_price",
        "subtotal",
    )


class OrderTrackingUpdateInline(admin.TabularInline):
    model = OrderTrackingUpdate
    extra = 1
    fields = (
        "status",
        "title",
        "description",
        "location",
        "updated_by",
        "created_at",
    )

    readonly_fields = (
        "created_at",
    )

    ordering = ("created_at",)


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):

    list_display = (
        "order_number",
        "customer_name",
        "phone",
        "total_amount",
        "payment_method",
        "payment_status",
        "status",
        "created_at",
    )

    list_filter = (
        "status",
        "payment_status",
        "payment_method",
        "created_at",
    )

    search_fields = (
        "order_number",
        "customer_name",
        "email",
        "phone",
    )

    readonly_fields = (
        "order_number",
        "created_at",
        "updated_at",
    )

    inlines = [
        OrderItemInline,
        OrderTrackingUpdateInline,
    ]

    ordering = ("-created_at",)


@admin.register(OrderTrackingUpdate)
class OrderTrackingUpdateAdmin(admin.ModelAdmin):

    list_display = (
        "order",
        "title",
        "status",
        "location",
        "updated_by",
        "created_at",
    )

    list_filter = (
        "status",
        "created_at",
    )

    search_fields = (
        "order__order_number",
        "order__customer_name",
        "title",
        "location",
    )

    readonly_fields = (
        "created_at",
    )

    ordering = ("-created_at",)
