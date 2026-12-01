import { motion } from "framer-motion";
import {
  Mail,
  Phone,
  MapPin,
  ArrowUpRight,
  Heart,
} from "lucide-react";

import "./Footer.css";

const socialLinks = [
  {
    name: "Instagram",
    short: "IG",
    url: "https://www.instagram.com/",
  },
  {
    name: "Facebook",
    short: "FB",
    url: "https://www.facebook.com/",
  },
  {
    name: "YouTube",
    short: "YT",
    url: "https://www.youtube.com/",
  },
  {
    name: "Pinterest",
    short: "PIN",
    url: "https://www.pinterest.com/",
  },
  {
    name: "LinkedIn",
    short: "IN",
    url: "https://www.linkedin.com/",
  },
];

function Footer() {
  return (
    <footer className="asara-footer">

      {/* NEWSLETTER */}
      <div className="footer-newsletter">

        <div>
          <span className="footer-eyebrow">
            THE ASARA LETTER
          </span>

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

        <a href="/contact" className="newsletter-link">
          Stay Connected
          <ArrowUpRight size={19} />
        </a>

      </div>

      {/* FOOTER MAIN */}
      <div className="footer-main">

        {/* BRAND */}
        <div className="footer-brand-column">

          <a href="/" className="footer-logo">
            <span className="footer-logo-mark">A</span>

            <span>
              <strong>ASARA</strong>
              <small>LIVE BEAUTIFULLY.</small>
            </span>
          </a>

          <p className="footer-brand-description">
            Bringing together furniture, appliances,
            electronics and lifestyle essentials for
            beautiful everyday living.
          </p>

          <h4 className="footer-social-heading">
            FOLLOW OUR JOURNEY
          </h4>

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

        {/* SHOP */}
        <div className="footer-column">

          <h3>Explore</h3>

          <a href="/">Home</a>
          <a href="/shop">All Collections</a>
          <a href="/shop?category=furniture">Furniture</a>
          <a href="/shop?category=electronics">Electronics</a>
          <a href="/shop?category=home-appliances">Home Appliances</a>
          <a href="/shop?category=kitchen-dining">Kitchen & Dining</a>

        </div>

        {/* INFORMATION */}
        <div className="footer-column">

          <h3>About ASARA</h3>

          <a href="/about">Our Story</a>
          <a href="/blog">Journal</a>
          <a href="/testimonials">Customer Stories</a>
          <a href="/contact">Contact Us</a>

        </div>

        {/* CUSTOMER CARE */}
        <div className="footer-column">

          <h3>Customer Care</h3>

          <a href="/faq">FAQs</a>
          <a href="/shipping-policy">Shipping Policy</a>
          <a href="/return-policy">Returns & Refunds</a>
          <a href="/privacy-policy">Privacy Policy</a>
          <a href="/terms">Terms & Conditions</a>

        </div>

        {/* CONTACT */}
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

      {/* BOTTOM */}
      <div className="footer-bottom">

        <p>
          © {new Date().getFullYear()} ASARA.
          All rights reserved.
        </p>

        <p className="footer-made">
          Made with <Heart size={14} /> for beautiful living.
        </p>

        <div className="footer-bottom-links">
          <a href="/privacy-policy">Privacy</a>
          <a href="/terms">Terms</a>
        </div>

      </div>

    </footer>
  );
}

export default Footer;