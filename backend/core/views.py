

import logging

from django.conf import settings
from django.core.mail import EmailMessage
from django.db.models import Prefetch
from django.shortcuts import get_object_or_404

from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework.permissions import AllowAny
from rest_framework import status

from drf_spectacular.utils import extend_schema

from .models import AboutPage, AboutSection
from .serializers import (
    AboutPageSerializer,
    ContactMessageSerializer,
)


logger = logging.getLogger(__name__)


# =====================================================
# ABOUT PAGE API
# =====================================================

class AboutPageAPIView(APIView):

    authentication_classes = []
    permission_classes = [AllowAny]

    def get(self, request):

        active_sections = AboutSection.objects.filter(
            is_active=True
        ).order_by("display_order", "id")

        about_page = get_object_or_404(
            AboutPage.objects.filter(is_active=True)
            .prefetch_related(
                Prefetch("sections", queryset=active_sections)
            )
            .order_by("-updated_at")
        )

        serializer = AboutPageSerializer(
            about_page,
            context={"request": request}
        )

        return Response({
            "success": True,
            "message": "About page content retrieved successfully.",
            "data": serializer.data
        })


# =====================================================
# CONTACT MESSAGE API
# =====================================================

class ContactMessageAPIView(APIView):

    authentication_classes = []
    permission_classes = [AllowAny]

    @extend_schema(
        request=ContactMessageSerializer,
        responses={
            201: None,
            400: None,
            503: None,
        },
        description=(
            "Save customer enquiry in the database "
            "and send an email notification."
        )
    )
    def post(self, request):

        serializer = ContactMessageSerializer(
            data=request.data
        )

        # Validate customer details
        if not serializer.is_valid():

            return Response({
                "success": False,
                "message": "Please check the submitted details.",
                "errors": serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)

        # Save enquiry in PostgreSQL
        contact_message = serializer.save()

        # Email configuration
        recipient_email = getattr(
            settings,
            "CONTACT_EMAIL",
            None
        )

        sender_email = getattr(
            settings,
            "DEFAULT_FROM_EMAIL",
            None
        )

        # Check email configuration
        if not recipient_email or not sender_email:

            logger.error(
                "Contact email settings are missing."
            )

            return Response({
                "success": False,
                "saved": True,
                "email_sent": False,
                "message": (
                    "Your enquiry has been saved, "
                    "but email notification is not configured yet."
                ),
                "enquiry_id": contact_message.id
            }, status=status.HTTP_503_SERVICE_UNAVAILABLE)

        # Email subject
        email_subject = (
            f"ASARA Website Enquiry - "
            f"{contact_message.get_subject_display()}"
        )

        # Email body
        email_message = f"""
New Customer Enquiry - ASARA

Customer Name: {contact_message.name}

Customer Email: {contact_message.email}

Customer Phone: {contact_message.phone or "Not provided"}

Subject: {contact_message.get_subject_display()}

Message:
{contact_message.message}

Enquiry ID: {contact_message.id}
"""

        # Send email notification
        try:

            email = EmailMessage(
                subject=email_subject,
                body=email_message,
                from_email=sender_email,
                to=[recipient_email],
                reply_to=[contact_message.email]
            )

            email.send(fail_silently=False)

        except Exception:

            logger.exception(
                "Failed to send ASARA contact enquiry email. "
                "Enquiry ID: %s",
                contact_message.id
            )

            return Response({
                "success": False,
                "saved": True,
                "email_sent": False,
                "message": (
                    "Your enquiry has been saved successfully, "
                    "but email notification could not be sent."
                ),
                "enquiry_id": contact_message.id
            }, status=status.HTTP_503_SERVICE_UNAVAILABLE)

        # Successful response
        return Response({
            "success": True,
            "saved": True,
            "email_sent": True,
            "message": (
                "Thank you for contacting ASARA. "
                "Your enquiry has been submitted successfully."
            ),
            "enquiry_id": contact_message.id
        }, status=status.HTTP_201_CREATED)
