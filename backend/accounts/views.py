

import re
import secrets
from datetime import timedelta

from django.conf import settings
from django.contrib.auth.models import User
from django.contrib.auth.hashers import make_password, check_password
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.mail import send_mail
from django.utils import timezone

from google.auth.transport import requests as google_requests
from google.oauth2 import id_token

from rest_framework import generics, status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from rest_framework_simplejwt.tokens import RefreshToken

from .models import EmailOTP
from .serializers import RegisterSerializer, LoginSerializer


# =====================================================
# COMMON HELPERS
# =====================================================

def user_details(user):
    return {
        "id": user.id,
        "full_name": user.get_full_name(),
        "email": user.email,
    }


def generate_tokens(user):
    refresh = RefreshToken.for_user(user)

    return {
        "refresh": str(refresh),
        "access": str(refresh.access_token),
    }


def generate_and_send_otp(user, subject, purpose):
    recent_otp = EmailOTP.objects.filter(
        user=user,
        created_at__gte=timezone.now() - timedelta(seconds=60),
    ).exists()

    if recent_otp:
        return False, "Please wait 60 seconds before requesting another OTP."

    EmailOTP.objects.filter(
        user=user,
        is_used=False,
    ).update(is_used=True)

    otp = str(secrets.randbelow(1000000)).zfill(6)

    otp_record = EmailOTP.objects.create(
        user=user,
        otp_hash=make_password(otp),
        expires_at=timezone.now() + timedelta(minutes=5),
    )

    try:
        send_mail(
            subject=subject,
            message=(
                f"Hello {user.first_name or 'Customer'},\n\n"
                f"Your ASARA verification code is: {otp}\n\n"
                "This code expires in 5 minutes.\n"
                "Do not share this code with anyone.\n\n"
                "ASARA Team"
            ),
            from_email=settings.DEFAULT_FROM_EMAIL,
            recipient_list=[user.email],
            fail_silently=False,
        )
    except Exception:
        otp_record.delete()
        return False, "Unable to send verification email. Please try again."

    return True, None


def validate_strong_password(password, user=None):
    if len(password) < 8:
        return "Password must contain at least 8 characters."

    if not re.match(r"^[A-Za-z]", password):
        return "Password must start with an alphabet."

    if not re.search(r"[A-Z]", password):
        return "Password must contain at least one uppercase letter."

    if not re.search(r"[a-z]", password):
        return "Password must contain at least one lowercase letter."

    if not re.search(r"[0-9]", password):
        return "Password must contain at least one number."

    if not re.search(r"[^A-Za-z0-9]", password):
        return "Password must contain at least one special character."

    try:
        validate_password(password, user=user)
    except ValidationError as exc:
        return " ".join(exc.messages)

    return None


def verify_latest_otp(user, otp):
    otp_record = EmailOTP.objects.filter(
        user=user,
        is_used=False,
    ).order_by("-created_at").first()

    if otp_record is None:
        return None, "No active OTP found. Please request a new one.", status.HTTP_400_BAD_REQUEST

    if otp_record.expires_at <= timezone.now():
        otp_record.is_used = True
        otp_record.save(update_fields=["is_used"])
        return None, "OTP has expired. Please request a new one.", status.HTTP_400_BAD_REQUEST

    if otp_record.attempts >= 5:
        otp_record.is_used = True
        otp_record.save(update_fields=["is_used"])
        return None, "Maximum OTP attempts exceeded. Please request a new OTP.", status.HTTP_429_TOO_MANY_REQUESTS

    otp_record.attempts += 1

    if not check_password(otp, otp_record.otp_hash):
        otp_record.save(update_fields=["attempts"])
        return None, "Incorrect OTP.", status.HTTP_400_BAD_REQUEST

    return otp_record, None, None


# =====================================================
# REGISTER API
# =====================================================

class RegisterAPIView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        user = serializer.save()

        sent, error = generate_and_send_otp(
            user,
            "ASARA - Verify Your Email",
            "registration",
        )

        if not sent:
            user.delete()

            return Response(
                {"error": error},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        return Response(
            {
                "message": "Account created. OTP sent to your email.",
                "email": user.email,
                "otp_expires_in": 300,
                "next_step": "verify_email_otp",
            },
            status=status.HTTP_201_CREATED,
        )


# =====================================================
# EMAIL AND PASSWORD LOGIN API
# =====================================================

class LoginAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(
            data=request.data,
            context={"request": request},
        )

        serializer.is_valid(raise_exception=True)

        user = serializer.validated_data["user"]

        return Response(
            {
                "message": "Login successful.",
                "user": user_details(user),
                "tokens": generate_tokens(user),
            },
            status=status.HTTP_200_OK,
        )


# =====================================================
# GOOGLE LOGIN API
# =====================================================

class GoogleLoginAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        google_token = request.data.get("credential")

        if not google_token:
            return Response(
                {"error": "Google credential is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not settings.GOOGLE_CLIENT_ID:
            return Response(
                {"error": "Google authentication is not configured."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        try:
            google_user = id_token.verify_oauth2_token(
                google_token,
                google_requests.Request(),
                settings.GOOGLE_CLIENT_ID,
            )
        except ValueError:
            return Response(
                {"error": "Invalid Google authentication token."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        email = google_user.get("email", "").strip().lower()
        email_verified = google_user.get("email_verified", False)

        if not email or email_verified is not True:
            return Response(
                {"error": "Verified Google email is required."},
                status=status.HTTP_401_UNAUTHORIZED,
            )

        full_name = google_user.get("name", "").strip()
        name_parts = full_name.split(" ", 1)

        user = User.objects.filter(email__iexact=email).first()

        if user is None:
            user = User.objects.create_user(
                username=email,
                email=email,
                password=None,
                first_name=name_parts[0] if name_parts else "",
                last_name=name_parts[1] if len(name_parts) > 1 else "",
            )

        if not user.is_active:
            return Response(
                {"error": "This account is inactive."},
                status=status.HTTP_403_FORBIDDEN,
            )

        sent, error = generate_and_send_otp(
            user,
            "ASARA - Your Login Verification Code",
            "google_login",
        )

        if not sent:
            return Response(
                {"error": error},
                status=status.HTTP_429_TOO_MANY_REQUESTS
                if "60 seconds" in error
                else status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        return Response(
            {
                "message": "Google verified. OTP sent to your email.",
                "email": user.email,
                "otp_expires_in": 300,
                "next_step": "verify_email_otp",
            },
            status=status.HTTP_200_OK,
        )


# =====================================================
# VERIFY EMAIL OTP API
# =====================================================

class VerifyEmailOTPAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get("email", "").strip().lower()
        otp = request.data.get("otp", "").strip()

        if not email or len(otp) != 6 or not otp.isdigit():
            return Response(
                {"error": "Enter a valid email and six-digit OTP."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = User.objects.filter(
            email__iexact=email,
        ).first()

        if user is None:
            return Response(
                {"error": "Invalid verification request."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        otp_record, error, error_status = verify_latest_otp(user, otp)

        if error:
            return Response(
                {"error": error},
                status=error_status,
            )

        otp_record.is_used = True
        otp_record.save(update_fields=["attempts", "is_used"])

        if not user.is_active:
            user.is_active = True
            user.save(update_fields=["is_active"])

        return Response(
            {
                "message": "Email verified successfully. Login successful.",
                "user": user_details(user),
                "tokens": generate_tokens(user),
            },
            status=status.HTTP_200_OK,
        )


# =====================================================
# FORGOT PASSWORD - SEND OTP
# =====================================================

class ForgotPasswordAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get("email", "").strip().lower()

        if not email:
            return Response(
                {"error": "Email address is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = User.objects.filter(
            email__iexact=email,
            is_active=True,
        ).first()

        if user:
            sent, error = generate_and_send_otp(
                user,
                "ASARA - Password Reset Verification",
                "password_reset",
            )

            if not sent:
                return Response(
                    {"error": error},
                    status=status.HTTP_429_TOO_MANY_REQUESTS
                    if "60 seconds" in error
                    else status.HTTP_503_SERVICE_UNAVAILABLE,
                )

        return Response(
            {
                "message": "If an active account exists, a password reset OTP has been sent.",
                "email": email,
                "next_step": "verify_password_reset_otp",
            },
            status=status.HTTP_200_OK,
        )


# =====================================================
# RESET PASSWORD - VERIFY OTP AND SET NEW PASSWORD
# =====================================================

class ResetPasswordAPIView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        email = request.data.get("email", "").strip().lower()
        otp = request.data.get("otp", "").strip()
        new_password = request.data.get("new_password", "")
        confirm_password = request.data.get("confirm_password", "")

        if not email or len(otp) != 6 or not otp.isdigit():
            return Response(
                {"error": "Enter a valid email and six-digit OTP."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if new_password != confirm_password:
            return Response(
                {"error": "Passwords do not match."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user = User.objects.filter(
            email__iexact=email,
            is_active=True,
        ).first()

        if user is None:
            return Response(
                {"error": "Invalid password reset request."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        password_error = validate_strong_password(new_password, user)

        if password_error:
            return Response(
                {"error": password_error},
                status=status.HTTP_400_BAD_REQUEST,
            )

        otp_record, error, error_status = verify_latest_otp(user, otp)

        if error:
            return Response(
                {"error": error},
                status=error_status,
            )

        user.set_password(new_password)
        user.save(update_fields=["password"])

        otp_record.is_used = True
        otp_record.save(update_fields=["attempts", "is_used"])

        return Response(
            {
                "message": "Password reset successfully. Please sign in with your new password.",
            },
            status=status.HTTP_200_OK,
        )
