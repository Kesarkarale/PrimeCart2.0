
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  UserRound, Mail, Lock, Eye, EyeOff,
  ArrowRight, LoaderCircle, ShieldCheck,
  CheckCircle2, Sparkles, ShoppingBag, Crown
} from "lucide-react";

import AuthLayout from "../../components/AuthLayout";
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
        if (!activated)
          throw new Error("Invalid or already used invitation code.");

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
    <AuthLayout>
      <style jsx global>{`
        .pc-register {
          width: 100%;
          max-width: 510px;
          margin: auto;
          color: #292929;
        }

        .pc-register-header {
          text-align: center;
          margin-bottom: 26px;
        }

        .pc-register-badge {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          padding: 8px 15px;
          border: 1px solid #ead8a8;
          border-radius: 30px;
          background: #fffaf0;
          color: #a77a18;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.5px;
          margin-bottom: 15px;
        }

        .pc-register-header h2 {
          font-size: 30px;
          font-weight: 800;
          letter-spacing: -1px;
          color: #202020;
          margin: 0 0 9px;
        }

        .pc-register-header p {
          color: #858585;
          font-size: 13px;
          margin: 0;
          line-height: 1.6;
        }

        .pc-register form {
          display: flex;
          flex-direction: column;
          gap: 16px;
        }

        .pc-field {
          display: flex;
          flex-direction: column;
          gap: 8px;
        }

        .pc-field > label,
        .pc-role-heading > label {
          font-size: 12px;
          font-weight: 700;
          color: #383838;
        }

        .pc-input {
          height: 49px;
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 0 14px;
          background: #fff;
          border: 1px solid #e8e5df;
          border-radius: 10px;
          color: #bd9135;
          transition: all .2s ease;
        }

        .pc-input:focus-within {
          border-color: #c9a34c;
          box-shadow: 0 0 0 3px rgba(201,163,76,.12);
        }

        .pc-input input {
          width: 100%;
          min-width: 0;
          border: none;
          outline: none;
          background: transparent;
          color: #292929;
          font-size: 13px;
        }

        .pc-input input::placeholder {
          color: #aaa8a3;
        }

        .pc-eye {
          display: flex;
          align-items: center;
          justify-content: center;
          border: none;
          background: transparent;
          color: #898989;
          cursor: pointer;
          padding: 4px;
        }

        .pc-role-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .pc-role-heading span {
          color: #999;
          font-size: 10px;
        }

        .pc-role-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
        }

        .pc-role-card {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: flex-start;
          text-align: left;
          gap: 8px;
          padding: 15px 13px;
          min-height: 130px;
          border: 1px solid #e9e5dc;
          border-radius: 12px;
          background: #fff;
          cursor: pointer;
          transition: all .25s ease;
        }

        .pc-role-card:hover {
          border-color: #d4b56e;
          transform: translateY(-2px);
        }

        .pc-role-card.selected {
          border: 1.5px solid #c69c40;
          background: linear-gradient(145deg,#fffdf7,#fff8e8);
          box-shadow: 0 4px 15px rgba(186,145,48,.09);
        }

        .pc-role-icon {
          width: 39px;
          height: 39px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 10px;
          background: #fff4d9;
          color: #b58a2e;
        }

        .pc-role-card strong {
          font-size: 13px;
          color: #292929;
        }

        .pc-role-card small {
          font-size: 10px;
          color: #898989;
        }

        .pc-role-check {
          position: absolute;
          top: 11px;
          right: 11px;
          color: #bd9135;
        }

        .pc-admin-box {
          padding: 15px;
          border: 1px solid #ead9ae;
          border-radius: 12px;
          background: #fffcf5;
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .pc-admin-title {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #a77a18;
          font-size: 13px;
          font-weight: 800;
        }

        .pc-admin-box p {
          margin: 0;
          color: #89806e;
          font-size: 11px;
        }

        .pc-password-hint {
          display: flex;
          align-items: center;
          gap: 6px;
          color: #999;
          font-size: 10px;
        }

        .pc-terms {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          color: #777;
          font-size: 11px;
          line-height: 1.6;
          cursor: pointer;
        }

        .pc-terms input {
          width: 15px;
          height: 15px;
          accent-color: #bd9135;
          flex-shrink: 0;
          margin-top: 2px;
        }

        .pc-terms a {
          color: #ad8128;
          font-weight: 700;
          text-decoration: none;
        }

        .pc-error {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          padding: 12px;
          border: 1px solid #f2caca;
          border-radius: 9px;
          background: #fff5f5;
          color: #c03939;
          font-size: 12px;
          line-height: 1.5;
        }

        .pc-register-submit {
          height: 51px;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 11px;
          border: none;
          border-radius: 10px;
          background: linear-gradient(110deg,#b58a2e,#d6b45e,#bd9135);
          color: #fff;
          font-size: 13px;
          font-weight: 800;
          cursor: pointer;
          box-shadow: 0 6px 16px rgba(174,132,40,.19);
          transition: all .25s ease;
        }

        .pc-register-submit:hover:not(:disabled) {
          transform: translateY(-2px);
          box-shadow: 0 9px 20px rgba(174,132,40,.27);
        }

        .pc-register-submit:disabled {
          opacity: .65;
          cursor: not-allowed;
        }

        .pc-spin {
          animation: pc-spin 1s linear infinite;
        }

        @keyframes pc-spin {
          to { transform: rotate(360deg); }
        }

        .pc-register-footer {
          margin-top: 21px;
          text-align: center;
          font-size: 12px;
          color: #858585;
        }

        .pc-register-footer a {
          color: #ae8129;
          font-weight: 800;
          text-decoration: none;
        }

        .pc-secure-note {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 7px;
          margin-top: 20px;
          padding-top: 16px;
          border-top: 1px solid #f0eee9;
          color: #929292;
          font-size: 10px;
          text-align: center;
        }

        .pc-secure-note svg {
          color: #b58a2e;
          flex-shrink: 0;
        }

        @media(max-width:480px) {
          .pc-register-header h2 { font-size: 26px; }
          .pc-role-grid { gap: 8px; }
          .pc-role-card { padding: 13px 10px; min-height: 125px; }
          .pc-role-card strong { font-size: 12px; }
          .pc-role-card small { font-size: 9px; }
        }
      `}</style>

      <div className="pc-register">

        <div className="pc-register-header">
          <div className="pc-register-badge">
            <Sparkles size={14} />
            WELCOME TO PRIME CART
          </div>

          <h2>Create your account</h2>
          <p>Join PrimeCart and experience a smarter way to shop.</p>
        </div>

        <form onSubmit={handleRegister}>

          <div className="pc-field">
            <label>Full Name</label>
            <div className="pc-input">
              <UserRound size={19} />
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

          <div className="pc-field">
            <label>Email Address</label>
            <div className="pc-input">
              <Mail size={19} />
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

          <div className="pc-field">
            <div className="pc-role-heading">
              <label>Choose Account Type</label>
              <span>Select your account</span>
            </div>

            <div className="pc-role-grid">
              <button
                type="button"
                className={`pc-role-card ${role === "user" ? "selected" : ""}`}
                onClick={() => {
                  setRole("user");
                  setError("");
                }}
              >
                <div className="pc-role-icon">
                  <ShoppingBag size={23} />
                </div>
                <strong>Customer</strong>
                <small>Explore & shop products</small>
                {role === "user" && (
                  <span className="pc-role-check">
                    <CheckCircle2 size={18} />
                  </span>
                )}
              </button>

              <button
                type="button"
                className={`pc-role-card ${role === "admin" ? "selected" : ""}`}
                onClick={() => {
                  setRole("admin");
                  setError("");
                }}
              >
                <div className="pc-role-icon">
                  <ShieldCheck size={23} />
                </div>
                <strong>Administrator</strong>
                <small>Manage your store</small>
                {role === "admin" && (
                  <span className="pc-role-check">
                    <CheckCircle2 size={18} />
                  </span>
                )}
              </button>
            </div>
          </div>

          {role === "admin" && (
            <div className="pc-admin-box">
              <div className="pc-admin-title">
                <Crown size={18} />
                Admin verification
              </div>
              <p>Enter your authorized one-time invitation code.</p>
              <div className="pc-input">
                <ShieldCheck size={19} />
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

          <div className="pc-field">
            <label>Password</label>
            <div className="pc-input">
              <Lock size={19} />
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
                className="pc-eye"
                onClick={() => setShowPassword(!showPassword)}
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
            <div className="pc-password-hint">
              <ShieldCheck size={14} />
              Use at least 8 characters for better security.
            </div>
          </div>

          <div className="pc-field">
            <label>Confirm Password</label>
            <div className="pc-input">
              <Lock size={19} />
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
                className="pc-eye"
                onClick={() => setShowConfirm(!showConfirm)}
                aria-label="Toggle confirm password visibility"
              >
                {showConfirm ? <EyeOff size={19} /> : <Eye size={19} />}
              </button>
            </div>
          </div>

          <label className="pc-terms">
            <input
              type="checkbox"
              checked={agree}
              onChange={e => setAgree(e.target.checked)}
            />
            <span>
              I agree to the <Link href="/terms">Terms & Conditions</Link>
              {" "}and <Link href="/privacy">Privacy Policy</Link>.
            </span>
          </label>

          {error && (
            <div className="pc-error">
              <ShieldCheck size={18} />
              {error}
            </div>
          )}

          <button
            type="submit"
            className="pc-register-submit"
            disabled={loading}
          >
            {loading ? (
              <>
                <LoaderCircle className="pc-spin" size={19} />
                Creating Account...
              </>
            ) : (
              <>
                Create Account
                <ArrowRight size={19} />
              </>
            )}
          </button>

        </form>

        <div className="pc-register-footer">
          Already have an account?
          <Link href="/auth/login"> Sign In</Link>
        </div>

        <div className="pc-secure-note">
          <ShieldCheck size={16} />
          Your information is protected with secure authentication.
        </div>

      </div>
    </AuthLayout>
  );
}
