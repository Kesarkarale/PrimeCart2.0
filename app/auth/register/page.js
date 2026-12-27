
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { createClient } from "@/Lib/Supabase/client";

export default function RegisterPage() {
  const router = useRouter();
  const supabase = createClient();

  const [role, setRole] = useState("customer");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleRegister = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");

    if (role === "admin") {
      setError(
        "Admin accounts require authorization. Please contact the store owner."
      );
      return;
    }

    const cleanName = fullName.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (!cleanName || !cleanEmail || !password || !confirmPassword) {
      setError("Please fill in all fields.");
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email: cleanEmail,
        password,
        options: {
          data: {
            full_name: cleanName,
            role: "customer",
          },
          emailRedirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (signUpError) {
        throw signUpError;
      }

      if (data.session) {
        setSuccess("Account created successfully! Redirecting...");
        setTimeout(() => router.push("/dashboard"), 1200);
      } else {
        setSuccess(
          "Registration successful! Please check your email and verify your account."
        );
      }
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleOAuth = async (provider) => {
    setError("");
    setSuccess("");

    if (role === "admin") {
      setError("Admin accounts require authorization.");
      return;
    }

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider,
        options: {
          redirectTo: `${window.location.origin}/auth/callback`,
        },
      });

      if (error) throw error;
    } catch (err) {
      setError(err.message || "Unable to continue with this provider.");
    }
  };

  return (
    <main className="register-page">
      <section className="register-shell">

        {/* LEFT BRAND SECTION */}
        <div className="brand-panel">
          <div className="brand-content">
            <div className="logo-area">
              <Image
                src="/logo.png"
                alt="PrimeCart Logo"
                width={55}
                height={55}
                priority
              />
              <span>PrimeCart</span>
            </div>

            <div className="brand-message">
              <span className="eyebrow">WELCOME TO PRIME CART</span>
              <h1>
                Shopping made
                <br />
                <span>smarter.</span>
              </h1>

              <p>
                Discover a smarter shopping experience with exclusive deals,
                personalized recommendations and premium products.
              </p>

              <div className="feature-list">
                <div className="feature">
                  <span className="feature-icon">✦</span>
                  <span>Exclusive shopping experience</span>
                </div>
                <div className="feature">
                  <span className="feature-icon">✦</span>
                  <span>Personalized product discovery</span>
                </div>
                <div className="feature">
                  <span className="feature-icon">✦</span>
                  <span>Secure and seamless checkout</span>
                </div>
              </div>
            </div>

            <div className="brand-footer">
              © 2026 PrimeCart. All rights reserved.
            </div>
          </div>

          <div className="gold-circle circle-one"></div>
          <div className="gold-circle circle-two"></div>
        </div>

        {/* RIGHT REGISTER SECTION */}
        <div className="form-panel">
          <div className="form-container">

            <div className="mobile-logo">
              <Image
                src="/logo.png"
                alt="PrimeCart Logo"
                width={45}
                height={45}
              />
              <span>PrimeCart</span>
            </div>

            <div className="form-heading">
              <span className="eyebrow">CREATE YOUR ACCOUNT</span>
              <h2>Get started today</h2>
              <p>Create your PrimeCart account to continue.</p>
            </div>

            {/* CUSTOMER / ADMIN SELECTOR */}
            <div className="role-selection">
              <button
                type="button"
                className={`role-card ${role === "customer" ? "selected" : ""}`}
                onClick={() => {
                  setRole("customer");
                  setError("");
                }}
              >
                <span className="role-icon">🛍️</span>
                <span className="role-text">
                  <strong>Customer</strong>
                  <small>Shop products</small>
                </span>
                <span className="radio-dot">
                  {role === "customer" ? "✓" : ""}
                </span>
              </button>

              <button
                type="button"
                className={`role-card ${role === "admin" ? "selected" : ""}`}
                onClick={() => {
                  setRole("admin");
                  setError("");
                }}
              >
                <span className="role-icon">⚙️</span>
                <span className="role-text">
                  <strong>Admin</strong>
                  <small>Manage store</small>
                </span>
                <span className="radio-dot">
                  {role === "admin" ? "✓" : ""}
                </span>
              </button>
            </div>

            <form onSubmit={handleRegister}>

              <div className="input-group">
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  autoComplete="name"
                  required
                />
              </div>

              <div className="input-group">
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="Enter your email address"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="input-group">
                <label>Password</label>
                <div className="password-wrapper">
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Create a password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    className="eye-button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? "🙈" : "👁"}
                  </button>
                </div>
                <small className="input-hint">
                  Use at least 8 characters.
                </small>
              </div>

              <div className="input-group">
                <label>Confirm Password</label>
                <div className="password-wrapper">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    placeholder="Confirm your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    className="eye-button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    aria-label={
                      showConfirmPassword ? "Hide password" : "Show password"
                    }
                  >
                    {showConfirmPassword ? "🙈" : "👁"}
                  </button>
                </div>
              </div>

              {role === "admin" && (
                <div className="admin-notice">
                  Admin accounts can only be created or authorized by the
                  store owner.
                </div>
              )}

              {error && <div className="message error-message">{error}</div>}
              {success && (
                <div className="message success-message">{success}</div>
              )}

              <button
                type="submit"
                className="submit-button"
                disabled={loading}
              >
                {loading ? "Creating Account..." : "Create Account"}
                {!loading && <span>→</span>}
              </button>
            </form>

            <div className="divider">
              <span></span>
              <p>OR CONTINUE WITH</p>
              <span></span>
            </div>

            <div className="social-buttons">
              <button
                type="button"
                onClick={() => handleOAuth("google")}
                disabled={loading || role === "admin"}
              >
                <strong>G</strong> Google
              </button>

              <button
                type="button"
                onClick={() => handleOAuth("github")}
                disabled={loading || role === "admin"}
              >
                <strong>⌘</strong> GitHub
              </button>
            </div>

            <p className="login-link">
              Already have an account?{" "}
              <a href="/auth/login">Sign in</a>
            </p>

            <p className="terms">
              By creating an account, you agree to our{" "}
              <a href="/terms">Terms</a> and{" "}
              <a href="/privacy">Privacy Policy</a>.
            </p>

          </div>
        </div>
      </section>

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .register-page {
          min-height: 100vh;
          padding: 35px;
          display: flex;
          justify-content: center;
          align-items: center;
          background: #f7f7f5;
          font-family: Arial, Helvetica, sans-serif;
          color: #222;
        }

        .register-shell {
          width: 100%;
          max-width: 1180px;
          min-height: 760px;
          display: grid;
          grid-template-columns: 0.92fr 1.08fr;
          background: #fff;
          border-radius: 22px;
          overflow: hidden;
          box-shadow: 0 20px 70px rgba(0, 0, 0, 0.08);
        }

        .brand-panel {
          position: relative;
          overflow: hidden;
          padding: 48px;
          background: #171713;
          color: white;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .brand-content {
          position: relative;
          z-index: 2;
          min-height: 100%;
          display: flex;
          flex-direction: column;
        }

        .logo-area,
        .mobile-logo {
          display: flex;
          align-items: center;
          gap: 12px;
          font-size: 25px;
          font-weight: 800;
        }

        .logo-area span,
        .mobile-logo span {
          letter-spacing: -1px;
        }

        .brand-message {
          margin-top: 125px;
        }

        .eyebrow {
          color: #bd963e;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .brand-message h1 {
          margin: 22px 0;
          font-size: clamp(42px, 4vw, 58px);
          line-height: 1.12;
          letter-spacing: -2px;
        }

        .brand-message h1 span {
          color: #d5ae58;
        }

        .brand-message p {
          max-width: 390px;
          color: #b9b9b1;
          font-size: 14px;
          line-height: 1.9;
        }

        .feature-list {
          margin-top: 35px;
          display: grid;
          gap: 20px;
        }

        .feature {
          display: flex;
          align-items: center;
          gap: 13px;
          font-size: 13px;
          color: #e0e0d9;
        }

        .feature-icon {
          width: 25px;
          height: 25px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: rgba(213, 174, 88, 0.15);
          color: #d5ae58;
        }

        .brand-footer {
          margin-top: 80px;
          color: #888880;
          font-size: 11px;
        }

        .gold-circle {
          position: absolute;
          border: 1px solid rgba(213, 174, 88, 0.16);
          border-radius: 50%;
          pointer-events: none;
        }

        .circle-one {
          width: 360px;
          height: 360px;
          right: -180px;
          top: 160px;
        }

        .circle-two {
          width: 500px;
          height: 500px;
          right: -250px;
          top: 90px;
        }

        .form-panel {
          padding: 45px 65px;
          display: flex;
          justify-content: center;
          align-items: center;
        }

        .form-container {
          width: 100%;
          max-width: 440px;
        }

        .mobile-logo {
          display: none;
        }

        .form-heading {
          margin-bottom: 24px;
        }

        .form-heading h2 {
          margin: 12px 0 8px;
          font-size: 32px;
          letter-spacing: -1px;
        }

        .form-heading p {
          color: #858585;
          font-size: 13px;
          margin: 0;
        }

        .role-selection {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          margin-bottom: 23px;
        }

        .role-card {
          position: relative;
          display: flex;
          align-items: center;
          gap: 10px;
          text-align: left;
          padding: 13px;
          background: #fff;
          border: 1px solid #e8e8e8;
          border-radius: 11px;
          cursor: pointer;
          transition: 0.2s ease;
          color: #333;
        }

        .role-card.selected {
          border: 1.5px solid #bd963e;
          background: #fffaf0;
        }

        .role-icon {
          font-size: 21px;
        }

        .role-text {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .role-text strong {
          font-size: 12px;
        }

        .role-text small {
          color: #888;
          font-size: 10px;
        }

        .radio-dot {
          margin-left: auto;
          width: 18px;
          height: 18px;
          border: 1px solid #ccc;
          border-radius: 50%;
          display: grid;
          place-items: center;
          font-size: 11px;
          color: white;
        }

        .selected .radio-dot {
          background: #bd963e;
          border-color: #bd963e;
        }

        .input-group {
          margin-bottom: 16px;
        }

        .input-group label {
          display: block;
          margin-bottom: 8px;
          font-size: 12px;
          font-weight: 700;
          color: #333;
        }

        .input-group input {
          width: 100%;
          height: 47px;
          border: 1px solid #e3e3e3;
          border-radius: 8px;
          padding: 0 14px;
          outline: none;
          font-size: 13px;
          color: #222;
          background: #fff;
          transition: 0.2s;
        }

        .input-group input:focus {
          border-color: #bd963e;
          box-shadow: 0 0 0 3px rgba(189, 150, 62, 0.1);
        }

        .input-group input::placeholder {
          color: #aaa;
        }

        .password-wrapper {
          position: relative;
        }

        .password-wrapper input {
          padding-right: 48px;
        }

        .eye-button {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          background: transparent;
          border: none;
          cursor: pointer;
          font-size: 17px;
          padding: 5px;
        }

        .input-hint {
          display: block;
          margin-top: 6px;
          color: #999;
          font-size: 10px;
        }

        .admin-notice {
          padding: 11px 13px;
          margin: 5px 0 14px;
          border-radius: 8px;
          background: #fff8e8;
          border: 1px solid #eeddb5;
          color: #765c24;
          font-size: 11px;
          line-height: 1.6;
        }

        .message {
          padding: 12px;
          border-radius: 8px;
          font-size: 12px;
          line-height: 1.5;
          margin: 12px 0;
        }

        .error-message {
          color: #b42318;
          background: #fff0ef;
          border: 1px solid #ffd5d1;
        }

        .success-message {
          color: #167044;
          background: #edfff5;
          border: 1px solid #c6f1d8;
        }

        .submit-button {
          width: 100%;
          height: 49px;
          border: none;
          border-radius: 8px;
          background: #bd963e;
          color: #fff;
          font-weight: 700;
          font-size: 13px;
          cursor: pointer;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 12px;
          transition: 0.2s;
          margin-top: 8px;
        }

        .submit-button:hover:not(:disabled) {
          background: #a9812e;
          transform: translateY(-1px);
        }

        .submit-button:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .divider {
          display: flex;
          align-items: center;
          gap: 13px;
          margin: 22px 0;
        }

        .divider span {
          flex: 1;
          height: 1px;
          background: #eaeaea;
        }

        .divider p {
          color: #999;
          font-size: 9px;
          letter-spacing: 1px;
          white-space: nowrap;
        }

        .social-buttons {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .social-buttons button {
          height: 44px;
          border: 1px solid #e5e5e5;
          border-radius: 8px;
          background: white;
          color: #333;
          cursor: pointer;
          font-size: 12px;
          font-weight: 600;
        }

        .social-buttons button:hover:not(:disabled) {
          border-color: #bd963e;
        }

        .social-buttons button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .social-buttons strong {
          margin-right: 7px;
          font-size: 15px;
        }

        .login-link {
          text-align: center;
          margin-top: 25px;
          color: #777;
          font-size: 12px;
        }

        .login-link a,
        .terms a {
          color: #a9812e;
          font-weight: 700;
          text-decoration: none;
        }

        .terms {
          margin-top: 23px;
          text-align: center;
          color: #999;
          font-size: 10px;
          line-height: 1.7;
        }

        @media (max-width: 900px) {
          .register-page {
            padding: 20px;
          }

          .register-shell {
            grid-template-columns: 0.8fr 1.2fr;
          }

          .brand-panel {
            padding: 35px;
          }

          .form-panel {
            padding: 40px 30px;
          }
        }

        @media (max-width: 650px) {
          .register-page {
            padding: 0;
            background: #fff;
            align-items: flex-start;
          }

          .register-shell {
            min-height: 100vh;
            display: block;
            border-radius: 0;
            box-shadow: none;
          }

          .brand-panel {
            display: none;
          }

          .form-panel {
            padding: 30px 23px;
            min-height: 100vh;
            align-items: flex-start;
          }

          .mobile-logo {
            display: flex;
            margin-bottom: 35px;
            color: #222;
          }

          .form-heading h2 {
            font-size: 28px;
          }

          .role-card {
            padding: 11px 8px;
          }
        }
      `}</style>
    </main>
  );
}
