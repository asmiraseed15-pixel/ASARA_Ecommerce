

import { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

import {
  ArrowLeft,
  ShieldCheck,
  Truck,
  Tag,
  CheckCircle2,
  ShoppingBag,
  LockKeyhole,
  CreditCard,
  Wallet,
  Copy,
  Smartphone,
  ArrowRight,
  Clock,
} from "lucide-react";

import { useCart } from "../context/CartContext";
import "./Checkout.css";

const API_URL = "http://127.0.0.1:8000";
const RAZORPAY_SCRIPT = "https://checkout.razorpay.com/v1/checkout.js";

const formatPrice = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const initialForm = {
  customer_name: "",
  email: "",
  phone: "",
  address: "",
  city: "",
  state: "",
  pincode: "",
  country: "India",
  coupon_code: "",
  notes: "",
};

// GET ACCESS TOKEN

const getAccessToken = () => {
  const token = localStorage.getItem("asara_access_token");

  if (!token) {
    throw new Error(
      "Your login session is missing. Please sign in again."
    );
  }

  return token;
};

// AUTH HEADERS

const getAuthHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${getAccessToken()}`,
});

// LOAD RAZORPAY SCRIPT

const loadRazorpayScript = () => {
  return new Promise((resolve) => {
    if (window.Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement("script");
    script.src = RAZORPAY_SCRIPT;
    script.async = true;
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);

    document.body.appendChild(script);
  });
};

// API ERROR FORMATTER

const getErrorMessage = (data) => {
  if (!data) {
    return "Something went wrong. Please try again.";
  }

  if (typeof data === "string") {
    return data;
  }

  if (data.detail) {
    return String(data.detail);
  }

  if (data.message) {
    return String(data.message);
  }

  return Object.entries(data)
    .map(([key, value]) => {
      const details = Array.isArray(value)
        ? value.join(", ")
        : typeof value === "object"
        ? JSON.stringify(value)
        : String(value);

      return `${key}: ${details}`;
    })
    .join("\n");
};

// SAFE JSON RESPONSE

const readResponse = async (response) => {
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(getErrorMessage(data));
  }

  return data;
};

// CHECKOUT COMPONENT

export default function Checkout() {
  const {
    cartItems,
    cartTotal,
    clearCart,
    checkoutItems,
    checkoutTotal,
    isBuyNowCheckout,
    clearBuyNow,
  } = useCart();

  const [form, setForm] = useState(initialForm);
  const [paymentMethod, setPaymentMethod] = useState("cod");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [successOrder, setSuccessOrder] = useState(null);

  // UPI STATES

  const [upiOrder, setUpiOrder] = useState(null);
  const [upiTransactionId, setUpiTransactionId] = useState("");
  const [copied, setCopied] = useState(false);

  // CHECKOUT DATA

  const activeItems = checkoutItems || cartItems;
  const activeTotal = Number(checkoutTotal ?? cartTotal);

  const activeCount = activeItems.reduce(
    (total, item) => total + Number(item.quantity || 0),
    0
  );

  // DELIVERY CHARGES

  const deliveryCharge =
    activeTotal >= 2000 || activeTotal === 0 ? 0 : 99;

  const grandTotal = activeTotal + deliveryCharge;

  // FORM CHANGE

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // CLEAR CHECKOUT SOURCE

  const clearCheckoutSource = () => {
    if (isBuyNowCheckout) {
      clearBuyNow();
    } else {
      clearCart();
    }
  };

  // ORDER SUCCESS

  const completeOrder = (orderData, method) => {
    setSuccessOrder({
      ...orderData,
      payment_method: method,
    });

    clearCheckoutSource();
  };

  // BUILD ORDER PAYLOAD

  const buildPayload = () => ({
    ...form,
    customer_name: form.customer_name.trim(),
    email: form.email.trim(),
    phone: form.phone.trim(),
    address: form.address.trim(),
    city: form.city.trim(),
    state: form.state.trim(),
    pincode: form.pincode.trim(),
    country: form.country.trim(),
    coupon_code: form.coupon_code.trim().toUpperCase(),
    notes: form.notes.trim(),
    payment_method: paymentMethod,

    items: activeItems.map((item) => ({
      product_id: Number(item.productId),
      variant_id: item.variantId ? Number(item.variantId) : null,
      color_id: item.colorId ? Number(item.colorId) : null,
      quantity: Number(item.quantity),
    })),
  });

  // COD CHECKOUT

  const handleCODCheckout = async (payload) => {
    const response = await fetch(
      `${API_URL}/api/orders/checkout/`,
      {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      }
    );

    const data = await readResponse(response);

    completeOrder(data.order || data, "cod");
  };

  // CARD PAYMENT - RAZORPAY

  const handleCardCheckout = async (payload) => {
    const scriptLoaded = await loadRazorpayScript();

    if (!scriptLoaded) {
      throw new Error(
        "Unable to load Razorpay. Please check your internet connection."
      );
    }

    const response = await fetch(
      `${API_URL}/api/payments/create-order/`,
      {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      }
    );

    const orderData = await readResponse(response);

    if (!orderData.key_id || !orderData.razorpay_order_id) {
      throw new Error("Razorpay configuration is incomplete.");
    }

    const options = {
      key: orderData.key_id,
      amount: orderData.amount,
      currency: orderData.currency || "INR",
      name: "ASARA",
      description: "Premium Shopping Experience",
      order_id: orderData.razorpay_order_id,

      prefill: {
        name: form.customer_name,
        email: form.email,
        contact: form.phone,
      },

      notes: {
        order_number: orderData.order_number,
      },

      theme: {
        color: "#806044",
      },

      modal: {
        ondismiss: () => {
          setLoading(false);
          setError(
            "Payment window closed. Your order has not been confirmed."
          );
        },
      },

      handler: async (paymentResponse) => {
        try {
          setLoading(true);
          setError("");

          const verifyResponse = await fetch(
            `${API_URL}/api/payments/verify-payment/`,
            {
              method: "POST",
              headers: getAuthHeaders(),
              body: JSON.stringify({
                razorpay_order_id:
                  paymentResponse.razorpay_order_id,
                razorpay_payment_id:
                  paymentResponse.razorpay_payment_id,
                razorpay_signature:
                  paymentResponse.razorpay_signature,
              }),
            }
          );

          const verifyData = await readResponse(verifyResponse);

          completeOrder(
            {
              ...orderData,
              ...verifyData,
              total_amount: Number(orderData.amount || 0) / 100,
            },
            "card"
          );
        } catch (err) {
          setError(
            "Payment verification needs attention. " +
              (err.message ||
                "Please contact ASARA support with your payment ID.")
          );
        } finally {
          setLoading(false);
        }
      },
    };

    const razorpay = new window.Razorpay(options);

    razorpay.on("payment.failed", (response) => {
      const description =
        response.error?.description ||
        "Your payment could not be completed.";

      setError(
        `${description} Please try again or choose another payment method.`
      );

      setLoading(false);
    });

    razorpay.open();
  };

  // CREATE MANUAL UPI ORDER

  const handleUPICheckout = async (payload) => {
    const response = await fetch(
      `${API_URL}/api/payments/create-upi-order/`,
      {
        method: "POST",
        headers: getAuthHeaders(),
        body: JSON.stringify(payload),
      }
    );

    const data = await readResponse(response);

    if (!data.upi_id) {
      throw new Error(
        "ASARA UPI ID is not configured yet. Please contact ASARA support or choose another payment method."
      );
    }

    setUpiOrder({
      ...data,
      upi_id: data.upi_id,
      order_number: data.order_number,
      total_amount: Number(data.amount || 0),
    });

    setUpiTransactionId("");
    setError("");
  };

  // COPY UPI ID

  const handleCopyUPI = async () => {
    if (!upiOrder?.upi_id) return;

    try {
      await navigator.clipboard.writeText(upiOrder.upi_id);
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } catch {
      setError(
        "Unable to copy UPI ID. Please copy it manually."
      );
    }
  };

  // SUBMIT UPI TRANSACTION REFERENCE

  const handleSubmitUPI = async (event) => {
    event.preventDefault();
    setError("");

    const transactionId = upiTransactionId.trim();

    if (!transactionId) {
      setError(
        "Please enter your UPI transaction reference / UTR."
      );
      return;
    }

    if (transactionId.includes("@")) {
      setError(
        "Please enter your UPI transaction reference (UTR), not a UPI ID."
      );
      return;
    }

    if (!/^\d{12}$/.test(transactionId)) {
      setError(
        "Invalid UPI transaction reference. Please enter the 12-digit UTR shown in your payment receipt."
      );
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        `${API_URL}/api/payments/submit-upi-payment/`,
        {
          method: "POST",
          headers: getAuthHeaders(),
          body: JSON.stringify({
            order_number: upiOrder.order_number,
            email: form.email.trim(),
            upi_transaction_id: transactionId,
          }),
        }
      );

      const data = await readResponse(response);

      completeOrder(
        {
          ...upiOrder,
          ...data,
          order_number:
            data.order_number || upiOrder.order_number,
          total_amount: upiOrder.total_amount,
          payment_status: "pending",
        },
        "upi"
      );
    } catch (err) {
      setError(
        err.message ||
          "Unable to submit UPI transaction reference."
      );
    } finally {
      setLoading(false);
    }
  };

  // PLACE ORDER

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    if (!activeItems || activeItems.length === 0) {
      setError("Your shopping bag is empty.");
      return;
    }

    if (!/^[0-9+\-\s]{10,20}$/.test(form.phone.trim())) {
      setError("Please enter a valid phone number.");
      return;
    }

    if (!/^\d{6}$/.test(form.pincode.trim())) {
      setError("Please enter a valid 6-digit pincode.");
      return;
    }

    const payload = buildPayload();

    try {
      setLoading(true);

      if (paymentMethod === "cod") {
        await handleCODCheckout(payload);
      } else if (paymentMethod === "card") {
        await handleCardCheckout(payload);
      } else if (paymentMethod === "upi") {
        await handleUPICheckout(payload);
      }
    } catch (err) {
      setError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  // SUCCESS SCREEN

  if (successOrder) {
    const isCard = successOrder.payment_method === "card";
    const isUPI = successOrder.payment_method === "upi";

    const orderNumber =
      successOrder.order_number || "Confirmed";

    const trackingUrl = `/track-order/${encodeURIComponent(
      orderNumber
    )}`;

    return (
      <main className="asara-checkout-page">
        <motion.section
          className="checkout-success"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="checkout-success-icon">
            {isUPI ? (
              <Clock size={45} />
            ) : (
              <CheckCircle2 size={48} />
            )}
          </div>

          <span className="checkout-eyebrow">
            ASARA ORDER CONFIRMATION
          </span>

          <h1>
            {isUPI
              ? "Payment submitted!"
              : isCard
              ? "Payment successful!"
              : "Your order is confirmed!"}
          </h1>

          <p>
            {isUPI
              ? "Your UPI transaction reference has been submitted. ASARA will verify the payment before confirming your order."
              : isCard
              ? "Your card payment has been verified successfully. Thank you for shopping with ASARA."
              : "Thank you for shopping with ASARA. Your order has been successfully placed."}
          </p>

          <div className="checkout-success-details">
            <span>ORDER NUMBER</span>

            <strong>{orderNumber}</strong>

            <div>
              <span>Order Total</span>
              <strong>
                {formatPrice(
                  successOrder.total_amount ?? grandTotal
                )}
              </strong>
            </div>

            <div>
              <span>Payment Method</span>
              <strong>
                {isUPI
                  ? "Manual UPI"
                  : isCard
                  ? "Razorpay Card Payment"
                  : "Cash on Delivery"}
              </strong>
            </div>

            <div>
              <span>Payment Status</span>
              <strong>
                {isUPI
                  ? "Pending Verification"
                  : isCard
                  ? "Paid"
                  : "Pending"}
              </strong>
            </div>
          </div>

          {isUPI && (
            <div className="checkout-upi-status">
              <Clock size={16} />
              {" "}Your order will be confirmed after ASARA verifies your payment against its bank statement.
            </div>
          )}

          {/* VIEW TRACKING STATUS */}

          <Link
            to={trackingUrl}
            className="checkout-primary-button"
          >
            <Truck size={18} />
            View Tracking Status
            <ArrowRight size={17} />
          </Link>

          {/* CONTINUE SHOPPING */}

          <Link
            to="/shop"
            className="checkout-continue-button"
          >
            <ShoppingBag size={18} />
            Continue Shopping
          </Link>
        </motion.section>
      </main>
    );
  }

  // UPI PAYMENT DETAILS SCREEN

  if (upiOrder) {
    return (
      <main className="asara-checkout-page">
        <div className="checkout-breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <Link to="/cart">Shopping Bag</Link>
          <span>/</span>
          <span>UPI Payment</span>
        </div>

        <motion.section
          className="checkout-success"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="checkout-success-icon">
            <Smartphone size={43} />
          </div>

          <span className="checkout-eyebrow">
            ASARA SECURE PAYMENT
          </span>

          <h1>Complete your UPI payment</h1>

          <p>
            Pay using Google Pay, PhonePe, Paytm or any UPI app.
            After payment, enter your transaction reference below.
          </p>

          <div className="checkout-upi-panel">
            <h3>ASARA UPI ID</h3>

            <div className="checkout-upi-id">
              <strong>{upiOrder.upi_id}</strong>

              <button
                type="button"
                className="checkout-copy-button"
                onClick={handleCopyUPI}
              >
                <Copy size={14} />
                {copied ? "Copied!" : "Copy UPI ID"}
              </button>
            </div>

            <div className="checkout-success-details">
              <div>
                <span>Order Number</span>
                <strong>{upiOrder.order_number}</strong>
              </div>

              <div>
                <span>Amount to Pay</span>
                <strong>
                  {formatPrice(upiOrder.total_amount)}
                </strong>
              </div>
            </div>

            <h3>How to pay</h3>

            <ol className="checkout-upi-instructions">
              <li>Open Google Pay, PhonePe or another UPI app.</li>
              <li>Choose Pay to UPI ID.</li>
              <li>Enter the ASARA UPI ID shown above.</li>
              <li>Verify the merchant name and amount before paying.</li>
              <li>Complete the payment in your UPI app.</li>
              <li>Copy the UTR / transaction reference from your payment receipt.</li>
            </ol>

            <div className="checkout-upi-status">
              <ShieldCheck size={16} />
              {" "}Never share your UPI PIN, OTP or banking password with anyone.
            </div>

            <form onSubmit={handleSubmitUPI}>
              <label className="checkout-field">
                UTR / UPI Transaction Reference

                <input
                  type="text"
                  inputMode="numeric"
                  value={upiTransactionId}
                  onChange={(event) =>
                    setUpiTransactionId(
                      event.target.value.replace(/\D/g, "").slice(0, 12)
                    )
                  }
                  placeholder="Enter 12-digit UTR"
                  maxLength={12}
                  required
                />
              </label>

              {error && (
                <div className="checkout-error">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="checkout-primary-button"
                disabled={loading}
              >
                {loading
                  ? "Submitting..."
                  : "Submit Payment Reference"}

                {!loading && <ArrowRight size={17} />}
              </button>
            </form>

            <p>
              Submitting a UTR does not automatically confirm payment.
              ASARA will verify the transaction before marking it as paid.
            </p>
          </div>

          <button
            type="button"
            className="checkout-back-link"
            onClick={() => {
              setUpiOrder(null);
              setUpiTransactionId("");
              setError("");
            }}
          >
            <ArrowLeft size={16} />
            Back to Checkout
          </button>
        </motion.section>
      </main>
    );
  }

  // EMPTY CHECKOUT

  if (!activeItems || activeItems.length === 0) {
    return (
      <main className="asara-checkout-page">
        <section className="checkout-empty">
          <ShoppingBag size={48} />
          <h1>Your bag is empty</h1>

          <p>
            Add products to your shopping bag before checkout.
          </p>

          <Link to="/shop" className="checkout-primary-button">
            Explore Collection
          </Link>
        </section>
      </main>
    );
  }

  // CHECKOUT PAGE

  return (
    <main className="asara-checkout-page">
      <div className="checkout-breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <Link to="/cart">Shopping Bag</Link>
        <span>/</span>
        <span>Checkout</span>
      </div>

      <section className="checkout-heading">
        <div>
          <span className="checkout-eyebrow">ALMOST YOURS</span>
          <h1>Secure Checkout</h1>

          <p>
            Complete your details and let us take care of the rest.
          </p>
        </div>

        <div className="checkout-secure-label">
          <LockKeyhole size={17} />
          Secure Checkout
        </div>
      </section>

      {isBuyNowCheckout && (
        <div className="checkout-buy-now-notice">
          <ShoppingBag size={17} />

          <span>
            Direct purchase – only your selected product is included in this checkout.
          </span>
        </div>
      )}

      <form
        className="checkout-layout"
        onSubmit={handleSubmit}
      >
        <div className="checkout-form-column">
          {/* CONTACT */}

          <section className="checkout-card">
            <div className="checkout-section-heading">
              <span>01</span>

              <div>
                <h2>Contact Information</h2>
                <p>Where can we reach you?</p>
              </div>
            </div>

            <div className="checkout-form-grid">
              <label className="checkout-field full-width">
                Full Name

                <input
                  type="text"
                  name="customer_name"
                  value={form.customer_name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  required
                  maxLength={150}
                />
              </label>

              <label className="checkout-field">
                Email Address

                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  required
                />
              </label>

              <label className="checkout-field">
                Phone Number

                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="10-digit mobile number"
                  pattern="[0-9+\-\s]{10,20}"
                  required
                />
              </label>
            </div>
          </section>

          {/* DELIVERY ADDRESS */}

          <section className="checkout-card">
            <div className="checkout-section-heading">
              <span>02</span>

              <div>
                <h2>Delivery Address</h2>
                <p>Where should we deliver your order?</p>
              </div>
            </div>

            <div className="checkout-form-grid">
              <label className="checkout-field full-width">
                Street Address

                <textarea
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder="House number, street, area..."
                  rows={3}
                  required
                />
              </label>

              <label className="checkout-field">
                City

                <input
                  type="text"
                  name="city"
                  value={form.city}
                  onChange={handleChange}
                  placeholder="City"
                  required
                />
              </label>

              <label className="checkout-field">
                State

                <input
                  type="text"
                  name="state"
                  value={form.state}
                  onChange={handleChange}
                  placeholder="State"
                  required
                />
              </label>

              <label className="checkout-field">
                Pincode

                <input
                  type="text"
                  name="pincode"
                  value={form.pincode}
                  onChange={handleChange}
                  placeholder="6-digit pincode"
                  pattern="[0-9]{6}"
                  maxLength={6}
                  required
                />
              </label>

              <label className="checkout-field">
                Country

                <input
                  type="text"
                  name="country"
                  value={form.country}
                  onChange={handleChange}
                  required
                />
              </label>
            </div>
          </section>

          {/* PAYMENT METHOD */}

          <section className="checkout-card">
            <div className="checkout-section-heading">
              <span>03</span>

              <div>
                <h2>Payment Method</h2>
                <p>Choose how you would like to pay.</p>
              </div>
            </div>

            <label
              className={`checkout-payment-option ${
                paymentMethod === "cod" ? "selected" : ""
              }`}
            >
              <div className="checkout-payment-radio">
                <input
                  type="radio"
                  name="payment"
                  value="cod"
                  checked={paymentMethod === "cod"}
                  onChange={() => {
                    setPaymentMethod("cod");
                    setError("");
                  }}
                />
              </div>

              <div className="checkout-payment-icon">
                <ShoppingBag size={22} />
              </div>

              <div>
                <strong>Cash on Delivery</strong>
                <p>Pay when your order arrives.</p>
              </div>

              {paymentMethod === "cod" && (
                <span className="checkout-selected-label">
                  Selected
                </span>
              )}
            </label>

            <label
              className={`checkout-payment-option ${
                paymentMethod === "upi" ? "selected" : ""
              }`}
            >
              <div className="checkout-payment-radio">
                <input
                  type="radio"
                  name="payment"
                  value="upi"
                  checked={paymentMethod === "upi"}
                  onChange={() => {
                    setPaymentMethod("upi");
                    setError("");
                  }}
                />
              </div>

              <div className="checkout-payment-icon">
                <Wallet size={22} />
              </div>

              <div>
                <strong>UPI Payment</strong>

                <p>
                  Pay directly using GPay, PhonePe or Paytm.
                </p>

                <small>
                  Manual payment verification by ASARA.
                </small>
              </div>

              {paymentMethod === "upi" && (
                <span className="checkout-selected-label">
                  Selected
                </span>
              )}
            </label>

            <label
              className={`checkout-payment-option ${
                paymentMethod === "card" ? "selected" : ""
              }`}
            >
              <div className="checkout-payment-radio">
                <input
                  type="radio"
                  name="payment"
                  value="card"
                  checked={paymentMethod === "card"}
                  onChange={() => {
                    setPaymentMethod("card");
                    setError("");
                  }}
                />
              </div>

              <div className="checkout-payment-icon">
                <CreditCard size={22} />
              </div>

              <div>
                <strong>Debit / Credit Card</strong>

                <p>
                  Secure card payment through Razorpay.
                </p>

                <small>
                  Automatic payment verification.
                </small>
              </div>

              {paymentMethod === "card" && (
                <span className="checkout-selected-label">
                  Selected
                </span>
              )}
            </label>

            <p className="checkout-payment-note">
              {paymentMethod === "cod"
                ? "Pay securely when your order is delivered."
                : paymentMethod === "upi"
                ? "You will receive ASARA's UPI ID after placing the order. Submit your UTR after payment."
                : "You will continue to Razorpay's secure checkout to complete your card payment."}
            </p>
          </section>

          {/* ADDITIONAL DETAILS */}

          <section className="checkout-card">
            <div className="checkout-section-heading">
              <span>04</span>

              <div>
                <h2>Additional Details</h2>
                <p>Have a note for our delivery team?</p>
              </div>
            </div>

            <label className="checkout-field full-width">
              Order Notes (Optional)

              <textarea
                name="notes"
                value={form.notes}
                onChange={handleChange}
                placeholder="Any special delivery instructions..."
                rows={3}
              />
            </label>
          </section>
        </div>

        {/* ORDER SUMMARY */}

        <aside className="checkout-summary">
          <span className="checkout-eyebrow">
            YOUR SELECTION
          </span>

          <h2>Order Summary</h2>

          <div className="checkout-products">
            {activeItems.map((item) => (
              <div className="checkout-product" key={item.key}>
                <div className="checkout-product-image">
                  {item.image ? (
                    <img src={item.image} alt={item.name} />
                  ) : (
                    <ShoppingBag size={22} />
                  )}

                  <span>{item.quantity}</span>
                </div>

                <div className="checkout-product-info">
                  <strong>{item.name}</strong>

                  {item.variantName && (
                    <small>{item.variantName}</small>
                  )}

                  {item.colorName && (
                    <small>{item.colorName}</small>
                  )}

                  <small>
                    {formatPrice(item.price)} each
                  </small>
                </div>

                <strong className="checkout-product-price">
                  {formatPrice(item.price * item.quantity)}
                </strong>
              </div>
            ))}
          </div>

          {/* COUPON */}

          <div className="checkout-coupon">
            <label htmlFor="checkout-coupon">
              <Tag size={16} />
              Coupon Code
            </label>

            <input
              id="checkout-coupon"
              type="text"
              name="coupon_code"
              value={form.coupon_code}
              onChange={handleChange}
              placeholder="Enter coupon code"
            />

            <small>
              Enter your valid coupon. Discount will be verified by ASARA at checkout.
            </small>
          </div>

          {/* PRICE */}

          <div className="checkout-summary-row">
            <span>Subtotal ({activeCount} items)</span>
            <strong>{formatPrice(activeTotal)}</strong>
          </div>

          <div className="checkout-summary-row">
            <span>
              <Truck size={15} />
              Delivery
            </span>

            <strong>
              {deliveryCharge === 0
                ? "FREE"
                : formatPrice(deliveryCharge)}
            </strong>
          </div>

          <div className="checkout-free-delivery">
            <Truck size={15} />

            {activeTotal >= 2000
              ? "Free delivery applied!"
              : `Add ${formatPrice(2000 - activeTotal)} more for free delivery`}
          </div>

          <div className="checkout-summary-divider" />

          <div className="checkout-grand-total">
            <span>Total Amount</span>
            <strong>{formatPrice(grandTotal)}</strong>
          </div>

          <p className="checkout-final-note">
            Coupon discounts, if applicable, are calculated by the server when you place your order.
          </p>

          {error && (
            <div className="checkout-error">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="checkout-primary-button"
            disabled={loading}
          >
            {loading ? (
              "Please wait..."
            ) : (
              <>
                {paymentMethod === "cod"
                  ? "Place Order"
                  : paymentMethod === "upi"
                  ? "Continue to UPI Payment"
                  : "Proceed to Card Payment"}

                {paymentMethod === "cod" ? (
                  <ShieldCheck size={18} />
                ) : paymentMethod === "upi" ? (
                  <Wallet size={18} />
                ) : (
                  <CreditCard size={18} />
                )}
              </>
            )}
          </button>

          <div className="checkout-trust-note">
            <ShieldCheck size={17} />

            <span>
              Your order details are securely submitted.
            </span>
          </div>

          {paymentMethod === "card" && (
            <div className="checkout-trust-note">
              <LockKeyhole size={17} />

              <span>
                Card payments are processed through Razorpay.
              </span>
            </div>
          )}

          {paymentMethod === "upi" && (
            <div className="checkout-trust-note">
              <LockKeyhole size={17} />

              <span>
                UPI payments are verified by ASARA before confirmation.
              </span>
            </div>
          )}
        </aside>
      </form>

      {/* BACK TO CART */}

      <Link to="/cart" className="checkout-back-link">
        <ArrowLeft size={16} />
        Return to Shopping Bag
      </Link>
    </main>
  );
}
