 

from django.db import models


# =====================================================
# ASARA ABOUT PAGE
# =====================================================

class AboutPage(models.Model):

    # HERO SECTION
    hero_eyebrow = models.CharField(
        max_length=150,
        default="AN EXPRESSION OF ELEGANCE"
    )

    hero_title = models.CharField(
        max_length=250,
        default="A little more beauty."
    )

    hero_highlight = models.CharField(
        max_length=250,
        default="A lot more meaning."
    )

    hero_description = models.TextField(blank=True)

    hero_image = models.ImageField(
        upload_to="about/hero/",
        blank=True,
        null=True
    )

    # BRAND STORY
    story_eyebrow = models.CharField(
        max_length=150,
        default="THE SOUL OF ASARA"
    )

    story_title = models.CharField(
        max_length=250,
        default="Not just what you own."
    )

    story_highlight = models.CharField(
        max_length=250,
        default="It's how you live."
    )

    story_description = models.TextField(blank=True)

    story_image = models.ImageField(
        upload_to="about/story/",
        blank=True,
        null=True
    )

    # BRAND MANIFESTO
    manifesto_title = models.CharField(
        max_length=250,
        default="Elegance is in every detail."
    )

    manifesto_description = models.TextField(blank=True)

    # FINAL CALL TO ACTION
    final_title = models.CharField(
        max_length=250,
        default="Make room for beautiful living."
    )

    final_description = models.TextField(blank=True)

    final_button_text = models.CharField(
        max_length=100,
        default="EXPLORE ASARA"
    )

    final_button_link = models.CharField(
        max_length=255,
        default="/shop"
    )

    # STATUS
    is_active = models.BooleanField(default=True)

    updated_at = models.DateTimeField(auto_now=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name = "About Page"
        verbose_name_plural = "About Page"

    def __str__(self):
        return "ASARA About Page"


# =====================================================
# ABOUT PAGE CONTENT SECTIONS
# =====================================================

class AboutSection(models.Model):

    SECTION_TYPES = [
        ("story", "Brand Story"),
        ("category", "Product Category"),
        ("value", "Brand Value"),
        ("promise", "Brand Promise"),
        ("custom", "Custom Section"),
    ]

    about_page = models.ForeignKey(
        AboutPage,
        on_delete=models.CASCADE,
        related_name="sections"
    )

    section_type = models.CharField(
        max_length=30,
        choices=SECTION_TYPES,
        default="custom"
    )

    eyebrow = models.CharField(
        max_length=150,
        blank=True
    )

    title = models.CharField(max_length=250)

    subtitle = models.CharField(
        max_length=250,
        blank=True
    )

    description = models.TextField(blank=True)

    image = models.ImageField(
        upload_to="about/sections/",
        blank=True,
        null=True
    )

    secondary_image = models.ImageField(
        upload_to="about/sections/",
        blank=True,
        null=True
    )

    icon = models.CharField(
        max_length=100,
        blank=True
    )

    button_text = models.CharField(
        max_length=100,
        blank=True
    )

    button_link = models.CharField(
        max_length=255,
        blank=True
    )

    display_order = models.PositiveIntegerField(default=0)

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["display_order", "id"]
        verbose_name = "About Section"
        verbose_name_plural = "About Sections"

    def __str__(self):
        return f"{self.get_section_type_display()} - {self.title}"


# =====================================================
# CONTACT PAGE - CUSTOMER ENQUIRIES
# =====================================================

class ContactMessage(models.Model):

    SUBJECT_CHOICES = [
        ("general", "General Enquiry"),
        ("product", "Product Enquiry"),
        ("order", "Order Support"),
        ("payment", "Payment Support"),
        ("delivery", "Delivery Enquiry"),
        ("return", "Return / Refund"),
        ("other", "Other"),
    ]

    name = models.CharField(max_length=150)

    email = models.EmailField()

    phone = models.CharField(
        max_length=20,
        blank=True
    )

    subject = models.CharField(
        max_length=30,
        choices=SUBJECT_CHOICES,
        default="general"
    )

    message = models.TextField()

    is_resolved = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Contact Enquiry"
        verbose_name_plural = "Contact Enquiries"

    def __str__(self):
        return f"{self.name} - {self.get_subject_display()}"
