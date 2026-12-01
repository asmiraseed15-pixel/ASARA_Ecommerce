

from django.urls import path

from .views import (
    AboutPageAPIView,
    ContactMessageAPIView,
)


urlpatterns = [
    path(
        "about/",
        AboutPageAPIView.as_view(),
        name="about-page"
    ),

    path(
        "contact/",
        ContactMessageAPIView.as_view(),
        name="contact-message"
    ),
]
