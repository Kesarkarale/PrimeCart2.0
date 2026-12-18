
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

const INITIAL_STATS = {
  products: 0,
  categories: 0,
  customers: 0,
  orders: 0,
  revenue: 0,
};

const INITIAL_STATUS = {
  pending: 0,
  confirmed: 0,
  processing: 0,
  shipped: 0,
  delivered: 0,
  cancelled: 0,
  other: 0,
};

const PAGE_SIZE = 1000;

const formatMoney = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

const formatNumber = (number) =>
  Number(number || 0).toLocaleString("en-IN");

const formatDate = (date) => {
  if (!date) return "—";

  const value = new Date(date);

  if (Number.isNaN(value.getTime())) return "—";

  return value.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function AdminDashboard() {
  const supabase = useMemo(() => createClient(), []);

  const [stats, setStats] = useState(INITIAL_STATS);
  const [recentOrders, setRecentOrders] = useState([]);
  const [statusCounts, setStatusCounts] = useState(INITIAL_STATUS);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
const [currentDate, setCurrentDate] = useState("");

  useEffect(() => {
  setCurrentDate(
    new Date().toLocaleDateString("en-IN", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
    })
  );
}, []);

  const loadDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError("");

    try {
      const [
        productsResult,
        categoriesResult,
        customersResult,
        ordersCountResult,
        recentResult,
      ] = await Promise.all([
        supabase
          .from("products")
          .select("id", { count: "exact", head: true }),

        supabase
          .from("categories")
          .select("id", { count: "exact", head: true }),

        supabase
          .from("profiles")
          .select("id", { count: "exact", head: true })
          .eq("role", "customer"),

        supabase
          .from("orders")
          .select("id", { count: "exact", head: true }),

        supabase
          .from("orders")
          .select(
            "id, order_number, total_amount, order_status, payment_status, created_at"
          )
          .order("created_at", { ascending: false })
          .limit(6),
      ]);

      const results = [
        productsResult,
        categoriesResult,
        customersResult,
        ordersCountResult,
        recentResult,
      ];

      const failed = results.find((result) => result.error);

      if (failed) throw failed.error;

      let from = 0;
      let hasMore = true;
      let revenue = 0;

      const counts = { ...INITIAL_STATUS };

      // Read all visible orders in pages for accurate totals.
      while (hasMore) {
        const { data, error: pageError } = await supabase
          .from("orders")
          .select("total_amount, payment_status, order_status")
          .order("created_at", { ascending: true })
          .range(from, from + PAGE_SIZE - 1);

        if (pageError) throw pageError;

        const page = data || [];

        page.forEach((order) => {
          const payment = String(
            order.payment_status || ""
          ).toLowerCase();

          const status = String(
            order.order_status || ""
          ).toLowerCase();

          if (payment === "paid") {
            revenue += Number(order.total_amount || 0);
          }

          if (Object.prototype.hasOwnProperty.call(counts, status)) {
            counts[status] += 1;
          } else {
            counts.other += 1;
          }
        });

        hasMore = page.length === PAGE_SIZE;
        from += PAGE_SIZE;
      }

      setStats({
        products: productsResult.count || 0,
        categories: categoriesResult.count || 0,
        customers: customersResult.count || 0,
        orders: ordersCountResult.count || 0,
        revenue,
      });

      setRecentOrders(recentResult.data || []);
      setStatusCounts(counts);
    } catch (err) {
      console.error("PrimeCart dashboard:", err);

      setError(
        err?.message ||
          "Unable to load dashboard. Please check your database permissions."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [supabase]);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const cards = [
    {
      title: "Total Products",
      value: stats.products,
      icon: "▣",
      symbol: "01",
      link: "/admin/products",
      note: "Products listed in your store",
    },
    {
      title: "Categories",
      value: stats.categories,
      icon: "◈",
      symbol: "02",
      link: "/admin/categories",
      note: "Your product collections",
    },
    {
      title: "Total Customers",
      value: stats.customers,
      icon: "♙",
      symbol: "03",
      link: "/admin/customers",
      note: "Registered customer accounts",
    },
    {
      title: "Total Orders",
      value: stats.orders,
      icon: "▤",
      symbol: "04",
      link: "/admin/orders",
      note: "Orders received by your store",
    },
  ];

  const statusItems = [
    { name: "Pending", value: statusCounts.pending, className: "pending" },
    { name: "Confirmed", value: statusCounts.confirmed, className: "confirmed" },
    { name: "Processing", value: statusCounts.processing, className: "processing" },
    { name: "Shipped", value: statusCounts.shipped, className: "shipped" },
    { name: "Delivered", value: statusCounts.delivered, className: "delivered" },
    { name: "Cancelled", value: statusCounts.cancelled, className: "cancelled" },
    { name: "Other", value: statusCounts.other, className: "other" },
  ];

  const getStatusClass = (status) => {
    const value = String(status || "").toLowerCase();

    if (value === "delivered") return "delivered";
    if (value === "cancelled") return "cancelled";
    if (value === "shipped") return "shipped";
    if (value === "processing") return "processing";
    if (value === "confirmed") return "confirmed";

    return "pending";
  };

  const paidRevenue = loading ? "—" : formatMoney(stats.revenue);

  return (
    <main className="dashboard">

      {/* Premium page header */}
      <header className="page-header">
        <div className="header-content">
          <div className="breadcrumb">
            <span>PrimeCart</span>
            <span className="breadcrumb-divider">/</span>
            <strong>Dashboard</strong>
          </div>

          <div className="welcome-label">
            <span className="welcome-line" />
            ADMINISTRATION CENTER
          </div>

          <h1>
            Welcome to your <span>Dashboard.</span>
          </h1>

          <p className="header-description">
            Your store performance, customer activity and orders,
            all in one place.
          </p>

          <div className="header-meta">
            <span className="date-icon">◷</span>
            {currentDate}
          </div>
        </div>

        <div className="header-actions">
          <div className="live-indicator">
            <span className="live-dot" />
            Store Overview
          </div>

          <button
            className="refresh-btn"
            onClick={() => loadDashboard(true)}
            disabled={loading || refreshing}
          >
            <span className={refreshing ? "spin" : ""}>↻</span>
            {refreshing ? "Refreshing" : "Refresh Data"}
          </button>
        </div>

        <div className="header-decoration">
          <span>PC</span>
        </div>
      </header>

      {/* Error message */}
      {error && (
        <div className="error-box">
          <div className="error-icon">!</div>
          <div className="error-content">
            <strong>Dashboard connection issue</strong>
            <p>{error}</p>
          </div>
          <button onClick={() => loadDashboard(true)}>
            Retry
          </button>
        </div>
      )}

      {/* Statistics heading */}
      <div className="section-heading">
        <div>
          <span className="section-kicker">AT A GLANCE</span>
          <h2>Store Performance</h2>
          <p>A quick summary of your store activity.</p>
        </div>
        <span className="section-mark">OVERVIEW / 01</span>
      </div>

      {/* Statistics cards */}
      <section className="stats-grid">
        {cards.map((card) => (
          <Link href={card.link} className="stat-card" key={card.title}>
            <div className="stat-card-top">
              <div className="stat-icon">{card.icon}</div>
              <span className="stat-number">{card.symbol}</span>
            </div>

            <div className="stat-card-info">
              <p>{card.title}</p>
              <h3>
                {loading ? "—" : formatNumber(card.value)}
              </h3>
              <span>{card.note}</span>
            </div>

            <div className="stat-card-footer">
              <span>View details</span>
              <span className="stat-arrow">↗</span>
            </div>
          </Link>
        ))}
      </section>

      {/* Revenue panel */}
      <section className="revenue-section">
        <div className="revenue-main">
          <div className="revenue-top">
            <span className="revenue-kicker">
              FINANCIAL PERFORMANCE
            </span>
            <span className="revenue-badge">
              <span /> PAID REVENUE
            </span>
          </div>

          <div className="revenue-content">
            <div>
              <p>Total Paid Revenue</p>
              <h2>{paidRevenue}</h2>
              <span className="revenue-note">
                Based on orders with payment status marked as paid.
              </span>
            </div>

            <div className="revenue-symbol">₹</div>
          </div>

          <div className="revenue-bottom">
            <span>PRIMECART FINANCIAL OVERVIEW</span>
            <span>01 — REVENUE</span>
          </div>
        </div>

        <div className="revenue-side">
          <div className="revenue-side-icon">◈</div>
          <span className="side-label">ORDER ACTIVITY</span>
          <h3>{loading ? "—" : formatNumber(stats.orders)}</h3>
          <p>Total orders recorded in your store.</p>
          <Link href="/admin/orders">
            Explore orders <span>↗</span>
          </Link>
        </div>
      </section>

      {/* Main analytics */}
      <section className="content-grid">

        {/* Recent orders */}
        <div className="panel orders-panel">
          <div className="panel-heading">
            <div>
              <span className="panel-kicker">CUSTOMER ACTIVITY</span>
              <h3>Recent Orders</h3>
              <p>The latest orders placed in your store.</p>
            </div>

            <Link href="/admin/orders" className="view-all">
              View all <span>↗</span>
            </Link>
          </div>

          {loading ? (
            <div className="empty-state">
              <div className="loader" />
              <span>Loading orders...</span>
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">▤</div>
              <strong>No orders yet</strong>
              <p>New customer orders will appear here.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ORDER</th>
                    <th>DATE</th>
                    <th>AMOUNT</th>
                    <th>STATUS</th>
                  </tr>
                </thead>

                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <div className="order-reference">
                          <span className="order-reference-icon">#</span>
                          <strong>
                            {order.order_number ||
                              String(order.id).slice(0, 8)}
                          </strong>
                        </div>
                      </td>

                      <td className="date-cell">
                        {formatDate(order.created_at)}
                      </td>

                      <td className="amount-cell">
                        {formatMoney(order.total_amount)}
                      </td>

                      <td>
                        <span
                          className={`status-badge ${getStatusClass(
                            order.order_status
                          )}`}
                        >
                          <span />
                          {order.order_status || "Pending"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="orders-footer">
            <span>Showing latest 6 orders</span>
            <Link href="/admin/orders">Manage orders →</Link>
          </div>
        </div>

        {/* Order status analytics */}
        <div className="panel analytics-panel">
          <div className="panel-heading">
            <div>
              <span className="panel-kicker">ORDER ANALYTICS</span>
              <h3>Order Overview</h3>
              <p>Current order distribution.</p>
            </div>
          </div>

          <div className="total-orders-box">
            <div>
              <span>Total Orders</span>
              <h2>
                {loading ? "—" : formatNumber(stats.orders)}
              </h2>
            </div>
            <div className="total-orders-icon">▤</div>
          </div>

          {loading ? (
            <div className="empty-state">
              <div className="loader" />
              <span>Loading analytics...</span>
            </div>
          ) : (
            <div className="status-list">
              {statusItems.map((item) => {
                const percentage = stats.orders
                  ? Math.min((item.value / stats.orders) * 100, 100)
                  : 0;

                return (
                  <div className="status-item" key={item.name}>
                    <div className="status-info">
                      <div className="status-name">
                        <span className={`status-dot ${item.className}`} />
                        {item.name}
                      </div>

                      <div className="status-values">
                        <strong>{formatNumber(item.value)}</strong>
                        <span>{percentage.toFixed(0)}%</span>
                      </div>
                    </div>

                    <div className="progress-track">
                      <div
                        className={`progress-fill ${item.className}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="analytics-footer">
            <span className="analytics-footer-dot" />
            Status counts are based on visible order records.
          </div>
        </div>
      </section>

      {/* Quick actions */}
      <section className="quick-section">
        <div className="quick-heading">
          <div>
            <span className="section-kicker">WORKSPACE SHORTCUTS</span>
            <h2>Quick Actions</h2>
            <p>Access important store management pages.</p>
          </div>
          <span className="section-mark">TOOLS / 02</span>
        </div>

        <div className="quick-grid">
          <Link href="/admin/products" className="quick-card">
            <div className="quick-icon">＋</div>
            <div>
              <strong>Add Product</strong>
              <small>Create and manage products</small>
            </div>
            <span className="quick-arrow">↗</span>
          </Link>

          <Link href="/admin/categories" className="quick-card">
            <div className="quick-icon">◈</div>
            <div>
              <strong>Categories</strong>
              <small>Organize your collections</small>
            </div>
            <span className="quick-arrow">↗</span>
          </Link>

          <Link href="/admin/orders" className="quick-card">
            <div className="quick-icon">▤</div>
            <div>
              <strong>Manage Orders</strong>
              <small>Review customer purchases</small>
            </div>
            <span className="quick-arrow">↗</span>
          </Link>

          <Link href="/admin/coupons" className="quick-card">
            <div className="quick-icon">◇</div>
            <div>
              <strong>Create Coupon</strong>
              <small>Manage discount offers</small>
            </div>
            <span className="quick-arrow">↗</span>
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="dashboard-footer">
        <span>
          <strong>PrimeCart</strong> Administration
        </span>
        <span>Premium Store Management</span>
      </footer>

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .dashboard {
          width: 100%;
          max-width: 1600px;
          margin: 0 auto;
          padding: 0 0 25px;
          color: #292820;
          font-family: inherit;
        }

        /* HEADER */

        .page-header {
          position: relative;
          overflow: hidden;
          min-height: 220px;
          padding: 27px 30px;
          margin-bottom: 32px;
          border: 1px solid #eee5d3;
          border-radius: 15px;
          background:
            radial-gradient(circle at 90% 20%, rgba(207, 174, 104, 0.16), transparent 30%),
            linear-gradient(115deg, #fffefa 0%, #fbf8f0 100%);
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 20px;
        }

        .header-content {
          position: relative;
          z-index: 2;
        }

        .breadcrumb {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-bottom: 25px;
          color: #aaa397;
          font-size: 11px;
        }

        .breadcrumb strong {
          color: #80652d;
          font-weight: 700;
        }

        .breadcrumb-divider {
          color: #d4c6a5;
        }

        .welcome-label {
          display: flex;
          align-items: center;
          gap: 9px;
          color: #a17b32;
          font-size: 9px;
          letter-spacing: 1.8px;
          font-weight: 800;
        }

        .welcome-line {
          width: 22px;
          height: 1px;
          background: #c79a3b;
        }

        .page-header h1 {
          margin: 12px 0 9px;
          font-size: clamp(25px, 3vw, 35px);
          line-height: 1.2;
          letter-spacing: -1.2px;
          font-weight: 750;
          color: #302c24;
        }

        .page-header h1 span {
          color: #b18a3b;
        }

        .header-description {
          max-width: 470px;
          margin: 0;
          color: #858077;
          font-size: 12px;
          line-height: 1.7;
        }

        .header-meta {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 20px;
          color: #777166;
          font-size: 10px;
        }

        .date-icon {
          color: #b58b39;
          font-size: 16px;
        }

        .header-actions {
          position: relative;
          z-index: 2;
          display: flex;
          align-items: flex-end;
          flex-direction: column;
          gap: 15px;
        }

        .live-indicator {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 9px 12px;
          background: #fff;
          border: 1px solid #eee6d6;
          border-radius: 30px;
          color: #706b61;
          font-size: 10px;
          font-weight: 700;
        }

        .live-dot,
        .revenue-badge span {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #5b9a70;
          box-shadow: 0 0 0 3px #eaf4ec;
        }

        .refresh-btn {
          display: flex;
          align-items: center;
          gap: 9px;
          padding: 11px 15px;
          border: 1px solid #d9c69d;
          border-radius: 8px;
          background: #fff;
          color: #80652d;
          font-size: 11px;
          font-weight: 750;
          cursor: pointer;
          transition: 0.2s;
          white-space: nowrap;
        }

        .refresh-btn:hover:not(:disabled) {
          background: #f9f3e6;
          border-color: #b58b39;
        }

        .refresh-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .header-decoration {
          position: absolute;
          right: 17%;
          bottom: -85px;
          width: 240px;
          height: 240px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(190, 151, 76, 0.12);
          border-radius: 50%;
          color: rgba(178, 137, 56, 0.07);
          font-family: Georgia, serif;
          font-size: 80px;
          font-weight: 800;
          pointer-events: none;
        }

        .header-decoration::before,
        .header-decoration::after {
          content: "";
          position: absolute;
          border: 1px solid rgba(190, 151, 76, 0.12);
          border-radius: 50%;
        }

        .header-decoration::before {
          inset: 20px;
        }

        .header-decoration::after {
          inset: 40px;
        }

        /* SECTION HEADINGS */

        .section-heading,
        .quick-heading {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 18px;
        }

        .section-kicker,
        .panel-kicker {
          color: #b18a3b;
          font-size: 9px;
          letter-spacing: 1.5px;
          font-weight: 800;
        }

        .section-heading h2,
        .quick-heading h2 {
          margin: 6px 0 5px;
          color: #302c24;
          font-size: 19px;
          letter-spacing: -0.5px;
          font-weight: 750;
        }

        .section-heading p,
        .quick-heading p {
          margin: 0;
          color: #99948b;
          font-size: 11px;
        }

        .section-mark {
          color: #c1b9aa;
          font-size: 9px;
          font-weight: 750;
          letter-spacing: 1px;
        }

        /* STAT CARDS */

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 15px;
        }

        .stat-card {
          min-width: 0;
          display: block;
          padding: 19px;
          border: 1px solid #eeeae2;
          border-radius: 12px;
          background: #fff;
          color: #292820;
          text-decoration: none;
          transition: 0.25s ease;
        }

        .stat-card:hover {
          transform: translateY(-4px);
          border-color: #d9c18a;
          box-shadow: 0 12px 28px rgba(91, 69, 28, 0.07);
        }

        .stat-card-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .stat-icon {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          border: 1px solid #f0e5cc;
          border-radius: 11px;
          background: #fbf6ea;
          color: #b58b39;
          font-size: 22px;
        }

        .stat-number {
          color: #d2cabb;
          font-family: Georgia, serif;
          font-size: 12px;
        }

        .stat-card-info {
          margin-top: 19px;
        }

        .stat-card-info p {
          margin: 0 0 7px;
          color: #88847c;
          font-size: 11px;
          font-weight: 600;
        }

        .stat-card-info h3 {
          margin: 0;
          color: #302c24;
          font-size: 29px;
          line-height: 1.2;
          letter-spacing: -1px;
          font-weight: 800;
        }

        .stat-card-info > span {
          display: block;
          margin-top: 7px;
          color: #aaa59b;
          font-size: 9px;
          line-height: 1.5;
        }

        .stat-card-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 16px;
          padding-top: 12px;
          border-top: 1px solid #f2eee6;
          color: #a28a59;
          font-size: 9px;
          font-weight: 700;
        }

        .stat-arrow {
          font-size: 15px;
          transition: transform 0.2s;
        }

        .stat-card:hover .stat-arrow {
          transform: translate(3px, -2px);
        }

        /* REVENUE */

        .revenue-section {
          display: grid;
          grid-template-columns: minmax(0, 1.8fr) minmax(200px, 0.75fr);
          gap: 15px;
          margin-top: 20px;
        }

        .revenue-main {
          overflow: hidden;
          position: relative;
          min-height: 195px;
          padding: 22px 25px;
          border-radius: 13px;
          background: linear-gradient(115deg, #302b21 0%, #4c402a 100%);
          color: #fff;
        }

        .revenue-main::after {
          content: "";
          position: absolute;
          width: 240px;
          height: 240px;
          right: -80px;
          top: -100px;
          border: 1px solid rgba(230, 204, 148, 0.15);
          border-radius: 50%;
          box-shadow: 0 0 0 22px rgba(230, 204, 148, 0.025),
            0 0 0 44px rgba(230, 204, 148, 0.02);
        }

        .revenue-top,
        .revenue-content,
        .revenue-bottom {
          position: relative;
          z-index: 1;
        }

        .revenue-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
        }

        .revenue-kicker {
          color: #e1c789;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .revenue-badge {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 7px 10px;
          border: 1px solid rgba(255,255,255,0.16);
          border-radius: 30px;
          color: #e4dbc8;
          font-size: 8px;
          letter-spacing: 0.8px;
        }

        .revenue-badge span {
          background: #80bd8e;
          box-shadow: none;
        }

        .revenue-content {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin: 22px 0;
        }

        .revenue-content p {
          margin: 0 0 7px;
          color: #d0c5af;
          font-size: 11px;
        }

        .revenue-content h2 {
          margin: 0;
          color: #fff;
          font-size: clamp(26px, 3vw, 35px);
          letter-spacing: -1px;
          font-weight: 800;
        }

        .revenue-note {
          display: block;
          margin-top: 8px;
          color: #c2b7a2;
          font-size: 9px;
        }

        .revenue-symbol {
          width: 53px;
          height: 53px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(226, 200, 143, 0.35);
          border-radius: 50%;
          color: #e5c987;
          font-size: 27px;
          font-family: Georgia, serif;
        }

        .revenue-bottom {
          display: flex;
          justify-content: space-between;
          padding-top: 12px;
          border-top: 1px solid rgba(255,255,255,0.12);
          color: #b6aa93;
          font-size: 8px;
          letter-spacing: 1px;
        }

        .revenue-side {
          padding: 20px;
          border: 1px solid #eee5d3;
          border-radius: 13px;
          background: #fffdf8;
        }

        .revenue-side-icon {
          width: 38px;
          height: 38px;
          display: grid;
          place-items: center;
          border-radius: 10px;
          background: #f8f0dd;
          color: #b58b39;
          font-size: 19px;
        }

        .side-label {
          display: block;
          margin-top: 15px;
          color: #a28a59;
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 1.2px;
        }

        .revenue-side h3 {
          margin: 7px 0;
          color: #302c24;
          font-size: 27px;
          letter-spacing: -0.7px;
        }

        .revenue-side p {
          margin: 0;
          color: #99948b;
          font-size: 10px;
          line-height: 1.6;
        }

        .revenue-side a {
          display: inline-flex;
          gap: 8px;
          margin-top: 15px;
          color: #a17b32;
          font-size: 10px;
          font-weight: 750;
          text-decoration: none;
        }

        /* PANELS */

        .content-grid {
          display: grid;
          grid-template-columns: minmax(0, 1.5fr) minmax(260px, 0.8fr);
          gap: 15px;
          margin-top: 23px;
        }

        .panel {
          min-width: 0;
          padding: 21px;
          border: 1px solid #eeeae2;
          border-radius: 12px;
          background: #fff;
        }

        .panel-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
        }

        .panel-heading h3 {
          margin: 7px 0 5px;
          color: #302c24;
          font-size: 16px;
          font-weight: 750;
        }

        .panel-heading p {
          margin: 0;
          color: #99948b;
          font-size: 10px;
          line-height: 1.5;
        }

        .view-all {
          padding: 8px 11px;
          border: 1px solid #eee5d3;
          border-radius: 6px;
          color: #9e7933;
          text-decoration: none;
          font-size: 10px;
          font-weight: 750;
          white-space: nowrap;
          transition: 0.2s;
        }

        .view-all:hover {
          background: #faf5e9;
        }

        .table-wrap {
          width: 100%;
          overflow-x: auto;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          white-space: nowrap;
        }

        th {
          padding: 12px 9px;
          border-bottom: 1px solid #eeeae2;
          color: #aaa49a;
          font-size: 8px;
          letter-spacing: 0.9px;
          font-weight: 800;
        }

        td {
          padding: 14px 9px;
          border-bottom: 1px solid #f2efe9;
          color: #77736c;
          font-size: 10px;
        }

        tbody tr:last-child td {
          border-bottom: none;
        }

        tbody tr:hover {
          background: #fffdf8;
        }

        .order-reference {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .order-reference-icon {
          width: 23px;
          height: 23px;
          display: grid;
          place-items: center;
          border-radius: 6px;
          background: #faf3e3;
          color: #a98439;
          font-size: 11px;
        }

        .order-reference strong {
          color: #403b31;
          font-size: 10px;
        }

        .date-cell {
          color: #928d83;
        }

        .amount-cell {
          color: #403b31;
          font-weight: 750;
        }

        .status-badge {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 8px;
          border-radius: 20px;
          font-size: 8px;
          font-weight: 750;
          text-transform: capitalize;
        }

        .status-badge > span {
          width: 5px;
          height: 5px;
          border-radius: 50%;
          background: currentColor;
        }

        .status-badge.pending {
          background: #fff5df;
          color: #a77b20;
        }

        .status-badge.confirmed {
          background: #edf4ff;
          color: #507cb1;
        }

        .status-badge.processing {
          background: #f2edff;
          color: #8063b1;
        }

        .status-badge.shipped {
          background: #eaf5fb;
          color: #4387a6;
        }

        .status-badge.delivered {
          background: #eaf7ed;
          color: #398451;
        }

        .status-badge.cancelled {
          background: #fff0ef;
          color: #c05a50;
        }

        .orders-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin-top: 13px;
          padding-top: 13px;
          border-top: 1px solid #f0ece5;
          color: #aaa49a;
          font-size: 9px;
        }

        .orders-footer a {
          color: #a17b32;
          text-decoration: none;
          font-weight: 750;
        }

        /* ANALYTICS */

        .total-orders-box {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 14px;
          margin-bottom: 20px;
          border: 1px solid #f0e9db;
          border-radius: 9px;
          background: #fffdf8;
        }

        .total-orders-box span {
          color: #928b7f;
          font-size: 10px;
        }

        .total-orders-box h2 {
          margin: 6px 0 0;
          color: #302c24;
          font-size: 25px;
        }

        .total-orders-icon {
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          border-radius: 9px;
          background: #f7eed9;
          color: #b58b39;
          font-size: 19px;
        }

        .status-list {
          display: grid;
          gap: 16px;
        }

        .status-info {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
          color: #77736c;
          font-size: 10px;
        }

        .status-name {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .status-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #c39736;
        }

        .status-dot.confirmed { background: #6d91bd; }
        .status-dot.processing { background: #9278bd; }
        .status-dot.shipped { background: #5a9db8; }
        .status-dot.delivered { background: #61a879; }
        .status-dot.cancelled { background: #d47770; }
        .status-dot.other { background: #99958c; }

        .status-values {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .status-values strong {
          color: #403b31;
          font-size: 10px;
        }

        .status-values span {
          color: #aaa49a;
          font-size: 9px;
          min-width: 27px;
          text-align: right;
        }

        .progress-track {
          width: 100%;
          height: 5px;
          overflow: hidden;
          border-radius: 10px;
          background: #f1eee8;
        }

        .progress-fill {
          height: 100%;
          border-radius: 10px;
          background: #c39736;
          transition: width 0.4s ease;
        }

        .progress-fill.confirmed { background: #6d91bd; }
        .progress-fill.processing { background: #9278bd; }
        .progress-fill.shipped { background: #5a9db8; }
        .progress-fill.delivered { background: #61a879; }
        .progress-fill.cancelled { background: #d47770; }
        .progress-fill.other { background: #99958c; }

        .analytics-footer {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 20px;
          padding-top: 13px;
          border-top: 1px solid #f0ece5;
          color: #aaa49a;
          font-size: 8px;
        }

        .analytics-footer-dot {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #c39736;
        }

        /* QUICK ACTIONS */

        .quick-section {
          margin-top: 23px;
          padding: 21px;
          border: 1px solid #eeeae2;
          border-radius: 12px;
          background: #fff;
        }

        .quick-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 12px;
        }

        .quick-card {
          min-width: 0;
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 14px;
          border: 1px solid #eeeae2;
          border-radius: 9px;
          color: #34312b;
          text-decoration: none;
          transition: 0.2s;
        }

        .quick-card:hover {
          transform: translateY(-3px);
          border-color: #d9c18a;
          background: #fffdf8;
        }

        .quick-icon {
          width: 38px;
          height: 38px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 9px;
          background: #faf3e3;
          color: #b58b39;
          font-size: 20px;
        }

        .quick-card > div:nth-child(2) {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .quick-card strong {
          color: #403b31;
          font-size: 10px;
        }

        .quick-card small {
          color: #a39d92;
          font-size: 8px;
          line-height: 1.4;
        }

        .quick-arrow {
          margin-left: auto;
          color: #b58b39;
          font-size: 15px;
        }

        /* FOOTER */

        .dashboard-footer {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          margin-top: 24px;
          padding: 15px 2px;
          border-top: 1px solid #eeeae2;
          color: #aaa49a;
          font-size: 9px;
        }

        .dashboard-footer strong {
          color: #9f7a34;
          font-weight: 800;
        }

        /* LOADING AND ERRORS */

        .empty-state {
          min-height: 145px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 9px;
          color: #999;
          font-size: 11px;
          text-align: center;
        }

        .empty-state strong {
          color: #514b40;
          font-size: 12px;
        }

        .empty-state p {
          margin: 0;
          color: #aaa49a;
        }

        .empty-icon {
          color: #c7a45b;
          font-size: 28px;
        }

        .loader {
          width: 23px;
          height: 23px;
          border: 2px solid #eee5d2;
          border-top-color: #b58b39;
          border-radius: 50%;
          animation: spin 0.8s linear infinite;
        }

        .spin {
          display: inline-block;
          animation: spin 0.8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        .error-box {
          display: flex;
          align-items: center;
          gap: 13px;
          margin-bottom: 20px;
          padding: 14px;
          border: 1px solid #f0cfca;
          border-radius: 9px;
          background: #fff5f3;
        }

        .error-icon {
          width: 30px;
          height: 30px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: #fce5e2;
          color: #b94c43;
          font-weight: 800;
        }

        .error-content {
          flex: 1;
          min-width: 0;
        }

        .error-content strong {
          color: #a43e35;
          font-size: 11px;
        }

        .error-content p {
          margin: 5px 0 0;
          color: #a45e57;
          font-size: 10px;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .error-box button {
          padding: 8px 12px;
          border: 1px solid #e7c2bd;
          border-radius: 6px;
          background: #fff;
          color: #a43e35;
          font-size: 10px;
          font-weight: 750;
          cursor: pointer;
        }

        /* TABLET */

        @media (max-width: 1100px) {
          .stats-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }

          .content-grid {
            grid-template-columns: 1fr;
          }

          .quick-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        /* MOBILE */

        @media (max-width: 600px) {
          .page-header {
            min-height: auto;
            flex-direction: column;
            padding: 20px;
          }

          .breadcrumb {
            margin-bottom: 19px;
          }

          .page-header h1 {
            font-size: 26px;
          }

          .header-actions {
            width: 100%;
            flex-direction: row;
            align-items: center;
            justify-content: space-between;
          }

          .header-decoration {
            right: -70px;
            bottom: -100px;
          }

          .section-heading,
          .quick-heading {
            align-items: flex-start;
          }

          .section-mark {
            display: none;
          }

          .stats-grid {
            gap: 10px;
          }

          .stat-card {
            padding: 13px;
          }

          .stat-icon {
            width: 36px;
            height: 36px;
            font-size: 18px;
          }

          .stat-card-info {
            margin-top: 14px;
          }

          .stat-card-info h3 {
            font-size: 24px;
          }

          .stat-card-info > span {
            min-height: 26px;
          }

          .revenue-section {
            grid-template-columns: 1fr;
          }

          .revenue-main {
            padding: 19px;
          }

          .revenue-side {
            padding: 18px;
          }

          .panel {
            padding: 15px;
          }

          .quick-section {
            padding: 16px;
          }

          .quick-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 9px;
          }

          .quick-card {
            align-items: flex-start;
            flex-wrap: wrap;
            padding: 12px;
          }

          .quick-icon {
            width: 33px;
            height: 33px;
            font-size: 17px;
          }

          .quick-card > div:nth-child(2) {
            flex: 1;
          }

          .quick-arrow {
            display: none;
          }

          .dashboard-footer {
            flex-direction: column;
          }
        }

        @media (max-width: 380px) {
          .stats-grid {
            grid-template-columns: 1fr 1fr;
          }

          .stat-card-info h3 {
            font-size: 21px;
          }

          .stat-card {
            padding: 11px;
          }

          .revenue-badge {
            font-size: 7px;
          }

          .orders-footer {
            align-items: flex-start;
            flex-direction: column;
          }

          .header-actions {
            align-items: flex-start;
            flex-direction: column;
          }
        }
      `}</style>
    </main>
  );
}
