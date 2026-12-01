

from django.db import models
from django.conf import settings
from orders.models import Order


class Payment(models.Model):

    class PaymentMethod(models.TextChoices):
        COD = "cod", "Cash on Delivery"
        UPI = "upi", "UPI Payment"
        CARD = "card", "Debit / Credit Card"
        ONLINE = "online", "Online Payment"

    class PaymentStatus(models.TextChoices):
        PENDING = "pending", "Pending"
        SUCCESS = "success", "Success"
        FAILED = "failed", "Failed"
        REFUNDED = "refunded", "Refunded"

    order = models.ForeignKey(
        Order,
        on_delete=models.PROTECT,
        related_name="payments"
    )

    gateway_order_id = models.CharField(
        max_length=150,
        unique=True,
        null=True,
        blank=True
    )

    transaction_id = models.CharField(
        max_length=150,
        blank=True,
        db_index=True
    )

    upi_transaction_id = models.CharField(
        max_length=100,
        blank=True,
        db_index=True
    )

    verified_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="verified_asara_payments"
    )

    verified_at = models.DateTimeField(
        null=True,
        blank=True
    )

    payment_method = models.CharField(
        max_length=20,
        choices=PaymentMethod.choices
    )

    amount = models.DecimalField(
        max_digits=12,
        decimal_places=2
    )

    status = models.CharField(
        max_length=20,
        choices=PaymentStatus.choices,
        default=PaymentStatus.PENDING
    )

    payment_gateway = models.CharField(
        max_length=100,
        blank=True
    )

    gateway_response = models.JSONField(
        default=dict,
        blank=True
    )

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.order.order_number} - {self.status}"

    class Meta:
        ordering = ["-created_at"]
