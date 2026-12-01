


from django.db import models
from django.utils import timezone

from rest_framework import generics
from rest_framework.permissions import AllowAny

from .models import Offer
from .serializers import OfferSerializer


class OfferListAPIView(generics.ListAPIView):

    serializer_class = OfferSerializer
    permission_classes = [AllowAny]

    def get_queryset(self):

        now = timezone.now()

        queryset = Offer.objects.filter(
            is_active=True,
            starts_at__lte=now,
        ).filter(
            models.Q(expires_at__isnull=True) |
            models.Q(expires_at__gte=now)
        )

        product_id = self.request.query_params.get("product")

        if product_id:
            queryset = queryset.filter(
                models.Q(product__isnull=True) |
                models.Q(product_id=product_id)
            )
        else:
            queryset = queryset.filter(
                product__isnull=True
            )

        return queryset.select_related("product")
