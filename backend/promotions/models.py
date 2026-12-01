


from django.db import models
from django.utils import timezone


class Offer(models.Model):

    class OfferType(models.TextChoices):
        PRODUCT_DISCOUNT = "product_discount", "Product Discount"
        BANK_OFFER = "bank_offer", "Bank Offer"
        COUPON = "coupon", "Coupon Offer"
        FREE_DELIVERY = "free_delivery", "Free Delivery"

    class DiscountType(models.TextChoices):
        PERCENTAGE = "percentage", "Percentage"
        FLAT = "flat", "Flat Amount"

    # Product is optional:
    # Empty product means the offer applies to all products.
    product = models.ForeignKey(
        "catalog.Product",
        on_delete=models.CASCADE,
        related_name="offers",
        null=True,
        blank=True
    )

    title = models.CharField(max_length=200)
    description = models.TextField(blank=True)

    offer_type = models.CharField(
        max_length=30,
        choices=OfferType.choices,
        default=OfferType.PRODUCT_DISCOUNT
    )

    discount_type = models.CharField(
        max_length=20,
        choices=DiscountType.choices,
        blank=True
    )

    discount_value = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        default=0
    )

    coupon_code = models.CharField(
        max_length=50,
        blank=True
    )

    minimum_order_amount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0
    )

    maximum_discount = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        null=True,
        blank=True
    )

    starts_at = models.DateTimeField(default=timezone.now)
    expires_at = models.DateTimeField(
        null=True,
        blank=True
    )

    terms_and_conditions = models.TextField(blank=True)

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

        indexes = [
            models.Index(fields=["product", "is_active"]),
            models.Index(fields=["offer_type", "is_active"]),
        ]

    @property
    def is_current(self):
        now = timezone.now()

        if not self.is_active:
            return False

        if self.starts_at > now:
            return False

        if self.expires_at and self.expires_at < now:
            return False

        return True

    def __str__(self):
        if self.product_id:
            return f"{self.title} - {self.product.name}"

        return f"{self.title} - All Products"
