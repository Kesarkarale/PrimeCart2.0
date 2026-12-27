
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  UserRound,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  ShieldCheck,
  CheckCircle2,
  ShoppingBag,
  Sparkles,
  Star,
  Truck,
  Zap,
} from "lucide-react";
import { createClient } from "../../../lib/supabase/client";

export default function RegisterPage() {
  const supabase = createClient();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleRegister(e) {
    e.preventDefault();
    setError("");
    setSuccess("");

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();

    if (cleanName.length < 2) {
      setError("Please enter your full name.");
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (!agree) {
      setError("Please accept the Terms and Privacy Policy.");
      return;
    }

    try {
      setLoading(true);

      const { data, error: signupError } =
        await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: {
            data: {
              full_name: cleanName,
            },
            emailRedirectTo: `${window.location.origin}/auth/callback?next=/auth/login`,
          },
        });

      if (signupError) {
        throw signupError;
      }

      if (!data.user) {
        throw new Error("Account could not be created. Please try again.");
      }

      setSuccess(
        data.session
          ? "Your account has been created successfully. You can now sign in."
          : "Registration successful! Please check your email and verify your account before signing in."
      );

      setName("");
      setEmail("");
      setPassword("");
      setConfirmPassword("");
      setAgree(false);
    } catch (err) {
      console.error("PrimeCart registration error:", err);

      if (err?.message?.toLowerCase().includes("already registered")) {
        setError("This email is already registered. Please sign in.");
      } else if (err?.message?.toLowerCase().includes("password")) {
        setError("Please use a stronger password with at least 8 characters.");
      } else {
        setError(err?.message || "Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <style jsx global>{`
        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          background: #fff;
          font-family: Arial, Helvetica, sans-serif;
        }

        .pc-register {
          min-height: 100vh;
          display: grid;
          grid-template-columns: 0.95fr 1.05fr;
          color: #28251f;
          background: #fff;
        }

        .pc-brand {
          min-height: 100vh;
          padding: 42px 52px 28px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          overflow: hidden;
          background:
            radial-gradient(circle at 80% 20%, rgba(255,255,255,.9), transparent 35%),
            linear-gradient(145deg, #fffaf0, #f8edcf 55%, #f2dfad);
        }

        .pc-logo {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .pc-logo-icon {
          width: 48px;
          height: 48px;
          display: grid;
          place-items: center;
          color: #fff;
          border-radius: 14px;
          background: linear-gradient(135deg, #b58a2e, #e4c477);
          box-shadow: 0 8px 20px rgba(174,132,40,.2);
        }

        .pc-logo h2 {
          margin: 0;
          font-size: 24px;
          font-weight: 850;
        }

        .pc-logo span {
          display: block;
          margin-top: 4px;
          color: #a17a27;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .pc-brand-content {
          margin: 35px 0;
        }

        .pc-tag {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 15px;
          color: #a17b29;
          background: rgba(255,255,255,.7);
          border: 1px solid #e9d7a8;
          border-radius: 30px;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.3px;
        }

        .pc-brand-content h1 {
          max-width: 490px;
          margin: 25px 0 17px;
          color: #25221b;
          font-size: clamp(38px, 4vw, 56px);
          line-height: 1.12;
          letter-spacing: -2px;
        }

        .pc-brand-content h1 span {
          color: #b58a2e;
        }

        .pc-brand-content > p {
          max-width: 410px;
          color: #776c56;
          font-size: 14px;
          line-height: 1.9;
        }

        .pc-visual {
          height: 220px;
          margin-top: 28px;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .pc-visual-circle {
          width: 195px;
          height: 195px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(190,155,78,.2);
          border-radius: 50%;
          background: rgba(255,255,255,.58);
          box-shadow: 0 15px 50px rgba(158,119,39,.08);
        }

        .pc-visual-bag {
          width: 125px;
          height: 125px;
          display: grid;
          place-items: center;
          color: #fff;
          border-radius: 34px;
          background: linear-gradient(140deg, #c39b46, #e8cb83);
          transform: rotate(-8deg);
          box-shadow: 0 20px 40px rgba(167,124,37,.25);
        }

        .pc-floating {
          position: absolute;
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 12px 15px;
          color: #51452c;
          background: #fff;
          border: 1px solid #f0e6ce;
          border-radius: 12px;
          box-shadow: 0 10px 25px rgba(0,0,0,.06);
          font-size: 11px;
          font-weight: 700;
        }

        .pc-floating-one {
          top: 20px;
          left: 2%;
        }

        .pc-floating-two {
          right: 0;
          bottom: 15px;
        }

        .pc-benefits {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
        }

        .pc-benefit {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #756440;
          font-size: 10px;
          font-weight: 700;
        }

        .pc-benefit svg {
          flex-shrink: 0;
          color: #b18a34;
        }

        .pc-copy {
          margin-top: 24px;
          color: #9a8966;
          font-size: 10px;
        }

        .pc-form-panel {
          min-height: 100vh;
          padding: 35px 25px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #fff;
        }

        .pc-form-container {
          width: 100%;
          max-width: 440px;
          padding: 15px 0;
        }

        .pc-form-heading {
          margin-bottom: 27px;
          text-align: center;
        }

        .pc-heading-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          margin-bottom: 14px;
          padding: 8px 14px;
          color: #a77d25;
          background: #fff9eb;
          border: 1px solid #efdfb9;
          border-radius: 30px;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.2px;
        }

        .pc-form-heading h2 {
          margin: 0 0 8px;
          color: #252525;
          font-size: 30px;
          font-weight: 850;
          letter-spacing: -1px;
        }

        .pc-form-heading p {
          margin: 0;
          color: #929292;
          font-size: 12px;
        }

        .pc-form {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }

        .pc-field {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .pc-field label {
          color: #424242;
          font-size: 11px;
          font-weight: 750;
        }

        .pc-input {
          height: 48px;
          padding: 0 13px;
          display: flex;
          align-items: center;
          gap: 10px;
          color: #bd9135;
          background: #fff;
          border: 1px solid #e8e5df;
          border-radius: 9px;
          transition: .2s;
        }

        .pc-input:focus-within {
          border-color: #c5a04b;
          box-shadow: 0 0 0 3px rgba(197,160,75,.11);
        }

        .pc-input input {
          width: 100%;
          min-width: 0;
          padding: 0;
          color: #292929;
          background: transparent;
          border: 0;
          outline: none;
          font-size: 12px;
        }

        .pc-input input::placeholder {
          color: #aaa;
        }

        .pc-eye {
          display: flex;
          padding: 3px;
          color: #999;
          background: transparent;
          border: 0;
          cursor: pointer;
        }

        .pc-hint {
          display: flex;
          align-items: center;
          gap: 5px;
          color: #999;
          font-size: 10px;
        }

        .pc-terms {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          color: #777;
          font-size: 10px;
          line-height: 1.7;
          cursor: pointer;
        }

        .pc-terms input {
          width: 14px;
          height: 14px;
          margin-top: 2px;
          flex-shrink: 0;
          accent-color: #bd9135;
        }

        .pc-terms a,
        .pc-login a {
          color: #ad8128;
          font-weight: 800;
          text-decoration: none;
        }

        .pc-error,
        .pc-success {
          padding: 11px;
          display: flex;
          align-items: flex-start;
          gap: 8px;
          border-radius: 8px;
          font-size: 11px;
          line-height: 1.6;
        }

        .pc-error {
          color: #c03939;
          background: #fff4f4;
          border: 1px solid #f1cccc;
        }

        .pc-success {
          color: #287a48;
          background: #f0fbf3;
          border: 1px solid #ccebd5;
        }

        .pc-submit {
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          color: #fff;
          background: linear-gradient(110deg, #ae8129, #d7b65f, #b58a2e);
          border: 0;
          border-radius: 9px;
          box-shadow: 0 6px 15px rgba(174,132,40,.18);
          font-size: 12px;
          font-weight: 800;
          cursor: pointer;
          transition: .2s;
        }

        .pc-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 9px 20px rgba(174,132,40,.27);
        }

        .pc-submit:disabled {
          opacity: .65;
          cursor: not-allowed;
        }

        .pc-spin {
          animation: pc-spin 1s linear infinite;
        }

        @keyframes pc-spin {
          to { transform: rotate(360deg); }
        }

        .pc-login {
          margin-top: 19px;
          color: #858585;
          font-size: 11px;
          text-align: center;
        }

        .pc-security {
          margin-top: 17px;
          padding-top: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          color: #929292;
          border-top: 1px solid #f0eee9;
          font-size: 9px;
        }

        .pc-security svg {
          color: #b58a2e;
        }

        @media (max-width: 900px) {
          .pc-brand {
            padding: 35px 25px;
          }

          .pc-brand-content h1 {
            font-size: 38px;
          }

          .pc-benefits {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 650px) {
          .pc-register {
            display: flex;
            flex-direction: column;
          }

          .pc-brand {
            min-height: auto;
            padding: 25px 22px;
          }

          .pc-brand-content {
            margin: 32px 0 15px;
          }

          .pc-brand-content h1 {
            font-size: 35px;
          }

          .pc-brand-content > p {
            font-size: 12px;
          }

          .pc-visual {
            height: 145px;
            margin-top: 15px;
          }

          .pc-visual-circle {
            width: 125px;
            height: 125px;
          }

          .pc-visual-bag {
            width: 80px;
            height: 80px;
          }

          .pc-benefits {
            display: none;
          }

          .pc-copy {
            margin-top: 15px;
          }

          .pc-form-panel {
            min-height: auto;
            padding: 35px 20px;
          }

          .pc-form-heading h2 {
            font-size: 26px;
          }
        }
      `}</style>

      <main className="pc-register">
        <section className="pc-brand">
          <div className="pc-logo">
            <div className="pc-logo-icon">
              <ShoppingBag size={25} />
            </div>
            <div>
              <h2>PrimeCart</h2>
              <span>THE SMARTER WAY TO SHOP</span>
            </div>
          </div>

          <div className="pc-brand-content">
            <div className="pc-tag">
              <Sparkles size={14} />
              PREMIUM SHOPPING EXPERIENCE
            </div>

            <h1>
              Shopping made
              <br />
              <span>extraordinary.</span>
            </h1>

            <p>
              Discover amazing products, enjoy exclusive deals
              and experience smarter shopping with PrimeCart.
            </p>

            <div className="pc-visual">
              <div className="pc-visual-circle">
                <div className="pc-visual-bag">
                  <ShoppingBag size={60} strokeWidth={1.5} />
                </div>
              </div>

              <div className="pc-floating pc-floating-one">
                <Star size={17} color="#bd9135" />
                Premium Quality
              </div>

              <div className="pc-floating pc-floating-two">
                <Zap size={17} color="#bd9135" />
                Exclusive Deals
              </div>
            </div>
          </div>

          <div>
            <div className="pc-benefits">
              <div className="pc-benefit">
                <ShieldCheck size={17} />
                Secure Shopping
              </div>
              <div className="pc-benefit">
                <Star size={17} />
                Exclusive Deals
              </div>
              <div className="pc-benefit">
                <Truck size={17} />
                Easy Checkout
              </div>
            </div>

            <div className="pc-copy">
              Premium shopping. Better experiences. © 2026 PrimeCart
            </div>
          </div>
        </section>

        <section className="pc-form-panel">
          <div className="pc-form-container">
            <div className="pc-form-heading">
              <div className="pc-heading-badge">
                <Sparkles size={13} />
                JOIN PRIME CART
              </div>

              <h2>Create your account</h2>
              <p>Start your smarter shopping journey today.</p>
            </div>

            <form className="pc-form" onSubmit={handleRegister}>
              <div className="pc-field">
                <label htmlFor="pc-name">Full Name</label>
                <div className="pc-input">
                  <UserRound size={18} />
                  <input
                    id="pc-name"
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    autoComplete="name"
                    maxLength={80}
                    required
                  />
                </div>
              </div>

              <div className="pc-field">
                <label htmlFor="pc-email">Email Address</label>
                <div className="pc-input">
                  <Mail size={18} />
                  <input
                    id="pc-email"
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="pc-field">
                <label htmlFor="pc-password">Password</label>
                <div className="pc-input">
                  <Lock size={18} />
                  <input
                    id="pc-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Minimum 8 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />
                  <button
                    type="button"
                    className="pc-eye"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
                <div className="pc-hint">
                  <ShieldCheck size={13} />
                  Use at least 8 characters for better security.
                </div>
              </div>

              <div className="pc-field">
                <label htmlFor="pc-confirm-password">Confirm Password</label>
                <div className="pc-input">
                  <Lock size={18} />
                  <input
                    id="pc-confirm-password"
                    type={showConfirm ? "text" : "password"}
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    className="pc-eye"
                    onClick={() => setShowConfirm(!showConfirm)}
                    aria-label={showConfirm ? "Hide password" : "Show password"}
                  >
                    {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <label className="pc-terms">
                <input
                  type="checkbox"
                  checked={agree}
                  onChange={(e) => setAgree(e.target.checked)}
                />
                <span>
                  I agree to the{" "}
                  <Link href="/terms">Terms & Conditions</Link>
                  {" "}and{" "}
                  <Link href="/privacy">Privacy Policy</Link>.
                </span>
              </label>

              {error && (
                <div className="pc-error" role="alert">
                  <ShieldCheck size={17} />
                  <span>{error}</span>
                </div>
              )}

              {success && (
                <div className="pc-success" role="status">
                  <CheckCircle2 size={18} />
                  <span>{success}</span>
                </div>
              )}

              <button
                type="submit"
                className="pc-submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <LoaderCircle className="pc-spin" size={18} />
                    Creating Account...
                  </>
                ) : (
                  <>
                    Create Account
                    <ArrowRight size={18} />
                  </>
                )}
              </button>
            </form>

            <div className="pc-login">
              Already have an account?
              <Link href="/auth/login"> Sign In</Link>
            </div>

            <div className="pc-security">
              <ShieldCheck size={15} />
              Secure registration with Supabase
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
