

import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { motion } from "framer-motion";

import {
  ArrowLeft,
  ArrowRight,
  Package,
  PackageCheck,
  Truck,
  MapPin,
  CheckCircle2,
  Clock,
  CreditCard,
  ShoppingBag,
  CalendarDays,
  RefreshCw,
  AlertCircle,
  Home,
  Layers,
  Palette,
  Box,
  ClipboardCheck,
  Warehouse,
  Navigation,
  ShieldCheck,
} from "lucide-react";

import "./OrderTracking.css";

const API_URL = "http://127.0.0.1:8000";

const DELIVERY_STAGES = [
  {
    status: "pending",
    title: "Order Placed",
    description: "Your order has been successfully placed.",
    icon: ShoppingBag,
  },
  {
    status: "confirmed",
    title: "Order Confirmed",
    description: "Your order has been confirmed by ASARA.",
    icon: CheckCircle2,
  },
  {
    status: "processing",
    title: "Processing",
    description: "Your furniture is being prepared.",
    icon: Package,
  },
  {
    status: "quality_check",
    title: "Quality Check",
    description: "Your product is undergoing a quality inspection.",
    icon: ShieldCheck,
  },
  {
    status: "packed",
    title: "Packed",
    description: "Your product has been carefully packed.",
    icon: Box,
  },
  {
    status: "shipped",
    title: "Shipped",
    description: "Your order has left our warehouse.",
    icon: Truck,
  },
  {
    status: "out_for_delivery",
    title: "Out for Delivery",
    description: "Your order is on its way to your address.",
    icon: Navigation,
  },
  {
    status: "delivered",
    title: "Delivered",
    description: "Your order has been delivered successfully.",
    icon: PackageCheck,
  },
];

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

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatDateTime = (value) => {
  if (!value) return "Date unavailable";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getImageUrl = (image) => {
  if (!image) return "";

  if (
    image.startsWith("http://") ||
    image.startsWith("https://") ||
    image.startsWith("data:")
  ) {
    return image;
  }

  return `${API_URL}${image.startsWith("/") ? "" : "/"}${image}`;
};

const getStatusClass = (status) => {
  return String(status || "pending")
    .toLowerCase()
    .replaceAll(" ", "_");
};

const getPaymentLabel = (method) => {
  const labels = {
    cod: "Cash on Delivery",
    upi: "UPI Payment",
    card: "Debit / Credit Card",
  };

  return labels[method] || method || "Not available";
};

const getPaymentStatusLabel = (status) => {
  const labels = {
    pending: "Payment Pending",
    paid: "Paid",
    completed: "Paid",
    failed: "Payment Failed",
    refunded: "Refunded",
    partially_refunded: "Partially Refunded",
  };

  return labels[status] || status || "Not available";
};

function OrderTracking() {
  const { orderNumber } = useParams();

  const [email, setEmail] = useState("");
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  const fetchOrder = useCallback(
    async (event) => {
      if (event) event.preventDefault();

      if (!email.trim()) {
        setError("Please enter the email address used when placing your order.");
        return;
      }

      setLoading(true);
      setError("");
      setSearched(true);

      try {
        const response = await fetch(`${API_URL}/api/orders/track/`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            order_number: orderNumber,
            email: email.trim(),
          }),
        });

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            data.detail ||
              data.error ||
              data.message ||
              "Unable to find this order. Please check your order number and email."
          );
        }

        const orderData = data.order || data;

        if (!orderData.order_number) {
          throw new Error("Order details could not be loaded.");
        }

        setOrder(orderData);
      } catch (err) {
        setOrder(null);
        setError(err.message || "Something went wrong. Please try again.");
      } finally {
        setLoading(false);
      }
    },
    [email, orderNumber]
  );

  useEffect(() => {
    setOrder(null);
    setError("");
    setSearched(false);
  }, [orderNumber]);

  const timeline = order?.timeline || order?.tracking_updates || [];
  const items = order?.items || order?.order_items || [];

  const currentStatus = getStatusClass(order?.status);

  const currentStageIndex = DELIVERY_STAGES.findIndex(
    (stage) => stage.status === currentStatus
  );

  const isCancelled = currentStatus === "cancelled";

  const activeStageIndex =
    currentStageIndex >= 0 ? currentStageIndex : -1;

  const currentStage =
    DELIVERY_STAGES[activeStageIndex] || DELIVERY_STAGES[0];

  const address = order?.delivery_address || {};

  const getStageDate = (stageStatus) => {
    const update = timeline.find(
      (item) => getStatusClass(item.status) === stageStatus
    );

    return update?.created_at || update?.date || null;
  };

  return (
    <div className="asara-tracking-page">
      <div className="tracking-container">

        {/* BREADCRUMB */}

        <div className="tracking-breadcrumb">
          <Link to="/">Home</Link>
          <ArrowRight size={13} />
          <Link to="/my-orders">My Orders</Link>
          <ArrowRight size={13} />
          <span>Order Tracking</span>
        </div>

        {/* PAGE HEADING */}

        <motion.div
          className="tracking-heading"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span className="tracking-eyebrow">
            ASARA ORDER CARE
          </span>

          <h1>Track Your Order</h1>

          <p>
            Every beautiful piece has a journey. Follow your order
            from confirmation to delivery.
          </p>
        </motion.div>

        {/* ORDER LOOKUP */}

        {!order && (
          <motion.form
            className="tracking-search-card"
            onSubmit={fetchOrder}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <div className="tracking-search-icon">
              <Package size={28} />
            </div>

            <h2>Find Your Order</h2>

            <p>
              Enter the email address used during checkout to view
              your delivery updates.
            </p>

            <div className="tracking-order-number">
              <span>ORDER NUMBER</span>
              <strong>{orderNumber}</strong>
            </div>

            <label htmlFor="tracking-email">
              Email Address
            </label>

            <input
              id="tracking-email"
              type="email"
              placeholder="Enter your registered email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />

            {error && (
              <div className="tracking-error-message">
                <AlertCircle size={17} />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              className="tracking-primary-button"
              disabled={loading}
            >
              {loading ? (
                <>
                  <RefreshCw size={17} className="tracking-spin" />
                  Finding Order...
                </>
              ) : (
                <>
                  Track My Order
                  <ArrowRight size={17} />
                </>
              )}
            </button>

            <Link
              to="/my-orders"
              className="tracking-back-link"
            >
              <ArrowLeft size={16} />
              Back to My Orders
            </Link>
          </motion.form>
        )}

        {/* ORDER DETAILS */}

        {order && (
          <motion.div
            className="tracking-order-content"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >

            {/* ORDER OVERVIEW */}

            <section className="tracking-overview-card">
              <div className="tracking-overview-top">
                <div>
                  <span className="tracking-small-label">
                    ORDER NUMBER
                  </span>

                  <h2>{order.order_number}</h2>

                  <p>
                    <CalendarDays size={14} />
                    Placed on {formatDate(order.created_at)}
                  </p>
                </div>

                <span
                  className={`tracking-status-badge ${getStatusClass(
                    order.status
                  )}`}
                >
                  <span className="tracking-status-dot" />
                  {order.status_display || order.status}
                </span>
              </div>

              <div className="tracking-overview-divider" />

              <div className="tracking-overview-grid">
                <div>
                  <span>PAYMENT METHOD</span>
                  <strong>
                    <CreditCard size={16} />
                    {getPaymentLabel(order.payment_method)}
                  </strong>
                </div>

                <div>
                  <span>PAYMENT STATUS</span>
                  <strong>
                    <CheckCircle2 size={16} />
                    {order.payment_status_display ||
                      getPaymentStatusLabel(order.payment_status)}
                  </strong>
                </div>

                <div>
                  <span>ORDER TOTAL</span>
                  <strong className="tracking-total">
                    {formatPrice(order.total_amount)}
                  </strong>
                </div>
              </div>
            </section>

            {/* DELIVERY STATUS */}

            <section className="tracking-progress-card">
              <div className="tracking-section-heading">
                <div>
                  <span className="tracking-eyebrow">
                    DELIVERY JOURNEY
                  </span>

                  <h2>Where is my order?</h2>
                </div>

                <PackageCheck size={28} />
              </div>

              {isCancelled ? (
                <div className="tracking-cancelled-message">
                  <AlertCircle size={25} />

                  <div>
                    <h3>Order Cancelled</h3>
                    <p>
                      This order has been cancelled. Please contact
                      ASARA support if you need assistance.
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="tracking-current-status">
                    <div className="tracking-current-icon">
                      {(() => {
                        const Icon = currentStage.icon;
                        return <Icon size={25} />;
                      })()}
                    </div>

                    <div>
                      <span>CURRENT STATUS</span>
                      <h3>
                        {order.status_display ||
                          currentStage.title}
                      </h3>
                      <p>
                        {currentStage.description}
                      </p>
                    </div>
                  </div>

                  <div className="tracking-timeline">
                    {DELIVERY_STAGES.map((stage, index) => {
                      const Icon = stage.icon;

                      const completed =
                        activeStageIndex >= 0 &&
                        index <= activeStageIndex;

                      const isCurrent =
                        index === activeStageIndex;

                      const stageDate = getStageDate(stage.status);

                      return (
                        <div
                          key={stage.status}
                          className={`tracking-stage ${
                            completed ? "completed" : ""
                          } ${isCurrent ? "current" : ""}`}
                        >
                          <div className="tracking-stage-indicator">
                            <div className="tracking-stage-icon">
                              {completed ? (
                                <CheckCircle2 size={19} />
                              ) : (
                                <Icon size={19} />
                              )}
                            </div>

                            {index !== DELIVERY_STAGES.length - 1 && (
                              <div className="tracking-stage-line" />
                            )}
                          </div>

                          <div className="tracking-stage-content">
                            <div className="tracking-stage-title-row">
                              <h3>{stage.title}</h3>

                              {isCurrent && (
                                <span className="tracking-live-label">
                                  CURRENT
                                </span>
                              )}

                              {completed && !isCurrent && (
                                <span className="tracking-done-label">
                                  COMPLETED
                                </span>
                              )}
                            </div>

                            <p>{stage.description}</p>

                            {stageDate && completed && (
                              <span className="tracking-stage-date">
                                <Clock size={13} />
                                {formatDateTime(stageDate)}
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </section>

            {/* PRODUCT DETAILS */}

            <section className="tracking-details-card">
              <div className="tracking-section-heading">
                <div>
                  <span className="tracking-eyebrow">
                    YOUR PURCHASE
                  </span>

                  <h2>Order Items</h2>
                </div>

                <ShoppingBag size={26} />
              </div>

              {items.length > 0 ? (
                <div className="tracking-products-list">
                  {items.map((item, index) => {
                    const image = getImageUrl(
                      item.product_image ||
                        item.image ||
                        item.product?.image ||
                        item.product?.main_image
                    );

                    return (
                      <div
                        className="tracking-product"
                        key={item.id || index}
                      >
                        <div className="tracking-product-image">
                          {image ? (
                            <img
                              src={image}
                              alt={
                                item.product_image_alt ||
                                item.product_name ||
                                "ASARA product"
                              }
                              onError={(e) => {
                                e.currentTarget.style.display = "none";
                              }}
                            />
                          ) : (
                            <Package size={27} />
                          )}
                        </div>

                        <div className="tracking-product-info">
                          <h3>{item.product_name || "Product"}</h3>

                          {item.sku && (
                            <span>SKU: {item.sku}</span>
                          )}

                          <div className="tracking-product-options">
                            {item.variant_name && (
                              <span>
                                <Layers size={13} />
                                {item.variant_name}
                              </span>
                            )}

                            {item.color_name && (
                              <span>
                                <Palette size={13} />
                                {item.color_name}
                              </span>
                            )}
                          </div>

                          <span>
                            Quantity: {item.quantity || 1}
                          </span>
                        </div>

                        <div className="tracking-product-price">
                          {formatPrice(
                            item.subtotal ??
                              Number(item.unit_price || 0) *
                                Number(item.quantity || 1)
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="tracking-no-products">
                  Product information is currently unavailable.
                </p>
              )}
            </section>

            {/* DELIVERY ADDRESS */}

            <section className="tracking-details-card">
              <div className="tracking-section-heading">
                <div>
                  <span className="tracking-eyebrow">
                    DELIVERY INFORMATION
                  </span>

                  <h2>Shipping Address</h2>
                </div>

                <MapPin size={26} />
              </div>

              <div className="tracking-address">
                <div className="tracking-address-icon">
                  <Home size={22} />
                </div>

                <div>
                  <h3>
                    {order.customer_name ||
                      address.full_name ||
                      "Customer"}
                  </h3>

                  {address.address_line_1 && (
                    <p>{address.address_line_1}</p>
                  )}

                  {address.address_line_2 && (
                    <p>{address.address_line_2}</p>
                  )}

                  {(address.city ||
                    address.state ||
                    address.pincode) && (
                    <p>
                      {[
                        address.city,
                        address.state,
                        address.pincode,
                      ]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                  )}

                  {address.phone && (
                    <p>Phone: {address.phone}</p>
                  )}

                  {!address.address_line_1 &&
                    !address.city &&
                    !address.full_name && (
                      <p>
                        Delivery address information is not available
                        in this tracking response.
                      </p>
                    )}
                </div>
              </div>
            </section>

            {/* PRICE SUMMARY */}

            <section className="tracking-details-card">
              <div className="tracking-section-heading">
                <div>
                  <span className="tracking-eyebrow">
                    PAYMENT SUMMARY
                  </span>

                  <h2>Order Total</h2>
                </div>

                <ClipboardCheck size={26} />
              </div>

              <div className="tracking-price-summary">
                <div>
                  <span>Subtotal</span>
                  <strong>
                    {formatPrice(order.subtotal)}
                  </strong>
                </div>

                <div>
                  <span>Discount</span>
                  <strong className="tracking-discount">
                    - {formatPrice(order.discount_amount)}
                  </strong>
                </div>

                <div>
                  <span>Delivery Charge</span>
                  <strong>
                    {Number(order.delivery_charge || 0) === 0
                      ? "FREE"
                      : formatPrice(order.delivery_charge)}
                  </strong>
                </div>

                <div className="tracking-grand-total">
                  <span>Total Amount</span>
                  <strong>
                    {formatPrice(order.total_amount)}
                  </strong>
                </div>
              </div>
            </section>

            {/* TRACKING ACTIVITY */}

            <section className="tracking-details-card">
              <div className="tracking-section-heading">
                <div>
                  <span className="tracking-eyebrow">
                    ORDER UPDATES
                  </span>

                  <h2>Tracking Activity</h2>
                </div>

                <Clock size={26} />
              </div>

              {timeline.length > 0 ? (
                <div className="tracking-activity-list">
                  {[...timeline].reverse().map((activity, index) => (
                    <div
                      className="tracking-activity-item"
                      key={activity.id || `${activity.status}-${index}`}
                    >
                      <div className="tracking-activity-icon">
                        <CheckCircle2 size={17} />
                      </div>

                      <div className="tracking-activity-info">
                        <h3>
                          {activity.title ||
                            activity.status_display ||
                            activity.status}
                        </h3>

                        {activity.description && (
                          <p>{activity.description}</p>
                        )}

                        {activity.location && (
                          <span>
                            <MapPin size={12} />
                            {activity.location}
                          </span>
                        )}

                        <small>
                          {formatDateTime(
                            activity.created_at || activity.date
                          )}
                        </small>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="tracking-no-products">
                  No additional tracking updates are available yet.
                </p>
              )}
            </section>

            {/* ACTION BUTTONS */}

            <div className="tracking-bottom-actions">
              <Link
                to="/my-orders"
                className="tracking-secondary-button"
              >
                <ArrowLeft size={17} />
                Back to My Orders
              </Link>

              <Link
                to="/shop"
                className="tracking-primary-button"
              >
                Continue Shopping
                <ArrowRight size={17} />
              </Link>
            </div>

          </motion.div>
        )}

      </div>
    </div>
  );
}

export default OrderTracking;
