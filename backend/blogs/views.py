

from django.utils import timezone

from rest_framework import generics
from rest_framework.permissions import AllowAny

from .models import BlogCategory, BlogPost
from .serializers import (
    BlogCategorySerializer,
    BlogPostSerializer,
)


class BlogCategoryListAPIView(generics.ListAPIView):

    serializer_class = BlogCategorySerializer
    permission_classes = [AllowAny]
    authentication_classes = []

    queryset = BlogCategory.objects.filter(
        is_active=True
    ).order_by("name")


class BlogListAPIView(generics.ListAPIView):

    serializer_class = BlogPostSerializer
    permission_classes = [AllowAny]
    authentication_classes = []

    search_fields = [
        "title",
        "excerpt",
        "content",
        "author",
    ]

    ordering_fields = [
        "published_at",
        "created_at",
        "title",
    ]

    def get_queryset(self):

        queryset = BlogPost.objects.filter(
            is_published=True,
            published_at__lte=timezone.now()
        ).select_related("category")

        category = self.request.query_params.get("category")

        if category:
            queryset = queryset.filter(
                category__slug=category,
                category__is_active=True
            )

        featured = self.request.query_params.get("featured")

        if featured is not None:
            queryset = queryset.filter(
                is_featured=featured.lower() == "true"
            )

        return queryset.order_by("-published_at")


class BlogDetailAPIView(generics.RetrieveAPIView):

    serializer_class = BlogPostSerializer
    permission_classes = [AllowAny]
    authentication_classes = []

    lookup_field = "slug"

    def get_queryset(self):

        return BlogPost.objects.filter(
            is_published=True,
            published_at__lte=timezone.now()
        ).select_related("category")
