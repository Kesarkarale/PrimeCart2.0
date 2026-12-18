
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "delivered",
  "cancelled",
];

const PAYMENT_STATUSES = ["pending", "paid", "failed", "refunded"];

export default function OrdersPage() {
  const supabase = createClient();

  const [orders, setOrders] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [orderItems, setOrderItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadOrders = async () => {
    setLoading(true);
    setError("");

    try {
      const [ordersResult, profilesResult, itemsResult] =
        await Promise.all([
          supabase
            .from("orders")
            .select("*")
            .order("created_at", { ascending: false }),

          supabase
            .from("profiles")
            .select("id, full_name, email, phone"),

          supabase
            .from("order_items")
            .select("*"),
        ]);

      if (ordersResult.error) throw ordersResult.error;
      if (profilesResult.error) throw profilesResult.error;
      if (itemsResult.error) throw itemsResult.error;

      setOrders(ordersResult.data || []);
      setProfiles(profilesResult.data || []);
      setOrderItems(itemsResult.data || []);
    } catch (err) {
      setError(err.message || "Unable to load orders.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadOrders();
  }, []);

  const getCustomer = (userId) =>
    profiles.find((profile) => profile.id === userId);

  const getItems = (orderId) =>
    orderItems.filter((item) => item.order_id === orderId);

  const formatDate = (date) =>
    date
      ? new Date(date).toLocaleString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        })
      : "-";

  const formatMoney = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const updateOrderStatus = async (order, newStatus) => {
    if (!ORDER_STATUSES.includes(newStatus)) return;

    if (
      newStatus === "delivered" &&
      order.payment_status !== "paid"
    ) {
      const confirmed = window.confirm(
        "This order is not marked as paid. Do you still want to mark it as delivered?"
      );

      if (!confirmed) return;
    }

    setUpdating(true);
    setError("");
    setMessage("");

    try {
      const { error: updateError } = await supabase
        .from("orders")
        .update({ order_status: newStatus })
        .eq("id", order.id);

      if (updateError) throw updateError;

      setMessage(`Order ${order.order_number} updated successfully.`);

      setSelectedOrder((previous) =>
        previous && previous.id === order.id
          ? { ...previous, order_status: newStatus }
          : previous
      );

      await loadOrders();
    } catch (err) {
      setError(err.message || "Unable to update order status.");
    } finally {
      setUpdating(false);
    }
  };

  const filteredOrders = orders.filter((order) => {
    const customer = getCustomer(order.user_id);

    const searchText = search.toLowerCase();

    const matchesSearch =
      (order.order_number || "").toLowerCase().includes(searchText) ||
      (customer?.full_name || "").toLowerCase().includes(searchText) ||
      (customer?.email || "").toLowerCase().includes(searchText) ||
      (customer?.phone || "").toLowerCase().includes(searchText);

    const matchesStatus =
      statusFilter === "all" ||
      order.order_status === statusFilter;

    const matchesPayment =
      paymentFilter === "all" ||
      order.payment_status === paymentFilter;

    return matchesSearch && matchesStatus && matchesPayment;
  });

  const totalRevenue = orders
    .filter((order) => order.payment_status === "paid")
    .reduce(
      (total, order) => total + Number(order.total_amount || 0),
      0
    );

  const pendingCount = orders.filter(
    (order) => order.order_status === "pending"
  ).length;

  const deliveredCount = orders.filter(
    (order) => order.order_status === "delivered"
  ).length;

  const getStatusClass = (status) => {
    switch (status) {
      case "delivered":
      case "paid":
        return "green";
      case "confirmed":
      case "processing":
        return "blue";
      case "shipped":
        return "purple";
      case "cancelled":
      case "failed":
      case "refunded":
        return "red";
      default:
        return "orange";
    }
  };

  return (
    <div className="orders-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">SALES MANAGEMENT</span>
          <h1>Orders</h1>
          <p>Track customer orders, payments and deliveries.</p>
        </div>

        <button className="refresh-btn" onClick={loadOrders}>
          ↻ Refresh Orders
        </button>
      </div>

      {message && (
        <div className="success-message">
          ✓ {message}
          <button onClick={() => setMessage("")}>×</button>
        </div>
      )}

      {error && (
        <div className="error-message">
          {error}
          <button onClick={() => setError("")}>×</button>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <span>Total Orders</span>
          <strong>{orders.length}</strong>
          <small>All customer orders</small>
        </div>

        <div className="stat-card">
          <span>Pending Orders</span>
          <strong>{pendingCount}</strong>
          <small>Awaiting processing</small>
        </div>

        <div className="stat-card">
          <span>Delivered Orders</span>
          <strong>{deliveredCount}</strong>
          <small>Successfully delivered</small>
        </div>

        <div className="stat-card">
          <span>Paid Revenue</span>
          <strong>{formatMoney(totalRevenue)}</strong>
          <small>From paid orders only</small>
        </div>
      </div>

      <section className="orders-panel">
        <div className="panel-heading">
          <div>
            <h3>All Orders</h3>
            <p>{filteredOrders.length} orders found</p>
          </div>
        </div>

        <div className="filters">
          <input
            type="search"
            placeholder="Search order, customer, email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="all">All Order Status</option>
            {ORDER_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>

          <select
            value={paymentFilter}
            onChange={(e) => setPaymentFilter(e.target.value)}
          >
            <option value="all">All Payments</option>
            {PAYMENT_STATUSES.map((status) => (
              <option key={status} value={status}>
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <div className="empty-state">Loading orders...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="empty-state">
            <span>▤</span>
            <strong>No orders found</strong>
            <p>Orders will appear here when customers place them.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ORDER</th>
                  <th>CUSTOMER</th>
                  <th>DATE</th>
                  <th>AMOUNT</th>
                  <th>PAYMENT</th>
                  <th>ORDER STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => {
                  const customer = getCustomer(order.user_id);

                  return (
                    <tr key={order.id}>
                      <td>
                        <strong className="order-number">
                          {order.order_number || "N/A"}
                        </strong>
                        <small>
                          {getItems(order.id).length} item(s)
                        </small>
                      </td>

                      <td>
                        <strong>{customer?.full_name || "Customer"}</strong>
                        <small>{customer?.email || order.user_id}</small>
                      </td>

                      <td>{formatDate(order.created_at)}</td>

                      <td className="amount">
                        {formatMoney(order.total_amount)}
                      </td>

                      <td>
                        <span
                          className={`status-badge ${getStatusClass(
                            order.payment_status
                          )}`}
                        >
                          {order.payment_status || "pending"}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`status-badge ${getStatusClass(
                            order.order_status
                          )}`}
                        >
                          {order.order_status || "pending"}
                        </span>
                      </td>

                      <td>
                        <button
                          className="view-btn"
                          onClick={() => setSelectedOrder(order)}
                        >
                          View Details
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {selectedOrder && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedOrder(null)}
        >
          <div
            className="order-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <span className="eyebrow">ORDER DETAILS</span>
                <h2>{selectedOrder.order_number}</h2>
                <p>{formatDate(selectedOrder.created_at)}</p>
              </div>

              <button
                className="close-btn"
                onClick={() => setSelectedOrder(null)}
              >
                ×
              </button>
            </div>

            <div className="detail-section">
              <h3>Customer Information</h3>

              <div className="detail-grid">
                <div>
                  <small>Customer Name</small>
                  <strong>
                    {getCustomer(selectedOrder.user_id)?.full_name ||
                      "Customer"}
                  </strong>
                </div>

                <div>
                  <small>Email</small>
                  <strong>
                    {getCustomer(selectedOrder.user_id)?.email || "-"}
                  </strong>
                </div>

                <div>
                  <small>Phone</small>
                  <strong>
                    {getCustomer(selectedOrder.user_id)?.phone || "-"}
                  </strong>
                </div>

                <div>
                  <small>Payment Method</small>
                  <strong>{selectedOrder.payment_method || "-"}</strong>
                </div>
              </div>
            </div>

            <div className="detail-section">
              <h3>Ordered Products</h3>

              {getItems(selectedOrder.id).length === 0 ? (
                <p className="muted">No order items found.</p>
              ) : (
                <div className="items-list">
                  {getItems(selectedOrder.id).map((item) => (
                    <div className="item-row" key={item.id}>
                      {item.product_image ? (
                        <img
                          src={item.product_image}
                          alt={item.product_name}
                        />
                      ) : (
                        <div className="item-placeholder">◈</div>
                      )}

                      <div className="item-info">
                        <strong>{item.product_name}</strong>
                        <small>Quantity: {item.quantity}</small>
                      </div>

                      <strong>
                        {formatMoney(
                          Number(item.price) * Number(item.quantity)
                        )}
                      </strong>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="detail-section">
              <h3>Order Summary</h3>

              <div className="price-row">
                <span>Subtotal</span>
                <strong>{formatMoney(selectedOrder.subtotal)}</strong>
              </div>

              <div className="price-row">
                <span>Shipping</span>
                <strong>
                  {formatMoney(selectedOrder.shipping_charge)}
                </strong>
              </div>

              <div className="price-row">
                <span>Discount</span>
                <strong>
                  -{formatMoney(selectedOrder.discount)}
                </strong>
              </div>

              {selectedOrder.coupon_code && (
                <div className="price-row">
                  <span>Coupon</span>
                  <strong>{selectedOrder.coupon_code}</strong>
                </div>
              )}

              <div className="price-row total-row">
                <span>Total Amount</span>
                <strong>{formatMoney(selectedOrder.total_amount)}</strong>
              </div>
            </div>

            <div className="detail-section">
              <h3>Update Order Status</h3>

              <select
                className="status-select"
                value={selectedOrder.order_status || "pending"}
                onChange={(e) =>
                  updateOrderStatus(selectedOrder, e.target.value)
                }
                disabled={updating}
              >
                {ORDER_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </select>

              <p className="muted">
                Payment status:{" "}
                <strong>{selectedOrder.payment_status || "pending"}</strong>
              </p>
            </div>

            <button
              className="modal-close-btn"
              onClick={() => setSelectedOrder(null)}
            >
              Close Details
            </button>
          </div>
        </div>
      )}

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .orders-page {
          width: 100%;
        }

        .page-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 25px;
        }

        .eyebrow {
          color: #b58b39;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: 1.5px;
        }

        .page-heading h1 {
          font-size: 27px;
          margin: 8px 0;
        }

        .page-heading p,
        .panel-heading p {
          color: #999;
          font-size: 12px;
          margin: 0;
        }

        .refresh-btn {
          background: #c39736;
          color: white;
          border: none;
          border-radius: 8px;
          padding: 12px 16px;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 15px;
          margin-bottom: 22px;
        }

        .stat-card {
          padding: 19px;
          border: 1px solid #eeeae2;
          border-radius: 11px;
          background: white;
        }

        .stat-card span,
        .stat-card small {
          display: block;
          color: #89857d;
          font-size: 11px;
        }

        .stat-card strong {
          display: block;
          margin: 10px 0 6px;
          font-size: 24px;
          overflow-wrap: anywhere;
        }

        .stat-card small {
          color: #aaa49a;
          font-size: 10px;
        }

        .orders-panel {
          background: white;
          border: 1px solid #eeeae2;
          border-radius: 12px;
          padding: 21px;
        }

        .panel-heading {
          margin-bottom: 18px;
        }

        .panel-heading h3 {
          margin: 0 0 6px;
          font-size: 16px;
        }

        .filters {
          display: flex;
          gap: 10px;
          margin-bottom: 20px;
        }

        .filters input,
        .filters select {
          height: 40px;
          padding: 0 11px;
          border: 1px solid #e9e4da;
          border-radius: 7px;
          outline: none;
          background: white;
          color: #555;
          font-size: 11px;
        }

        .filters input {
          flex: 1;
          min-width: 150px;
        }

        .filters select {
          min-width: 145px;
        }

        .table-wrap {
          width: 100%;
          overflow-x: auto;
        }

        table {
          width: 100%;
          min-width: 900px;
          border-collapse: collapse;
          text-align: left;
        }

        th {
          padding: 13px 12px;
          background: #faf8f3;
          color: #928a7b;
          font-size: 9px;
          letter-spacing: 0.7px;
          white-space: nowrap;
        }

        td {
          padding: 15px 12px;
          border-bottom: 1px solid #f0ede7;
          color: #625e56;
          font-size: 11px;
          white-space: nowrap;
        }

        td strong {
          display: block;
          color: #38352f;
          font-size: 11px;
        }

        td small {
          display: block;
          max-width: 180px;
          overflow: hidden;
          text-overflow: ellipsis;
          color: #aaa;
          font-size: 9px;
          margin-top: 5px;
        }

        .order-number {
          color: #a77d27 !important;
        }

        .amount {
          color: #39352d;
          font-weight: 700;
        }

        .status-badge {
          display: inline-block;
          padding: 6px 9px;
          border-radius: 20px;
          font-size: 9px;
          font-weight: 700;
          text-transform: capitalize;
        }

        .green {
          background: #eaf7ed;
          color: #398451;
        }

        .blue {
          background: #edf4ff;
          color: #4277bb;
        }

        .purple {
          background: #f3edff;
          color: #815ab7;
        }

        .red {
          background: #fff0ef;
          color: #bd5147;
        }

        .orange {
          background: #fff5e7;
          color: #b27b26;
        }

        .view-btn {
          border: 1px solid #eadfc7;
          background: #fbf7ed;
          color: #987127;
          border-radius: 6px;
          padding: 8px 10px;
          font-size: 10px;
          font-weight: 700;
          cursor: pointer;
        }

        .empty-state {
          min-height: 180px;
          display: flex;
          flex-direction: column;
          justify-content: center;
          align-items: center;
          gap: 9px;
          color: #999;
          font-size: 12px;
          text-align: center;
        }

        .empty-state span {
          font-size: 30px;
          color: #c39736;
        }

        .empty-state strong {
          color: #444;
        }

        .empty-state p {
          margin: 0;
        }

        .success-message,
        .error-message {
          padding: 12px 14px;
          margin-bottom: 17px;
          border-radius: 8px;
          font-size: 12px;
          display: flex;
          justify-content: space-between;
          gap: 10px;
        }

        .success-message {
          color: #247a45;
          background: #effaf2;
          border: 1px solid #c9ebd2;
        }

        .error-message {
          color: #b33c33;
          background: #fff0ef;
          border: 1px solid #ffd3ce;
        }

        .success-message button,
        .error-message button {
          border: none;
          background: transparent;
          color: inherit;
          font-size: 17px;
          cursor: pointer;
        }

        .modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 100;
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 18px;
          background: rgba(28,25,19,0.5);
        }

        .order-modal {
          width: 100%;
          max-width: 650px;
          max-height: 90vh;
          overflow-y: auto;
          padding: 25px;
          border-radius: 14px;
          background: white;
          box-shadow: 0 20px 70px rgba(0,0,0,0.15);
        }

        .modal-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          padding-bottom: 18px;
          border-bottom: 1px solid #eeeae2;
        }

        .modal-heading h2 {
          font-size: 20px;
          margin: 8px 0 5px;
        }

        .modal-heading p {
          color: #999;
          font-size: 11px;
          margin: 0;
        }

        .close-btn {
          width: 33px;
          height: 33px;
          border: none;
          border-radius: 7px;
          background: #f5f2eb;
          color: #777;
          font-size: 21px;
          cursor: pointer;
        }

        .detail-section {
          padding: 19px 0;
          border-bottom: 1px solid #eeeae2;
        }

        .detail-section h3 {
          margin: 0 0 15px;
          font-size: 13px;
          color: #39352f;
        }

        .detail-grid {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 16px;
        }

        .detail-grid small {
          display: block;
          margin-bottom: 6px;
          color: #999;
          font-size: 10px;
        }

        .detail-grid strong {
          display: block;
          overflow-wrap: anywhere;
          color: #45413a;
          font-size: 11px;
        }

        .items-list {
          display: flex;
          flex-direction: column;
          gap: 13px;
        }

        .item-row {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .item-row img,
        .item-placeholder {
          width: 48px;
          height: 48px;
          flex-shrink: 0;
          object-fit: cover;
          border-radius: 7px;
          background: #f8f4eb;
        }

        .item-placeholder {
          display: grid;
          place-items: center;
          color: #c39736;
          font-size: 22px;
        }

        .item-info {
          flex: 1;
          min-width: 0;
        }

        .item-info strong {
          display: block;
          overflow: hidden;
          text-overflow: ellipsis;
          color: #45413a;
          font-size: 11px;
        }

        .item-info small {
          display: block;
          margin-top: 5px;
          color: #999;
          font-size: 10px;
        }

        .item-row > strong {
          color: #45413a;
          font-size: 11px;
        }

        .price-row {
          display: flex;
          justify-content: space-between;
          gap: 12px;
          margin: 11px 0;
          color: #89857d;
          font-size: 11px;
        }

        .price-row strong {
          color: #45413a;
        }

        .total-row {
          border-top: 1px solid #eeeae2;
          padding-top: 13px;
          margin-top: 14px;
          color: #39352f;
          font-weight: 700;
        }

        .total-row strong {
          color: #a77d27;
          font-size: 16px;
        }

        .status-select {
          width: 100%;
          height: 42px;
          padding: 0 12px;
          border: 1px solid #e9dfc9;
          border-radius: 7px;
          background: #fffdf9;
          color: #72571f;
          font-size: 12px;
          outline: none;
        }

        .status-select:disabled {
          opacity: 0.6;
        }

        .muted {
          color: #999;
          font-size: 10px;
        }

        .modal-close-btn {
          width: 100%;
          margin-top: 18px;
          padding: 12px;
          border: none;
          border-radius: 7px;
          background: #c39736;
          color: white;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        @media(max-width: 950px) {
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media(max-width: 650px) {
          .page-heading {
            align-items: flex-start;
            flex-direction: column;
          }

          .filters {
            flex-direction: column;
          }

          .filters input,
          .filters select {
            width: 100%;
          }

          .detail-grid {
            grid-template-columns: 1fr;
          }

          .order-modal {
            padding: 18px;
          }
        }
      `}</style>
    </div>
  );
}
