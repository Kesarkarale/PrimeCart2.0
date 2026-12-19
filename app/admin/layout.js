
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const menuItems = [
  {
    title: "MAIN MENU",
    items: [
      { name: "Dashboard", icon: "◫", path: "/admin" },
      { name: "Products", icon: "▣", path: "/admin/products" },
      { name: "Categories", icon: "▦", path: "/admin/categories" },
      { name: "Orders", icon: "▤", path: "/admin/orders" },
      { name: "Customers", icon: "♙", path: "/admin/customers" },
    ],
  },
  {
    title: "MANAGEMENT",
    items: [
      { name: "Payments", icon: "₹", path: "/admin/payments" },
      { name: "Coupons", icon: "◇", path: "/admin/coupons" },
      { name: "Reviews", icon: "☆", path: "/admin/reviews" },
      { name: "Reports", icon: "▥", path: "/admin/reports" },
    ],
  },
  {
    title: "PREFERENCES",
    items: [
      { name: "Settings", icon: "⚙", path: "/admin/settings" },
    ],
  },
];

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const pageNames = {
    "/admin": "Dashboard",
    "/admin/products": "Products",
    "/admin/categories": "Categories",
    "/admin/orders": "Orders",
    "/admin/customers": "Customers",
    "/admin/payments": "Payments",
    "/admin/coupons": "Coupons",
    "/admin/reviews": "Reviews",
    "/admin/reports": "Reports",
    "/admin/settings": "Settings",
  };

  const currentTitle = pageNames[pathname] || "Admin Panel";

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.replace("/auth/login");
    } catch (error) {
      console.error("Logout error:", error);
      setLoggingOut(false);
    }
  };

  const isActive = (path) => {
    if (path === "/admin") return pathname === "/admin";
    return pathname === path || pathname.startsWith(path + "/");
  };

  return (
    <div className="admin-layout">

      {mobileOpen && (
        <div
          className="sidebar-backdrop"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside
        className={`admin-sidebar ${
          collapsed ? "collapsed" : ""
        } ${mobileOpen ? "mobile-open" : ""}`}
      >
        <div className="brand-area">
          <div className="brand-logo">P</div>

          {!collapsed && (
            <div className="brand-text">
              <h2>PrimeCart</h2>
              <span>ADMIN PANEL</span>
            </div>
          )}

          <button
            className="close-mobile"
            onClick={() => setMobileOpen(false)}
          >
            ✕
          </button>
        </div>

        <div className="sidebar-divider" />

        <nav className="sidebar-navigation">
          {menuItems.map((section) => (
            <div className="nav-section" key={section.title}>
              {!collapsed && (
                <p className="section-heading">{section.title}</p>
              )}

              {section.items.map((item) => (
                <Link
                  key={item.path}
                  href={item.path}
                  onClick={() => setMobileOpen(false)}
                  className={`nav-link ${
                    isActive(item.path) ? "active" : ""
                  }`}
                  title={collapsed ? item.name : ""}
                >
                  <span className="nav-icon">{item.icon}</span>

                  {!collapsed && (
                    <span className="nav-label">{item.name}</span>
                  )}

                  {isActive(item.path) && (
                    <span className="active-indicator" />
                  )}
                </Link>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="support-card">
            {!collapsed && (
              <>
                <div className="support-icon">✦</div>
                <h4>Need help?</h4>
                <p>Manage your store with confidence.</p>
                <Link href="/admin/settings">
                  Get Support →
                </Link>
              </>
            )}
          </div>

          <button
            className="collapse-button"
            onClick={() => setCollapsed(!collapsed)}
          >
            <span>{collapsed ? "→" : "←"}</span>
            {!collapsed && "Collapse Sidebar"}
          </button>
        </div>
      </aside>

      {/* MAIN CONTENT */}
      <main className={`admin-main ${collapsed ? "expanded" : ""}`}>

        {/* TOPBAR */}
        <header className="admin-topbar">

          <div className="topbar-left">
            <button
              className="mobile-menu-button"
              onClick={() => setMobileOpen(true)}
            >
              ☰
            </button>

            <div>
              <div className="breadcrumb">
                PrimeCart <span>/</span> Administration
              </div>
              <h1>{currentTitle}</h1>
            </div>
          </div>

          <div className="topbar-right">

            <Link href="/" target="_blank" className="store-button">
              <span>↗</span>
              Visit Store
            </Link>

            <div className="topbar-divider" />

            <div className="admin-profile">
              <div className="profile-avatar">A</div>

              <div className="profile-details">
                <strong>Administrator</strong>
                <span>Store Manager</span>
              </div>
            </div>

            <button
              className="logout-button"
              onClick={handleLogout}
              disabled={loggingOut}
              title="Logout"
            >
              {loggingOut ? "..." : "↪"}
            </button>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <section className="admin-content">
          {children}
        </section>

        <footer className="admin-footer">
          <p>
            © {new Date().getFullYear()} PrimeCart.
            All rights reserved.
          </p>
          <span>
            Made with <b>♥</b> for better shopping.
          </span>
        </footer>

      </main>

      <style jsx global>{`
        * {
          box-sizing: border-box;
        }

        body {
          margin: 0;
          background: #f8f9fb;
          color: #242424;
          font-family: Arial, Helvetica, sans-serif;
        }

        .admin-layout {
          min-height: 100vh;
          background: #f8f9fb;
        }

        /* SIDEBAR */

        .admin-sidebar {
          width: 260px;
          height: 100vh;
          position: fixed;
          left: 0;
          top: 0;
          z-index: 100;
          background: #ffffff;
          border-right: 1px solid #eeeae1;
          display: flex;
          flex-direction: column;
          transition: width 0.25s ease;
        }

        .admin-sidebar.collapsed {
          width: 82px;
        }

        .brand-area {
          height: 86px;
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 0 22px;
          flex-shrink: 0;
        }

        .brand-logo {
          width: 43px;
          height: 43px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 13px;
          background: linear-gradient(135deg, #e7b844, #c99420);
          color: #fff;
          font-size: 25px;
          font-weight: 800;
          box-shadow: 0 5px 14px rgba(201,148,32,.2);
        }

        .brand-text h2 {
          margin: 0;
          font-size: 21px;
          font-weight: 800;
          color: #242424;
          letter-spacing: -0.7px;
        }

        .brand-text span {
          font-size: 9px;
          font-weight: 700;
          color: #b18a32;
          letter-spacing: 2px;
        }

        .collapsed .brand-area {
          padding: 0;
          justify-content: center;
        }

        .sidebar-divider {
          height: 1px;
          background: #f0eee8;
          margin: 0 18px 15px;
        }

        .sidebar-navigation {
          flex: 1;
          overflow-y: auto;
          padding: 0 13px;
        }

        .nav-section {
          margin-bottom: 26px;
        }

        .section-heading {
          padding-left: 12px;
          margin: 12px 0;
          color: #aaa69d;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.4px;
        }

        .nav-link {
          height: 45px;
          margin-bottom: 5px;
          padding: 0 13px;
          border-radius: 9px;
          display: flex;
          align-items: center;
          gap: 13px;
          position: relative;
          text-decoration: none;
          color: #77766f;
          font-size: 13px;
          font-weight: 600;
          transition: 0.2s;
        }

        .nav-link:hover {
          background: #fbf8ef;
          color: #b58a27;
        }

        .nav-link.active {
          background: #fbf5e6;
          color: #b58a27;
          font-weight: 700;
        }

        .nav-icon {
          width: 23px;
          flex-shrink: 0;
          text-align: center;
          font-size: 19px;
        }

        .active-indicator {
          position: absolute;
          right: 0;
          width: 3px;
          height: 23px;
          border-radius: 5px 0 0 5px;
          background: #d6a52e;
        }

        .collapsed .nav-link {
          justify-content: center;
          padding: 0;
        }

        .collapsed .nav-icon {
          font-size: 21px;
        }

        .sidebar-bottom {
          padding: 14px;
          border-top: 1px solid #f0eee8;
        }

        .support-card {
          padding: 15px;
          margin-bottom: 13px;
          background: linear-gradient(135deg, #fff9e9, #fffdf8);
          border: 1px solid #f1e6c9;
          border-radius: 12px;
        }

        .support-icon {
          color: #c39731;
          font-size: 21px;
        }

        .support-card h4 {
          margin: 8px 0 5px;
          font-size: 13px;
        }

        .support-card p {
          margin: 0 0 10px;
          color: #8c8980;
          font-size: 11px;
          line-height: 1.5;
        }

        .support-card a {
          color: #a77d1e;
          font-size: 11px;
          font-weight: 700;
          text-decoration: none;
        }

        .collapse-button {
          width: 100%;
          height: 39px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          border: 1px solid #eeeae1;
          border-radius: 8px;
          background: white;
          color: #777;
          font-size: 11px;
          cursor: pointer;
        }

        .collapse-button:hover {
          background: #fbf8ef;
          color: #b58a27;
        }

        .close-mobile {
          display: none;
        }

        /* MAIN */

        .admin-main {
          min-height: 100vh;
          margin-left: 260px;
          transition: margin-left 0.25s ease;
        }

        .admin-main.expanded {
          margin-left: 82px;
        }

        .admin-topbar {
          height: 86px;
          padding: 0 32px;
          background: #fff;
          border-bottom: 1px solid #eeeae1;
          display: flex;
          align-items: center;
          justify-content: space-between;
          position: sticky;
          top: 0;
          z-index: 50;
        }

        .topbar-left {
          display: flex;
          align-items: center;
          gap: 15px;
        }

        .breadcrumb {
          margin-bottom: 5px;
          color: #aaa69d;
          font-size: 10px;
        }

        .breadcrumb span {
          padding: 0 6px;
          color: #d1a43b;
        }

        .topbar-left h1 {
          margin: 0;
          color: #242424;
          font-size: 21px;
          font-weight: 750;
          letter-spacing: -0.5px;
        }

        .topbar-right {
          display: flex;
          align-items: center;
          gap: 20px;
        }

        .store-button {
          padding: 10px 15px;
          border: 1px solid #e8d9b5;
          border-radius: 8px;
          color: #a77d1e;
          background: #fffdf8;
          text-decoration: none;
          font-size: 11px;
          font-weight: 700;
          transition: 0.2s;
        }

        .store-button:hover {
          background: #fbf3df;
        }

        .store-button span {
          margin-right: 6px;
        }

        .topbar-divider {
          height: 35px;
          width: 1px;
          background: #eeeae1;
        }

        .admin-profile {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .profile-avatar {
          height: 39px;
          width: 39px;
          display: flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: #f7edcf;
          border: 1px solid #eddfb6;
          color: #a77d1e;
          font-weight: 800;
          font-size: 16px;
        }

        .profile-details {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .profile-details strong {
          font-size: 11px;
          color: #34332f;
        }

        .profile-details span {
          font-size: 10px;
          color: #aaa69d;
        }

        .logout-button {
          width: 36px;
          height: 36px;
          border: 1px solid #eeeae1;
          border-radius: 8px;
          background: white;
          color: #777;
          font-size: 18px;
          cursor: pointer;
        }

        .logout-button:hover {
          color: #d14b4b;
          background: #fff5f5;
        }

        .logout-button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        .admin-content {
          min-height: calc(100vh - 145px);
          padding: 28px 32px;
        }

        .admin-footer {
          min-height: 59px;
          padding: 15px 32px;
          border-top: 1px solid #eeeae1;
          background: #fff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          color: #aaa69d;
          font-size: 10px;
        }

        .admin-footer p {
          margin: 0;
        }

        .admin-footer b {
          color: #d4a32d;
        }

        .mobile-menu-button {
          display: none;
        }

        .sidebar-backdrop {
          display: none;
        }

        /* RESPONSIVE */

        @media (max-width: 900px) {
          .admin-sidebar {
            width: 250px;
          }

          .admin-main {
            margin-left: 250px;
          }

          .admin-sidebar.collapsed {
            width: 76px;
          }

          .admin-main.expanded {
            margin-left: 76px;
          }

          .admin-topbar {
            padding: 0 20px;
          }

          .admin-content {
            padding: 22px 20px;
          }

          .topbar-right {
            gap: 12px;
          }
        }

        @media (max-width: 650px) {
          .admin-sidebar,
          .admin-sidebar.collapsed {
            width: 260px;
            transform: translateX(-100%);
            transition: transform 0.25s ease;
          }

          .admin-sidebar.mobile-open {
            transform: translateX(0);
          }

          .admin-main,
          .admin-main.expanded {
            margin-left: 0;
          }

          .sidebar-backdrop {
            display: block;
            position: fixed;
            inset: 0;
            z-index: 90;
            background: rgba(0,0,0,0.35);
          }

          .close-mobile {
            display: block;
            margin-left: auto;
            border: 0;
            background: transparent;
            font-size: 18px;
            color: #777;
            cursor: pointer;
          }

          .mobile-menu-button {
            display: block;
            width: 36px;
            height: 36px;
            border: 1px solid #eeeae1;
            border-radius: 8px;
            background: white;
            font-size: 18px;
            cursor: pointer;
          }

          .admin-topbar {
            height: 72px;
            padding: 0 14px;
          }

          .topbar-left h1 {
            font-size: 17px;
          }

          .breadcrumb {
            font-size: 9px;
          }

          .store-button {
            display: none;
          }

          .topbar-divider,
          .profile-details {
            display: none;
          }

          .topbar-right {
            gap: 9px;
          }

          .profile-avatar {
            height: 34px;
            width: 34px;
          }

          .admin-content {
            padding: 18px 13px;
          }

          .admin-footer {
            padding: 14px;
            flex-direction: column;
            align-items: flex-start;
          }
        }
      `}</style>
    </div>
  );
}
