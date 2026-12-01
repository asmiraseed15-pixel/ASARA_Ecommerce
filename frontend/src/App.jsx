

import { useEffect, useRef, useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowUpRight,
  Sparkles,
  Menu,
  Search,
  ShoppingBag,
  X,
  Mail,
  Phone,
  MapPin,
  Heart,
  ArrowRight,
  ChevronRight,
  ImagePlus,
  Camera,
  Upload,
  LoaderCircle,
  RefreshCw,
  Copy,
  Check,
  Tag,
  CalendarDays,
  UserRound,
} from "lucide-react";

import { useCart } from "./context/CartContext";
import { useWishlist } from "./context/WishlistContext";
import SupportChatbot from "./components/SupportChatbot";
import "./App.css";

const API_URL = "http://127.0.0.1:8000/api/catalog/categories/";
const PRODUCT_API_URL = "http://127.0.0.1:8000/api/catalog/products/";
const BACKEND_URL = "http://127.0.0.1:8000";
const OFFERS_API_URL = `${BACKEND_URL}/api/promotions/offers/`;

/* =========================================
   IMAGE URL
========================================= */

function getImageUrl(value) {
  if (!value) return "";

  if (typeof value === "object") {
    value = value.image || value.image_url || value.url || value.src || "";
  }

  if (typeof value !== "string") return "";

  if (value.startsWith("http://") || value.startsWith("https://")) {
    return value;
  }

  if (value.startsWith("/")) return `${BACKEND_URL}${value}`;

  return `${BACKEND_URL}/${value}`;
}

/* =========================================
   HERO SLIDER
   MAXIMUM 2 PRODUCTS PER CATEGORY
========================================= */

function createProductSlides(products) {
  const categoryProducts = new Map();

  products.forEach((product) => {
    const categoryName =
      product.category_name ||
      product.category?.name ||
      (typeof product.category === "string"
        ? product.category
        : "Other Collections");

    const categoryKey = String(categoryName).trim().toLowerCase();

    if (!categoryProducts.has(categoryKey)) {
      categoryProducts.set(categoryKey, []);
    }

    if (categoryProducts.get(categoryKey).length >= 2) {
      return;
    }

    const imageList = Array.isArray(product.images)
      ? product.images
      : Array.isArray(product.product_images)
        ? product.product_images
        : [];

    const firstValidImage = imageList
      .map((item) => getImageUrl(item))
      .find(Boolean);

    const fallbackImage = getImageUrl(
      product.primary_image ||
      product.image ||
      product.image_url ||
      product.thumbnail
    );

    const image = firstValidImage || fallbackImage;

    if (!image) return;

    categoryProducts.get(categoryKey).push({
      id: product.id || product.slug || product.name,
      productId: product.id,
      name: product.name || product.title || "ASARA Collection",
      slug: product.slug || "",
      description:
        product.short_description ||
        product.description ||
        "Discover beautiful living with ASARA.",
      category: categoryName,
      price:
        product.sale_price ??
        product.discount_price ??
        product.selling_price ??
        product.price ??
        null,
      image,
    });
  });

  return Array.from(categoryProducts.values()).flat();
}

/* =========================================
   PRICE FORMAT
========================================= */

function formatPrice(price) {
  if (price === null || price === undefined || price === "") {
    return "";
  }

  const numericPrice = Number(price);

  if (!Number.isFinite(numericPrice)) return String(price);

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(numericPrice);
}

/* =========================================
   OFFER DISCOUNT FORMAT
========================================= */

function getOfferDiscount(offer) {
  if (!offer) return "";

  const value = Number(offer.discount_value || 0);

  if (offer.discount_type === "percentage") {
    return `${value}% OFF`;
  }

  if (offer.discount_type === "flat") {
    return `${formatPrice(value)} OFF`;
  }

  if (offer.offer_type === "free_delivery") {
    return "FREE DELIVERY";
  }

  if (offer.offer_type === "bank_offer") {
    return "BANK OFFER";
  }

  return "SPECIAL OFFER";
}

/* =========================================
   PREMIUM ASARA LOGO SYMBOL
========================================= */

function AsaraLogoSymbol({ className = "" }) {
  return (
    <span className={className}>
      <svg
        viewBox="0 0 64 64"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <path
          d="M9 53 L29 10 Q32 4 35 10 L55 53"
          fill="none"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <path
          d="M19 39 H45"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
        />

        <path
          d="M15 53 Q32 43 49 53"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

/* =========================================
   FOOTER
========================================= */

function Footer() {
  const socialLinks = [
    { name: "Instagram", short: "IG", url: "https://www.instagram.com/" },
    { name: "Facebook", short: "FB", url: "https://www.facebook.com/" },
    { name: "YouTube", short: "YT", url: "https://www.youtube.com/" },
    { name: "Pinterest", short: "PIN", url: "https://www.pinterest.com/" },
    { name: "LinkedIn", short: "IN", url: "https://www.linkedin.com/" },
  ];

  return (
    <footer className="asara-footer" id="contact">
      <div className="footer-newsletter">
        <div>
          <span className="footer-eyebrow">THE ASARA LETTER</span>

          <h2>
            A little inspiration.
            <br />
            <em>A more beautiful everyday.</em>
          </h2>

          <p>
            Discover new collections, thoughtful ideas
            and special updates from ASARA.
          </p>
        </div>

        <Link to="/contact" className="newsletter-link">
          Stay Connected
          <ArrowUpRight size={19} />
        </Link>
      </div>

      <div className="footer-main">
        <div className="footer-brand-column">
          <Link to="/" className="footer-logo asara-premium-brand">
            <AsaraLogoSymbol className="footer-logo-mark asara-logo-symbol" />

            <span className="asara-brand-copy">
              <strong>ASARA</strong>
              <small>LIVE BEAUTIFULLY</small>
            </span>
          </Link>

          <p className="footer-brand-description">
            Bringing together furniture, appliances,
            electronics and lifestyle essentials for
            beautiful everyday living.
          </p>

          <h4 className="footer-social-heading">FOLLOW OUR JOURNEY</h4>

          <div className="footer-socials">
            {socialLinks.map((social) => (
              <a
                key={social.name}
                href={social.url}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`ASARA on ${social.name}`}
                title={social.name}
              >
                {social.short}
              </a>
            ))}
          </div>
        </div>

        <div className="footer-column">
          <h3>Explore</h3>
          <Link to="/">Home</Link>
          <Link to="/shop">All Collections</Link>
          <Link to="/shop?category=furniture">Furniture</Link>
          <Link to="/shop?category=electronics">Electronics</Link>
          <Link to="/shop?category=home-appliances">Home Appliances</Link>
          <Link to="/shop?category=kitchen-dining">Kitchen & Dining</Link>
        </div>

        <div className="footer-column">
          <h3>About ASARA</h3>
          <Link to="/about">Our Story</Link>
          <Link to="/blogs">Journal</Link>
          <Link to="/testimonials">Customer Stories</Link>
          <Link to="/contact">Contact Us</Link>
        </div>

        <div className="footer-column">
          <h3>Customer Care</h3>
          <Link to="/faq">FAQs</Link>
          <Link to="/shipping-policy">Shipping Policy</Link>
          <Link to="/return-policy">Returns & Refunds</Link>
          <Link to="/privacy-policy">Privacy Policy</Link>
          <Link to="/terms">Terms & Conditions</Link>
        </div>

        <div className="footer-column footer-contact">
          <h3>Get in Touch</h3>

          <a href="mailto:hello@asara.com">
            <Mail size={17} />
            hello@asara.com
          </a>

          <a href="tel:+910000000000">
            <Phone size={17} />
            Contact Number
          </a>

          <span>
            <MapPin size={17} />
            India
          </span>
        </div>
      </div>

      <div className="footer-bottom">
        <p>
          © {new Date().getFullYear()} ASARA. All rights reserved.
        </p>

        <p className="footer-made">
          Made with <Heart size={14} /> for beautiful living.
        </p>

        <div className="footer-bottom-links">
          <Link to="/privacy-policy">Privacy</Link>
          <Link to="/terms">Terms</Link>
        </div>
      </div>
    </footer>
  );
}

/* =========================================
   COMPACT OFFER CARD
========================================= */

function OfferCard({ offer, onCopy, copiedCode }) {
  const couponCode = offer.coupon_code?.trim();
  const discount = getOfferDiscount(offer);

  return (
    <motion.article
      className="asara-offer-card"
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -3 }}
      transition={{ duration: 0.25 }}
    >
      <div className="offer-card-content">
        <h3>{offer.title || "ASARA SPECIAL OFFER"}</h3>

        <strong className="offer-discount">{discount}</strong>
      </div>

      {couponCode ? (
        <div className="offer-coupon-row">
          <div className="offer-coupon-code">
            <strong>{couponCode}</strong>
          </div>

          <button
            type="button"
            className="offer-copy-button"
            onClick={() => onCopy(couponCode)}
          >
            {copiedCode === couponCode ? (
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
      ) : (
        <div className="offer-no-coupon">
          No coupon code required
        </div>
      )}
    </motion.article>
  );
}

/* =========================================
   MAIN APP
========================================= */

function App() {
  const navigate = useNavigate();

  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();

  /* AUTHENTICATION STATE */

  const [loggedInUser, setLoggedInUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("asara_user")) || null;
    } catch {
      return null;
    }
  });

  const handleLogout = () => {
    localStorage.removeItem("asara_access_token");
    localStorage.removeItem("asara_refresh_token");
    localStorage.removeItem("asara_user");

    setLoggedInUser(null);
    navigate("/");
  };

  const [categories, setCategories] = useState([]);
  const [slides, setSlides] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  // OFFERS
  const [currentOffers, setCurrentOffers] = useState([]);
  const [upcomingOffers, setUpcomingOffers] = useState([]);
  const [offersLoading, setOffersLoading] = useState(true);
  const [offersError, setOffersError] = useState("");
  const [copiedCode, setCopiedCode] = useState("");

  // AI SEARCH STATES
  const [searchMode, setSearchMode] = useState("text");
  const [selectedImage, setSelectedImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [visualResults, setVisualResults] = useState([]);
  const [visualLoading, setVisualLoading] = useState(false);
  const [visualError, setVisualError] = useState("");

  // CAMERA STATES
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraStream, setCameraStream] = useState(null);

  const imageInputRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const cameraStreamRef = useRef(null);

  /* =========================================
     SYNC USER AFTER LOGIN
  ========================================= */

  useEffect(() => {
    const syncUser = () => {
      try {
        setLoggedInUser(
          JSON.parse(localStorage.getItem("asara_user")) || null
        );
      } catch {
        setLoggedInUser(null);
      }
    };

    window.addEventListener("storage", syncUser);

    return () => {
      window.removeEventListener("storage", syncUser);
    };
  }, []);

  /* =========================================
     FETCH HOMEPAGE DATA
  ========================================= */

  useEffect(() => {
    const controller = new AbortController();

    async function loadHomepageData() {
      try {
        const [categoryResponse, productResponse] = await Promise.all([
          fetch(API_URL, { signal: controller.signal }),
          fetch(PRODUCT_API_URL, { signal: controller.signal }),
        ]);

        if (!categoryResponse.ok) {
          throw new Error("Unable to load categories");
        }

        if (!productResponse.ok) {
          throw new Error("Unable to load products");
        }

        const categoryData = await categoryResponse.json();
        const productData = await productResponse.json();

        const categoryList = Array.isArray(categoryData)
          ? categoryData
          : categoryData.results || [];

        const productList = Array.isArray(productData)
          ? productData
          : productData.results || [];

        setCategories(
          categoryList.filter((item) => item.is_active && item.image)
        );

        setSlides(createProductSlides(productList));
        setError("");
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("ASARA homepage error:", err);

          setError(
            "Unable to load collections. Please check your backend connection."
          );
        }
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    loadHomepageData();

    return () => controller.abort();
  }, []);

  /* =========================================
     FETCH CURRENT AND UPCOMING OFFERS
  ========================================= */

  useEffect(() => {
    const controller = new AbortController();

    async function loadOffers() {
      try {
        const [currentResponse, upcomingResponse] = await Promise.all([
          fetch(`${OFFERS_API_URL}?status=current`, {
            signal: controller.signal,
          }),
          fetch(`${OFFERS_API_URL}?status=upcoming`, {
            signal: controller.signal,
          }),
        ]);

        if (!currentResponse.ok || !upcomingResponse.ok) {
          throw new Error("Unable to load offers");
        }

        const currentData = await currentResponse.json();
        const upcomingData = await upcomingResponse.json();

        const currentList = Array.isArray(currentData)
          ? currentData
          : currentData.results || [];

        const upcomingList = Array.isArray(upcomingData)
          ? upcomingData
          : upcomingData.results || [];

        setCurrentOffers(currentList);
        setUpcomingOffers(upcomingList);
        setOffersError("");
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("ASARA offers error:", err);

          setOffersError(
            "Offers are temporarily unavailable. Please try again later."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setOffersLoading(false);
        }
      }
    }

    loadOffers();

    return () => controller.abort();
  }, []);

  /* =========================================
     COPY COUPON CODE
  ========================================= */

  const handleCopyCoupon = async (code) => {
    if (!code) return;

    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);

      setTimeout(() => {
        setCopiedCode((current) => current === code ? "" : current);
      }, 2000);
    } catch (err) {
      console.error("Coupon copy failed:", err);
      window.prompt("Copy your coupon code:", code);
    }
  };

  /* =========================================
     IMAGE PREVIEW CLEANUP
  ========================================= */

  useEffect(() => {
    return () => {
      if (imagePreview) URL.revokeObjectURL(imagePreview);
    };
  }, [imagePreview]);

  /* =========================================
     CAMERA CLEANUP ON UNMOUNT
  ========================================= */

  useEffect(() => {
    return () => {
      cameraStreamRef.current?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  /* =========================================
     ATTACH CAMERA STREAM TO VIDEO
  ========================================= */

  useEffect(() => {
    if (cameraOpen && cameraStream && videoRef.current) {
      videoRef.current.srcObject = cameraStream;
      videoRef.current.play().catch(() => {});
    }
  }, [cameraOpen, cameraStream]);

  /* =========================================
     AUTO SLIDER
  ========================================= */

  useEffect(() => {
    if (isPaused || slides.length <= 1) return;

    const timer = setInterval(() => {
      setActiveSlide((current) => (current + 1) % slides.length);
    }, 3000);

    return () => clearInterval(timer);
  }, [isPaused, slides.length]);

  /* =========================================
     KEEP ACTIVE SLIDE VALID
  ========================================= */

  useEffect(() => {
    if (activeSlide >= slides.length) {
      setActiveSlide(0);
    }
  }, [slides.length, activeSlide]);

  const nextSlide = () => {
    if (slides.length <= 1) return;

    setActiveSlide((current) => (current + 1) % slides.length);
  };

  const previousSlide = () => {
    if (slides.length <= 1) return;

    setActiveSlide((current) => (
      current - 1 + slides.length
    ) % slides.length);
  };

  const goToSlide = (index) => setActiveSlide(index);

  /* =========================================
     STOP CAMERA
  ========================================= */

  const stopCamera = () => {
    if (cameraStreamRef.current) {
      cameraStreamRef.current.getTracks().forEach((track) => track.stop());
      cameraStreamRef.current = null;
    }

    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }

    setCameraStream(null);
    setCameraOpen(false);
  };

  /* =========================================
     START CAMERA
  ========================================= */

  const startCamera = async () => {
    setVisualError("");
    setVisualResults([]);
    setSelectedImage(null);
    setImagePreview("");

    if (!navigator.mediaDevices?.getUserMedia) {
      setVisualError(
        "Camera is not supported. Please use HTTPS or localhost in a modern browser."
      );
      return;
    }

    try {
      stopCamera();

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: "environment" },
        },
        audio: false,
      });

      cameraStreamRef.current = stream;
      setCameraStream(stream);
      setCameraOpen(true);
    } catch (err) {
      console.error("ASARA camera error:", err);

      if (
        err.name === "NotAllowedError" ||
        err.name === "PermissionDeniedError"
      ) {
        setVisualError(
          "Camera permission denied. Please allow camera access in your browser settings."
        );
      } else if (
        err.name === "NotFoundError" ||
        err.name === "DevicesNotFoundError"
      ) {
        setVisualError("No camera was found on this device.");
      } else {
        setVisualError(
          "Unable to open camera. Please check camera permissions and try again."
        );
      }
    }
  };

  /* =========================================
     CAPTURE CAMERA PHOTO
  ========================================= */

  const capturePhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;

    if (!video || !canvas || !video.videoWidth || !video.videoHeight) {
      setVisualError("Camera is not ready yet. Please wait and try again.");
      return;
    }

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext("2d");

    if (!context) {
      setVisualError("Unable to capture image. Please try again.");
      return;
    }

    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) {
          setVisualError("Unable to capture image. Please try again.");
          return;
        }

        const file = new File([blob], "asara-camera-capture.jpg", {
          type: "image/jpeg",
        });

        setSelectedImage(file);
        setImagePreview(URL.createObjectURL(file));
        setVisualResults([]);
        setVisualError("");

        stopCamera();
      },
      "image/jpeg",
      0.92
    );
  };

  /* =========================================
     IMAGE SELECTION
  ========================================= */

  const handleImageSelect = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setVisualError("Please select a JPG, PNG or WEBP image.");
      event.target.value = "";
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setVisualError("Image size must be below 10 MB.");
      event.target.value = "";
      return;
    }

    stopCamera();

    setSelectedImage(file);
    setImagePreview(URL.createObjectURL(file));
    setVisualResults([]);
    setVisualError("");
  };

  /* =========================================
     AI VISUAL SEARCH API
  ========================================= */

  const handleImageSearch = async () => {
    if (!selectedImage) {
      setVisualError("Please upload or capture an image first.");
      return;
    }

    setVisualLoading(true);
    setVisualError("");
    setVisualResults([]);

    try {
      const formData = new FormData();
      formData.append("image", selectedImage);

      const response = await fetch(`${BACKEND_URL}/api/ai/image-search/`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Unable to search for matching products."
        );
      }

      setVisualResults(data.results || []);

      if (!data.results?.length) {
        setVisualError("No similar products found in ASARA.");
      }
    } catch (err) {
      console.error("ASARA AI image search:", err);

      setVisualError(
        err.message || "Something went wrong. Please try again."
      );
    } finally {
      setVisualLoading(false);
    }
  };

  /* =========================================
     CLEAR IMAGE SEARCH
  ========================================= */

  const clearImageSearch = () => {
    stopCamera();

    setSelectedImage(null);
    setImagePreview("");
    setVisualResults([]);
    setVisualError("");

    if (imageInputRef.current) {
      imageInputRef.current.value = "";
    }
  };

  /* =========================================
     CATEGORY-BASED AI RESULTS
  ========================================= */

  const getCategoryName = (category) => {
    if (!category) return "";

    if (typeof category === "object") {
      return String(
        category.name || category.title || category.slug || ""
      ).trim().toLowerCase();
    }

    return String(category).trim().toLowerCase();
  };

  const matchedCategory = getCategoryName(visualResults[0]?.category);

  const categoryVisualResults = matchedCategory
    ? visualResults.filter(
        (product) =>
          getCategoryName(product.category) === matchedCategory
      )
    : visualResults;

  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const closeMenu = () => setMenuOpen(false);

  const openPage = (path) => {
    closeMenu();
    setSearchOpen(false);
    navigate(path);
  };

  const currentSlide = slides[activeSlide];

  return (
    <div className="asara-page">

      {/* HEADER */}

      <header className="asara-header">

        <Link
          to="/"
          className="brand asara-premium-brand"
          onClick={closeMenu}
        >
          <AsaraLogoSymbol className="brand-mark asara-logo-symbol" />

          <span className="asara-brand-copy">
            <span className="brand-name">ASARA</span>
            <span className="brand-tagline">LIVE BEAUTIFULLY</span>
          </span>
        </Link>

        <nav className={`desktop-nav ${menuOpen ? "nav-open" : ""}`}>

          <Link to="/" onClick={closeMenu}>Home</Link>

          <Link to="/shop" onClick={closeMenu}>Shop</Link>

          <Link to="/offers" onClick={closeMenu}>Offers</Link>

          <Link to="/about" onClick={closeMenu}>About Us</Link>

          <Link to="/blogs" onClick={closeMenu}>Blog</Link>

          <Link to="/testimonials" onClick={closeMenu}>
            Testimonials
          </Link>

          <Link to="/contact" onClick={closeMenu}>Contact</Link>

        </nav>

        <div className="header-actions">

          {loggedInUser ? (
            <div className="asara-header-account">

              <span className="asara-account-name">
                <UserRound size={17} />
                {loggedInUser.full_name || loggedInUser.email || "Account"}
              </span>

              <button
                type="button"
                className="asara-auth-header-button"
                onClick={handleLogout}
              >
                Logout
              </button>

            </div>
          ) : (
            <div className="asara-header-account">

              <button
                type="button"
                className="asara-auth-header-button"
                onClick={() => openPage("/login")}
              >
                Login
              </button>

              <button
                type="button"
                className="asara-auth-header-button"
                onClick={() => openPage("/register")}
              >
                Register
              </button>

            </div>
          )}

          <button
            type="button"
            aria-label="Search"
            onClick={() => setSearchOpen(!searchOpen)}
          >
            <Search />
          </button>

          <button
            type="button"
            aria-label={`Wishlist ${wishlistCount} items`}
            onClick={() => openPage("/wishlist")}
            style={{ position: "relative" }}
          >
            <Heart />

            {wishlistCount > 0 && (
              <span className="header-count-badge">
                {wishlistCount > 99 ? "99+" : wishlistCount}
              </span>
            )}
          </button>

          <button
            type="button"
            aria-label={`Shopping bag ${cartCount} items`}
            onClick={() => openPage("/cart")}
            style={{ position: "relative" }}
          >
            <ShoppingBag />

            {cartCount > 0 && (
              <span className="header-count-badge">
                {cartCount > 99 ? "99+" : cartCount}
              </span>
            )}
          </button>

          <button
            type="button"
            className="menu-button"
            aria-label="Toggle menu"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>

        </div>
      </header>

      {/* AI SMART SEARCH PANEL */}

      {searchOpen && (
        <div className="search-panel ai-search-panel">

          <div className="ai-search-header">

            <div>
              <span className="eyebrow">
                <Sparkles size={15} />
                ASARA INTELLIGENT SEARCH
              </span>

              <h3>Find what you love.</h3>

              <p>
                Search products using words or upload an inspiration image.
              </p>
            </div>

            <button
              type="button"
              aria-label="Close search"
              onClick={() => {
                setSearchOpen(false);
                setSearchTerm("");
                clearImageSearch();
              }}
            >
              <X size={20} />
            </button>

          </div>

          <div className="ai-search-tabs">

            <button
              type="button"
              className={searchMode === "text" ? "active" : ""}
              onClick={() => {
                stopCamera();
                setSearchMode("text");
              }}
            >
              <Search size={17} />
              Text Search
            </button>

            <button
              type="button"
              className={searchMode === "image" ? "active" : ""}
              onClick={() => {
                stopCamera();
                setSearchMode("image");
              }}
            >
              <ImagePlus size={17} />
              Image Search
            </button>

            <button
              type="button"
              className={searchMode === "camera" ? "active" : ""}
              onClick={() => {
                setSearchMode("camera");
                startCamera();
              }}
            >
              <Camera size={17} />
              Camera
            </button>

          </div>

          {/* TEXT SEARCH */}

          {searchMode === "text" && (
            <div className="ai-text-search">

              <Search size={20} />

              <input
                type="text"
                placeholder="Search collections..."
                value={searchTerm}
                onChange={(event) => {
                  setSearchTerm(event.target.value);

                  document.getElementById("categories")
                    ?.scrollIntoView({ behavior: "smooth" });
                }}
              />

              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm("")}
                  aria-label="Clear search"
                >
                  <X size={17} />
                </button>
              )}

            </div>
          )}

          {/* IMAGE SEARCH */}

          {searchMode === "image" && (
            <div className="ai-image-search">

              <input
                ref={imageInputRef}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                hidden
                onChange={handleImageSelect}
              />

              {!imagePreview ? (
                <div
                  className="ai-upload-area"
                  onClick={() => imageInputRef.current?.click()}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      imageInputRef.current?.click();
                    }
                  }}
                >
                  <div className="ai-upload-icon">
                    <ImagePlus size={32} />
                  </div>

                  <h4>Upload an inspiration image</h4>

                  <p>
                    Choose a furniture, appliance or product photo.
                  </p>

                  <span>
                    <Upload size={16} />
                    Choose Image
                  </span>

                  <small>JPG, PNG or WEBP · Maximum 10 MB</small>
                </div>
              ) : (
                <div className="ai-image-preview">

                  <img
                    src={imagePreview}
                    alt="Uploaded product reference"
                  />

                  <div className="ai-image-preview-info">
                    <strong>{selectedImage?.name}</strong>

                    <span>
                      {selectedImage
                        ? (selectedImage.size / (1024 * 1024)).toFixed(2)
                        : "0"} MB
                    </span>
                  </div>

                  <button type="button" onClick={clearImageSearch}>
                    <X size={16} />
                    Remove
                  </button>

                </div>
              )}

              <button
                type="button"
                className="ai-search-submit"
                onClick={handleImageSearch}
                disabled={!selectedImage || visualLoading}
              >
                {visualLoading ? (
                  <>
                    <LoaderCircle className="ai-loading-icon" size={19} />
                    Finding similar products...
                  </>
                ) : (
                  <>
                    <Sparkles size={18} />
                    Find Similar Products
                  </>
                )}
              </button>

              {visualError && (
                <p className="ai-search-error">{visualError}</p>
              )}

              {categoryVisualResults.length > 0 && (
                <div className="ai-results-section">

                  <div className="ai-results-heading">
                    <div>
                      <span className="eyebrow">AI VISUAL MATCHES</span>
                      <h4>Similar ASARA Products</h4>
                    </div>

                    <span>
                      {categoryVisualResults.length} products
                    </span>
                  </div>

                  <div className="ai-results-grid">
                    {categoryVisualResults.map((product) => (
                      <button
                        type="button"
                        className="ai-result-card"
                        key={product.id}
                        onClick={() => {
                          setSearchOpen(false);
                          openPage(`/product/${product.id}`);
                        }}
                      >
                        <div className="ai-result-image">
                          <img
                            src={getImageUrl(product.image)}
                            alt={product.name}
                          />
                        </div>

                        <div className="ai-result-info">
                          <span>
                            {typeof product.category === "object"
                              ? product.category?.name
                              : product.category}
                          </span>

                          <h5>{product.name}</h5>

                          {product.matched_variant && (
                            <small>{product.matched_variant}</small>
                          )}

                          <strong>{formatPrice(product.price)}</strong>

                          <span className="ai-view-product">
                            View Product
                            <ArrowRight size={14} />
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>

                  <p className="ai-results-note">
                    AI visual similarity results are suggestions.
                    Please check product details before purchasing.
                  </p>

                </div>
              )}

            </div>
          )}

          {/* CAMERA SEARCH */}

          {searchMode === "camera" && (
            <div className="ai-image-search ai-camera-search">

              <canvas ref={canvasRef} hidden />

              {!imagePreview ? (
                <>
                  <div className="ai-camera-preview">
                    {cameraOpen ? (
                      <video
                        ref={videoRef}
                        autoPlay
                        playsInline
                        muted
                      />
                    ) : (
                      <div className="ai-camera-placeholder">
                        <Camera size={42} />
                        <h4>Camera Preview</h4>
                        <p>Allow camera access to capture a product.</p>
                      </div>
                    )}
                  </div>

                  {!cameraOpen && (
                    <button
                      type="button"
                      className="ai-search-submit"
                      onClick={startCamera}
                    >
                      <Camera size={18} />
                      Open Camera
                    </button>
                  )}

                  {cameraOpen && (
                    <div className="ai-camera-actions">

                      <button
                        type="button"
                        className="ai-search-submit"
                        onClick={capturePhoto}
                      >
                        <Camera size={18} />
                        Capture Photo
                      </button>

                      <button
                        type="button"
                        className="ai-camera-stop"
                        onClick={stopCamera}
                      >
                        <X size={17} />
                        Stop Camera
                      </button>

                    </div>
                  )}
                </>
              ) : (
                <div className="ai-image-preview">

                  <img src={imagePreview} alt="Captured product" />

                  <div className="ai-image-preview-info">
                    <strong>{selectedImage?.name}</strong>

                    <span>
                      {selectedImage
                        ? (selectedImage.size / (1024 * 1024)).toFixed(2)
                        : "0"} MB
                    </span>
                  </div>

                  <button type="button" onClick={clearImageSearch}>
                    <X size={16} />
                    Remove
                  </button>

                  <button
                    type="button"
                    className="ai-camera-retake"
                    onClick={() => {
                      setImagePreview("");
                      setSelectedImage(null);
                      startCamera();
                    }}
                  >
                    <RefreshCw size={16} />
                    Retake Photo
                  </button>

                </div>
              )}

              <button
                type="button"
                className="ai-search-submit"
                onClick={handleImageSearch}
                disabled={!selectedImage || visualLoading}
              >
                {visualLoading ? (
                  <>
                    <LoaderCircle className="ai-loading-icon" size={19} />
                    Finding similar products...
                  </>
                ) : (
                  <>
                    <Sparkles size={18} />
                    Find Similar Products
                  </>
                )}
              </button>

              {visualError && (
                <p className="ai-search-error">{visualError}</p>
              )}

              {categoryVisualResults.length > 0 && (
                <div className="ai-results-section">

                  <div className="ai-results-heading">
                    <div>
                      <span className="eyebrow">AI VISUAL MATCHES</span>
                      <h4>Similar ASARA Products</h4>
                    </div>

                    <span>
                      {categoryVisualResults.length} products
                    </span>
                  </div>

                  <div className="ai-results-grid">
                    {categoryVisualResults.map((product) => (
                      <button
                        type="button"
                        className="ai-result-card"
                        key={product.id}
                        onClick={() => {
                          setSearchOpen(false);
                          stopCamera();
                          openPage(`/product/${product.id}`);
                        }}
                      >
                        <div className="ai-result-image">
                          <img
                            src={getImageUrl(product.image)}
                            alt={product.name}
                          />
                        </div>

                        <div className="ai-result-info">
                          <span>
                            {typeof product.category === "object"
                              ? product.category?.name
                              : product.category}
                          </span>

                          <h5>{product.name}</h5>

                          {product.matched_variant && (
                            <small>{product.matched_variant}</small>
                          )}

                          <strong>{formatPrice(product.price)}</strong>

                          <span className="ai-view-product">
                            View Product
                            <ArrowRight size={14} />
                          </span>
                        </div>
                      </button>
                    ))}
                  </div>

                  <p className="ai-results-note">
                    AI visual similarity results are suggestions.
                    Please check product details before purchasing.
                  </p>

                </div>
              )}

            </div>
          )}

        </div>
      )}

      <main>

        {/* HERO SLIDER */}

        <section
          className="hero-slider"
          id="home"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          <div className="slider-background-glow"></div>
          <div className="slider-orbit slider-orbit-one"></div>
          <div className="slider-orbit slider-orbit-two"></div>

          <div className="floating-decoration floating-one">✦</div>
          <div className="floating-decoration floating-two">✧</div>
          <div className="floating-decoration floating-three">✦</div>

          <div className="hero-slider-inner">

            <div className="slider-content">

              <motion.span
                className="eyebrow"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
              >
                <Sparkles size={16} />
                THE ART OF BETTER LIVING
              </motion.span>

              <AnimatePresence mode="wait">

                <motion.div
                  key={currentSlide?.id || "default"}
                  className="slider-text-content"
                  initial={{ opacity: 0, y: 35 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -25 }}
                  transition={{ duration: 0.55 }}
                >
                  <span className="slider-category">
                    {currentSlide?.category || "WELCOME TO ASARA"}
                  </span>

                  <h2>
                    {currentSlide
                      ? currentSlide.name
                      : "Make Every Space Beautiful."}
                  </h2>

                  <p>
                    {currentSlide
                      ? currentSlide.description
                      : "Discover thoughtfully selected furniture, appliances, electronics and lifestyle essentials for the way you love to live."}
                  </p>

                  {currentSlide?.price !== null &&
                    currentSlide?.price !== undefined &&
                    currentSlide?.price !== "" && (
                      <div className="slider-price">
                        <span>Price</span>
                        <strong>{formatPrice(currentSlide.price)}</strong>
                      </div>
                    )}

                  {currentSlide?.productId ? (
                    <Link
                      to={`/product/${currentSlide.productId}`}
                      className="hero-button"
                    >
                      Explore Collection
                      <ArrowUpRight size={19} />
                    </Link>
                  ) : (
                    <Link to="/shop" className="hero-button">
                      Explore Collection
                      <ArrowUpRight size={19} />
                    </Link>
                  )}

                </motion.div>

              </AnimatePresence>

              <div className="slider-bottom-info">

                <div className="slider-counter">
                  <strong>
                    {String(slides.length ? activeSlide + 1 : 1).padStart(2, "0")}
                  </strong>

                  <span></span>

                  <small>
                    {String(slides.length).padStart(2, "0")}
                  </small>
                </div>

                <div className="slider-controls">

                  <button
                    type="button"
                    onClick={previousSlide}
                    aria-label="Previous product"
                    disabled={slides.length <= 1}
                  >
                    ←
                  </button>

                  <button
                    type="button"
                    onClick={nextSlide}
                    aria-label="Next product"
                    disabled={slides.length <= 1}
                  >
                    →
                  </button>

                </div>

              </div>

            </div>

            <div className="slider-visual">

              <div className="product-stage">
                <div className="product-stage-circle"></div>
                <div className="product-stage-ring"></div>

                <AnimatePresence mode="wait">

                  {currentSlide?.image ? (
                    <motion.div
                      className="slider-product-image"
                      key={currentSlide.id}
                      initial={{
                        opacity: 0,
                        scale: 0.72,
                        rotateY: -25,
                        x: 60,
                      }}
                      animate={{
                        opacity: 1,
                        scale: 1,
                        rotateY: 0,
                        x: 0,
                      }}
                      exit={{
                        opacity: 0,
                        scale: 0.8,
                        rotateY: 25,
                        x: -50,
                      }}
                      transition={{
                        duration: 0.85,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                    >
                      <motion.img
                        src={currentSlide.image}
                        alt={currentSlide.name}
                        animate={{ y: [0, -13, 0] }}
                        transition={{
                          duration: 4,
                          repeat: Infinity,
                          ease: "easeInOut",
                        }}
                      />
                    </motion.div>
                  ) : (
                    <motion.div
                      className="slider-empty-product"
                      initial={{ opacity: 0, scale: 0.7 }}
                      animate={{ opacity: 1, scale: 1 }}
                    >
                      <span>A</span>
                      <strong>ASARA</strong>
                      <small>LIVE BEAUTIFULLY.</small>
                    </motion.div>
                  )}

                </AnimatePresence>

                <motion.div
                  className="floating-product-badge"
                  animate={{ y: [0, -12, 0], rotate: [0, 2, 0] }}
                  transition={{
                    duration: 4,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <Sparkles size={17} />
                  <span>Beautifully Selected</span>
                </motion.div>

                <motion.div
                  className="floating-product-note"
                  animate={{ y: [0, 10, 0] }}
                  transition={{
                    duration: 5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <span>THE ASARA EDIT</span>
                  <strong>Made for living.</strong>
                </motion.div>

              </div>

              <div className="slider-dots">
                {slides.map((slide, index) => (
                  <button
                    key={slide.id}
                    type="button"
                    aria-label={`Show product ${index + 1}`}
                    className={activeSlide === index ? "active" : ""}
                    onClick={() => goToSlide(index)}
                  />
                ))}
              </div>

            </div>

          </div>

          <div className="slider-status">
            <span
              className={isPaused ? "status-paused" : "status-playing"}
            ></span>

            {isPaused ? "PAUSED" : "AUTOMATIC SHOWCASE"}

            <span className="slider-status-time">03 SEC</span>
          </div>

        </section>

        {/* OFFERS SECTION */}

        <section className="asara-offers-section" id="offers">

          <div className="section-heading">
            <div>
              <span className="eyebrow">
                <Sparkles size={15} />
                EXCLUSIVE ASARA DEALS
              </span>

              <h2>Offers Made for You</h2>

              <p>
                Discover special savings and unlock more value
                with exclusive ASARA coupon codes.
              </p>
            </div>

            <Link to="/offers" className="text-link">
              View All Offers
              <ArrowUpRight size={18} />
            </Link>

          </div>

          {offersLoading && (
            <div className="status-message">
              <div className="loading-spinner"></div>
              Finding the best offers for you...
            </div>
          )}

          {!offersLoading && offersError && (
            <div className="status-message error-message">
              {offersError}
            </div>
          )}

          {!offersLoading && !offersError && (
            <div className="offers-comparison-grid">

              {/* CURRENT OFFERS */}

              <div className="offers-subsection">

                <div className="offers-subheading">
                  <div>
                    <span className="offer-section-kicker">
                      AVAILABLE RIGHT NOW
                    </span>

                    <h3>Currently Running Offers</h3>
                  </div>

                  <span className="offer-section-count">
                    {currentOffers.length} LIVE
                  </span>
                </div>

                {currentOffers.length > 0 ? (
                  <div className="asara-offers-grid">
                    {currentOffers.map((offer) => (
                      <OfferCard
                        key={offer.id}
                        offer={offer}
                        onCopy={handleCopyCoupon}
                        copiedCode={copiedCode}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="offers-empty">
                    <Tag size={25} />
                    <h4>No active offers right now</h4>
                    <p>Stay tuned for exciting ASARA deals.</p>
                  </div>
                )}

              </div>

              {/* UPCOMING OFFERS */}

              <div className="offers-subsection upcoming-offers-section">

                <div className="offers-subheading">
                  <div>
                    <span className="offer-section-kicker">
                      GET READY TO SAVE
                    </span>

                    <h3>Coming Soon</h3>
                  </div>

                  <span className="offer-section-count">
                    {upcomingOffers.length} UPCOMING
                  </span>
                </div>

                {upcomingOffers.length > 0 ? (
                  <div className="asara-offers-grid">
                    {upcomingOffers.map((offer) => (
                      <OfferCard
                        key={offer.id}
                        offer={offer}
                        onCopy={handleCopyCoupon}
                        copiedCode={copiedCode}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="offers-empty">
                    <CalendarDays size={25} />
                    <h4>No upcoming offers announced</h4>
                    <p>
                      New ASARA offers will appear here when scheduled.
                    </p>
                  </div>
                )}

              </div>

            </div>
          )}

        </section>

        {/* CATEGORIES */}

        <section className="category-section" id="categories">

          <div className="section-heading">

            <div>
              <span className="eyebrow">CURATED FOR YOUR HOME</span>

              <h2>Explore Our Collections</h2>

              <p>
                Everything you love, thoughtfully brought together.
              </p>
            </div>

            <span className="collection-count">
              {String(categories.length).padStart(2, "0")} COLLECTIONS
            </span>

          </div>

          {loading && (
            <div className="status-message">
              <div className="loading-spinner"></div>
              Preparing your collections...
            </div>
          )}

          {error && (
            <div className="status-message error-message">
              {error}

              <button onClick={() => window.location.reload()}>
                Try Again
              </button>
            </div>
          )}

          {!loading && !error && filteredCategories.length === 0 && (
            <div className="status-message">
              {searchTerm
                ? "No matching collections found."
                : "No collections available yet."}
            </div>
          )}

          {!loading && !error && filteredCategories.length > 0 && (
            <div className="category-grid">

              {filteredCategories.map((category, index) => (
                <motion.div
                  className="category-card"
                  key={category.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  whileHover={{ y: -10, rotateX: 3, rotateY: -3 }}
                  transition={{
                    duration: 0.55,
                    delay: index * 0.09,
                  }}
                  onClick={() =>
                    navigate(
                      `/shop?category=${encodeURIComponent(category.slug)}`
                    )
                  }
                  style={{ cursor: "pointer" }}
                  role="link"
                  tabIndex={0}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      navigate(
                        `/shop?category=${encodeURIComponent(category.slug)}`
                      );
                    }
                  }}
                >
                  <div className="category-image">
                    <img
                      src={getImageUrl(category.image)}
                      alt={category.name}
                      loading="lazy"
                    />
                  </div>

                  <div className="image-overlay"></div>

                  <div className="category-card-content">

                    <span className="category-number">
                      COLLECTION {String(index + 1).padStart(2, "0")}
                    </span>

                    <h3>{category.name}</h3>

                    <span className="shop-link">
                      Explore Collection
                      <ArrowUpRight size={18} />
                    </span>

                  </div>
                </motion.div>
              ))}

            </div>
          )}

        </section>

        {/* ABOUT */}

        <section className="about-section" id="about">

          <div className="about-decoration">
            <span>A</span>
          </div>

          <motion.div
            className="about-content"
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8 }}
          >
            <span className="eyebrow">THE ASARA EXPERIENCE</span>

            <h2>
              Beautiful Living
              <br />
              <em>Begins Here.</em>
            </h2>

            <p>
              At ASARA, we bring together furniture, home appliances,
              electronics and lifestyle essentials to make everyday
              living more beautiful, comfortable and convenient.
            </p>

            <Link to="/about" className="text-link">
              Discover Our Story
              <ArrowRight size={18} />
            </Link>

          </motion.div>

        </section>

        {/* BLOG */}

        <section className="blog-section" id="blog">

          <div className="section-heading">

            <div>
              <span className="eyebrow">THE ASARA JOURNAL</span>

              <h2>Ideas for Inspired Living</h2>

              <p>
                Inspiration, useful guides and thoughtful ideas
                for your everyday life.
              </p>
            </div>

            <Link to="/blogs" className="text-link">
              Explore More
              <ArrowUpRight size={18} />
            </Link>

          </div>

          <div className="blog-grid">

            <motion.article whileHover={{ y: -7 }}>
              <div className="blog-icon">01</div>
              <span>HOME INSPIRATION</span>
              <h3>Creating a Beautiful Living Space</h3>

              <p>
                Explore ideas for making your home warm,
                elegant and comfortable.
              </p>

              <Link to="/blogs">
                Read More <ChevronRight size={16} />
              </Link>
            </motion.article>

            <motion.article whileHover={{ y: -7 }}>
              <div className="blog-icon">02</div>
              <span>BUYING GUIDE</span>
              <h3>Choosing the Right Home Appliances</h3>

              <p>
                Understand the features that matter before
                choosing your appliances.
              </p>

              <Link to="/blogs">
                Read More <ChevronRight size={16} />
              </Link>
            </motion.article>

            <motion.article whileHover={{ y: -7 }}>
              <div className="blog-icon">03</div>
              <span>SMART LIVING</span>
              <h3>Small Changes, Better Living</h3>

              <p>
                Discover practical ideas to make everyday
                life easier and more enjoyable.
              </p>

              <Link to="/blogs">
                Read More <ChevronRight size={16} />
              </Link>
            </motion.article>

          </div>

        </section>

        {/* TESTIMONIALS */}

        <section className="testimonial-section" id="testimonials">

          <div className="section-heading">
            <div>
              <span className="eyebrow">CUSTOMER STORIES</span>

              <h2>
                Your Experience
                <br />
                <em>Matters to Us.</em>
              </h2>

              <p>
                Every customer experience helps us grow.
                We look forward to sharing genuine stories
                and verified feedback from our customers.
              </p>
            </div>
          </div>

          <div className="testimonial-empty">
            <Sparkles size={23} />

            <h3>Your story could be here.</h3>

            <p>
              Customer testimonials will appear here as
              verified feedback is received.
            </p>
          </div>

          <div className="testimonial-page-link">
            <Link to="/testimonials" className="text-link">
              Explore Customer Stories
              <ArrowRight size={18} />
            </Link>
          </div>

        </section>

        {/* BRAND PROMISE */}

        <section className="brand-note">

          <span>THE ASARA PROMISE</span>

          <h2>Live beautifully. Every day.</h2>

          <p>
            Thoughtful choices. Beautiful spaces. Better living.
          </p>

          <Link to="/shop" className="hero-button">
            Shop Collections
            <ArrowUpRight size={18} />
          </Link>

        </section>

      </main>

            <Footer />

      {/* ASARA AI CUSTOMER SUPPORT CHATBOT */}
      <SupportChatbot />

    </div>
  );
}

export default App;

