

from django.urls import path

from .views import (
    RegisterAPIView,
    LoginAPIView,
    GoogleLoginAPIView,
    VerifyEmailOTPAPIView,
    ForgotPasswordAPIView,
    ResetPasswordAPIView,
)

urlpatterns = [
    path("register/", RegisterAPIView.as_view(), name="register"),
    path("login/", LoginAPIView.as_view(), name="login"),

    # Google authentication
    path("google/", GoogleLoginAPIView.as_view(), name="google-login"),

    # Email OTP verification
    path(
        "verify-otp/",
        VerifyEmailOTPAPIView.as_view(),
        name="verify-email-otp",
    ),

    # Forgot and reset password
    path(
        "forgot-password/",
        ForgotPasswordAPIView.as_view(),
        name="forgot-password",
    ),
    path(
        "reset-password/",
        ResetPasswordAPIView.as_view(),
        name="reset-password",
    ),
]
