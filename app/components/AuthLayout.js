
import Image from "next/image";
import Link from "next/link";

export default function AuthLayout({ children }) {
  return (
    <main className="auth-page">

      <section className="auth-visual">

        <Link href="/" className="auth-brand">
          <Image
            src="/logo.png"
            alt="PrimeCart"
            width={48}
            height={48}
            priority
          />
          <span>Prime<span>Cart</span></span>
        </Link>

        <div className="auth-visual-content">

          <span className="auth-tag">
            THE SMARTER WAY TO SHOP
          </span>

          <h1>
            Shopping made
            <br />
            <span>extraordinary.</span>
          </h1>

          <p>
            Discover amazing products, enjoy exclusive
            deals and experience smarter shopping with PrimeCart.
          </p>

          <Image
            src="/login-banner.png"
            alt="PrimeCart shopping experience"
            width={650}
            height={480}
            className="auth-banner"
            priority
          />

          <div className="auth-features">
            <span>✓ Secure Shopping</span>
            <span>✓ Exclusive Deals</span>
            <span>✓ Easy Checkout</span>
          </div>

        </div>

        <div className="auth-visual-footer">
          <span>Premium shopping. Better experiences.</span>
          <span>© 2026 PrimeCart</span>
        </div>

      </section>

      <section className="auth-form-section">
        <div className="auth-form-wrapper">

          <div className="auth-mobile-brand">
            <Image
              src="/logo.png"
              alt="PrimeCart"
              width={42}
              height={42}
            />
            <span>Prime<span>Cart</span></span>
          </div>

          {children}

          <div className="auth-security">
            <span>♧</span>
            Your information is protected and secure.
          </div>

        </div>
      </section>

    </main>
  );
}
