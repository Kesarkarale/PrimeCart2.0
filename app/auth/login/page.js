
"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  Lock,
  ArrowRight,
  Chrome as ChromeIcon,
  LoaderCircle,
  UserRound,
  ShieldCheck,
  CheckCircle2
} from "lucide-react";

import AuthLayout from "../../components/AuthLayout";
import { createClient } from "../../../lib/supabase/client";

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");
  const [inviteCode, setInviteCode] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleLogin(e) {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    if (role === "admin" && !inviteCode.trim()) {
      // Existing admins can log in without an invitation.
      // The invitation is required only if their current role is user.
    }

    setLoading(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password
      });

      if (error) throw error;

      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("id, role, full_name")
        .eq("id", data.user.id)
        .single();

      if (profileError || !profile) {
        await supabase.auth.signOut();
        throw new Error("Your account profile was not found.");
      }

      let finalRole = profile.role;

      if (role === "admin" && finalRole === "user") {
        if (!inviteCode.trim()) {
          await supabase.auth.signOut();
          throw new Error("Admin invitation code is required.");
        }

        const { data: activated, error: activationError } =
          await supabase.rpc("claim_admin_invite", {
            p_code: inviteCode.trim()
          });

        if (activationError) throw activationError;

        if (!activated) {
          throw new Error("Invalid or already used admin invitation code.");
        }

        finalRole = "admin";
      }

      if (role === "user" && finalRole === "admin") {
        await supabase.auth.signOut();
        throw new Error("This is an admin account. Select Admin Login.");
      }

      if (role === "admin" && finalRole !== "admin") {
        await supabase.auth.signOut();
        throw new Error("Admin access is not available.");
      }

      if (role === "user" && finalRole !== "user") {
        await supabase.auth.signOut();
        throw new Error("Invalid account type.");
      }

      router.replace(
        finalRole === "admin" ? "/admin" : "/dashboard"
      );

      router.refresh();

    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGoogleLogin() {
    setError("");
    setGoogleLoading(true);

    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: `${window.location.origin}/auth/callback`
        }
      });

      if (error) throw error;

    } catch (err) {
      setError(err.message || "Google login failed.");
      setGoogleLoading(false);
    }
  }

  return (
    <AuthLayout>

      <div className="auth-heading">
        <span className="auth-eyebrow">WELCOME TO PRIMECART</span>
        <h2>Welcome back!</h2>
        <p>Sign in to access your PrimeCart account.</p>
      </div>

      {searchParams.get("registered") === "1" && (
        <div className="auth-success">
          <CheckCircle2 size={18} />
          Registration successful. Please sign in.
        </div>
      )}

      {searchParams.get("verified") === "1" && (
        <div className="auth-success">
          <CheckCircle2 size={18} />
          Email verified successfully. Please sign in.
        </div>
      )}

      {searchParams.get("error") && (
        <div className="auth-error">
          Authentication failed. Please try again.
        </div>
      )}

      <div className="auth-role-heading">
        <label>Login as</label>
      </div>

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
          <strong>Admin</strong>
          <small>Manage your store</small>
        </button>

      </div>

      <form className="auth-form" onSubmit={handleLogin}>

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

        <div className="auth-label-row">
          <label>Password</label>
          <Link href="/auth/forgot-password">
            Forgot password?
          </Link>
        </div>

        <div className="auth-input">
          <Lock size={19} />

          <input
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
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

        {role === "admin" && (
          <>
            <label>Admin Invitation Code (for new admins)</label>

            <div className="auth-input">
              <ShieldCheck size={19} />
              <input
                type="password"
                placeholder="Enter invitation code if required"
                value={inviteCode}
                onChange={(e) => setInviteCode(e.target.value)}
              />
            </div>
          </>
        )}

        <label className="auth-remember">
          <input
            type="checkbox"
            checked={remember}
            onChange={(e) => setRemember(e.target.checked)}
          />
          <span>Remember me</span>
        </label>

        {error && (
          <div className="auth-error">{error}</div>
        )}

        <button className="auth-submit" disabled={loading}>
          {loading ? (
            <>
              <LoaderCircle className="spin" size={19} />
              Signing in...
            </>
          ) : (
            <>
              Sign In
              <ArrowRight size={19} />
            </>
          )}
        </button>

      </form>

      <div className="auth-divider">
        <span>OR CONTINUE WITH</span>
      </div>

      <button
        className="auth-google"
        onClick={handleGoogleLogin}
        disabled={googleLoading}
      >
        {googleLoading ? (
          <LoaderCircle className="spin" size={19} />
        ) : (
          <span className="google-icon">G</span>
        )}
        Continue with Google
      </button>

      <p className="auth-switch">
        Don't have an account?
        <Link href="/auth/register"> Create Account</Link>
      </p>

    </AuthLayout>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="auth-loading">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}
