

from django.db import models


class Testimonial(models.Model):

    customer_name = models.CharField(max_length=150)

    designation = models.CharField(
        max_length=150,
        blank=True,
        help_text="Example: Verified Customer"
    )

    customer_photo = models.ImageField(
        upload_to="testimonials/customers/",
        blank=True,
        null=True
    )

    message = models.TextField()

    rating = models.PositiveSmallIntegerField(
        default=5,
        choices=[
            (1, "1 Star"),
            (2, "2 Stars"),
            (3, "3 Stars"),
            (4, "4 Stars"),
            (5, "5 Stars"),
        ]
    )

    is_featured = models.BooleanField(default=False)

    is_active = models.BooleanField(default=True)

    display_order = models.PositiveIntegerField(default=0)

    created_at = models.DateTimeField(auto_now_add=True)

    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Testimonial"
        verbose_name_plural = "Testimonials"
        ordering = ["display_order", "-created_at"]

    def __str__(self):
        return f"{self.customer_name} - {self.rating} Stars"
