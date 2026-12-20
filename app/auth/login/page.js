
"use client";

import { useState, Suspense } from "react";
import type { FormEvent } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Lock,
  Mail,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  ShieldCheck,
  CheckCircle2,
  Sparkles,
  ShoppingBag,
  Truck,
  Star,
  Zap,
} from "lucide-react";

import { createClient } from "../../../lib/supabase/client";

type LoginRole = "user" | "admin";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<LoginRole>("user");
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const cleanEmail = email.trim().toLowerCase();

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    if (!cleanEmail || !password) {
      setError("Please enter your email and password.");
      return;
    }

    if (!emailRegex.test(cleanEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    try {
      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: cleanEmail,
          password,
        });

      if (loginError) {
        const message = loginError.message.toLowerCase();

        if (message.includes("invalid login credentials")) {
          throw new Error("Incorrect email or password.");
        }

        if (message.includes("email not confirmed")) {
          throw new Error(
            "Please verify your email before logging in."
          );
        }

        throw new Error(loginError.message);
      }

      if (!data.user) {
        throw new Error("Unable to verify your account.");
      }

      // Get user profile and role
      const { data: profile, error: profileError } =
        await supabase
          .from("profiles")
          .select("id, role, full_name")
          .eq("id", data.user.id)
          .single();

      if (profileError || !profile) {
        await supabase.auth.signOut();
        throw new Error(
          "Your account profile was not found. Please contact support."
        );
      }

      const finalRole = profile.role as LoginRole;

      if (role === "admin" && finalRole !== "admin") {
        await supabase.auth.signOut();
        throw new Error(
          "This account does not have administrator access."
        );
      }

      if (role === "user" && finalRole !== "user") {
        await supabase.auth.signOut();
        throw new Error(
          "This is an administrator account. Please select Admin Login."
        );
      }

      router.replace(
        finalRole === "admin" ? "/admin" : "/dashboard"
      );

      router.refresh();

    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setError("");
    setGoogleLoading(true);

    try {
      const { error: googleError } =
        await supabase.auth.signInWithOAuth({
          provider: "google",
          options: {
            redirectTo:
              `${window.location.origin}/auth/callback`,
          },
        });

      if (googleError) throw googleError;

    } catch (err: unknown) {
      setError(
        err instanceof Error
          ? err.message
          : "Google login failed."
      );
      setGoogleLoading(false);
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
          background: #fff !important;
          font-family: Arial, Helvetica, sans-serif;
        }

        .login-page {
          min-height: 100vh;
          display: grid;
          grid-template-columns: 1.05fr .95fr;
          background: #fff;
          color: #252525;
        }

        /* RIGHT GOLDEN BRAND BANNER */

        .login-brand {
          grid-column: 2;
          grid-row: 1;
          min-height: 100vh;
          padding: 45px 55px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          background:
            radial-gradient(
              circle at 80% 20%,
              rgba(255,255,255,.9),
              transparent 35%
            ),
            linear-gradient(
              145deg,
              #fffaf0,
              #f8edcf 55%,
              #f2dfad
            );
          position: relative;
          overflow: hidden;
        }

        .login-brand-logo {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .login-brand-icon {
          width: 47px;
          height: 47px;
          background: linear-gradient(135deg,#b58a2e,#e4c477);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 14px;
          box-shadow: 0 7px 18px rgba(174,132,40,.22);
        }

        .login-brand-logo h2 {
          margin: 0;
          font-size: 24px;
          font-weight: 850;
          color: #27231b;
        }

        .login-brand-logo span {
          display: block;
          margin-top: 4px;
          font-size: 9px;
          letter-spacing: 2px;
          color: #a17a27;
          font-weight: 800;
        }

        .login-brand-content {
          position: relative;
          z-index: 2;
          margin-top: 30px;
        }

        .login-brand-tag {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          background: rgba(255,255,255,.7);
          border: 1px solid #e9d7a8;
          color: #a17b29;
          padding: 10px 16px;
          border-radius: 30px;
          font-size: 10px;
          letter-spacing: 1.5px;
          font-weight: 800;
        }

        .login-brand-content h1 {
          font-size: clamp(38px,4vw,56px);
          line-height: 1.12;
          letter-spacing: -2px;
          color: #25221b;
          margin: 25px 0 17px;
          max-width: 480px;
        }

        .login-brand-content h1 span {
          color: #b58a2e;
        }

        .login-brand-content > p {
          color: #776c56;
          font-size: 14px;
          line-height: 1.9;
          max-width: 410px;
        }

        .login-brand-visual {
          height: 235px;
          margin-top: 35px;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .login-visual-circle {
          width: 210px;
          height: 210px;
          border-radius: 50%;
          background: rgba(255,255,255,.58);
          border: 1px solid rgba(190,155,78,.2);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 15px 50px rgba(158,119,39,.08);
        }

        .login-visual-shopping {
          width: 130px;
          height: 130px;
          border-radius: 35px;
          background: linear-gradient(140deg,#c39b46,#e8cb83);
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          transform: rotate(-8deg);
          box-shadow: 0 20px 40px rgba(167,124,37,.25);
        }

        .login-floating-card {
          position: absolute;
          background: white;
          border: 1px solid #f0e6ce;
          padding: 12px 16px;
          border-radius: 12px;
          box-shadow: 0 10px 25px rgba(0,0,0,.06);
          display: flex;
          align-items: center;
          gap: 9px;
          font-size: 11px;
          font-weight: 700;
          color: #51452c;
        }

        .login-floating-one {
          left: 2%;
          top: 20px;
        }

        .login-floating-two {
          right: 0;
          bottom: 18px;
        }

        .login-brand-benefits {
          display: grid;
          grid-template-columns: repeat(3,1fr);
          gap: 12px;
          position: relative;
          z-index: 2;
        }

        .login-benefit {
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 10px;
          font-weight: 700;
          color: #756440;
        }

        .login-benefit svg {
          color: #b18a34;
          flex-shrink: 0;
        }

        .login-brand-copy {
          margin-top: 24px;
          font-size: 10px;
          color: #9a8966;
        }

        /* LEFT LOGIN PANEL */

        .login-form-panel {
          grid-column: 1;
          grid-row: 1;
          min-height: 100vh;
          padding: 35px 30px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #fff;
        }

        .login-container {
          width: 100%;
          max-width: 465px;
          padding: 32px;
          background: #fff;
          border: 1px solid #f0e5ca;
          border-radius: 20px;
          box-shadow: 0 15px 45px rgba(166,128,45,.10);
        }

        .login-header {
          text-align: center;
          margin-bottom: 25px;
        }

        .login-header-badge {
          display: inline-flex;
          gap: 7px;
          align-items: center;
          padding: 8px 14px;
          border-radius: 30px;
          background: #fff9eb;
          border: 1px solid #efdfb9;
          color: #a77d25;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.3px;
          margin-bottom: 14px;
        }

        .login-header h2 {
          margin: 0 0 8px;
          color: #252525;
          font-size: 30px;
          letter-spacing: -1px;
          font-weight: 850;
        }

        .login-header p {
          margin: 0;
          color: #929292;
          font-size: 12px;
        }

        /* ROLE SELECTION */

        .login-role-heading {
          font-size: 11px;
          font-weight: 750;
          color: #424242;
          margin-bottom: 9px;
        }

        .login-role-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          margin-bottom: 19px;
        }

        .login-role-card {
          position: relative;
          min-height: 103px;
          padding: 12px;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 5px;
          border: 1px solid #e9e5dc;
          border-radius: 10px;
          background: white;
          cursor: pointer;
          transition: .2s;
          text-align: left;
        }

        .login-role-card:hover {
          border-color: #c7a453;
        }

        .login-role-card.selected {
          background: #fffbf1;
          border: 1.5px solid #c59d46;
          box-shadow: 0 3px 12px rgba(189,145,53,.09);
        }

        .login-role-icon {
          width: 31px;
          height: 31px;
          border-radius: 8px;
          background: #fff3d7;
          color: #ad822c;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 2px;
        }

        .login-role-card strong {
          font-size: 11px;
          color: #333;
        }

        .login-role-card small {
          font-size: 9px;
          color: #929292;
        }

        .login-role-check {
          position: absolute;
          top: 10px;
          right: 9px;
          color: #b58a2e;
        }

        /* FORM */

        .login-form {
          display: flex;
          flex-direction: column;
          gap: 14px;
        }

        .login-field {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .login-field > label,
        .login-label-row label {
          font-size: 11px;
          font-weight: 750;
          color: #424242;
        }

        .login-label-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .login-label-row a {
          font-size: 10px;
          color: #ad8128;
          font-weight: 700;
          text-decoration: none;
        }

        .login-label-row a:hover {
          text-decoration: underline;
        }

        .login-input {
          height: 47px;
          padding: 0 13px;
          display: flex;
          align-items: center;
          gap: 10px;
          border: 1px solid #e8e5df;
          border-radius: 9px;
          background: #fff;
          color: #bd9135;
          transition: .2s;
        }

        .login-input:focus-within {
          border-color: #c5a04b;
          box-shadow: 0 0 0 3px rgba(197,160,75,.11);
        }

        .login-input input {
          width: 100%;
          min-width: 0;
          border: 0;
          outline: none;
          background: transparent;
          color: #292929;
          font-size: 12px;
        }

        .login-input input::placeholder {
          color: #aaa;
        }

        .login-eye {
          display: flex;
          border: none;
          background: none;
          color: #999;
          cursor: pointer;
          padding: 3px;
        }

        .login-remember {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #777;
          font-size: 10px;
          cursor: pointer;
        }

        .login-remember input {
          width: 14px;
          height: 14px;
          accent-color: #bd9135;
        }

        /* STATUS MESSAGES */

        .login-success {
          padding: 11px;
          display: flex;
          align-items: center;
          gap: 8px;
          background: #f1faf3;
          border: 1px solid #cde9d2;
          border-radius: 8px;
          color: #287a40;
          font-size: 11px;
          margin-bottom: 14px;
        }

        .login-error {
          padding: 10px;
          display: flex;
          align-items: flex-start;
          gap: 7px;
          background: #fff4f4;
          border: 1px solid #f1cccc;
          border-radius: 8px;
          color: #c03939;
          font-size: 11px;
          line-height: 1.5;
        }

        /* SUBMIT */

        .login-submit {
          height: 48px;
          border: 0;
          border-radius: 9px;
          background: linear-gradient(110deg,#ae8129,#d7b65f,#b58a2e);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          font-size: 12px;
          font-weight: 800;
          cursor: pointer;
          box-shadow: 0 6px 15px rgba(174,132,40,.18);
          transition: .2s;
        }

        .login-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 9px 20px rgba(174,132,40,.27);
        }

        .login-submit:disabled {
          opacity: .65;
          cursor: not-allowed;
        }

        .login-spin {
          animation: login-spin 1s linear infinite;
        }

        @keyframes login-spin {
          to { transform: rotate(360deg); }
        }

        /* GOOGLE LOGIN */

        .login-divider {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 21px 0;
          color: #a2a2a2;
          font-size: 9px;
          letter-spacing: 1px;
          font-weight: 700;
        }

        .login-divider::before,
        .login-divider::after {
          content: "";
          flex: 1;
          height: 1px;
          background: #ece9e3;
        }

        .login-google {
          width: 100%;
          height: 46px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 11px;
          border: 1px solid #e8e5df;
          border-radius: 9px;
          background: #fff;
          color: #333;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: .2s;
        }

        .login-google:hover:not(:disabled) {
          border-color: #c9a34c;
          background: #fffdf8;
        }

        .login-google:disabled {
          opacity: .65;
          cursor: not-allowed;
        }

        .login-google-icon {
          font-size: 19px;
          font-weight: 900;
          color: #4285f4;
        }

        /* FOOTER */

        .login-switch {
          text-align: center;
          margin-top: 21px;
          font-size: 11px;
          color: #858585;
        }

        .login-switch a {
          color: #ae8129;
          font-weight: 800;
          text-decoration: none;
        }

        .login-security {
          margin-top: 17px;
          padding-top: 13px;
          border-top: 1px solid #f0eee9;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 6px;
          font-size: 9px;
          color: #929292;
        }

        .login-security svg {
          color: #b58a2e;
        }

        .login-loading-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #fff;
          color: #ad8128;
          font-size: 13px;
        }

        /* RESPONSIVE */

        @media(max-width: 1000px) {
          .login-page {
            grid-template-columns: 1fr 1fr;
          }

          .login-brand {
            padding: 35px 25px;
          }

          .login-form-panel {
            padding: 25px 18px;
          }

          .login-container {
            padding: 25px 20px;
          }

          .login-brand-content h1 {
            font-size: 38px;
          }

          .login-brand-benefits {
            grid-template-columns: 1fr;
          }
        }

        @media(max-width: 650px) {
          .login-page {
            display: flex;
            flex-direction: column;
          }

          .login-form-panel {
            order: 1;
            min-height: auto;
            padding: 30px 16px;
          }

          .login-container {
            max-width: 480px;
            padding: 24px 18px;
            border-radius: 16px;
          }

          .login-brand {
            order: 2;
            min-height: auto;
            padding: 25px 22px;
          }

          .login-brand-content {
            margin-top: 35px;
          }

          .login-brand-content h1 {
            font-size: 35px;
          }

          .login-brand-content > p {
            font-size: 12px;
          }

          .login-brand-visual {
            height: 150px;
            margin-top: 15px;
          }

          .login-visual-circle {
            width: 125px;
            height: 125px;
          }

          .login-visual-shopping {
            width: 80px;
            height: 80px;
          }

          .login-floating-one {
            left: 0;
          }

          .login-floating-two {
            right: 0;
          }

          .login-brand-benefits {
            display: none;
          }

          .login-brand-copy {
            margin-top: 18px;
          }

          .login-header h2 {
            font-size: 26px;
          }
        }
      `}</style>

      <main className="login-page">

        {/* RIGHT GOLDEN BANNER */}

        <section className="login-brand">

          <div className="login-brand-logo">
            <div className="login-brand-icon">
              <ShoppingBag size={25} />
            </div>

            <div>
              <h2>PrimeCart</h2>
              <span>THE SMARTER WAY TO SHOP</span>
            </div>
          </div>

          <div className="login-brand-content">

            <div className="login-brand-tag">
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

            <div className="login-brand-visual">

              <div className="login-visual-circle">
                <div className="login-visual-shopping">
                  <ShoppingBag size={65} strokeWidth={1.5} />
                </div>
              </div>

              <div className="login-floating-card login-floating-one">
                <Star size={17} color="#bd9135" />
                Premium Quality
              </div>

              <div className="login-floating-card login-floating-two">
                <Zap size={17} color="#bd9135" />
                Exclusive Deals
              </div>

            </div>
          </div>

          <div>
            <div className="login-brand-benefits">

              <div className="login-benefit">
                <ShieldCheck size={17} />
                Secure Shopping
              </div>

              <div className="login-benefit">
                <Star size={17} />
                Exclusive Deals
              </div>

              <div className="login-benefit">
                <Truck size={17} />
                Easy Checkout
              </div>

            </div>

            <div className="login-brand-copy">
              Premium shopping. Better experiences. © 2026 PrimeCart
            </div>
          </div>

        </section>

        {/* LEFT LOGIN FORM */}

        <section className="login-form-panel">

          <div className="login-container">

            <div className="login-header">

              <div className="login-header-badge">
                <Sparkles size={13} />
                WELCOME TO PRIMECART
              </div>

              <h2>Welcome back!</h2>

              <p>
                Sign in to access your PrimeCart account.
              </p>

            </div>

            {searchParams.get("registered") === "1" && (
              <div className="login-success">
                <CheckCircle2 size={18} />
                Registration successful. Please sign in.
              </div>
            )}

            {searchParams.get("verified") === "1" && (
              <div className="login-success">
                <CheckCircle2 size={18} />
                Email verified successfully. Please sign in.
              </div>
            )}

            {searchParams.get("error") && (
              <div className="login-error">
                Authentication failed. Please try again.
              </div>
            )}

            {/* ROLE SELECTION */}

            <div className="login-role-heading">
              Login as
            </div>

            <div className="login-role-grid">

              <button
                type="button"
                className={`login-role-card ${
                  role === "user" ? "selected" : ""
                }`}
                onClick={() => {
                  setRole("user");
                  setError("");
                }}
              >
                <div className="login-role-icon">
                  <ShoppingBag size={20} />
                </div>

                <strong>Customer</strong>
                <small>Shop with PrimeCart</small>

                {role === "user" && (
                  <span className="login-role-check">
                    <CheckCircle2 size={17} />
                  </span>
                )}
              </button>

              <button
                type="button"
                className={`login-role-card ${
                  role === "admin" ? "selected" : ""
                }`}
                onClick={() => {
                  setRole("admin");
                  setError("");
                }}
              >
                <div className="login-role-icon">
                  <ShieldCheck size={20} />
                </div>

                <strong>Administrator</strong>
                <small>Manage your store</small>

                {role === "admin" && (
                  <span className="login-role-check">
                    <CheckCircle2 size={17} />
                  </span>
                )}
              </button>

            </div>

            {/* LOGIN FORM */}

            <form
              className="login-form"
              onSubmit={handleLogin}
            >

              <div className="login-field">

                <label htmlFor="login-email">
                  Email Address
                </label>

                <div className="login-input">
                  <Mail size={18} />

                  <input
                    id="login-email"
                    type="text"
                    inputMode="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      setError("");
                    }}
                    autoComplete="username"
                    autoCapitalize="none"
                    spellCheck={false}
                    required
                  />
                </div>

              </div>

              <div className="login-field">

                <div className="login-label-row">
                  <label htmlFor="login-password">
                    Password
                  </label>

                  <Link href="/auth/forgot-password">
                    Forgot password?
                  </Link>
                </div>

                <div className="login-input">

                  <Lock size={18} />

                  <input
                    id="login-password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      setError("");
                    }}
                    autoComplete="current-password"
                    required
                  />

                  <button
                    type="button"
                    className="login-eye"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword
                      ? <EyeOff size={18} />
                      : <Eye size={18} />}
                  </button>

                </div>

              </div>

              {/* REMEMBER ME */}

              <label className="login-remember">

                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />

                <span>Remember me</span>

              </label>

              {/* ERROR */}

              {error && (
                <div className="login-error" role="alert">
                  <ShieldCheck size={17} />
                  {error}
                </div>
              )}

              {/* LOGIN BUTTON */}

              <button
                type="submit"
                className="login-submit"
                disabled={loading || googleLoading}
              >

                {loading ? (
                  <>
                    <LoaderCircle
                      className="login-spin"
                      size={18}
                    />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight size={18} />
                  </>
                )}

              </button>

            </form>

            {/* GOOGLE LOGIN */}

            <div className="login-divider">
              OR CONTINUE WITH
            </div>

            <button
              type="button"
              className="login-google"
              onClick={handleGoogleLogin}
              disabled={googleLoading || loading}
            >

              {googleLoading ? (
                <LoaderCircle
                  className="login-spin"
                  size={19}
                />
              ) : (
                <span className="login-google-icon">G</span>
              )}

              Continue with Google

            </button>

            <div className="login-switch">
              Don't have an account?
              <Link href="/auth/register">
                {" "}Create Account
              </Link>
            </div>

            <div className="login-security">
              <ShieldCheck size={15} />
              Secure login with Supabase Authentication
            </div>

          </div>

        </section>

      </main>
    </>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="login-loading-page">
          Loading PrimeCart...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
