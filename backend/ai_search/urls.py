
from django.urls import path
from .views import AIImageSearchView, AIChatAPIView

urlpatterns = [
    path(
        "image-search/",
        AIImageSearchView.as_view(),
        name="ai-image-search"
    ),
    path(
        "chat/",
        AIChatAPIView.as_view(),
        name="ai-chat"
    ),
]