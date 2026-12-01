

import { useState } from "react";
import {
  Link,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { ArrowLeft, ShoppingBag } from "lucide-react";

const API_URL = "http://127.0.0.1:8000/api/accounts";

export default function VerifyOTP() {
  const navigate = useNavigate();
  const location = useLocation();

  const email = location.state?.email || "";
  const from = location.state?.from || null;

  const redirectPath = from
    ? `${from.pathname || "/"}${from.search || ""}${from.hash || ""}`
    : "/";

  const [otp, setOtp] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleBack = () => {
    if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate("/login");
    }
  };

  async function handleVerify(event) {
    event.preventDefault();
    setError("");

    if (!email) {
      setError("Email information is missing. Please sign in again.");
      return;
    }

    if (!/^\d{6}$/.test(otp)) {
      setError("Please enter a valid 6-digit OTP.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/verify-otp/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          otp,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || data.detail || "OTP verification failed."
        );
      }

      localStorage.setItem(
        "asara_access_token",
        data.tokens.access
      );

      localStorage.setItem(
        "asara_refresh_token",
        data.tokens.refresh
      );

      localStorage.setItem(
        "asara_user",
        JSON.stringify(data.user)
      );

      navigate(redirectPath, {
        replace: true,
      });
    } catch (err) {
      setError(err.message || "Unable to verify OTP.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="asara-auth-page">

      <div className="asara-otp-navigation">
        <button
          type="button"
          className="asara-otp-back"
          onClick={handleBack}
        >
          <ArrowLeft size={17} />
          Back
        </button>

        <Link
          to="/shop"
          className="asara-otp-continue"
        >
          <ShoppingBag size={17} />
          Continue Shopping
        </Link>
      </div>

      <section className="asara-auth-card">

        <Link
          to="/"
          className="asara-auth-brand"
        >
          ASARA
        </Link>

        <h1>Verify your email</h1>

        <p>
          We've sent a 6-digit verification code to
          <strong>
            {" "}{email || "your email address"}
          </strong>.
        </p>

        {error && (
          <div className="asara-auth-error">
            {error}
          </div>
        )}

        <form onSubmit={handleVerify}>

          <label htmlFor="otp">
            Enter verification code
          </label>

          <input
            id="otp"
            type="text"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            value={otp}
            onChange={(event) =>
              setOtp(
                event.target.value
                  .replace(/\D/g, "")
                  .slice(0, 6)
              )
            }
            placeholder="Enter 6-digit OTP"
            required
          />

          <button
            type="submit"
            disabled={loading || !email}
            className="asara-auth-submit"
          >
            {loading ? "Verifying..." : "Verify and continue"}
          </button>

        </form>

        <p className="asara-auth-footer">
          <Link
            to="/login"
            state={{ from }}
          >
            Back to sign in
          </Link>
        </p>

      </section>

    </main>
  );
}
