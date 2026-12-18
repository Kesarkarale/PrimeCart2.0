
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function AdminDashboard() {
  const supabase = createClient();

  const [stats, setStats] = useState({
    products: 0,
    categories: 0,
    customers: 0,
    orders: 0,
    revenue: 0,
  });

  const [recentOrders, setRecentOrders] = useState([]);
  const [statusCounts, setStatusCounts] = useState({
    pending: 0,
    confirmed: 0,
    processing: 0,
    shipped: 0,
    delivered: 0,
    cancelled: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const money = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount || 0));

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const [
        productsResult,
        categoriesResult,
        customersResult,
        ordersResult,
        revenueResult,
        recentResult,
        statusResult,
      ] = await Promise.all([
        supabase.from("products").select("*", { count: "exact", head: true }),
        supabase.from("categories").select("*", { count: "exact", head: true }),
        supabase
          .from("profiles")
          .select("*", { count: "exact", head: true })
          .eq("role", "customer"),
        supabase.from("orders").select("*", { count: "exact", head: true }),
        supabase
          .from("orders")
          .select("total_amount")
          .eq("payment_status", "paid"),
        supabase
          .from("orders")
          .select(
            "id, order_number, total_amount, order_status, payment_status, created_at"
          )
          .order("created_at", { ascending: false })
          .limit(6),
        supabase.from("orders").select("order_status"),
      ]);

      const results = [
        productsResult,
        categoriesResult,
        customersResult,
        ordersResult,
        revenueResult,
        recentResult,
        statusResult,
      ];

      const failed = results.find((result) => result.error);
      if (failed) throw failed.error;

      const revenue = (revenueResult.data || []).reduce(
        (sum, order) => sum + Number(order.total_amount || 0),
        0
      );

      const counts = {
        pending: 0,
        confirmed: 0,
        processing: 0,
        shipped: 0,
        delivered: 0,
        cancelled: 0,
      };

      (statusResult.data || []).forEach((order) => {
        const status = String(order.order_status || "").toLowerCase();
        if (Object.prototype.hasOwnProperty.call(counts, status)) {
          counts[status] += 1;
        }
      });

      setStats({
        products: productsResult.count || 0,
        categories: categoriesResult.count || 0,
        customers: customersResult.count || 0,
        orders: ordersResult.count || 0,
        revenue,
      });

      setRecentOrders(recentResult.data || []);
      setStatusCounts(counts);
    } catch (err) {
      setError(err.message || "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const cards = [
    {
      title: "Total Products",
      value: stats.products,
      icon: "▣",
      color: "gold",
      link: "/admin/products",
      note: "Products in your store",
    },
    {
      title: "Categories",
      value: stats.categories,
      icon: "◈",
      color: "blue",
      link: "/admin/categories",
      note: "Active and inactive categories",
    },
    {
      title: "Total Customers",
      value: stats.customers,
      icon: "♙",
      color: "purple",
      link: "/admin/customers",
      note: "Registered customer accounts",
    },
    {
      title: "Total Orders",
      value: stats.orders,
      icon: "▤",
      color: "green",
      link: "/admin/orders",
      note: "All store orders",
    },
  ];

  const statusItems = [
    { name: "Pending", value: statusCounts.pending },
    { name: "Confirmed", value: statusCounts.confirmed },
    { name: "Processing", value: statusCounts.processing },
    { name: "Shipped", value: statusCounts.shipped },
    { name: "Delivered", value: statusCounts.delivered },
    { name: "Cancelled", value: statusCounts.cancelled },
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

  return (
    <div className="dashboard">
      <div className="welcome-row">
        <div>
          <span className="eyebrow">STORE OVERVIEW</span>
          <h1>Dashboard Overview</h1>
          <p>Welcome back! Here is what is happening with your store.</p>
        </div>

        <button className="refresh-btn" onClick={loadDashboard}>
          ↻ Refresh Data
        </button>
      </div>

      {error && (
        <div className="error-box">
          <strong>Unable to load dashboard:</strong> {error}
          <button onClick={loadDashboard}>Try Again</button>
        </div>
      )}

      <div className="stats-grid">
        {cards.map((card) => (
          <Link href={card.link} className="stat-card" key={card.title}>
            <div className="stat-top">
              <span className={`stat-icon ${card.color}`}>{card.icon}</span>
              <span className="card-arrow">↗</span>
            </div>

            <p>{card.title}</p>
            <h2>{loading ? "—" : card.value.toLocaleString("en-IN")}</h2>
            <small>{card.note}</small>
          </Link>
        ))}
      </div>

      <div className="revenue-card">
        <div>
          <span className="revenue-label">TOTAL PAID REVENUE</span>
          <h2>{loading ? "Loading..." : money(stats.revenue)}</h2>
          <p>Based on orders with payment status marked as paid.</p>
        </div>
        <div className="revenue-icon">₹</div>
      </div>

      <div className="content-grid">
        <section className="panel">
          <div className="panel-heading">
            <div>
              <h3>Recent Orders</h3>
              <p>Latest customer orders from your store</p>
            </div>
            <Link href="/admin/orders">View All ↗</Link>
          </div>

          {loading ? (
            <div className="empty-state">Loading recent orders...</div>
          ) : recentOrders.length === 0 ? (
            <div className="empty-state">
              <span>▤</span>
              <strong>No orders yet</strong>
              <p>New customer orders will appear here.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>ORDER ID</th>
                    <th>DATE</th>
                    <th>AMOUNT</th>
                    <th>STATUS</th>
                  </tr>
                </thead>
                <tbody>
                  {recentOrders.map((order) => (
                    <tr key={order.id}>
                      <td className="order-id">
                        {order.order_number || order.id.slice(0, 8)}
                      </td>
                      <td>
                        {new Date(order.created_at).toLocaleDateString("en-IN")}
                      </td>
                      <td className="amount">
                        {money(order.total_amount)}
                      </td>
                      <td>
                        <span
                          className={`status ${getStatusClass(order.order_status)}`}
                        >
                          {order.order_status || "Pending"}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="panel status-panel">
          <div className="panel-heading">
            <div>
              <h3>Order Overview</h3>
              <p>Orders by current status</p>
            </div>
          </div>

          {loading ? (
            <div className="empty-state">Loading order status...</div>
          ) : (
            <div className="status-list">
              {statusItems.map((item) => {
                const percentage = stats.orders
                  ? (item.value / stats.orders) * 100
                  : 0;

                return (
                  <div className="status-item" key={item.name}>
                    <div className="status-info">
                      <span>{item.name}</span>
                      <strong>{item.value}</strong>
                    </div>
                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      <div className="quick-section">
        <div className="panel-heading">
          <div>
            <h3>Quick Actions</h3>
            <p>Manage your store quickly</p>
          </div>
        </div>

        <div className="quick-grid">
          <Link href="/admin/products" className="quick-card">
            <span>＋</span>
            <strong>Add Product</strong>
            <small>Create a new store product</small>
          </Link>

          <Link href="/admin/categories" className="quick-card">
            <span>◈</span>
            <strong>Add Category</strong>
            <small>Organize your products</small>
          </Link>

          <Link href="/admin/orders" className="quick-card">
            <span>▤</span>
            <strong>Manage Orders</strong>
            <small>Review customer orders</small>
          </Link>

          <Link href="/admin/coupons" className="quick-card">
            <span>◇</span>
            <strong>Create Coupon</strong>
            <small>Offer discounts to customers</small>
          </Link>
        </div>
      </div>

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .dashboard {
          width: 100%;
        }

        .welcome-row {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 28px;
        }

        .eyebrow,
        .revenue-label {
          color: #b58b39;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.6px;
        }

        .welcome-row h1 {
          font-size: 27px;
          margin: 8px 0;
          letter-spacing: -0.8px;
        }

        .welcome-row p,
        .panel-heading p {
          color: #92908a;
          font-size: 13px;
          margin: 0;
        }

        .refresh-btn {
          background: #fff;
          border: 1px solid #e9e3d7;
          border-radius: 8px;
          padding: 11px 15px;
          color: #80652d;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 17px;
        }

        .stat-card {
          display: block;
          padding: 20px;
          background: #fff;
          border: 1px solid #eeeae2;
          border-radius: 12px;
          text-decoration: none;
          color: #292929;
          transition: 0.2s;
        }

        .stat-card:hover,
        .quick-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 25px rgba(60, 45, 15, 0.06);
        }

        .stat-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .stat-icon {
          width: 42px;
          height: 42px;
          border-radius: 10px;
          display: grid;
          place-items: center;
          font-size: 21px;
        }

        .gold { background: #faf2df; color: #b38a37; }
        .blue { background: #edf4fb; color: #5682b1; }
        .purple { background: #f3effb; color: #8a70b5; }
        .green { background: #edf7f0; color: #55966a; }

        .card-arrow {
          color: #b4afa4;
          font-size: 17px;
        }

        .stat-card p {
          color: #88847c;
          font-size: 12px;
          margin: 18px 0 7px;
        }

        .stat-card h2 {
          font-size: 27px;
          margin: 0 0 7px;
          letter-spacing: -0.7px;
        }

        .stat-card small {
          color: #aaa59b;
          font-size: 10px;
        }

        .revenue-card {
          margin-top: 20px;
          padding: 24px 27px;
          border-radius: 13px;
          background: linear-gradient(110deg, #302b20, #51442b);
          color: #fff;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .revenue-label {
          color: #e4c783;
        }

        .revenue-card h2 {
          font-size: 31px;
          margin: 10px 0 6px;
        }

        .revenue-card p {
          color: #d0c7b5;
          font-size: 11px;
          margin: 0;
        }

        .revenue-icon {
          width: 58px;
          height: 58px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(255,255,255,0.25);
          border-radius: 50%;
          color: #e4c783;
          font-size: 28px;
        }

        .content-grid {
          display: grid;
          grid-template-columns: 1.5fr 0.8fr;
          gap: 18px;
          margin-top: 22px;
        }

        .panel {
          min-width: 0;
          background: #fff;
          border: 1px solid #eeeae2;
          border-radius: 12px;
          padding: 21px;
        }

        .panel-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 20px;
        }

        .panel-heading h3 {
          margin: 0 0 6px;
          font-size: 16px;
        }

        .panel-heading a {
          color: #ad8535;
          text-decoration: none;
          font-size: 11px;
          font-weight: 700;
          white-space: nowrap;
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
          color: #aaa49a;
          font-size: 9px;
          letter-spacing: 0.8px;
          padding: 12px 9px;
          border-bottom: 1px solid #eeeae2;
        }

        td {
          color: #77736c;
          font-size: 11px;
          padding: 15px 9px;
          border-bottom: 1px solid #f1eee8;
        }

        .order-id,
        .amount {
          color: #35332e;
          font-weight: 700;
        }

        .status {
          display: inline-block;
          padding: 5px 8px;
          border-radius: 20px;
          font-size: 9px;
          font-weight: 700;
          text-transform: capitalize;
        }

        .pending { background: #fff5df; color: #a77b20; }
        .confirmed { background: #edf4ff; color: #507cb1; }
        .processing { background: #f2edff; color: #8063b1; }
        .shipped { background: #eaf5fb; color: #4387a6; }
        .delivered { background: #eaf7ed; color: #398451; }
        .cancelled { background: #fff0ef; color: #c05a50; }

        .empty-state {
          min-height: 150px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 8px;
          color: #999;
          font-size: 12px;
          text-align: center;
        }

        .empty-state span {
          font-size: 26px;
        }

        .empty-state p {
          margin: 0;
        }

        .status-list {
          display: grid;
          gap: 19px;
        }

        .status-info {
          display: flex;
          justify-content: space-between;
          margin-bottom: 8px;
          color: #77736c;
          font-size: 11px;
        }

        .status-info strong {
          color: #39362f;
        }

        .progress-track {
          width: 100%;
          height: 6px;
          background: #f1eee8;
          border-radius: 10px;
          overflow: hidden;
        }

        .progress-fill {
          height: 100%;
          background: #c39736;
          border-radius: 10px;
        }

        .quick-section {
          margin-top: 23px;
          padding: 22px;
          background: #fff;
          border: 1px solid #eeeae2;
          border-radius: 12px;
        }

        .quick-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 13px;
        }

        .quick-card {
          display: flex;
          flex-direction: column;
          gap: 8px;
          padding: 17px;
          border: 1px solid #eeeae2;
          border-radius: 9px;
          text-decoration: none;
          color: #34312b;
          transition: 0.2s;
        }

        .quick-card span {
          color: #b58b39;
          font-size: 23px;
        }

        .quick-card strong {
          font-size: 12px;
        }

        .quick-card small {
          color: #999;
          font-size: 10px;
        }

        .error-box {
          margin-bottom: 20px;
          padding: 14px;
          border: 1px solid #f2c9c5;
          border-radius: 8px;
          background: #fff1f0;
          color: #a43e35;
          font-size: 12px;
        }

        .error-box button {
          margin-left: 12px;
          border: 0;
          background: transparent;
          color: #a43e35;
          font-weight: 700;
          cursor: pointer;
        }

        @media(max-width: 1100px) {
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .content-grid {
            grid-template-columns: 1fr;
          }

          .quick-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media(max-width: 550px) {
          .welcome-row {
            align-items: flex-start;
            flex-direction: column;
          }

          .welcome-row h1 {
            font-size: 23px;
          }

          .stats-grid {
            gap: 10px;
          }

          .stat-card {
            padding: 14px;
          }

          .stat-card h2 {
            font-size: 22px;
          }

          .quick-grid {
            grid-template-columns: 1fr 1fr;
          }

          .revenue-card {
            padding: 20px;
          }
        }
      `}</style>
    </div>
  );
}
