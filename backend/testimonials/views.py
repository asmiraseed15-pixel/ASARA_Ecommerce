

from rest_framework import generics
from rest_framework.permissions import AllowAny

from .models import Testimonial
from .serializers import TestimonialSerializer


class TestimonialListAPIView(generics.ListAPIView):

    serializer_class = TestimonialSerializer
    permission_classes = [AllowAny]
    authentication_classes = []

    def get_queryset(self):

        queryset = Testimonial.objects.filter(
            is_active=True
        )

        featured = self.request.query_params.get("featured")

        if featured is not None:
            queryset = queryset.filter(
                is_featured=featured.lower() == "true"
            )

        return queryset.order_by(
            "display_order",
            "-created_at"
        )
