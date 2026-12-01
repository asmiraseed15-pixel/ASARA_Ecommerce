

import { useEffect, useMemo, useState } from "react";
import {
  Link,
  useSearchParams,
  useNavigate,
} from "react-router-dom";
import { motion } from "framer-motion";
import {
  Search,
  SlidersHorizontal,
  ArrowUpDown,
  ShoppingBag,
  Heart,
  X,
  ArrowLeft,
} from "lucide-react";
import { useWishlist } from "../context/WishlistContext";
import "./Shop.css";

const API_URL = "http://127.0.0.1:8000/api/catalog/products/";
const CATEGORY_API = "http://127.0.0.1:8000/api/catalog/categories/";
const BACKEND_URL = "http://127.0.0.1:8000";

function imageUrl(path) {
  if (!path) return "";
  if (path.startsWith("http")) return path;
  return `${BACKEND_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

function price(value) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

export default function Shop() {
  const navigate = useNavigate();

  const [searchParams, setSearchParams] = useSearchParams();

  const { toggleWishlist, isInWishlist } = useWishlist();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState(
    searchParams.get("category") || "all"
  );
  const [sort, setSort] = useState("featured");
  const [maxPrice, setMaxPrice] = useState(200000);

  // BACK NAVIGATION
  const handleBack = () => {
    if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  // FETCH PRODUCTS AND CATEGORIES
  useEffect(() => {
    const controller = new AbortController();

    const loadShop = async () => {
      try {
        setLoading(true);
        setError("");

        const [productResponse, categoryResponse] = await Promise.all([
          fetch(API_URL, { signal: controller.signal }),
          fetch(CATEGORY_API, { signal: controller.signal }),
        ]);

        if (!productResponse.ok || !categoryResponse.ok) {
          throw new Error("Unable to load shop data.");
        }

        const productData = await productResponse.json();
        const categoryData = await categoryResponse.json();

        setProducts(
          Array.isArray(productData)
            ? productData
            : productData.results || []
        );

        setCategories(
          Array.isArray(categoryData)
            ? categoryData
            : categoryData.results || []
        );
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message || "Something went wrong.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    loadShop();

    return () => controller.abort();
  }, []);

  // FILTER AND SORT PRODUCTS
  const filteredProducts = useMemo(() => {
    let result = [...products];

    if (selectedCategory !== "all") {
      result = result.filter(
        (product) =>
          product.category_slug === selectedCategory ||
          product.category_name?.toLowerCase() ===
            selectedCategory.toLowerCase() ||
          product.category?.toString() === selectedCategory
      );
    }

    if (search.trim()) {
      const query = search.toLowerCase();

      result = result.filter((product) =>
        [
          product.name,
          product.brand,
          product.short_description,
          product.description,
        ]
          .filter(Boolean)
          .some((value) => value.toLowerCase().includes(query))
      );
    }

    result = result.filter(
      (product) => Number(product.price || 0) <= maxPrice
    );

    if (sort === "price-low") {
      result.sort((a, b) => Number(a.price) - Number(b.price));
    } else if (sort === "price-high") {
      result.sort((a, b) => Number(b.price) - Number(a.price));
    } else if (sort === "name") {
      result.sort((a, b) => a.name.localeCompare(b.name));
    } else {
      result.sort(
        (a, b) =>
          Number(Boolean(b.is_featured)) -
          Number(Boolean(a.is_featured))
      );
    }

    return result;
  }, [products, selectedCategory, search, sort, maxPrice]);

  // CATEGORY FILTER
  const changeCategory = (slug) => {
    setSelectedCategory(slug);

    if (slug === "all") {
      setSearchParams({});
    } else {
      setSearchParams({ category: slug });
    }
  };

  // PRODUCT IMAGE
  const getProductImage = (product) => {
    const primary = product.images?.find((image) => image.is_primary);
    return imageUrl(primary?.image || product.images?.[0]?.image);
  };

  return (
    <main className="asara-shop">

      {/* SHOP HEADING */}
      <section className="shop-heading">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span className="shop-eyebrow">THE ASARA COLLECTION</span>

          <h1>
            Discover your
            <br />
            <span>beautiful living.</span>
          </h1>

          <p>
            Thoughtfully selected pieces for every corner of your world.
          </p>
        </motion.div>
      </section>

      {/* BACK AND CONTINUE SHOPPING */}
      <div className="shop-navigation-actions">
        <button
          type="button"
          className="shop-back-button"
          onClick={handleBack}
        >
          <ArrowLeft size={17} />
          Back
        </button>

        <Link
          to="/shop"
          className="shop-continue-button"
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        >
          <ShoppingBag size={17} />
          Continue Shopping
        </Link>
      </div>

      {/* SHOP CONTENT */}
      <section className="shop-content">

        {/* TOOLBAR */}
        <div className="shop-toolbar">
          <div className="shop-result-count">
            <span>{filteredProducts.length}</span> Products
          </div>

          <div className="shop-search">
            <Search size={18} />

            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search your favourites..."
            />

            {search && (
              <button
                type="button"
                onClick={() => setSearch("")}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>

          <div className="shop-sort">
            <ArrowUpDown size={17} />

            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
            >
              <option value="featured">Featured</option>
              <option value="price-low">Price: Low to High</option>
              <option value="price-high">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>
        </div>

        <div className="shop-layout">

          {/* SIDEBAR FILTERS */}
          <aside className="shop-sidebar">
            <h3>
              <SlidersHorizontal size={17} />
              Refine Selection
            </h3>

            <div className="filter-group">
              <h4>Categories</h4>

              <button
                type="button"
                className={selectedCategory === "all" ? "active" : ""}
                onClick={() => changeCategory("all")}
              >
                All Products
              </button>

              {categories.map((category) => (
                <button
                  type="button"
                  key={category.id}
                  className={
                    selectedCategory === category.slug ? "active" : ""
                  }
                  onClick={() => changeCategory(category.slug)}
                >
                  {category.name}
                </button>
              ))}
            </div>

            <div className="filter-group">
              <h4>Maximum Price</h4>

              <p className="price-filter-value">
                {price(maxPrice)}
              </p>

              <input
                type="range"
                min="1000"
                max="200000"
                step="1000"
                value={maxPrice}
                onChange={(event) =>
                  setMaxPrice(Number(event.target.value))
                }
              />
            </div>

            <button
              type="button"
              className="reset-filters"
              onClick={() => {
                setSearch("");
                setMaxPrice(200000);
                changeCategory("all");
                setSort("featured");
              }}
            >
              Reset Filters
            </button>
          </aside>

          {/* PRODUCTS AREA */}
          <div className="shop-products-area">

            {loading ? (
              <div className="shop-message">
                <div className="shop-loader" />
                <p>Curating your collection...</p>
              </div>
            ) : error ? (
              <div className="shop-message shop-error">
                <h3>Unable to load products</h3>
                <p>{error}</p>

                <button
                  type="button"
                  onClick={() => window.location.reload()}
                >
                  Try Again
                </button>
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="shop-message">
                <ShoppingBag size={35} />
                <h3>No products found</h3>
                <p>Try changing your search or filters.</p>
              </div>
            ) : (
              <div className="shop-product-grid">
                {filteredProducts.map((product, index) => {
                  const image = getProductImage(product);
                  const discount = Number(
                    product.discount_percentage || 0
                  );
                  const inWishlist = isInWishlist(product.id);

                  return (
                    <motion.article
                      className="shop-product-card"
                      key={product.id}
                      initial={{ opacity: 0, y: 25 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        delay: Math.min(index * 0.04, 0.3),
                      }}
                    >
                      <div className="shop-product-image-wrap">
                        <Link
                          to={`/product/${product.id}`}
                          className="shop-product-image"
                        >
                          {discount > 0 && (
                            <span className="shop-discount">
                              {Math.round(discount)}% OFF
                            </span>
                          )}

                          {image ? (
                            <img
                              src={image}
                              alt={product.name}
                              loading="lazy"
                            />
                          ) : (
                            <div className="shop-no-image">
                              ASARA
                            </div>
                          )}
                        </Link>

                        <button
                          type="button"
                          className={`shop-wishlist-btn ${
                            inWishlist ? "active" : ""
                          }`}
                          onClick={() => toggleWishlist(product)}
                          aria-label={
                            inWishlist
                              ? "Remove from wishlist"
                              : "Add to wishlist"
                          }
                          title={
                            inWishlist
                              ? "Remove from wishlist"
                              : "Add to wishlist"
                          }
                        >
                          <Heart
                            size={19}
                            fill={inWishlist ? "currentColor" : "none"}
                          />
                        </button>
                      </div>

                      <div className="shop-product-info">
                        <span className="shop-product-brand">
                          {product.brand || "ASARA COLLECTION"}
                        </span>

                        <Link to={`/product/${product.id}`}>
                          <h3>{product.name}</h3>
                        </Link>

                        <div className="shop-product-price">
                          <strong>{price(product.price)}</strong>

                          {product.original_price &&
                            Number(product.original_price) >
                              Number(product.price) && (
                              <del>
                                {price(product.original_price)}
                              </del>
                            )}
                        </div>

                        {product.variants?.length > 0 && (
                          <span className="shop-variant-note">
                            {product.variants.length} options available
                          </span>
                        )}

                        <Link
                          to={`/product/${product.id}`}
                          className="shop-view-product"
                        >
                          Explore Product
                          <span>↗</span>
                        </Link>
                      </div>
                    </motion.article>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
