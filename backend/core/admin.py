

from django.contrib import admin
from django.utils.html import format_html

from .models import AboutPage, AboutSection, ContactMessage


# =====================================================
# ABOUT SECTION INLINE
# =====================================================

class AboutSectionInline(admin.StackedInline):

    model = AboutSection
    extra = 0

    fields = (
        "section_type",
        "eyebrow",
        "title",
        "subtitle",
        "description",
        "image",
        "image_preview",
        "secondary_image",
        "secondary_image_preview",
        "icon",
        "button_text",
        "button_link",
        "display_order",
        "is_active",
    )

    readonly_fields = (
        "image_preview",
        "secondary_image_preview",
    )

    ordering = ("display_order",)

    @admin.display(description="Image Preview")
    def image_preview(self, obj):
        if obj and obj.image:
            return format_html(
                '<img src="{}" style="width:140px;height:90px;object-fit:cover;border-radius:10px;" />',
                obj.image.url
            )
        return "No image uploaded"

    @admin.display(description="Secondary Image Preview")
    def secondary_image_preview(self, obj):
        if obj and obj.secondary_image:
            return format_html(
                '<img src="{}" style="width:140px;height:90px;object-fit:cover;border-radius:10px;" />',
                obj.secondary_image.url
            )
        return "No image uploaded"


# =====================================================
# ABOUT PAGE ADMIN
# =====================================================

@admin.register(AboutPage)
class AboutPageAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "hero_title",
        "is_active",
        "updated_at",
    )

    list_filter = ("is_active",)

    search_fields = (
        "hero_title",
        "story_title",
    )

    readonly_fields = (
        "hero_image_preview",
        "story_image_preview",
        "created_at",
        "updated_at",
    )

    inlines = [AboutSectionInline]

    fieldsets = (
        ("Hero Section", {
            "fields": (
                "hero_eyebrow",
                "hero_title",
                "hero_highlight",
                "hero_description",
                "hero_image",
                "hero_image_preview",
            )
        }),
        ("Brand Story", {
            "fields": (
                "story_eyebrow",
                "story_title",
                "story_highlight",
                "story_description",
                "story_image",
                "story_image_preview",
            )
        }),
        ("Brand Manifesto", {
            "fields": (
                "manifesto_title",
                "manifesto_description",
            )
        }),
        ("Final Call To Action", {
            "fields": (
                "final_title",
                "final_description",
                "final_button_text",
                "final_button_link",
            )
        }),
        ("Page Settings", {
            "fields": (
                "is_active",
                "created_at",
                "updated_at",
            )
        }),
    )

    @admin.display(description="Hero Image Preview")
    def hero_image_preview(self, obj):
        if obj and obj.hero_image:
            return format_html(
                '<img src="{}" style="width:220px;height:130px;object-fit:cover;border-radius:12px;" />',
                obj.hero_image.url
            )
        return "No hero image uploaded"

    @admin.display(description="Story Image Preview")
    def story_image_preview(self, obj):
        if obj and obj.story_image:
            return format_html(
                '<img src="{}" style="width:220px;height:130px;object-fit:cover;border-radius:12px;" />',
                obj.story_image.url
            )
        return "No story image uploaded"


# =====================================================
# STANDALONE SECTION ADMIN
# =====================================================

@admin.register(AboutSection)
class AboutSectionAdmin(admin.ModelAdmin):

    list_display = (
        "title",
        "section_type",
        "display_order",
        "is_active",
        "updated_at",
    )

    list_filter = (
        "section_type",
        "is_active",
    )

    search_fields = (
        "title",
        "description",
    )

    list_editable = (
        "display_order",
        "is_active",
    )

    ordering = ("display_order",)


# =====================================================
# CONTACT ENQUIRY ADMIN
# =====================================================

@admin.register(ContactMessage)
class ContactMessageAdmin(admin.ModelAdmin):

    list_display = (
        "id",
        "name",
        "email",
        "phone",
        "subject",
        "is_resolved",
        "created_at",
    )

    list_filter = (
        "subject",
        "is_resolved",
        "created_at",
    )

    search_fields = (
        "name",
        "email",
        "phone",
        "message",
    )

    readonly_fields = (
        "name",
        "email",
        "phone",
        "subject",
        "message",
        "created_at",
        "updated_at",
    )

    list_editable = (
        "is_resolved",
    )

    ordering = ("-created_at",)

    fieldsets = (
        ("Customer Details", {
            "fields": (
                "name",
                "email",
                "phone",
            )
        }),
        ("Enquiry Details", {
            "fields": (
                "subject",
                "message",
            )
        }),
        ("Status", {
            "fields": (
                "is_resolved",
                "created_at",
                "updated_at",
            )
        }),
    )

    def has_add_permission(self, request):
        return False
