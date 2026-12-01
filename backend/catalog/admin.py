

from django.contrib import admin
from .models import (
    Category,
    Product,
    ProductImage,
    ProductVariant,
    ProductVariantImage,
    ProductColor,
    ProductColorImage,
)


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ("name", "parent", "is_active", "sort_order")
    list_filter = ("is_active", "parent")
    search_fields = ("name",)
    prepopulated_fields = {"slug": ("name",)}


class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1


class ProductVariantImageInline(admin.TabularInline):
    model = ProductVariantImage
    extra = 1


class ProductVariantInline(admin.StackedInline):
    model = ProductVariant
    extra = 1
    show_change_link = True


class ProductColorImageInline(admin.TabularInline):
    model = ProductColorImage
    extra = 1


class ProductColorInline(admin.StackedInline):
    model = ProductColor
    extra = 1
    show_change_link = True


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "category",
        "brand",
        "price",
        "stock_quantity",
        "availability",
        "is_featured",
        "is_active",
    )

    list_filter = (
        "category",
        "availability",
        "is_featured",
        "is_active",
    )

    search_fields = (
        "name",
        "sku",
        "brand",
    )

    prepopulated_fields = {"slug": ("name",)}

    inlines = [
        ProductImageInline,
        ProductVariantInline,
        ProductColorInline,
    ]


@admin.register(ProductImage)
class ProductImageAdmin(admin.ModelAdmin):
    list_display = (
        "product",
        "alt_text",
        "is_primary",
        "sort_order",
    )

    list_filter = ("is_primary",)
    search_fields = ("product__name",)


@admin.register(ProductVariant)
class ProductVariantAdmin(admin.ModelAdmin):
    list_display = (
        "product",
        "name",
        "value",
        "additional_price",
        "stock_quantity",
    )

    list_filter = ("product", "name")
    search_fields = ("product__name", "value", "sku")

    inlines = [ProductVariantImageInline]


@admin.register(ProductVariantImage)
class ProductVariantImageAdmin(admin.ModelAdmin):
    list_display = (
        "variant",
        "alt_text",
        "is_primary",
        "sort_order",
    )

    list_filter = ("is_primary",)
    search_fields = ("variant__product__name", "variant__value")


@admin.register(ProductColor)
class ProductColorAdmin(admin.ModelAdmin):
    list_display = (
        "product",
        "color_name",
        "color_code",
        "stock_quantity",
        "is_available",
        "sort_order",
    )

    list_filter = ("is_available", "product")
    search_fields = ("product__name", "color_name")

    inlines = [ProductColorImageInline]


@admin.register(ProductColorImage)
class ProductColorImageAdmin(admin.ModelAdmin):
    list_display = (
        "color",
        "alt_text",
        "is_primary",
        "sort_order",
    )

    list_filter = ("is_primary",)
    search_fields = ("color__product__name", "color__color_name")
