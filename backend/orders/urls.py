

from django.urls import path

from .views import (
    CheckoutAPIView,
    OrderTrackingAPIView,
    MyOrdersAPIView,
)


urlpatterns = [

    # COD Checkout API
    path(
        "checkout/",
        CheckoutAPIView.as_view(),
        name="checkout",
    ),

    # Customer Order Tracking API
    path(
        "track/",
        OrderTrackingAPIView.as_view(),
        name="order-tracking",
    ),

    # Logged-in Customer - All Previous Orders
    path(
        "my-orders/",
        MyOrdersAPIView.as_view(),
        name="my-orders",
    ),

]
