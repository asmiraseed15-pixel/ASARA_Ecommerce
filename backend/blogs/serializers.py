
from rest_framework import serializers

from .models import BlogCategory, BlogPost


class BlogCategorySerializer(serializers.ModelSerializer):

    class Meta:
        model = BlogCategory
        fields = [
            "id",
            "name",
            "slug",
            "description",
        ]


class BlogPostSerializer(serializers.ModelSerializer):

    category_name = serializers.CharField(
        source="category.name",
        read_only=True,
        allow_null=True
    )

    category_slug = serializers.CharField(
        source="category.slug",
        read_only=True,
        allow_null=True
    )

    class Meta:
        model = BlogPost
        fields = [
            "id",
            "title",
            "slug",
            "category",
            "category_name",
            "category_slug",
            "excerpt",
            "content",
            "cover_image",
            "author",
            "published_at",
            "is_featured",
            "meta_title",
            "meta_description",
            "created_at",
            "updated_at",
        ]
