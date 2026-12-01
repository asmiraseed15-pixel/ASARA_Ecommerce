

import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  Mail,
  MapPin,
  Send,
  MessageCircle,
  CheckCircle2,
  AlertCircle,
  Clock3,
  ShoppingBag,
} from "lucide-react";

import "./Contact.css";

const API_URL = "http://127.0.0.1:8000/api/core/contact/";

const initialForm = {
  name: "",
  email: "",
  phone: "",
  subject: "general",
  message: "",
};

const subjects = [
  { value: "general", label: "General Enquiry" },
  { value: "product", label: "Product Enquiry" },
  { value: "order", label: "Order Support" },
  { value: "payment", label: "Payment Support" },
  { value: "delivery", label: "Delivery Enquiry" },
  { value: "return", label: "Return / Refund" },
  { value: "other", label: "Other" },
];

export default function Contact() {
  const navigate = useNavigate();

  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(false);
  const [response, setResponse] = useState(null);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setLoading(true);
    setResponse(null);

    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (data.saved) {
        setForm(initialForm);

        setResponse({
          type: data.email_sent ? "success" : "warning",
          message: data.message,
          enquiryId: data.enquiry_id,
        });
      } else {
        const errorMessages = data.errors
          ? Object.values(data.errors).flat().join(" ")
          : data.message || "Unable to submit your enquiry.";

        setResponse({
          type: "error",
          message: errorMessages,
        });
      }
    } catch (error) {
      setResponse({
        type: "error",
        message:
          "Unable to connect to ASARA. Please try again later.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="asara-contact">

      {/* NAVIGATION */}
      <div className="contact-navigation">
        <button
          type="button"
          className="contact-back-button"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={16} />
          Back
        </button>

        <Link to="/shop" className="contact-shopping-link">
          <ShoppingBag size={15} />
          Continue Shopping
        </Link>
      </div>

      {/* COMPACT HERO WITH INTERIOR IMAGE */}
      <section className="contact-hero">

        <motion.div
          className="contact-hero-content"
          initial={{ opacity: 0, x: -35 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.8 }}
        >
          <span className="contact-eyebrow">
            WE WOULD LOVE TO HEAR FROM YOU
          </span>

          <h1>
            Let's Start a
            <br />
            <em>Conversation.</em>
          </h1>

          <p>
            Have a question about our collections or need
            assistance with an order? We are here to help
            make your ASARA experience special.
          </p>

          <span className="contact-hero-line" />

          <Link to="/shop" className="contact-hero-button">
            Explore Collection
            <ArrowRight size={15} />
          </Link>
        </motion.div>

        <motion.div
          className="contact-hero-image"
          initial={{ opacity: 0, scale: 0.92, x: 25 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          transition={{ duration: 1, delay: 0.2 }}
        >
          <img
            src="https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1100&q=85"
            alt="Elegant luxury living room interior"
          />

          <div className="contact-image-caption">
            <span>THE ART OF LIVING</span>
            <p>Spaces made with meaning.</p>
          </div>

          <div className="contact-image-decoration">
            ASARA
          </div>
        </motion.div>

      </section>

      {/* INTRO */}
      <section className="contact-intro">
        <div>
          <span className="contact-eyebrow">
            GET IN TOUCH
          </span>

          <h2>
            We are always happy to connect.
          </h2>
        </div>

        <p>
          Every beautiful space begins with a conversation.
          Tell us what you are looking for and our team
          will get back to you.
        </p>
      </section>

      {/* CONTACT CONTENT */}
      <section className="contact-main">

        {/* CONTACT INFORMATION */}
        <motion.aside
          className="contact-information"
          initial={{ opacity: 0, x: -25 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <span className="contact-eyebrow">
            CONTACT INFORMATION
          </span>

          <h2>
            We're just
            <br />
            a message away.
          </h2>

          <p className="contact-info-description">
            Reach out to us for product details,
            order assistance and anything related
            to your ASARA experience.
          </p>

          <div className="contact-info-item">
            <span className="contact-info-icon">
              <Mail size={19} />
            </span>

            <div>
              <small>Email Us</small>
              <a href="mailto:hello@asara.com">
                hello@asara.com
              </a>
            </div>
          </div>

          <div className="contact-info-item">
            <span className="contact-info-icon">
              <MessageCircle size={19} />
            </span>

            <div>
              <small>Customer Support</small>
              <span>Send us your enquiry</span>
            </div>
          </div>

          <div className="contact-info-item">
            <span className="contact-info-icon">
              <Clock3 size={19} />
            </span>

            <div>
              <small>Response Time</small>
              <span>We will get back to you soon</span>
            </div>
          </div>

          <div className="contact-info-note">
            <MapPin size={17} />

            <span>
              Made with care. Designed for thoughtful living.
            </span>
          </div>
        </motion.aside>

        {/* CONTACT FORM */}
        <motion.div
          className="contact-form-card"
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <div className="contact-form-heading">
            <span className="contact-eyebrow">
              SEND US A MESSAGE
            </span>

            <h2>How can we help you?</h2>

            <p>
              Fill in the details below and our team
              will be happy to assist you.
            </p>
          </div>

          {/* API RESPONSE */}
          {response && (
            <div
              className={`contact-response contact-response-${response.type}`}
              role="status"
            >
              {response.type === "success" ? (
                <CheckCircle2 size={19} />
              ) : (
                <AlertCircle size={19} />
              )}

              <div>
                <p>{response.message}</p>

                {response.enquiryId && (
                  <small>
                    Enquiry Reference: #{response.enquiryId}
                  </small>
                )}
              </div>
            </div>
          )}

          {/* FORM */}
          <form
            className="contact-form"
            onSubmit={handleSubmit}
          >

            <div className="contact-form-row">

              <div className="contact-field">
                <label htmlFor="contact-name">
                  Full Name *
                </label>

                <input
                  id="contact-name"
                  type="text"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Your full name"
                  minLength={2}
                  maxLength={150}
                  autoComplete="name"
                  required
                />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-email">
                  Email Address *
                </label>

                <input
                  id="contact-email"
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  autoComplete="email"
                  required
                />
              </div>

            </div>

            <div className="contact-form-row">

              <div className="contact-field">
                <label htmlFor="contact-phone">
                  Phone Number
                </label>

                <input
                  id="contact-phone"
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="Your phone number"
                  maxLength={20}
                  autoComplete="tel"
                />
              </div>

              <div className="contact-field">
                <label htmlFor="contact-subject">
                  Enquiry Subject *
                </label>

                <select
                  id="contact-subject"
                  name="subject"
                  value={form.subject}
                  onChange={handleChange}
                  required
                >
                  {subjects.map((subject) => (
                    <option
                      key={subject.value}
                      value={subject.value}
                    >
                      {subject.label}
                    </option>
                  ))}
                </select>
              </div>

            </div>

            <div className="contact-field">
              <label htmlFor="contact-message">
                Your Message *
              </label>

              <textarea
                id="contact-message"
                name="message"
                value={form.message}
                onChange={handleChange}
                placeholder="Tell us how we can help..."
                rows={6}
                minLength={10}
                required
              />
            </div>

            <button
              type="submit"
              className="contact-submit-button"
              disabled={loading}
            >
              {loading ? (
                "Sending..."
              ) : (
                <>
                  Send Message
                  <Send size={16} />
                </>
              )}
            </button>

            <span className="contact-form-privacy">
              Your details are used only to respond to your enquiry.
            </span>

          </form>
        </motion.div>

      </section>

      {/* BOTTOM CTA */}
      <section className="contact-bottom">

        <span className="contact-eyebrow">
          THE ASARA EXPERIENCE
        </span>

        <h2>
          Make your space
          <br />
          <em>feel like home.</em>
        </h2>

        <Link to="/shop" className="contact-bottom-link">
          Explore Our Collection
          <ArrowRight size={17} />
        </Link>

      </section>

      {/* BOTTOM NAVIGATION */}
      <div className="contact-bottom-navigation">

        <button
          type="button"
          className="contact-back-button"
          onClick={() => navigate(-1)}
        >
          <ArrowLeft size={16} />
          Back
        </button>

        <Link to="/shop" className="contact-shopping-link">
          Continue Shopping
          <ShoppingBag size={15} />
        </Link>

      </div>

    </main>
  );
}
