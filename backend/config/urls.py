

from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static

from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularSwaggerView,
    SpectacularRedocView,
)


urlpatterns = [

    # =========================================
    # ADMIN
    # =========================================

    path("admin/", admin.site.urls),


    # =========================================
    # API DOCUMENTATION
    # =========================================

    path(
        "api/schema/",
        SpectacularAPIView.as_view(),
        name="schema",
    ),

    path(
        "swagger/",
        SpectacularSwaggerView.as_view(url_name="schema"),
        name="swagger-ui",
    ),

    path(
        "redoc/",
        SpectacularRedocView.as_view(url_name="schema"),
        name="redoc",
    ),


    # =========================================
    # AI SEARCH
    # =========================================

    path(
        "api/ai/",
        include("ai_search.urls"),
    ),


    # =========================================
    # AUTHENTICATION
    # =========================================

    path(
        "api/accounts/",
        include("accounts.urls"),
    ),


    # =========================================
    # PRODUCT CATALOG
    # =========================================

    path(
        "api/catalog/",
        include("catalog.urls"),
    ),


    # =========================================
    # PROMOTIONS
    # =========================================

    path(
        "api/promotions/",
        include("promotions.urls"),
    ),


    # =========================================
    # ORDERS
    # =========================================

    path(
        "api/orders/",
        include("orders.urls"),
    ),


    # =========================================
    # PAYMENTS
    # =========================================

    path(
        "api/payments/",
        include("payments.urls"),
    ),


    # =========================================
    # ABOUT PAGE
    # =========================================

    path(
        "api/core/",
        include("core.urls"),
    ),


    # =========================================
    # BLOGS
    # =========================================

    path(
        "api/blogs/",
        include("blogs.urls"),
    ),


    # =========================================
    # TESTIMONIALS
    # =========================================

    path(
        "api/testimonials/",
        include("testimonials.urls"),
    ),

]


# =========================================
# MEDIA FILE CONFIGURATION
# =========================================

if settings.DEBUG:

    urlpatterns += static(
        settings.MEDIA_URL,
        document_root=settings.MEDIA_ROOT,
    )
