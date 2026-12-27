
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function RegisterPage() {
  const supabase = createClient();

  const [role, setRole] = useState("customer");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);

  const EyeIcon = ({ visible }) => (
    <svg
      width="21"
      height="21"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {visible ? (
        <>
          <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z" />
          <circle cx="12" cy="12" r="3" />
        </>
      ) : (
        <>
          <path d="m3 3 18 18" />
          <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
          <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c6.5 0 10 7 10 7s-3.5 7-10 7c-1.2 0-2.3-.2-3.3-.6" />
          <path d="M6.2 6.2C3.5 8 2 12 2 12s.7 1.5 2.2 3" />
        </>
      )}
    </svg>
  );

  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage("");
    setSuccess(false);

    if (role === "admin") {
      setMessage(
        "Admin accounts can only be created by an authorized administrator."
      );
      return;
    }

    if (name.trim().length < 2) {
      setMessage("Please enter your full name.");
      return;
    }

    const cleanEmail = email.trim().toLowerCase();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setMessage("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setMessage("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setMessage("Passwords do not match.");
      return;
    }

    if (!agree) {
      setMessage("Please accept the Terms & Conditions.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            full_name: name.trim(),
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) throw error;

      if (data.session) {
        window.location.href = "/dashboard";
        return;
      }

      setSuccess(true);
      setMessage(
        "Account created successfully! Please check your email and verify your account before logging in."
      );

      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setAgree(false);
    } catch (error) {
      setMessage(error.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="register-page">
      <div className="background-circle circle-one" />
      <div className="background-circle circle-two" />

      {/* HEADER */}
      <header className="register-header">
        <a href="/" className="brand">
          <span className="brand-icon">🛒</span>
          <span>
            Prime<span className="gold-text">Cart</span>
          </span>
        </a>

        <a href="/" className="home-link">
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            width="19"
            height="19"
          >
            <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1z" />
          </svg>
          Back to Home
        </a>
      </header>

      {/* MAIN CONTAINER */}
      <section className="register-container">

        {/* LEFT BRANDING PANEL */}
        <div className="left-panel">
          <div className="left-content">
            <div className="tagline">
              <span>✦</span> Smart Shopping, Better Living
            </div>

            <h1>
              Join the
              <br />
              Prime<span className="gold-text">Cart</span>
              <br />
              Family!
            </h1>

            <p className="description">
              Create your account and discover premium products,
              exclusive offers and amazing shopping experiences.
            </p>

            <div className="features">
              <div className="feature">
                <span>🚚</span>
                <p>Fast & Free<br />Delivery</p>
              </div>

              <div className="feature">
                <span>🛡️</span>
                <p>Secure<br />Payments</p>
              </div>

              <div className="feature">
                <span>🎧</span>
                <p>24/7<br />Support</p>
              </div>
            </div>
          </div>

          {/* SHOPPING CART ILLUSTRATION */}
          <div className="shopping-scene">
            <div className="scene-glow" />

            <div className="gift gift-left">🎁</div>

            <div className="cart-illustration">
              <div className="cart-items">🛍️ 🎀</div>

              <div className="cart-basket">
                <span>✦</span>
              </div>

              <div className="cart-handle" />

              <div className="cart-wheel wheel-one" />
              <div className="cart-wheel wheel-two" />
            </div>

            <div className="gift gift-right">🎁</div>
            <div className="scene-floor" />
          </div>

          <div className="left-footer">
            Your happiness is our priority.
          </div>
        </div>

        {/* RIGHT REGISTER PANEL */}
        <div className="right-panel">

          {/* LOGIN / REGISTER TABS */}
          <div className="auth-tabs">
            <a href="/auth/login" className="tab">
              <svg
                viewBox="0 0 24 24"
                fill="currentColor"
                width="25"
                height="25"
              >
                <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-4.4 0-8 2.2-8 5v3h16v-3c0-2.8-3.6-5-8-5Z" />
              </svg>
              Login
            </a>

            <button className="tab active" type="button">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                width="24"
                height="24"
              >
                <path d="M12 20H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10" />
                <path d="m16 3 5 5L10 19l-5 1 1-5Z" />
              </svg>
              Register
            </button>
          </div>

          <div className="form-heading">
            <h2>Create Account</h2>
            <p>Join PrimeCart and start shopping today!</p>
          </div>

          {/* ROLE SELECTION */}
          <div className="role-selection">
            <button
              type="button"
              className={`role-card ${role === "customer" ? "selected" : ""}`}
              onClick={() => setRole("customer")}
            >
              <span className="role-icon">👥</span>

              <span className="role-details">
                <strong>Customer</strong>
                <small>Shop & Explore</small>
              </span>

              {role === "customer" && (
                <span className="check-icon">✓</span>
              )}
            </button>

            <button
              type="button"
              className={`role-card ${role === "admin" ? "selected" : ""}`}
              onClick={() => setRole("admin")}
            >
              <span className="role-icon">🛡️</span>

              <span className="role-details">
                <strong>Admin</strong>
                <small>Authorized Access</small>
              </span>

              {role === "admin" && (
                <span className="check-icon">✓</span>
              )}
            </button>
          </div>

          {role === "admin" && (
            <div className="admin-notice">
              Admin accounts can only be created by an authorized
              administrator.
            </div>
          )}

          {/* REGISTRATION FORM */}
          <form onSubmit={handleRegister} className="register-form">

            {/* FULL NAME */}
            <div className="input-box">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                width="22"
                height="22"
              >
                <circle cx="12" cy="8" r="4" />
                <path d="M4 21v-2a8 8 0 0 1 16 0v2Z" />
              </svg>

              <input
                type="text"
                placeholder="Full Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                autoComplete="name"
                required
              />
            </div>

            {/* EMAIL */}
            <div className="input-box">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                width="22"
                height="22"
              >
                <rect x="3" y="5" width="18" height="14" rx="2" />
                <path d="m3 7 9 6 9-6" />
              </svg>

              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                required
              />
            </div>

            {/* PASSWORD WITH EYE ICON */}
            <div className="input-box">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                width="22"
                height="22"
              >
                <rect x="4" y="10" width="16" height="11" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              </svg>

              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password (Minimum 8 characters)"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                <EyeIcon visible={showPassword} />
              </button>
            </div>

            {/* CONFIRM PASSWORD WITH EYE ICON */}
            <div className="input-box">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                width="22"
                height="22"
              >
                <rect x="4" y="10" width="16" height="11" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
              </svg>

              <input
                type={showConfirmPassword ? "text" : "password"}
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                aria-label="Toggle confirm password visibility"
              >
                <EyeIcon visible={showConfirmPassword} />
              </button>
            </div>

            {/* TERMS */}
            <label className="terms">
              <input
                type="checkbox"
                checked={agree}
                onChange={(e) => setAgree(e.target.checked)}
              />

              <span>
                I agree to the
                {" "}
                <a href="/terms">Terms & Conditions</a>
                {" "}and{" "}
                <a href="/privacy">Privacy Policy</a>.
              </span>
            </label>

            {/* MESSAGE */}
            {message && (
              <div
                className={`message-box ${success ? "success" : ""}`}
                role="alert"
              >
                {message}
              </div>
            )}

            {/* REGISTER BUTTON */}
            <button
              type="submit"
              className="register-button"
              disabled={loading || success}
            >
              {loading ? "Creating Account..." : "Create Account"}
              <span>→</span>
            </button>
          </form>

          <div className="bottom-text">
            Already have an account?
            <a href="/auth/login"> Login now</a>
          </div>
        </div>
      </section>

      {/* CSS */}
      <style jsx global>{`
        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          font-family: Arial, Helvetica, sans-serif;
        }

        .register-page {
          min-height: 100vh;
          padding: 25px 4.5% 35px;
          background: #faf7f2;
          color: #171717;
          position: relative;
          overflow: hidden;
        }

        .gold-text {
          color: #bd850d;
        }

        .background-circle {
          position: absolute;
          border: 2px solid rgba(198,143,20,.18);
          border-radius: 50%;
          pointer-events: none;
        }

        .circle-one {
          width: 350px;
          height: 350px;
          top: -230px;
          left: 35%;
        }

        .circle-two {
          width: 300px;
          height: 300px;
          bottom: -180px;
          right: -160px;
        }

        .register-header {
          max-width: 1400px;
          margin: 0 auto 25px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          position: relative;
          z-index: 2;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 36px;
          font-weight: 800;
          letter-spacing: -1.5px;
          color: #171717;
          text-decoration: none;
        }

        .brand-icon {
          font-size: 38px;
        }

        .home-link {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #171717;
          font-size: 15px;
          text-decoration: none;
        }

        .register-container {
          position: relative;
          z-index: 1;
          max-width: 1400px;
          min-height: 720px;
          margin: auto;
          display: grid;
          grid-template-columns: 1fr 1.08fr;
          background: #fff;
          border: 1px solid #f0e9dc;
          border-radius: 28px;
          overflow: hidden;
          box-shadow: 0 15px 45px rgba(104,77,28,.10);
        }

        .left-panel {
          min-height: 720px;
          padding: 50px 55px 28px;
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          background:
            radial-gradient(ellipse at 70% 75%, #f3d9a4 0%, transparent 48%),
            linear-gradient(145deg, #fffaf1, #f7ead5 65%, #f3d7a6);
        }

        .left-content {
          position: relative;
          z-index: 2;
        }

        .tagline {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: #fff0c9;
          border-radius: 30px;
          padding: 12px 20px;
          font-size: 14px;
          font-weight: 600;
        }

        .tagline span {
          color: #c38c12;
          font-size: 20px;
        }

        .left-panel h1 {
          font-size: clamp(43px,4.5vw,67px);
          line-height: 1.03;
          letter-spacing: -2.5px;
          margin: 25px 0 18px;
          font-weight: 800;
        }

        .description {
          max-width: 460px;
          font-size: 18px;
          line-height: 1.6;
          color: #444;
          margin: 0;
        }

        .features {
          display: flex;
          flex-wrap: wrap;
          gap: 25px;
          margin-top: 35px;
        }

        .feature {
          display: flex;
          align-items: center;
          gap: 9px;
          font-size: 13px;
          line-height: 1.4;
          font-weight: 500;
        }

        .feature span {
          font-size: 27px;
        }

        .feature p {
          margin: 0;
        }

        .shopping-scene {
          height: 250px;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .scene-glow {
          position: absolute;
          width: 320px;
          height: 180px;
          bottom: 15px;
          border-radius: 50%;
          background: rgba(255,255,255,.65);
          filter: blur(20px);
        }

        .cart-illustration {
          width: 260px;
          height: 160px;
          position: relative;
          z-index: 2;
          transform: rotate(-3deg);
        }

        .cart-basket {
          position: absolute;
          left: 35px;
          top: 45px;
          width: 205px;
          height: 88px;
          border: 6px solid #bc8110;
          border-top: 9px solid #d29a24;
          border-radius: 8px 8px 48px 35px;
          transform: skew(-10deg);
          background: repeating-linear-gradient(
            90deg,transparent 0 19px,
            rgba(183,121,7,.35) 20px 22px
          );
        }

        .cart-basket span {
          position: absolute;
          right: 20px;
          top: 17px;
          font-size: 26px;
          color: #bd850d;
        }

        .cart-handle {
          position: absolute;
          width: 55px;
          height: 8px;
          left: -8px;
          top: 31px;
          background: #b77d0b;
          transform: rotate(48deg);
          border-radius: 10px;
        }

        .cart-items {
          position: absolute;
          top: -25px;
          left: 65px;
          z-index: 3;
          font-size: 38px;
        }

        .cart-wheel {
          position: absolute;
          bottom: 5px;
          width: 23px;
          height: 23px;
          border: 5px solid #a76e08;
          border-radius: 50%;
          background: #fff4dc;
        }

        .wheel-one {
          left: 66px;
        }

        .wheel-two {
          right: 8px;
        }

        .gift {
          position: absolute;
          bottom: 23px;
          z-index: 3;
          font-size: 60px;
        }

        .gift-left {
          left: 0;
        }

        .gift-right {
          right: 0;
        }

        .scene-floor {
          position: absolute;
          height: 4px;
          width: 100%;
          bottom: 17px;
          background: rgba(173,120,19,.3);
          border-radius: 50%;
        }

        .left-footer {
          position: relative;
          z-index: 2;
          text-align: center;
          color: #8a641d;
          font-size: 13px;
        }

        .right-panel {
          min-width: 0;
          padding: 25px clamp(28px,4vw,65px) 30px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          background: #fff;
        }

        .auth-tabs {
          display: grid;
          grid-template-columns: 1fr 1fr;
          border-bottom: 1px solid #e6e3df;
          margin-bottom: 28px;
        }

        .tab {
          min-height: 58px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 13px;
          color: #171923;
          text-decoration: none;
          font-size: 19px;
          border: none;
          border-bottom: 3px solid transparent;
          background: transparent;
          cursor: pointer;
          font-family: inherit;
        }

        .tab.active {
          color: #b9820c;
          border-bottom-color: #bd850d;
          font-weight: 700;
        }

        .form-heading h2 {
          font-size: 34px;
          margin: 0 0 8px;
          letter-spacing: -1px;
        }

        .form-heading p {
          margin: 0;
          color: #62616a;
          font-size: 15px;
          line-height: 1.5;
        }

        .role-selection {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
          margin: 22px 0;
        }

        .role-card {
          min-width: 0;
          min-height: 70px;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 10px 12px;
          border: 1.5px solid #e4e2e0;
          background: #fff;
          border-radius: 13px;
          cursor: pointer;
          text-align: left;
          font-family: inherit;
        }

        .role-card.selected {
          border-color: #c18a13;
          background: #fff8e8;
        }

        .role-icon {
          font-size: 27px;
          flex-shrink: 0;
        }

        .role-details {
          display: flex;
          flex-direction: column;
          gap: 4px;
          min-width: 0;
        }

        .role-details strong {
          font-size: 14px;
          color: #20202a;
        }

        .role-details small {
          font-size: 11px;
          color: #777;
          white-space: nowrap;
        }

        .check-icon {
          margin-left: auto;
          width: 24px;
          height: 24px;
          display: grid;
          place-items: center;
          background: #bd850d;
          color: #fff;
          border-radius: 50%;
          font-weight: 700;
          flex-shrink: 0;
        }

        .admin-notice {
          margin: -10px 0 15px;
          padding: 10px 12px;
          background: #fff5e6;
          border: 1px solid #f0d8a8;
          color: #815b13;
          border-radius: 9px;
          font-size: 12px;
          line-height: 1.5;
        }

        .register-form {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .input-box {
          min-height: 55px;
          border: 1.5px solid #dedede;
          border-radius: 12px;
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 0 16px;
          color: #424250;
          transition: .2s;
        }

        .input-box:focus-within {
          border-color: #c18a13;
          box-shadow: 0 0 0 3px rgba(193,138,19,.09);
        }

        .input-box > svg {
          flex-shrink: 0;
        }

        .input-box input {
          width: 100%;
          min-width: 0;
          border: none;
          outline: none;
          font-size: 14px;
          background: transparent;
          color: #20202a;
          font-family: inherit;
        }

        .input-box input::placeholder {
          color: #85838a;
        }

        .password-toggle {
          border: none;
          background: transparent;
          color: #555;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 5px;
          flex-shrink: 0;
        }

        .password-toggle:hover {
          color: #bd850d;
        }

        .terms {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          font-size: 12px;
          color: #555;
          line-height: 1.5;
          margin: 3px 0;
          cursor: pointer;
        }

        .terms input {
          width: 16px;
          height: 16px;
          flex-shrink: 0;
          margin-top: 2px;
          accent-color: #bd850d;
        }

        .terms a {
          color: #ad790b;
          font-weight: 700;
          text-decoration: none;
        }

        .message-box {
          padding: 10px 12px;
          background: #fff5e6;
          border: 1px solid #f0d8a8;
          color: #815b13;
          border-radius: 9px;
          font-size: 12px;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .message-box.success {
          background: #eefaf0;
          border-color: #b8dfbf;
          color: #246a35;
        }

        .register-button {
          height: 55px;
          width: 100%;
          border: none;
          border-radius: 12px;
          background: linear-gradient(100deg,#e9b93e,#bc810d);
          color: white;
          font-size: 17px;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 17px;
          font-family: inherit;
          transition: .2s;
        }

        .register-button:hover {
          filter: brightness(.96);
          transform: translateY(-1px);
          box-shadow: 0 6px 15px rgba(180,120,8,.2);
        }

        .register-button:disabled {
          opacity: .65;
          cursor: not-allowed;
        }

        .register-button span {
          font-size: 24px;
        }

        .bottom-text {
          text-align: center;
          margin-top: 22px;
          color: #4c4a52;
          font-size: 13px;
        }

        .bottom-text a {
          color: #ad790b;
          font-weight: 700;
          text-decoration: none;
          margin-left: 4px;
        }

        .home-link:hover,
        .bottom-text a:hover,
        .terms a:hover {
          color: #bd850d;
        }

        @media (max-width: 1000px) {
          .register-container {
            grid-template-columns: .85fr 1.15fr;
          }

          .left-panel {
            padding: 40px 28px 25px;
          }

          .right-panel {
            padding: 28px;
          }

          .features {
            gap: 14px;
          }

          .feature {
            font-size: 11px;
          }
        }

        @media (max-width: 700px) {
          .register-page {
            padding: 18px 14px 25px;
          }

          .register-header {
            margin-bottom: 18px;
          }

          .brand {
            font-size: 27px;
          }

          .brand-icon {
            font-size: 30px;
          }

          .home-link {
            font-size: 13px;
          }

          .register-container {
            display: flex;
            flex-direction: column;
            border-radius: 20px;
          }

          .left-panel {
            min-height: auto;
            padding: 30px 24px 18px;
          }

          .left-panel h1 {
            font-size: 43px;
          }

          .description {
            font-size: 15px;
          }

          .features {
            margin-top: 22px;
            justify-content: space-between;
            gap: 8px;
          }

          .feature {
            font-size: 10px;
            gap: 5px;
          }

          .feature span {
            font-size: 22px;
          }

          .shopping-scene {
            height: 170px;
            max-width: 350px;
            width: 100%;
            margin: 8px auto 0;
            transform: scale(.85);
          }

          .left-footer {
            display: none;
          }

          .right-panel {
            padding: 25px 20px 30px;
          }

          .auth-tabs {
            margin-bottom: 25px;
          }

          .tab {
            font-size: 17px;
          }

          .form-heading h2 {
            font-size: 28px;
          }

          .form-heading p {
            font-size: 13px;
          }

          .role-selection {
            gap: 9px;
            margin: 20px 0;
          }

          .role-card {
            padding: 9px 7px;
            gap: 6px;
          }

          .role-icon {
            font-size: 21px;
          }

          .role-details strong {
            font-size: 12px;
          }

          .role-details small {
            font-size: 9px;
          }

          .check-icon {
            width: 20px;
            height: 20px;
            font-size: 11px;
          }

          .input-box {
            min-height: 52px;
            padding: 0 12px;
          }

          .input-box input {
            font-size: 13px;
          }
        }

        @media (max-width: 360px) {
          .brand {
            font-size: 23px;
          }

          .home-link {
            font-size: 11px;
          }

          .role-card {
            gap: 4px;
            padding: 8px 5px;
          }

          .role-details small {
            font-size: 8px;
          }
        }
      `}</style>
    </main>
  );
}
