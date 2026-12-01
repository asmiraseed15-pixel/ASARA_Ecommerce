

from rest_framework import serializers

from .models import AboutPage, AboutSection, ContactMessage


# =====================================================
# ABOUT SECTION SERIALIZER
# =====================================================

class AboutSectionSerializer(serializers.ModelSerializer):

    image = serializers.SerializerMethodField()
    secondary_image = serializers.SerializerMethodField()

    class Meta:
        model = AboutSection
        fields = [
            "id",
            "section_type",
            "eyebrow",
            "title",
            "subtitle",
            "description",
            "image",
            "secondary_image",
            "icon",
            "button_text",
            "button_link",
            "display_order",
        ]

    def get_image(self, obj):
        request = self.context.get("request")

        if not obj.image:
            return None

        url = obj.image.url
        return request.build_absolute_uri(url) if request else url

    def get_secondary_image(self, obj):
        request = self.context.get("request")

        if not obj.secondary_image:
            return None

        url = obj.secondary_image.url
        return request.build_absolute_uri(url) if request else url


# =====================================================
# ABOUT PAGE SERIALIZER
# =====================================================

class AboutPageSerializer(serializers.ModelSerializer):

    hero_image = serializers.SerializerMethodField()
    story_image = serializers.SerializerMethodField()
    sections = AboutSectionSerializer(many=True, read_only=True)

    class Meta:
        model = AboutPage
        fields = [
            "id",
            "hero_eyebrow",
            "hero_title",
            "hero_highlight",
            "hero_description",
            "hero_image",
            "story_eyebrow",
            "story_title",
            "story_highlight",
            "story_description",
            "story_image",
            "manifesto_title",
            "manifesto_description",
            "final_title",
            "final_description",
            "final_button_text",
            "final_button_link",
            "sections",
            "updated_at",
        ]

    def get_hero_image(self, obj):
        request = self.context.get("request")

        if not obj.hero_image:
            return None

        url = obj.hero_image.url
        return request.build_absolute_uri(url) if request else url

    def get_story_image(self, obj):
        request = self.context.get("request")

        if not obj.story_image:
            return None

        url = obj.story_image.url
        return request.build_absolute_uri(url) if request else url


# =====================================================
# CONTACT MESSAGE SERIALIZER
# =====================================================

class ContactMessageSerializer(serializers.ModelSerializer):

    class Meta:
        model = ContactMessage

        fields = [
            "id",
            "name",
            "email",
            "phone",
            "subject",
            "message",
            "created_at",
        ]

        read_only_fields = [
            "id",
            "created_at",
        ]

    def validate_name(self, value):
        value = value.strip()

        if len(value) < 2:
            raise serializers.ValidationError(
                "Name must contain at least 2 characters."
            )

        return value

    def validate_email(self, value):
        return value.strip().lower()

    def validate_phone(self, value):
        return value.strip()

    def validate_message(self, value):
        value = value.strip()

        if len(value) < 10:
            raise serializers.ValidationError(
                "Message must contain at least 10 characters."
            )

        return value
