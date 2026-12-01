

from decimal import Decimal

from django.db import transaction
from django.db.models import Q
from django.utils import timezone

from rest_framework import generics, status, serializers
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from drf_spectacular.utils import extend_schema

from .models import Order, OrderItem, OrderTrackingUpdate
from .serializers import CheckoutSerializer

from payments.models import Payment
from promotions.models import Offer


# ==========================================
# ORDER ITEM IMAGE HELPER
# ==========================================

def get_order_item_image(item, request):
    """
    Image priority:
    1. Selected colour primary image
    2. Selected variant primary image
    3. Product primary image
    4. First available image
    """

    image_sources = []

    # Selected colour images
    color = getattr(item, "color", None)

    if color:
        image_sources.append(color.images.all())

    # Selected variant images
    variant = getattr(item, "variant", None)

    if variant:
        image_sources.append(variant.images.all())

    # Product images
    product = getattr(item, "product", None)

    if product:
        image_sources.append(product.images.all())

    for image_queryset in image_sources:

        images = list(image_queryset)

        if not images:
            continue

        selected_image = next(
            (
                image for image in images
                if image.is_primary
            ),
            images[0]
        )

        if selected_image.image and selected_image.image.name:

            try:
                image_url = request.build_absolute_uri(
                    selected_image.image.url
                )

                return {
                    "product_image": image_url,
                    "product_image_alt": (
                        selected_image.alt_text
                        or item.product_name
                    ),
                }

            except (ValueError, AttributeError):
                continue

    return {
        "product_image": "",
        "product_image_alt": item.product_name,
    }


# ==========================================
# ORDER ITEM RESPONSE HELPER
# ==========================================

def serialize_order_item(item, request):

    image_data = get_order_item_image(item, request)

    return {
        "product_name": item.product_name,
        "sku": item.sku,
        "variant_name": item.variant_name,
        "color_name": item.color_name,
        "quantity": item.quantity,
        "unit_price": str(item.unit_price),
        "subtotal": str(item.subtotal),

        # Product image
        "product_image": image_data["product_image"],
        "product_image_alt": image_data["product_image_alt"],

        # Compatibility with existing frontend
        "image": image_data["product_image"],
    }


# ==========================================
# ORDER TRACKING REQUEST SERIALIZER
# ==========================================

class OrderTrackingRequestSerializer(serializers.Serializer):

    order_number = serializers.CharField(
        max_length=100,
        help_text="Your ASARA order number"
    )

    email = serializers.EmailField(
        help_text="Email address used while placing the order"
    )


# ==========================================
# COD CHECKOUT API
# ==========================================

class CheckoutAPIView(generics.GenericAPIView):

    serializer_class = CheckoutSerializer
    permission_classes = [AllowAny]

    def post(self, request, *args, **kwargs):

        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        data = serializer.validated_data

        if data["payment_method"] != "cod":

            return Response(
                {
                    "error": (
                        "This checkout endpoint supports COD only. "
                        "Use the appropriate payment endpoint."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        items = data["items"]

        with transaction.atomic():

            subtotal = sum(
                (
                    item["unit_price"] * item["quantity"]
                    for item in items
                ),
                Decimal("0.00")
            )

            coupon_code = data.get(
                "coupon_code", ""
            ).strip().upper()

            discount_amount = Decimal("0.00")
            applied_coupon = None

            if coupon_code:

                now = timezone.now()

                applied_coupon = Offer.objects.filter(
                    coupon_code__iexact=coupon_code,
                    is_active=True,
                    starts_at__lte=now,
                ).filter(
                    Q(expires_at__isnull=True) |
                    Q(expires_at__gte=now)
                ).filter(
                    Q(product__isnull=True) |
                    Q(product__in=[
                        item["product"] for item in items
                    ])
                ).order_by("-created_at").first()

                if not applied_coupon:

                    return Response(
                        {
                            "error": "Invalid or expired coupon code."
                        },
                        status=status.HTTP_400_BAD_REQUEST
                    )

                if subtotal < applied_coupon.minimum_order_amount:

                    return Response(
                        {
                            "error": (
                                "Minimum order amount is "
                                f"₹{applied_coupon.minimum_order_amount}."
                            )
                        },
                        status=status.HTTP_400_BAD_REQUEST
                    )

                if applied_coupon.discount_type == "percentage":

                    discount_amount = (
                        subtotal * applied_coupon.discount_value
                    ) / Decimal("100")

                elif applied_coupon.discount_type == "flat":

                    discount_amount = applied_coupon.discount_value

                if applied_coupon.maximum_discount:

                    discount_amount = min(
                        discount_amount,
                        applied_coupon.maximum_discount
                    )

                discount_amount = min(
                    discount_amount,
                    subtotal
                )

            delivery_charge = (
                Decimal("0.00")
                if subtotal >= Decimal("2000.00")
                else Decimal("99.00")
            )

            total_amount = (
                subtotal - discount_amount + delivery_charge
            )

            user = (
                request.user
                if request.user.is_authenticated
                else None
            )

            order = Order.objects.create(
                user=user,
                customer_name=data["customer_name"],
                email=data["email"],
                phone=data["phone"],
                address=data["address"],
                city=data["city"],
                state=data["state"],
                pincode=data["pincode"],
                country=data.get("country", "India"),
                subtotal=subtotal,
                discount_amount=discount_amount,
                delivery_charge=delivery_charge,
                total_amount=total_amount,
                coupon_code=(
                    coupon_code if applied_coupon else ""
                ),
                payment_method="cod",
                notes=data.get("notes", ""),
            )

            for item in items:

                product = item["product"]
                variant = item["variant"]
                color = item["color"]
                quantity = item["quantity"]

                OrderItem.objects.create(
                    order=order,
                    product=product,
                    variant=variant,
                    color=color,
                    product_name=product.name,
                    sku=(
                        variant.sku
                        if variant and variant.sku
                        else product.sku
                    ),
                    variant_name=(
                        f"{variant.name}: {variant.value}"
                        if variant else ""
                    ),
                    color_name=(
                        color.color_name if color else ""
                    ),
                    quantity=quantity,
                    unit_price=item["unit_price"],
                    subtotal=item["unit_price"] * quantity,
                )

                product.stock_quantity -= quantity

                product.save(update_fields=[
                    "stock_quantity",
                    "availability",
                    "updated_at",
                ])

                if variant:

                    variant.stock_quantity -= quantity

                    variant.save(
                        update_fields=["stock_quantity"]
                    )

                if color:

                    color.stock_quantity -= quantity

                    if color.stock_quantity == 0:
                        color.is_available = False

                    color.save(update_fields=[
                        "stock_quantity",
                        "is_available",
                    ])

            Payment.objects.create(
                order=order,
                payment_method="cod",
                amount=total_amount,
                status="pending",
                payment_gateway="cod",
            )

        return Response(
            {
                "message": "COD order placed successfully.",
                "order": {
                    "id": order.id,
                    "order_number": order.order_number,
                    "subtotal": str(order.subtotal),
                    "discount_amount": str(order.discount_amount),
                    "delivery_charge": str(order.delivery_charge),
                    "total_amount": str(order.total_amount),
                    "payment_method": order.payment_method,
                    "payment_status": order.payment_status,
                    "status": order.status,
                },
            },
            status=status.HTTP_201_CREATED
        )


# ==========================================
# ORDER TRACKING API
# ==========================================

class OrderTrackingAPIView(APIView):

    permission_classes = [AllowAny]

    @extend_schema(
        request=OrderTrackingRequestSerializer,
        responses={200: dict},
        description=(
            "Track an ASARA order using the order number "
            "and checkout email address."
        )
    )
    def post(self, request):

        request_serializer = OrderTrackingRequestSerializer(
            data=request.data
        )

        if not request_serializer.is_valid():

            return Response(
                {
                    "error": "Please provide valid order details.",
                    "details": request_serializer.errors,
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        order_number = request_serializer.validated_data[
            "order_number"
        ].strip()

        email = request_serializer.validated_data[
            "email"
        ].strip()

        try:

            order = Order.objects.prefetch_related(
                "items__product__images",
                "items__variant__images",
                "items__color__images",
                "tracking_updates"
            ).get(
                order_number__iexact=order_number,
                email__iexact=email,
            )

        except Order.DoesNotExist:

            return Response(
                {
                    "error": (
                        "Order not found. Please check your "
                        "order number and email address."
                    )
                },
                status=status.HTTP_404_NOT_FOUND
            )

        tracking_updates = order.tracking_updates.all()

        timeline = []

        for update in tracking_updates:

            timeline.append({
                "status": update.status,
                "title": update.title,
                "description": update.description,
                "location": update.location,
                "date": update.created_at.isoformat(),
                "completed": True,
            })

        if not timeline:

            timeline.append({
                "status": Order.Status.PENDING,
                "title": "Order Placed",
                "description": (
                    "Your order has been received by ASARA."
                ),
                "location": "",
                "date": order.created_at.isoformat(),
                "completed": True,
            })

        items = []

        for item in order.items.all():

            items.append(
                serialize_order_item(item, request)
            )

        return Response(
            {
                "message": (
                    "Order tracking details retrieved successfully."
                ),
                "order": {
                    "order_number": order.order_number,
                    "customer_name": order.customer_name,
                    "status": order.status,
                    "status_display": order.get_status_display(),
                    "payment_method": order.payment_method,
                    "payment_method_display": (
                        order.get_payment_method_display()
                    ),
                    "payment_status": order.payment_status,
                    "payment_status_display": (
                        order.get_payment_status_display()
                    ),
                    "subtotal": str(order.subtotal),
                    "discount_amount": str(order.discount_amount),
                    "delivery_charge": str(order.delivery_charge),
                    "total_amount": str(order.total_amount),
                    "delivery_address": {
                        "address": order.address,
                        "city": order.city,
                        "state": order.state,
                        "pincode": order.pincode,
                        "country": order.country,
                    },
                    "items": items,
                    "created_at": order.created_at.isoformat(),
                    "updated_at": order.updated_at.isoformat(),
                    "timeline": timeline,
                }
            },
            status=status.HTTP_200_OK
        )


# ==========================================
# CUSTOMER MY ORDERS API
# ==========================================

class MyOrdersAPIView(APIView):

    permission_classes = [IsAuthenticated]

    @extend_schema(
        responses={200: dict},
        description=(
            "Retrieve all orders belonging to the authenticated "
            "ASARA customer."
        )
    )
    def get(self, request):

        orders = (
            Order.objects
            .filter(user=request.user)
            .prefetch_related(
                "items__product__images",
                "items__variant__images",
                "items__color__images",
                "tracking_updates"
            )
            .order_by("-created_at")
        )

        orders_data = []

        for order in orders:

            items = []

            for item in order.items.all():

                items.append(
                    serialize_order_item(item, request)
                )

            tracking_updates = []

            for update in order.tracking_updates.all():

                tracking_updates.append({
                    "status": update.status,
                    "title": update.title,
                    "description": update.description,
                    "location": update.location,
                    "date": update.created_at.isoformat(),
                })

            orders_data.append({
                "id": order.id,
                "order_number": order.order_number,
                "customer_name": order.customer_name,
                "status": order.status,
                "status_display": order.get_status_display(),
                "payment_method": order.payment_method,
                "payment_method_display": (
                    order.get_payment_method_display()
                ),
                "payment_status": order.payment_status,
                "payment_status_display": (
                    order.get_payment_status_display()
                ),
                "subtotal": str(order.subtotal),
                "discount_amount": str(order.discount_amount),
                "delivery_charge": str(order.delivery_charge),
                "total_amount": str(order.total_amount),
                "items": items,
                "tracking_timeline": tracking_updates,
                "created_at": order.created_at.isoformat(),
                "updated_at": order.updated_at.isoformat(),
            })

        return Response(
            {
                "message": "Your orders retrieved successfully.",
                "total_orders": len(orders_data),
                "orders": orders_data,
            },
            status=status.HTTP_200_OK
        )
