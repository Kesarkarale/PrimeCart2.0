
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const menuItems = [
  { name: "Dashboard", icon: "▦", path: "/admin" },
  { name: "Products", icon: "▣", path: "/admin/products" },
  { name: "Categories", icon: "◈", path: "/admin/categories" },
  { name: "Orders", icon: "▤", path: "/admin/orders" },
  { name: "Customers", icon: "♙", path: "/admin/customers" },
  { name: "Inventory", icon: "▥", path: "/admin/inventory" },
  { name: "Coupons", icon: "◇", path: "/admin/coupons" },
  { name: "Reviews", icon: "☆", path: "/admin/reviews" },
  { name: "Payments", icon: "₹", path: "/admin/payments" },
  { name: "Reports", icon: "▧", path: "/admin/reports" },
];

export default function AdminLayout({ children }) {
  const pathname = usePathname();

  return (
    <div className="admin-layout">
      <aside className="sidebar">
        <Link href="/admin" className="logo">
          Prime<span>Cart</span>
          <small>ADMIN PANEL</small>
        </Link>

        <div className="menu-heading">MAIN MENU</div>

        <nav className="navigation">
          {menuItems.map((item) => {
            const active =
              item.path === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.path);

            return (
              <Link
                href={item.path}
                key={item.path}
                className={`nav-item ${active ? "active" : ""}`}
              >
                <span className="nav-icon">{item.icon}</span>
                {item.name}
                {active && <span className="active-dot" />}
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div className="menu-heading">PREFERENCES</div>

          <Link
            href="/admin/settings"
            className={`nav-item ${
              pathname.startsWith("/admin/settings") ? "active" : ""
            }`}
          >
            <span className="nav-icon">⚙</span>
            Settings
          </Link>

          <Link href="/" className="store-link">
            <span>↗</span> View Online Store
          </Link>

          <div className="admin-profile">
            <div className="profile-avatar">A</div>
            <div>
              <strong>Administrator</strong>
              <small>Store Manager</small>
            </div>
          </div>
        </div>
      </aside>

      <div className="admin-main">
        <header className="topbar">
          <div>
            <span className="top-label">PRIMECART MANAGEMENT</span>
            <h2>Admin Workspace</h2>
          </div>

          <div className="top-actions">
            <span className="admin-status">
              <i /> Admin Access
            </span>
            <Link href="/" className="store-button">
              Visit Store ↗
            </Link>
          </div>
        </header>

        <main className="page-content">
          {children}
        </main>
      </div>

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .admin-layout {
          min-height: 100vh;
          display: flex;
          background: #faf9f6;
          color: #292929;
          font-family: Arial, sans-serif;
        }

        .sidebar {
          width: 255px;
          min-width: 255px;
          min-height: 100vh;
          background: #fff;
          border-right: 1px solid #eeeae1;
          padding: 28px 17px;
          display: flex;
          flex-direction: column;
        }

        .logo {
          display: block;
          padding: 0 12px;
          color: #242424;
          font-size: 27px;
          font-weight: 800;
          text-decoration: none;
          letter-spacing: -1px;
        }

        .logo span {
          color: #c39736;
        }

        .logo small {
          display: block;
          color: #a78a51;
          font-size: 9px;
          letter-spacing: 2.5px;
          margin-top: 6px;
        }

        .menu-heading {
          margin: 38px 12px 13px;
          color: #aaa39a;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .navigation {
          display: grid;
          gap: 5px;
        }

        .nav-item {
          min-height: 44px;
          padding: 0 12px;
          display: flex;
          align-items: center;
          gap: 13px;
          border-radius: 8px;
          color: #77736c;
          text-decoration: none;
          font-size: 13px;
          font-weight: 600;
          transition: 0.2s;
        }

        .nav-item:hover {
          background: #faf6ec;
          color: #a77d27;
        }

        .nav-item.active {
          color: #a77d27;
          background: #f8f1df;
          font-weight: 700;
        }

        .nav-icon {
          width: 20px;
          text-align: center;
          font-size: 17px;
        }

        .active-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #c39736;
          margin-left: auto;
        }

        .sidebar-bottom {
          margin-top: auto;
        }

        .store-link {
          display: flex;
          align-items: center;
          gap: 10px;
          margin: 15px 5px;
          padding: 12px;
          color: #a77d27;
          border: 1px solid #eee3cb;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 700;
          text-decoration: none;
        }

        .admin-profile {
          display: flex;
          align-items: center;
          gap: 11px;
          border-top: 1px solid #eeeae1;
          padding: 19px 7px 0;
          margin-top: 16px;
        }

        .profile-avatar {
          width: 38px;
          height: 38px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: #f5ecd7;
          color: #a77d27;
          font-weight: 800;
        }

        .admin-profile strong,
        .admin-profile small {
          display: block;
        }

        .admin-profile strong {
          font-size: 12px;
        }

        .admin-profile small {
          color: #999;
          font-size: 10px;
          margin-top: 4px;
        }

        .admin-main {
          min-width: 0;
          flex: 1;
        }

        .topbar {
          height: 88px;
          padding: 0 35px;
          background: #fff;
          border-bottom: 1px solid #eeeae1;
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .top-label {
          color: #b18a3a;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.7px;
        }

        .topbar h2 {
          margin: 5px 0 0;
          font-size: 20px;
          letter-spacing: -0.5px;
        }

        .top-actions {
          display: flex;
          align-items: center;
          gap: 18px;
        }

        .admin-status {
          color: #777;
          font-size: 11px;
          display: flex;
          align-items: center;
          gap: 7px;
        }

        .admin-status i {
          width: 7px;
          height: 7px;
          background: #37a66b;
          border-radius: 50%;
        }

        .store-button {
          padding: 11px 16px;
          border-radius: 7px;
          background: #c39736;
          color: #fff;
          text-decoration: none;
          font-size: 11px;
          font-weight: 700;
        }

        .page-content {
          padding: 30px 35px;
          width: 100%;
          max-width: 1600px;
          margin: auto;
        }

        @media (max-width: 850px) {
          .sidebar {
            width: 75px;
            min-width: 75px;
            padding: 22px 8px;
          }

          .logo {
            font-size: 18px;
            padding: 0;
            text-align: center;
          }

          .logo small,
          .menu-heading,
          .nav-item:not(.active) {
            font-size: 0;
          }

          .nav-item {
            justify-content: center;
            padding: 0;
            font-size: 0;
          }

          .nav-icon {
            font-size: 18px;
          }

          .active-dot,
          .store-link,
          .admin-profile {
            display: none;
          }

          .topbar {
            padding: 0 15px;
          }

          .top-actions {
            gap: 8px;
          }

          .admin-status {
            display: none;
          }

          .page-content {
            padding: 20px 15px;
          }
        }
      `}</style>
    </div>
  );
}
