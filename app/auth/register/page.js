
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function RegisterPage() {
  const supabase = createClient();
  const router = useRouter();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const updateField = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setMessage({ type: "", text: "" });

    const fullName = form.fullName.trim();
    const email = form.email.trim().toLowerCase();

    if (fullName.length < 2) {
      setMessage({
        type: "error",
        text: "Please enter your full name.",
      });
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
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
        email,
        password: form.password,
        options: {
          data: {
            full_name: fullName,
            role: "customer",
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) throw error;

      if (!data.user) {
        throw new Error("Registration could not be completed.");
      }

      if (!data.session) {
        setMessage({
          type: "success",
          text: "Your account has been created! Please verify your email using the link sent to your inbox.",
        });
        setForm({
          fullName: "",
          email: "",
          password: "",
          confirmPassword: "",
        });
        return;
      }

      setMessage({
        type: "success",
        text: "Account created successfully! Redirecting...",
      });

      router.replace("/dashboard");
    } catch (error) {
      let errorMessage = error.message || "Registration failed.";

      if (error.message?.toLowerCase().includes("already registered")) {
        errorMessage = "This email is already registered. Please login.";
      }

      setMessage({
        type: "error",
        text: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="register-page">
      <div className="gold-circle circle-one" />
      <div className="gold-circle circle-two" />

      <header className="header">
        <Link href="/" className="logo">
          <img src="/logo.png" alt="PrimeCart Logo" />
          <span>Prime<span className="gold-text">Cart</span></span>
        </Link>

        <Link href="/" className="home-link">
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
        </Link>
      </header>

      <section className="register-card">

        {/* LEFT BRAND PANEL */}

        <div className="left-panel">
          <div className="left-content">

            <div className="tag">
              <span>✦</span> Smart Shopping, Better Living
            </div>

            <h1>
              Join the
              <br />
              Prime<span>Cart</span>
              <br />
              Family!
            </h1>

            <p className="description">
              Create your account and discover premium products,
              exclusive offers and amazing shopping experiences.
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
              <div className="gift gift-one">🎁</div>
              <div className="cart">
                <div className="cart-items">
                  <span>🛍️</span>
                  <span>🛍️</span>
                </div>
                <div className="cart-wheels">
                  <i />
                  <i />
                </div>
              </div>
              <div className="gift gift-two">🎁</div>
            </div>

          </div>
        </div>

        {/* RIGHT REGISTER FORM */}

        <div className="right-panel">

          <div className="form-tabs">
            <Link href="/auth/login" className="tab">
              <span>♟</span> Login
            </Link>

            <div className="tab active">
              <span>☑</span> Register
            </div>
          </div>

          <div className="heading">
            <h2>Create Account</h2>
            <p>
              Get started with your PrimeCart shopping journey.
            </p>
          </div>

          <div className="customer-label">
            <span className="customer-icon">♟</span>
            <div>
              <strong>Customer Account</strong>
              <small>Shop, Explore & Enjoy</small>
            </div>
            <span className="check">✓</span>
          </div>

          <form onSubmit={handleRegister}>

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

            <div className="input-group">
              <span className="input-icon">♙</span>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Create Password"
                value={form.password}
                onChange={updateField}
                autoComplete="new-password"
                minLength={8}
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

            <div className="input-group">
              <span className="input-icon">♙</span>
              <input
                type={showConfirmPassword ? "text" : "password"}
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

            <div className="terms">
              <span>🔒</span>
              Your personal information is securely protected.
            </div>

            {message.text && (
              <div className={`message ${message.type}`}>
                {message.type === "success" ? "✓ " : "! "}
                {message.text}
              </div>
            )}

            <button
              type="submit"
              className="submit-button"
              disabled={loading}
            >
              {loading ? "Creating Account..." : "Create Account  →"}
            </button>

          </form>

          <div className="divider">
            <span />
            <p>or continue with</p>
            <span />
          </div>

          <div className="social-buttons">
            <button
              type="button"
              disabled={loading}
              onClick={async () => {
                setLoading(true);
                const { error } = await supabase.auth.signInWithOAuth({
                  provider: "google",
                  options: {
                    redirectTo: `${window.location.origin}/auth/callback`,
                  },
                });
                if (error) {
                  setMessage({ type: "error", text: error.message });
                  setLoading(false);
                }
              }}
            >
              <span className="google">G</span>
              Google
            </button>

            <button
              type="button"
              disabled={loading}
              onClick={async () => {
                setLoading(true);
                const { error } = await supabase.auth.signInWithOAuth({
                  provider: "github",
                  options: {
                    redirectTo: `${window.location.origin}/auth/callback`,
                  },
                });
                if (error) {
                  setMessage({ type: "error", text: error.message });
                  setLoading(false);
                }
              }}
            >
              <span className="github">●</span>
              GitHub
            </button>
          </div>

          <div className="bottom-text">
            Already have an account?
            <Link href="/auth/login">Login now</Link>
          </div>

        </div>
      </section>

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .register-page {
          min-height: 100vh;
          padding: 22px 4.5%;
          background: #fbf8f4;
          font-family: Arial, Helvetica, sans-serif;
          color: #171717;
          display: flex;
          flex-direction: column;
          align-items: center;
          position: relative;
          overflow: hidden;
        }

        .gold-circle {
          position: absolute;
          border: 2px solid rgba(193, 139, 19, .17);
          border-radius: 50%;
          pointer-events: none;
        }

        .circle-one {
          width: 350px;
          height: 350px;
          right: -220px;
          top: 40px;
        }

        .circle-two {
          width: 220px;
          height: 220px;
          left: -170px;
          bottom: -80px;
        }

        .header {
          width: 100%;
          max-width: 1450px;
          display: flex;
          justify-content: space-between;
          align-items: center;
          min-height: 65px;
          margin-bottom: 22px;
          z-index: 1;
        }

        .logo {
          display: flex;
          align-items: center;
          gap: 10px;
          color: #171717;
          text-decoration: none;
          font-size: 34px;
          font-weight: 800;
        }

        .logo img {
          width: 48px;
          height: 48px;
          object-fit: contain;
        }

        .gold-text {
          color: #c28a0d;
        }

        .home-link {
          display: flex;
          gap: 9px;
          align-items: center;
          color: #222;
          text-decoration: none;
          font-size: 15px;
        }

        .home-link svg {
          width: 22px;
          height: 22px;
        }

        .register-card {
          width: 100%;
          max-width: 1450px;
          flex: 1;
          min-height: 690px;
          display: grid;
          grid-template-columns: 1fr 1.08fr;
          background: white;
          border: 1px solid #eee5d8;
          border-radius: 28px;
          overflow: hidden;
          box-shadow: 0 12px 45px rgba(116, 83, 20, .12);
          z-index: 1;
        }

        .left-panel {
          background:
            radial-gradient(circle at 85% 15%, rgba(255,255,255,.8), transparent 35%),
            linear-gradient(140deg, #fffaf0, #f8e8cb 65%, #e6bb66);
          display: flex;
          align-items: center;
          padding: 50px 9%;
          overflow: hidden;
        }

        .left-content {
          width: 100%;
        }

        .tag {
          display: inline-block;
          background: rgba(255, 228, 162, .58);
          border-radius: 30px;
          padding: 12px 18px;
          font-size: 14px;
          margin-bottom: 25px;
        }

        .tag span {
          color: #c18a0c;
          margin-right: 6px;
        }

        .left-panel h1 {
          font-size: clamp(42px, 5vw, 68px);
          line-height: 1.04;
          letter-spacing: -2px;
          margin: 0 0 18px;
          font-weight: 800;
        }

        .left-panel h1 span {
          color: #c28a0d;
        }

        .description {
          font-size: 18px;
          line-height: 1.55;
          color: #484038;
          max-width: 440px;
        }

        .features {
          display: flex;
          flex-wrap: wrap;
          gap: 22px;
          margin-top: 30px;
        }

        .feature {
          display: flex;
          align-items: center;
          gap: 9px;
        }

        .feature span {
          color: #b47d09;
          font-size: 30px;
        }

        .feature p {
          font-size: 13px;
          line-height: 1.5;
        }

        .shopping-art {
          position: relative;
          height: 245px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-top: 25px;
        }

        .cart {
          width: 260px;
          height: 120px;
          position: relative;
          border: 7px solid #c18b19;
          border-top: 8px solid #d3a23d;
          border-radius: 8px 8px 30px 15px;
          transform: skew(-7deg);
          background: rgba(255,255,255,.25);
          display: flex;
          justify-content: center;
          align-items: center;
          z-index: 1;
        }

        .cart-items {
          display: flex;
          gap: 10px;
          font-size: 65px;
        }

        .cart-wheels {
          position: absolute;
          bottom: -27px;
          width: 85%;
          display: flex;
          justify-content: space-between;
        }

        .cart-wheels i {
          width: 23px;
          height: 23px;
          border: 6px solid #a8730b;
          border-radius: 50%;
          background: white;
        }

        .gift {
          position: absolute;
          font-size: 55px;
          bottom: 0;
        }

        .gift-one { left: 0; }
        .gift-two { right: 0; }

        .right-panel {
          padding: 25px clamp(28px, 5vw, 65px);
          display: flex;
          flex-direction: column;
          justify-content: center;
          min-width: 0;
        }

        .form-tabs {
          display: grid;
          grid-template-columns: 1fr 1fr;
          border-bottom: 1px solid #e7e3df;
          margin-bottom: 30px;
        }

        .tab {
          padding: 14px 5px 19px;
          text-align: center;
          color: #252525;
          text-decoration: none;
          font-size: 21px;
          position: relative;
        }

        .tab span {
          margin-right: 10px;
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

        .heading {
          margin-bottom: 23px;
        }

        .heading h2 {
          font-size: 35px;
          letter-spacing: -1px;
          margin: 0 0 8px;
        }

        .heading p {
          color: #777;
          font-size: 15px;
          line-height: 1.5;
          margin: 0;
        }

        .customer-label {
          border: 1px solid #c18b13;
          background: #fff8e7;
          border-radius: 12px;
          padding: 13px 16px;
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 22px;
        }

        .customer-icon {
          color: #b78310;
          font-size: 26px;
        }

        .customer-label div {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .customer-label strong {
          font-size: 14px;
        }

        .customer-label small {
          color: #777;
          font-size: 12px;
        }

        .check {
          margin-left: auto;
          width: 24px;
          height: 24px;
          display: grid;
          place-items: center;
          background: #c18b13;
          color: white;
          border-radius: 50%;
        }

        form {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .input-group {
          min-height: 57px;
          display: flex;
          align-items: center;
          border: 1px solid #dedbd7;
          border-radius: 11px;
          padding: 0 15px;
          transition: .2s;
        }

        .input-group:focus-within {
          border-color: #c18b13;
          box-shadow: 0 0 0 3px rgba(193,139,19,.09);
        }

        .input-icon {
          width: 34px;
          font-size: 22px;
          color: #444;
          flex-shrink: 0;
        }

        .input-group input {
          width: 100%;
          min-width: 0;
          padding: 14px 5px;
          border: none;
          outline: none;
          background: transparent;
          font-size: 15px;
          color: #222;
        }

        .input-group input::placeholder {
          color: #999;
        }

        .eye-button {
          background: transparent;
          border: none;
          color: #666;
          cursor: pointer;
          font-size: 23px;
          padding: 5px;
        }

        .terms {
          display: flex;
          gap: 8px;
          align-items: center;
          color: #777;
          font-size: 12px;
          margin: 2px 0;
        }

        .submit-button {
          height: 58px;
          border: none;
          border-radius: 11px;
          background: linear-gradient(110deg, #e4b43b, #bb800c);
          color: white;
          font-size: 17px;
          font-weight: 700;
          cursor: pointer;
          transition: .2s;
          box-shadow: 0 5px 15px rgba(188,130,12,.16);
        }

        .submit-button:hover {
          filter: brightness(1.06);
          transform: translateY(-1px);
        }

        button:disabled {
          opacity: .6;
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
          margin: 22px 0 17px;
        }

        .divider span {
          flex: 1;
          height: 1px;
          background: #dedbd7;
        }

        .divider p {
          font-size: 13px;
          color: #555;
          white-space: nowrap;
        }

        .social-buttons {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 14px;
        }

        .social-buttons button {
          min-height: 51px;
          background: white;
          border: 1px solid #dedbd7;
          border-radius: 11px;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 9px;
          font-size: 14px;
          cursor: pointer;
        }

        .social-buttons button:hover {
          border-color: #c18b13;
          background: #fffaf0;
        }

        .google {
          font-size: 21px;
          font-weight: 800;
          color: #4285f4;
        }

        .github {
          font-size: 21px;
          color: #111;
        }

        .bottom-text {
          text-align: center;
          margin-top: 24px;
          color: #444;
          font-size: 14px;
        }

        .bottom-text a {
          color: #b47d09;
          font-weight: 700;
          text-decoration: none;
          margin-left: 6px;
        }

        @media(max-width: 1000px) {
          .register-card {
            grid-template-columns: 1fr 1.1fr;
          }

          .left-panel h1 {
            font-size: 45px;
          }

          .right-panel {
            padding: 25px;
          }
        }

        @media(max-width: 750px) {
          .register-page {
            padding: 15px;
          }

          .header {
            min-height: 55px;
            margin-bottom: 15px;
          }

          .logo {
            font-size: 26px;
          }

          .logo img {
            width: 38px;
            height: 38px;
          }

          .home-link {
            font-size: 12px;
          }

          .register-card {
            display: flex;
            flex-direction: column;
            min-height: auto;
            border-radius: 20px;
          }

          .left-panel {
            min-height: 220px;
            padding: 26px;
          }

          .tag {
            font-size: 11px;
            padding: 9px 13px;
            margin-bottom: 12px;
          }

          .left-panel h1 {
            font-size: 37px;
            margin-bottom: 10px;
          }

          .description {
            font-size: 13px;
          }

          .features {
            margin-top: 15px;
            gap: 15px;
          }

          .feature span {
            font-size: 22px;
          }

          .feature p {
            font-size: 10px;
          }

          .shopping-art {
            display: none;
          }

          .right-panel {
            padding: 24px 20px 30px;
          }

          .form-tabs {
            margin-bottom: 24px;
          }

          .tab {
            font-size: 18px;
          }

          .heading h2 {
            font-size: 29px;
          }

          .heading p {
            font-size: 13px;
          }

          .social-buttons {
            grid-template-columns: 1fr;
          }
        }

        @media(max-width: 380px) {
          .logo {
            font-size: 23px;
          }

          .home-link {
            font-size: 11px;
          }
        }
      `}</style>
    </main>
  );
}
