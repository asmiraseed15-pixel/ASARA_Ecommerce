

from rest_framework import serializers

from .models import (
    Category,
    Product,
    ProductImage,
    ProductVariant,
    ProductVariantImage,
    ProductColor,
    ProductColorImage,
)


class CategorySerializer(serializers.ModelSerializer):
    parent_name = serializers.CharField(
        source="parent.name",
        read_only=True
    )

    class Meta:
        model = Category
        fields = [
            "id",
            "name",
            "slug",
            "description",
            "image",
            "parent",
            "parent_name",
            "is_active",
            "sort_order",
        ]


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = [
            "id",
            "image",
            "alt_text",
            "is_primary",
            "sort_order",
        ]


class ProductVariantImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductVariantImage
        fields = [
            "id",
            "image",
            "alt_text",
            "is_primary",
            "sort_order",
        ]


class ProductColorImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductColorImage
        fields = [
            "id",
            "image",
            "alt_text",
            "is_primary",
            "sort_order",
        ]


class ProductVariantSerializer(serializers.ModelSerializer):
    images = ProductVariantImageSerializer(
        many=True,
        read_only=True
    )

    class Meta:
        model = ProductVariant
        fields = [
            "id",
            "name",
            "value",
            "additional_price",
            "stock_quantity",
            "sku",
            "images",
        ]


class ProductColorSerializer(serializers.ModelSerializer):
    images = ProductColorImageSerializer(
        many=True,
        read_only=True
    )

    class Meta:
        model = ProductColor
        fields = [
            "id",
            "color_name",
            "color_code",
            "stock_quantity",
            "is_available",
            "sort_order",
            "images",
        ]


class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(
        source="category.name",
        read_only=True
    )

    category_slug = serializers.CharField(
        source="category.slug",
        read_only=True
    )

    images = ProductImageSerializer(
        many=True,
        read_only=True
    )

    variants = ProductVariantSerializer(
        many=True,
        read_only=True
    )

    colors = ProductColorSerializer(
        many=True,
        read_only=True
    )

    discount_percentage = serializers.ReadOnlyField()

    class Meta:
        model = Product
        fields = [
            "id",
            "category",
            "category_name",
            "category_slug",
            "name",
            "slug",
            "sku",
            "brand",
            "short_description",
            "description",
            "price",
            "original_price",
            "discount_percentage",
            "stock_quantity",
            "availability",
            "specifications",
            "warranty",
            "is_featured",
            "images",
            "variants",
            "colors",
            "created_at",
            "updated_at",
        ]
