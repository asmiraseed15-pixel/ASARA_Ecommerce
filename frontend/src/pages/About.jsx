

import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";

import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  ArrowLeft,
  Sparkles,
  Heart,
  Gem,
  House,
  Star,
  Flower2,
  Orbit,
  Feather,
  Sun,
  ShoppingBag,
} from "lucide-react";

import "./About.css";

const API_URL = "http://127.0.0.1:8000/api/core/about/";

const fallbackData = {
  hero_eyebrow: "AN EXPRESSION OF ELEGANCE",
  hero_title: "A little more beauty.",
  hero_highlight: "A lot more meaning.",
  hero_description:
    "Discover thoughtfully curated pieces that bring elegance, comfort and meaning into your everyday life.",
  hero_image: null,

  story_eyebrow: "THE SOUL OF ASARA",
  story_title: "Not just what you own.",
  story_highlight: "It's how you live.",
  story_description:
    "At ASARA, we believe beautiful living begins with thoughtful choices. Every detail is selected to make your spaces feel more personal, meaningful and inspiring.",
  story_image: null,

  manifesto_title: "Elegance is in every detail.",
  manifesto_description:
    "We bring together timeless design, thoughtful selection and everyday functionality to create a more beautiful way of living.",

  final_title: "Make room for beautiful living.",
  final_description:
    "Find the pieces that make your everyday feel extraordinary.",
  final_button_text: "EXPLORE ASARA",
  final_button_link: "/shop",

  sections: [],
};

const revealUp = {
  hidden: { opacity: 0, y: 45 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.85,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const revealLeft = {
  hidden: { opacity: 0, x: -55 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 1,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const revealRight = {
  hidden: { opacity: 0, x: 55 },
  visible: {
    opacity: 1,
    x: 0,
    transition: {
      duration: 1,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

const sectionIcons = {
  story: Feather,
  category: House,
  value: Gem,
  promise: Heart,
  custom: Sparkles,
};

function SectionIcon({ type }) {
  const Icon = sectionIcons[type] || Sparkles;

  return <Icon size={23} strokeWidth={1.35} />;
}

function SectionLink({ section }) {
  if (!section.button_link) return null;

  const isExternal = section.button_link.startsWith("http");

  return (
    <Link
      to={isExternal ? "#" : section.button_link}
      onClick={
        isExternal
          ? (event) => {
              event.preventDefault();

              window.open(
                section.button_link,
                "_blank",
                "noopener,noreferrer"
              );
            }
          : undefined
      }
      className="about-section-link"
    >
      {section.button_text || "DISCOVER MORE"}
      <ArrowUpRight size={17} />
    </Link>
  );
}

function FloatingDecorations() {
  return (
    <div className="about-floating-decor" aria-hidden="true">

      <motion.div
        className="about-orbit about-orbit-one"
        animate={{ rotate: 360 }}
        transition={{
          duration: 38,
          repeat: Infinity,
          ease: "linear",
        }}
      >
        <span />
      </motion.div>

      <motion.div
        className="about-orbit about-orbit-two"
        animate={{ rotate: -360 }}
        transition={{
          duration: 48,
          repeat: Infinity,
          ease: "linear",
        }}
      >
        <span />
      </motion.div>

      <motion.div
        className="about-floating-star about-star-one"
        animate={{
          y: [0, -13, 0],
          rotate: [0, 15, 0],
        }}
        transition={{
          duration: 5,
          repeat: Infinity,
        }}
      >
        <Sparkles />
      </motion.div>

      <motion.div
        className="about-floating-star about-star-two"
        animate={{
          y: [0, 12, 0],
          rotate: [0, -15, 0],
        }}
        transition={{
          duration: 6,
          repeat: Infinity,
        }}
      >
        <Gem />
      </motion.div>

      <motion.div
        className="about-floating-star about-star-three"
        animate={{ y: [0, -10, 0] }}
        transition={{
          duration: 4.5,
          repeat: Infinity,
        }}
      >
        <Star />
      </motion.div>

    </div>
  );
}

function AboutSectionCard({ section, index }) {
  const reverse = index % 2 !== 0;

  return (
    <motion.article
      className={`about-editorial-card ${reverse ? "reverse" : ""}`}
      variants={revealUp}
      initial="hidden"
      whileInView="visible"
      viewport={{
        once: true,
        amount: 0.18,
      }}
    >

      <div className="about-editorial-image-wrap">

        {section.image ? (
          <motion.img
            src={section.image}
            alt={section.title}
            className="about-editorial-image"
            whileHover={{ scale: 1.045 }}
            transition={{ duration: 0.8 }}
          />
        ) : (
          <div className="about-editorial-image-placeholder">
            <SectionIcon type={section.section_type} />
            <span>ASARA</span>
          </div>
        )}

        {section.secondary_image && (
          <motion.img
            src={section.secondary_image}
            alt={`${section.title} detail`}
            className="about-editorial-secondary-image"
            initial={{
              opacity: 0,
              y: 25,
            }}
            whileInView={{
              opacity: 1,
              y: 0,
            }}
            viewport={{ once: true }}
            transition={{
              delay: 0.3,
              duration: 0.8,
            }}
          />
        )}

        <span className="about-image-index">
          0{index + 1}
        </span>

      </div>

      <div className="about-editorial-content">

        <div className="about-section-icon">
          <SectionIcon type={section.section_type} />
        </div>

        {section.eyebrow && (
          <span className="about-eyebrow">
            {section.eyebrow}
          </span>
        )}

        <h2>
          {section.title}

          {section.subtitle && (
            <span>{section.subtitle}</span>
          )}
        </h2>

        {section.description && (
          <p>{section.description}</p>
        )}

        <SectionLink section={section} />

      </div>

    </motion.article>
  );
}

export default function About() {

  const navigate = useNavigate();

  const [about, setAbout] = useState(fallbackData);
  const [loading, setLoading] = useState(true);
  const [apiError, setApiError] = useState(false);

  const shouldReduceMotion = useReducedMotion();

  // BACK BUTTON
  const handleBack = () => {
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  // FETCH ABOUT PAGE FROM DJANGO API
  useEffect(() => {
    const controller = new AbortController();

    const fetchAbout = async () => {
      try {
        const response = await fetch(API_URL, {
          method: "GET",
          headers: {
            Accept: "application/json",
          },
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Unable to load About page");
        }

        const result = await response.json();

        if (result.success && result.data) {
          setAbout({
            ...fallbackData,
            ...result.data,

            sections: Array.isArray(result.data.sections)
              ? result.data.sections
              : [],
          });

          setApiError(false);
        }
      } catch (error) {
        if (error.name !== "AbortError") {
          console.error("About API Error:", error);
          setApiError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchAbout();

    return () => controller.abort();
  }, []);

  const motionProps = shouldReduceMotion
    ? {}
    : {
        initial: "hidden",
        whileInView: "visible",
        viewport: {
          once: true,
          amount: 0.2,
        },
        variants: revealUp,
      };

  return (
    <main className="asara-about-page">

      {/* =========================================
          HERO — CINEMATIC BRAND INTRODUCTION
      ========================================= */}

      <section className="about-hero">

        {about.hero_image && (
          <div className="about-hero-background">
            <img
              src={about.hero_image}
              alt="ASARA luxury living collection"
              fetchPriority="high"
            />
          </div>
        )}

        <div className="about-hero-overlay" />

        <FloatingDecorations />

        <div className="about-hero-content">

          {/* BACK BUTTON */}

          <button
            type="button"
            className="about-back-button"
            onClick={handleBack}
          >
            <ArrowLeft size={17} />
            <span>BACK</span>
          </button>

          <motion.div
            className="about-hero-eyebrow"
            initial={
              shouldReduceMotion
                ? false
                : { opacity: 0, y: 20 }
            }
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 1,
              delay: 0.2,
            }}
          >
            <span />

            {about.hero_eyebrow}

            <span />
          </motion.div>

          <motion.h1
            initial={
              shouldReduceMotion
                ? false
                : { opacity: 0, y: 45 }
            }
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 1.1,
              delay: 0.35,
              ease: [0.22, 1, 0.36, 1],
            }}
          >
            {about.hero_title}

            <em>{about.hero_highlight}</em>
          </motion.h1>

          <motion.p
            className="about-hero-description"
            initial={
              shouldReduceMotion
                ? false
                : { opacity: 0, y: 25 }
            }
            animate={{
              opacity: 1,
              y: 0,
            }}
            transition={{
              duration: 1,
              delay: 0.65,
            }}
          >
            {about.hero_description}
          </motion.p>

          <motion.div
            className="about-hero-actions"
            initial={
              shouldReduceMotion
                ? false
                : { opacity: 0 }
            }
            animate={{ opacity: 1 }}
            transition={{
              duration: 1,
              delay: 0.9,
            }}
          >
            <Link
              to="/shop"
              className="about-primary-button"
            >
              DISCOVER ASARA
              <ArrowUpRight size={18} />
            </Link>
          </motion.div>

        </div>

        <motion.div
          className="about-hero-bottom"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.3 }}
        >
          <span>
            EST. WITH A LOVE FOR BEAUTIFUL LIVING
          </span>

          <motion.div
            className="about-scroll-indicator"
            animate={
              shouldReduceMotion
                ? {}
                : { y: [0, 8, 0] }
            }
            transition={{
              duration: 1.8,
              repeat: Infinity,
            }}
          >
            <ArrowDown size={19} />
          </motion.div>

          <span>SCROLL TO EXPLORE</span>
        </motion.div>

        <div className="about-hero-number">
          01 / 04
        </div>

      </section>


      {/* =========================================
          BRAND INTRO — EDITORIAL STORY
      ========================================= */}

      <section className="about-story-section">

        <div className="about-story-topline">
          <span>THE WORLD OF ASARA</span>
          <span>DESIGNED FOR THE WAY YOU LIVE</span>
        </div>

        <div className="about-story-grid">

          <motion.div
            className="about-story-image-area"
            initial={
              shouldReduceMotion ? false : "hidden"
            }
            whileInView="visible"
            viewport={{
              once: true,
              amount: 0.2,
            }}
            variants={revealLeft}
          >

            <div className="about-story-image-frame">

              {about.story_image ? (
                <img
                  src={about.story_image}
                  alt="The soul of ASARA"
                  loading="lazy"
                />
              ) : (
                <div className="about-story-image-placeholder">
                  <House size={45} strokeWidth={1} />
                  <span>THE ART OF LIVING</span>
                </div>
              )}

            </div>

            <div className="about-story-image-caption">
              <span>01</span>
              <span>
                THOUGHTFULLY CHOSEN. BEAUTIFULLY LIVED.
              </span>
            </div>

            <motion.div
              className="about-story-floating-stamp"
              animate={
                shouldReduceMotion
                  ? {}
                  : { rotate: 360 }
              }
              transition={{
                duration: 30,
                repeat: Infinity,
                ease: "linear",
              }}
            >
              <div>
                <Sparkles size={23} />
                <span>BEAUTY IN EVERY DETAIL</span>
              </div>
            </motion.div>

          </motion.div>


          <motion.div
            className="about-story-content"
            initial={
              shouldReduceMotion ? false : "hidden"
            }
            whileInView="visible"
            viewport={{
              once: true,
              amount: 0.2,
            }}
            variants={revealRight}
          >

            <span className="about-eyebrow">
              {about.story_eyebrow}
            </span>

            <div className="about-story-heading">
              <h2>{about.story_title}</h2>

              <h2 className="about-script-heading">
                {about.story_highlight}
              </h2>
            </div>

            <div className="about-story-divider">
              <span />
              <Sparkles size={16} />
              <span />
            </div>

            <p>{about.story_description}</p>

            <div className="about-story-signature">
              <span>With love,</span>
              <strong>ASARA</strong>
            </div>

            <Link
              to="/shop"
              className="about-text-link"
            >
              EXPLORE OUR WORLD
              <ArrowUpRight size={17} />
            </Link>

          </motion.div>

        </div>

      </section>


      {/* =========================================
          BRAND VALUES — THREE PILLARS
      ========================================= */}

      <section className="about-values-section">

        <motion.div
          className="about-section-heading"
          {...motionProps}
        >

          <span className="about-eyebrow">
            A PHILOSOPHY OF BEAUTIFUL LIVING
          </span>

          <h2>
            More than things.
            <em> A feeling.</em>
          </h2>

          <p>
            We believe that the little details make the biggest difference.
            Every choice should feel considered, every space should tell
            a story, and every day deserves a touch of beauty.
          </p>

        </motion.div>

        <div className="about-values-grid">

          <motion.div
            className="about-value-item"
            variants={revealUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
          >

            <div className="about-value-icon">
              <Gem />
            </div>

            <span>01 — OUR BELIEF</span>

            <h3>Timeless Elegance</h3>

            <p>
              Beyond passing trends, we celebrate the beauty of
              thoughtful design and timeless appeal.
            </p>

          </motion.div>


          <motion.div
            className="about-value-item"
            variants={revealUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ delay: 0.25 }}
          >

            <div className="about-value-icon">
              <Heart />
            </div>

            <span>02 — OUR PROMISE</span>

            <h3>Meaningful Choices</h3>

            <p>
              We believe the things you bring into your life should
              reflect your personality and everyday needs.
            </p>

          </motion.div>


          <motion.div
            className="about-value-item"
            variants={revealUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            transition={{ delay: 0.4 }}
          >

            <div className="about-value-icon">
              <Sun />
            </div>

            <span>03 — OUR VISION</span>

            <h3>Beautiful Living</h3>

            <p>
              From ordinary moments to special occasions, we want
              to make everyday living feel a little more beautiful.
            </p>

          </motion.div>

        </div>

      </section>


      {/* =========================================
          DYNAMIC SECTIONS — DJANGO ADMIN
      ========================================= */}

      {about.sections?.length > 0 && (
        <section className="about-editorial-section">

          <div className="about-editorial-heading">

            <span className="about-eyebrow">
              THE ASARA EXPERIENCE
            </span>

            <h2>
              Discover what makes
              <em> us, us.</em>
            </h2>

          </div>

          <div className="about-editorial-list">

            {about.sections.map((section, index) => (
              <AboutSectionCard
                key={section.id}
                section={section}
                index={index}
              />
            ))}

          </div>

        </section>
      )}


      {/* =========================================
          MANIFESTO — BRAND STATEMENT
      ========================================= */}

      <section className="about-manifesto-section">

        <div className="about-manifesto-decoration">

          <motion.div
            animate={
              shouldReduceMotion
                ? {}
                : { rotate: 360 }
            }
            transition={{
              duration: 45,
              repeat: Infinity,
              ease: "linear",
            }}
          >
            <Orbit size={170} strokeWidth={0.45} />
          </motion.div>

        </div>

        <motion.div
          className="about-manifesto-content"
          initial={
            shouldReduceMotion ? false : "hidden"
          }
          whileInView="visible"
          viewport={{
            once: true,
            amount: 0.3,
          }}
          variants={revealUp}
        >

          <span className="about-eyebrow">
            A NOTE FROM ASARA
          </span>

          <Sparkles
            className="about-manifesto-sparkle"
            size={30}
          />

          <h2>{about.manifesto_title}</h2>

          <div className="about-manifesto-line" />

          <p>{about.manifesto_description}</p>

          <span className="about-manifesto-signature">
            THE ASARA PHILOSOPHY
          </span>

        </motion.div>

        <div className="about-manifesto-corner">
          <Flower2 size={85} strokeWidth={0.55} />
        </div>

      </section>


      {/* =========================================
          FINAL CTA — CONTINUE SHOPPING
      ========================================= */}

      <section className="about-final-section">

        <div className="about-final-background">
          <div className="about-final-glow" />
          <div className="about-final-circle circle-one" />
          <div className="about-final-circle circle-two" />
        </div>

        <motion.div
          className="about-final-content"
          initial={
            shouldReduceMotion ? false : "hidden"
          }
          whileInView="visible"
          viewport={{
            once: true,
            amount: 0.3,
          }}
          variants={revealUp}
        >

          <div className="about-final-icon">
            <ShoppingBag
              size={25}
              strokeWidth={1.3}
            />
          </div>

          <span className="about-eyebrow">
            YOUR WORLD. YOUR ASARA.
          </span>

          <h2>{about.final_title}</h2>

          <p>{about.final_description}</p>

          {/* CONTINUE SHOPPING BUTTON */}

          <div className="about-final-actions">

            <Link
              to="/shop"
              className="about-final-button"
            >
              <span>CONTINUE SHOPPING</span>
              <ArrowRight size={18} />
            </Link>

          </div>

          <span className="about-final-footnote">
            CURATED WITH CARE · CREATED FOR LIVING
          </span>

        </motion.div>

      </section>


      {/* =========================================
          API LOADING INDICATOR
      ========================================= */}

      {loading && (
        <div
          className="about-loading-indicator"
          aria-live="polite"
        >
          <span />
          <span />
          <span />
        </div>
      )}


      {/* =========================================
          API ERROR MESSAGE
      ========================================= */}

      {apiError && (
        <div className="about-api-note">
          Showing brand content while the latest page
          content is unavailable.
        </div>
      )}

    </main>
  );
}
