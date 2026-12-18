
"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      // Authenticate user
      const { data, error: loginError } =
        await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });

      if (loginError) throw loginError;

      // Get authenticated user's profile and role
      const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("id, full_name, email, role")
        .eq("id", data.user.id)
        .single();

      if (profileError || !profile) {
        await supabase.auth.signOut();
        throw new Error("User profile not found. Please contact support.");
      }

      // Admin and User separate redirect
      if (profile.role === "admin") {
        router.replace("/admin");
      } else if (profile.role === "customer") {
        const redirect = searchParams.get("redirect");

        // Only allow safe internal customer redirects
        const safeRedirect =
          redirect &&
          redirect.startsWith("/") &&
          !redirect.startsWith("//") &&
          !redirect.startsWith("/admin")
            ? redirect
            : "/dashboard";

        router.replace(safeRedirect);
      } else {
        await supabase.auth.signOut();
        throw new Error("Your account role is not authorized.");
      }

      router.refresh();
    } catch (err) {
      setError(err.message || "Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login-page">
      <div className="login-wrapper">

        {/* Left Side */}
        <section className="login-info">
          <Link href="/" className="brand">
            <span>Prime</span>
            <strong>Cart</strong>
          </Link>

          <div className="info-content">
            <span className="welcome-tag">WELCOME TO PRIMECART</span>

            <h1>
              Shopping made
              <span> simple & better.</span>
            </h1>

            <p>
              Sign in to access your account, explore products,
              manage orders and enjoy a seamless shopping experience.
            </p>

            <div className="benefits">
              <div>✓ Secure account access</div>
              <div>✓ Easy order management</div>
              <div>✓ Premium shopping experience</div>
            </div>
          </div>

          <div className="info-footer">
            © 2026 PrimeCart. All rights reserved.
          </div>
        </section>

        {/* Right Side */}
        <section className="login-form-section">
          <div className="form-container">

            <div className="mobile-brand">
              <Link href="/" className="brand">
                <span>Prime</span>
                <strong>Cart</strong>
              </Link>
            </div>

            <div className="form-heading">
              <span className="small-label">YOUR ACCOUNT</span>
              <h2>Welcome back!</h2>
              <p>Please enter your details to sign in.</p>
            </div>

            <form onSubmit={handleLogin}>

              <div className="form-group">
                <label>Email Address</label>
                <input
                  type="email"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  autoComplete="email"
                  required
                />
              </div>

              <div className="form-group">
                <div className="password-label">
                  <label>Password</label>
                </div>

                <div className="password-input">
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
                    className="show-password"
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? "Hide" : "Show"}
                  </button>
                </div>
              </div>

              <div className="forgot-row">
                <Link href="/auth/forgot-password">
                  Forgot password?
                </Link>
              </div>

              {error && (
                <div className="error-message">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="login-button"
                disabled={loading}
              >
                {loading ? "Signing in..." : "Sign In"}
                {!loading && <span>→</span>}
              </button>

            </form>

            <div className="register-link">
              Don't have an account?
              <Link href="/auth/register"> Create Account</Link>
            </div>

            <div className="secure-note">
              <span>🔒</span>
              Your account information is protected.
            </div>

          </div>
        </section>

      </div>

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .login-page {
          min-height: 100vh;
          background: #faf8f3;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 35px;
          font-family: Arial, sans-serif;
        }

        .login-wrapper {
          width: 100%;
          max-width: 1150px;
          min-height: 690px;
          background: #fff;
          border-radius: 22px;
          overflow: hidden;
          display: grid;
          grid-template-columns: 1fr 1fr;
          box-shadow: 0 15px 60px rgba(60, 45, 15, 0.09);
        }

        .login-info {
          background: linear-gradient(145deg, #fffdf8, #f5edda);
          padding: 45px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
        }

        .brand {
          font-size: 29px;
          font-weight: 800;
          text-decoration: none;
          color: #242424;
          letter-spacing: -1px;
        }

        .brand strong {
          color: #c39736;
        }

        .info-content {
          max-width: 430px;
          margin: 50px auto;
        }

        .welcome-tag,
        .small-label {
          color: #b4872e;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .info-content h1 {
          font-size: 48px;
          line-height: 1.2;
          color: #242424;
          margin: 22px 0;
          letter-spacing: -1.5px;
        }

        .info-content h1 span {
          color: #bd9136;
        }

        .info-content p {
          color: #777;
          font-size: 15px;
          line-height: 1.9;
        }

        .benefits {
          margin-top: 35px;
          display: grid;
          gap: 17px;
          color: #514a3d;
          font-size: 14px;
          font-weight: 600;
        }

        .info-footer {
          color: #999;
          font-size: 12px;
        }

        .login-form-section {
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 55px;
        }

        .form-container {
          width: 100%;
          max-width: 390px;
        }

        .mobile-brand {
          display: none;
          margin-bottom: 45px;
        }

        .form-heading {
          margin-bottom: 35px;
        }

        .form-heading h2 {
          font-size: 34px;
          color: #252525;
          margin: 13px 0 8px;
          letter-spacing: -1px;
        }

        .form-heading p {
          color: #888;
          font-size: 14px;
        }

        .form-group {
          margin-bottom: 23px;
        }

        .form-group label {
          display: block;
          font-size: 13px;
          color: #333;
          font-weight: 700;
          margin-bottom: 10px;
        }

        .form-group input {
          width: 100%;
          height: 53px;
          border: 1px solid #e8e4da;
          border-radius: 9px;
          padding: 0 15px;
          outline: none;
          font-size: 14px;
          color: #333;
          background: #fff;
          transition: 0.2s;
        }

        .form-group input:focus {
          border-color: #c39736;
          box-shadow: 0 0 0 3px rgba(195, 151, 54, 0.1);
        }

        .password-input {
          position: relative;
        }

        .password-input input {
          padding-right: 65px;
        }

        .show-password {
          position: absolute;
          right: 13px;
          top: 50%;
          transform: translateY(-50%);
          border: none;
          background: transparent;
          color: #b4872e;
          font-weight: 700;
          cursor: pointer;
        }

        .forgot-row {
          text-align: right;
          margin-top: -9px;
          margin-bottom: 22px;
        }

        .forgot-row a,
        .register-link a {
          color: #b4872e;
          font-weight: 700;
          text-decoration: none;
          font-size: 13px;
        }

        .error-message {
          padding: 12px;
          background: #fff0ef;
          border: 1px solid #ffd3ce;
          color: #c0392b;
          border-radius: 8px;
          font-size: 13px;
          margin-bottom: 18px;
        }

        .login-button {
          width: 100%;
          height: 54px;
          border: none;
          border-radius: 9px;
          background: #c39736;
          color: white;
          font-size: 15px;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 12px;
          transition: 0.2s;
        }

        .login-button:hover {
          background: #a97d25;
          transform: translateY(-1px);
        }

        .login-button:disabled {
          opacity: 0.65;
          cursor: not-allowed;
          transform: none;
        }

        .register-link {
          text-align: center;
          margin-top: 28px;
          color: #777;
          font-size: 13px;
        }

        .secure-note {
          text-align: center;
          margin-top: 45px;
          color: #999;
          font-size: 12px;
        }

        .secure-note span {
          margin-right: 6px;
        }

        @media (max-width: 800px) {
          .login-page {
            padding: 15px;
          }

          .login-wrapper {
            grid-template-columns: 1fr;
            min-height: auto;
          }

          .login-info {
            display: none;
          }

          .login-form-section {
            padding: 35px 25px;
          }

          .mobile-brand {
            display: block;
          }

          .form-heading h2 {
            font-size: 30px;
          }
        }
      `}</style>
    </main>
  );
}
