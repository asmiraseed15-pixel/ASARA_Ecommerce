
from django.urls import path

from .views import (
    BlogCategoryListAPIView,
    BlogListAPIView,
    BlogDetailAPIView,
)


urlpatterns = [
    path(
        "categories/",
        BlogCategoryListAPIView.as_view(),
        name="blog-categories"
    ),

    path(
        "",
        BlogListAPIView.as_view(),
        name="blog-list"
    ),

    path(
        "<slug:slug>/",
        BlogDetailAPIView.as_view(),
        name="blog-detail"
    ),
]
