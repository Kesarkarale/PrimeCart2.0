
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function RegisterPage() {
  const router = useRouter();
  const supabase = createClient();

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (
      !form.full_name.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.password ||
      !form.confirmPassword
    ) {
      setError("Please fill in all fields.");
      return;
    }

    if (!/^\d{10}$/.test(form.phone.trim())) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }

    if (form.password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const { data, error: registerError } =
        await supabase.auth.signUp({
          email: form.email.trim(),
          password: form.password,
          options: {
            emailRedirectTo: `${window.location.origin}/auth/login`,
            data: {
              full_name: form.full_name.trim(),
              phone: form.phone.trim(),
            },
          },
        });

      if (registerError) throw registerError;

      if (data.session) {
        setSuccess("Account created successfully! Redirecting to login...");

        await supabase.auth.signOut();

        setTimeout(() => {
          router.replace("/auth/login");
        }, 1200);
      } else {
        setSuccess(
          "Account created! Please check your email and verify your account before signing in."
        );
      }
    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="register-page">
      <div className="register-wrapper">

        {/* Left Section */}
        <section className="register-info">
          <Link href="/" className="brand">
            <span>Prime</span><strong>Cart</strong>
          </Link>

          <div className="info-content">
            <span className="tag">JOIN PRIMECART</span>

            <h1>
              Your shopping
              <span> journey starts here.</span>
            </h1>

            <p>
              Create your account and enjoy a simple,
              convenient and premium online shopping experience.
            </p>

            <div className="features">
              <div>✓ Discover quality products</div>
              <div>✓ Manage your orders easily</div>
              <div>✓ Enjoy a seamless experience</div>
            </div>
          </div>

          <div className="footer-text">
            © 2026 PrimeCart. All rights reserved.
          </div>
        </section>

        {/* Right Section */}
        <section className="register-form-section">
          <div className="form-container">

            <div className="mobile-brand">
              <Link href="/" className="brand">
                <span>Prime</span><strong>Cart</strong>
              </Link>
            </div>

            <div className="heading">
              <span className="small-tag">CREATE ACCOUNT</span>
              <h2>Create your account</h2>
              <p>Enter your details to get started with PrimeCart.</p>
            </div>

            <form onSubmit={handleRegister}>

              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  name="full_name"
                  placeholder="Enter your full name"
                  value={form.full_name}
                  onChange={handleChange}
                  autoComplete="name"
                  required
                />
              </div>

              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  name="email"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={handleChange}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="tel"
                  name="phone"
                  placeholder="10-digit mobile number"
                  value={form.phone}
                  onChange={handleChange}
                  maxLength={10}
                  inputMode="numeric"
                  autoComplete="tel"
                  required
                />
              </div>

              <div className="form-group">
                <label>Password</label>
                <div className="password-field">
                  <input
                    type={showPassword ? "text" : "password"}
                    name="password"
                    placeholder="Create a password"
                    value={form.password}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label>Confirm Password</label>
                <div className="password-field">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    name="confirmPassword"
                    placeholder="Confirm your password"
                    value={form.confirmPassword}
                    onChange={handleChange}
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                  >
                    {showConfirmPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              {error && (
                <div className="message error">{error}</div>
              )}

              {success && (
                <div className="message success">{success}</div>
              )}

              <button
                type="submit"
                className="register-button"
                disabled={loading}
              >
                {loading ? "Creating Account..." : "Create Account"}
                {!loading && <span>→</span>}
              </button>

            </form>

            <div className="login-link">
              Already have an account?
              <Link href="/auth/login"> Sign In</Link>
            </div>

            <div className="secure-note">
              🔒 Your information is kept secure.
            </div>

          </div>
        </section>
      </div>

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .register-page {
          min-height: 100vh;
          padding: 30px;
          background: #faf8f3;
          display: flex;
          justify-content: center;
          align-items: center;
          font-family: Arial, sans-serif;
        }

        .register-wrapper {
          width: 100%;
          max-width: 1150px;
          background: #fff;
          min-height: 760px;
          display: grid;
          grid-template-columns: 0.9fr 1.1fr;
          border-radius: 22px;
          overflow: hidden;
          box-shadow: 0 15px 60px rgba(60,45,15,0.09);
        }

        .register-info {
          background: linear-gradient(145deg,#fffdf8,#f5edda);
          padding: 45px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .brand {
          color: #252525;
          font-size: 29px;
          font-weight: 800;
          text-decoration: none;
          letter-spacing: -1px;
        }

        .brand strong {
          color: #c39736;
        }

        .info-content {
          max-width: 430px;
          margin: 45px auto;
        }

        .tag,.small-tag {
          color: #b4872e;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .info-content h1 {
          font-size: 46px;
          line-height: 1.2;
          letter-spacing: -1.5px;
          color: #252525;
          margin: 22px 0;
        }

        .info-content h1 span {
          color: #bd9136;
        }

        .info-content p {
          color: #777;
          font-size: 15px;
          line-height: 1.9;
        }

        .features {
          margin-top: 32px;
          display: grid;
          gap: 17px;
          color: #514a3d;
          font-size: 14px;
          font-weight: 600;
        }

        .footer-text {
          font-size: 12px;
          color: #999;
        }

        .register-form-section {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 45px 65px;
        }

        .form-container {
          width: 100%;
          max-width: 410px;
        }

        .mobile-brand {
          display: none;
          margin-bottom: 35px;
        }

        .heading {
          margin-bottom: 25px;
        }

        .heading h2 {
          color: #252525;
          font-size: 31px;
          margin: 12px 0 7px;
          letter-spacing: -1px;
        }

        .heading p {
          color: #888;
          font-size: 13px;
          line-height: 1.6;
        }

        .form-group {
          margin-bottom: 16px;
        }

        .form-group label {
          display: block;
          margin-bottom: 8px;
          color: #333;
          font-size: 13px;
          font-weight: 700;
        }

        .form-group input {
          width: 100%;
          height: 48px;
          padding: 0 14px;
          border: 1px solid #e8e4da;
          border-radius: 8px;
          outline: none;
          color: #333;
          font-size: 13px;
          background: #fff;
        }

        .form-group input:focus {
          border-color: #c39736;
          box-shadow: 0 0 0 3px rgba(195,151,54,0.1);
        }

        .password-field {
          position: relative;
        }

        .password-field input {
          padding-right: 65px;
        }

        .password-field button {
          position: absolute;
          right: 12px;
          top: 50%;
          transform: translateY(-50%);
          border: none;
          background: transparent;
          color: #b4872e;
          font-weight: 700;
          cursor: pointer;
          font-size: 12px;
        }

        .message {
          padding: 11px;
          margin-bottom: 15px;
          border-radius: 7px;
          font-size: 12px;
          line-height: 1.5;
        }

        .error {
          color: #c0392b;
          background: #fff0ef;
          border: 1px solid #ffd3ce;
        }

        .success {
          color: #247a45;
          background: #effaf2;
          border: 1px solid #c9ebd2;
        }

        .register-button {
          width: 100%;
          height: 51px;
          border: none;
          border-radius: 8px;
          background: #c39736;
          color: white;
          font-size: 14px;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 12px;
          transition: 0.2s;
        }

        .register-button:hover {
          background: #a97d25;
          transform: translateY(-1px);
        }

        .register-button:disabled {
          opacity: 0.65;
          cursor: not-allowed;
          transform: none;
        }

        .login-link {
          margin-top: 22px;
          text-align: center;
          color: #777;
          font-size: 13px;
        }

        .login-link a {
          color: #b4872e;
          font-weight: 700;
          text-decoration: none;
        }

        .secure-note {
          margin-top: 27px;
          text-align: center;
          color: #999;
          font-size: 12px;
        }

        @media(max-width:850px) {
          .register-page {
            padding: 15px;
          }

          .register-wrapper {
            grid-template-columns: 1fr;
            min-height: auto;
          }

          .register-info {
            display: none;
          }

          .register-form-section {
            padding: 35px 24px;
          }

          .mobile-brand {
            display: block;
          }
        }
      `}</style>
    </main>
  );
}
