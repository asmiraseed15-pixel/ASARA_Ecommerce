

import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  Search,
  BookOpen,
  CalendarDays,
  Clock3,
  Sparkles,
  X,
} from "lucide-react";

import "./Blogs.css";

const BLOG_API = "http://127.0.0.1:8000/api/blogs/";
const CATEGORY_API = "http://127.0.0.1:8000/api/blogs/categories/";
const BACKEND_URL = "http://127.0.0.1:8000";

/* =========================================
   HELPERS
========================================= */

function imageUrl(path) {
  if (!path) return "";

  if (path.startsWith("http")) {
    return path;
  }

  return `${BACKEND_URL}${path.startsWith("/") ? "" : "/"}${path}`;
}

function formatDate(value) {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function getReadingTime(content = "") {
  const words = content.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

function getList(data) {
  if (Array.isArray(data)) {
    return data;
  }

  if (Array.isArray(data?.results)) {
    return data.results;
  }

  return [];
}

/* =========================================
   BLOG PAGE
========================================= */

export default function Blogs() {
  const navigate = useNavigate();

  const [blogs, setBlogs] = useState([]);
  const [categories, setCategories] = useState([]);

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  /* =========================================
     FETCH BLOGS AND CATEGORIES
  ========================================= */

  useEffect(() => {
    const controller = new AbortController();

    async function loadBlogs() {
      try {
        setLoading(true);
        setError("");

        const blogResponse = await fetch(BLOG_API, {
          signal: controller.signal,
        });

        if (!blogResponse.ok) {
          throw new Error(
            `Blog API error: ${blogResponse.status} ${blogResponse.statusText}`
          );
        }

        const blogData = await blogResponse.json();
        const blogList = getList(blogData);

        setBlogs(blogList);

        try {
          const categoryResponse = await fetch(CATEGORY_API, {
            signal: controller.signal,
          });

          if (categoryResponse.ok) {
            const categoryData = await categoryResponse.json();
            setCategories(getList(categoryData));
          } else {
            console.warn(
              "Category API unavailable:",
              categoryResponse.status
            );
            setCategories([]);
          }
        } catch (categoryError) {
          if (categoryError.name !== "AbortError") {
            console.warn("Category API error:", categoryError);
          }
        }
      } catch (err) {
        if (err.name !== "AbortError") {
          console.error("Blog loading error:", err);
          setError(err.message || "Unable to load blog posts.");
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadBlogs();

    return () => controller.abort();
  }, []);

  /* =========================================
     FEATURED BLOG
  ========================================= */

  const featuredBlog = useMemo(() => {
    return blogs.find((blog) => blog.is_featured) || blogs[0] || null;
  }, [blogs]);

  /* =========================================
     FILTER BLOGS
  ========================================= */

  const filteredBlogs = useMemo(() => {
    let result = [...blogs];

    if (selectedCategory !== "all") {
      result = result.filter(
        (blog) => blog.category_slug === selectedCategory
      );
    }

    if (search.trim()) {
      const query = search.toLowerCase().trim();

      result = result.filter((blog) =>
        [
          blog.title,
          blog.excerpt,
          blog.author,
          blog.category_name,
        ]
          .filter(Boolean)
          .some((value) =>
            String(value).toLowerCase().includes(query)
          )
      );
    }

    return result;
  }, [blogs, selectedCategory, search]);

  /* =========================================
     VISIBLE BLOGS
  ========================================= */

  const visibleBlogs =
    selectedCategory === "all" && !search.trim()
      ? filteredBlogs.filter(
          (blog) => blog.id !== featuredBlog?.id
        )
      : filteredBlogs;

  /* =========================================
     RENDER
  ========================================= */

  return (
    <main className="asara-blogs">

      {/* PAGE NAVIGATION */}

      <div className="blogs-navigation">
        <button
          type="button"
          className="blogs-back-button"
          onClick={() => navigate(-1)}
        >
          ← Back
        </button>

        <Link to="/shop" className="blogs-continue-button">
          Continue Shopping
          <ArrowUpRight size={17} />
        </Link>
      </div>

      {/* HERO */}

      <section className="blogs-hero">
        <div className="blogs-hero-orb blogs-orb-one" />
        <div className="blogs-hero-orb blogs-orb-two" />

        <motion.div
          className="blogs-hero-content"
          initial={{ opacity: 0, y: 35 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
        >
          <span className="blogs-eyebrow">
            <Sparkles size={14} />
            THE ASARA JOURNAL
          </span>

          <h1>
            Stories for
            <br />
            <span>beautiful living.</span>
          </h1>

          <p>
            A collection of thoughtful ideas, timeless inspiration
            and little details that make a house feel like home.
          </p>

          <div className="blogs-hero-bottom">
            <span>DESIGN · LIFESTYLE · INSPIRATION</span>
            <BookOpen size={21} />
          </div>
        </motion.div>

        <div className="blogs-hero-decoration">
          <span>LIVE</span>
          <span>BEAUTIFULLY</span>
          <span>EVERY DAY</span>
        </div>
      </section>

      {/* INTRODUCTION */}

      <section className="blogs-intro">
        <div>
          <span className="blogs-section-label">
            A LITTLE INSPIRATION
          </span>

          <h2>
            The art of living
            <br />
            <em>with intention.</em>
          </h2>
        </div>

        <p>
          Discover ideas that celebrate meaningful spaces,
          thoughtful choices and the beauty of everyday living.
          Welcome to our world of inspiration.
        </p>
      </section>

      {/* FEATURED ARTICLE */}

      {!loading &&
        !error &&
        featuredBlog &&
        selectedCategory === "all" &&
        !search.trim() && (
          <section className="blogs-featured-section">

            <div className="blogs-section-heading">
              <span className="blogs-section-label">
                EDITOR'S SELECTION
              </span>

              <span className="blogs-heading-line" />

              <span className="blogs-small-count">
                01 / FEATURED
              </span>
            </div>

            <motion.article
              className="blogs-featured-card"
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <Link
                to={`/blogs/${featuredBlog.slug}`}
                className="blogs-featured-image"
              >
                {featuredBlog.cover_image ? (
                  <img
                    src={imageUrl(featuredBlog.cover_image)}
                    alt={featuredBlog.title}
                  />
                ) : (
                  <div className="blogs-image-placeholder">
                    ASARA JOURNAL
                  </div>
                )}

                <span className="blogs-featured-tag">
                  <Sparkles size={14} />
                  FEATURED STORY
                </span>
              </Link>

              <div className="blogs-featured-info">
                <span className="blogs-category-text">
                  {featuredBlog.category_name || "ASARA JOURNAL"}
                </span>

                <h2>{featuredBlog.title}</h2>

                <p>{featuredBlog.excerpt}</p>

                <div className="blogs-meta">
                  <span>{featuredBlog.author}</span>
                  <span>·</span>
                  <span>{formatDate(featuredBlog.published_at)}</span>
                </div>

                <Link
                  to={`/blogs/${featuredBlog.slug}`}
                  className="blogs-read-link"
                >
                  Read the story
                  <ArrowUpRight size={18} />
                </Link>
              </div>
            </motion.article>
          </section>
        )}

      {/* JOURNAL COLLECTION */}

      <section className="blogs-collection">

        <div className="blogs-section-heading">
          <div>
            <span className="blogs-section-label">
              EXPLORE OUR STORIES
            </span>

            <h2>From our journal</h2>
          </div>

          <span className="blogs-collection-note">
            IDEAS TO INSPIRE YOUR EVERYDAY
          </span>
        </div>

        {/* SEARCH */}

        <div className="blogs-toolbar">
          <div className="blogs-search">
            <Search size={18} />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Find a story..."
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

          <span className="blogs-result-count">
            {filteredBlogs.length} STORIES
          </span>
        </div>

        {/* CATEGORY FILTERS */}

        <div className="blogs-category-list">

          <button
            type="button"
            className={selectedCategory === "all" ? "active" : ""}
            onClick={() => setSelectedCategory("all")}
          >
            All Stories
          </button>

          {categories.map((category) => (
            <button
              type="button"
              key={category.id}
              className={
                selectedCategory === category.slug ? "active" : ""
              }
              onClick={() => setSelectedCategory(category.slug)}
            >
              {category.name}
            </button>
          ))}

        </div>

        {/* LOADING */}

        {loading && (
          <div className="blogs-message">
            <div className="blogs-loader" />
            <p>Gathering beautiful stories...</p>
          </div>
        )}

        {/* ERROR */}

        {!loading && error && (
          <div className="blogs-message blogs-error">
            <h3>Our journal is taking a little break.</h3>

            <p>{error}</p>

            <button
              type="button"
              onClick={() => window.location.reload()}
            >
              Try Again
            </button>
          </div>
        )}

        {/* EMPTY */}

        {!loading && !error && visibleBlogs.length === 0 && (
          <div className="blogs-message">
            <BookOpen size={35} />

            <h3>No stories found</h3>

            <p>
              Try another category or search term.
            </p>
          </div>
        )}

        {/* BLOG GRID */}

        {!loading && !error && visibleBlogs.length > 0 && (
          <div className="blogs-grid">

            {visibleBlogs.map((blog, index) => (
              <motion.article
                className="blogs-card"
                key={blog.id}
                initial={{ opacity: 0, y: 25 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.12 }}
                transition={{
                  delay: Math.min(index * 0.06, 0.3),
                }}
              >

                <Link
                  to={`/blogs/${blog.slug}`}
                  className="blogs-card-image"
                >
                  {blog.cover_image ? (
                    <img
                      src={imageUrl(blog.cover_image)}
                      alt={blog.title}
                      loading="lazy"
                    />
                  ) : (
                    <div className="blogs-image-placeholder">
                      ASARA
                    </div>
                  )}

                  <span className="blogs-image-arrow">
                    <ArrowUpRight size={19} />
                  </span>
                </Link>

                <div className="blogs-card-info">

                  <span className="blogs-category-text">
                    {blog.category_name || "ASARA JOURNAL"}
                  </span>

                  <Link to={`/blogs/${blog.slug}`}>
                    <h3>{blog.title}</h3>
                  </Link>

                  <p>{blog.excerpt}</p>

                  <div className="blogs-card-meta">

                    <span>
                      <CalendarDays size={14} />
                      {formatDate(blog.published_at)}
                    </span>

                    <span>
                      <Clock3 size={14} />
                      {getReadingTime(blog.content)} min read
                    </span>

                  </div>

                  <Link
                    to={`/blogs/${blog.slug}`}
                    className="blogs-card-read"
                  >
                    Explore story
                    <ArrowUpRight size={16} />
                  </Link>

                </div>
              </motion.article>
            ))}

          </div>
        )}

      </section>

      {/* CLOSING BANNER */}

      <section className="blogs-closing">

        <span>THE ASARA PHILOSOPHY</span>

        <h2>
          Make space for
          <br />
          <em>what matters.</em>
        </h2>

        <p>
          Thoughtful spaces. Meaningful details.
          Beautiful everyday moments.
        </p>

        <Link to="/shop">
          Explore the collection
          <ArrowUpRight size={18} />
        </Link>

      </section>

      {/* BOTTOM CONTINUE SHOPPING */}

      <div className="blogs-bottom-navigation">
        <Link to="/shop" className="blogs-continue-button">
          Continue Shopping
          <ArrowUpRight size={17} />
        </Link>
      </div>

    </main>
  );
}
