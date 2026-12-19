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

const STATUS_KEYS = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
  "other",
];

const PAGE_SIZE = 1000;

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

const number = (value) => Number(value || 0).toLocaleString("en-IN");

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

const normalizeStatus = (status) => {
  const value = String(status || "").toLowerCase();
  return STATUS_KEYS.includes(value) ? value : "other";
};

const paymentClass = (status) => {
  const value = String(status || "").toLowerCase();
  if (value === "paid") return "paid";
  if (value === "refunded") return "refunded";
  if (value === "failed") return "failed";
  return "unpaid";
};

function createMonthlyData(orders) {
  const now = new Date();
  const months = [];

  for (let i = 5; i >= 0; i -= 1) {
    const date = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push({
      key: `${date.getFullYear()}-${date.getMonth()}`,
      label: date.toLocaleDateString("en-IN", { month: "short" }),
      revenue: 0,
      orders: 0,
    });
  }

  const lookup = new Map(months.map((month) => [month.key, month]));
  orders.forEach((order) => {
    if (String(order.payment_status || "").toLowerCase() !== "paid") return;
    const date = new Date(order.created_at);
    if (Number.isNaN(date.getTime())) return;
    const month = lookup.get(`${date.getFullYear()}-${date.getMonth()}`);
    if (month) {
      month.revenue += Number(order.total_amount || 0);
      month.orders += 1;
    }
  });

  return months;
}

function Icon({ children }) {
  return <span className="icon" aria-hidden="true">{children}</span>;
}

function Skeleton({ height = 30, width = "100%" }) {
  return <span className="skeleton" style={{ height, width }} />;
}

export default function AdminDashboard() {
  const supabase = useMemo(() => createClient(), []);
  const [stats, setStats] = useState(INITIAL_STATS);
  const [recentOrders, setRecentOrders] = useState([]);
  const [statusCounts, setStatusCounts] = useState(
    Object.fromEntries(STATUS_KEYS.map((key) => [key, 0]))
  );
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

  const loadDashboard = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    setError("");

    try {
      const [
        productsResult,
        categoriesResult,
        customersResult,
        ordersCountResult,
        recentResult,
      ] = await Promise.all([
        supabase.from("products").select("id", { count: "exact", head: true }),
        supabase.from("categories").select("id", { count: "exact", head: true }),
        supabase
          .from("profiles")
          .select("id", { count: "exact", head: true })
          .eq("role", "customer"),
        supabase.from("orders").select("id", { count: "exact", head: true }),
        supabase
          .from("orders")
          .select("id, order_number, total_amount, order_status, payment_status, created_at")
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
      const counts = Object.fromEntries(STATUS_KEYS.map((key) => [key, 0]));
      const allOrders = [];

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
          if (String(order.payment_status || "").toLowerCase() === "paid") {
            revenue += Number(order.total_amount || 0);
          }
          counts[normalizeStatus(order.order_status)] += 1;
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
      console.error("PrimeCart admin dashboard:", err);
      setError(
        err?.message ||
          "Unable to load dashboard data. Check your Supabase tables and permissions."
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
      title: "Total Orders",
      value: stats.orders,
      note: "Orders received by your store",
      icon: "🛒",
      href: "/admin/orders",
      tone: "gold",
    },
    {
      title: "Total Revenue",
      value: money(stats.revenue),
      note: "Successful paid orders",
      icon: "₹",
      href: "/admin/payments",
      tone: "green",
      formatted: true,
    },
    {
      title: "Total Customers",
      value: stats.customers,
      note: "Registered customer accounts",
      icon: "♟",
      href: "/admin/customers",
      tone: "blue",
    },
    {
      title: "Total Products",
      value: stats.products,
      note: "Products in your catalogue",
      icon: "▣",
      href: "/admin/products",
      tone: "purple",
    },
  ];

  const statusItems = [
    { name: "Delivered", key: "delivered", color: "#55b987" },
    { name: "Pending", key: "pending", color: "#f2b84b" },
    { name: "Processing", key: "processing", color: "#75a9e8" },
    { name: "Confirmed", key: "confirmed", color: "#9a85cf" },
    { name: "Shipped", key: "shipped", color: "#55a9bd" },
    { name: "Cancelled", key: "cancelled", color: "#e77e79" },
    { name: "Other", key: "other", color: "#a7a29a" },
  ];

  const totalStatusOrders = statusItems.reduce(
    (sum, item) => sum + statusCounts[item.key],
    0
  );
  const monthlyMax = Math.max(1, ...monthlyData.map((item) => item.revenue));
  const monthlyTotal = monthlyData.reduce((sum, item) => sum + item.revenue, 0);
  const paidOrders = monthlyData.reduce((sum, item) => sum + item.orders, 0);

  const chartPoints = monthlyData
    .map((item, index) => {
      const x = monthlyData.length > 1 ? 35 + (index * 530) / (monthlyData.length - 1) : 300;
      const y = 170 - (item.revenue / monthlyMax) * 140;
      return `${x},${y}`;
    })
    .join(" ");

  const donutTotal = Math.max(totalStatusOrders, 1);
  let donutOffset = 0;
  const donutSegments = statusItems
    .filter((item) => statusCounts[item.key] > 0)
    .map((item) => {
      const amount = (statusCounts[item.key] / donutTotal) * 100;
      const segment = `${item.color} ${donutOffset}% ${donutOffset + amount}%`;
      donutOffset += amount;
      return segment;
    });
  const donutBackground = donutSegments.length
    ? `conic-gradient(${donutSegments.join(", ")})`
    : "conic-gradient(#eee9df 0% 100%)";

  const quickActions = [
    { title: "Add Product", subtitle: "Create a new listing", icon: "＋", href: "/admin/products" },
    { title: "Manage Coupons", subtitle: "Create discount offers", icon: "◇", href: "/admin/coupons" },
    { title: "View Reports", subtitle: "Track store performance", icon: "▥", href: "/admin/reports" },
    { title: "Website Settings", subtitle: "Configure your store", icon: "⚙", href: "/admin/settings" },
  ];

  return (
    <main className="admin-dashboard">
      <header className="page-heading">
        <div>
          <div className="breadcrumb">
            <Link href="/admin">PrimeCart</Link><span>/</span><strong>Dashboard</strong>
          </div>
          <h1>Dashboard</h1>
          <p>Welcome back, <strong>Admin!</strong> Here&apos;s what&apos;s happening with your store today.</p>
        </div>
        <div className="heading-actions">
          <span className="today-date">{currentDate || "Store overview"}</span>
          <button
            type="button"
            className="refresh-button"
            onClick={() => loadDashboard(true)}
            disabled={loading || refreshing}
          >
            <span className={refreshing ? "spin" : ""}>↻</span>
            {refreshing ? "Refreshing..." : "Refresh"}
          </button>
        </div>
      </header>

      {error && (
        <div className="error-banner" role="alert">
          <span className="error-mark">!</span>
          <div><strong>Dashboard data could not be loaded</strong><p>{error}</p></div>
          <button type="button" onClick={() => loadDashboard(true)}>Try again</button>
        </div>
      )}

      <section className="stats-grid" aria-label="Store statistics">
        {cards.map((card) => (
          <Link href={card.href} className="stat-card" key={card.title}>
            <div className={`stat-icon ${card.tone}`}>{card.icon}</div>
            <div className="stat-content">
              <span className="stat-title">{card.title}</span>
              {loading ? (
                <Skeleton height={32} width="76%" />
              ) : (
                <strong className="stat-value">
                  {card.formatted ? card.value : number(card.value)}
                </strong>
              )}
              <span className="stat-note">{card.note}</span>
            </div>
            <span className="card-arrow">↗</span>
          </Link>
        ))}
      </section>

      <section className="middle-grid">
        <article className="panel sales-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">STORE PERFORMANCE</span>
              <h2><span className="heading-icon">▥</span> Sales Overview</h2>
              <p>Paid revenue over the last six months</p>
            </div>
            <span className="period-chip">Last 6 Months⌄</span>
          </div>

          <div className="chart-summary">
            <strong>{loading ? "—" : money(monthlyTotal)}</strong>
            <span><i /> Revenue from paid orders</span>
          </div>

          {loading ? (
            <div className="chart-placeholder"><span className="loader" />Loading sales data...</div>
          ) : monthlyData.length === 0 ? (
            <div className="chart-placeholder">No sales data available yet.</div>
          ) : (
            <div className="line-chart-wrap">
              <div className="chart-y-axis">
                <span>{money(monthlyMax)}</span>
                <span>{money(monthlyMax * 0.66)}</span>
                <span>{money(monthlyMax * 0.33)}</span>
                <span>₹0</span>
              </div>
              <div className="line-chart">
                <svg viewBox="0 0 600 205" role="img" aria-label="Monthly paid revenue chart" preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="salesFill" x1="0" x2="0" y1="0" y2="1">
                      <stop offset="0%" stopColor="#d5a43b" stopOpacity=".28" />
                      <stop offset="100%" stopColor="#d5a43b" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  {[30, 76, 122, 170].map((y) => (
                    <line key={y} x1="0" x2="600" y1={y} y2={y} stroke="#eeeae2" strokeDasharray="3 4" />
                  ))}
                  {monthlyData.length > 1 && (
                    <>
                      <polygon points={`35,190 ${chartPoints} 565,190`} fill="url(#salesFill)" />
                      <polyline points={chartPoints} fill="none" stroke="#c99525" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                    </>
                  )}
                  {monthlyData.map((item, index) => {
                    const x = monthlyData.length > 1 ? 35 + (index * 530) / (monthlyData.length - 1) : 300;
                    const y = 170 - (item.revenue / monthlyMax) * 140;
                    return <circle key={item.key} cx={x} cy={y} r="5" fill="#c99525" stroke="#fff" strokeWidth="2" />;
                  })}
                </svg>
                <div className="chart-months">
                  {monthlyData.map((item) => <span key={item.key}>{item.label}</span>)}
                </div>
              </div>
            </div>
          )}

          <div className="panel-footnote">
            <span><i className="legend-dot" /> Paid revenue</span>
            <span>{loading ? "—" : `${number(paidOrders)} paid orders in this period`}</span>
          </div>
        </article>

        <article className="panel status-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">ORDER MANAGEMENT</span>
              <h2><span className="heading-icon">◔</span> Order Status</h2>
              <p>Live distribution of order statuses</p>
            </div>
          </div>

          {loading ? (
            <div className="chart-placeholder"><span className="loader" />Loading order status...</div>
          ) : (
            <div className="status-content">
              <div className="donut" style={{ background: donutBackground }}>
                <div className="donut-hole">
                  <strong>{number(stats.orders)}</strong>
                  <span>Total Orders</span>
                </div>
              </div>
              <div className="status-legend">
                {statusItems.filter((item) => item.key !== "other" || statusCounts.other > 0).map((item) => {
                  const value = statusCounts[item.key];
                  const percent = totalStatusOrders ? Math.round((value / totalStatusOrders) * 100) : 0;
                  return (
                    <div className="legend-row" key={item.key}>
                      <span className="legend-name"><i style={{ background: item.color }} />{item.name}</span>
                      <strong>{percent}%</strong>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          <div className="panel-footnote"><span>Based on order records</span><span>{number(totalStatusOrders)} categorized</span></div>
        </article>
      </section>

      <section className="bottom-grid">
        <article className="panel recent-panel">
          <div className="panel-heading recent-heading">
            <div>
              <span className="eyebrow">CUSTOMER ACTIVITY</span>
              <h2><span className="heading-icon">▤</span> Recent Orders</h2>
              <p>Your latest customer purchases</p>
            </div>
            <Link href="/admin/orders" className="view-all">View All <span>→</span></Link>
          </div>

          {loading ? (
            <div className="chart-placeholder"><span className="loader" />Loading recent orders...</div>
          ) : recentOrders.length === 0 ? (
            <div className="empty-state"><span>▤</span><strong>No orders yet</strong><p>New customer orders will appear here.</p></div>
          ) : (
            <div className="table-scroll">
              <table className="orders-table">
                <thead>
                  <tr><th>ORDER ID</th><th>AMOUNT</th><th>ORDER STATUS</th><th>PAYMENT</th><th>DATE</th></tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => {
                    const status = normalizeStatus(order.order_status);
                    return (
                      <tr key={order.id}>
                        <td><strong className="order-id">#{order.order_number || String(order.id).slice(0, 8)}</strong></td>
                        <td className="amount-cell">{money(order.total_amount)}</td>
                        <td><span className={`status-pill ${status}`}>{order.order_status || "Pending"}</span></td>
                        <td><span className={`payment-pill ${paymentClass(order.payment_status)}`}>{order.payment_status || "Pending"}</span></td>
                        <td>{dateFormat(order.created_at)}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <div className="table-footer"><span>Showing latest {recentOrders.length} orders</span><Link href="/admin/orders">Manage orders →</Link></div>
        </article>

        <article className="panel quick-panel">
          <div className="panel-heading">
            <div>
              <span className="eyebrow">WORKSPACE SHORTCUTS</span>
              <h2><span className="heading-icon">ϟ</span> Quick Actions</h2>
              <p>Frequently used admin tools</p>
            </div>
          </div>
          <div className="quick-grid">
            {quickActions.map((item) => (
              <Link href={item.href} className="quick-card" key={item.title}>
                <span className="quick-icon">{item.icon}</span>
                <strong>{item.title}</strong>
                <small>{item.subtitle}</small>
                <span className="quick-arrow">↗</span>
              </Link>
            ))}
          </div>
        </article>
      </section>

      <footer className="dashboard-footer">
        <span><strong>PrimeCart</strong> · Admin Workspace</span>
        <span>Store management made simple.</span>
      </footer>

      <style jsx>{`
        .admin-dashboard{width:100%;max-width:1600px;margin:0 auto;padding:8px 0 28px;color:#28251f;font-family:inherit}
        .page-heading{display:flex;justify-content:space-between;align-items:flex-end;gap:20px;margin:0 0 25px}
        .breadcrumb{display:flex;gap:9px;align-items:center;margin-bottom:12px;color:#aaa397;font-size:11px}
        .breadcrumb a{color:#a17b32;text-decoration:none}.breadcrumb strong{color:#514a3d}
        .page-heading h1{margin:0;color:#211f1b;font-size:clamp(28px,3vw,36px);font-weight:800;letter-spacing:-1.2px}
        .page-heading p{margin:7px 0 0;color:#77736b;font-size:13px}
        .page-heading p strong{color:#302b22}
        .heading-actions{display:flex;align-items:center;gap:10px;flex-wrap:wrap}
        .today-date,.refresh-button,.period-chip{border:1px solid #ece7dd;border-radius:9px;background:#fff;padding:10px 13px;color:#6d665a;font-size:11px}
        .refresh-button{cursor:pointer;color:#876827;font-weight:700;transition:.2s}.refresh-button:hover:not(:disabled){background:#fbf5e8;border-color:#d7bd80}.refresh-button:disabled{opacity:.6;cursor:not-allowed}
        .spin{display:inline-block;animation:spin 1s linear infinite;margin-right:5px}@keyframes spin{to{transform:rotate(360deg)}}
        .stats-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:15px}
        .stat-card{position:relative;display:flex;align-items:center;gap:15px;min-width:0;padding:19px 17px;border:1px solid #ece8e0;border-radius:12px;background:#fff;color:inherit;text-decoration:none;box-shadow:0 2px 8px rgba(50,40,20,.025);transition:transform .2s,border-color .2s,box-shadow .2s}
        .stat-card:hover{transform:translateY(-3px);border-color:#d8c18b;box-shadow:0 10px 24px rgba(85,65,25,.07)}
        .stat-icon{width:52px;height:52px;flex:0 0 52px;display:grid;place-items:center;border-radius:50%;font-size:23px;font-weight:800}
        .stat-icon.gold{background:#fbf0d6;color:#bd8d27}.stat-icon.green{background:#e9f5ec;color:#4b9b68}.stat-icon.blue{background:#eaf2fc;color:#5a8fc7}.stat-icon.purple{background:#f1edfb;color:#8972b8}
        .stat-content{display:flex;flex-direction:column;min-width:0;gap:4px}.stat-title{color:#77736b;font-size:12px}.stat-value{color:#211f1b;font-size:clamp(20px,2vw,25px);letter-spacing:-.7px;white-space:nowrap}.stat-note{color:#a19a8e;font-size:10px}
        .card-arrow{position:absolute;right:13px;top:12px;color:#c3a45f;font-size:14px}
        .skeleton{display:block;border-radius:6px;background:linear-gradient(90deg,#f1eee8,#faf8f3,#f1eee8);background-size:200% 100%;animation:shimmer 1.4s infinite}@keyframes shimmer{to{background-position:-200% 0}}
        .middle-grid{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(330px,1fr);gap:16px;margin-top:19px}
        .bottom-grid{display:grid;grid-template-columns:minmax(0,1.55fr) minmax(330px,.9fr);gap:16px;margin-top:19px}
        .panel{min-width:0;padding:20px;border:1px solid #ece8e0;border-radius:12px;background:#fff;box-shadow:0 2px 8px rgba(50,40,20,.02)}
        .panel-heading{display:flex;justify-content:space-between;align-items:flex-start;gap:12px}
        .eyebrow{display:block;color:#b18a3b;font-size:9px;letter-spacing:1.25px;font-weight:800}
        .panel-heading h2{display:flex;align-items:center;gap:9px;margin:7px 0 4px;color:#29251f;font-size:17px;letter-spacing:-.35px}
        .panel-heading p{margin:0;color:#999287;font-size:10px}
        .heading-icon{color:#c0922e;font-size:19px}
        .period-chip{padding:8px 10px;white-space:nowrap}
        .chart-summary{display:flex;align-items:baseline;gap:12px;margin-top:17px}.chart-summary strong{font-size:23px;letter-spacing:-.7px}.chart-summary span{color:#9a9489;font-size:10px}.chart-summary i,.panel-footnote .legend-dot{display:inline-block;width:7px;height:7px;margin-right:6px;border-radius:50%;background:#c99b36}
        .line-chart-wrap{display:grid;grid-template-columns:74px minmax(0,1fr);height:205px;margin-top:10px}
        .chart-y-axis{display:flex;flex-direction:column;justify-content:space-between;padding:4px 9px 26px 0;color:#a29c91;font-size:9px;overflow:hidden}
        .line-chart{position:relative;min-width:0;background:repeating-linear-gradient(to bottom,transparent 0,transparent 47px,#f0ede7 48px)}
        .line-chart svg{width:100%;height:176px;overflow:visible}
        .chart-months{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:0;margin-top:2px;color:#8e887e;font-size:10px;text-align:center}
        .chart-placeholder{min-height:190px;display:flex;align-items:center;justify-content:center;gap:10px;color:#9b958a;font-size:11px}
        .loader{width:16px;height:16px;border:2px solid #eee6d6;border-top-color:#bd9135;border-radius:50%;animation:spin .8s linear infinite}
        .panel-footnote{display:flex;justify-content:space-between;gap:10px;margin-top:14px;padding-top:12px;border-top:1px solid #f0ede7;color:#9d978c;font-size:9px}
        .status-content{display:flex;align-items:center;justify-content:center;gap:25px;min-height:235px;padding:12px 0}
        .donut{width:174px;height:174px;flex:0 0 174px;display:grid;place-items:center;border-radius:50%}
        .donut-hole{width:112px;height:112px;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:50%;background:#fff}
        .donut-hole strong{font-size:24px;letter-spacing:-.8px}.donut-hole span{margin-top:2px;color:#888176;font-size:10px}
        .status-legend{display:grid;gap:14px;flex:1;min-width:0}
        .legend-row{display:flex;justify-content:space-between;align-items:center;gap:12px;font-size:11px}
        .legend-name{display:flex;align-items:center;gap:9px;color:#6f6a60}.legend-name i{width:10px;height:10px;flex:0 0 10px;border-radius:50%}.legend-row strong{color:#302b23;font-size:11px}
        .recent-heading{margin-bottom:18px;align-items:center}.view-all{color:#a77e2c;font-size:11px;font-weight:750;text-decoration:none;white-space:nowrap}.view-all:hover{text-decoration:underline}
        .table-scroll{width:100%;overflow-x:auto}.orders-table{width:100%;border-collapse:collapse;text-align:left;white-space:nowrap}
        .orders-table th{padding:11px 9px;background:#faf8f3;color:#918a7e;font-size:8px;letter-spacing:.65px;font-weight:800}
        .orders-table td{padding:13px 9px;border-bottom:1px solid #f0ede7;color:#777168;font-size:10px}
        .orders-table tbody tr:hover{background:#fffdf8}.orders-table tbody tr:last-child td{border-bottom:0}
        .order-id,.amount-cell{color:#373229!important;font-weight:750}.status-pill,.payment-pill{display:inline-flex;padding:5px 9px;border-radius:20px;font-size:9px;font-weight:750;text-transform:capitalize}
        .status-pill.pending,.payment-pill.unpaid{background:#fff1d4;color:#a47720}.status-pill.confirmed{background:#eaf2ff;color:#4e79ae}.status-pill.processing{background:#eee9fb;color:#7b65ac}.status-pill.shipped{background:#e6f4f8;color:#43889c}.status-pill.delivered,.payment-pill.paid{background:#e4f4e9;color:#368354}.status-pill.cancelled,.payment-pill.failed,.payment-pill.refunded{background:#fde9e7;color:#bd5149}.status-pill.other{background:#efeee9;color:#777168}
        .table-footer{display:flex;justify-content:space-between;gap:10px;margin-top:12px;padding-top:12px;border-top:1px solid #f0ede7;color:#a29b90;font-size:9px}.table-footer a{color:#a77e2c;font-weight:750;text-decoration:none}
        .empty-state{min-height:180px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;color:#a19a8f}.empty-state>span{font-size:28px;color:#c39a42}.empty-state strong{font-size:12px;color:#514b40}.empty-state p{margin:0;font-size:10px}
        .quick-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:11px;margin-top:20px}
        .quick-card{position:relative;min-height:128px;display:flex;flex-direction:column;align-items:flex-start;justify-content:center;gap:7px;padding:15px;border:1px solid #f2e6cd;border-radius:10px;background:linear-gradient(145deg,#fff8e9,#fbf0d9);color:#2f2a21;text-decoration:none;transition:transform .2s,border-color .2s}
        .quick-card:hover{transform:translateY(-3px);border-color:#d6b66d}
        .quick-icon{width:35px;height:35px;display:grid;place-items:center;border-radius:9px;background:#fffaf0;color:#a97d27;font-size:22px}
        .quick-card strong{font-size:11px}.quick-card small{color:#8f8676;font-size:9px}.quick-arrow{position:absolute;right:13px;top:13px;color:#b48b39;font-size:14px}
        .dashboard-footer{display:flex;justify-content:space-between;gap:12px;margin-top:24px;padding:15px 2px;border-top:1px solid #ece8e0;color:#a49d92;font-size:9px}.dashboard-footer strong{color:#a47c2d}
        .error-banner{display:flex;align-items:center;gap:12px;margin-bottom:17px;padding:13px;border:1px solid #f0cfca;border-radius:9px;background:#fff5f3;color:#a43e35}
        .error-mark{width:28px;height:28px;display:grid;place-items:center;flex:0 0 28px;border-radius:50%;background:#fce5e2;font-weight:800}
        .error-banner div{flex:1;min-width:0}.error-banner strong{font-size:11px}.error-banner p{margin:4px 0 0;font-size:10px;overflow-wrap:anywhere}
        .error-banner button{border:1px solid #e7c2bd;border-radius:6px;background:#fff;padding:8px 10px;color:#a43e35;font-size:10px;cursor:pointer}
        @media(max-width:1100px){.stats-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.middle-grid,.bottom-grid{grid-template-columns:minmax(0,1fr)}.status-content{justify-content:flex-start}.quick-grid{grid-template-columns:repeat(4,minmax(0,1fr))}}
        @media(max-width:700px){.page-heading{align-items:flex-start;flex-direction:column}.heading-actions{width:100%;justify-content:space-between}.stats-grid{gap:10px}.stat-card{padding:14px 12px;gap:10px}.stat-icon{width:42px;height:42px;flex-basis:42px;font-size:19px}.stat-value{font-size:19px}.stat-note{font-size:9px}.panel{padding:15px}.quick-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.status-content{gap:15px}.donut{width:145px;height:145px;flex-basis:145px}.donut-hole{width:94px;height:94px}.donut-hole strong{font-size:20px}.status-legend{gap:11px}.panel-footnote,.table-footer{font-size:8px}}
        @media(max-width:430px){.stats-grid{grid-template-columns:1fr 1fr}.stat-card{align-items:flex-start;flex-direction:column}.stat-content{width:100%}.card-arrow{top:10px;right:10px}.status-content{align-items:center;flex-direction:column}.status-legend{width:100%}.chart-y-axis{font-size:8px}.line-chart-wrap{grid-template-columns:55px minmax(0,1fr)}.chart-months{font-size:9px}.today-date{max-width:65%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}}
      `}</style>
    </main>
  );
}
