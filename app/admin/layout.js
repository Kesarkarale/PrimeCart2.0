
"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const menuGroups = [
  {
    heading: "OVERVIEW",
    items: [
      { name: "Dashboard", icon: "⌂", path: "/admin" },
    ],
  },
  {
    heading: "STORE MANAGEMENT",
    items: [
      { name: "Products", icon: "▣", path: "/admin/products" },
      { name: "Categories", icon: "◈", path: "/admin/categories" },
      { name: "Orders", icon: "▤", path: "/admin/orders" },
      { name: "Customers", icon: "♙", path: "/admin/customers" },
      { name: "Inventory", icon: "▥", path: "/admin/inventory" },
      { name: "Coupons", icon: "◇", path: "/admin/coupons" },
      { name: "Reviews", icon: "☆", path: "/admin/reviews" },
    ],
  },
  {
    heading: "BUSINESS & ANALYTICS",
    items: [
      { name: "Payments", icon: "₹", path: "/admin/payments" },
      { name: "Reports", icon: "▧", path: "/admin/reports" },
    ],
  },
];

const pageTitles = [
  { path: "/admin", title: "Dashboard", subtitle: "Your store at a glance" },
  { path: "/admin/products", title: "Products", subtitle: "Manage your product catalog" },
  { path: "/admin/categories", title: "Categories", subtitle: "Organize your store categories" },
  { path: "/admin/orders", title: "Orders", subtitle: "Manage and track customer orders" },
  { path: "/admin/customers", title: "Customers", subtitle: "Manage your customer relationships" },
  { path: "/admin/inventory", title: "Inventory", subtitle: "Monitor your stock levels" },
  { path: "/admin/coupons", title: "Coupons", subtitle: "Manage discounts and offers" },
  { path: "/admin/reviews", title: "Reviews", subtitle: "Monitor customer feedback" },
  { path: "/admin/payments", title: "Payments", subtitle: "Track transactions and payments" },
  { path: "/admin/reports", title: "Reports", subtitle: "Analyze your store performance" },
  { path: "/admin/settings", title: "Settings", subtitle: "Manage your store preferences" },
];

export default function AdminLayout({ children }) {
  const pathname = usePathname();
  const router = useRouter();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const currentPage =
    pageTitles.find((item) =>
      item.path === "/admin"
        ? pathname === "/admin"
        : pathname.startsWith(item.path)
    ) || pageTitles[0];

  const isActive = (path) => {
    if (path === "/admin") return pathname === "/admin";
    return pathname === path || pathname.startsWith(path + "/");
  };

  const handleLogout = async () => {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      const supabase = createClient();
      await supabase.auth.signOut();
      router.replace("/auth/login");
      router.refresh();
    } catch (error) {
      console.error("Logout failed:", error);
      setLoggingOut(false);
    }
  };

  return (
    <div className={`admin-layout ${collapsed ? "sidebar-collapsed" : ""}`}>
      {/* Mobile overlay */}
      {mobileOpen && (
        <button
          type="button"
          className="mobile-overlay"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* SIDEBAR */}
      <aside className={`sidebar ${mobileOpen ? "mobile-open" : ""}`}>
        <div className="sidebar-header">
          <Link href="/admin" className="brand">
            <span className="brand-symbol">P</span>

            <span className="brand-text">
              <strong>Prime<span>Cart</span></strong>
              <small>ADMIN CONSOLE</small>
            </span>
          </Link>

          <button
            type="button"
            className="collapse-button"
            onClick={() => setCollapsed(!collapsed)}
            aria-label="Toggle sidebar"
            title="Toggle sidebar"
          >
            {collapsed ? "»" : "«"}
          </button>

          <button
            type="button"
            className="mobile-close"
            onClick={() => setMobileOpen(false)}
            aria-label="Close sidebar"
          >
            ×
          </button>
        </div>

        {/* Navigation */}
        <nav className="sidebar-navigation">
          {menuGroups.map((group) => (
            <div className="menu-group" key={group.heading}>
              <div className="menu-heading">{group.heading}</div>

              <div className="menu-items">
                {group.items.map((item) => {
                  const active = isActive(item.path);

                  return (
                    <Link
                      href={item.path}
                      key={item.path}
                      title={collapsed ? item.name : ""}
                      onClick={() => setMobileOpen(false)}
                      className={`nav-item ${active ? "active" : ""}`}
                    >
                      <span className="nav-icon">{item.icon}</span>
                      <span className="nav-label">{item.name}</span>
                      {active && <span className="active-indicator" />}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}

          <div className="menu-group preferences-group">
            <div className="menu-heading">PREFERENCES</div>

            <Link
              href="/admin/settings"
              title={collapsed ? "Settings" : ""}
              onClick={() => setMobileOpen(false)}
              className={`nav-item ${
                isActive("/admin/settings") ? "active" : ""
              }`}
            >
              <span className="nav-icon">⚙</span>
              <span className="nav-label">Settings</span>
              {isActive("/admin/settings") && (
                <span className="active-indicator" />
              )}
            </Link>
          </div>
        </nav>

        {/* Sidebar bottom */}
        <div className="sidebar-footer">
          <Link
            href="/"
            target="_blank"
            className="store-link"
            title={collapsed ? "View Online Store" : ""}
          >
            <span className="store-icon">↗</span>
            <span className="nav-label">View Online Store</span>
          </Link>

          <div className="profile-card">
            <div className="profile-avatar">A</div>

            <div className="profile-info">
              <strong>Administrator</strong>
              <span>Store Manager</span>
            </div>

            <span className="profile-menu-icon">●</span>
          </div>

          <button
            type="button"
            className="logout-button"
            onClick={handleLogout}
            disabled={loggingOut}
            title={collapsed ? "Logout" : ""}
          >
            <span>↪</span>
            <span className="nav-label">
              {loggingOut ? "Signing out..." : "Sign out"}
            </span>
          </button>
        </div>
      </aside>

      {/* MAIN AREA */}
      <div className="admin-main">
        {/* TOPBAR */}
        <header className="topbar">
          <div className="topbar-left">
            <button
              type="button"
              className="mobile-menu-button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
            >
              ☰
            </button>

            <div className="page-heading">
              <div className="breadcrumb">
                <span>PrimeCart</span>
                <span className="breadcrumb-separator">/</span>
                <strong>{currentPage.title}</strong>
              </div>

              <h1>{currentPage.title}</h1>
              <p>{currentPage.subtitle}</p>
            </div>
          </div>

          <div className="topbar-right">
            <div className="workspace-status">
              <span className="status-dot" />
              <span>Admin Workspace</span>
            </div>

            <div className="topbar-divider" />

            <Link href="/" target="_blank" className="visit-store-button">
              <span>↗</span>
              <span>Visit Store</span>
            </Link>

            <div className="topbar-avatar" title="Administrator">
              A
            </div>
          </div>
        </header>

        {/* PAGE CONTENT */}
        <main className="page-content">
          {children}
        </main>

        <footer className="admin-footer">
          <span>© {new Date().getFullYear()} PrimeCart</span>
          <span>Admin Management System</span>
        </footer>
      </div>

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .admin-layout {
          --gold: #bd9138;
          --gold-dark: #9e7426;
          --gold-light: #f8f1e2;
          --text: #292820;
          --muted: #969187;
          --border: #eeeae2;
          min-height: 100vh;
          display: flex;
          background: #f8f8f7;
          color: var(--text);
          font-family: Arial, Helvetica, sans-serif;
        }

        /* SIDEBAR */
        .sidebar {
          width: 258px;
          min-width: 258px;
          height: 100vh;
          position: sticky;
          top: 0;
          display: flex;
          flex-direction: column;
          background: #fff;
          border-right: 1px solid var(--border);
          padding: 23px 15px 15px;
          z-index: 30;
          transition: width 0.25s ease, min-width 0.25s ease;
        }

        .sidebar-header {
          min-height: 65px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 7px 19px;
          border-bottom: 1px solid #f0ede7;
        }

        .brand {
          display: flex;
          align-items: center;
          gap: 11px;
          text-decoration: none;
          min-width: 0;
        }

        .brand-symbol {
          width: 39px;
          height: 39px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 12px;
          color: white;
          background: linear-gradient(145deg, #d5b36b, #a77a28);
          font-size: 22px;
          font-weight: 800;
          box-shadow: 0 4px 10px #bd91382b;
        }

        .brand-text strong {
          display: block;
          color: #292820;
          font-size: 21px;
          letter-spacing: -1px;
          line-height: 1.1;
        }

        .brand-text strong span {
          color: var(--gold);
        }

        .brand-text small {
          display: block;
          margin-top: 5px;
          color: #a99b7e;
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 2px;
        }

        .collapse-button,
        .mobile-close {
          width: 27px;
          height: 27px;
          border: 1px solid #eee9df;
          border-radius: 7px;
          background: #fff;
          color: #8f8062;
          cursor: pointer;
          font-size: 17px;
        }

        .collapse-button:hover,
        .mobile-close:hover {
          background: var(--gold-light);
          color: var(--gold-dark);
        }

        .mobile-close {
          display: none;
          font-size: 22px;
        }

        .sidebar-navigation {
          flex: 1;
          overflow-y: auto;
          overflow-x: hidden;
          padding: 8px 0 15px;
          scrollbar-width: thin;
          scrollbar-color: #e8dfcc transparent;
        }

        .menu-group {
          margin-top: 18px;
        }

        .menu-heading {
          padding: 0 12px;
          margin: 0 0 10px;
          color: #aaa397;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.45px;
          white-space: nowrap;
        }

        .menu-items {
          display: grid;
          gap: 4px;
        }

        .nav-item {
          position: relative;
          min-height: 43px;
          padding: 0 12px;
          display: flex;
          align-items: center;
          gap: 13px;
          border-radius: 9px;
          color: #77736b;
          text-decoration: none;
          font-size: 12px;
          font-weight: 600;
          transition: background 0.2s, color 0.2s;
          white-space: nowrap;
        }

        .nav-item:hover {
          color: var(--gold-dark);
          background: #fbf8f1;
        }

        .nav-item.active {
          color: #9e7426;
          background: #f8f1e2;
          font-weight: 700;
        }

        .nav-icon {
          width: 21px;
          flex-shrink: 0;
          text-align: center;
          font-size: 18px;
          line-height: 1;
        }

        .nav-label {
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .active-indicator {
          width: 5px;
          height: 5px;
          margin-left: auto;
          flex-shrink: 0;
          border-radius: 50%;
          background: var(--gold);
        }

        .preferences-group {
          padding-top: 15px;
          border-top: 1px solid #f0ede7;
        }

        /* SIDEBAR FOOTER */
        .sidebar-footer {
          padding-top: 13px;
          border-top: 1px solid #f0ede7;
        }

        .store-link {
          min-height: 42px;
          margin-bottom: 13px;
          padding: 0 12px;
          display: flex;
          align-items: center;
          gap: 12px;
          border: 1px solid #eee4d1;
          border-radius: 9px;
          color: #98712c;
          text-decoration: none;
          font-size: 11px;
          font-weight: 700;
          transition: 0.2s;
        }

        .store-link:hover {
          background: #fbf7ed;
          border-color: #d9c49a;
        }

        .store-icon {
          width: 21px;
          text-align: center;
          font-size: 17px;
        }

        .profile-card {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 13px 5px;
          border-top: 1px solid #f0ede7;
        }

        .profile-avatar,
        .topbar-avatar {
          width: 36px;
          height: 36px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 11px;
          color: #946b23;
          background: #f5ecd9;
          font-size: 14px;
          font-weight: 800;
        }

        .profile-info {
          min-width: 0;
          flex: 1;
        }

        .profile-info strong,
        .profile-info span {
          display: block;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .profile-info strong {
          font-size: 11px;
          color: #343128;
        }

        .profile-info span {
          margin-top: 4px;
          color: #99948a;
          font-size: 10px;
        }

        .profile-menu-icon {
          color: #48a879;
          font-size: 9px;
        }

        .logout-button {
          width: 100%;
          min-height: 37px;
          padding: 0 12px;
          display: flex;
          align-items: center;
          gap: 12px;
          border: 0;
          border-radius: 8px;
          background: transparent;
          color: #9b7770;
          text-align: left;
          font-size: 11px;
          font-weight: 600;
          cursor: pointer;
        }

        .logout-button:hover {
          background: #fff5f3;
          color: #b44d40;
        }

        .logout-button > span:first-child {
          width: 21px;
          text-align: center;
          font-size: 17px;
        }

        .logout-button:disabled {
          opacity: 0.6;
          cursor: wait;
        }

        /* MAIN AREA */
        .admin-main {
          min-width: 0;
          flex: 1;
          display: flex;
          flex-direction: column;
        }

        .topbar {
          min-height: 94px;
          padding: 15px 34px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          background: #fff;
          border-bottom: 1px solid var(--border);
        }

        .topbar-left {
          display: flex;
          align-items: center;
          gap: 13px;
          min-width: 0;
        }

        .page-heading {
          min-width: 0;
        }

        .breadcrumb {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #aaa49a;
          font-size: 10px;
          font-weight: 500;
        }

        .breadcrumb strong {
          color: #9b772f;
          font-weight: 700;
        }

        .breadcrumb-separator {
          color: #d1ccc3;
        }

        .page-heading h1 {
          margin: 6px 0 0;
          color: #292820;
          font-size: 21px;
          font-weight: 750;
          letter-spacing: -0.6px;
        }

        .page-heading p {
          margin: 4px 0 0;
          color: #969187;
          font-size: 10px;
        }

        .topbar-right {
          display: flex;
          align-items: center;
          gap: 17px;
          flex-shrink: 0;
        }

        .workspace-status {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #77756d;
          font-size: 10px;
          font-weight: 600;
        }

        .status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #37a66b;
          box-shadow: 0 0 0 3px #37a66b19;
        }

        .topbar-divider {
          height: 28px;
          width: 1px;
          background: #eeeae2;
        }

        .visit-store-button {
          min-height: 37px;
          padding: 0 14px;
          display: flex;
          align-items: center;
          gap: 8px;
          border: 1px solid #e8d9b9;
          border-radius: 8px;
          color: #98712c;
          background: #fffdf8;
          text-decoration: none;
          font-size: 10px;
          font-weight: 700;
          transition: 0.2s;
        }

        .visit-store-button:hover {
          background: #f8f1e2;
          border-color: #d7c18f;
        }

        .topbar-avatar {
          width: 35px;
          height: 35px;
          border-radius: 50%;
          font-size: 12px;
        }

        .mobile-menu-button {
          display: none;
          width: 36px;
          height: 36px;
          border: 1px solid #eee9df;
          border-radius: 8px;
          background: #fff;
          color: #8e6d32;
          cursor: pointer;
          font-size: 17px;
        }

        /* PAGE CONTENT */
        .page-content {
          width: 100%;
          max-width: 1700px;
          margin: 0 auto;
          padding: 30px 34px;
          flex: 1;
        }

        .admin-footer {
          min-height: 48px;
          padding: 12px 34px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          border-top: 1px solid #eeece7;
          color: #a09b91;
          background: #fff;
          font-size: 9px;
        }

        .mobile-overlay {
          display: none;
        }

        /* COLLAPSED DESKTOP SIDEBAR */
        .sidebar-collapsed .sidebar {
          width: 82px;
          min-width: 82px;
          padding-left: 10px;
          padding-right: 10px;
        }

        .sidebar-collapsed .sidebar-header {
          justify-content: center;
          padding-left: 0;
          padding-right: 0;
        }

        .sidebar-collapsed .brand {
          justify-content: center;
        }

        .sidebar-collapsed .brand-text,
        .sidebar-collapsed .menu-heading,
        .sidebar-collapsed .nav-label,
        .sidebar-collapsed .profile-info,
        .sidebar-collapsed .profile-menu-icon {
          display: none;
        }

        .sidebar-collapsed .collapse-button {
          position: absolute;
          right: 5px;
          top: 6px;
          width: 19px;
          height: 19px;
          font-size: 13px;
        }

        .sidebar-collapsed .nav-item {
          justify-content: center;
          padding: 0;
        }

        .sidebar-collapsed .active-indicator {
          position: absolute;
          right: 7px;
          width: 5px;
          height: 5px;
        }

        .sidebar-collapsed .store-link {
          justify-content: center;
          padding: 0;
        }

        .sidebar-collapsed .profile-card {
          justify-content: center;
        }

        .sidebar-collapsed .logout-button {
          justify-content: center;
          padding: 0;
        }

        /* RESPONSIVE */
        @media (max-width: 1050px) {
          .sidebar {
            width: 230px;
            min-width: 230px;
          }

          .topbar {
            padding-left: 22px;
            padding-right: 22px;
          }

          .page-content {
            padding: 25px 22px;
          }
        }

        @media (max-width: 760px) {
          .sidebar,
          .sidebar-collapsed .sidebar {
            position: fixed;
            top: 0;
            left: 0;
            width: 275px;
            min-width: 275px;
            height: 100dvh;
            padding: 20px 15px;
            transform: translateX(-105%);
            transition: transform 0.28s ease;
            box-shadow: none;
          }

          .sidebar.mobile-open,
          .sidebar-collapsed .sidebar.mobile-open {
            transform: translateX(0);
            box-shadow: 12px 0 40px #0000001a;
          }

          .sidebar-collapsed .brand-text,
          .sidebar-collapsed .menu-heading,
          .sidebar-collapsed .nav-label,
          .sidebar-collapsed .profile-info,
          .sidebar-collapsed .profile-menu-icon {
            display: block;
          }

          .sidebar-collapsed .sidebar-header {
            justify-content: space-between;
          }

          .sidebar-collapsed .brand {
            justify-content: flex-start;
          }

          .sidebar-collapsed .nav-item {
            justify-content: flex-start;
            padding: 0 12px;
          }

          .sidebar-collapsed .store-link {
            justify-content: flex-start;
            padding: 0 12px;
          }

          .sidebar-collapsed .profile-card {
            justify-content: flex-start;
          }

          .sidebar-collapsed .logout-button {
            justify-content: flex-start;
            padding: 0 12px;
          }

          .sidebar-collapsed .active-indicator {
            position: static;
            margin-left: auto;
          }

          .collapse-button {
            display: none;
          }

          .mobile-close {
            display: block;
          }

          .mobile-overlay {
            position: fixed;
            inset: 0;
            display: block;
            width: 100%;
            height: 100%;
            padding: 0;
            border: 0;
            background: #17150f70;
            z-index: 25;
          }

          .topbar {
            min-height: 78px;
            padding: 12px 15px;
            gap: 10px;
          }

          .mobile-menu-button {
            display: block;
            flex-shrink: 0;
          }

          .page-heading h1 {
            font-size: 17px;
          }

          .page-heading p {
            font-size: 9px;
          }

          .breadcrumb {
            font-size: 9px;
          }

          .workspace-status,
          .topbar-divider,
          .topbar-avatar {
            display: none;
          }

          .topbar-right {
            gap: 0;
          }

          .visit-store-button {
            min-height: 34px;
            padding: 0 9px;
            font-size: 9px;
          }

          .page-content {
            padding: 20px 14px;
          }

          .admin-footer {
            padding: 12px 15px;
            font-size: 8px;
          }
        }

        @media (max-width: 420px) {
          .page-heading p {
            display: none;
          }

          .breadcrumb {
            gap: 5px;
            font-size: 8px;
          }

          .page-heading h1 {
            margin-top: 4px;
            font-size: 16px;
          }

          .visit-store-button {
            padding: 0 8px;
          }
        }
      `}</style>
    </div>
  );
}
