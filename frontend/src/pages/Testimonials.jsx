

import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, ShoppingBag, Star } from "lucide-react";
import "./Testimonials.css";

const API_URL = "http://127.0.0.1:8000/api/testimonials/";

function Testimonials() {
  const navigate = useNavigate();

  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();

    const fetchTestimonials = async () => {
      try {
        const response = await fetch(API_URL, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error("Unable to load testimonials.");
        }

        const data = await response.json();

        setReviews(
          Array.isArray(data) ? data : data.results || []
        );
      } catch (err) {
        if (err.name !== "AbortError") {
          setError(err.message);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    };

    fetchTestimonials();

    return () => controller.abort();
  }, []);

  return (
    <main className="testimonials-page">

      {/* PAGE HEADER */}
      <section className="testimonials-heading">
        <div className="testimonials-top-actions">
          <button
            type="button"
            className="testimonial-back-btn"
            onClick={() => navigate(-1)}
          >
            <ArrowLeft size={16} />
            Back
          </button>

          <Link to="/shop" className="testimonial-shop-btn">
            <ShoppingBag size={15} />
            Continue Shopping
            <ArrowRight size={15} />
          </Link>
        </div>

        <span className="testimonials-eyebrow">
          THE ASARA EXPERIENCE
        </span>

        <h1>Words That Make Us Smile</h1>

        <p>
          Every beautiful home has a story. Discover the experiences
          shared by our customers.
        </p>

        <div className="testimonials-heading-line">
          <span />
          <Star size={13} />
          <span />
        </div>
      </section>

      {/* REVIEWS */}
      {loading ? (
        <div className="testimonials-message">
          <span className="testimonial-loader" />
          Loading experiences...
        </div>
      ) : error ? (
        <div className="testimonials-message testimonial-error">
          {error}
        </div>
      ) : reviews.length === 0 ? (
        <div className="testimonials-empty">
          <div className="testimonials-empty-icon">
            <Star size={25} />
          </div>

          <h2>Every Story Matters</h2>

          <p>
            Customer stories will appear here soon.
            We look forward to sharing their experiences.
          </p>

          <Link to="/shop" className="testimonial-shop-btn">
            Explore Collection
            <ArrowRight size={15} />
          </Link>
        </div>
      ) : (
        <section className="testimonials-content">

          <div className="testimonials-grid">
            {reviews.map((review) => (
              <article
                className="testimonial-card"
                key={review.id}
              >

                {/* CUSTOMER NAME FIRST */}
                <div className="testimonial-customer">
                  {review.customer_photo ? (
                    <img
                      src={review.customer_photo}
                      alt={review.customer_name}
                      className="testimonial-avatar-image"
                    />
                  ) : (
                    <div className="testimonial-avatar">
                      {review.customer_name?.charAt(0)?.toUpperCase()}
                    </div>
                  )}

                  <div className="testimonial-customer-info">
                    <h3>{review.customer_name}</h3>
                    <span>
                      {review.designation || "ASARA Customer"}
                    </span>
                  </div>
                </div>

                {/* STARS SECOND */}
                <div
                  className="testimonial-stars"
                  aria-label={`${review.rating} out of 5 stars`}
                >
                  {Array.from({ length: 5 }, (_, index) => (
                    <Star
                      key={index}
                      size={15}
                      fill={
                        index < review.rating
                          ? "currentColor"
                          : "none"
                      }
                    />
                  ))}
                </div>

                {/* FEEDBACK THIRD */}
                <p className="testimonial-message">
                  “{review.message}”
                </p>

                <div className="testimonial-card-bottom">
                  <span>THE ASARA EXPERIENCE</span>
                  <span className="testimonial-quote-mark">”</span>
                </div>

              </article>
            ))}
          </div>

          {/* BOTTOM SHOPPING ACTION */}
          <div className="testimonials-bottom-action">
            <p>Find something beautiful for your home.</p>

            <Link to="/shop" className="testimonial-shop-btn">
              Continue Shopping
              <ArrowRight size={15} />
            </Link>
          </div>

        </section>
      )}

    </main>
  );
}

export default Testimonials;
