
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  UserRound,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
  ShieldCheck,
  CheckCircle2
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

    if (!name.trim()) {
      setError("Please enter your full name.");
      return;
    }

    if (!email.trim()) {
      setError("Please enter your email address.");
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

    if (role === "admin" && !inviteCode.trim()) {
      setError("Admin invitation code is required.");
      return;
    }

    if (!agree) {
      setError("Please accept Terms and Privacy Policy.");
      return;
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: {
            full_name: name.trim()
          },
          emailRedirectTo: `${window.location.origin}/auth/callback?next=/auth/login?verified=1`
        }
      });

      if (error) throw error;

      // If email confirmation is disabled, activate the admin now.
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
    <AuthLayout>

      <div className="auth-heading">
        <span className="auth-eyebrow">JOIN PRIME CART</span>
        <h2>Create your account</h2>
        <p>Start your smarter shopping journey today.</p>
      </div>

      <form className="auth-form" onSubmit={handleRegister}>

        <label>Full Name</label>

        <div className="auth-input">
          <UserRound size={19} />
          <input
            type="text"
            placeholder="Enter your full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            autoComplete="name"
            required
          />
        </div>

        <label>Email Address</label>

        <div className="auth-input">
          <Mail size={19} />
          <input
            type="email"
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </div>

        <label>Account Type</label>

        <div className="role-options">

          <button
            type="button"
            className={role === "user" ? "role-card active" : "role-card"}
            onClick={() => {
              setRole("user");
              setError("");
            }}
          >
            <UserRound size={23} />
            <strong>Customer</strong>
            <small>Shop with PrimeCart</small>
          </button>

          <button
            type="button"
            className={role === "admin" ? "role-card active" : "role-card"}
            onClick={() => {
              setRole("admin");
              setError("");
            }}
          >
            <ShieldCheck size={23} />
            <strong>Administrator</strong>
            <small>Manage PrimeCart</small>
          </button>

        </div>

        {role === "admin" && (
          <>
            <label>Admin Invitation Code</label>

            <div className="auth-input">
              <ShieldCheck size={19} />
              <input
                type="password"
                placeholder="Enter admin invitation code"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
                required
              />
            </div>

            <p className="auth-note">
              Admin accounts require a valid one-time invitation.
            </p>
          </>
        )}

        <label>Password</label>

        <div className="auth-input">
          <Lock size={19} />

          <input
            type={showPassword ? "text" : "password"}
            placeholder="Minimum 8 characters"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            minLength={8}
            autoComplete="new-password"
            required
          />

          <button
            type="button"
            className="auth-eye"
            onClick={() => setShowPassword(!showPassword)}
          >
            {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
          </button>
        </div>

        <label>Confirm Password</label>

        <div className="auth-input">
          <Lock size={19} />

          <input
            type={showConfirm ? "text" : "password"}
            placeholder="Re-enter your password"
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            autoComplete="new-password"
            required
          />

          <button
            type="button"
            className="auth-eye"
            onClick={() => setShowConfirm(!showConfirm)}
          >
            {showConfirm ? <EyeOff size={19} /> : <Eye size={19} />}
          </button>
        </div>

        <label className="auth-remember">
          <input
            type="checkbox"
            checked={agree}
            onChange={(e) => setAgree(e.target.checked)}
          />
          <span>
            I agree to the <Link href="/terms">Terms</Link> and{" "}
            <Link href="/privacy">Privacy Policy</Link>.
          </span>
        </label>

        {error && (
          <div className="auth-error">{error}</div>
        )}

        <button className="auth-submit" disabled={loading}>
          {loading ? (
            <>
              <LoaderCircle className="spin" size={19} />
              Creating account...
            </>
          ) : (
            <>
              Create Account
              <ArrowRight size={19} />
            </>
          )}
        </button>

      </form>

      <p className="auth-switch">
        Already have an account?
        <Link href="/auth/login"> Sign In</Link>
      </p>

      <div className="auth-trust">
        <CheckCircle2 size={16} />
        Secure registration with Supabase
      </div>

    </AuthLayout>
  );
}
