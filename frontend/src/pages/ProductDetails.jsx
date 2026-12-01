


import { useEffect, useMemo, useState } from "react";
import {
  Link,
  useParams,
  useNavigate,
} from "react-router-dom";

import { motion } from "framer-motion";

import {
  ShoppingBag,
  Minus,
  Plus,
  ArrowLeft,
  ShieldCheck,
  Truck,
  RotateCcw,
  Check,
  Palette,
  Heart,
  Share2,
  MapPin,
  PackageCheck,
  Star,
  Tag,
  CalendarDays,
  Sparkles,
  Copy,
} from "lucide-react";

import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";

import "./ProductDetails.css";

const API_URL = "http://127.0.0.1:8000/api/catalog/products/";
const OFFERS_API_URL = "http://127.0.0.1:8000/api/promotions/offers/";
const BACKEND_URL = "http://127.0.0.1:8000";

function getImageUrl(path) {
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

function getProductImage(product) {
  const images = product?.images || [];

  const primary =
    images.find((image) => image.is_primary) || images[0];

  return getImageUrl(primary?.image);
}

function addCalendarDays(days) {
  const date = new Date();

  date.setDate(date.getDate() + days);

  return date.toLocaleDateString("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

function formatOfferExpiry(date) {
  if (!date) return "No expiry date";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getOfferDiscountText(offer) {
  const value = Number(offer.discount_value || 0);

  if (value <= 0) return "";

  if (offer.discount_type === "percentage") {
    return `${value}% OFF`;
  }

  return `${formatPrice(value)} OFF`;
}

export default function ProductDetails() {
  const { id } = useParams();

  const navigate = useNavigate();

  const { addToCart } = useCart();

  const { toggleWishlist, isInWishlist } = useWishlist();

  const [product, setProduct] = useState(null);

  const [relatedProducts, setRelatedProducts] = useState([]);

  const [selectedVariant, setSelectedVariant] = useState(null);

  const [selectedColor, setSelectedColor] = useState(null);

  const [selectedImage, setSelectedImage] = useState(0);

  const [quantity, setQuantity] = useState(1);

  const [loading, setLoading] = useState(true);

  const [error, setError] = useState("");

  const [added, setAdded] = useState(false);

  // Offers states
  const [offers, setOffers] = useState([]);

  const [offersLoading, setOffersLoading] = useState(true);

  const [offersError, setOffersError] = useState("");

  const [copiedCoupon, setCopiedCoupon] = useState("");

  // Delivery and pincode states
  const [pincode, setPincode] = useState("");

  const [deliveryMessage, setDeliveryMessage] = useState("");

  const [deliveryLocation, setDeliveryLocation] = useState(null);

  const [checkingPincode, setCheckingPincode] = useState(false);

  const [shareMessage, setShareMessage] = useState("");

  // BACK NAVIGATION
  const handleBack = () => {
    if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  // Fetch product details
  useEffect(() => {
    const controller = new AbortController();

    async function fetchProduct() {
      try {
        setLoading(true);

        setError("");

        const response = await fetch(`${API_URL}${id}/`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Product could not be found.");
        }

        const data = await response.json();

        setProduct(data);

        const variants = data.variants || [];

        const firstAvailable = variants.find(
          (variant) => Number(variant.stock_quantity) > 0
        );

        const colors = (data.colors || []).filter(
          (color) =>
            color.is_available &&
            Number(color.stock_quantity) > 0
        );

        setSelectedVariant(
          firstAvailable || variants[0] || null
        );

        setSelectedColor(colors[0] || null);

        setSelectedImage(0);

        setQuantity(1);

        setAdded(false);

      } catch (err) {
        if (err.name !== "AbortError") {
          setError(
            err.message || "Unable to load product."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchProduct();

    return () => controller.abort();
  }, [id]);

  // Fetch offers
  useEffect(() => {
    const controller = new AbortController();

    async function fetchOffers() {
      try {
        setOffersLoading(true);

        setOffersError("");

        setOffers([]);

        const response = await fetch(
          `${OFFERS_API_URL}?product=${encodeURIComponent(id)}`,
          { signal: controller.signal }
        );

        if (!response.ok) {
          throw new Error("Unable to load offers.");
        }

        const data = await response.json();

        const allOffers = Array.isArray(data)
          ? data
          : data.results || [];

        const activeOffers = allOffers.filter(
          (offer) => offer.is_active && offer.is_current
        );

        setOffers(activeOffers);

      } catch (err) {
        if (err.name !== "AbortError") {
          setOffersError(
            "Offers are temporarily unavailable."
          );

          console.error("Offers loading failed:", err);
        }
      } finally {
        if (!controller.signal.aborted) {
          setOffersLoading(false);
        }
      }
    }

    if (id) {
      fetchOffers();
    }

    return () => controller.abort();
  }, [id]);

  // Copy coupon code
  const handleCopyCoupon = async (couponCode) => {
    try {
      await navigator.clipboard.writeText(couponCode);

      setCopiedCoupon(couponCode);

      window.setTimeout(() => {
        setCopiedCoupon((current) =>
          current === couponCode ? "" : current
        );
      }, 2000);

    } catch {
      setOffersError("Unable to copy coupon code.");
    }
  };

  // Fetch similar products
  useEffect(() => {
    if (!product) return;

    const controller = new AbortController();

    async function fetchRelatedProducts() {
      try {
        const response = await fetch(API_URL, {
          signal: controller.signal,
        });

        if (!response.ok) return;

        const data = await response.json();

        const allProducts = Array.isArray(data)
          ? data
          : data.results || [];

        const related = allProducts
          .filter((item) => {
            if (String(item.id) === String(product.id)) {
              return false;
            }

            if (product.category && item.category) {
              return (
                String(item.category) ===
                String(product.category)
              );
            }

            if (
              product.category_name &&
              item.category_name
            ) {
              return (
                item.category_name.toLowerCase() ===
                product.category_name.toLowerCase()
              );
            }

            return false;
          })
          .slice(0, 4);

        setRelatedProducts(related);

      } catch (err) {
        if (err.name !== "AbortError") {
          console.error(
            "Similar products could not be loaded:",
            err
          );
        }
      }
    }

    fetchRelatedProducts();

    return () => controller.abort();
  }, [product]);

  // Product images
  const images = useMemo(() => {
    if (!product) return [];

    const sortImages = (items = []) =>
      items
        .filter((item) => item.image)
        .sort(
          (a, b) =>
            Number(b.is_primary) - Number(a.is_primary)
        );

    const colorImages = sortImages(selectedColor?.images);

    const variantImages = sortImages(selectedVariant?.images);

    const productImages = sortImages(product.images);

    const activeImages =
      colorImages.length > 0
        ? colorImages
        : variantImages.length > 0
        ? variantImages
        : productImages;

    return activeImages.map((item) => ({
      url: getImageUrl(item.image),

      alt:
        item.alt_text ||
        `${product.name} ${selectedColor?.color_name || ""} ${
          selectedVariant?.value || ""
        }`,
    }));
  }, [product, selectedVariant, selectedColor]);

  // Price calculation
  const currentPrice = product
    ? Number(product.price) +
      Number(selectedVariant?.additional_price || 0)
    : 0;

  const originalPrice = product
    ? Number(product.original_price || 0)
    : 0;

  const discountPercent =
    originalPrice > currentPrice && originalPrice > 0
      ? Math.round(
          ((originalPrice - currentPrice) / originalPrice) * 100
        )
      : 0;

  // Stock calculation
  const variantStock = selectedVariant
    ? Number(selectedVariant.stock_quantity)
    : Number(product?.stock_quantity || 0);

  const colorStock = selectedColor
    ? Number(selectedColor.stock_quantity)
    : variantStock;

  const currentStock = selectedColor
    ? Math.min(variantStock, colorStock)
    : variantStock;

  const isAvailable =
    product &&
    product.availability !== "out_of_stock" &&
    currentStock > 0;

  const inWishlist = product
    ? isInWishlist(product.id)
    : false;

  const availableColors = (product?.colors || []).filter(
    (color) => color.is_available
  );

  const reviews = Array.isArray(product?.reviews)
    ? product.reviews
    : [];

  const averageRating =
    reviews.length > 0
      ? reviews.reduce(
          (total, review) =>
            total + Number(review.rating || 0),
          0
        ) / reviews.length
      : 0;

  // Variant change
  const handleVariantChange = (variant) => {
    setSelectedVariant(variant);

    setSelectedImage(0);

    setQuantity(1);

    setAdded(false);
  };

  // Colour change
  const handleColorChange = (color) => {
    setSelectedColor(color);

    setSelectedImage(0);

    setQuantity(1);

    setAdded(false);
  };

  // Add to Cart
  const handleAddToCart = () => {
    if (
      !product ||
      !isAvailable ||
      quantity > currentStock
    ) {
      return;
    }

    addToCart(
      product,
      selectedVariant,
      quantity,
      selectedColor
    );

    setAdded(true);
  };

  // Buy Now
  const handleBuyNow = () => {
    if (
      !product ||
      !isAvailable ||
      quantity > currentStock
    ) {
      return;
    }

    addToCart(
      product,
      selectedVariant,
      quantity,
      selectedColor
    );

    const accessToken = localStorage.getItem(
      "asara_access_token"
    );

    if (!accessToken) {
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

  // Wishlist
  const handleWishlist = () => {
    toggleWishlist(product);
  };

  // Share product
  const handleShare = async () => {
    const shareData = {
      title: product.name,

      text: `Take a look at ${product.name} from ASARA.`,

      url: window.location.href,
    };

    try {
      if (navigator.share) {
        await navigator.share(shareData);

        setShareMessage("Product shared successfully.");

      } else {
        await navigator.clipboard.writeText(shareData.url);

        setShareMessage("Product link copied!");
      }

    } catch (err) {
      if (err.name !== "AbortError") {
        try {
          await navigator.clipboard.writeText(
            window.location.href
          );

          setShareMessage("Product link copied!");

        } catch {
          setShareMessage(
            "Unable to share this link on this browser."
          );
        }
      }
    }

    window.setTimeout(
      () => setShareMessage(""),
      2500
    );
  };

  // PINCODE CHECK - INDIA POST API
  const handleDeliveryCheck = async (event) => {
    event.preventDefault();

    if (!/^[0-9]{6}$/.test(pincode)) {
      setDeliveryLocation(null);

      setDeliveryMessage(
        "Please enter a valid 6-digit pincode."
      );

      return;
    }

    try {
      setCheckingPincode(true);

      setDeliveryLocation(null);

      setDeliveryMessage("");

      const response = await fetch(
        `https://api.postalpincode.in/pincode/${pincode}`
      );

      if (!response.ok) {
        throw new Error(
          "Unable to connect to pincode service."
        );
      }

      const data = await response.json();

      if (
        data[0]?.Status === "Success" &&
        data[0]?.PostOffice?.length > 0
      ) {
        const offices = data[0].PostOffice;

        const office = offices[0];

        setDeliveryLocation({
          area: office.Name,
          district: office.District,
          state: office.State,
          country: office.Country,
        });

        setDeliveryMessage(
          `Estimated delivery: ${addCalendarDays(5)} – ${addCalendarDays(7)}. Final availability will be confirmed at checkout.`
        );

      } else {
        setDeliveryLocation(null);

        setDeliveryMessage(
          "Invalid pincode. Please check and enter a valid pincode."
        );
      }

    } catch (err) {
      console.error("Pincode lookup failed:", err);

      setDeliveryLocation(null);

      setDeliveryMessage(
        "Unable to check pincode right now. Please try again."
      );

    } finally {
      setCheckingPincode(false);
    }
  };

  // Loading
  if (loading) {
    return (
      <div className="product-loading">
        <div className="product-spinner" />

        <p>Preparing your ASARA experience...</p>
      </div>
    );
  }

  // Error
  if (error || !product) {
    return (
      <div className="product-error">
        <h2>Product unavailable</h2>

        <p>{error || "This product could not be found."}</p>

        <div className="product-navigation-actions">
          <button
            type="button"
            className="product-back-button"
            onClick={handleBack}
          >
            <ArrowLeft size={17} />
            Back
          </button>

          <Link
            to="/shop"
            className="product-continue-button"
          >
            <ShoppingBag size={17} />
            Continue Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <main className="product-details-page">

      {/* BREADCRUMB */}
      <div className="product-breadcrumb">
        <Link to="/">Home</Link>

        <span>/</span>

        <Link to="/shop">Shop</Link>

        <span>/</span>

        <span>{product.name}</span>
      </div>

      {/* BACK AND CONTINUE SHOPPING */}
      <div className="product-navigation-actions">
        <button
          type="button"
          className="product-back-button"
          onClick={handleBack}
        >
          <ArrowLeft size={17} />
          Back
        </button>

        <Link
          to="/shop"
          className="product-continue-button"
        >
          <ShoppingBag size={17} />
          Continue Shopping
        </Link>
      </div>

      <section className="product-details-layout">

        {/* PRODUCT IMAGE GALLERY */}
        <motion.div
          className="product-gallery"
          initial={{ opacity: 0, x: -25 }}
          animate={{ opacity: 1, x: 0 }}
        >
          <div className="product-main-image">

            {discountPercent > 0 && (
              <span className="product-offer-label">
                {discountPercent}% OFF
              </span>
            )}

            {images.length > 0 ? (
              <motion.img
                key={images[selectedImage]?.url}
                src={images[selectedImage]?.url}
                alt={
                  images[selectedImage]?.alt || product.name
                }
                initial={{ opacity: 0.5, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3 }}
              />
            ) : (
              <div className="product-image-placeholder">
                <span>ASARA</span>

                <p>Image coming soon</p>
              </div>
            )}

          </div>

          {images.length > 1 && (
            <div className="product-thumbnail-list">
              {images.map((image, index) => (
                <button
                  type="button"
                  key={`${image.url}-${index}`}
                  className={
                    selectedImage === index ? "selected" : ""
                  }
                  onClick={() => setSelectedImage(index)}
                  aria-label={`View product image ${index + 1}`}
                >
                  <img src={image.url} alt={image.alt} />
                </button>
              ))}
            </div>
          )}

          {selectedColor?.images?.length > 0 && (
            <p className="variant-image-note">
              Showing {selectedColor.color_name} images
            </p>
          )}

          {!selectedColor?.images?.length &&
            selectedVariant?.images?.length > 0 && (
              <p className="variant-image-note">
                Showing {selectedVariant.value} images
              </p>
            )}

          {/* SHARE AND WISHLIST */}
          <div className="product-gallery-actions">

            <button
              type="button"
              className="product-gallery-action"
              onClick={handleShare}
            >
              <Share2 size={18} />

              <span>Share Product</span>
            </button>

            <button
              type="button"
              className={`product-gallery-action ${
                inWishlist ? "wishlisted" : ""
              }`}
              onClick={handleWishlist}
              aria-pressed={inWishlist}
            >
              <Heart
                size={19}
                fill={
                  inWishlist ? "currentColor" : "none"
                }
              />

              <span>
                {inWishlist
                  ? "Saved to Wishlist"
                  : "Add to Wishlist"}
              </span>
            </button>

          </div>

          {shareMessage && (
            <p className="product-share-message">
              <Check size={14} />

              {shareMessage}
            </p>
          )}

        </motion.div>

        {/* PRODUCT INFORMATION */}
        <motion.div
          className="product-information"
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
        >
          <span className="product-category-label">
            {product.category_name || "ASARA COLLECTION"}
          </span>

          <h1>{product.name}</h1>

          <p className="product-short-description">
            {product.short_description}
          </p>

          {reviews.length > 0 && (
            <a
              className="product-rating-summary"
              href="#product-reviews"
            >
              <span className="product-rating-stars">
                <Star size={15} fill="currentColor" />

                {averageRating.toFixed(1)}
              </span>

              <span>
                {reviews.length} customer reviews
              </span>
            </a>
          )}

          {/* PRICE */}
          <div className="product-price-section">
            <strong>{formatPrice(currentPrice)}</strong>

            {originalPrice > currentPrice && (
              <>
                <del>{formatPrice(originalPrice)}</del>

                <span className="product-save">
                  Save{" "}
                  {formatPrice(
                    originalPrice - currentPrice
                  )}
                </span>
              </>
            )}
          </div>

          <p className="product-tax-note">
            Inclusive of applicable taxes
          </p>

          {/* COLOUR SELECTION */}
          {availableColors.length > 0 && (
            <div className="product-color-section">

              <h3>
                <Palette size={18} />

                Available Colours

                <span>
                  : {selectedColor?.color_name || "Select a colour"}
                </span>
              </h3>

              <div className="product-color-options">
                {availableColors.map((color) => {
                  const isSelected =
                    selectedColor?.id === color.id;

                  const colorHasStock =
                    Number(color.stock_quantity) > 0;

                  return (
                    <button
                      key={color.id}
                      type="button"
                      title={color.color_name}
                      aria-label={`Select ${color.color_name}`}
                      aria-pressed={isSelected}
                      disabled={!colorHasStock}
                      className={`product-color-swatch ${
                        isSelected ? "active" : ""
                      } ${
                        !colorHasStock ? "out-of-stock" : ""
                      }`}
                      onClick={() =>
                        handleColorChange(color)
                      }
                    >
                      <span
                        className="product-color-circle"
                        style={{
                          backgroundColor: color.color_code,
                        }}
                      >
                        {isSelected && <Check size={16} />}
                      </span>
                    </button>
                  );
                })}
              </div>

              {selectedColor && (
                <p className="product-selected-color">
                  Selected:{" "}
                  <strong>
                    {selectedColor.color_name}
                  </strong>
                </p>
              )}

            </div>
          )}

          {/* VARIANTS */}
          {product.variants?.length > 0 && (
            <div className="product-variant-section">

              <h3>
                {product.variants[0].name}

                <span>
                  {selectedVariant?.value
                    ? `: ${selectedVariant.value}`
                    : ""}
                </span>
              </h3>

              <div className="product-variant-options">
                {product.variants.map((variant) => {
                  const available =
                    Number(variant.stock_quantity) > 0;

                  return (
                    <button
                      type="button"
                      key={variant.id}
                      disabled={!available}
                      className={
                        selectedVariant?.id === variant.id
                          ? "active"
                          : ""
                      }
                      onClick={() =>
                        handleVariantChange(variant)
                      }
                    >
                      {variant.value}

                      {!available && (
                        <small>Out of stock</small>
                      )}
                    </button>
                  );
                })}
              </div>

            </div>
          )}

          {/* STOCK STATUS */}
          <div className="product-stock-status">
            {isAvailable ? (
              <>
                <Check size={16} />

                <span>
                  In stock – {currentStock} available
                </span>
              </>
            ) : (
              <span>Currently unavailable</span>
            )}
          </div>

          {/* QUANTITY */}
          <div className="product-quantity-section">

            <span>Quantity</span>

            <div className="product-quantity-control">

              <button
                type="button"
                disabled={quantity <= 1}
                onClick={() =>
                  setQuantity((value) =>
                    Math.max(1, value - 1)
                  )
                }
                aria-label="Decrease quantity"
              >
                <Minus size={15} />
              </button>

              <span>{quantity}</span>

              <button
                type="button"
                disabled={
                  !isAvailable ||
                  quantity >= currentStock
                }
                onClick={() =>
                  setQuantity((value) =>
                    Math.min(currentStock, value + 1)
                  )
                }
                aria-label="Increase quantity"
              >
                <Plus size={15} />
              </button>

            </div>

          </div>

          {/* ADD TO CART AND BUY NOW */}
          <div className="product-purchase-actions">

            <button
              type="button"
              className={`product-add-cart ${
                added ? "added" : ""
              }`}
              disabled={!isAvailable}
              onClick={handleAddToCart}
            >
              {added ? (
                <Check size={19} />
              ) : (
                <ShoppingBag size={19} />
              )}

              {added ? "Added to Cart" : "Add to Cart"}
            </button>

            <button
              type="button"
              className="product-buy-now"
              disabled={!isAvailable}
              onClick={handleBuyNow}
            >
              <ShoppingBag size={19} />

              Buy Now
            </button>

          </div>

          {added && (
            <Link
              to="/cart"
              className="product-cart-link"
            >
              View Your Shopping Bag
            </Link>
          )}

          {/* SERVICE BENEFITS */}
          <div className="product-service-benefits">

            <div>
              <Truck size={20} />

              <span>
                Delivery information at checkout
              </span>
            </div>

            <div>
              <ShieldCheck size={20} />

              <span>
                {product.warranty || "Quality assurance"}
              </span>
            </div>

            <div>
              <RotateCcw size={20} />

              <span>
                Check return policy before purchase
              </span>
            </div>

          </div>

          <div className="product-meta">
            <p>
              SKU: {selectedVariant?.sku || product.sku || "N/A"}
            </p>

            <p>
              Brand: {product.brand || "ASARA"}
            </p>
          </div>

        </motion.div>

      </section>

      {/* OFFERS */}
      <section className="product-extra-section product-offers-section">

        <div className="product-section-heading">

          <span>EXCLUSIVE BENEFITS</span>

          <h2>
            <Tag size={22} /> Offers for you
          </h2>

          <p>
            Discover exclusive ASARA savings and special benefits.
          </p>

        </div>

        {offersLoading ? (
          <p className="product-section-empty">
            Loading available offers...
          </p>
        ) : offersError ? (
          <p className="product-section-empty">
            {offersError}
          </p>
        ) : offers.length > 0 ? (
          <div className="product-offers-list">

            {offers.map((offer) => (
              <article
                className="product-offer-card"
                key={offer.id}
              >
                <div className="product-offer-icon">
                  <Sparkles size={23} />
                </div>

                <div className="product-offer-content">

                  <span className="product-offer-type">
                    {offer.offer_type.replaceAll("_", " ")}
                  </span>

                  <h3>{offer.title}</h3>

                  {offer.description && (
                    <p>{offer.description}</p>
                  )}

                  {getOfferDiscountText(offer) && (
                    <strong className="product-offer-discount">
                      {getOfferDiscountText(offer)}
                    </strong>
                  )}

                  {Number(offer.minimum_order_amount) > 0 && (
                    <p>
                      Minimum order:{" "}
                      {formatPrice(offer.minimum_order_amount)}
                    </p>
                  )}

                  {offer.maximum_discount &&
                    Number(offer.maximum_discount) > 0 && (
                      <p>
                        Maximum discount:{" "}
                        {formatPrice(offer.maximum_discount)}
                      </p>
                    )}

                  {offer.coupon_code && (
                    <div className="product-coupon-box">

                      <span>
                        Use code:{" "}
                        <strong>{offer.coupon_code}</strong>
                      </span>

                      <button
                        type="button"
                        onClick={() =>
                          handleCopyCoupon(offer.coupon_code)
                        }
                      >
                        {copiedCoupon === offer.coupon_code ? (
                          <>
                            <Check size={15} />
                            Copied
                          </>
                        ) : (
                          <>
                            <Copy size={15} />
                            Copy Code
                          </>
                        )}
                      </button>

                    </div>
                  )}

                  {offer.expires_at && (
                    <p className="product-offer-expiry">
                      Valid until:{" "}
                      {formatOfferExpiry(offer.expires_at)}
                    </p>
                  )}

                  {offer.terms_and_conditions && (
                    <details className="product-offer-terms">
                      <summary>
                        Terms &amp; Conditions
                      </summary>

                      <p>{offer.terms_and_conditions}</p>
                    </details>
                  )}

                </div>
              </article>
            ))}

          </div>
        ) : (
          <div className="product-offer-card">

            <div className="product-offer-icon">
              <Tag size={23} />
            </div>

            <div>
              <h3>No active offers right now</h3>

              <p>
                Please check again later for exclusive ASARA offers.
              </p>
            </div>

          </div>
        )}

      </section>

      {/* DELIVERY AND SERVICES */}
      <section className="product-extra-section product-delivery-section">

        <div className="product-section-heading">

          <span>DELIVERY INFORMATION</span>

          <h2>
            <Truck size={23} /> Delivery &amp; Services
          </h2>

        </div>

        <form
          className="product-pincode-form"
          onSubmit={handleDeliveryCheck}
        >

          <label htmlFor="product-pincode">
            <MapPin size={18} />

            Check delivery estimate
          </label>

          <div className="product-pincode-input">

            <input
              id="product-pincode"
              type="text"
              inputMode="numeric"
              maxLength={6}
              placeholder="Enter 6-digit pincode"
              value={pincode}
              onChange={(event) => {
                setPincode(
                  event.target.value
                    .replace(/\D/g, "")
                    .slice(0, 6)
                );

                setDeliveryMessage("");

                setDeliveryLocation(null);
              }}
            />

            <button
              type="submit"
              disabled={checkingPincode}
            >
              {checkingPincode ? "Checking..." : "Check"}
            </button>

          </div>

          {checkingPincode && (
            <p className="product-delivery-message">
              Checking your delivery location...
            </p>
          )}

          {deliveryLocation && (
            <div className="delivery-location">

              <div className="delivery-location-heading">
                <MapPin size={19} />

                <strong>Delivery location found</strong>
              </div>

              <p>
                <span>Area / Post Office</span>

                <strong>{deliveryLocation.area}</strong>
              </p>

              <p>
                <span>District</span>

                <strong>{deliveryLocation.district}</strong>
              </p>

              <p>
                <span>State</span>

                <strong>{deliveryLocation.state}</strong>
              </p>

              <p>
                <span>Pincode</span>

                <strong>{pincode}</strong>
              </p>

            </div>
          )}

          {deliveryMessage && (
            <p className="product-delivery-message">
              {deliveryMessage}
            </p>
          )}

        </form>

        <div className="product-delivery-services">

          <div>
            <PackageCheck size={21} />

            <span>
              <strong>Secure packaging</strong>

              <small>
                Your order is carefully packed.
              </small>
            </span>
          </div>

          <div>
            <ShieldCheck size={21} />

            <span>
              <strong>Quality assurance</strong>

              <small>
                {product.warranty ||
                  "Product quality assurance."}
              </small>
            </span>
          </div>

          <div>
            <RotateCcw size={21} />

            <span>
              <strong>Returns &amp; support</strong>

              <small>
                Refer to the applicable return policy.
              </small>
            </span>
          </div>

        </div>

        <div className="product-estimated-delivery">

          <CalendarDays size={23} />

          <div>
            <span>Estimated delivery window</span>

            <strong>
              {addCalendarDays(5)} – {addCalendarDays(7)}
            </strong>

            <small>
              Indicative estimate. Actual delivery depends on your
              delivery location and checkout availability.
            </small>
          </div>

        </div>

      </section>

      {/* SIMILAR PRODUCTS */}
      <section className="product-extra-section product-similar-section">

        <div className="product-section-heading">

          <span>MORE TO DISCOVER</span>

          <h2>Similar Products</h2>

          <p>
            Explore more pieces from our collection.
          </p>

        </div>

        {relatedProducts.length > 0 ? (
          <div className="product-similar-grid">

            {relatedProducts.map((item) => (
              <Link
                to={`/product/${item.id}`}
                className="product-similar-card"
                key={item.id}
              >
                <div className="product-similar-image">

                  {getProductImage(item) ? (
                    <img
                      src={getProductImage(item)}
                      alt={item.name}
                    />
                  ) : (
                    <span>ASARA</span>
                  )}

                </div>

                <div className="product-similar-info">

                  <span>
                    {item.category_name || "ASARA COLLECTION"}
                  </span>

                  <h3>{item.name}</h3>

                  <strong>
                    {formatPrice(item.price)}
                  </strong>

                </div>
              </Link>
            ))}

          </div>
        ) : (
          <p className="product-section-empty">
            No similar products are available in this category
            right now.
          </p>
        )}

      </section>

      {/* DESCRIPTION AND SPECIFICATIONS */}
      <section className="product-description-section">

        <span>GET TO KNOW YOUR PRODUCT</span>

        <h2>Designed for beautiful living.</h2>

        <p>
          {product.description || product.short_description}
        </p>

        {product.specifications &&
          Object.keys(product.specifications).length > 0 && (
            <div className="product-specifications">

              <h3>Product Specifications</h3>

              {Object.entries(product.specifications).map(
                ([key, value]) => (
                  <div key={key}>
                    <span>{key}</span>

                    <strong>
                      {Array.isArray(value)
                        ? value.join(", ")
                        : String(value)}
                    </strong>
                  </div>
                )
              )}

            </div>
          )}

      </section>

      {/* REVIEWS */}
      <section
        className="product-extra-section product-reviews-section"
        id="product-reviews"
      >

        <div className="product-section-heading">

          <span>CUSTOMER FEEDBACK</span>

          <h2>Customer Reviews</h2>

        </div>

        {reviews.length > 0 ? (
          <>
            <div className="product-reviews-summary">

              <strong>
                {averageRating.toFixed(1)} / 5
              </strong>

              <div className="product-review-stars">

                {Array.from({ length: 5 }, (_, index) => (
                  <Star
                    key={index}
                    size={19}
                    fill={
                      index < Math.round(averageRating)
                        ? "currentColor"
                        : "none"
                    }
                  />
                ))}

              </div>

              <span>
                Based on {reviews.length} reviews
              </span>

            </div>

            <div className="product-reviews-list">

              {reviews.map((review, index) => (
                <article
                  className="product-review-card"
                  key={review.id || index}
                >
                  <div className="product-review-card-top">

                    <strong>
                      {review.user_name ||
                        review.customer_name ||
                        review.name ||
                        "ASARA Customer"}
                    </strong>

                    <span>
                      {Number(review.rating || 0).toFixed(1)} / 5

                      <Star size={14} fill="currentColor" />
                    </span>

                  </div>

                  <p>
                    {review.comment ||
                      review.review ||
                      review.description ||
                      "Customer feedback"}
                  </p>

                  {review.created_at && (
                    <small>
                      {new Date(
                        review.created_at
                      ).toLocaleDateString("en-IN")}
                    </small>
                  )}

                </article>
              ))}

            </div>
          </>
        ) : (
          <div className="product-no-reviews">

            <div>
              <Star size={27} />
            </div>

            <h3>No reviews yet</h3>

            <p>
              Be the first to share your experience with this product.
            </p>

          </div>
        )}

      </section>

    </main>
  );
}
