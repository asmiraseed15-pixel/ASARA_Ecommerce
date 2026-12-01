

import { useState } from "react";
import {
  Link,
  useNavigate,
  useLocation,
} from "react-router-dom";

import { GoogleLogin } from "@react-oauth/google";

import {
  Eye,
  EyeOff,
  ArrowLeft,
  ShoppingBag,
} from "lucide-react";

import "./Login.css";

const API_URL = "http://127.0.0.1:8000/api/accounts";

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();

  // Redirect to originally requested page
  const redirectPath = location.state?.from
    ? `${location.state.from.pathname}${location.state.from.search || ""}`
    : "/";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  // Back navigation
  const handleBack = () => {
    if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate("/");
    }
  };

  // Email and password login
  async function handleEmailLogin(event) {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/login/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.detail ||
            data.error ||
            Object.values(data).flat().join(" ") ||
            "Invalid email or password."
        );
      }

      if (!data.tokens?.access || !data.tokens?.refresh) {
        throw new Error(
          "Login response is missing authentication tokens."
        );
      }

      // Save authentication details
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

      // Redirect
      navigate(redirectPath, {
        replace: true,
      });

    } catch (err) {
      setError(
        err.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  // Google login
  async function handleGoogleSuccess(credentialResponse) {
    setError("");

    if (!credentialResponse?.credential) {
      setError(
        "Google sign-in did not return a valid credential."
      );
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/google/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          credential: credentialResponse.credential,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error ||
            data.detail ||
            "Google login failed."
        );
      }

      // Continue to OTP verification
      navigate("/verify-otp", {
        state: {
          email: data.email,
          from: location.state?.from || null,
        },
      });

    } catch (err) {
      setError(
        err.message || "Google login failed."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="asara-auth-page asara-login-page">

      {/* BACK AND CONTINUE SHOPPING */}
      <div className="asara-login-navigation">

        <button
          type="button"
          className="asara-login-back"
          onClick={handleBack}
        >
          <ArrowLeft size={17} />
          <span>Back</span>
        </button>

        <Link
          to="/shop"
          className="asara-login-continue"
          onClick={() =>
            window.scrollTo({
              top: 0,
              behavior: "smooth",
            })
          }
        >
          <ShoppingBag size={17} />
          <span>Continue Shopping</span>
        </Link>

      </div>

      {/* LOGIN CARD */}
      <section className="asara-auth-card asara-login-card">

        {/* BRAND */}
        <Link
          to="/"
          className="asara-auth-brand"
        >
          ASARA
        </Link>

        {/* HEADING */}
        <h1>Welcome back</h1>

        <p>
          Sign in to continue your shopping journey.
        </p>

        {/* ERROR MESSAGE */}
        {error && (
          <div
            className="asara-auth-error"
            role="alert"
          >
            {error}
          </div>
        )}

        {/* GOOGLE LOGIN */}
        <div className="asara-google-login">

          <GoogleLogin
            onSuccess={handleGoogleSuccess}
            onError={() =>
              setError(
                "Google sign-in was unsuccessful."
              )
            }
            text="continue_with"
            shape="rectangular"
            theme="outline"
            size="large"
            width="320"
          />

        </div>

        {/* DIVIDER */}
        <div className="asara-auth-divider">
          <span>or continue with email</span>
        </div>

        {/* EMAIL LOGIN FORM */}
        <form onSubmit={handleEmailLogin}>

          {/* EMAIL */}
          <label htmlFor="login-email">
            Email address
          </label>

          <input
            id="login-email"
            type="email"
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setError("");
            }}
            placeholder="Enter your email"
            autoComplete="email"
            required
          />

          {/* PASSWORD HEADING */}
          <div className="asara-login-password-heading">

            <label htmlFor="login-password">
              Password
            </label>

            <Link
              to="/forgot-password"
              className="asara-forgot-password"
            >
              Forgot password?
            </Link>

          </div>

          {/* PASSWORD INPUT */}
          <div className="asara-password-wrapper">

            <input
              id="login-password"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(event) => {
                setPassword(event.target.value);
                setError("");
              }}
              placeholder="Enter your password"
              autoComplete="current-password"
              required
            />

            {/* SHOW / HIDE PASSWORD */}
            <button
              type="button"
              className="asara-password-toggle"
              onClick={() =>
                setShowPassword((previous) => !previous)
              }
              aria-label={
                showPassword
                  ? "Hide password"
                  : "Show password"
              }
            >
              {showPassword ? (
                <EyeOff size={19} />
              ) : (
                <Eye size={19} />
              )}
            </button>

          </div>

          {/* SIGN IN */}
          <button
            type="submit"
            disabled={loading}
            className="asara-auth-submit"
          >
            {loading ? "Please wait..." : "Sign in"}
          </button>

        </form>

        {/* REGISTER LINK */}
        <p className="asara-auth-footer">
          New to ASARA?{" "}

          <Link to="/register">
            Create an account
          </Link>
        </p>

      </section>

    </main>
  );
}
