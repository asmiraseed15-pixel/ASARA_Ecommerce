

from rest_framework import serializers
from .models import Offer


class OfferSerializer(serializers.ModelSerializer):
    product_name = serializers.SerializerMethodField()
    is_current = serializers.ReadOnlyField()

    class Meta:
        model = Offer
        fields = [
            "id",
            "product",
            "product_name",
            "title",
            "description",
            "offer_type",
            "discount_type",
            "discount_value",
            "coupon_code",
            "minimum_order_amount",
            "maximum_discount",
            "starts_at",
            "expires_at",
            "terms_and_conditions",
            "is_active",
            "is_current",
            "created_at",
            "updated_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
            "is_current",
        ]

    def get_product_name(self, obj):
        if obj.product_id:
            return obj.product.name

        return "All Products"
