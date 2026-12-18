
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ReportsPage() {
  const supabase = createClient();

  const [orders, setOrders] = useState([]);
  const [orderItems, setOrderItems] = useState([]);
  const [products, setProducts] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState("all");
  const [error, setError] = useState("");
const [monthlySales, setMonthlySales] = useState([]);

  const loadReports = async () => {
    setLoading(true);
    setError("");

    try {
      const [ordersRes, itemsRes, productsRes, profilesRes] =
        await Promise.all([
          supabase.from("orders").select("*").order("created_at", {
            ascending: false,
          }),
          supabase.from("order_items").select("*"),
          supabase.from("products").select("id,name,stock,price"),
          supabase.from("profiles").select("id,role,created_at"),
        ]);

      if (ordersRes.error) throw ordersRes.error;
      if (itemsRes.error) throw itemsRes.error;
      if (productsRes.error) throw productsRes.error;
      if (profilesRes.error) throw profilesRes.error;

      setOrders(ordersRes.data || []);
      setOrderItems(itemsRes.data || []);
      setProducts(productsRes.data || []);
      setProfiles(profilesRes.data || []);
    } catch (err) {
      setError(err.message || "Unable to load reports.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReports();
  }, []);

  const filteredOrders = orders.filter((order) => {
    if (period === "all") return true;

    const date = new Date(order.created_at);
    const now = new Date();

    if (period === "today") {
      return date.toDateString() === now.toDateString();
    }

    if (period === "7days") {
      const start = new Date();
      start.setDate(now.getDate() - 7);
      return date >= start && date <= now;
    }

    if (period === "30days") {
      const start = new Date();
      start.setDate(now.getDate() - 30);
      return date >= start && date <= now;
    }

    return true;
  });

  const paidOrders = filteredOrders.filter(
    (order) => order.payment_status === "paid"
  );

  const revenue = paidOrders.reduce(
    (sum, order) => sum + Number(order.total_amount || 0),
    0
  );

  const totalOrders = filteredOrders.length;

  const pendingOrders = filteredOrders.filter(
    (order) => order.order_status === "pending"
  ).length;

  const cancelledOrders = filteredOrders.filter(
    (order) => order.order_status === "cancelled"
  ).length;

  const customerCount = profiles.filter(
    (profile) => profile.role === "customer"
  ).length;

  const averageOrderValue =
    paidOrders.length > 0 ? revenue / paidOrders.length : 0;

  const paidOrderIds = new Set(paidOrders.map((order) => order.id));

  const soldItems = orderItems.filter((item) =>
    paidOrderIds.has(item.order_id)
  );

  const unitsSold = soldItems.reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  );

  const productPerformance = products
    .map((product) => {
      const items = soldItems.filter(
        (item) => item.product_id === product.id
      );

      const quantity = items.reduce(
        (sum, item) => sum + Number(item.quantity || 0),
        0
      );

      const sales = items.reduce(
        (sum, item) =>
          sum +
          Number(item.quantity || 0) * Number(item.price || 0),
        0
      );

      return { ...product, quantity, sales };
    })
    .sort((a, b) => b.sales - a.sales);

  const topProducts = productPerformance.slice(0, 5);

  const orderStatuses = [
    { name: "Pending", key: "pending", color: "#d6a13b" },
    { name: "Confirmed", key: "confirmed", color: "#6689c5" },
    { name: "Processing", key: "processing", color: "#9472bf" },
    { name: "Shipped", key: "shipped", color: "#4d9da4" },
    { name: "Delivered", key: "delivered", color: "#4c9a67" },
    { name: "Cancelled", key: "cancelled", color: "#ce6b61" },
  ];

  const maxSales = Math.max(
    ...topProducts.map((product) => product.sales),
    1
  );

useEffect(() => {
  const now = new Date();

  const data = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(
      now.getFullYear(),
      now.getMonth() - (5 - index),
      1
    );

    const monthOrders = orders.filter((order) => {
      const orderDate = new Date(order.created_at);

      return (
        order.payment_status === "paid" &&
        orderDate.getMonth() === date.getMonth() &&
        orderDate.getFullYear() === date.getFullYear()
      );
    });

    return {
      label: date.toLocaleDateString("en-IN", {
        month: "short",
      }),
      revenue: monthOrders.reduce(
        (sum, order) => sum + Number(order.total_amount || 0),
        0
      ),
    };
  });

  setMonthlySales(data);
}, [orders]);

  const maxMonthlySales = Math.max(
    ...monthlySales.map((month) => month.revenue),
    1
  );

  const formatMoney = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount || 0);

  const exportCSV = () => {
    const headers = [
      "Order Number",
      "Customer ID",
      "Date",
      "Order Status",
      "Payment Status",
      "Total Amount",
    ];

    const rows = filteredOrders.map((order) => [
      order.order_number,
      order.user_id,
      new Date(order.created_at).toLocaleDateString("en-IN"),
      order.order_status,
      order.payment_status,
      order.total_amount,
    ]);

    const csv = [headers, ...rows]
      .map((row) =>
        row
          .map((value) =>
            `"${String(value ?? "").replace(/"/g, '""')}"`
          )
          .join(",")
      )
      .join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "primecart-orders-report.csv";
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="reports-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">BUSINESS OVERVIEW</span>
          <h1>Reports & Analytics</h1>
          <p>Track your store performance and sales insights.</p>
        </div>

        <div className="heading-actions">
          <button className="refresh-btn" onClick={loadReports}>
            ↻ Refresh
          </button>
          <button className="export-btn" onClick={exportCSV}>
            ↓ Export CSV
          </button>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="toolbar">
        <span>Report Period</span>
        <select value={period} onChange={(e) => setPeriod(e.target.value)}>
          <option value="all">All Time</option>
          <option value="today">Today</option>
          <option value="7days">Last 7 Days</option>
          <option value="30days">Last 30 Days</option>
        </select>
      </div>

      {loading ? (
        <div className="loading">Loading analytics...</div>
      ) : (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-icon gold">₹</div>
              <span>Total Revenue</span>
              <strong>{formatMoney(revenue)}</strong>
              <small>From paid orders in selected period</small>
            </div>

            <div className="stat-card">
              <div className="stat-icon blue">▤</div>
              <span>Total Orders</span>
              <strong>{totalOrders}</strong>
              <small>Orders in selected period</small>
            </div>

            <div className="stat-card">
              <div className="stat-icon green">◉</div>
              <span>Units Sold</span>
              <strong>{unitsSold}</strong>
              <small>Units from paid orders</small>
            </div>

            <div className="stat-card">
              <div className="stat-icon purple">↗</div>
              <span>Average Order Value</span>
              <strong>{formatMoney(averageOrderValue)}</strong>
              <small>Revenue divided by paid orders</small>
            </div>

            <div className="stat-card">
              <div className="stat-icon orange">♙</div>
              <span>Total Customers</span>
              <strong>{customerCount}</strong>
              <small>Registered customer accounts</small>
            </div>

            <div className="stat-card">
              <div className="stat-icon red">!</div>
              <span>Pending Orders</span>
              <strong>{pendingOrders}</strong>
              <small>Awaiting order processing</small>
            </div>
          </div>

          <div className="analytics-grid">
            <section className="report-card">
              <div className="section-heading">
                <div>
                  <h3>Revenue Overview</h3>
                  <p>Paid order revenue for the last six months</p>
                </div>
                <span className="chart-label">MONTHLY</span>
              </div>

              <div className="bar-chart">
                {monthlySales.map((month, index) => (
                  <div className="bar-column" key={index}>
                    <span className="bar-value">
                      {month.revenue >= 1000
                        ? `₹${(month.revenue / 1000).toFixed(1)}k`
                        : `₹${Math.round(month.revenue)}`}
                    </span>
                    <div className="bar-track">
                      <div
                        className="bar-fill"
                        style={{
                          height: `${
                            (month.revenue / maxMonthlySales) * 100
                          }%`,
                        }}
                      />
                    </div>
                    <small>{month.label}</small>
                  </div>
                ))}
              </div>
            </section>

            <section className="report-card">
              <div className="section-heading">
                <div>
                  <h3>Order Status</h3>
                  <p>Order distribution in selected period</p>
                </div>
              </div>

              <div className="status-list">
                {orderStatuses.map((status) => {
                  const count = filteredOrders.filter(
                    (order) => order.order_status === status.key
                  ).length;

                  const percentage =
                    totalOrders > 0 ? (count / totalOrders) * 100 : 0;

                  return (
                    <div className="status-item" key={status.key}>
                      <div className="status-info">
                        <span>
                          <i style={{ background: status.color }} />
                          {status.name}
                        </span>
                        <strong>{count}</strong>
                      </div>

                      <div className="status-track">
                        <div
                          style={{
                            width: `${percentage}%`,
                            background: status.color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          </div>

          <section className="report-card top-products">
            <div className="section-heading">
              <div>
                <h3>Top Selling Products</h3>
                <p>Products ranked by revenue from paid orders</p>
              </div>
            </div>

            {topProducts.length === 0 ||
            topProducts.every((product) => product.quantity === 0) ? (
              <div className="empty-state">No paid product sales yet.</div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Product</th>
                      <th>Units Sold</th>
                      <th>Revenue</th>
                      <th>Stock</th>
                      <th>Performance</th>
                    </tr>
                  </thead>
                  <tbody>
                    {topProducts.map((product) => (
                      <tr key={product.id}>
                        <td className="product-name">{product.name}</td>
                        <td>{product.quantity}</td>
                        <td className="revenue">
                          {formatMoney(product.sales)}
                        </td>
                        <td>{product.stock ?? 0}</td>
                        <td>
                          <div className="performance-track">
                            <div
                              style={{
                                width: `${
                                  (product.sales / maxSales) * 100
                                }%`,
                              }}
                            />
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <div className="bottom-grid">
            <div className="mini-card">
              <span>Cancelled Orders</span>
              <strong>{cancelledOrders}</strong>
            </div>

            <div className="mini-card">
              <span>Paid Orders</span>
              <strong>{paidOrders.length}</strong>
            </div>

            <div className="mini-card">
              <span>Unpaid Orders</span>
              <strong>
                {filteredOrders.filter(
                  (order) => order.payment_status !== "paid"
                ).length}
              </strong>
            </div>
          </div>

          <p className="report-note">
            Revenue is calculated from orders with payment_status = paid.
            Cancelled paid orders are not automatically excluded; refunds
            should be reconciled with your payment gateway before using this
            figure as accounting revenue. Customer count is all registered
            customers, not just customers in the selected period.
          </p>
        </>
      )}

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .reports-page {
          width: 100%;
        }

        .page-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 24px;
        }

        .eyebrow {
          color: #b58b39;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        h1 {
          margin: 8px 0;
          font-size: 27px;
        }

        .page-heading p {
          margin: 0;
          color: #999;
          font-size: 12px;
        }

        .heading-actions {
          display: flex;
          gap: 9px;
        }

        button {
          cursor: pointer;
          font-weight: 700;
        }

        .refresh-btn,
        .export-btn {
          padding: 11px 14px;
          border: none;
          border-radius: 7px;
          font-size: 10px;
        }

        .refresh-btn {
          background: #f4f0e7;
          color: #8c702f;
        }

        .export-btn {
          background: #c39736;
          color: white;
        }

        .toolbar {
          display: flex;
          justify-content: flex-end;
          align-items: center;
          gap: 12px;
          margin-bottom: 18px;
          color: #777;
          font-size: 11px;
        }

        .toolbar select {
          padding: 10px 13px;
          border: 1px solid #e9e4da;
          border-radius: 7px;
          background: white;
          color: #555;
          outline: none;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 14px;
          margin-bottom: 20px;
        }

        .stat-card {
          position: relative;
          min-height: 135px;
          padding: 19px;
          border: 1px solid #eeeae2;
          border-radius: 11px;
          background: white;
        }

        .stat-card > span {
          display: block;
          margin-top: 9px;
          color: #89857d;
          font-size: 11px;
        }

        .stat-card strong {
          display: block;
          margin: 8px 0 5px;
          font-size: 22px;
          color: #292722;
        }

        .stat-card small {
          color: #aaa49a;
          font-size: 9px;
        }

        .stat-icon {
          display: grid;
          place-items: center;
          width: 30px;
          height: 30px;
          border-radius: 8px;
          font-weight: 800;
        }

        .gold { background: #fbf1dc; color: #b4872d; }
        .blue { background: #edf2fc; color: #6285c2; }
        .green { background: #eaf6ed; color: #4a9a64; }
        .purple { background: #f3edfa; color: #9571bd; }
        .orange { background: #fff1e4; color: #cb8843; }
        .red { background: #fff0ee; color: #c66c62; }

        .analytics-grid {
          display: grid;
          grid-template-columns: 1.3fr 1fr;
          gap: 16px;
          margin-bottom: 17px;
        }

        .report-card {
          padding: 21px;
          border: 1px solid #eeeae2;
          border-radius: 11px;
          background: white;
        }

        .section-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          margin-bottom: 22px;
        }

        .section-heading h3 {
          margin: 0 0 6px;
          font-size: 15px;
        }

        .section-heading p {
          margin: 0;
          color: #999;
          font-size: 10px;
        }

        .chart-label {
          padding: 6px 9px;
          border-radius: 5px;
          background: #faf5e9;
          color: #a27b2d;
          font-size: 8px;
          font-weight: 800;
        }

        .bar-chart {
          display: flex;
          align-items: flex-end;
          justify-content: space-around;
          gap: 12px;
          height: 205px;
          padding-top: 10px;
        }

        .bar-column {
          display: flex;
          flex: 1;
          height: 100%;
          flex-direction: column;
          align-items: center;
          justify-content: flex-end;
          gap: 8px;
          min-width: 0;
        }

        .bar-value {
          color: #8d7951;
          font-size: 9px;
          white-space: nowrap;
        }

        .bar-track {
          display: flex;
          align-items: flex-end;
          width: 65%;
          height: 145px;
          overflow: hidden;
          border-radius: 6px 6px 0 0;
          background: #f7f4ed;
        }

        .bar-fill {
          width: 100%;
          min-height: 0;
          border-radius: 6px 6px 0 0;
          background: linear-gradient(180deg, #e3bd6b, #b88b34);
          transition: height 0.3s ease;
        }

        .bar-column small {
          color: #999;
          font-size: 9px;
        }

        .status-list {
          display: flex;
          flex-direction: column;
          gap: 17px;
        }

        .status-info {
          display: flex;
          justify-content: space-between;
          margin-bottom: 7px;
          font-size: 10px;
        }

        .status-info span {
          display: flex;
          align-items: center;
          gap: 7px;
          color: #777;
        }

        .status-info i {
          width: 8px;
          height: 8px;
          border-radius: 50%;
        }

        .status-info strong {
          color: #444;
        }

        .status-track,
        .performance-track {
          height: 6px;
          overflow: hidden;
          border-radius: 20px;
          background: #f2efe8;
        }

        .status-track div,
        .performance-track div {
          height: 100%;
          border-radius: 20px;
        }

        .top-products {
          margin-bottom: 17px;
        }

        .table-wrap {
          overflow-x: auto;
        }

        table {
          width: 100%;
          border-collapse: collapse;
          text-align: left;
        }

        th {
          padding: 12px 10px;
          background: #faf8f3;
          color: #918b80;
          font-size: 9px;
          font-weight: 700;
          white-space: nowrap;
        }

        td {
          padding: 14px 10px;
          border-bottom: 1px solid #f0ede7;
          color: #69645c;
          font-size: 10px;
          white-space: nowrap;
        }

        .product-name {
          color: #39352f;
          font-weight: 700;
        }

        .revenue {
          color: #9b782f;
          font-weight: 700;
        }

        .performance-track {
          width: 90px;
        }

        .performance-track div {
          background: #c39736;
        }

        .bottom-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 14px;
        }

        .mini-card {
          padding: 17px;
          border: 1px solid #eeeae2;
          border-radius: 9px;
          background: white;
        }

        .mini-card span {
          color: #999;
          font-size: 10px;
        }

        .mini-card strong {
          display: block;
          margin-top: 9px;
          color: #39352f;
          font-size: 21px;
        }

        .report-note {
          margin-top: 17px;
          color: #999;
          font-size: 10px;
          line-height: 1.7;
        }

        .empty-state,
        .loading {
          padding: 35px;
          color: #999;
          font-size: 12px;
          text-align: center;
        }

        .error-message {
          margin-bottom: 15px;
          padding: 12px;
          border-radius: 7px;
          background: #fff0ef;
          color: #b33c33;
          font-size: 11px;
        }

        @media(max-width: 900px) {
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .analytics-grid {
            grid-template-columns: 1fr;
          }
        }

        @media(max-width: 600px) {
          .page-heading {
            align-items: flex-start;
            flex-direction: column;
          }

          .heading-actions {
            width: 100%;
          }

          .stats-grid {
            grid-template-columns: 1fr 1fr;
          }

          .stat-card {
            padding: 13px;
          }

          .stat-card strong {
            font-size: 17px;
          }

          .bottom-grid {
            grid-template-columns: 1fr;
          }
        }
      `}</style>
    </div>
  );
}
