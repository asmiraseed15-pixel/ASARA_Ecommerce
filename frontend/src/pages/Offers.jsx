

import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  Sparkles,
  Tag,
  CalendarDays,
  Copy,
  Check,
  ShoppingBag,
  Gift,
  Clock,
  RefreshCw,
  Star,
  Heart,
  Zap,
  Crown,
  PartyPopper,
} from "lucide-react";

import "./Offers.css";

const BACKEND_URL = "http://127.0.0.1:8000";
const OFFERS_API_URL = `${BACKEND_URL}/api/promotions/offers/`;
const PRODUCTS_API_URL = `${BACKEND_URL}/api/catalog/products/`;
const CATEGORY_API_URL = `${BACKEND_URL}/api/catalog/categories/`;

const PROMOTION_STYLES = [
  {
    keywords: ["appliance", "appliances"],
    title: "Smart Home Festival",
    subtitle: "Make everyday living effortlessly extraordinary.",
    discount: "UP TO 30% OFF",
    tagline: "A smarter home starts here.",
    icon: Zap,
    theme: "appliance",
  },
  {
    keywords: ["furniture"],
    title: "Royal Living Sale",
    subtitle: "Bring home the art of elegant living.",
    discount: "UP TO 25% OFF",
    tagline: "Comfort meets timeless elegance.",
    icon: Crown,
    theme: "furniture",
  },
  {
    keywords: ["electronics", "electronic", "tech"],
    title: "Tech Mania",
    subtitle: "Discover technology that moves with you.",
    discount: "UP TO 20% OFF",
    tagline: "Your next upgrade awaits.",
    icon: Zap,
    theme: "electronics",
  },
  {
    keywords: ["kitchen", "dining", "cookware"],
    title: "Kitchen Carnival",
    subtitle: "Make every meal a beautiful memory.",
    discount: "UP TO 20% OFF",
    tagline: "Beautiful moments begin at home.",
    icon: Gift,
    theme: "kitchen",
  },
  {
    keywords: ["essential", "decor", "home"],
    title: "Cozy Home Deals",
    subtitle: "Little details. Beautiful transformations.",
    discount: "UP TO 15% OFF",
    tagline: "Give your home a little more love.",
    icon: Heart,
    theme: "essentials",
  },
];

const DEFAULT_PROMOTIONS = [
  {
    title: "The ASARA Edit",
    subtitle: "Discover something special for your everyday.",
    discount: "SPECIAL DEALS",
    tagline: "A beautiful choice, every time.",
    icon: Sparkles,
    theme: "default",
  },
  {
    title: "Beautiful Living Sale",
    subtitle: "Thoughtful finds for a more beautiful home.",
    discount: "EXCLUSIVE DEALS",
    tagline: "Your home deserves something special.",
    icon: Star,
    theme: "default",
  },
];

function getPromotion(category, index) {
  const categoryName = (
    category.name ||
    category.slug ||
    ""
  ).toLowerCase();

  const matched = PROMOTION_STYLES.find((promotion) =>
    promotion.keywords.some((keyword) =>
      categoryName.includes(keyword)
    )
  );

  return matched || DEFAULT_PROMOTIONS[index % DEFAULT_PROMOTIONS.length];
}

/* HELPERS */

function imageUrl(path) {
  if (!path) return "";
  if (path.startsWith("http")) return path;

  return `${BACKEND_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

function formatPrice(value) {
  if (value === null || value === undefined || value === "") {
    return "";
  }

  const number = Number(value);

  if (!Number.isFinite(number)) return String(value);

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(number);
}

function getProductImage(product) {
  const primary = product.images?.find((image) => image.is_primary);
  return imageUrl(primary?.image || product.images?.[0]?.image);
}

function getProductCategoryId(product) {
  return product.category?.id ?? product.category;
}

function productBelongsToCategory(product, category) {
  const categoryId = getProductCategoryId(product);

  return (
    String(product.category_slug || "").toLowerCase() ===
      String(category.slug || "").toLowerCase() ||
    String(product.category_name || "").toLowerCase() ===
      String(category.name || "").toLowerCase() ||
    String(categoryId) === String(category.id) ||
    String(product.category || "").toLowerCase() ===
      String(category.slug || "").toLowerCase()
  );
}

function getOfferDiscount(offer) {
  if (!offer) return "SPECIAL OFFER";

  const value = Number(offer.discount_value || 0);

  if (offer.discount_type === "percentage" && value > 0) {
    return `${value}% OFF`;
  }

  if (offer.discount_type === "flat" && value > 0) {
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

function formatDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getOfferList(data) {
  return Array.isArray(data) ? data : data.results || [];
}

/* CATEGORY SHOWCASE */

function CategoryShowcase({ item, index, total }) {
  if (!item) return null;

  const { category, product, promotion } = item;
  const image = getProductImage(product);
  const PromotionIcon = promotion.icon;
  const discount = Number(product.discount_percentage || 0);

  return (
    <motion.section
      className={`offers-showcase offers-theme-${promotion.theme}`}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, y: -15 }}
      transition={{ duration: 0.4 }}
    >
      <div className="showcase-floating showcase-float-one">
        <Sparkles size={23} />
      </div>

      <div className="showcase-floating showcase-float-two">
        <Gift size={27} />
      </div>

      <div className="showcase-floating showcase-float-three">✦</div>

      <div className="showcase-floating showcase-float-four">
        <Star size={18} />
      </div>

      <div className="showcase-content">
        <div className="showcase-label">
          <span className="showcase-label-icon">
            <PromotionIcon size={16} />
          </span>
          ASARA EXCLUSIVE COLLECTION
        </div>

        <span className="showcase-category">{category.name}</span>

        <h2>{promotion.title}</h2>

        <p className="showcase-subtitle">{promotion.subtitle}</p>

        <div className="showcase-discount">
          <span>{promotion.discount}</span>
          <Sparkles size={18} />
        </div>

        <p className="showcase-tagline">{promotion.tagline}</p>

        <div className="showcase-product-info">
          <span>FEATURED PICK</span>
          <h3>{product.name}</h3>

          <div className="showcase-price">
            <strong>{formatPrice(product.price)}</strong>

            {product.original_price &&
              Number(product.original_price) > Number(product.price) && (
                <del>{formatPrice(product.original_price)}</del>
              )}
          </div>

          {discount > 0 && (
            <span className="showcase-real-discount">
              {Math.round(discount)}% product discount
            </span>
          )}
        </div>

        <Link
          to={`/product/${product.id}`}
          className="showcase-shop-button"
        >
          Discover This Product
          <ArrowUpRight size={18} />
        </Link>
      </div>

      <div className="showcase-visual">
        <div className="showcase-image-orbit orbit-one"></div>
        <div className="showcase-image-orbit orbit-two"></div>

        <div className="showcase-image-card">
          {image ? (
            <img src={image} alt={product.name} />
          ) : (
            <div className="showcase-image-placeholder">
              <ShoppingBag size={48} />
              <span>ASARA</span>
            </div>
          )}
        </div>

        <motion.div
          className="showcase-floating-offer"
          animate={{ y: [0, -9, 0], rotate: [-4, 2, -4] }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          <span>MADE FOR YOU</span>
          <strong>ASARA</strong>
          <Sparkles size={19} />
        </motion.div>

        <div className="showcase-image-caption">
          <span>CURATED WITH LOVE</span>
          <strong>{category.name}</strong>
        </div>
      </div>

      <div className="showcase-pagination">
        <span>{String(index + 1).padStart(2, "0")}</span>

        <div className="showcase-progress-track">
          <motion.div
            key={index}
            className="showcase-progress-fill"
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 2, ease: "linear" }}
          />
        </div>

        <span>{String(total).padStart(2, "0")}</span>
      </div>
    </motion.section>
  );
}

/* OFFER CARD */

function OfferCard({ offer, index, onCopy, copiedCode, upcoming }) {
  const couponCode = offer.coupon_code?.trim();
  const discount = getOfferDiscount(offer);

  return (
    <motion.article
      className={`offers-page-card ${upcoming ? "upcoming-card" : ""}`}
      initial={{ opacity: 0, y: 25 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: (index % 3) * 0.08 }}
      whileHover={{ y: -6 }}
    >
      <div className="offers-card-top">
        <div className="offers-card-icon">
          {upcoming ? <CalendarDays size={23} /> : <Gift size={23} />}
        </div>

        <span className={`offers-status ${upcoming ? "upcoming-status" : ""}`}>
          <span></span>
          {upcoming ? "COMING SOON" : "AVAILABLE NOW"}
        </span>
      </div>

      <div className="offers-card-main">
        <span className="offers-card-eyebrow">
          EXCLUSIVE ASARA PRIVILEGE
        </span>

        <h3>{offer.title || "ASARA SPECIAL OFFER"}</h3>

        <div className="offers-discount-value">{discount}</div>

        {offer.description && (
          <p className="offers-card-description">
            {offer.description}
          </p>
        )}
      </div>

      <div className="offers-card-divider">
        <span></span>
        <span></span>
      </div>

      <div className="offers-card-bottom">
        {couponCode ? (
          <>
            <div className="offers-coupon-info">
              <small>YOUR COUPON CODE</small>
              <strong>{couponCode}</strong>
            </div>

            <button
              type="button"
              className="offers-copy-button"
              onClick={() => onCopy(couponCode)}
            >
              {copiedCode === couponCode ? (
                <>
                  <Check size={16} />
                  Copied
                </>
              ) : (
                <>
                  <Copy size={16} />
                  Copy
                </>
              )}
            </button>
          </>
        ) : (
          <div className="offers-no-code">
            <Sparkles size={16} />
            No coupon code required
          </div>
        )}
      </div>

      {(offer.start_date || offer.end_date) && (
        <div className="offers-validity">
          <Clock size={14} />
          <span>
            {offer.start_date && formatDate(offer.start_date)}
            {offer.start_date && offer.end_date && " — "}
            {offer.end_date && formatDate(offer.end_date)}
          </span>
        </div>
      )}
    </motion.article>
  );
}

/* OFFER COLUMN */

function OfferColumn({
  title,
  eyebrow,
  description,
  offers,
  upcoming,
  onCopy,
  copiedCode,
}) {
  return (
    <section className={`offers-column ${upcoming ? "upcoming-column" : "current-column"}`}>
      <div className="offers-list-heading">
        <div>
          <span className="offers-section-eyebrow">
            {upcoming ? <CalendarDays size={15} /> : <Sparkles size={15} />}
            {eyebrow}
          </span>

          <h2>{title}</h2>
          <p>{description}</p>
        </div>

        <span className={`offers-total-count ${upcoming ? "upcoming-count" : ""}`}>
          {offers.length} {upcoming ? "UPCOMING" : "LIVE"}
        </span>
      </div>

      {offers.length > 0 ? (
        <div className="offers-column-cards">
          {offers.map((offer, index) => (
            <OfferCard
              key={offer.id || index}
              offer={offer}
              index={index}
              onCopy={onCopy}
              copiedCode={copiedCode}
              upcoming={upcoming}
            />
          ))}
        </div>
      ) : (
        <div className="offers-empty-state">
          <div>
            {upcoming ? <CalendarDays size={28} /> : <Gift size={28} />}
          </div>

          <h3>
            {upcoming
              ? "Something wonderful is on its way."
              : "A little pause before the next offer."}
          </h3>

          <p>
            {upcoming
              ? "No upcoming coupon offers have been announced yet."
              : "There are no active coupon offers at the moment. Explore our collections."}
          </p>

          <Link to="/shop">
            Explore Collections
            <ArrowUpRight size={17} />
          </Link>
        </div>
      )}
    </section>
  );
}

/* MAIN PAGE */

export default function Offers() {
  const [currentOffers, setCurrentOffers] = useState([]);
  const [upcomingOffers, setUpcomingOffers] = useState([]);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [activeShowcase, setActiveShowcase] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [copiedCode, setCopiedCode] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    async function fetchPageData() {
      setLoading(true);
      setError("");

      try {
        const [currentRes, upcomingRes, productsRes, categoriesRes] =
          await Promise.all([
            fetch(`${OFFERS_API_URL}?status=current`, {
              signal: controller.signal,
            }),
            fetch(`${OFFERS_API_URL}?status=upcoming`, {
              signal: controller.signal,
            }),
            fetch(PRODUCTS_API_URL, {
              signal: controller.signal,
            }),
            fetch(CATEGORY_API_URL, {
              signal: controller.signal,
            }),
          ]);

        if (!currentRes.ok || !upcomingRes.ok) {
          throw new Error("Unable to load ASARA offers.");
        }

        if (!productsRes.ok || !categoriesRes.ok) {
          throw new Error("Unable to load ASARA products.");
        }

        const [currentData, upcomingData, productData, categoryData] =
          await Promise.all([
            currentRes.json(),
            upcomingRes.json(),
            productsRes.json(),
            categoriesRes.json(),
          ]);

        setCurrentOffers(getOfferList(currentData));
        setUpcomingOffers(getOfferList(upcomingData));
        setProducts(getOfferList(productData));
        setCategories(getOfferList(categoryData));
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Offers page error:", err);
          setError(
            "We couldn't load the offers and product showcase. Please try again."
          );
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    fetchPageData();

    return () => controller.abort();
  }, []);

  const showcaseItems = useMemo(() => {
    return categories
      .map((category, index) => {
        const categoryProducts = products.filter((product) =>
          productBelongsToCategory(product, category)
        );

        if (categoryProducts.length === 0) return null;

        const featuredProduct =
          categoryProducts.find((product) => product.is_featured) ||
          categoryProducts.find((product) =>
            product.images?.some((image) => image.is_primary)
          ) ||
          categoryProducts[0];

        return {
          category,
          product: featuredProduct,
          promotion: getPromotion(category, index),
        };
      })
      .filter(Boolean);
  }, [categories, products]);

  useEffect(() => {
    if (showcaseItems.length <= 1) return undefined;

    const interval = window.setInterval(() => {
      setActiveShowcase((previous) =>
        (previous + 1) % showcaseItems.length
      );
    }, 2000);

    return () => window.clearInterval(interval);
  }, [showcaseItems.length]);

  useEffect(() => {
    setActiveShowcase(0);
  }, [showcaseItems.length]);

  const handleCopyCoupon = async (code) => {
    if (!code) return;

    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);

      window.setTimeout(() => {
        setCopiedCode((current) => current === code ? "" : current);
      }, 2000);
    } catch (err) {
      console.error("Coupon copy error:", err);
      window.prompt("Copy your coupon code:", code);
    }
  };

  const handleRefresh = () => {
    window.location.reload();
  };

  const activeItem = showcaseItems[activeShowcase];

  return (
    <div className="asara-offers-page">
      <header className="offers-page-navigation">
        <Link to="/" className="offers-back-link">
          <ArrowLeft size={18} />
          Back to Home
        </Link>

        <Link to="/" className="offers-page-brand">
          <span className="offers-brand-symbol">A</span>
          <span>
            <strong>ASARA</strong>
            <small>LIVE BEAUTIFULLY</small>
          </span>
        </Link>

        <Link to="/shop" className="offers-shop-link">
          <ShoppingBag size={17} />
          Shop Now
        </Link>
      </header>

      <main>
        <section className="offers-hero">
          <div className="offers-hero-decoration offers-decoration-one">✦</div>
          <div className="offers-hero-decoration offers-decoration-two">✧</div>
          <div className="offers-hero-decoration offers-decoration-three">✺</div>

          <motion.div
            className="offers-hero-content"
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <span className="offers-hero-eyebrow">
              <Sparkles size={16} />
              SOMETHING BEAUTIFUL IS ON OFFER
            </span>

            <h1>
              Beautiful Finds.
              <br />
              <em>Wonderful Savings.</em>
            </h1>

            <p>
              A little something extra for the way you love to live.
              Explore exclusive ASARA offers and discover something
              beautiful for every corner of your world.
            </p>

            <a href="#category-showcase" className="offers-hero-button">
              Explore Special Offers
              <ArrowRight size={18} />
            </a>
          </motion.div>

          <motion.div
            className="offers-hero-art"
            animate={{ y: [0, -12, 0], rotate: [0, 2, 0] }}
            transition={{
              duration: 5,
              repeat: Infinity,
              ease: "easeInOut",
            }}
          >
            <div className="offers-art-circle">
              <div className="offers-art-inner">
                <Gift size={36} strokeWidth={1.3} />
                <span>ASARA</span>
                <strong>SPECIAL</strong>
                <small>JUST FOR YOU</small>
              </div>
            </div>

            <span className="offers-art-star star-one">✦</span>
            <span className="offers-art-star star-two">✧</span>
          </motion.div>
        </section>

        <section className="offers-introduction">
          <span>THE ASARA PRIVILEGE</span>
          <h2>
            More joy in every
            <em> little discovery.</em>
          </h2>
          <p>
            Explore thoughtfully curated collections, beautiful products
            and special promotional picks made for your lifestyle.
          </p>
        </section>

        {loading && (
          <div className="offers-page-status">
            <div className="offers-spinner"></div>
            <h3>Finding something special...</h3>
            <p>Bringing your ASARA collections together.</p>
          </div>
        )}

        {!loading && error && (
          <div className="offers-page-status offers-page-error">
            <Tag size={32} />
            <h3>Something needs a moment.</h3>
            <p>{error}</p>
            <button type="button" onClick={handleRefresh}>
              <RefreshCw size={16} />
              Try Again
            </button>
          </div>
        )}

        {!loading && !error && (
          <>
            <section
              className="offers-showcase-section"
              id="category-showcase"
            >
              <div className="offers-showcase-heading">
                <span>
                  <Sparkles size={15} />
                  THE CATEGORY SPOTLIGHT
                </span>

                <h2>
                  A little something
                  <em> for everyone.</em>
                </h2>

                <p>
                  Discover a special pick from every ASARA collection.
                </p>
              </div>

              {activeItem ? (
                <AnimatePresence mode="wait">
                  <CategoryShowcase
                    key={`${activeItem.category.id}-${activeShowcase}`}
                    item={activeItem}
                    index={activeShowcase}
                    total={showcaseItems.length}
                  />
                </AnimatePresence>
              ) : (
                <div className="offers-empty-state">
                  <ShoppingBag size={30} />
                  <h3>Your category showcase is getting ready.</h3>
                  <p>
                    Add products to your categories to see them featured here.
                  </p>
                  <Link to="/shop">
                    Explore Collections
                    <ArrowUpRight size={17} />
                  </Link>
                </div>
              )}

              {showcaseItems.length > 1 && (
                <div className="offers-showcase-dots">
                  {showcaseItems.map((item, index) => (
                    <button
                      type="button"
                      key={item.category.id}
                      className={index === activeShowcase ? "active" : ""}
                      onClick={() => setActiveShowcase(index)}
                      aria-label={`Show ${item.category.name}`}
                      title={item.category.name}
                    />
                  ))}
                </div>
              )}

              <div className="offers-promotion-note">
                <Sparkles size={14} />
                Category promotions are showcase campaigns. Product discounts
                and checkout offers are subject to the actual backend offer rules.
              </div>
            </section>

            {/* BOTH OFFER SECTIONS SIDE BY SIDE */}

            <div className="offers-dual-layout">
              <OfferColumn
                title="Currently Running"
                eyebrow="AVAILABLE RIGHT NOW"
                description="Explore your active ASARA privileges."
                offers={currentOffers}
                upcoming={false}
                onCopy={handleCopyCoupon}
                copiedCode={copiedCode}
              />

              <OfferColumn
                title="Coming Soon"
                eyebrow="A LITTLE SOMETHING TO LOOK FORWARD TO"
                description="Discover the offers arriving soon."
                offers={upcomingOffers}
                upcoming={true}
                onCopy={handleCopyCoupon}
                copiedCode={copiedCode}
              />
            </div>
          </>
        )}

        <section className="offers-bottom-banner">
          <div className="offers-banner-icon">
            <PartyPopper size={29} />
          </div>

          <div>
            <span>THE ASARA COLLECTION</span>
            <h2>Find something you will love.</h2>
            <p>
              Thoughtful choices for a more beautiful everyday.
            </p>
          </div>

          <Link to="/shop">
            Explore Collections
            <ArrowUpRight size={18} />
          </Link>
        </section>
      </main>

      <footer className="offers-page-footer">
        <Link to="/" className="offers-footer-brand">ASARA</Link>
        <p>Live beautifully. Every day.</p>
        <span>
          © {new Date().getFullYear()} ASARA. All rights reserved.
        </span>
      </footer>
    </div>
  );
}
