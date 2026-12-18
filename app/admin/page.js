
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

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const number = (value) =>
  Number(value || 0).toLocaleString("en-IN");

const dateFormat = (value) => {
  if (!value) return "—";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const getStatus = (status) => {
  const value = String(status || "").toLowerCase();

  if (value === "delivered") return "delivered";
  if (value === "cancelled") return "cancelled";
  if (value === "shipped") return "shipped";
  if (value === "processing") return "processing";
  if (value === "confirmed") return "confirmed";

  return "pending";
};

const getPaymentStatus = (status) => {
  const value = String(status || "").toLowerCase();

  if (value === "paid") return "paid";
  if (value === "refunded") return "refunded";
  if (value === "failed") return "failed";
  if (value === "pending") return "unpaid";

  return "unpaid";
};

function createMonthlyData(orders) {
  const now = new Date();
  const months = [];

  for (let i = 5; i >= 0; i--) {
    const date = new Date(
      now.getFullYear(),
      now.getMonth() - i,
      1
    );

    months.push({
      key: `${date.getFullYear()}-${date.getMonth()}`,
      label: date.toLocaleDateString("en-IN", {
        month: "short",
      }),
      revenue: 0,
      orders: 0,
    });
  }

  const lookup = new Map(
    months.map((month) => [month.key, month])
  );

  orders.forEach((order) => {
    if (String(order.payment_status || "").toLowerCase() !== "paid") {
      return;
    }

    const date = new Date(order.created_at);

    if (Number.isNaN(date.getTime())) return;

    const key = `${date.getFullYear()}-${date.getMonth()}`;
    const month = lookup.get(key);

    if (month) {
      month.revenue += Number(order.total_amount || 0);
      month.orders += 1;
    }
  });

  return months;
}

function Icon({ children, className = "" }) {
  return (
    <span className={`icon ${className}`} aria-hidden="true">
      {children}
    </span>
  );
}

function Skeleton({ height = 90 }) {
  return <div className="skeleton" style={{ height }} />;
}

export default function AdminDashboard() {
  const supabase = useMemo(() => createClient(), []);

  const [stats, setStats] = useState(INITIAL_STATS);
  const [recentOrders, setRecentOrders] = useState([]);
  const [statusCounts, setStatusCounts] = useState(INITIAL_STATUS);
  const [monthlyData, setMonthlyData] = useState([]);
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

  const loadDashboard = useCallback(
    async (isRefresh = false) => {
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
            .limit(8),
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
        const allOrders = [];

        // Fetch orders in pages to calculate accurate totals.
        while (hasMore) {
          const { data, error: pageError } = await supabase
            .from("orders")
            .select("total_amount, payment_status, order_status, created_at")
            .order("created_at", { ascending: true })
            .range(from, from + PAGE_SIZE - 1);

          if (pageError) throw pageError;

          const page = data || [];

          page.forEach((order) => {
            allOrders.push(order);

            const payment = String(
              order.payment_status || ""
            ).toLowerCase();

            const status = String(
              order.order_status || ""
            ).toLowerCase();

            if (payment === "paid") {
              revenue += Number(order.total_amount || 0);
            }

            if (
              Object.prototype.hasOwnProperty.call(counts, status)
            ) {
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
        setMonthlyData(createMonthlyData(allOrders));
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
    },
    [supabase]
  );

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  const cards = [
    {
      title: "Total Products",
      value: stats.products,
      icon: "▣",
      note: "Products in your store",
      link: "/admin/products",
      color: "gold",
    },
    {
      title: "Categories",
      value: stats.categories,
      icon: "◈",
      note: "Active product collections",
      link: "/admin/categories",
      color: "purple",
    },
    {
      title: "Total Customers",
      value: stats.customers,
      icon: "♙",
      note: "Registered customer accounts",
      link: "/admin/customers",
      color: "blue",
    },
    {
      title: "Total Orders",
      value: stats.orders,
      icon: "▤",
      note: "Orders received",
      link: "/admin/orders",
      color: "green",
    },
  ];

  const statusItems = [
    { name: "Pending", value: statusCounts.pending, type: "pending" },
    { name: "Confirmed", value: statusCounts.confirmed, type: "confirmed" },
    { name: "Processing", value: statusCounts.processing, type: "processing" },
    { name: "Shipped", value: statusCounts.shipped, type: "shipped" },
    { name: "Delivered", value: statusCounts.delivered, type: "delivered" },
    { name: "Cancelled", value: statusCounts.cancelled, type: "cancelled" },
    { name: "Other", value: statusCounts.other, type: "other" },
  ];

  const maxRevenue = Math.max(
    1,
    ...monthlyData.map((item) => item.revenue)
  );

  const totalMonthlyRevenue = monthlyData.reduce(
    (total, item) => total + item.revenue,
    0
  );

  const paidOrders = monthlyData.reduce(
    (total, item) => total + item.orders,
    0
  );

  return (
    <main className="dashboard">

      {/* PAGE HEADER */}
      <header className="hero">
        <div className="hero-left">
          <div className="breadcrumb">
            <Link href="/admin">PrimeCart</Link>
            <span>/</span>
            <strong>Dashboard</strong>
          </div>

          <div className="eyebrow">
            <span className="eyebrow-line" />
            ADMINISTRATION CENTER
          </div>

          <h1>
            Welcome back,
            <span> Admin.</span>
          </h1>

          <p className="hero-description">
            Monitor your store, manage operations and track
            business performance from one central workspace.
          </p>

          <div className="hero-date">
            <Icon>◷</Icon>
            {currentDate || "Your store overview"}
          </div>
        </div>

        <div className="hero-right">
          <div className="connection-status">
            <span className="live-dot" />
            Dashboard overview
          </div>

          <button
            className="refresh-button"
            onClick={() => loadDashboard(true)}
            disabled={loading || refreshing}
          >
            <span className={refreshing ? "spin" : ""}>↻</span>
            {refreshing ? "Refreshing..." : "Refresh data"}
          </button>
        </div>

        <div className="hero-watermark">PC</div>
      </header>

      {/* ERROR */}
      {error && (
        <div className="error-banner">
          <div className="error-symbol">!</div>
          <div className="error-text">
            <strong>Unable to load dashboard data</strong>
            <p>{error}</p>
          </div>
          <button onClick={() => loadDashboard(true)}>
            Try again
          </button>
        </div>
      )}

      {/* KPI SECTION */}
      <section className="section">
        <div className="section-header">
          <div>
            <span className="section-label">BUSINESS OVERVIEW</span>
            <h2>Store Performance</h2>
            <p>Your store statistics at a glance.</p>
          </div>
          <span className="section-index">01 / OVERVIEW</span>
        </div>

        <div className="stats-grid">
          {cards.map((card, index) => (
            <Link
              href={card.link}
              className="stat-card"
              key={card.title}
            >
              <div className="stat-top">
                <div className={`stat-icon ${card.color}`}>
                  {card.icon}
                </div>
                <span className="stat-index">
                  0{index + 1}
                </span>
              </div>

              <div className="stat-body">
                <span className="stat-title">{card.title}</span>
                {loading ? (
                  <Skeleton height={36} />
                ) : (
                  <h3>{number(card.value)}</h3>
                )}
                <span className="stat-note">{card.note}</span>
              </div>

              <div className="stat-footer">
                <span>Explore details</span>
                <span className="arrow">↗</span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* REVENUE AND ORDER SUMMARY */}
      <section className="financial-grid">
        <div className="revenue-card">
          <div className="revenue-heading">
            <div>
              <span className="revenue-label">
                FINANCIAL PERFORMANCE
              </span>
              <h2>Paid Revenue</h2>
            </div>
            <span className="paid-tag">
              <span /> VERIFIED PAYMENTS
            </span>
          </div>

          <div className="revenue-value">
            {loading ? "—" : money(stats.revenue)}
          </div>

          <p className="revenue-description">
            Total amount from orders marked as paid in your database.
          </p>

          <div className="revenue-divider" />

          <div className="revenue-bottom">
            <span>PRIMECART FINANCIAL OVERVIEW</span>
            <span>INR / ₹</span>
          </div>

          <div className="revenue-watermark">₹</div>
        </div>

        <div className="order-summary-card">
          <div className="summary-icon">▤</div>
          <span className="summary-label">ORDER ACTIVITY</span>

          <h3>{loading ? "—" : number(stats.orders)}</h3>

          <p>
            Total orders recorded in your store database.
          </p>

          <Link href="/admin/orders">
            Manage orders <span>↗</span>
          </Link>
        </div>
      </section>

      {/* SALES ANALYTICS */}
      <section className="section analytics-section">
        <div className="section-header">
          <div>
            <span className="section-label">REVENUE INSIGHTS</span>
            <h2>Sales Analytics</h2>
            <p>Paid revenue performance over the last six months.</p>
          </div>
          <span className="section-index">02 / ANALYTICS</span>
        </div>

        <div className="analytics-card">
          <div className="chart-header">
            <div>
              <span className="chart-caption">TOTAL REVENUE · LAST 6 MONTHS</span>
              <h3>
                {loading ? "—" : money(totalMonthlyRevenue)}
              </h3>
              <p>Revenue from paid orders in this period.</p>
            </div>

            <div className="chart-period">
              <span className="chart-period-dot" />
              Last 6 months
            </div>
          </div>

          {loading ? (
            <div className="chart-loading">
              <div className="loader" />
              Loading sales analytics...
            </div>
          ) : monthlyData.length === 0 ? (
            <div className="chart-empty">
              <span>▥</span>
              <strong>No sales analytics available</strong>
              <p>Paid orders will appear here once recorded.</p>
            </div>
          ) : (
            <div className="chart-area">
              <div className="chart-y-labels">
                <span>{money(maxRevenue)}</span>
                <span>{money(maxRevenue * 0.66)}</span>
                <span>{money(maxRevenue * 0.33)}</span>
                <span>₹0</span>
              </div>

              <div className="chart-bars">
                {monthlyData.map((item) => {
                  const height = item.revenue
                    ? Math.max((item.revenue / maxRevenue) * 100, 3)
                    : 0;

                  return (
                    <div className="chart-column" key={item.key}>
                      <div className="chart-bar-area">
                        {item.revenue > 0 && (
                          <span className="bar-tooltip">
                            {money(item.revenue)}
                          </span>
                        )}
                        <div
                          className={`chart-bar ${
                            item.revenue > 0 ? "has-value" : ""
                          }`}
                          style={{ height: `${height}%` }}
                        />
                      </div>
                      <span className="chart-month">
                        {item.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="chart-footer">
            <div>
              <span className="footer-dot" />
              <span>Paid revenue</span>
            </div>
            <span>{loading ? "—" : `${number(paidOrders)} paid orders`}</span>
          </div>
        </div>
      </section>

      {/* RECENT ORDERS + STATUS */}
      <section className="content-grid">

        <div className="panel orders-panel">
          <div className="panel-header">
            <div>
              <span className="section-label">CUSTOMER ACTIVITY</span>
              <h2>Recent Orders</h2>
              <p>Latest purchases from your customers.</p>
            </div>

            <Link href="/admin/orders" className="outline-link">
              View all ↗
            </Link>
          </div>

          {loading ? (
            <div className="table-loading">
              <div className="loader" />
              Loading orders...
            </div>
          ) : recentOrders.length === 0 ? (
            <div className="empty-state">
              <div className="empty-icon">▤</div>
              <strong>No orders yet</strong>
              <p>New customer orders will appear here.</p>
            </div>
          ) : (
            <div className="table-scroll">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>ORDER ID</th>
                    <th>DATE</th>
                    <th>AMOUNT</th>
                    <th>ORDER STATUS</th>
                    <th>PAYMENT</th>
                  </tr>
                </thead>

                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td>
                        <strong className="order-id">
                          #{order.order_number ||
                            String(order.id).slice(0, 8)}
                        </strong>
                      </td>

                      <td>{dateFormat(order.created_at)}</td>

                      <td className="order-amount">
                        {money(order.total_amount)}
                      </td>

                      <td>
                        <span
                          className={`status-pill ${getStatus(
                            order.order_status
                          )}`}
                        >
                          {order.order_status || "Pending"}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`payment-pill ${getPaymentStatus(
                            order.payment_status
                          )}`}
                        >
                          {order.payment_status || "Pending"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          <div className="panel-footer">
            <span>Showing latest 8 orders</span>
            <Link href="/admin/orders">Manage orders →</Link>
          </div>
        </div>

        {/* ORDER DISTRIBUTION */}
        <div className="panel status-panel">
          <div className="panel-header">
            <div>
              <span className="section-label">ORDER ANALYTICS</span>
              <h2>Order Overview</h2>
              <p>Distribution by order status.</p>
            </div>
          </div>

          <div className="status-total">
            <div>
              <span>Total Orders</span>
              <h3>{loading ? "—" : number(stats.orders)}</h3>
            </div>
            <div className="status-total-icon">▤</div>
          </div>

          {loading ? (
            <div className="table-loading">
              <div className="loader" />
              Loading analytics...
            </div>
          ) : (
            <div className="status-list">
              {statusItems.map((item) => {
                const percentage = stats.orders
                  ? Math.min(
                      (item.value / stats.orders) * 100,
                      100
                    )
                  : 0;

                return (
                  <div className="status-row" key={item.name}>
                    <div className="status-row-top">
                      <div>
                        <span className={`status-dot ${item.type}`} />
                        {item.name}
                      </div>
                      <strong>
                        {number(item.value)}
                        <small>{percentage.toFixed(0)}%</small>
                      </strong>
                    </div>

                    <div className="progress-track">
                      <div
                        className={`progress-fill ${item.type}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          <div className="status-footer">
            <span className="footer-dot" />
            Based on your order records.
          </div>
        </div>
      </section>

      {/* QUICK ACTIONS */}
      <section className="section quick-section">
        <div className="section-header">
          <div>
            <span className="section-label">WORKSPACE SHORTCUTS</span>
            <h2>Quick Actions</h2>
            <p>Access your important management tools.</p>
          </div>
          <span className="section-index">03 / WORKSPACE</span>
        </div>

        <div className="quick-grid">
          {[
            {
              title: "Add Product",
              description: "Create a new product",
              icon: "＋",
              href: "/admin/products",
            },
            {
              title: "Categories",
              description: "Organize collections",
              icon: "◈",
              href: "/admin/categories",
            },
            {
              title: "Manage Orders",
              description: "Review purchases",
              icon: "▤",
              href: "/admin/orders",
            },
            {
              title: "Coupons",
              description: "Manage discount offers",
              icon: "◇",
              href: "/admin/coupons",
            },
            {
              title: "Customers",
              description: "View customer accounts",
              icon: "♙",
              href: "/admin/customers",
            },
            {
              title: "Payments",
              description: "Review transactions",
              icon: "₹",
              href: "/admin/payments",
            },
            {
              title: "Reports",
              description: "View store reports",
              icon: "▥",
              href: "/admin/reports",
            },
            {
              title: "Settings",
              description: "Configure your store",
              icon: "⚙",
              href: "/admin/settings",
            },
          ].map((item) => (
            <Link
              href={item.href}
              className="quick-card"
              key={item.title}
            >
              <div className="quick-icon">{item.icon}</div>
              <div className="quick-info">
                <strong>{item.title}</strong>
                <span>{item.description}</span>
              </div>
              <span className="quick-arrow">↗</span>
            </Link>
          ))}
        </div>
      </section>

      {/* FOOTER */}
      <footer className="dashboard-footer">
        <div>
          <strong>PrimeCart</strong>
          <span> · Administration Center</span>
        </div>
        <span>Premium Store Management</span>
      </footer>

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .dashboard {
          width: 100%;
          max-width: 1600px;
          margin: auto;
          padding: 0 0 30px;
          color: #302d26;
          font-family: inherit;
        }

        .hero {
          position: relative;
          overflow: hidden;
          min-height: 225px;
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 25px;
          padding: 27px 30px;
          margin-bottom: 32px;
          border: 1px solid #eee5d3;
          border-radius: 15px;
          background:
            radial-gradient(circle at 85% 15%, rgba(199,154,59,.13), transparent 32%),
            linear-gradient(115deg, #fffefa, #faf7ee);
        }

        .hero-left,
        .hero-right {
          position: relative;
          z-index: 2;
        }

        .breadcrumb {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-bottom: 26px;
          color: #aaa397;
          font-size: 11px;
        }

        .breadcrumb a {
          color: #918878;
          text-decoration: none;
        }

        .breadcrumb strong {
          color: #94712e;
        }

        .eyebrow,
        .section-label {
          display: flex;
          align-items: center;
          gap: 9px;
          color: #a17b32;
          font-size: 9px;
          letter-spacing: 1.5px;
          font-weight: 800;
        }

        .eyebrow-line {
          width: 22px;
          height: 1px;
          background: #c79a3b;
        }

        .hero h1 {
          margin: 13px 0 9px;
          color: #302c24;
          font-size: clamp(27px, 3vw, 37px);
          letter-spacing: -1.3px;
          line-height: 1.2;
          font-weight: 800;
        }

        .hero h1 span {
          color: #b18a3b;
        }

        .hero-description {
          max-width: 470px;
          margin: 0;
          color: #898378;
          font-size: 12px;
          line-height: 1.8;
        }

        .hero-date {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 19px;
          color: #827b70;
          font-size: 10px;
        }

        .icon {
          color: #b18a3b;
          font-size: 16px;
        }

        .hero-right {
          display: flex;
          align-items: flex-end;
          flex-direction: column;
          gap: 15px;
        }

        .connection-status {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 9px 13px;
          border: 1px solid #eee5d3;
          border-radius: 30px;
          background: #fff;
          color: #746d60;
          font-size: 10px;
          font-weight: 700;
          white-space: nowrap;
        }

        .live-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #5c9c70;
          box-shadow: 0 0 0 3px #eaf4ec;
        }

        .refresh-button {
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
          transition: .2s;
        }

        .refresh-button:hover:not(:disabled) {
          background: #f9f3e6;
          border-color: #b58b39;
        }

        .refresh-button:disabled {
          opacity: .6;
          cursor: not-allowed;
        }

        .hero-watermark {
          position: absolute;
          right: 16%;
          bottom: -94px;
          color: rgba(178,137,56,.06);
          font-family: Georgia, serif;
          font-size: 190px;
          font-weight: 800;
          pointer-events: none;
        }

        .section {
          margin-top: 28px;
        }

        .section-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-end;
          gap: 15px;
          margin-bottom: 17px;
        }

        .section-header h2 {
          margin: 7px 0 5px;
          color: #302c24;
          font-size: 19px;
          letter-spacing: -.5px;
          font-weight: 800;
        }

        .section-header p {
          margin: 0;
          color: #99948b;
          font-size: 11px;
        }

        .section-index {
          color: #c1b9aa;
          font-size: 9px;
          letter-spacing: 1px;
          font-weight: 750;
        }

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
          color: inherit;
          text-decoration: none;
          transition: .25s;
        }

        .stat-card:hover {
          transform: translateY(-4px);
          border-color: #d9c18a;
          box-shadow: 0 12px 28px rgba(91,69,28,.07);
        }

        .stat-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .stat-icon {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          border-radius: 11px;
          font-size: 21px;
        }

        .stat-icon.gold {
          background: #fbf4e4;
          color: #b58b39;
        }

        .stat-icon.purple {
          background: #f3efff;
          color: #846ab4;
        }

        .stat-icon.blue {
          background: #edf4fc;
          color: #5685b5;
        }

        .stat-icon.green {
          background: #edf6ee;
          color: #5d956b;
        }

        .stat-index {
          color: #d2cabb;
          font-family: Georgia, serif;
          font-size: 12px;
        }

        .stat-body {
          margin-top: 18px;
        }

        .stat-title {
          display: block;
          color: #88847c;
          font-size: 11px;
          font-weight: 650;
        }

        .stat-body h3 {
          margin: 7px 0;
          color: #302c24;
          font-size: 29px;
          line-height: 1.3;
          letter-spacing: -1px;
        }

        .stat-note {
          display: block;
          min-height: 14px;
          color: #aaa49b;
          font-size: 9px;
        }

        .stat-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-top: 16px;
          padding-top: 12px;
          border-top: 1px solid #f1eee8;
          color: #a28a59;
          font-size: 9px;
          font-weight: 750;
        }

        .arrow {
          font-size: 15px;
          transition: .2s;
        }

        .stat-card:hover .arrow {
          transform: translate(3px,-2px);
        }

        .financial-grid {
          display: grid;
          grid-template-columns: minmax(0,1.8fr) minmax(200px,.75fr);
          gap: 15px;
          margin-top: 20px;
        }

        .revenue-card {
          position: relative;
          overflow: hidden;
          min-height: 200px;
          padding: 23px 25px;
          border-radius: 13px;
          background: linear-gradient(115deg,#302b21,#4c402a);
          color: #fff;
        }

        .revenue-heading {
          position: relative;
          z-index: 1;
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
        }

        .revenue-label {
          color: #e1c789;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1.4px;
        }

        .revenue-heading h2 {
          margin: 7px 0 0;
          color: #fff;
          font-size: 16px;
        }

        .paid-tag {
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 7px 10px;
          border: 1px solid rgba(255,255,255,.16);
          border-radius: 30px;
          color: #e4dbc8;
          font-size: 8px;
          letter-spacing: .7px;
          white-space: nowrap;
        }

        .paid-tag span {
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #80bd8e;
        }

        .revenue-value {
          position: relative;
          z-index: 1;
          margin-top: 25px;
          color: #fff;
          font-size: clamp(27px,3vw,36px);
          letter-spacing: -1px;
          font-weight: 800;
        }

        .revenue-description {
          position: relative;
          z-index: 1;
          margin: 8px 0 18px;
          color: #c2b7a2;
          font-size: 9px;
        }

        .revenue-divider {
          position: relative;
          z-index: 1;
          height: 1px;
          background: rgba(255,255,255,.13);
        }

        .revenue-bottom {
          position: relative;
          z-index: 1;
          display: flex;
          justify-content: space-between;
          margin-top: 12px;
          color: #b6aa93;
          font-size: 8px;
          letter-spacing: .8px;
        }

        .revenue-watermark {
          position: absolute;
          right: 30px;
          top: 30px;
          color: rgba(226,200,143,.08);
          font-family: Georgia, serif;
          font-size: 140px;
          line-height: 1;
        }

        .order-summary-card {
          padding: 20px;
          border: 1px solid #eee5d3;
          border-radius: 13px;
          background: #fffdf8;
        }

        .summary-icon {
          width: 39px;
          height: 39px;
          display: grid;
          place-items: center;
          border-radius: 10px;
          background: #f8f0dd;
          color: #b58b39;
          font-size: 19px;
        }

        .summary-label {
          display: block;
          margin-top: 15px;
          color: #a28a59;
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 1.2px;
        }

        .order-summary-card h3 {
          margin: 7px 0;
          color: #302c24;
          font-size: 27px;
        }

        .order-summary-card p {
          margin: 0;
          color: #99948b;
          font-size: 10px;
          line-height: 1.6;
        }

        .order-summary-card a {
          display: inline-flex;
          gap: 8px;
          margin-top: 15px;
          color: #a17b32;
          font-size: 10px;
          font-weight: 750;
          text-decoration: none;
        }

        .analytics-section {
          margin-top: 28px;
        }

        .analytics-card {
          padding: 23px;
          border: 1px solid #eeeae2;
          border-radius: 12px;
          background: #fff;
        }

        .chart-header {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 15px;
        }

        .chart-caption {
          color: #a28a59;
          font-size: 8px;
          font-weight: 800;
          letter-spacing: 1.1px;
        }

        .chart-header h3 {
          margin: 8px 0 5px;
          color: #302c24;
          font-size: 25px;
          letter-spacing: -.7px;
        }

        .chart-header p {
          margin: 0;
          color: #99948b;
          font-size: 10px;
        }

        .chart-period {
          display: flex;
          align-items: center;
          gap: 8px;
          padding: 8px 11px;
          border: 1px solid #eeeae2;
          border-radius: 7px;
          color: #777166;
          font-size: 9px;
          white-space: nowrap;
        }

        .chart-period-dot,
        .footer-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #bd963e;
        }

        .chart-area {
          display: grid;
          grid-template-columns: 65px minmax(0,1fr);
          height: 220px;
          margin-top: 25px;
        }

        .chart-y-labels {
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          padding: 0 10px 25px 0;
          color: #aaa49a;
          font-size: 8px;
        }

        .chart-bars {
          display: grid;
          grid-template-columns: repeat(6,minmax(0,1fr));
          gap: 15px;
          border-bottom: 1px solid #eeeae2;
          background: repeating-linear-gradient(
            to bottom,
            transparent 0,
            transparent 53px,
            #f2efe9 54px
          );
        }

        .chart-column {
          display: flex;
          flex-direction: column;
          align-items: center;
          min-width: 0;
        }

        .chart-bar-area {
          position: relative;
          width: 100%;
          flex: 1;
          display: flex;
          justify-content: center;
          align-items: flex-end;
        }

        .chart-bar {
          position: relative;
          width: min(46px,65%);
          min-height: 0;
          border-radius: 6px 6px 0 0;
          background: #f0e8d6;
          transition: height .4s ease;
        }

        .chart-bar.has-value {
          background: linear-gradient(180deg,#d9bd7b,#ad8433);
        }

        .chart-bar-area:hover .bar-tooltip {
          display: block;
        }

        .bar-tooltip {
          display: none;
          position: absolute;
          bottom: calc(100% - 5px);
          z-index: 3;
          padding: 6px 8px;
          border-radius: 5px;
          background: #302b21;
          color: #fff;
          font-size: 9px;
          white-space: nowrap;
        }

        .chart-month {
          padding-top: 10px;
          color: #88847c;
          font-size: 9px;
        }

        .chart-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin-top: 18px;
          padding-top: 13px;
          border-top: 1px solid #f0ece5;
          color: #99948b;
          font-size: 9px;
        }

        .chart-footer > div {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .chart-loading,
        .chart-empty,
        .table-loading,
        .empty-state {
          min-height: 155px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 10px;
          color: #99948b;
          font-size: 10px;
          text-align: center;
        }

        .chart-empty span,
        .empty-icon {
          color: #c7a45b;
          font-size: 29px;
        }

        .chart-empty strong,
        .empty-state strong {
          color: #514b40;
          font-size: 12px;
        }

        .chart-empty p,
        .empty-state p {
          margin: 0;
          color: #aaa49a;
          font-size: 10px;
        }

        .content-grid {
          display: grid;
          grid-template-columns: minmax(0,1.5fr) minmax(260px,.8fr);
          gap: 15px;
          margin-top: 28px;
        }

        .panel {
          min-width: 0;
          padding: 21px;
          border: 1px solid #eeeae2;
          border-radius: 12px;
          background: #fff;
        }

        .panel-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
        }

        .panel-header h2 {
          margin: 7px 0 5px;
          color: #302c24;
          font-size: 16px;
          font-weight: 800;
        }

        .panel-header p {
          margin: 0;
          color: #99948b;
          font-size: 10px;
        }

        .outline-link {
          padding: 8px 11px;
          border: 1px solid #eee5d3;
          border-radius: 6px;
          color: #9e7933;
          text-decoration: none;
          font-size: 10px;
          font-weight: 750;
          white-space: nowrap;
        }

        .outline-link:hover {
          background: #faf5e9;
        }

        .table-scroll {
          width: 100%;
          overflow-x: auto;
        }

        .orders-table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
          white-space: nowrap;
        }

        .orders-table th {
          padding: 12px 9px;
          border-bottom: 1px solid #eeeae2;
          color: #aaa49a;
          font-size: 8px;
          letter-spacing: .8px;
          font-weight: 800;
        }

        .orders-table td {
          padding: 14px 9px;
          border-bottom: 1px solid #f2efe9;
          color: #77736c;
          font-size: 10px;
        }

        .orders-table tbody tr:last-child td {
          border-bottom: none;
        }

        .orders-table tbody tr:hover {
          background: #fffdf8;
        }

        .order-id {
          color: #403b31;
          font-size: 10px;
        }

        .order-amount {
          color: #403b31 !important;
          font-weight: 750;
        }

        .status-pill,
        .payment-pill {
          display: inline-flex;
          padding: 6px 9px;
          border-radius: 20px;
          font-size: 8px;
          font-weight: 750;
          text-transform: capitalize;
        }

        .status-pill.pending {
          background: #fff5df;
          color: #a77b20;
        }

        .status-pill.confirmed {
          background: #edf4ff;
          color: #507cb1;
        }

        .status-pill.processing {
          background: #f2edff;
          color: #8063b1;
        }

        .status-pill.shipped {
          background: #eaf5fb;
          color: #4387a6;
        }

        .status-pill.delivered {
          background: #eaf7ed;
          color: #398451;
        }

        .status-pill.cancelled {
          background: #fff0ef;
          color: #c05a50;
        }

        .payment-pill.paid {
          background: #eaf7ed;
          color: #398451;
        }

        .payment-pill.unpaid {
          background: #fff5df;
          color: #a77b20;
        }

        .payment-pill.refunded,
        .payment-pill.failed {
          background: #fff0ef;
          color: #c05a50;
        }

        .panel-footer {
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

        .panel-footer a {
          color: #a17b32;
          text-decoration: none;
          font-weight: 750;
        }

        .status-total {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 14px;
          margin-bottom: 20px;
          border: 1px solid #f0e9db;
          border-radius: 9px;
          background: #fffdf8;
        }

        .status-total span {
          color: #928b7f;
          font-size: 10px;
        }

        .status-total h3 {
          margin: 6px 0 0;
          color: #302c24;
          font-size: 25px;
        }

        .status-total-icon {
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

        .status-row-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 8px;
          margin-bottom: 8px;
          color: #77736c;
          font-size: 10px;
        }

        .status-row-top > div {
          display: flex;
          align-items: center;
          gap: 8px;
        }

        .status-row-top strong {
          display: flex;
          align-items: center;
          gap: 8px;
          color: #403b31;
          font-size: 10px;
        }

        .status-row-top small {
          color: #aaa49a;
          font-size: 9px;
          font-weight: 500;
        }

        .status-dot {
          width: 7px;
          height: 7px;
          flex-shrink: 0;
          border-radius: 50%;
          background: #c39736;
        }

        .status-dot.confirmed,
        .progress-fill.confirmed {
          background: #6d91bd;
        }

        .status-dot.processing,
        .progress-fill.processing {
          background: #9278bd;
        }

        .status-dot.shipped,
        .progress-fill.shipped {
          background: #5a9db8;
        }

        .status-dot.delivered,
        .progress-fill.delivered {
          background: #61a879;
        }

        .status-dot.cancelled,
        .progress-fill.cancelled {
          background: #d47770;
        }

        .status-dot.other,
        .progress-fill.other {
          background: #99958c;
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
          transition: width .4s ease;
        }

        .status-footer {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 20px;
          padding-top: 13px;
          border-top: 1px solid #f0ece5;
          color: #aaa49a;
          font-size: 8px;
        }

        .quick-grid {
          display: grid;
          grid-template-columns: repeat(4,minmax(0,1fr));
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
          transition: .2s;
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

        .quick-info {
          min-width: 0;
          display: flex;
          flex-direction: column;
          gap: 5px;
        }

        .quick-info strong {
          color: #403b31;
          font-size: 10px;
        }

        .quick-info span {
          color: #a39d92;
          font-size: 8px;
          line-height: 1.4;
        }

        .quick-arrow {
          margin-left: auto;
          color: #b58b39;
          font-size: 15px;
        }

        .dashboard-footer {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          margin-top: 28px;
          padding: 16px 2px;
          border-top: 1px solid #eeeae2;
          color: #aaa49a;
          font-size: 9px;
        }

        .dashboard-footer strong {
          color: #9f7a34;
          font-weight: 800;
        }

        .error-banner {
          display: flex;
          align-items: center;
          gap: 13px;
          margin-bottom: 20px;
          padding: 14px;
          border: 1px solid #f0cfca;
          border-radius: 9px;
          background: #fff5f3;
        }

        .error-symbol {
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

        .error-text {
          flex: 1;
          min-width: 0;
        }

        .error-text strong {
          color: #a43e35;
          font-size: 11px;
        }

        .error-text p {
          margin: 5px 0 0;
          color: #a45e57;
          font-size: 10px;
          line-height: 1.5;
          overflow-wrap: anywhere;
        }

        .error-banner button {
          padding: 8px 12px;
          border: 1px solid #e7c2bd;
          border-radius: 6px;
          background: #fff;
          color: #a43e35;
          font-size: 10px;
          font-weight: 750;
          cursor: pointer;
        }

        .skeleton {
          width: 100%;
          max-width: 145px;
          border-radius: 6px;
          background: linear-gradient(
            90deg,
            #f2efe8 25%,
            #faf8f3 50%,
            #f2efe8 75%
          );
          background-size: 200% 100%;
          animation: shimmer 1.4s infinite;
        }

        .loader {
          width: 23px;
          height: 23px;
          border: 2px solid #eee5d2;
          border-top-color: #b58b39;
          border-radius: 50%;
          animation: spin .8s linear infinite;
        }

        .spin {
          display: inline-block;
          animation: spin .8s linear infinite;
        }

        @keyframes spin {
          to { transform: rotate(360deg); }
        }

        @keyframes shimmer {
          to { background-position: -200% 0; }
        }

        @media(max-width:1100px) {
          .stats-grid {
            grid-template-columns: repeat(2,minmax(0,1fr));
          }

          .content-grid {
            grid-template-columns: 1fr;
          }

          .quick-grid {
            grid-template-columns: repeat(2,minmax(0,1fr));
          }
        }

        @media(max-width:650px) {
          .hero {
            min-height: auto;
            flex-direction: column;
            padding: 20px;
          }

          .breadcrumb {
            margin-bottom: 19px;
          }

          .hero h1 {
            font-size: 27px;
          }

          .hero-right {
            width: 100%;
            flex-direction: row;
            align-items: center;
            justify-content: space-between;
          }

          .hero-watermark {
            right: -20px;
            bottom: -85px;
          }

          .section-index {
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

          .stat-body {
            margin-top: 14px;
          }

          .stat-body h3 {
            font-size: 24px;
          }

          .stat-note {
            min-height: 25px;
            line-height: 1.4;
          }

          .financial-grid {
            grid-template-columns: 1fr;
          }

          .revenue-card {
            padding: 19px;
          }

          .analytics-card {
            padding: 16px;
          }

          .chart-area {
            grid-template-columns: 50px minmax(0,1fr);
            height: 190px;
          }

          .chart-bars {
            gap: 7px;
          }

          .chart-bar {
            width: 65%;
          }

          .panel {
            padding: 15px;
          }

          .quick-grid {
            gap: 9px;
          }

          .quick-card {
            align-items: flex-start;
            padding: 11px;
          }

          .quick-icon {
            width: 33px;
            height: 33px;
            font-size: 17px;
          }

          .quick-arrow {
            display: none;
          }

          .dashboard-footer {
            flex-direction: column;
          }
        }

        @media(max-width:380px) {
          .stats-grid {
            grid-template-columns: repeat(2,minmax(0,1fr));
          }

          .stat-card {
            padding: 10px;
          }

          .stat-body h3 {
            font-size: 21px;
          }

          .paid-tag {
            font-size: 7px;
          }

          .chart-header {
            flex-direction: column;
          }

          .chart-period {
            align-self: flex-start;
          }

          .panel-footer {
            align-items: flex-start;
            flex-direction: column;
          }

          .hero-right {
            align-items: flex-start;
            flex-direction: column;
          }

          .error-banner {
            align-items: flex-start;
            flex-wrap: wrap;
          }
        }
      `}</style>
    </main>
  );
}
