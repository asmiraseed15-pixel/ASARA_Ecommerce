

from rest_framework import serializers
from catalog.models import Product, ProductVariant, ProductColor


class CheckoutItemSerializer(serializers.Serializer):
    product_id = serializers.IntegerField(min_value=1)

    variant_id = serializers.IntegerField(
        required=False,
        allow_null=True
    )

    color_id = serializers.IntegerField(
        required=False,
        allow_null=True
    )

    quantity = serializers.IntegerField(min_value=1)


class CheckoutSerializer(serializers.Serializer):
    customer_name = serializers.CharField(max_length=150)
    email = serializers.EmailField()
    phone = serializers.CharField(max_length=20)

    address = serializers.CharField()
    city = serializers.CharField(max_length=100)
    state = serializers.CharField(max_length=100)
    pincode = serializers.CharField(max_length=10)
    country = serializers.CharField(max_length=100, default="India")

    payment_method = serializers.ChoiceField(
        choices=["cod", "upi", "card"]
    )

    coupon_code = serializers.CharField(
        max_length=50,
        required=False,
        allow_blank=True
    )

    notes = serializers.CharField(
        required=False,
        allow_blank=True
    )

    items = CheckoutItemSerializer(
        many=True,
        allow_empty=False
    )

    def validate_items(self, items):
        validated_items = []

        for item in items:
            try:
                product = Product.objects.get(
                    id=item["product_id"],
                    is_active=True
                )
            except Product.DoesNotExist:
                raise serializers.ValidationError(
                    f"Product {item['product_id']} is unavailable."
                )

            quantity = item["quantity"]

            if product.stock_quantity < quantity:
                raise serializers.ValidationError(
                    f"Insufficient stock for {product.name}."
                )

            variant = None
            color = None

            if item.get("variant_id") is not None:
                try:
                    variant = ProductVariant.objects.get(
                        id=item["variant_id"],
                        product=product
                    )
                except ProductVariant.DoesNotExist:
                    raise serializers.ValidationError(
                        f"Invalid variant for {product.name}."
                    )

                if variant.stock_quantity < quantity:
                    raise serializers.ValidationError(
                        f"Insufficient variant stock for {product.name}."
                    )

            if item.get("color_id") is not None:
                try:
                    color = ProductColor.objects.get(
                        id=item["color_id"],
                        product=product,
                        is_available=True
                    )
                except ProductColor.DoesNotExist:
                    raise serializers.ValidationError(
                        f"Invalid or unavailable colour for {product.name}."
                    )

                if color.stock_quantity < quantity:
                    raise serializers.ValidationError(
                        f"Insufficient colour stock for {product.name}."
                    )

            unit_price = product.price

            if variant:
                unit_price += variant.additional_price

            validated_items.append({
                "product": product,
                "variant": variant,
                "color": color,
                "quantity": quantity,
                "unit_price": unit_price,
            })

        return validated_items
