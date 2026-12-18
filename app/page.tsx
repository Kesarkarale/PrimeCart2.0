
"use client";

import Link from "next/link";

export default function HomePage() {
  return (
    <main className="home">

      {/* Navbar */}
      <nav className="navbar">
        <Link href="/" className="logo">
          Prime<span>Cart</span>
        </Link>

        <div className="nav-links">
          <Link href="/">Home</Link>
          <Link href="/products">Products</Link>
          <Link href="/categories">Categories</Link>
          <Link href="/contact">Contact</Link>
        </div>

        <div className="nav-buttons">
          <Link href="/auth/login" className="login-btn">
            Login
          </Link>
          <Link href="/auth/register" className="register-btn">
            Register
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-content">
          <span className="tag">WELCOME TO PRIMECART</span>

          <h1>
            Shopping Made
            <br />
            <span>Simple & Better.</span>
          </h1>

          <p>
            Discover amazing products, explore new collections
            and enjoy a convenient online shopping experience.
          </p>

          <div className="hero-buttons">
            <Link href="/products" className="shop-btn">
              Shop Now →
            </Link>

            <Link href="/auth/register" className="outline-btn">
              Create Account
            </Link>
          </div>

          <div className="features">
            <div>
              <strong>✦ Quality</strong>
              <small>Selected Products</small>
            </div>
            <div>
              <strong>🔒 Secure</strong>
              <small>Safe Shopping</small>
            </div>
            <div>
              <strong>🚚 Easy</strong>
              <small>Convenient Orders</small>
            </div>
          </div>
        </div>

        <div className="hero-image">
          <div className="circle">
            <div className="shopping-icon">🛍️</div>
            <span>PRIME CART</span>
            <strong>SHOP YOUR WAY</strong>
          </div>
        </div>
      </section>

      {/* About */}
      <section className="about">
        <span>WHY PRIMECART?</span>
        <h2>Everything You Love, In One Place.</h2>
        <p>
          PrimeCart brings together convenience, quality and
          a smooth shopping experience. Explore products and
          find everything you need with ease.
        </p>
      </section>

      {/* Features */}
      <section className="features-section">
        <div className="feature-card">
          <div>🛒</div>
          <h3>Easy Shopping</h3>
          <p>Explore products with a simple shopping experience.</p>
        </div>

        <div className="feature-card">
          <div>🔐</div>
          <h3>Secure Account</h3>
          <p>Your account and shopping experience matter to us.</p>
        </div>

        <div className="feature-card">
          <div>✨</div>
          <h3>Quality Products</h3>
          <p>Discover products selected for your everyday needs.</p>
        </div>
      </section>

      {/* CTA */}
      <section className="cta">
        <h2>Ready to Start Shopping?</h2>
        <p>Explore PrimeCart and discover something you love.</p>
        <Link href="/products">Explore Products →</Link>
      </section>

      {/* Footer */}
      <footer className="footer">
        <Link href="/" className="logo">
          Prime<span>Cart</span>
        </Link>

        <p>Your Shopping Destination.</p>

        <div className="footer-links">
          <Link href="/">Home</Link>
          <Link href="/products">Products</Link>
          <Link href="/auth/login">Login</Link>
          <Link href="/auth/register">Register</Link>
        </div>

       <small>© 2026 PrimeCart. All rights reserved.</small>
      </footer>

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .home {
          min-height: 100vh;
          background: #fffdf9;
          color: #30291f;
          font-family: Arial, sans-serif;
        }

        a {
          text-decoration: none;
        }

        /* Navbar */
        .navbar {
          min-height: 78px;
          padding: 15px 7%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          background: #ffffff;
          border-bottom: 1px solid #eee8dc;
        }

        .logo {
          font-size: 29px;
          font-weight: 800;
          letter-spacing: -1.5px;
          color: #30291f;
        }

        .logo span {
          color: #bd8b2d;
        }

        .nav-links {
          display: flex;
          gap: 30px;
        }

        .nav-links a {
          color: #625b50;
          font-size: 13px;
          font-weight: 600;
        }

        .nav-links a:hover {
          color: #bd8b2d;
        }

        .nav-buttons {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .login-btn,
        .register-btn {
          padding: 11px 19px;
          border-radius: 6px;
          font-size: 12px;
          font-weight: 700;
        }

        .login-btn {
          color: #a77928;
          border: 1px solid #bd8b2d;
        }

        .register-btn {
          background: #bd8b2d;
          color: white;
        }

        /* Hero */
        .hero {
          min-height: 520px;
          padding: 65px 9%;
          display: grid;
          grid-template-columns: 1.1fr .9fr;
          align-items: center;
          gap: 35px;
          background: linear-gradient(120deg, #f8f1e3, #fffdf8);
        }

        .tag {
          color: #ae812f;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .hero h1 {
          margin: 22px 0 16px;
          font-size: clamp(38px, 5vw, 62px);
          line-height: 1.13;
          letter-spacing: -2px;
        }

        .hero h1 span {
          color: #bd8b2d;
        }

        .hero-content > p {
          max-width: 460px;
          color: #7b7264;
          font-size: 15px;
          line-height: 1.8;
        }

        .hero-buttons {
          display: flex;
          flex-wrap: wrap;
          gap: 14px;
          margin-top: 27px;
        }

        .shop-btn,
        .outline-btn {
          padding: 14px 22px;
          border-radius: 6px;
          font-size: 13px;
          font-weight: 700;
        }

        .shop-btn {
          background: #bd8b2d;
          color: white;
        }

        .outline-btn {
          border: 1px solid #bd8b2d;
          color: #9a7029;
        }

        .features {
          display: flex;
          flex-wrap: wrap;
          gap: 25px;
          margin-top: 40px;
        }

        .features div {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .features strong {
          font-size: 12px;
        }

        .features small {
          color: #8d8476;
          font-size: 10px;
        }

        /* Hero Decoration */
        .hero-image {
          display: flex;
          justify-content: center;
          align-items: center;
          min-height: 300px;
        }

        .circle {
          width: 290px;
          height: 290px;
          max-width: 100%;
          border-radius: 50%;
          background: linear-gradient(145deg, #dfc58e, #b98a3b);
          border: 10px solid #f2e7d0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          box-shadow: 0 20px 50px rgba(95, 70, 30, .15);
        }

        .shopping-icon {
          font-size: 75px;
          margin-bottom: 12px;
        }

        .circle span {
          font-size: 13px;
          letter-spacing: 4px;
          color: #fff;
        }

        .circle strong {
          margin-top: 8px;
          color: white;
          font-size: 18px;
          letter-spacing: 1px;
        }

        /* About */
        .about {
          max-width: 750px;
          margin: auto;
          padding: 75px 20px 45px;
          text-align: center;
        }

        .about > span {
          color: #b8872d;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .about h2 {
          margin: 15px 0;
          font-size: 30px;
        }

        .about p {
          color: #81796c;
          font-size: 14px;
          line-height: 1.8;
        }

        /* Feature Cards */
        .features-section {
          padding: 25px 8% 75px;
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 22px;
        }

        .feature-card {
          padding: 30px 22px;
          text-align: center;
          background: white;
          border: 1px solid #eee7da;
          border-radius: 10px;
          transition: .2s;
        }

        .feature-card:hover {
          transform: translateY(-5px);
          box-shadow: 0 12px 30px rgba(60, 45, 20, .07);
          border-color: #d8bd87;
        }

        .feature-card div {
          font-size: 35px;
        }

        .feature-card h3 {
          margin: 16px 0 9px;
          font-size: 16px;
        }

        .feature-card p {
          margin: 0;
          color: #82796c;
          font-size: 12px;
          line-height: 1.7;
        }

        /* CTA */
        .cta {
          margin: 0 7% 65px;
          padding: 50px 20px;
          border-radius: 10px;
          text-align: center;
          background: #30291f;
          color: white;
        }

        .cta h2 {
          margin: 0 0 12px;
          font-size: 29px;
        }

        .cta p {
          color: #d8cbb5;
          font-size: 13px;
        }

        .cta a {
          display: inline-block;
          margin-top: 15px;
          padding: 13px 22px;
          border-radius: 6px;
          background: #bd8b2d;
          color: white;
          font-size: 12px;
          font-weight: 700;
        }

        /* Footer */
        .footer {
          padding: 40px 20px 25px;
          text-align: center;
          background: #f7f3eb;
        }

        .footer p {
          color: #83796a;
          font-size: 12px;
        }

        .footer-links {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 25px;
          margin: 25px 0;
        }

        .footer-links a {
          color: #625a4e;
          font-size: 12px;
        }

        .footer small {
          color: #968d80;
          font-size: 11px;
        }

        /* Mobile */
        @media (max-width: 850px) {
          .navbar {
            flex-wrap: wrap;
            justify-content: center;
          }

          .nav-links {
            order: 3;
            width: 100%;
            justify-content: center;
            flex-wrap: wrap;
            gap: 18px;
          }

          .hero {
            grid-template-columns: 1fr;
            text-align: center;
            padding: 55px 7%;
          }

          .hero-content > p {
            margin-left: auto;
            margin-right: auto;
          }

          .hero-buttons,
          .features {
            justify-content: center;
          }

          .hero-image {
            min-height: 250px;
          }

          .circle {
            width: 240px;
            height: 240px;
          }

          .features-section {
            grid-template-columns: 1fr;
          }
        }

        @media (max-width: 480px) {
          .navbar {
            padding: 15px;
          }

          .logo {
            font-size: 25px;
          }

          .nav-buttons {
            gap: 7px;
          }

          .nav-links {
            gap: 13px;
          }

          .nav-links a {
            font-size: 11px;
          }

          .hero h1 {
            font-size: 39px;
          }

          .about h2,
          .cta h2 {
            font-size: 24px;
          }

          .features {
            gap: 15px;
          }
        }
      `}</style>
    </main>
  );
}
