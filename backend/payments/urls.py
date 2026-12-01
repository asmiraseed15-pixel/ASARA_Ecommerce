

from django.urls import path

from .views import (
    CreateRazorpayOrderAPIView,
    VerifyRazorpayPaymentAPIView,
    CreateRazorpayRefundAPIView,
    CreateUPIOrderAPIView,
    SubmitUPIPaymentAPIView,
    VerifyManualUPIPaymentAPIView,
)

urlpatterns = [
    # Razorpay Card Payment
    path(
        "create-order/",
        CreateRazorpayOrderAPIView.as_view(),
        name="razorpay-create-order",
    ),
    path(
        "verify-payment/",
        VerifyRazorpayPaymentAPIView.as_view(),
        name="razorpay-verify-payment",
    ),
    path(
        "create-refund/",
        CreateRazorpayRefundAPIView.as_view(),
        name="razorpay-create-refund",
    ),

    # Manual UPI Payment
    path(
        "create-upi-order/",
        CreateUPIOrderAPIView.as_view(),
        name="create-upi-order",
    ),
    path(
        "submit-upi-payment/",
        SubmitUPIPaymentAPIView.as_view(),
        name="submit-upi-payment",
    ),

    # Admin UPI Verification
    path(
        "verify-upi-payment/",
        VerifyManualUPIPaymentAPIView.as_view(),
        name="verify-upi-payment",
    ),
]
