

import { Link, useNavigate } from "react-router-dom";
import {
  Heart,
  ShoppingBag,
  Trash2,
  ArrowRight,
  ArrowLeft,
} from "lucide-react";

import { useWishlist } from "../context/WishlistContext";
import { useCart } from "../context/CartContext";
import "./Wishlist.css";

const BACKEND_URL = "http://127.0.0.1:8000";

function imageUrl(path) {
  if (!path) return "";
  if (path.startsWith("http")) return path;

  return `${BACKEND_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

function formatPrice(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

export default function Wishlist() {
  const navigate = useNavigate();

  const {
    wishlistItems,
    removeFromWishlist,
    clearWishlist,
  } = useWishlist();

  const { addToCart } = useCart();

  // Back navigation
  const handleBack = () => {
    if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  // Add product to cart
  const handleAddToCart = (product) => {
    addToCart(product);
    removeFromWishlist(product.id);
  };

  return (
    <main className="asara-wishlist">

      {/* PAGE HEADING */}
      <section className="wishlist-heading">
        <span className="wishlist-eyebrow">
          YOUR PERSONAL COLLECTION
        </span>

        <h1>
          Your <span>Wishlist.</span>
        </h1>

        <p>
          The pieces you love, all in one beautiful place.
        </p>
      </section>

      {/* BACK AND CONTINUE SHOPPING BUTTONS */}
      <div className="wishlist-navigation">

        <button
          type="button"
          className="wishlist-back-btn"
          onClick={handleBack}
        >
          <ArrowLeft size={17} />
          Back
        </button>

        <Link
          to="/shop"
          className="wishlist-continue-btn"
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: "smooth",
            })
          }
        >
          <ShoppingBag size={17} />
          Continue Shopping
        </Link>

      </div>

      {/* WISHLIST CONTENT */}
      <section className="wishlist-content">

        <div className="wishlist-topbar">
          <div>
            <h2>Saved Pieces</h2>

            <p>
              {wishlistItems.length}{" "}
              {wishlistItems.length === 1 ? "item" : "items"} saved
            </p>
          </div>

          {wishlistItems.length > 0 && (
            <button
              type="button"
              className="wishlist-clear"
              onClick={clearWishlist}
            >
              Clear Wishlist
            </button>
          )}
        </div>

        {/* EMPTY WISHLIST */}
        {wishlistItems.length === 0 ? (

          <div className="wishlist-empty">

            <div className="wishlist-empty-icon">
              <Heart size={35} />
            </div>

            <h2>Your wishlist is waiting</h2>

            <p>
              Discover beautiful pieces and save the ones you love.
            </p>

            <Link
              to="/shop"
              className="wishlist-shop-btn"
            >
              Explore Collection
              <ArrowRight size={17} />
            </Link>

          </div>

        ) : (

          /* WISHLIST PRODUCTS */
          <div className="wishlist-grid">

            {wishlistItems.map((product) => {

              const primaryImage = product.images?.find(
                (image) => image.is_primary
              );

              const selectedImage =
                primaryImage?.image ||
                product.images?.[0]?.image;

              const image = imageUrl(selectedImage);

              return (
                <article
                  className="wishlist-card"
                  key={product.id}
                >

                  {/* PRODUCT IMAGE */}
                  <Link
                    to={`/product/${product.id}`}
                    className="wishlist-product-image"
                  >
                    {image ? (
                      <img
                        src={image}
                        alt={product.name}
                      />
                    ) : (
                      <div className="wishlist-no-image">
                        ASARA
                      </div>
                    )}
                  </Link>

                  {/* PRODUCT DETAILS */}
                  <div className="wishlist-product-info">

                    <span className="wishlist-brand">
                      {product.brand || "ASARA COLLECTION"}
                    </span>

                    <Link to={`/product/${product.id}`}>
                      <h3>{product.name}</h3>
                    </Link>

                    <strong className="wishlist-price">
                      {formatPrice(product.price)}
                    </strong>

                    {/* PRODUCT ACTIONS */}
                    <div className="wishlist-actions">

                      <button
                        type="button"
                        className="wishlist-add-cart"
                        onClick={() =>
                          handleAddToCart(product)
                        }
                      >
                        <ShoppingBag size={16} />
                        Add to Cart
                      </button>

                      <button
                        type="button"
                        className="wishlist-remove"
                        onClick={() =>
                          removeFromWishlist(product.id)
                        }
                        aria-label="Remove from wishlist"
                        title="Remove from wishlist"
                      >
                        <Trash2 size={17} />
                      </button>

                    </div>
                  </div>
                </article>
              );
            })}

          </div>
        )}

      </section>
    </main>
  );
}
