

import { useState } from "react";
import {
  Link,
  useNavigate,
} from "react-router-dom";

import {
  Eye,
  EyeOff,
  CheckCircle2,
  Circle,
  ArrowLeft,
  ShoppingBag,
} from "lucide-react";

import "./Register.css";

const API_URL = "http://127.0.0.1:8000/api/accounts";

export default function Register() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: "",
    confirm_password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] =
    useState(false);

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

  // Input changes
  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));

    setError("");
  }

  // Password validation rules
  const passwordRules = [
    {
      label: "At least 8 characters",
      valid: form.password.length >= 8,
    },
    {
      label: "First character must be an alphabet",
      valid: /^[A-Za-z]/.test(form.password),
    },
    {
      label: "At least one uppercase letter",
      valid: /[A-Z]/.test(form.password),
    },
    {
      label: "At least one lowercase letter",
      valid: /[a-z]/.test(form.password),
    },
    {
      label: "At least one number",
      valid: /[0-9]/.test(form.password),
    },
    {
      label: "At least one special character",
      valid: /[^A-Za-z0-9]/.test(form.password),
    },
  ];

  const validPassword = passwordRules.every(
    (rule) => rule.valid
  );

  const passwordStrength = passwordRules.filter(
    (rule) => rule.valid
  ).length;

  // Register account
  async function handleRegister(event) {
    event.preventDefault();
    setError("");

    if (!validPassword) {
      setError(
        "Please create a strong password using all the required conditions."
      );
      return;
    }

    if (form.password !== form.confirm_password) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/register/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (!response.ok) {
        const message =
          typeof data === "object"
            ? Object.values(data).flat().join(" ")
            : "Registration failed.";

        throw new Error(message);
      }

      // Navigate to OTP verification
      navigate("/verify-otp", {
        state: {
          email:
            data.email ||
            data.user?.email ||
            form.email,
        },
      });

    } catch (err) {
      setError(
        err.message || "Unable to create account."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="asara-auth-page asara-register-page">

      {/* BACK AND CONTINUE SHOPPING */}
      <div className="asara-register-navigation">

        <button
          type="button"
          className="asara-register-back"
          onClick={handleBack}
        >
          <ArrowLeft size={17} />
          <span>Back</span>
        </button>

        <Link
          to="/shop"
          className="asara-register-continue"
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

      {/* REGISTER CARD */}
      <section className="asara-auth-card asara-register-card">

        {/* BRAND */}
        <Link
          to="/"
          className="asara-auth-brand"
        >
          ASARA
        </Link>

        {/* HEADING */}
        <h1>Create your account</h1>

        <p>
          Join ASARA and discover something beautiful.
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

        {/* REGISTER FORM */}
        <form onSubmit={handleRegister}>

          {/* FULL NAME */}
          <label htmlFor="register-name">
            Full name
          </label>

          <input
            id="register-name"
            name="full_name"
            type="text"
            value={form.full_name}
            onChange={handleChange}
            placeholder="Enter your full name"
            autoComplete="name"
            required
          />

          {/* EMAIL */}
          <label htmlFor="register-email">
            Email address
          </label>

          <input
            id="register-email"
            name="email"
            type="email"
            value={form.email}
            onChange={handleChange}
            placeholder="Enter your email"
            autoComplete="email"
            required
          />

          {/* PHONE */}
          <label htmlFor="register-phone">
            Phone number
          </label>

          <input
            id="register-phone"
            name="phone"
            type="tel"
            value={form.phone}
            onChange={handleChange}
            placeholder="Enter your phone number"
            autoComplete="tel"
          />

          {/* PASSWORD */}
          <label htmlFor="register-password">
            Password
          </label>

          <div className="asara-password-wrapper">

            <input
              id="register-password"
              name="password"
              type={showPassword ? "text" : "password"}
              value={form.password}
              onChange={handleChange}
              placeholder="Create a strong password"
              autoComplete="new-password"
              required
            />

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

          {/* PASSWORD STRENGTH */}
          {form.password && (
            <div className="asara-password-strength">

              <div className="asara-strength-bars">
                {[1, 2, 3, 4, 5, 6].map((item) => (
                  <span
                    key={item}
                    className={
                      item <= passwordStrength
                        ? "strength-active"
                        : ""
                    }
                  />
                ))}
              </div>

              <p>
                Password strength:{" "}
                <strong>
                  {passwordStrength <= 2
                    ? "Weak"
                    : passwordStrength <= 4
                    ? "Medium"
                    : passwordStrength === 5
                    ? "Almost strong"
                    : "Strong"}
                </strong>
              </p>

              <div className="asara-password-rules">

                {passwordRules.map((rule) => (
                  <div key={rule.label}>
                    {rule.valid ? (
                      <CheckCircle2 size={14} />
                    ) : (
                      <Circle size={14} />
                    )}

                    <span>{rule.label}</span>
                  </div>
                ))}

              </div>

            </div>
          )}

          {/* CONFIRM PASSWORD */}
          <label htmlFor="register-confirm-password">
            Confirm password
          </label>

          <div className="asara-password-wrapper">

            <input
              id="register-confirm-password"
              name="confirm_password"
              type={
                showConfirmPassword
                  ? "text"
                  : "password"
              }
              value={form.confirm_password}
              onChange={handleChange}
              placeholder="Confirm your password"
              autoComplete="new-password"
              required
            />

            <button
              type="button"
              className="asara-password-toggle"
              onClick={() =>
                setShowConfirmPassword(
                  (previous) => !previous
                )
              }
              aria-label={
                showConfirmPassword
                  ? "Hide confirm password"
                  : "Show confirm password"
              }
            >
              {showConfirmPassword ? (
                <EyeOff size={19} />
              ) : (
                <Eye size={19} />
              )}
            </button>

          </div>

          {/* PASSWORD MATCH */}
          {form.confirm_password && (
            <p
              className={
                form.password === form.confirm_password
                  ? "asara-password-match"
                  : "asara-password-mismatch"
              }
            >
              {form.password === form.confirm_password
                ? "Passwords match"
                : "Passwords do not match"}
            </p>
          )}

          {/* CREATE ACCOUNT */}
          <button
            type="submit"
            disabled={loading}
            className="asara-auth-submit"
          >
            {loading
              ? "Creating account..."
              : "Create account"}
          </button>

        </form>

        {/* LOGIN LINK */}
        <p className="asara-auth-footer">
          Already have an account?{" "}

          <Link to="/login">
            Sign in
          </Link>
        </p>

      </section>

    </main>
  );
}
