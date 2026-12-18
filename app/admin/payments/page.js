
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function PaymentsPage() {
  const supabase = createClient();

  const [orders, setOrders] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedPayment, setSelectedPayment] = useState(null);
  const [error, setError] = useState("");

  const loadPayments = async () => {
    setLoading(true);
    setError("");

    try {
      const [ordersRes, profilesRes] = await Promise.all([
        supabase
          .from("orders")
          .select("*")
          .order("created_at", { ascending: false }),

        supabase
          .from("profiles")
          .select("id, full_name, email, phone"),
      ]);

      if (ordersRes.error) throw ordersRes.error;
      if (profilesRes.error) throw profilesRes.error;

      setOrders(ordersRes.data || []);
      setProfiles(profilesRes.data || []);
    } catch (err) {
      setError(err.message || "Unable to load payment records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayments();
  }, []);

  const getCustomer = (userId) =>
    profiles.find((profile) => profile.id === userId);

  const formatMoney = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 2,
    }).format(Number(amount || 0));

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

  const paidOrders = orders.filter(
    (order) => order.payment_status === "paid"
  );

  const pendingOrders = orders.filter(
    (order) => order.payment_status === "pending"
  );

  const failedOrders = orders.filter(
    (order) => order.payment_status === "failed"
  );

  const refundedOrders = orders.filter(
    (order) => order.payment_status === "refunded"
  );

  const totalRevenue = paidOrders.reduce(
    (sum, order) => sum + Number(order.total_amount || 0),
    0
  );

  const filteredOrders = orders.filter((order) => {
    const customer = getCustomer(order.user_id);
    const term = search.toLowerCase();

    const matchesSearch =
      (order.order_number || "").toLowerCase().includes(term) ||
      (customer?.full_name || "").toLowerCase().includes(term) ||
      (customer?.email || "").toLowerCase().includes(term) ||
      (order.payment_method || "").toLowerCase().includes(term);

    const matchesFilter =
      filter === "all" || order.payment_status === filter;

    return matchesSearch && matchesFilter;
  });

  const getStatusClass = (status) => {
    switch (status) {
      case "paid":
        return "paid";
      case "pending":
        return "pending";
      case "failed":
        return "failed";
      case "refunded":
        return "refunded";
      default:
        return "pending";
    }
  };

  const paymentMethodLabel = (method) => {
    if (!method) return "Not specified";

    const labels = {
      upi: "UPI",
      card: "Credit / Debit Card",
      cod: "Cash on Delivery",
      netbanking: "Net Banking",
      wallet: "Wallet",
    };

    return labels[method.toLowerCase()] || method;
  };

  return (
    <div className="payments-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">FINANCIAL OVERVIEW</span>
          <h1>Payments Management</h1>
          <p>Monitor payment transactions and order collections.</p>
        </div>

        <button className="refresh-btn" onClick={loadPayments}>
          ↻ Refresh
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon gold">₹</div>
          <span>Total Revenue</span>
          <strong>{formatMoney(totalRevenue)}</strong>
          <small>Paid orders only</small>
        </div>

        <div className="stat-card">
          <div className="stat-icon green">✓</div>
          <span>Successful Payments</span>
          <strong>{paidOrders.length}</strong>
          <small>Completed payment records</small>
        </div>

        <div className="stat-card">
          <div className="stat-icon orange">◷</div>
          <span>Pending Payments</span>
          <strong>{pendingOrders.length}</strong>
          <small>Awaiting confirmation</small>
        </div>

        <div className="stat-card">
          <div className="stat-icon red">!</div>
          <span>Failed Payments</span>
          <strong>{failedOrders.length}</strong>
          <small>Unsuccessful payment records</small>
        </div>
      </div>

      <div className="extra-stats">
        <div>
          <span>Refunded Orders</span>
          <strong>{refundedOrders.length}</strong>
        </div>

        <div>
          <span>Refunded Amount</span>
          <strong>
            {formatMoney(
              refundedOrders.reduce(
                (sum, order) => sum + Number(order.total_amount || 0),
                0
              )
            )}
          </strong>
        </div>

        <div>
          <span>Total Transactions</span>
          <strong>{orders.length}</strong>
        </div>
      </div>

      <section className="payments-panel">
        <div className="panel-heading">
          <div>
            <h3>Payment Transactions</h3>
            <p>{filteredOrders.length} records found</p>
          </div>
        </div>

        <div className="filters">
          <input
            type="search"
            placeholder="Search order, customer or payment method..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All Payments</option>
            <option value="paid">Paid</option>
            <option value="pending">Pending</option>
            <option value="failed">Failed</option>
            <option value="refunded">Refunded</option>
          </select>
        </div>

        {loading ? (
          <div className="empty-state">Loading payment records...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="empty-state">
            <span>₹</span>
            <strong>No payment records found</strong>
            <p>Payments will appear here when customers place orders.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>ORDER ID</th>
                  <th>CUSTOMER</th>
                  <th>PAYMENT METHOD</th>
                  <th>AMOUNT</th>
                  <th>PAYMENT STATUS</th>
                  <th>DATE</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => {
                  const customer = getCustomer(order.user_id);

                  return (
                    <tr key={order.id}>
                      <td className="order-id">
                        #{order.order_number || order.id}
                      </td>

                      <td>
                        <div className="customer-cell">
                          <strong>
                            {customer?.full_name || "Customer"}
                          </strong>
                          <small>{customer?.email || "-"}</small>
                        </div>
                      </td>

                      <td>
                        {paymentMethodLabel(order.payment_method)}
                      </td>

                      <td className="amount">
                        {formatMoney(order.total_amount)}
                      </td>

                      <td>
                        <span
                          className={`status ${getStatusClass(
                            order.payment_status
                          )}`}
                        >
                          {order.payment_status || "Unknown"}
                        </span>
                      </td>

                      <td className="date">
                        {formatDate(order.created_at)}
                      </td>

                      <td>
                        <button
                          className="view-btn"
                          onClick={() => setSelectedPayment(order)}
                        >
                          View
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

      {selectedPayment && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedPayment(null)}
        >
          <div
            className="payment-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <span className="eyebrow">TRANSACTION DETAILS</span>
                <h2>Payment Information</h2>
              </div>

              <button
                className="close-btn"
                onClick={() => setSelectedPayment(null)}
              >
                ×
              </button>
            </div>

            <div className="amount-box">
              <small>Order Amount</small>
              <strong>
                {formatMoney(selectedPayment.total_amount)}
              </strong>
              <span
                className={`status ${getStatusClass(
                  selectedPayment.payment_status
                )}`}
              >
                {selectedPayment.payment_status}
              </span>
            </div>

            <div className="details-grid">
              <div>
                <small>Order Number</small>
                <strong>{selectedPayment.order_number}</strong>
              </div>

              <div>
                <small>Customer</small>
                <strong>
                  {getCustomer(selectedPayment.user_id)?.full_name ||
                    "Customer"}
                </strong>
              </div>

              <div>
                <small>Email</small>
                <strong>
                  {getCustomer(selectedPayment.user_id)?.email || "-"}
                </strong>
              </div>

              <div>
                <small>Phone</small>
                <strong>
                  {getCustomer(selectedPayment.user_id)?.phone || "-"}
                </strong>
              </div>

              <div>
                <small>Payment Method</small>
                <strong>
                  {paymentMethodLabel(selectedPayment.payment_method)}
                </strong>
              </div>

              <div>
                <small>Payment Date</small>
                <strong>{formatDate(selectedPayment.created_at)}</strong>
              </div>

              <div>
                <small>Subtotal</small>
                <strong>
                  {formatMoney(selectedPayment.subtotal)}
                </strong>
              </div>

              <div>
                <small>Shipping</small>
                <strong>
                  {formatMoney(selectedPayment.shipping_charge)}
                </strong>
              </div>

              <div>
                <small>Discount</small>
                <strong>
                  {formatMoney(selectedPayment.discount)}
                </strong>
              </div>

              <div>
                <small>Coupon</small>
                <strong>{selectedPayment.coupon_code || "-"}</strong>
              </div>

              <div>
                <small>Order Status</small>
                <strong>{selectedPayment.order_status}</strong>
              </div>
            </div>

            <p className="security-note">
              Payment status is displayed from the order record. It cannot
              be manually changed from this page. Verify payment gateway
              records before marking any payment as paid or refunded.
            </p>

            <button
              className="close-modal-btn"
              onClick={() => setSelectedPayment(null)}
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

        .payments-page {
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
          margin: 8px 0;
          font-size: 27px;
        }

        .page-heading p,
        .panel-heading p {
          margin: 0;
          color: #999;
          font-size: 12px;
        }

        button {
          cursor: pointer;
        }

        .refresh-btn {
          padding: 12px 16px;
          border: none;
          border-radius: 8px;
          background: #c39736;
          color: white;
          font-size: 11px;
          font-weight: 700;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 14px;
          margin-bottom: 15px;
        }

        .stat-card {
          padding: 19px;
          border: 1px solid #eeeae2;
          border-radius: 11px;
          background: white;
        }

        .stat-icon {
          display: grid;
          place-items: center;
          width: 32px;
          height: 32px;
          border-radius: 8px;
          font-size: 17px;
          font-weight: 800;
        }

        .gold {
          background: #fbf1dc;
          color: #b4872d;
        }

        .green {
          background: #eaf6ed;
          color: #4a9a64;
        }

        .orange {
          background: #fff1e4;
          color: #cb8843;
        }

        .red {
          background: #fff0ee;
          color: #c66c62;
        }

        .stat-card > span {
          display: block;
          margin-top: 13px;
          color: #89857d;
          font-size: 11px;
        }

        .stat-card strong {
          display: block;
          margin: 8px 0 5px;
          font-size: 22px;
        }

        .stat-card small {
          color: #aaa49a;
          font-size: 10px;
        }

        .extra-stats {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 12px;
          margin-bottom: 20px;
        }

        .extra-stats div {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          padding: 15px;
          border: 1px solid #eeeae2;
          border-radius: 9px;
          background: white;
        }

        .extra-stats span {
          color: #89857d;
          font-size: 10px;
        }

        .extra-stats strong {
          color: #403a30;
          font-size: 15px;
        }

        .payments-panel {
          padding: 21px;
          border: 1px solid #eeeae2;
          border-radius: 12px;
          background: white;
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
          padding: 0 12px;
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
          min-width: 150px;
        }

        .table-wrap {
          overflow-x: auto;
        }

        table {
          width: 100%;
          min-width: 850px;
          border-collapse: collapse;
          text-align: left;
        }

        th {
          padding: 13px 11px;
          background: #faf8f3;
          color: #938b7d;
          font-size: 9px;
          letter-spacing: 0.5px;
          white-space: nowrap;
        }

        td {
          padding: 14px 11px;
          border-bottom: 1px solid #f0ede7;
          color: #68635b;
          font-size: 10px;
        }

        .order-id {
          color: #a27b2d;
          font-weight: 800;
        }

        .customer-cell strong,
        .customer-cell small {
          display: block;
        }

        .customer-cell strong {
          color: #39352f;
          font-size: 10px;
        }

        .customer-cell small {
          margin-top: 4px;
          color: #aaa;
          font-size: 9px;
        }

        .amount {
          color: #987127;
          font-weight: 800;
        }

        .date {
          white-space: nowrap;
        }

        .status {
          display: inline-block;
          padding: 6px 9px;
          border-radius: 20px;
          font-size: 9px;
          font-weight: 700;
          text-transform: capitalize;
        }

        .status.paid {
          background: #eaf7ed;
          color: #398451;
        }

        .status.pending {
          background: #fff5e7;
          color: #b27b26;
        }

        .status.failed {
          background: #fff0ef;
          color: #bd5147;
        }

        .status.refunded {
          background: #f1edfa;
          color: #8062ad;
        }

        .view-btn {
          padding: 8px 11px;
          border: 1px solid #eadfc7;
          border-radius: 6px;
          background: #fbf7ed;
          color: #987127;
          font-size: 10px;
          font-weight: 700;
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
          color: #c39736;
          font-size: 30px;
        }

        .empty-state strong {
          color: #444;
        }

        .empty-state p {
          margin: 0;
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

        .payment-modal {
          width: 100%;
          max-width: 570px;
          max-height: 90vh;
          overflow-y: auto;
          padding: 24px;
          border-radius: 14px;
          background: white;
          box-shadow: 0 20px 70px rgba(0,0,0,0.15);
        }

        .modal-heading {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
        }

        .modal-heading h2 {
          margin: 7px 0 0;
          font-size: 20px;
        }

        .close-btn {
          width: 32px;
          height: 32px;
          border: none;
          border-radius: 7px;
          background: #f5f2eb;
          color: #777;
          font-size: 21px;
        }

        .amount-box {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          padding: 20px;
          border-radius: 9px;
          background: #faf8f3;
        }

        .amount-box small {
          color: #999;
          font-size: 10px;
        }

        .amount-box strong {
          color: #987127;
          font-size: 27px;
        }

        .details-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 17px;
          padding: 20px 0;
        }

        .details-grid small {
          display: block;
          margin-bottom: 6px;
          color: #999;
          font-size: 10px;
        }

        .details-grid strong {
          color: #45413a;
          font-size: 11px;
          overflow-wrap: anywhere;
        }

        .security-note {
          padding: 12px;
          border-radius: 7px;
          background: #fff7e9;
          color: #94732e;
          font-size: 10px;
          line-height: 1.7;
        }

        .close-modal-btn {
          width: 100%;
          padding: 12px;
          margin-top: 8px;
          border: none;
          border-radius: 7px;
          background: #c39736;
          color: white;
          font-size: 11px;
          font-weight: 700;
        }

        .error-message {
          padding: 12px;
          margin-bottom: 15px;
          border-radius: 7px;
          background: #fff0ef;
          color: #b33c33;
          font-size: 11px;
        }

        @media(max-width: 950px) {
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }
        }

        @media(max-width: 600px) {
          .page-heading {
            align-items: flex-start;
            flex-direction: column;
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

          .extra-stats {
            grid-template-columns: 1fr;
          }

          .filters {
            flex-direction: column;
          }

          .filters input,
          .filters select {
            width: 100%;
          }

          .details-grid {
            grid-template-columns: 1fr;
          }

          .payment-modal {
            padding: 18px;
          }
        }
      `}</style>
    </div>
  );
}
