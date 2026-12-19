
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  UserRound, Mail, Lock, Eye, EyeOff,
  ArrowRight, LoaderCircle, ShieldCheck,
  CheckCircle2, Sparkles, ShoppingBag,
  Crown, Truck, Star, Zap
} from "lucide-react";
import { createClient } from "../../../lib/supabase/client";

export default function RegisterPage() {
  const router = useRouter();
  const supabase = createClient();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("user");
  const [inviteCode, setInviteCode] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [agree, setAgree] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleRegister(e) {
    e.preventDefault();
    setError("");

    if (!name.trim()) return setError("Please enter your full name.");
    if (!email.trim()) return setError("Please enter your email.");
    if (password.length < 8)
      return setError("Password must contain at least 8 characters.");
    if (password !== confirmPassword)
      return setError("Passwords do not match.");
    if (role === "admin" && !inviteCode.trim())
      return setError("Admin invitation code is required.");
    if (!agree)
      return setError("Please accept Terms and Privacy Policy.");

    setLoading(true);

    try {
      const { data, error: signupError } =
        await supabase.auth.signUp({
          email: email.trim().toLowerCase(),
          password,
          options: {
            data: {
              full_name: name.trim(),
              requested_role: role
            },
            emailRedirectTo:
              `${window.location.origin}/auth/callback?next=/auth/login?verified=1`
          }
        });

      if (signupError) throw signupError;

      if (role === "admin" && data.session) {
        const { data: activated, error: activationError } =
          await supabase.rpc("claim_admin_invite", {
            p_code: inviteCode.trim()
          });

        if (activationError) throw activationError;

        if (!activated) {
          throw new Error("Invalid or already used invitation code.");
        }

        await supabase.auth.signOut();
      }

      router.replace("/auth/login?registered=1");

    } catch (err) {
      setError(err.message || "Registration failed. Please try again.");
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
          background: #ffffff !important;
          font-family: Arial, Helvetica, sans-serif;
        }

        .register-page {
          min-height: 100vh;
          display: grid;
          grid-template-columns: 0.95fr 1.05fr;
          background: #fff;
          color: #252525;
        }

        /* LEFT BRAND PANEL */

        .register-brand {
          min-height: 100vh;
          padding: 45px 55px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          background:
            radial-gradient(circle at 80% 20%, rgba(255,255,255,.9), transparent 35%),
            linear-gradient(145deg, #fffaf0, #f8edcf 55%, #f2dfad);
          position: relative;
          overflow: hidden;
        }

        .brand-logo {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .brand-icon {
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

        .brand-logo h2 {
          margin: 0;
          font-size: 24px;
          font-weight: 850;
          color: #27231b;
        }

        .brand-logo span {
          display: block;
          margin-top: 4px;
          font-size: 9px;
          letter-spacing: 2px;
          color: #a17a27;
          font-weight: 800;
        }

        .brand-content {
          position: relative;
          z-index: 2;
          margin-top: 30px;
        }

        .brand-tag {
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

        .brand-content h1 {
          font-size: clamp(38px,4vw,56px);
          line-height: 1.12;
          letter-spacing: -2px;
          color: #25221b;
          margin: 25px 0 17px;
          max-width: 480px;
        }

        .brand-content h1 span {
          color: #b58a2e;
        }

        .brand-content > p {
          color: #776c56;
          font-size: 14px;
          line-height: 1.9;
          max-width: 410px;
        }

        /* SHOPPING VISUAL */

        .brand-visual {
          height: 235px;
          margin-top: 35px;
          position: relative;
          display: flex;
          align-items: center;
          justify-content: center;
        }

        .visual-circle {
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

        .visual-shopping {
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

        .floating-card {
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

        .floating-one {
          left: 2%;
          top: 20px;
        }

        .floating-two {
          right: 0;
          bottom: 18px;
        }

        .brand-benefits {
          display: grid;
          grid-template-columns: repeat(3,1fr);
          gap: 12px;
          position: relative;
          z-index: 2;
        }

        .brand-benefit {
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 10px;
          font-weight: 700;
          color: #756440;
        }

        .brand-benefit svg {
          color: #b18a34;
          flex-shrink: 0;
        }

        .brand-copy {
          margin-top: 24px;
          font-size: 10px;
          color: #9a8966;
        }

        /* RIGHT FORM PANEL */

        .register-form-panel {
          min-height: 100vh;
          padding: 35px 25px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #fff;
        }

        .register-container {
          width: 100%;
          max-width: 465px;
          padding: 15px 0;
        }

        .register-top {
          text-align: center;
          margin-bottom: 25px;
        }

        .register-top-badge {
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

        .register-top h2 {
          margin: 0 0 8px;
          color: #252525;
          font-size: 30px;
          letter-spacing: -1px;
          font-weight: 850;
        }

        .register-top p {
          margin: 0;
          color: #929292;
          font-size: 12px;
        }

        .register-form {
          display: flex;
          flex-direction: column;
          gap: 13px;
        }

        .register-field {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .register-field > label {
          font-size: 11px;
          font-weight: 750;
          color: #424242;
        }

        .register-input {
          height: 46px;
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

        .register-input:focus-within {
          border-color: #c5a04b;
          box-shadow: 0 0 0 3px rgba(197,160,75,.11);
        }

        .register-input input {
          width: 100%;
          min-width: 0;
          border: 0;
          outline: none;
          background: transparent;
          color: #292929;
          font-size: 12px;
        }

        .register-input input::placeholder {
          color: #aaa;
        }

        .register-eye {
          display: flex;
          border: none;
          background: none;
          color: #999;
          cursor: pointer;
          padding: 3px;
        }

        .register-role-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 8px;
        }

        .register-role-heading label {
          font-size: 11px;
          font-weight: 750;
          color: #424242;
        }

        .register-role-heading span {
          font-size: 10px;
          color: #999;
        }

        .register-role-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }

        .register-role-card {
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

        .register-role-card:hover {
          border-color: #c7a453;
        }

        .register-role-card.selected {
          background: #fffbf1;
          border: 1.5px solid #c59d46;
          box-shadow: 0 3px 12px rgba(189,145,53,.09);
        }

        .register-role-icon {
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

        .register-role-card strong {
          font-size: 11px;
          color: #333;
        }

        .register-role-card small {
          font-size: 9px;
          color: #929292;
        }

        .register-role-check {
          position: absolute;
          top: 10px;
          right: 9px;
          color: #b58a2e;
        }

        .register-admin-box {
          padding: 12px;
          border: 1px solid #ead9ae;
          background: #fffcf5;
          border-radius: 10px;
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .register-admin-title {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #a77a18;
          font-size: 11px;
          font-weight: 800;
        }

        .register-admin-box p {
          font-size: 10px;
          color: #89806e;
          margin: 0;
        }

        .register-hint {
          display: flex;
          gap: 5px;
          align-items: center;
          color: #999;
          font-size: 9px;
        }

        .register-terms {
          display: flex;
          align-items: flex-start;
          gap: 8px;
          color: #777;
          font-size: 10px;
          line-height: 1.6;
          cursor: pointer;
        }

        .register-terms input {
          accent-color: #bd9135;
          width: 14px;
          height: 14px;
          margin-top: 2px;
          flex-shrink: 0;
        }

        .register-terms a {
          color: #ad8128;
          font-weight: 700;
          text-decoration: none;
        }

        .register-error {
          padding: 10px;
          display: flex;
          align-items: flex-start;
          gap: 7px;
          background: #fff4f4;
          border: 1px solid #f1cccc;
          border-radius: 8px;
          color: #c03939;
          font-size: 11px;
        }

        .register-submit {
          height: 47px;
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

        .register-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 9px 20px rgba(174,132,40,.27);
        }

        .register-submit:disabled {
          opacity: .65;
          cursor: not-allowed;
        }

        .register-spin {
          animation: register-spin 1s linear infinite;
        }

        @keyframes register-spin {
          to { transform: rotate(360deg); }
        }

        .register-login {
          text-align: center;
          margin-top: 17px;
          font-size: 11px;
          color: #858585;
        }

        .register-login a {
          color: #ae8129;
          font-weight: 800;
          text-decoration: none;
        }

        .register-security {
          margin-top: 16px;
          padding-top: 13px;
          border-top: 1px solid #f0eee9;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 6px;
          font-size: 9px;
          color: #929292;
        }

        .register-security svg {
          color: #b58a2e;
        }

        /* RESPONSIVE */

        @media(max-width: 900px) {
          .register-page {
            grid-template-columns: 0.8fr 1.2fr;
          }

          .register-brand {
            padding: 35px 25px;
          }

          .brand-content h1 {
            font-size: 38px;
          }

          .brand-benefits {
            grid-template-columns: 1fr;
          }
        }

        @media(max-width: 650px) {
          .register-page {
            display: flex;
            flex-direction: column;
          }

          .register-brand {
            min-height: auto;
            padding: 24px 22px;
          }

          .brand-content {
            margin-top: 35px;
          }

          .brand-content h1 {
            font-size: 35px;
          }

          .brand-content > p {
            font-size: 12px;
          }

          .brand-visual {
            height: 150px;
            margin-top: 15px;
          }

          .visual-circle {
            width: 125px;
            height: 125px;
          }

          .visual-shopping {
            width: 80px;
            height: 80px;
          }

          .floating-one {
            left: 0;
          }

          .floating-two {
            right: 0;
          }

          .brand-benefits {
            display: none;
          }

          .brand-copy {
            margin-top: 18px;
          }

          .register-form-panel {
            min-height: auto;
            padding: 35px 20px;
          }

          .register-top h2 {
            font-size: 26px;
          }
        }
      `}</style>

      <main className="register-page">

        {/* LEFT BRANDING */}

        <section className="register-brand">

          <div className="brand-logo">
            <div className="brand-icon">
              <ShoppingBag size={25} />
            </div>
            <div>
              <h2>PrimeCart</h2>
              <span>THE SMARTER WAY TO SHOP</span>
            </div>
          </div>

          <div className="brand-content">

            <div className="brand-tag">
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

            <div className="brand-visual">
              <div className="visual-circle">
                <div className="visual-shopping">
                  <ShoppingBag size={65} strokeWidth={1.5} />
                </div>
              </div>

              <div className="floating-card floating-one">
                <Star size={17} color="#bd9135" />
                Premium Quality
              </div>

              <div className="floating-card floating-two">
                <Zap size={17} color="#bd9135" />
                Exclusive Deals
              </div>
            </div>

          </div>

          <div>
            <div className="brand-benefits">
              <div className="brand-benefit">
                <ShieldCheck size={17} />
                Secure Shopping
              </div>
              <div className="brand-benefit">
                <Star size={17} />
                Exclusive Deals
              </div>
              <div className="brand-benefit">
                <Truck size={17} />
                Easy Checkout
              </div>
            </div>

            <div className="brand-copy">
              Premium shopping. Better experiences. © 2026 PrimeCart
            </div>
          </div>

        </section>

        {/* RIGHT REGISTRATION */}

        <section className="register-form-panel">

          <div className="register-container">

            <div className="register-top">
              <div className="register-top-badge">
                <Sparkles size={13} />
                JOIN PRIME CART
              </div>

              <h2>Create your account</h2>

              <p>
                Start your smarter shopping journey today.
              </p>
            </div>

            <form className="register-form" onSubmit={handleRegister}>

              <div className="register-field">
                <label>Full Name</label>
                <div className="register-input">
                  <UserRound size={18} />
                  <input
                    type="text"
                    placeholder="Enter your full name"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    autoComplete="name"
                    required
                  />
                </div>
              </div>

              <div className="register-field">
                <label>Email Address</label>
                <div className="register-input">
                  <Mail size={18} />
                  <input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    autoComplete="email"
                    required
                  />
                </div>
              </div>

              <div className="register-field">

                <div className="register-role-heading">
                  <label>Choose Account Type</label>
                  <span>Select your account</span>
                </div>

                <div className="register-role-grid">

                  <button
                    type="button"
                    className={`register-role-card ${role === "user" ? "selected" : ""}`}
                    onClick={() => {
                      setRole("user");
                      setError("");
                    }}
                  >
                    <div className="register-role-icon">
                      <ShoppingBag size={20} />
                    </div>
                    <strong>Customer</strong>
                    <small>Explore & shop products</small>

                    {role === "user" && (
                      <span className="register-role-check">
                        <CheckCircle2 size={17} />
                      </span>
                    )}
                  </button>

                  <button
                    type="button"
                    className={`register-role-card ${role === "admin" ? "selected" : ""}`}
                    onClick={() => {
                      setRole("admin");
                      setError("");
                    }}
                  >
                    <div className="register-role-icon">
                      <ShieldCheck size={20} />
                    </div>
                    <strong>Administrator</strong>
                    <small>Manage your store</small>

                    {role === "admin" && (
                      <span className="register-role-check">
                        <CheckCircle2 size={17} />
                      </span>
                    )}
                  </button>

                </div>
              </div>

              {role === "admin" && (
                <div className="register-admin-box">
                  <div className="register-admin-title">
                    <Crown size={17} />
                    Admin verification
                  </div>

                  <p>
                    Enter your authorized one-time invitation code.
                  </p>

                  <div className="register-input">
                    <ShieldCheck size={18} />
                    <input
                      type="password"
                      placeholder="Enter invitation code"
                      value={inviteCode}
                      onChange={e => setInviteCode(e.target.value)}
                      required
                    />
                  </div>
                </div>
              )}

              <div className="register-field">
                <label>Password</label>

                <div className="register-input">
                  <Lock size={18} />

                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Minimum 8 characters"
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    autoComplete="new-password"
                    minLength={8}
                    required
                  />

                  <button
                    type="button"
                    className="register-eye"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>

                <div className="register-hint">
                  <ShieldCheck size={13} />
                  Use at least 8 characters for better security.
                </div>
              </div>

              <div className="register-field">
                <label>Confirm Password</label>

                <div className="register-input">
                  <Lock size={18} />

                  <input
                    type={showConfirm ? "text" : "password"}
                    placeholder="Re-enter your password"
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    autoComplete="new-password"
                    required
                  />

                  <button
                    type="button"
                    className="register-eye"
                    onClick={() => setShowConfirm(!showConfirm)}
                  >
                    {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                  </button>
                </div>
              </div>

              <label className="register-terms">
                <input
                  type="checkbox"
                  checked={agree}
                  onChange={e => setAgree(e.target.checked)}
                />
                <span>
                  I agree to the{" "}
                  <Link href="/terms">Terms & Conditions</Link>
                  {" "}and{" "}
                  <Link href="/privacy">Privacy Policy</Link>.
                </span>
              </label>

              {error && (
                <div className="register-error">
                  <ShieldCheck size={17} />
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="register-submit"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <LoaderCircle className="register-spin" size={18} />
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

            <div className="register-login">
              Already have an account?
              <Link href="/auth/login"> Sign In</Link>
            </div>

            <div className="register-security">
              <ShieldCheck size={15} />
              Secure registration with Supabase
            </div>

          </div>

        </section>

      </main>
    </>
  );
}
