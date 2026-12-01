

import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ShoppingBag,
  Trash2,
  Minus,
  Plus,
  ArrowLeft,
  ShieldCheck,
  Tag,
} from "lucide-react";

import { useCart } from "../context/CartContext";
import "./Cart.css";

const formatPrice = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

export default function Cart() {
  const navigate = useNavigate();

  const {
    cartItems,
    cartCount,
    cartTotal,
    removeFromCart,
    updateQuantity,
    clearBuyNow,
  } = useCart();

  const isLoggedIn = Boolean(
    localStorage.getItem("asara_access_token")
  );

  // Back navigation
  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  // Delivery calculation
  const deliveryCharge =
    cartTotal >= 2000 || cartTotal === 0 ? 0 : 99;

  const grandTotal = cartTotal + deliveryCharge;

  // Normal cart checkout
  const handleCheckout = () => {
    if (cartItems.length === 0) return;

    if (typeof clearBuyNow === "function") {
      clearBuyNow();
    }

    if (!isLoggedIn) {
      navigate("/login", {
        state: {
          from: {
            pathname: "/checkout",
          },
        },
      });

      return;
    }

    navigate("/checkout");
  };

  // Empty cart
  if (cartItems.length === 0) {
    return (
      <main className="asara-cart-page">
        <section className="asara-empty-cart">

          <div className="empty-cart-icon">
            <ShoppingBag size={42} />
          </div>

          <span className="cart-eyebrow">
            ASARA SHOPPING BAG
          </span>

          <h1>Your bag is waiting.</h1>

          <p>
            Discover beautiful furniture, appliances and lifestyle
            essentials for your home.
          </p>

          <div className="cart-navigation-actions">

            <button
              type="button"
              className="cart-back-button"
              onClick={handleBack}
            >
              <ArrowLeft size={16} />
              Back
            </button>

            <Link
              to="/shop"
              className="cart-shop-button"
            >
              Continue Shopping
            </Link>

          </div>

        </section>
      </main>
    );
  }

  return (
    <main className="asara-cart-page">

      {/* BACK BUTTON */}
      <button
        type="button"
        className="cart-back-button cart-page-back"
        onClick={handleBack}
      >
        <ArrowLeft size={16} />
        Back
      </button>

      {/* Breadcrumb */}
      <div className="cart-breadcrumb">
        <Link to="/">Home</Link>
        <span>/</span>
        <span>Shopping Bag</span>
      </div>

      {/* Page Heading */}
      <section className="cart-heading">

        <div>
          <span className="cart-eyebrow">
            YOUR ASARA SELECTION
          </span>

          <h1>Shopping Bag</h1>

          <p>
            {cartCount} item(s) selected for your home
          </p>
        </div>

        <Link
          to="/shop"
          className="cart-continue-link"
        >
          <ArrowLeft size={16} />
          Continue Shopping
        </Link>

      </section>

      <div className="cart-layout">

        {/* Cart Products */}
        <section className="cart-items-section">

          <div className="cart-items-header">
            <span>PRODUCT</span>
            <span>PRICE</span>
            <span>QUANTITY</span>
            <span>SUBTOTAL</span>
          </div>

          {cartItems.map((item, index) => (
            <motion.article
              key={item.key}
              className="asara-cart-item"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.06 }}
            >

              {/* Product Information */}
              <div className="cart-product-info">

                <Link
                  to={`/product/${item.productId}`}
                  className="cart-product-image"
                >
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                    />
                  ) : (
                    <span>ASARA</span>
                  )}
                </Link>

                <div className="cart-product-details">

                  <Link
                    to={`/product/${item.productId}`}
                    className="cart-product-name"
                  >
                    {item.name}
                  </Link>

                  {item.variantName && (
                    <p className="cart-variant">
                      {item.variantName}
                    </p>
                  )}

                  {item.colorName && (
                    <div className="cart-selected-color">

                      <span
                        className="cart-color-dot"
                        style={{
                          backgroundColor:
                            item.colorCode || "#b9855b",
                        }}
                      />

                      <span>{item.colorName}</span>

                    </div>
                  )}

                  <p className="cart-sku">
                    SKU: {item.sku}
                  </p>

                  {/* Mobile Remove */}
                  <button
                    type="button"
                    className="cart-remove-mobile"
                    onClick={() => removeFromCart(item.key)}
                  >
                    <Trash2 size={14} />
                    Remove
                  </button>

                </div>
              </div>

              {/* Product Price */}
              <div className="cart-item-price">
                {formatPrice(item.price)}
              </div>

              {/* Quantity Controls */}
              <div className="cart-item-quantity">

                <button
                  type="button"
                  disabled={item.quantity <= 1}
                  onClick={() =>
                    updateQuantity(
                      item.key,
                      item.quantity - 1
                    )
                  }
                  aria-label="Decrease quantity"
                >
                  <Minus size={14} />
                </button>

                <span>{item.quantity}</span>

                <button
                  type="button"
                  onClick={() =>
                    updateQuantity(
                      item.key,
                      item.quantity + 1
                    )
                  }
                  aria-label="Increase quantity"
                >
                  <Plus size={14} />
                </button>

              </div>

              {/* Subtotal */}
              <div className="cart-item-subtotal">

                <strong>
                  {formatPrice(
                    item.price * item.quantity
                  )}
                </strong>

                <button
                  type="button"
                  className="cart-remove-desktop"
                  onClick={() => removeFromCart(item.key)}
                  aria-label={`Remove ${item.name}`}
                >
                  <Trash2 size={15} />
                </button>

              </div>

            </motion.article>
          ))}

          {/* Continue Shopping */}
          <Link
            to="/shop"
            className="cart-bottom-continue"
          >
            <ArrowLeft size={15} />
            Continue Shopping
          </Link>

        </section>

        {/* Order Summary */}
        <aside className="cart-summary">

          <span className="cart-eyebrow">
            ORDER OVERVIEW
          </span>

          <h2>Order Summary</h2>

          <div className="cart-summary-row">

            <span>
              Subtotal ({cartCount} items)
            </span>

            <strong>
              {formatPrice(cartTotal)}
            </strong>

          </div>

          <div className="cart-summary-row">

            <span>Delivery</span>

            <strong>
              {deliveryCharge === 0
                ? "FREE"
                : formatPrice(deliveryCharge)}
            </strong>

          </div>

          {/* Free Delivery Message */}
          <div className="cart-free-delivery">

            <Tag size={15} />

            {cartTotal >= 2000
              ? "Free delivery applied!"
              : `Add ${formatPrice(
                  2000 - cartTotal
                )} more for free delivery`}

          </div>

          <div className="cart-summary-divider" />

          {/* Grand Total */}
          <div className="cart-total-row">

            <span>Total Amount</span>

            <strong>
              {formatPrice(grandTotal)}
            </strong>

          </div>

          <p className="cart-tax-note">
            Final taxes and delivery details will be
            confirmed at checkout.
          </p>

          {/* Protected Checkout */}
          <button
            type="button"
            className="cart-checkout-button"
            onClick={handleCheckout}
          >
            Proceed to Checkout
          </button>

          <div className="cart-secure-note">
            <ShieldCheck size={18} />

            <span>
              Secure shopping experience
            </span>
          </div>

          <div className="cart-summary-footer">
            <span>ASARA</span>
            <p>LIVE BEAUTIFULLY.</p>
          </div>

        </aside>

      </div>
    </main>
  );
}
