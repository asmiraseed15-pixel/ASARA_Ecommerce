
from rest_framework import serializers

from .models import Testimonial


class TestimonialSerializer(serializers.ModelSerializer):

    class Meta:
        model = Testimonial
        fields = [
            "id",
            "customer_name",
            "designation",
            "customer_photo",
            "message",
            "rating",
            "is_featured",
            "display_order",
            "created_at",
        ]
