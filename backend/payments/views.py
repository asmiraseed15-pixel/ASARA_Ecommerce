

import logging
import os
from decimal import Decimal

import razorpay

from django.db import transaction
from django.db.models import Q
from django.utils import timezone

from rest_framework import status
from rest_framework.permissions import AllowAny, IsAdminUser
from rest_framework.response import Response
from rest_framework.views import APIView

from orders.models import Order, OrderItem
from orders.serializers import CheckoutSerializer
from payments.models import Payment
from promotions.models import Offer
from catalog.models import Product, ProductVariant, ProductColor


logger = logging.getLogger(__name__)


# =====================================================
# RAZORPAY CLIENT
# =====================================================

def get_razorpay_client():
    key_id = os.getenv("RAZORPAY_KEY_ID")
    key_secret = os.getenv("RAZORPAY_KEY_SECRET")

    if not key_id or not key_secret:
        raise ValueError("Razorpay API keys are not configured.")

    return razorpay.Client(auth=(key_id, key_secret))


# =====================================================
# COMMON ORDER CALCULATION
# =====================================================

def calculate_order_totals(data):

    items = data["items"]

    subtotal = sum(
        (
            item["unit_price"] * item["quantity"]
            for item in items
        ),
        Decimal("0.00")
    )

    coupon_code = data.get("coupon_code", "").strip().upper()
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
            raise ValueError("Invalid or expired coupon code.")

        if subtotal < applied_coupon.minimum_order_amount:
            raise ValueError(
                "Minimum order amount is "
                f"₹{applied_coupon.minimum_order_amount}."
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

        discount_amount = min(discount_amount, subtotal)

    delivery_charge = (
        Decimal("0.00")
        if subtotal >= Decimal("2000.00")
        else Decimal("99.00")
    )

    total_amount = (
        subtotal - discount_amount + delivery_charge
    )

    return {
        "subtotal": subtotal,
        "discount_amount": discount_amount,
        "delivery_charge": delivery_charge,
        "total_amount": total_amount,
        "coupon_code": coupon_code if applied_coupon else "",
    }


# =====================================================
# COMMON ORDER CREATION
# =====================================================

def create_pending_order(request, data, payment_method):

    totals = calculate_order_totals(data)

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
        subtotal=totals["subtotal"],
        discount_amount=totals["discount_amount"],
        delivery_charge=totals["delivery_charge"],
        total_amount=totals["total_amount"],
        coupon_code=totals["coupon_code"],
        payment_method=payment_method,
        payment_status="pending",
        status="pending",
        notes=data.get("notes", ""),
    )

    for item in data["items"]:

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

    return order, totals


# =====================================================
# COMMON STOCK DEDUCTION
# =====================================================

def deduct_order_stock(order):

    for order_item in order.items.all():

        product = Product.objects.select_for_update().get(
            id=order_item.product_id
        )

        quantity = order_item.quantity

        if product.stock_quantity < quantity:
            raise ValueError(
                f"Insufficient product stock for {product.name}."
            )

        variant = None
        color = None

        if order_item.variant_id:

            variant = ProductVariant.objects.select_for_update().get(
                id=order_item.variant_id
            )

            if variant.stock_quantity < quantity:
                raise ValueError(
                    f"Insufficient variant stock for {product.name}."
                )

        if order_item.color_id:

            color = ProductColor.objects.select_for_update().get(
                id=order_item.color_id
            )

            if (
                not color.is_available or
                color.stock_quantity < quantity
            ):
                raise ValueError(
                    f"Insufficient colour stock for {product.name}."
                )

        product.stock_quantity -= quantity

        product.save(update_fields=[
            "stock_quantity",
            "availability",
            "updated_at",
        ])

        if variant:
            variant.stock_quantity -= quantity
            variant.save(update_fields=["stock_quantity"])

        if color:
            color.stock_quantity -= quantity

            if color.stock_quantity == 0:
                color.is_available = False

            color.save(update_fields=[
                "stock_quantity",
                "is_available",
            ])


# =====================================================
# CREATE RAZORPAY ORDER - CARD
# =====================================================

class CreateRazorpayOrderAPIView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        serializer = CheckoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        data = serializer.validated_data

        if data["payment_method"] != "card":
            return Response(
                {"error": "Card payment method is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            totals = calculate_order_totals(data)

        except ValueError as exc:
            return Response(
                {"error": str(exc)},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:

            client = get_razorpay_client()

            gateway_order = client.order.create({
                "amount": int(totals["total_amount"] * 100),
                "currency": "INR",
                "receipt": (
                    f"ASARA-{timezone.now().strftime('%Y%m%d%H%M%S')}"
                ),
            })

        except Exception:
            logger.exception("Razorpay order creation failed")

            return Response(
                {"error": "Unable to create Razorpay order."},
                status=status.HTTP_502_BAD_GATEWAY
            )

        try:

            with transaction.atomic():

                order, totals = create_pending_order(
                    request,
                    data,
                    "card"
                )

                payment = Payment.objects.create(
                    order=order,
                    gateway_order_id=gateway_order["id"],
                    payment_method="card",
                    amount=totals["total_amount"],
                    status="pending",
                    payment_gateway="razorpay",
                )

            return Response(
                {
                    "message": "Razorpay order created.",
                    "key_id": os.getenv("RAZORPAY_KEY_ID"),
                    "razorpay_order_id": gateway_order["id"],
                    "amount": int(totals["total_amount"] * 100),
                    "currency": "INR",
                    "order_id": order.id,
                    "order_number": order.order_number,
                    "payment_id": payment.id,
                },
                status=status.HTTP_201_CREATED
            )

        except Exception:
            logger.exception("Unable to save Razorpay order")

            return Response(
                {"error": "Unable to save order."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


# =====================================================
# CREATE MANUAL UPI ORDER
# =====================================================

class CreateUPIOrderAPIView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        serializer = CheckoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        data = serializer.validated_data

        if data["payment_method"] != "upi":
            return Response(
                {"error": "UPI payment method is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:

            with transaction.atomic():

                order, totals = create_pending_order(
                    request,
                    data,
                    "upi"
                )

                payment = Payment.objects.create(
                    order=order,
                    payment_method="upi",
                    amount=totals["total_amount"],
                    status="pending",
                    payment_gateway="manual_upi",
                )

            return Response(
                {
                    "message": "UPI order created. Awaiting payment details.",
                    "order_id": order.id,
                    "order_number": order.order_number,
                    "payment_id": payment.id,
                    "amount": str(totals["total_amount"]),
                    "currency": "INR",
                    "upi_id": os.getenv("ASARA_UPI_ID", ""),
                    "payment_status": "pending",
                },
                status=status.HTTP_201_CREATED
            )

        except ValueError as exc:
            return Response(
                {"error": str(exc)},
                status=status.HTTP_400_BAD_REQUEST
            )

        except Exception:
            logger.exception("UPI order creation failed")

            return Response(
                {"error": "Unable to create UPI order."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


# =====================================================
# CUSTOMER SUBMITS UPI TRANSACTION ID
# =====================================================

class SubmitUPIPaymentAPIView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        order_number = request.data.get("order_number", "").strip()
        email = request.data.get("email", "").strip().lower()
        utr = request.data.get("upi_transaction_id", "").strip()

        if not order_number or not email or not utr:
            return Response(
                {
                    "error": (
                        "Order number, email and UPI transaction ID "
                        "are required."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        if len(utr) < 6 or len(utr) > 100:
            return Response(
                {"error": "Please enter a valid UPI transaction ID."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:

            with transaction.atomic():

                order = Order.objects.select_for_update().get(
                    order_number=order_number,
                    email__iexact=email,
                    payment_method="upi",
                )

                payment = Payment.objects.select_for_update().get(
                    order=order,
                    payment_method="upi",
                    payment_gateway="manual_upi",
                )

                if payment.status != "pending":
                    return Response(
                        {"error": "This payment is no longer pending."},
                        status=status.HTTP_409_CONFLICT
                    )

                duplicate = Payment.objects.filter(
                    upi_transaction_id__iexact=utr
                ).exclude(
                    id=payment.id
                ).exists()

                if duplicate:
                    return Response(
                        {
                            "error": (
                                "This UPI transaction ID has already "
                                "been submitted."
                            )
                        },
                        status=status.HTTP_409_CONFLICT
                    )

                payment.upi_transaction_id = utr
                payment.gateway_response = {
                    "method": "manual_upi",
                    "utr_submitted_at": timezone.now().isoformat(),
                }

                payment.save(update_fields=[
                    "upi_transaction_id",
                    "gateway_response",
                    "updated_at",
                ])

            return Response(
                {
                    "message": (
                        "UPI transaction details submitted. "
                        "Payment is awaiting admin verification."
                    ),
                    "order_number": order.order_number,
                    "payment_status": "pending",
                },
                status=status.HTTP_200_OK
            )

        except Order.DoesNotExist:
            return Response(
                {"error": "Order not found. Check order number and email."},
                status=status.HTTP_404_NOT_FOUND
            )

        except Payment.DoesNotExist:
            return Response(
                {"error": "UPI payment record not found."},
                status=status.HTTP_404_NOT_FOUND
            )


# =====================================================
# ADMIN VERIFIES MANUAL UPI PAYMENT
# =====================================================

class VerifyManualUPIPaymentAPIView(APIView):

    permission_classes = [IsAdminUser]

    def post(self, request):

        payment_id = request.data.get("payment_id")
        decision = request.data.get("decision", "").strip().lower()

        if not payment_id or decision not in ["approve", "reject"]:
            return Response(
                {
                    "error": (
                        "Payment ID and decision (approve/reject) "
                        "are required."
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        try:

            with transaction.atomic():

                payment = Payment.objects.select_for_update().get(
                    id=payment_id,
                    payment_method="upi",
                    payment_gateway="manual_upi",
                )

                order = Order.objects.select_for_update().get(
                    id=payment.order_id
                )

                if payment.status == "success":
                    return Response(
                        {"error": "This UPI payment is already approved."},
                        status=status.HTTP_409_CONFLICT
                    )

                if payment.status != "pending":
                    return Response(
                        {"error": "This payment is not pending."},
                        status=status.HTTP_409_CONFLICT
                    )

                if not payment.upi_transaction_id:
                    return Response(
                        {
                            "error": (
                                "Customer has not submitted a UPI "
                                "transaction ID."
                            )
                        },
                        status=status.HTTP_400_BAD_REQUEST
                    )

                payment.verified_by = request.user
                payment.verified_at = timezone.now()

                if decision == "approve":

                    # Admin must verify the actual bank statement first.
                    deduct_order_stock(order)

                    payment.status = "success"
                    payment.transaction_id = payment.upi_transaction_id

                    order.payment_status = "paid"
                    order.status = "confirmed"

                    message = "UPI payment verified and approved."

                else:

                    payment.status = "failed"

                    order.payment_status = "failed"
                    order.status = "cancelled"

                    message = "UPI payment rejected."

                payment.save(update_fields=[
                    "status",
                    "transaction_id",
                    "verified_by",
                    "verified_at",
                    "updated_at",
                ])

                order.save(update_fields=[
                    "payment_status",
                    "status",
                    "updated_at",
                ])

            return Response(
                {
                    "message": message,
                    "order_number": order.order_number,
                    "payment_status": order.payment_status,
                    "order_status": order.status,
                },
                status=status.HTTP_200_OK
            )

        except Payment.DoesNotExist:
            return Response(
                {"error": "UPI payment record not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        except ValueError as exc:
            return Response(
                {
                    "error": (
                        "Cannot approve payment because stock validation "
                        f"failed: {str(exc)}"
                    )
                },
                status=status.HTTP_400_BAD_REQUEST
            )

        except Exception:
            logger.exception("Manual UPI verification failed")

            return Response(
                {"error": "Unable to verify UPI payment."},
                status=status.HTTP_500_INTERNAL_SERVER_ERROR
            )


# =====================================================
# VERIFY RAZORPAY CARD PAYMENT
# =====================================================

class VerifyRazorpayPaymentAPIView(APIView):

    permission_classes = [AllowAny]

    def post(self, request):

        razorpay_order_id = request.data.get("razorpay_order_id")
        razorpay_payment_id = request.data.get("razorpay_payment_id")
        razorpay_signature = request.data.get("razorpay_signature")

        if not all([
            razorpay_order_id,
            razorpay_payment_id,
            razorpay_signature
        ]):
            return Response(
                {"error": "Payment verification details are missing."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:

            client = get_razorpay_client()

            client.utility.verify_payment_signature({
                "razorpay_order_id": razorpay_order_id,
                "razorpay_payment_id": razorpay_payment_id,
                "razorpay_signature": razorpay_signature,
            })

            gateway_payment = client.payment.fetch(
                razorpay_payment_id
            )

            if gateway_payment.get("order_id") != razorpay_order_id:
                raise ValueError("Payment order ID mismatch.")

            payment = Payment.objects.get(
                gateway_order_id=razorpay_order_id,
                payment_gateway="razorpay",
            )

            if int(gateway_payment.get("amount", 0)) != int(
                payment.amount * 100
            ):
                raise ValueError("Payment amount mismatch.")

            if gateway_payment.get("status") != "captured":
                return Response(
                    {"error": "Payment has not been captured yet."},
                    status=status.HTTP_400_BAD_REQUEST
                )

            with transaction.atomic():

                payment = Payment.objects.select_for_update().get(
                    id=payment.id
                )

                order = Order.objects.select_for_update().get(
                    id=payment.order_id
                )

                if payment.status == "success":
                    return Response(
                        {
                            "message": "Payment already verified.",
                            "order_number": order.order_number,
                            "payment_status": order.payment_status,
                        }
                    )

                if payment.status != "pending":
                    return Response(
                        {"error": "This payment is not pending."},
                        status=status.HTTP_409_CONFLICT
                    )

                # Deduct stock only after successful Razorpay capture.
                deduct_order_stock(order)

                payment.transaction_id = razorpay_payment_id
                payment.status = "success"

                payment.gateway_response = {
                    "payment_id": razorpay_payment_id,
                    "order_id": razorpay_order_id,
                    "status": gateway_payment.get("status"),
                }

                payment.save()

                order.payment_status = "paid"
                order.status = "confirmed"

                order.save(update_fields=[
                    "payment_status",
                    "status",
                    "updated_at",
                ])

            return Response(
                {
                    "message": "Payment verified successfully.",
                    "order_number": order.order_number,
                    "payment_status": order.payment_status,
                    "order_status": order.status,
                }
            )

        except Payment.DoesNotExist:
            return Response(
                {"error": "Payment record not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        except ValueError as exc:
            return Response(
                {"error": str(exc)},
                status=status.HTTP_400_BAD_REQUEST
            )

        except Exception:
            logger.exception("Razorpay payment verification failed")

            return Response(
                {"error": "Payment verification failed."},
                status=status.HTTP_400_BAD_REQUEST
            )


# =====================================================
# ADMIN-ONLY RAZORPAY FULL REFUND
# =====================================================

class CreateRazorpayRefundAPIView(APIView):

    permission_classes = [IsAdminUser]

    def post(self, request):

        payment_id = request.data.get("payment_id")

        if not payment_id:
            return Response(
                {"error": "Payment ID is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        try:
            payment = Payment.objects.select_related(
                "order"
            ).get(id=payment_id)

        except Payment.DoesNotExist:
            return Response(
                {"error": "Payment record not found."},
                status=status.HTTP_404_NOT_FOUND
            )

        if payment.payment_gateway != "razorpay":
            return Response(
                {"error": "This payment is not a Razorpay payment."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if payment.status != "success":
            return Response(
                {"error": "Only successful payments can be refunded."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if not payment.transaction_id:
            return Response(
                {"error": "Razorpay transaction ID is missing."},
                status=status.HTTP_400_BAD_REQUEST
            )

        if payment.gateway_response.get("refund"):
            return Response(
                {
                    "error": "A refund request already exists.",
                    "refund": payment.gateway_response["refund"],
                },
                status=status.HTTP_409_CONFLICT
            )

        try:

            client = get_razorpay_client()

            refund = client.payment.refund(
                payment.transaction_id,
                {
                    "amount": int(payment.amount * 100)
                }
            )

            refund_data = {
                "refund_id": refund.get("id"),
                "status": refund.get("status"),
                "amount": refund.get("amount"),
                "created_at": refund.get("created_at"),
            }

            with transaction.atomic():

                payment = Payment.objects.select_for_update().get(
                    id=payment.id
                )

                if payment.gateway_response.get("refund"):
                    return Response(
                        {"error": "A refund request already exists."},
                        status=status.HTTP_409_CONFLICT
                    )

                payment.gateway_response = {
                    **payment.gateway_response,
                    "refund": refund_data,
                }

                if refund.get("status") == "processed":

                    payment.status = "refunded"

                    order = Order.objects.select_for_update().get(
                        id=payment.order_id
                    )

                    order.payment_status = "refunded"

                    order.save(update_fields=[
                        "payment_status",
                        "updated_at",
                    ])

                payment.save(update_fields=[
                    "status",
                    "gateway_response",
                    "updated_at",
                ])

            return Response(
                {
                    "message": "Razorpay refund request submitted.",
                    "refund": refund_data,
                    "payment_status": payment.status,
                },
                status=status.HTTP_200_OK
            )

        except Exception:
            logger.exception("Razorpay refund failed")

            return Response(
                {"error": "Unable to process refund."},
                status=status.HTTP_502_BAD_GATEWAY
            )
