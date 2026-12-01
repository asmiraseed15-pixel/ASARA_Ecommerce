
from django.urls import path

from .views import OfferListAPIView


urlpatterns = [
    path(
        "offers/",
        OfferListAPIView.as_view(),
        name="offer-list"
    ),
]
