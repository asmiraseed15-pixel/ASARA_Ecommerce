

import re

from django.contrib.auth.models import User
from django.contrib.auth import authenticate
from django.core.exceptions import ValidationError
from django.contrib.auth.password_validation import (
    validate_password as django_validate_password,
)

from rest_framework import serializers


# =====================================================
# REGISTER SERIALIZER
# =====================================================

class RegisterSerializer(serializers.ModelSerializer):

    full_name = serializers.CharField(write_only=True)

    phone = serializers.CharField(
        write_only=True,
        required=False,
        allow_blank=True,
    )

    password = serializers.CharField(
        write_only=True,
        validators=[django_validate_password],
    )

    confirm_password = serializers.CharField(
        write_only=True,
    )

    class Meta:
        model = User

        fields = [
            "full_name",
            "email",
            "phone",
            "password",
            "confirm_password",
        ]

    def validate_email(self, value):
        value = value.strip().lower()

        if User.objects.filter(email__iexact=value).exists():
            raise serializers.ValidationError(
                "An account with this email already exists."
            )

        return value

    def validate_password(self, value):

        if len(value) < 8:
            raise serializers.ValidationError(
                "Password must contain at least 8 characters."
            )

        if not re.match(r"^[A-Za-z]", value):
            raise serializers.ValidationError(
                "Password must start with an alphabet."
            )

        if not re.search(r"[A-Z]", value):
            raise serializers.ValidationError(
                "Password must contain at least one uppercase letter."
            )

        if not re.search(r"[a-z]", value):
            raise serializers.ValidationError(
                "Password must contain at least one lowercase letter."
            )

        if not re.search(r"[0-9]", value):
            raise serializers.ValidationError(
                "Password must contain at least one number."
            )

        if not re.search(r"[^A-Za-z0-9]", value):
            raise serializers.ValidationError(
                "Password must contain at least one special character."
            )

        return value

    def validate(self, attrs):

        if attrs["password"] != attrs["confirm_password"]:
            raise serializers.ValidationError({
                "confirm_password": "Passwords do not match."
            })

        return attrs

    def create(self, validated_data):

        full_name = validated_data.pop("full_name").strip()

        validated_data.pop("confirm_password")
        validated_data.pop("phone", None)

        email = validated_data.pop("email").strip().lower()
        password = validated_data.pop("password")

        name_parts = full_name.split(" ", 1)

        user = User.objects.create_user(
            username=email,
            email=email,
            password=password,
            first_name=name_parts[0],
            last_name=name_parts[1] if len(name_parts) > 1 else "",
            is_active=False,
        )

        return user


# =====================================================
# LOGIN SERIALIZER
# =====================================================

class LoginSerializer(serializers.Serializer):

    email = serializers.EmailField()

    password = serializers.CharField(
        write_only=True,
    )

    def validate(self, attrs):

        email = attrs["email"].strip().lower()
        password = attrs["password"]

        # Find account using email
        user = User.objects.filter(
            email__iexact=email,
        ).first()

        if user is None:
            raise serializers.ValidationError(
                "Invalid email or password."
            )

        # Authenticate using actual Django username
        authenticated_user = authenticate(
            request=self.context.get("request"),
            username=user.username,
            password=password,
        )

        if authenticated_user is None:
            raise serializers.ValidationError(
                "Invalid email or password."
            )

        if not authenticated_user.is_active:
            raise serializers.ValidationError(
                "Please verify your email using the OTP sent during registration."
            )

        attrs["user"] = authenticated_user

        return attrs
