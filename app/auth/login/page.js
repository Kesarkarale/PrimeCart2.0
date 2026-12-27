
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [activeTab, setActiveTab] = useState("login");
  const [role, setRole] = useState("customer");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const cleanEmail = form.email.trim().toLowerCase();

  const validEmail = (email) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  const updateField = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const switchTab = (tab) => {
    setActiveTab(tab);
    setMessage({ type: "", text: "" });
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  // GET USER PROFILE
  const getProfile = async (userId) => {
    const { data, error } = await supabase
      .from("profiles")
      .select("id, full_name, email, role, is_active")
      .eq("id", userId)
      .maybeSingle();

    if (error) throw error;

    if (!data) {
      throw new Error(
        "Account profile not found. Please contact support."
      );
    }

    return data;
  };

  // ROLE-BASED REDIRECT
  const redirectUser = async (user, selectedRole = role) => {
    const profile = await getProfile(user.id);

    if (profile.is_active === false) {
      await supabase.auth.signOut();
      throw new Error(
        "Your account is inactive. Please contact support."
      );
    }

    const actualRole = String(profile.role || "").toLowerCase();

    if (selectedRole === "admin") {
      if (actualRole !== "admin") {
        await supabase.auth.signOut();
        throw new Error(
          "Access denied. This account is not an administrator."
        );
      }

      router.replace("/admin");
      return;
    }

    if (!["customer", "user"].includes(actualRole)) {
      await supabase.auth.signOut();
      throw new Error(
        "This account cannot access the customer dashboard."
      );
    }

    router.replace("/dashboard");
  };

  // LOGIN
  const handleLogin = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    if (!validEmail(cleanEmail)) {
      setMessage({
        type: "error",
        text: "Please enter a valid email address.",
      });
      return;
    }

    if (!form.password) {
      setMessage({
        type: "error",
        text: "Please enter your password.",
      });
      return;
    }

    try {
      setLoading(true);

      const { data, error } =
        await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password: form.password,
        });

      if (error) throw error;

      if (!data.user) {
        throw new Error("Unable to login.");
      }

      await redirectUser(data.user, role);
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Login failed. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  // REGISTER - CUSTOMER ONLY
  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    if (form.fullName.trim().length < 2) {
      setMessage({
        type: "error",
        text: "Please enter your full name.",
      });
      return;
    }

    if (!validEmail(cleanEmail)) {
      setMessage({
        type: "error",
        text: "Please enter a valid email address.",
      });
      return;
    }

    if (form.password.length < 8) {
      setMessage({
        type: "error",
        text: "Password must contain at least 8 characters.",
      });
      return;
    }

    if (form.password !== form.confirmPassword) {
      setMessage({
        type: "error",
        text: "Passwords do not match.",
      });
      return;
    }

    try {
      setLoading(true);

      const { data, error } = await supabase.auth.signUp({
        email: cleanEmail,
        password: form.password,
        options: {
          data: {
            full_name: form.fullName.trim(),
            role: "customer",
          },
          emailRedirectTo: `${window.location.origin}/auth/login`,
        },
      });

      if (error) throw error;

      if (data.user && !data.session) {
        setMessage({
          type: "success",
          text: "Registration successful! Please check your email to verify your account.",
        });

        setForm({
          fullName: "",
          email: cleanEmail,
          password: "",
          confirmPassword: "",
        });
      } else if (data.user && data.session) {
        setMessage({
          type: "success",
          text: "Account created successfully! Redirecting...",
        });

        router.replace("/dashboard");
      } else {
        throw new Error("Unable to create your account.");
      }
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Registration failed. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  // FORGOT PASSWORD
  const handleForgotPassword = async () => {
    setMessage({ type: "", text: "" });

    if (!validEmail(cleanEmail)) {
      setMessage({
        type: "error",
        text: "Enter your registered email address first.",
      });
      return;
    }

    try {
      setLoading(true);

      const { error } =
        await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: `${window.location.origin}/auth/update-password`,
        });

      if (error) throw error;

      setMessage({
        type: "success",
        text: "Password reset link sent. Please check your email.",
      });
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Unable to send reset link.",
      });
    } finally {
      setLoading(false);
    }
  };

  // GOOGLE / GITHUB LOGIN
  const handleOAuth = async (provider) => {
    try {
      setLoading(true);
      setMessage({ type: "", text: "" });

      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) throw error;
    } catch (error) {
      setMessage({
        type: "error",
        text: error.message || "Social login failed.",
      });
      setLoading(false);
    }
  };

  return (
    <main className="prime-auth">
      <div className="background-circle circle-one" />
      <div className="background-circle circle-two" />

      {/* HEADER */}
      <header className="top-header">
        <a href="/" className="brand">
          <img src="/logo.png" alt="PrimeCart Logo" />
          <span>
            Prime<span>Cart</span>
          </span>
        </a>

        <a href="/" className="home-link">
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="M3 10.5L12 3l9 7.5M5.5 9v11h13V9M9.5 20v-6h5v6"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          Back to Home
        </a>
      </header>

      <section className="auth-card">

        {/* LEFT BRAND PANEL */}
        <div className="brand-panel">
          <div className="brand-content">

            <div className="brand-tag">
              <span>✦</span> Smart Shopping, Better Living
            </div>

            <h1>
              Welcome to
              <br />
              Prime<span>Cart</span>
            </h1>

            <p className="brand-description">
              Your one-stop destination for premium products
              and amazing deals.
            </p>

            <div className="features">
              <div className="feature">
                <span>♧</span>
                <p>Fast & Free<br />Delivery</p>
              </div>

              <div className="feature">
                <span>♢</span>
                <p>Secure<br />Payments</p>
              </div>

              <div className="feature">
                <span>♧</span>
                <p>24/7<br />Support</p>
              </div>
            </div>

            <div className="shopping-art">
              <div className="art-glow" />

              <div className="gift gift-left">🎁</div>

              <div className="shopping-cart">
                <div className="cart-handle" />

                <div className="cart-body">
                  <span className="bag bag-one">🛍️</span>
                  <span className="bag bag-two">🛍️</span>
                </div>

                <div className="cart-base" />
                <div className="cart-wheel wheel-one" />
                <div className="cart-wheel wheel-two" />
              </div>

              <div className="gift gift-right">🎁</div>
            </div>

          </div>
        </div>

        {/* RIGHT FORM PANEL */}
        <div className="form-panel">

          {/* LOGIN / REGISTER TABS */}
          <div className="auth-tabs">

            <button
              type="button"
              className={activeTab === "login" ? "tab active" : "tab"}
              onClick={() => switchTab("login")}
            >
              <span>♟</span> Login
            </button>

            <button
              type="button"
              className={activeTab === "register" ? "tab active" : "tab"}
              onClick={() => switchTab("register")}
            >
              <span>☑</span> Register
            </button>

          </div>

          {/* HEADING */}
          <div className="form-heading">
            <h2>
              {activeTab === "login"
                ? "Welcome Back!"
                : "Create Account"}
            </h2>

            <p>
              {activeTab === "login"
                ? "Sign in to continue your PrimeCart journey"
                : "Join PrimeCart and discover amazing deals"}
            </p>
          </div>

          {/* ROLE SELECTION - LOGIN ONLY */}
          {activeTab === "login" && (
            <div className="role-selection">

              <button
                type="button"
                className={
                  role === "customer"
                    ? "role-card selected"
                    : "role-card"
                }
                onClick={() => setRole("customer")}
              >
                <span className="role-icon">♟</span>

                <span className="role-text">
                  <strong>Customer</strong>
                  <small>Shop & Explore</small>
                </span>

                {role === "customer" && (
                  <span className="role-check">✓</span>
                )}
              </button>

              <button
                type="button"
                className={
                  role === "admin"
                    ? "role-card selected"
                    : "role-card"
                }
                onClick={() => setRole("admin")}
              >
                <span className="role-icon admin-icon">⬟</span>

                <span className="role-text">
                  <strong>Admin</strong>
                  <small>Manage & Control</small>
                </span>

                {role === "admin" && (
                  <span className="role-check">✓</span>
                )}
              </button>

            </div>
          )}

          {/* AUTH FORM */}
          <form
            onSubmit={
              activeTab === "login"
                ? handleLogin
                : handleRegister
            }
          >

            {/* FULL NAME - REGISTER ONLY */}
            {activeTab === "register" && (
              <div className="input-group">
                <span className="input-icon">♙</span>

                <input
                  type="text"
                  name="fullName"
                  placeholder="Full Name"
                  value={form.fullName}
                  onChange={updateField}
                  autoComplete="name"
                  required
                />
              </div>
            )}

            {/* EMAIL */}
            <div className="input-group">
              <span className="input-icon">✉</span>

              <input
                type="email"
                name="email"
                placeholder="Email Address"
                value={form.email}
                onChange={updateField}
                autoComplete="email"
                required
              />
            </div>

            {/* PASSWORD */}
            <div className="input-group">
              <span className="input-icon">♙</span>

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Password"
                value={form.password}
                onChange={updateField}
                autoComplete={
                  activeTab === "login"
                    ? "current-password"
                    : "new-password"
                }
                required
              />

              <button
                type="button"
                className="eye-button"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? "◉" : "◎"}
              </button>
            </div>

            {/* CONFIRM PASSWORD */}
            {activeTab === "register" && (
              <div className="input-group">
                <span className="input-icon">♙</span>

                <input
                  type={
                    showConfirmPassword ? "text" : "password"
                  }
                  name="confirmPassword"
                  placeholder="Confirm Password"
                  value={form.confirmPassword}
                  onChange={updateField}
                  autoComplete="new-password"
                  required
                />

                <button
                  type="button"
                  className="eye-button"
                  onClick={() =>
                    setShowConfirmPassword(!showConfirmPassword)
                  }
                  aria-label="Toggle confirm password visibility"
                >
                  {showConfirmPassword ? "◉" : "◎"}
                </button>
              </div>
            )}

            {/* LOGIN OPTIONS */}
            {activeTab === "login" && (
              <div className="form-options">

                <label className="remember">
                  <input type="checkbox" />
                  Remember Me
                </label>

                <button
                  type="button"
                  className="forgot-button"
                  onClick={handleForgotPassword}
                  disabled={loading}
                >
                  Forgot Password?
                </button>

              </div>
            )}

            {/* MESSAGE */}
            {message.text && (
              <div
                className={`message ${message.type}`}
                role="alert"
              >
                {message.type === "success" ? "✓ " : "! "}
                {message.text}
              </div>
            )}

            {/* SUBMIT */}
            <button
              type="submit"
              className="submit-button"
              disabled={loading}
            >
              {loading
                ? "Please wait..."
                : activeTab === "login"
                ? "Login  →"
                : "Create Account  →"}
            </button>

          </form>

          {/* SOCIAL LOGIN */}
          <div className="divider">
            <span />
            <p>or continue with</p>
            <span />
          </div>

          <div className="social-buttons">

            <button
              type="button"
              onClick={() => handleOAuth("google")}
              disabled={loading}
            >
              <span className="google-icon">G</span>
              Continue with Google
            </button>

            <button
              type="button"
              onClick={() => handleOAuth("github")}
              disabled={loading}
            >
              <span className="github-icon">●</span>
              Continue with GitHub
            </button>

          </div>

          {/* BOTTOM SWITCH */}
          <div className="bottom-text">

            {activeTab === "login" ? (
              <>
                Don’t have an account?

                <button
                  type="button"
                  onClick={() => switchTab("register")}
                >
                  Register now
                </button>
              </>
            ) : (
              <>
                Already have an account?

                <button
                  type="button"
                  onClick={() => switchTab("login")}
                >
                  Login now
                </button>
              </>
            )}

          </div>

        </div>
      </section>

      {/* STYLES */}
      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .prime-auth {
          min-height: 100vh;
          padding: 24px 4.5%;
          background: #fbf8f4;
          color: #171717;
          font-family: Arial, Helvetica, sans-serif;
          position: relative;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          align-items: center;
        }

        .background-circle {
          position: absolute;
          border: 2px solid rgba(198, 143, 18, 0.16);
          border-radius: 50%;
          pointer-events: none;
        }

        .circle-one {
          width: 350px;
          height: 350px;
          right: -210px;
          top: 40px;
        }

        .circle-two {
          width: 200px;
          height: 200px;
          left: -150px;
          bottom: -70px;
        }

        .top-header {
          width: 100%;
          max-width: 1450px;
          height: 65px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 22px;
          z-index: 1;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #171717;
          text-decoration: none;
          font-size: 34px;
          font-weight: 800;
        }

        .brand img {
          width: 48px;
          height: 48px;
          object-fit: contain;
        }

        .brand > span > span {
          color: #c28a0d;
        }

        .home-link {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #171717;
          font-size: 15px;
          text-decoration: none;
        }

        .home-link svg {
          width: 22px;
          height: 22px;
        }

        .auth-card {
          width: 100%;
          max-width: 1450px;
          min-height: 690px;
          flex: 1;
          display: grid;
          grid-template-columns: 1fr 1.08fr;
          background: white;
          border-radius: 28px;
          overflow: hidden;
          box-shadow: 0 12px 45px rgba(116, 83, 20, 0.12);
          border: 1px solid #eee5d8;
          z-index: 1;
        }

        .brand-panel {
          background:
            radial-gradient(circle at 85% 15%, rgba(255,255,255,.8), transparent 35%),
            linear-gradient(140deg, #fffaf0, #f8e8cb 65%, #e6bb66);
          display: flex;
          align-items: center;
          overflow: hidden;
          position: relative;
          padding: 55px 9%;
        }

        .brand-content {
          width: 100%;
          position: relative;
          z-index: 1;
        }

        .brand-tag {
          background: rgba(255, 228, 162, .58);
          border-radius: 30px;
          padding: 12px 20px;
          width: fit-content;
          font-size: 14px;
          margin-bottom: 25px;
        }

        .brand-tag span {
          color: #c18a0c;
          margin-right: 7px;
        }

        .brand-panel h1 {
          font-size: clamp(42px, 5vw, 68px);
          line-height: 1.04;
          letter-spacing: -2px;
          margin: 0 0 20px;
          font-weight: 800;
        }

        .brand-panel h1 span {
          color: #c28a0d;
        }

        .brand-description {
          max-width: 440px;
          color: #35302b;
          font-size: 19px;
          line-height: 1.55;
          margin: 0;
        }

        .features {
          display: flex;
          gap: 22px;
          margin-top: 34px;
          flex-wrap: wrap;
        }

        .feature {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .feature > span {
          color: #b47d09;
          font-size: 31px;
        }

        .feature p {
          font-size: 13px;
          line-height: 1.5;
          margin: 0;
        }

        .shopping-art {
          height: 285px;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-top: 30px;
        }

        .art-glow {
          position: absolute;
          width: 300px;
          height: 210px;
          border-radius: 50%;
          background: rgba(255,255,255,.6);
          filter: blur(30px);
        }

        .shopping-cart {
          width: 280px;
          height: 160px;
          position: relative;
          z-index: 1;
          margin-top: 65px;
        }

        .cart-handle {
          position: absolute;
          width: 38px;
          height: 95px;
          border: 7px solid #ba810e;
          border-right: none;
          border-radius: 12px 0 0 0;
          left: 0;
          top: -36px;
          transform: rotate(-15deg);
        }

        .cart-body {
          position: absolute;
          width: 240px;
          height: 112px;
          left: 28px;
          top: 0;
          border: 7px solid #c18b19;
          border-top: 9px solid #d3a23d;
          border-radius: 8px 8px 35px 15px;
          transform: skew(-8deg);
          background: rgba(255,255,255,.2);
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 10px;
        }

        .bag {
          font-size: 65px;
          transform: skew(8deg);
        }

        .bag-two {
          font-size: 55px;
        }

        .cart-base {
          position: absolute;
          width: 180px;
          height: 8px;
          background: #ba810e;
          left: 75px;
          bottom: 5px;
          border-radius: 10px;
        }

        .cart-wheel {
          position: absolute;
          width: 23px;
          height: 23px;
          border: 6px solid #a8730b;
          border-radius: 50%;
          bottom: -20px;
        }

        .wheel-one {
          left: 85px;
        }

        .wheel-two {
          right: 28px;
        }

        .gift {
          position: absolute;
          font-size: 54px;
          bottom: 5px;
          z-index: 2;
        }

        .gift-left {
          left: 0;
        }

        .gift-right {
          right: 0;
        }

        .form-panel {
          padding: 25px clamp(28px, 5vw, 65px);
          display: flex;
          flex-direction: column;
          justify-content: center;
          min-width: 0;
        }

        .auth-tabs {
          display: grid;
          grid-template-columns: 1fr 1fr;
          border-bottom: 1px solid #e7e3df;
          margin-bottom: 40px;
        }

        .tab {
          border: none;
          background: transparent;
          padding: 14px 5px 20px;
          font-size: 21px;
          cursor: pointer;
          color: #252525;
          position: relative;
        }

        .tab span {
          margin-right: 12px;
          font-size: 22px;
        }

        .tab.active {
          color: #b6800a;
          font-weight: 700;
        }

        .tab.active::after {
          content: "";
          position: absolute;
          bottom: -1px;
          left: 0;
          width: 100%;
          height: 3px;
          background: #c18b13;
        }

        .form-heading {
          margin-bottom: 26px;
        }

        .form-heading h2 {
          font-size: 36px;
          letter-spacing: -1px;
          margin: 0 0 8px;
        }

        .form-heading p {
          color: #777;
          font-size: 16px;
          margin: 0;
          line-height: 1.5;
        }

        .role-selection {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 18px;
          margin-bottom: 30px;
        }

        .role-card {
          border: 1px solid #dedbd7;
          background: #fff;
          border-radius: 13px;
          padding: 15px;
          display: flex;
          align-items: center;
          gap: 12px;
          text-align: left;
          cursor: pointer;
          min-width: 0;
          transition: .2s;
        }

        .role-card.selected {
          border: 1.5px solid #c18b13;
          background: #fff8e7;
        }

        .role-icon {
          font-size: 27px;
          color: #b78310;
        }

        .admin-icon {
          color: #272727;
        }

        .role-text {
          display: flex;
          flex-direction: column;
          gap: 4px;
          min-width: 0;
        }

        .role-text strong {
          font-size: 15px;
        }

        .role-text small {
          font-size: 12px;
          color: #777;
        }

        .role-check {
          margin-left: auto;
          background: #c18b13;
          color: white;
          width: 25px;
          height: 25px;
          border-radius: 50%;
          display: grid;
          place-items: center;
          flex-shrink: 0;
        }

        form {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }

        .input-group {
          min-height: 59px;
          border: 1px solid #dedbd7;
          border-radius: 12px;
          display: flex;
          align-items: center;
          padding: 0 16px;
          transition: .2s;
        }

        .input-group:focus-within {
          border-color: #c18b13;
          box-shadow: 0 0 0 3px rgba(193,139,19,.09);
        }

        .input-icon {
          color: #34343f;
          font-size: 23px;
          width: 35px;
          flex-shrink: 0;
        }

        .input-group input {
          width: 100%;
          min-width: 0;
          border: none;
          outline: none;
          background: transparent;
          font-size: 16px;
          color: #222;
          padding: 15px 5px;
        }

        .input-group input::placeholder {
          color: #999;
        }

        .eye-button {
          border: none;
          background: transparent;
          cursor: pointer;
          font-size: 23px;
          color: #676773;
          padding: 5px;
        }

        .form-options {
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
          margin: 5px 0 10px;
        }

        .remember {
          display: flex;
          align-items: center;
          gap: 9px;
          font-size: 14px;
          cursor: pointer;
        }

        .remember input {
          width: 17px;
          height: 17px;
          accent-color: #bd870f;
        }

        .forgot-button {
          border: none;
          background: none;
          color: #ae770b;
          font-size: 14px;
          font-weight: 600;
          cursor: pointer;
        }

        .submit-button {
          height: 60px;
          border: none;
          border-radius: 12px;
          background: linear-gradient(110deg, #e4b43b, #bb800c);
          color: white;
          font-size: 17px;
          font-weight: 700;
          cursor: pointer;
          transition: .2s;
          box-shadow: 0 5px 15px rgba(188,130,12,.16);
        }

        .submit-button:hover {
          filter: brightness(1.05);
          transform: translateY(-1px);
        }

        button:disabled {
          opacity: .65;
          cursor: not-allowed;
        }

        .message {
          padding: 12px 14px;
          border-radius: 9px;
          font-size: 13px;
          line-height: 1.5;
        }

        .message.error {
          background: #fff0f0;
          color: #c62828;
          border: 1px solid #ffd0d0;
        }

        .message.success {
          background: #effaf1;
          color: #23763a;
          border: 1px solid #c9ebd0;
        }

        .divider {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 25px 0 18px;
        }

        .divider span {
          height: 1px;
          flex: 1;
          background: #dedbd7;
        }

        .divider p {
          color: #444;
          font-size: 14px;
          margin: 0;
          white-space: nowrap;
        }

        .social-buttons {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
        }

        .social-buttons button {
          min-height: 53px;
          background: white;
          border: 1px solid #dedbd7;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          font-size: 13px;
          cursor: pointer;
          transition: .2s;
          color: #222;
        }

        .social-buttons button:hover {
          background: #fff9ed;
          border-color: #c18b13;
        }

        .google-icon {
          font-weight: 800;
          font-size: 21px;
          color: #4285f4;
        }

        .github-icon {
          font-size: 21px;
          color: #111;
        }

        .bottom-text {
          margin-top: 28px;
          text-align: center;
          font-size: 14px;
          color: #444;
        }

        .bottom-text button {
          border: none;
          background: none;
          color: #b47d09;
          font-weight: 700;
          font-size: 14px;
          margin-left: 7px;
          cursor: pointer;
        }

        @media (max-width: 1000px) {
          .auth-card {
            grid-template-columns: 1fr 1.1fr;
          }

          .brand-panel {
            padding: 35px 7%;
          }

          .brand-panel h1 {
            font-size: 44px;
          }

          .shopping-art {
            transform: scale(.85);
            margin-left: -15px;
            margin-right: -15px;
          }

          .form-panel {
            padding: 25px;
          }
        }

        @media (max-width: 750px) {
          .prime-auth {
            padding: 15px;
          }

          .top-header {
            height: 55px;
            margin-bottom: 15px;
          }

          .brand {
            font-size: 26px;
          }

          .brand img {
            width: 38px;
            height: 38px;
          }

          .home-link {
            font-size: 12px;
          }

          .auth-card {
            display: flex;
            flex-direction: column;
            min-height: auto;
            border-radius: 20px;
          }

          .brand-panel {
            min-height: 230px;
            padding: 28px;
          }

          .brand-tag {
            font-size: 11px;
            margin-bottom: 14px;
            padding: 9px 13px;
          }

          .brand-panel h1 {
            font-size: 37px;
            margin-bottom: 10px;
          }

          .brand-description {
            font-size: 14px;
            max-width: 330px;
          }

          .features {
            gap: 15px;
            margin-top: 18px;
          }

          .feature > span {
            font-size: 23px;
          }

          .feature p {
            font-size: 10px;
          }

          .shopping-art {
            display: none;
          }

          .form-panel {
            padding: 25px 20px 30px;
          }

          .auth-tabs {
            margin-bottom: 25px;
          }

          .tab {
            font-size: 18px;
            padding-bottom: 15px;
          }

          .form-heading h2 {
            font-size: 29px;
          }

          .form-heading p {
            font-size: 13px;
          }

          .role-selection {
            gap: 9px;
            margin-bottom: 20px;
          }

          .role-card {
            padding: 11px 8px;
            gap: 6px;
          }

          .role-icon {
            font-size: 21px;
          }

          .role-text strong {
            font-size: 12px;
          }

          .role-text small {
            font-size: 10px;
          }

          .role-check {
            width: 19px;
            height: 19px;
            font-size: 11px;
          }

          .input-group {
            min-height: 53px;
          }

          .input-group input {
            font-size: 14px;
          }

          .submit-button {
            height: 54px;
          }

          .social-buttons {
            grid-template-columns: 1fr;
            gap: 10px;
          }

          .social-buttons button {
            min-height: 48px;
          }

          .bottom-text {
            margin-top: 22px;
          }
        }

        @media (max-width: 380px) {
          .home-link {
            font-size: 11px;
          }

          .brand {
            font-size: 23px;
          }

          .role-card {
            gap: 4px;
            padding: 9px 5px;
          }

          .role-text small {
            font-size: 9px;
          }
        }
      `}</style>
    </main>
  );
}
