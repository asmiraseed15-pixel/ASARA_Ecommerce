

import { useEffect, useState, useCallback } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

import {
  ShoppingBag,
  Package,
  Truck,
  CreditCard,
  CalendarDays,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Palette,
  Layers,
} from "lucide-react";

import "./MyOrders.css";

const API_URL = "http://127.0.0.1:8000";

const STATUS_DETAILS = {
  pending: { label: "Order Placed", className: "pending" },
  confirmed: { label: "Confirmed", className: "confirmed" },
  processing: { label: "Processing", className: "processing" },
  quality_check: { label: "Quality Check", className: "processing" },
  packed: { label: "Packed", className: "packed" },
  shipped: { label: "Shipped", className: "shipped" },
  out_for_delivery: { label: "Out for Delivery", className: "shipped" },
  delivered: { label: "Delivered", className: "delivered" },
  cancelled: { label: "Cancelled", className: "cancelled" },
};

const formatPrice = (value) => {
  const amount = Number(value || 0);

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
};

const formatDate = (value) => {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Date unavailable";
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getAccessToken = () => {
  return localStorage.getItem("asara_access_token");
};

const getOrderStatus = (status) => {
  const normalizedStatus = String(status || "pending").toLowerCase();

  return (
    STATUS_DETAILS[normalizedStatus] || {
      label: normalizedStatus.replaceAll("_", " "),
      className: "pending",
    }
  );
};

const getPaymentLabel = (status) => {
  const normalizedStatus = String(status || "").toLowerCase();

  const paymentLabels = {
    pending: "Payment Pending",
    paid: "Paid",
    completed: "Paid",
    success: "Paid",
    successful: "Paid",
    failed: "Payment Failed",
    refunded: "Refunded",
    partially_refunded: "Partially Refunded",
  };

  return paymentLabels[normalizedStatus] || status || "Not Available";
};

const getProductName = (item) => {
  return (
    item.product_name ||
    item.product?.name ||
    item.name ||
    "ASARA Product"
  );
};

const getProductImage = (item) => {
  const image =
    item.product_image ||
    item.image ||
    item.product?.image ||
    item.product?.main_image;

  if (!image || typeof image !== "string") return "";

  if (image.startsWith("http://") || image.startsWith("https://")) {
    return image;
  }

  return `${API_URL}${image.startsWith("/") ? "" : "/"}${image}`;
};

function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    setError("");

    const token = getAccessToken();

    if (!token) {
      setError("Your login session is missing. Please sign in again.");
      setLoading(false);
      return;
    }

    try {
      const response = await fetch(`${API_URL}/api/orders/my-orders/`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (!response.ok) {
        if (response.status === 401) {
          throw new Error(
            "Your login session has expired. Please sign in again."
          );
        }

        throw new Error(
          data.detail ||
            data.message ||
            "Unable to load your orders. Please try again."
        );
      }

      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  return (
    <main className="asara-my-orders-page">
      <div className="my-orders-container">

        {/* Breadcrumb */}
        <div className="my-orders-breadcrumb">
          <Link to="/">Home</Link>
          <span>/</span>
          <span>My Orders</span>
        </div>

        {/* Page Heading */}
        <motion.div
          className="my-orders-heading"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <span className="my-orders-eyebrow">
            YOUR ASARA JOURNEY
          </span>

          <h1>My Orders</h1>

          <p>
            Every order tells a story. Keep track of your purchases
            and follow your favourite pieces all the way home.
          </p>
        </motion.div>

        {/* Order Count */}
        {!loading && !error && orders.length > 0 && (
          <div className="my-orders-count">
            <div>
              <Package size={20} />
              <span>
                You have <strong>{orders.length}</strong>{" "}
                {orders.length === 1 ? "order" : "orders"}
              </span>
            </div>

            <button
              type="button"
              onClick={fetchOrders}
              className="my-orders-refresh"
            >
              <RefreshCw size={15} />
              Refresh
            </button>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="my-orders-loading">
            <div className="my-orders-spinner" />
            <h3>Gathering your orders...</h3>
            <p>Please wait while we load your order history.</p>
          </div>
        )}

        {/* Error */}
        {!loading && error && (
          <motion.div
            className="my-orders-error"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <AlertCircle size={35} />

            <h2>Unable to load orders</h2>

            <p>{error}</p>

            <div className="my-orders-error-actions">
              <button
                type="button"
                onClick={fetchOrders}
                className="my-orders-primary-button"
              >
                <RefreshCw size={16} />
                Try Again
              </button>

              <Link to="/shop" className="my-orders-secondary-button">
                Continue Shopping
              </Link>
            </div>
          </motion.div>
        )}

        {/* Empty Orders */}
        {!loading && !error && orders.length === 0 && (
          <motion.div
            className="my-orders-empty"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="my-orders-empty-icon">
              <ShoppingBag size={40} />
            </div>

            <span className="my-orders-eyebrow">
              YOUR COLLECTION STARTS HERE
            </span>

            <h2>No Orders Yet</h2>

            <p>
              You haven't placed any orders yet. Explore our collection
              and find something beautiful for your home.
            </p>

            <Link to="/shop" className="my-orders-primary-button">
              Explore Collection
              <ArrowRight size={17} />
            </Link>
          </motion.div>
        )}

        {/* Orders List */}
        {!loading && !error && orders.length > 0 && (
          <div className="my-orders-list">
            {orders.map((order, index) => {
              const orderNumber =
                order.order_number || order.orderNumber || order.id;

              const orderStatus = getOrderStatus(order.status);

              const paymentMethod = String(
                order.payment_method || "N/A"
              ).toUpperCase();

              const paymentStatus = getPaymentLabel(
                order.payment_status
              );

              const items = Array.isArray(order.items)
                ? order.items
                : Array.isArray(order.order_items)
                  ? order.order_items
                  : [];

              const total =
                order.total_amount ??
                order.total ??
                order.grand_total ??
                order.final_amount ??
                0;

              return (
                <motion.article
                  className="my-order-card"
                  key={order.id || orderNumber}
                  initial={{ opacity: 0, y: 22 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: 0.4,
                    delay: Math.min(index * 0.07, 0.4),
                  }}
                >
                  {/* Card Header */}
                  <div className="my-order-card-header">
                    <div className="my-order-reference">
                      <span>ORDER REFERENCE</span>
                      <h3>#{orderNumber}</h3>
                    </div>

                    <span
                      className={`my-order-status ${orderStatus.className}`}
                    >
                      <span className="my-order-status-dot" />
                      {orderStatus.label}
                    </span>
                  </div>

                  {/* Order Information */}
                  <div className="my-order-information">
                    <div>
                      <CalendarDays size={17} />
                      <span>
                        Ordered on{" "}
                        <strong>{formatDate(order.created_at)}</strong>
                      </span>
                    </div>

                    <div>
                      <CreditCard size={17} />
                      <span>
                        <strong>{paymentMethod}</strong>
                      </span>
                    </div>

                    <div>
                      <CheckCircle2 size={17} />
                      <span>{paymentStatus}</span>
                    </div>
                  </div>

                  {/* Product List */}
                  <div className="my-order-products">
                    {items.length > 0 ? (
                      items.slice(0, 3).map((item, itemIndex) => {
                        const image = getProductImage(item);

                        return (
                          <div
                            className="my-order-product"
                            key={item.id || itemIndex}
                          >
                            <div className="my-order-product-image">
                              {image ? (
                                <img
                                  src={image}
                                  alt={
                                    item.product_image_alt ||
                                    getProductName(item)
                                  }
                                  onError={(event) => {
                                    event.currentTarget.style.display = "none";
                                  }}
                                />
                              ) : (
                                <Package size={23} />
                              )}
                            </div>

                            <div className="my-order-product-details">
                              <strong>{getProductName(item)}</strong>

                              <span>
                                Quantity: {item.quantity || 1}
                              </span>

                              {item.variant_name && (
                                <span className="my-order-product-option">
                                  <Layers size={13} />
                                  {item.variant_name}
                                </span>
                              )}

                              {item.color_name && (
                                <span className="my-order-product-option">
                                  <Palette size={13} />
                                  {item.color_name}
                                </span>
                              )}
                            </div>

                            <strong className="my-order-product-price">
                              {formatPrice(
                                item.subtotal ??
                                  item.total_price ??
                                  Number(item.price || item.unit_price || 0) *
                                    Number(item.quantity || 1)
                              )}
                            </strong>
                          </div>
                        );
                      })
                    ) : (
                      <div className="my-order-no-items">
                        <Package size={19} />
                        <span>Product details unavailable</span>
                      </div>
                    )}

                    {items.length > 3 && (
                      <p className="my-order-more-items">
                        + {items.length - 3} more products
                      </p>
                    )}
                  </div>

                  {/* Card Footer */}
                  <div className="my-order-card-footer">
                    <div className="my-order-total">
                      <span>Order Total</span>
                      <strong>{formatPrice(total)}</strong>
                    </div>

                    <Link
                      to={`/track-order/${encodeURIComponent(orderNumber)}`}
                      className="my-order-track-button"
                    >
                      <Truck size={17} />
                      View Tracking
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}

        {/* Bottom Navigation */}
        {!loading && (
          <div className="my-orders-bottom-navigation">
            <Link to="/shop">
              <ShoppingBag size={16} />
              Continue Shopping
            </Link>

            <Link to="/">
              Back to Home
              <ArrowRight size={15} />
            </Link>
          </div>
        )}
      </div>
    </main>
  );
}

export default MyOrders;
