
"use client";

import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const supabase = createClient();

  const [role, setRole] = useState("customer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage("");

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail || !password) {
      setMessage("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: cleanEmail,
        password,
      });

      if (error) throw error;

      const user = data.user;

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("id, full_name, email, role, is_active")
        .eq("id", user.id)
        .maybeSingle();

      if (profileError) throw profileError;

      if (!profile) {
        await supabase.auth.signOut();
        throw new Error("Your profile was not found. Please contact support.");
      }

      if (profile.is_active === false) {
        await supabase.auth.signOut();
        throw new Error("Your account is currently inactive.");
      }

      const actualRole = String(profile.role || "").toLowerCase();

      if (role === "admin" && actualRole !== "admin") {
        await supabase.auth.signOut();
        throw new Error("This account does not have admin access.");
      }

      if (
        role === "customer" &&
        !["customer", "user"].includes(actualRole)
      ) {
        await supabase.auth.signOut();
        throw new Error("Please select the correct account type.");
      }

      window.location.href =
        actualRole === "admin" ? "/admin" : "/dashboard";
    } catch (error) {
      setMessage(error.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = async () => {
    setMessage("");

    const cleanEmail = email.trim().toLowerCase();

    if (!cleanEmail) {
      setMessage("Please enter your email address first.");
      return;
    }

    setLoading(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        cleanEmail,
        {
          redirectTo: `${window.location.origin}/reset-password`,
        }
      );

      if (error) throw error;

      setMessage("Password reset link sent. Please check your email.");
    } catch (error) {
      setMessage(error.message || "Unable to send reset email.");
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = async (provider) => {
    setMessage("");

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) throw error;
    } catch (error) {
      setMessage(error.message || "Social login is unavailable.");
    }
  };

  return (
    <main className="auth-page">
      <div className="auth-background-circle circle-one" />
      <div className="auth-background-circle circle-two" />

      {/* Header */}
      <header className="top-header">
        <a href="/" className="brand">
          <span className="brand-icon">🛒</span>
          <span>Prime<span className="gold-text">Cart</span></span>
        </a>

        <a href="/" className="home-link">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" width="19" height="19">
            <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-6v-7h-4v7H4a1 1 0 0 1-1-1z" />
          </svg>
          Back to Home
        </a>
      </header>

      {/* Main Container */}
      <section className="auth-container">

        {/* Left Branding Panel */}
        <div className="left-panel">
          <div className="left-content">
            <div className="tagline">
              <span>✦</span> Smart Shopping, Better Living
            </div>

            <h1>
              Welcome to
              <br />
              Prime<span className="gold-text">Cart</span>
            </h1>

            <p className="description">
              Your one-stop destination for premium products
              and amazing deals.
            </p>

            <div className="features">
              <div className="feature">
                <span className="feature-icon">🚚</span>
                <span>Fast & Free<br />Delivery</span>
              </div>

              <div className="feature">
                <span className="feature-icon">🛡️</span>
                <span>Secure<br />Payments</span>
              </div>

              <div className="feature">
                <span className="feature-icon">🎧</span>
                <span>24/7<br />Support</span>
              </div>
            </div>
          </div>

          {/* Shopping Illustration */}
          <div className="shopping-scene">
            <div className="scene-glow" />
            <div className="gift gift-left">
              <span>🎁</span>
            </div>

            <div className="cart-illustration">
              <div className="cart-items">
                <span>🛍️</span>
                <span>🛒</span>
                <span>🎀</span>
              </div>
              <div className="cart-basket">
                <span className="cart-logo">✦</span>
              </div>
              <div className="cart-handle" />
              <div className="cart-wheel wheel-one" />
              <div className="cart-wheel wheel-two" />
            </div>

            <div className="gift gift-right">
              <span>🎁</span>
            </div>
            <div className="scene-floor" />
          </div>

          <div className="left-footer">
            Your happiness is our priority.
          </div>
        </div>

        {/* Right Login Panel */}
        <div className="right-panel">

          {/* Tabs */}
          <div className="auth-tabs">
            <button className="tab active" type="button">
              <svg viewBox="0 0 24 24" fill="currentColor"
                width="26" height="26">
                <path d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Zm0 2c-4.4 0-8 2.2-8 5v3h16v-3c0-2.8-3.6-5-8-5Z" />
              </svg>
              Login
            </button>

            <a href="/auth/register" className="tab">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="2" width="24" height="24">
                <path d="M12 20H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h10" />
                <path d="m16 3 5 5L10 19l-5 1 1-5Z" />
              </svg>
              Register
            </a>
          </div>

          <div className="form-heading">
            <h2>Welcome Back!</h2>
            <p>Sign in to continue your PrimeCart journey</p>
          </div>

          {/* Role Selection */}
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
              {role === "customer" && <span className="check-icon">✓</span>}
            </button>

            <button
              type="button"
              className={`role-card ${role === "admin" ? "selected" : ""}`}
              onClick={() => setRole("admin")}
            >
              <span className="role-icon admin-icon">🛡️</span>
              <span className="role-details">
                <strong>Admin</strong>
                <small>Manage & Control</small>
              </span>
              {role === "admin" && <span className="check-icon">✓</span>}
            </button>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="login-form">

            <div className="input-box">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.8" width="23" height="23">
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

            <div className="input-box">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor"
                strokeWidth="1.8" width="23" height="23">
                <rect x="4" y="10" width="16" height="11" rx="2" />
                <path d="M8 10V7a4 4 0 0 1 8 0v3" />
                <path d="M12 14v3" />
              </svg>

              <input
                type={showPassword ? "text" : "password"}
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                required
              />

              <button
                type="button"
                className="password-toggle"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? "◉" : "◉"}
              </button>
            </div>

            <div className="form-options">
              <label className="remember">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                />
                <span>Remember Me</span>
              </label>

              <button
                type="button"
                className="forgot-link"
                onClick={handleForgotPassword}
                disabled={loading}
              >
                Forgot Password?
              </button>
            </div>

            {message && (
              <div className="message-box" role="alert">
                {message}
              </div>
            )}

            <button
              type="submit"
              className="login-button"
              disabled={loading}
            >
              {loading ? "Please wait..." : "Login"}
              <span>→</span>
            </button>
          </form>

          {/* Divider */}
          <div className="divider">
            <span />
            <p>or continue with</p>
            <span />
          </div>

          {/* Social Login */}
          <div className="social-buttons">
            <button
              type="button"
              className="social-button"
              onClick={() => handleOAuth("google")}
              disabled={loading}
            >
              <span className="google-icon">G</span>
              Continue with Google
            </button>

            <button
              type="button"
              className="social-button"
              onClick={() => handleOAuth("github")}
              disabled={loading}
            >
              <svg viewBox="0 0 24 24" fill="currentColor"
                width="22" height="22">
                <path d="M12 .8a11.2 11.2 0 0 0-3.54 21.83c.56.1.77-.24.77-.54v-2.1c-3.14.68-3.8-1.33-3.8-1.33-.5-1.3-1.25-1.65-1.25-1.65-1.02-.7.08-.69.08-.69 1.13.08 1.73 1.16 1.73 1.16 1 1.72 2.62 1.22 3.26.93.1-.72.39-1.22.71-1.5-2.5-.28-5.13-1.25-5.13-5.55 0-1.23.44-2.23 1.16-3.02-.12-.28-.5-1.43.11-2.98 0 0 .95-.3 3.08 1.15a10.7 10.7 0 0 1 5.6 0c2.13-1.45 3.08-1.15 3.08-1.15.61 1.55.23 2.7.11 2.98.72.79 1.16 1.79 1.16 3.02 0 4.31-2.64 5.27-5.15 5.55.4.35.76 1.03.76 2.08v3.1c0 .3.2.65.77.54A11.2 11.2 0 0 0 12 .8Z" />
              </svg>
              Continue with GitHub
            </button>
          </div>

          <div className="register-text">
            Don&apos;t have an account?
            <a href="/auth/register"> Register now</a>
          </div>

        </div>
      </section>

      <style jsx global>{`
        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          font-family: Arial, Helvetica, sans-serif;
        }

        .auth-page {
          min-height: 100vh;
          padding: 25px 4.5% 35px;
          background: #faf7f2;
          position: relative;
          overflow: hidden;
          color: #171717;
        }

        .gold-text {
          color: #bd850d;
        }

        .auth-background-circle {
          position: absolute;
          border: 2px solid rgba(198, 143, 20, .18);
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

        .top-header {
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
          text-decoration: none;
          color: #171717;
          letter-spacing: -1.5px;
        }

        .brand-icon {
          font-size: 38px;
        }

        .home-link {
          display: flex;
          align-items: center;
          gap: 10px;
          text-decoration: none;
          color: #171717;
          font-size: 15px;
          font-weight: 500;
        }

        .auth-container {
          position: relative;
          z-index: 1;
          max-width: 1400px;
          min-height: 690px;
          margin: auto;
          display: grid;
          grid-template-columns: 1fr 1.08fr;
          background: #fff;
          border: 1px solid #f0e9dc;
          border-radius: 28px;
          overflow: hidden;
          box-shadow: 0 15px 45px rgba(104, 77, 28, .10);
        }

        .left-panel {
          position: relative;
          min-height: 690px;
          padding: 55px 55px 30px;
          overflow: hidden;
          background:
            radial-gradient(ellipse at 70% 75%, #f3d9a4 0%, transparent 48%),
            linear-gradient(145deg, #fffaf1, #f7ead5 65%, #f3d7a6);
          display: flex;
          flex-direction: column;
          justify-content: space-between;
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
          font-size: clamp(43px, 4.5vw, 67px);
          line-height: 1.03;
          letter-spacing: -2.5px;
          margin: 25px 0 18px;
          font-weight: 800;
        }

        .description {
          max-width: 460px;
          font-size: 19px;
          line-height: 1.6;
          color: #444;
          margin: 0;
        }

        .features {
          display: flex;
          flex-wrap: wrap;
          gap: 25px;
          margin-top: 38px;
        }

        .feature {
          display: flex;
          align-items: center;
          gap: 10px;
          font-size: 14px;
          line-height: 1.4;
          font-weight: 500;
        }

        .feature-icon {
          font-size: 29px;
        }

        .shopping-scene {
          height: 275px;
          position: relative;
          display: flex;
          justify-content: center;
          align-items: center;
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
          position: relative;
          width: 260px;
          height: 160px;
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
            90deg,
            transparent 0 19px,
            rgba(183,121,7,.35) 20px 22px
          );
        }

        .cart-basket:after {
          content: "";
          position: absolute;
          inset: 12px 0;
          border-top: 3px solid rgba(183,121,7,.5);
          border-bottom: 3px solid rgba(183,121,7,.5);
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
          display: flex;
          gap: 4px;
          font-size: 42px;
        }

        .cart-logo {
          position: absolute;
          right: 22px;
          top: 20px;
          color: #bd850d;
          font-size: 27px;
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
          font-size: 65px;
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
          background: rgba(173, 120, 19, .3);
          border-radius: 50%;
        }

        .left-footer {
          position: relative;
          z-index: 2;
          color: #8a641d;
          font-size: 13px;
          text-align: center;
        }

        .right-panel {
          padding: 25px clamp(28px, 4vw, 65px) 35px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          min-width: 0;
          background: #fff;
        }

        .auth-tabs {
          display: grid;
          grid-template-columns: 1fr 1fr;
          border-bottom: 1px solid #e6e3df;
          margin-bottom: 40px;
        }

        .tab {
          min-height: 62px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 14px;
          color: #171923;
          text-decoration: none;
          font-size: 20px;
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
          font-size: 36px;
          margin: 0 0 10px;
          letter-spacing: -1px;
        }

        .form-heading p {
          margin: 0;
          color: #62616a;
          font-size: 17px;
          line-height: 1.5;
        }

        .role-selection {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          margin: 30px 0;
        }

        .role-card {
          min-width: 0;
          min-height: 78px;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 12px 14px;
          border: 1.5px solid #e4e2e0;
          background: #fff;
          border-radius: 14px;
          cursor: pointer;
          text-align: left;
          font-family: inherit;
          transition: .2s ease;
        }

        .role-card.selected {
          border-color: #c18a13;
          background: #fff8e8;
        }

        .role-icon {
          font-size: 28px;
          flex-shrink: 0;
        }

        .role-details {
          display: flex;
          flex-direction: column;
          gap: 4px;
          min-width: 0;
        }

        .role-details strong {
          font-size: 15px;
          color: #20202a;
        }

        .role-details small {
          font-size: 12px;
          color: #777;
          white-space: nowrap;
        }

        .check-icon {
          margin-left: auto;
          width: 26px;
          height: 26px;
          display: grid;
          place-items: center;
          background: #bd850d;
          color: #fff;
          border-radius: 50%;
          font-weight: 700;
          flex-shrink: 0;
        }

        .login-form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .input-box {
          min-height: 60px;
          border: 1.5px solid #dedede;
          border-radius: 13px;
          display: flex;
          align-items: center;
          gap: 15px;
          padding: 0 20px;
          color: #424250;
          transition: .2s;
        }

        .input-box:focus-within {
          border-color: #c18a13;
          box-shadow: 0 0 0 3px rgba(193,138,19,.09);
        }

        .input-box input {
          width: 100%;
          min-width: 0;
          border: none;
          outline: none;
          font-size: 16px;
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
          font-size: 20px;
        }

        .form-options {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          margin: 5px 0 12px;
        }

        .remember {
          display: flex;
          align-items: center;
          gap: 9px;
          font-size: 14px;
          cursor: pointer;
        }

        .remember input {
          width: 18px;
          height: 18px;
          accent-color: #bd850d;
          cursor: pointer;
        }

        .forgot-link {
          border: none;
          background: transparent;
          color: #ad790b;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          font-family: inherit;
        }

        .message-box {
          padding: 12px 14px;
          background: #fff5e6;
          border: 1px solid #f0d8a8;
          color: #815b13;
          border-radius: 9px;
          font-size: 13px;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .login-button {
          height: 59px;
          width: 100%;
          border: none;
          border-radius: 13px;
          background: linear-gradient(100deg, #e9b93e, #bc810d);
          color: white;
          font-size: 18px;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 18px;
          transition: .2s;
          font-family: inherit;
        }

        .login-button:hover {
          filter: brightness(.96);
          transform: translateY(-1px);
          box-shadow: 0 6px 15px rgba(180,120,8,.2);
        }

        .login-button:disabled,
        .social-button:disabled {
          opacity: .65;
          cursor: not-allowed;
        }

        .login-button span {
          font-size: 25px;
        }

        .divider {
          display: flex;
          align-items: center;
          gap: 14px;
          margin: 24px 0;
        }

        .divider span {
          height: 1px;
          background: #dedede;
          flex: 1;
        }

        .divider p {
          font-size: 14px;
          white-space: nowrap;
          color: #45434c;
          margin: 0;
        }

        .social-buttons {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
        }

        .social-button {
          min-height: 56px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 10px;
          border: 1.5px solid #dedede;
          border-radius: 12px;
          background: #fff;
          color: #222;
          font-size: 13px;
          cursor: pointer;
          font-family: inherit;
          white-space: nowrap;
        }

        .social-button:hover {
          background: #fffaf0;
          border-color: #c18a13;
        }

        .google-icon {
          font-size: 22px;
          font-weight: 800;
          background: conic-gradient(
            from -45deg,
            #4285f4 0deg 90deg,
            #34a853 90deg 180deg,
            #fbbc05 180deg 270deg,
            #ea4335 270deg 360deg
          );
          background-clip: text;
          -webkit-background-clip: text;
          color: transparent;
        }

        .register-text {
          text-align: center;
          margin-top: 28px;
          color: #4c4a52;
          font-size: 14px;
        }

        .register-text a {
          color: #ad790b;
          font-weight: 700;
          text-decoration: none;
          margin-left: 5px;
        }

        .register-text a:hover,
        .home-link:hover {
          color: #bd850d;
        }

        @media (max-width: 1000px) {
          .auth-container {
            grid-template-columns: .85fr 1.15fr;
          }

          .left-panel {
            padding: 40px 28px 25px;
          }

          .right-panel {
            padding: 30px 28px;
          }

          .features {
            gap: 14px;
          }

          .feature {
            font-size: 12px;
          }

          .social-buttons {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 700px) {
          .auth-page {
            padding: 18px 14px 25px;
          }

          .top-header {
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

          .auth-container {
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
            margin-top: 23px;
            justify-content: space-between;
            gap: 8px;
          }

          .feature {
            font-size: 11px;
            gap: 5px;
          }

          .feature-icon {
            font-size: 22px;
          }

          .shopping-scene {
            height: 185px;
            max-width: 360px;
            width: 100%;
            margin: 10px auto 0;
            transform: scale(.85);
          }

          .left-footer {
            display: none;
          }

          .right-panel {
            padding: 25px 20px 30px;
          }

          .auth-tabs {
            margin-bottom: 28px;
          }

          .tab {
            font-size: 17px;
          }

          .form-heading h2 {
            font-size: 29px;
          }

          .form-heading p {
            font-size: 14px;
          }

          .role-selection {
            gap: 9px;
            margin: 23px 0;
          }

          .role-card {
            padding: 10px 8px;
            gap: 7px;
            min-height: 72px;
          }

          .role-icon {
            font-size: 22px;
          }

          .role-details strong {
            font-size: 13px;
          }

          .role-details small {
            font-size: 10px;
          }

          .check-icon {
            width: 21px;
            height: 21px;
            font-size: 12px;
          }

          .input-box {
            min-height: 55px;
            padding: 0 14px;
          }

          .input-box input {
            font-size: 14px;
          }

          .social-buttons {
            grid-template-columns: 1fr;
          }

          .social-button {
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
            gap: 5px;
            padding: 8px 5px;
          }

          .role-icon {
            font-size: 19px;
          }

          .role-details small {
            font-size: 9px;
          }

          .check-icon {
            width: 18px;
            height: 18px;
          }
        }
      `}</style>
    </main>
  );
}
