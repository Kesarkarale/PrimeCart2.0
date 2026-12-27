
"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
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
  AlertCircle,
} from "lucide-react";

import { createClient } from "../../../lib/supabase/client";

function LoginForm() {
  const searchParams = useSearchParams();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e) {
    e.preventDefault();
    setError("");

    const cleanEmail = email.trim().toLowerCase();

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
      // STEP 1: SUPABASE AUTHENTICATION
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

        throw loginError;
      }

      if (!data.user || !data.session) {
        throw new Error("Unable to create your login session.");
      }

      // STEP 2: FETCH PROFILE
      const { data: profile, error: profileError } =
        await supabase
          .from("profiles")
          .select("id, role, full_name")
          .eq("id", data.user.id)
          .maybeSingle();

      if (profileError) {
        console.error("Profile error:", profileError);
        await supabase.auth.signOut();

        throw new Error(
          "Unable to verify your profile. Please try again."
        );
      }

      if (!profile) {
        await supabase.auth.signOut();

        throw new Error(
          "Your account profile was not found."
        );
      }

      // STEP 3: VERIFY ROLE
      const accountRole = String(profile.role || "")
        .trim()
        .toLowerCase();

      const customerRoles = ["user", "customer"];

      if (role === "admin" && accountRole !== "admin") {
        await supabase.auth.signOut();

        throw new Error(
          "This account does not have administrator access."
        );
      }

      if (role === "user" && !customerRoles.includes(accountRole)) {
        await supabase.auth.signOut();

        throw new Error(
          "This is an administrator account. Please select Admin Login."
        );
      }

      // STEP 4: REDIRECT
      const destination =
        accountRole === "admin" ? "/admin" : "/dashboard";

      // Full navigation ensures the new authenticated
      // session is available to the destination page.
      window.location.assign(destination);

    } catch (err) {
      console.error("Login error:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Login failed. Please try again."
      );

      setLoading(false);
    }
  }

  // GOOGLE LOGIN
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

      if (googleError) {
        throw googleError;
      }

    } catch (err) {
      console.error("Google login error:", err);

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
          background: #ffffff;
          font-family: Arial, Helvetica, sans-serif;
        }

        button,
        input {
          font-family: inherit;
        }

        .pc-login {
          min-height: 100vh;
          display: grid;
          grid-template-columns: 1fr 1fr;
          background: #ffffff;
          color: #292929;
        }

        /* LEFT BANNER */

        .pc-banner {
          position: relative;
          min-height: 100vh;
          padding: 42px 55px;
          overflow: hidden;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          background:
            radial-gradient(
              circle at 75% 25%,
              #fffefa,
              transparent 40%
            ),
            linear-gradient(
              145deg,
              #fffaf0,
              #f7ebca 55%,
              #ebd59f
            );
        }

        .pc-logo {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .pc-logo-icon {
          width: 48px;
          height: 48px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 14px;
          background: linear-gradient(
            135deg,
            #a97820,
            #e6c477
          );
          color: white;
          box-shadow: 0 8px 22px #b58a2e30;
        }

        .pc-logo h2 {
          margin: 0;
          font-size: 25px;
          font-weight: 900;
          color: #29251d;
        }

        .pc-logo span {
          display: block;
          margin-top: 4px;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 2px;
          color: #a27a2a;
        }

        .pc-banner-content {
          position: relative;
          z-index: 2;
          margin: 45px 0;
        }

        .pc-tag {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 15px;
          border: 1px solid #e7d5a9;
          border-radius: 30px;
          background: #ffffffaa;
          color: #a17a27;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.4px;
        }

        .pc-banner-content h1 {
          max-width: 500px;
          margin: 25px 0 18px;
          font-size: clamp(38px, 4.3vw, 59px);
          line-height: 1.12;
          letter-spacing: -2px;
          color: #28241c;
        }

        .pc-banner-content h1 span {
          color: #b4872e;
        }

        .pc-banner-content p {
          max-width: 400px;
          color: #786e59;
          font-size: 14px;
          line-height: 1.9;
        }

        .pc-visual {
          height: 235px;
          margin-top: 25px;
          display: flex;
          align-items: center;
          justify-content: center;
          position: relative;
        }

        .pc-circle {
          width: 205px;
          height: 205px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #ffffff85;
          border: 1px solid #d6bd8250;
          box-shadow: 0 15px 45px #9b762014;
        }

        .pc-shopping-icon {
          width: 125px;
          height: 125px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 32px;
          background: linear-gradient(
            135deg,
            #b58a2e,
            #e5c578
          );
          color: white;
          transform: rotate(-8deg);
          box-shadow: 0 18px 40px #a77c3035;
        }

        .pc-float {
          position: absolute;
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 13px 16px;
          border: 1px solid #eee2c8;
          border-radius: 12px;
          background: white;
          box-shadow: 0 10px 25px #0000000d;
          color: #57492c;
          font-size: 11px;
          font-weight: 700;
        }

        .pc-float-one {
          top: 20px;
          left: 0;
        }

        .pc-float-two {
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
          color: #ad832d;
        }

        .pc-copyright {
          margin-top: 25px;
          color: #988866;
          font-size: 10px;
        }

        /* RIGHT LOGIN PANEL */

        .pc-form-panel {
          min-height: 100vh;
          padding: 35px 25px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: white;
        }

        .pc-container {
          width: 100%;
          max-width: 445px;
          padding: 35px;
          border: 1px solid #f0e6d0;
          border-radius: 20px;
          background: #ffffff;
          box-shadow: 0 15px 45px #a77e2712;
        }

        .pc-header {
          margin-bottom: 26px;
          text-align: center;
        }

        .pc-header-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          margin-bottom: 15px;
          padding: 8px 14px;
          border: 1px solid #efdfba;
          border-radius: 30px;
          background: #fff9eb;
          color: #a47b29;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.2px;
        }

        .pc-header h2 {
          margin: 0 0 9px;
          color: #292929;
          font-size: 31px;
          font-weight: 850;
          letter-spacing: -1px;
        }

        .pc-header p {
          margin: 0;
          color: #929292;
          font-size: 12px;
        }

        /* ROLE SELECTOR */

        .pc-role-title {
          margin-bottom: 10px;
          color: #414141;
          font-size: 11px;
          font-weight: 800;
        }

        .pc-role-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 11px;
          margin-bottom: 22px;
        }

        .pc-role-card {
          min-height: 105px;
          position: relative;
          padding: 13px;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          gap: 6px;
          border: 1px solid #e9e5dd;
          border-radius: 11px;
          background: white;
          text-align: left;
          cursor: pointer;
          transition: .2s;
        }

        .pc-role-card:hover {
          border-color: #c4a04f;
          transform: translateY(-2px);
        }

        .pc-role-card.active {
          border: 1.5px solid #bd9138;
          background: #fffbf1;
          box-shadow: 0 4px 13px #bd913817;
        }

        .pc-role-icon {
          width: 32px;
          height: 32px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 8px;
          background: #fff2d4;
          color: #aa802b;
        }

        .pc-role-card strong {
          color: #333;
          font-size: 11px;
        }

        .pc-role-card small {
          color: #929292;
          font-size: 9px;
        }

        .pc-role-check {
          position: absolute;
          top: 10px;
          right: 10px;
          color: #b58a2e;
        }

        /* INPUTS */

        .pc-form {
          display: flex;
          flex-direction: column;
          gap: 15px;
        }

        .pc-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .pc-field label,
        .pc-label-row label {
          color: #414141;
          font-size: 11px;
          font-weight: 800;
        }

        .pc-label-row {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .pc-label-row a {
          color: #ad8128;
          font-size: 10px;
          font-weight: 700;
          text-decoration: none;
        }

        .pc-label-row a:hover {
          text-decoration: underline;
        }

        .pc-input {
          height: 49px;
          padding: 0 13px;
          display: flex;
          align-items: center;
          gap: 11px;
          border: 1px solid #e8e5df;
          border-radius: 9px;
          background: white;
          color: #b58a2e;
          transition: .2s;
        }

        .pc-input:focus-within {
          border-color: #c5a04b;
          box-shadow: 0 0 0 3px #c5a04b1b;
        }

        .pc-input input {
          width: 100%;
          min-width: 0;
          height: 100%;
          border: 0;
          outline: none;
          background: transparent;
          color: #292929;
          font-size: 12px;
        }

        .pc-input input::placeholder {
          color: #aaa;
        }

        .pc-eye {
          padding: 4px;
          display: flex;
          border: 0;
          background: transparent;
          color: #999;
          cursor: pointer;
        }

        /* BUTTON */

        .pc-submit {
          width: 100%;
          height: 49px;
          margin-top: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          border: none;
          border-radius: 9px;
          background: linear-gradient(
            110deg,
            #a97924,
            #d7b65f,
            #b58a2e
          );
          box-shadow: 0 7px 17px #ae842e2b;
          color: white;
          font-size: 12px;
          font-weight: 800;
          cursor: pointer;
          transition: .2s;
        }

        .pc-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 10px 22px #ae842e40;
        }

        .pc-submit:disabled,
        .pc-google:disabled {
          opacity: .65;
          cursor: not-allowed;
        }

        .pc-spin {
          animation: pc-spin 1s linear infinite;
        }

        @keyframes pc-spin {
          to {
            transform: rotate(360deg);
          }
        }

        /* ERROR AND SUCCESS */

        .pc-error {
          padding: 11px;
          display: flex;
          align-items: flex-start;
          gap: 8px;
          border: 1px solid #f1cccc;
          border-radius: 8px;
          background: #fff4f4;
          color: #bd3636;
          font-size: 11px;
          line-height: 1.5;
        }

        .pc-success {
          padding: 11px;
          display: flex;
          align-items: center;
          gap: 8px;
          border: 1px solid #cce8d1;
          border-radius: 8px;
          background: #f1faf3;
          color: #287a40;
          font-size: 11px;
          line-height: 1.5;
          margin-bottom: 15px;
        }

        /* GOOGLE */

        .pc-divider {
          display: flex;
          align-items: center;
          gap: 12px;
          margin: 22px 0;
          color: #999;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .pc-divider::before,
        .pc-divider::after {
          content: "";
          flex: 1;
          height: 1px;
          background: #ece9e3;
        }

        .pc-google {
          width: 100%;
          height: 47px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 11px;
          border: 1px solid #e8e5df;
          border-radius: 9px;
          background: white;
          color: #333;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: .2s;
        }

        .pc-google:hover:not(:disabled) {
          border-color: #c9a34c;
          background: #fffdf8;
        }

        .pc-google-icon {
          font-size: 19px;
          font-weight: 900;
          color: #4285f4;
        }

        /* FOOTER */

        .pc-switch {
          margin-top: 23px;
          color: #858585;
          font-size: 11px;
          text-align: center;
        }

        .pc-switch a {
          margin-left: 4px;
          color: #ae8129;
          font-weight: 800;
          text-decoration: none;
        }

        .pc-security {
          margin-top: 18px;
          padding-top: 14px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          border-top: 1px solid #f0eee9;
          color: #929292;
          font-size: 9px;
        }

        .pc-security svg {
          color: #b58a2e;
        }

        .pc-loading-page {
          min-height: 100vh;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          background: white;
          color: #ad8128;
          font-size: 13px;
        }

        /* TABLET */

        @media (max-width: 1050px) {
          .pc-banner {
            padding: 35px 28px;
          }

          .pc-container {
            padding: 25px 20px;
          }

          .pc-benefits {
            grid-template-columns: 1fr;
          }

          .pc-banner-content h1 {
            font-size: 39px;
          }
        }

        /* MOBILE */

        @media (max-width: 700px) {
          .pc-login {
            display: flex;
            flex-direction: column;
          }

          .pc-form-panel {
            min-height: auto;
            padding: 28px 16px;
            order: 1;
          }

          .pc-container {
            max-width: 470px;
            padding: 25px 19px;
            border-radius: 16px;
          }

          .pc-header h2 {
            font-size: 27px;
          }

          .pc-banner {
            min-height: auto;
            padding: 28px 22px;
            order: 2;
          }

          .pc-banner-content {
            margin: 30px 0;
          }

          .pc-banner-content h1 {
            font-size: 36px;
          }

          .pc-banner-content p {
            font-size: 12px;
          }

          .pc-visual {
            height: 155px;
            margin-top: 15px;
          }

          .pc-circle {
            width: 130px;
            height: 130px;
          }

          .pc-shopping-icon {
            width: 82px;
            height: 82px;
          }

          .pc-benefits {
            display: none;
          }

          .pc-copyright {
            margin-top: 10px;
          }
        }

        @media (max-width: 380px) {
          .pc-role-card {
            padding: 10px;
          }

          .pc-container {
            padding: 22px 15px;
          }

          .pc-float {
            padding: 9px;
            font-size: 9px;
          }
        }
      `}</style>

      <main className="pc-login">

        {/* LEFT BRANDING SECTION */}

        <section className="pc-banner">

          <div className="pc-logo">
            <div className="pc-logo-icon">
              <ShoppingBag size={26} />
            </div>

            <div>
              <h2>PrimeCart</h2>
              <span>SMART SHOPPING EXPERIENCE</span>
            </div>
          </div>

          <div className="pc-banner-content">

            <div className="pc-tag">
              <Sparkles size={14} />
              PREMIUM ONLINE SHOPPING
            </div>

            <h1>
              Shopping made
              <br />
              <span>Simple & Special.</span>
            </h1>

            <p>
              Discover amazing products, exclusive deals
              and a smarter way to shop. Everything you
              need, all in one place.
            </p>

            <div className="pc-visual">

              <div className="pc-circle">
                <div className="pc-shopping-icon">
                  <ShoppingBag size={65} />
                </div>
              </div>

              <div className="pc-float pc-float-one">
                <Star size={17} color="#d2a63f" />
                Premium Products
              </div>

              <div className="pc-float pc-float-two">
                <Zap size={17} color="#c49a3b" />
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
                <Truck size={17} />
                Fast Delivery
              </div>

              <div className="pc-benefit">
                <Star size={17} />
                Premium Quality
              </div>

            </div>

            <div className="pc-copyright">
              © {new Date().getFullYear()} PrimeCart.
              All rights reserved.
            </div>
          </div>

        </section>

        {/* RIGHT LOGIN SECTION */}

        <section className="pc-form-panel">

          <div className="pc-container">

            <div className="pc-header">

              <div className="pc-header-badge">
                <Sparkles size={13} />
                WELCOME TO PRIMECART
              </div>

              <h2>Welcome back!</h2>

              <p>
                Sign in to access your PrimeCart account.
              </p>

            </div>

            {/* REGISTRATION SUCCESS */}

            {searchParams.get("registered") === "1" && (
              <div className="pc-success">
                <CheckCircle2 size={18} />
                Registration successful. Please sign in.
              </div>
            )}

            {searchParams.get("verified") === "1" && (
              <div className="pc-success">
                <CheckCircle2 size={18} />
                Email verified successfully. Please sign in.
              </div>
            )}

            {searchParams.get("error") && (
              <div className="pc-error">
                <AlertCircle size={17} />
                Authentication failed. Please try again.
              </div>
            )}

            {/* ROLE SELECTION */}

            <div className="pc-role-title">
              Login as
            </div>

            <div className="pc-role-grid">

              <button
                type="button"
                className={`pc-role-card ${
                  role === "user" ? "active" : ""
                }`}
                onClick={() => {
                  setRole("user");
                  setError("");
                }}
              >

                <div className="pc-role-icon">
                  <ShoppingBag size={20} />
                </div>

                <strong>Customer</strong>
                <small>Shop with PrimeCart</small>

                {role === "user" && (
                  <span className="pc-role-check">
                    <CheckCircle2 size={17} />
                  </span>
                )}

              </button>

              <button
                type="button"
                className={`pc-role-card ${
                  role === "admin" ? "active" : ""
                }`}
                onClick={() => {
                  setRole("admin");
                  setError("");
                }}
              >

                <div className="pc-role-icon">
                  <ShieldCheck size={20} />
                </div>

                <strong>Administrator</strong>
                <small>Manage your store</small>

                {role === "admin" && (
                  <span className="pc-role-check">
                    <CheckCircle2 size={17} />
                  </span>
                )}

              </button>

            </div>

            {/* LOGIN FORM */}

            <form
              className="pc-form"
              onSubmit={handleLogin}
            >

              <div className="pc-field">

                <label htmlFor="pc-email">
                  Email Address
                </label>

                <div className="pc-input">

                  <Mail size={18} />

                  <input
                    id="pc-email"
                    type="email"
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

              <div className="pc-field">

                <div className="pc-label-row">

                  <label htmlFor="pc-password">
                    Password
                  </label>

                  <Link href="/auth/forgot-password">
                    Forgot password?
                  </Link>

                </div>

                <div className="pc-input">

                  <Lock size={18} />

                  <input
                    id="pc-password"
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
                    className="pc-eye"
                    onClick={() =>
                      setShowPassword(!showPassword)
                    }
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? (
                      <EyeOff size={18} />
                    ) : (
                      <Eye size={18} />
                    )}
                  </button>

                </div>

              </div>

              {/* ERROR MESSAGE */}

              {error && (
                <div className="pc-error" role="alert">
                  <AlertCircle size={17} />
                  {error}
                </div>
              )}

              {/* SUBMIT */}

              <button
                type="submit"
                className="pc-submit"
                disabled={loading || googleLoading}
              >

                {loading ? (
                  <>
                    <LoaderCircle
                      className="pc-spin"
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

            <div className="pc-divider">
              OR CONTINUE WITH
            </div>

            <button
              type="button"
              className="pc-google"
              onClick={handleGoogleLogin}
              disabled={loading || googleLoading}
            >

              {googleLoading ? (
                <LoaderCircle
                  className="pc-spin"
                  size={19}
                />
              ) : (
                <span className="pc-google-icon">G</span>
              )}

              Continue with Google

            </button>

            {/* REGISTER */}

            <div className="pc-switch">
              Don't have an account?

              <Link href="/auth/register">
                Create Account
              </Link>
            </div>

            <div className="pc-security">
              <ShieldCheck size={15} />
              Secure authentication powered by Supabase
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
        <div className="pc-loading-page">
          <LoaderCircle className="pc-spin" size={20} />
          Loading PrimeCart...
        </div>
      }
    >
      <LoginForm />
    </Suspense>
  );
}
