
from django.db.models.signals import pre_save, post_save
from django.dispatch import receiver

from .models import Order, OrderTrackingUpdate


TRACKING_STATUS_DETAILS = {
    Order.Status.PENDING: {
        "title": "Order Placed",
        "description": "Your order has been successfully placed with ASARA.",
    },
    Order.Status.CONFIRMED: {
        "title": "Order Confirmed",
        "description": "Your order has been confirmed by the ASARA team.",
    },
    Order.Status.PROCESSING: {
        "title": "Processing",
        "description": "Your product is being prepared for processing.",
    },
    Order.Status.QUALITY_CHECK: {
        "title": "Quality Check",
        "description": "Your product is undergoing a quality inspection.",
    },
    Order.Status.PACKED: {
        "title": "Packed",
        "description": "Your product has passed quality checks and is securely packed.",
    },
    Order.Status.SHIPPED: {
        "title": "Shipped",
        "description": "Your order has been dispatched from ASARA.",
    },
    Order.Status.OUT_FOR_DELIVERY: {
        "title": "Out for Delivery",
        "description": "Your order is on its way to your delivery address.",
    },
    Order.Status.DELIVERED: {
        "title": "Delivered",
        "description": "Your order has been delivered successfully.",
    },
    Order.Status.CANCELLED: {
        "title": "Order Cancelled",
        "description": "Your order has been cancelled.",
    },
}


@receiver(pre_save, sender=Order)
def track_order_status_change(sender, instance, **kwargs):
    if not instance.pk:
        instance._previous_status = None
        return

    try:
        previous_order = Order.objects.get(pk=instance.pk)
        instance._previous_status = previous_order.status
    except Order.DoesNotExist:
        instance._previous_status = None


@receiver(post_save, sender=Order)
def create_order_tracking_update(sender, instance, created, **kwargs):
    previous_status = getattr(instance, "_previous_status", None)

    if not created and previous_status == instance.status:
        return

    status_details = TRACKING_STATUS_DETAILS.get(instance.status)

    if not status_details:
        return

    OrderTrackingUpdate.objects.create(
        order=instance,
        status=instance.status,
        title=status_details["title"],
        description=status_details["description"],
    )
