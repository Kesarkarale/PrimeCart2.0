
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function CustomersPage() {
  const supabase = createClient();

  const [customers, setCustomers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [error, setError] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [profilesResult, ordersResult] = await Promise.all([
        supabase
          .from("profiles")
          .select("id, full_name, email, phone, role, created_at")
          .eq("role", "customer")
          .order("created_at", { ascending: false }),

        supabase
          .from("orders")
          .select("id, user_id, order_number, total_amount, order_status, payment_status, created_at")
          .order("created_at", { ascending: false }),
      ]);

      if (profilesResult.error) throw profilesResult.error;
      if (ordersResult.error) throw ordersResult.error;

      setCustomers(profilesResult.data || []);
      setOrders(ordersResult.data || []);
    } catch (err) {
      setError(err.message || "Unable to load customers.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getCustomerOrders = (customerId) =>
    orders.filter((order) => order.user_id === customerId);

  const getPaidTotal = (customerId) =>
    getCustomerOrders(customerId)
      .filter((order) => order.payment_status === "paid")
      .reduce(
        (total, order) => total + Number(order.total_amount || 0),
        0
      );

  const formatMoney = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const formatDate = (date) =>
    date
      ? new Date(date).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "-";

  const filteredCustomers = customers.filter((customer) => {
    const term = search.toLowerCase();

    return (
      (customer.full_name || "").toLowerCase().includes(term) ||
      (customer.email || "").toLowerCase().includes(term) ||
      (customer.phone || "").toLowerCase().includes(term)
    );
  });

  const totalPaidRevenue = orders
    .filter((order) => order.payment_status === "paid")
    .reduce(
      (total, order) => total + Number(order.total_amount || 0),
      0
    );

  const activeCustomers = customers.filter((customer) =>
    getCustomerOrders(customer.id).length > 0
  ).length;

  return (
    <div className="customers-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">CUSTOMER MANAGEMENT</span>
          <h1>Customers</h1>
          <p>Manage your registered customers and their purchase history.</p>
        </div>

        <button className="refresh-btn" onClick={loadData}>
          ↻ Refresh
        </button>
      </div>

      {error && (
        <div className="error-message">
          {error}
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">♙</div>
          <span>Total Customers</span>
          <strong>{customers.length}</strong>
          <small>Registered customer accounts</small>
        </div>

        <div className="stat-card">
          <div className="stat-icon">▣</div>
          <span>Customers With Orders</span>
          <strong>{activeCustomers}</strong>
          <small>Customers who placed orders</small>
        </div>

        <div className="stat-card">
          <div className="stat-icon">₹</div>
          <span>Paid Revenue</span>
          <strong>{formatMoney(totalPaidRevenue)}</strong>
          <small>Revenue from paid orders</small>
        </div>
      </div>

      <section className="customers-panel">
        <div className="panel-heading">
          <div>
            <h3>All Customers</h3>
            <p>{filteredCustomers.length} customers found</p>
          </div>
        </div>

        <div className="search-box">
          <span>⌕</span>
          <input
            type="search"
            placeholder="Search by name, email or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <div className="empty-state">Loading customers...</div>
        ) : filteredCustomers.length === 0 ? (
          <div className="empty-state">
            <span>♙</span>
            <strong>No customers found</strong>
            <p>Registered customers will appear here.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>CUSTOMER</th>
                  <th>PHONE</th>
                  <th>JOINED DATE</th>
                  <th>TOTAL ORDERS</th>
                  <th>PAID AMOUNT</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {filteredCustomers.map((customer) => {
                  const customerOrders = getCustomerOrders(customer.id);

                  return (
                    <tr key={customer.id}>
                      <td>
                        <div className="customer-info">
                          <div className="avatar">
                            {(customer.full_name || "C")
                              .charAt(0)
                              .toUpperCase()}
                          </div>

                          <div>
                            <strong>
                              {customer.full_name || "Customer"}
                            </strong>
                            <small>{customer.email}</small>
                          </div>
                        </div>
                      </td>

                      <td>{customer.phone || "-"}</td>

                      <td>{formatDate(customer.created_at)}</td>

                      <td>
                        <span className="order-count">
                          {customerOrders.length}
                        </span>
                      </td>

                      <td className="amount">
                        {formatMoney(getPaidTotal(customer.id))}
                      </td>

                      <td>
                        <button
                          className="view-btn"
                          onClick={() => setSelectedCustomer(customer)}
                        >
                          View Profile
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

      {selectedCustomer && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedCustomer(null)}
        >
          <div
            className="customer-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-heading">
              <div className="profile-avatar">
                {(selectedCustomer.full_name || "C")
                  .charAt(0)
                  .toUpperCase()}
              </div>

              <div className="profile-heading-text">
                <h2>{selectedCustomer.full_name || "Customer"}</h2>
                <p>{selectedCustomer.email}</p>
                <span className="customer-tag">CUSTOMER ACCOUNT</span>
              </div>

              <button
                className="close-btn"
                onClick={() => setSelectedCustomer(null)}
              >
                ×
              </button>
            </div>

            <div className="profile-details">
              <div>
                <small>Full Name</small>
                <strong>{selectedCustomer.full_name || "-"}</strong>
              </div>

              <div>
                <small>Email Address</small>
                <strong>{selectedCustomer.email || "-"}</strong>
              </div>

              <div>
                <small>Phone Number</small>
                <strong>{selectedCustomer.phone || "-"}</strong>
              </div>

              <div>
                <small>Registration Date</small>
                <strong>{formatDate(selectedCustomer.created_at)}</strong>
              </div>
            </div>

            <div className="customer-summary">
              <div>
                <span>Total Orders</span>
                <strong>
                  {getCustomerOrders(selectedCustomer.id).length}
                </strong>
              </div>

              <div>
                <span>Paid Amount</span>
                <strong>
                  {formatMoney(getPaidTotal(selectedCustomer.id))}
                </strong>
              </div>
            </div>

            <div className="history-section">
              <h3>Order History</h3>

              {getCustomerOrders(selectedCustomer.id).length === 0 ? (
                <p className="muted">This customer has not placed any orders yet.</p>
              ) : (
                <div className="history-list">
                  {getCustomerOrders(selectedCustomer.id).map((order) => (
                    <div className="history-item" key={order.id}>
                      <div>
                        <strong>{order.order_number || "Order"}</strong>
                        <small>{formatDate(order.created_at)}</small>
                      </div>

                      <div className="history-right">
                        <strong>{formatMoney(order.total_amount)}</strong>
                        <span className={`status ${order.order_status}`}>
                          {order.order_status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <button
              className="close-modal-btn"
              onClick={() => setSelectedCustomer(null)}
            >
              Close Profile
            </button>
          </div>
        </div>
      )}

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .customers-page {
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

        .refresh-btn {
          padding: 12px 17px;
          border: none;
          border-radius: 8px;
          background: #c39736;
          color: white;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        .stats-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 15px;
          margin-bottom: 22px;
        }

        .stat-card {
          position: relative;
          padding: 20px;
          border: 1px solid #eeeae2;
          border-radius: 11px;
          background: white;
        }

        .stat-icon {
          display: grid;
          place-items: center;
          width: 35px;
          height: 35px;
          margin-bottom: 13px;
          border-radius: 9px;
          background: #fbf4e5;
          color: #b58b39;
          font-size: 19px;
        }

        .stat-card span,
        .stat-card small {
          display: block;
          color: #89857d;
          font-size: 11px;
        }

        .stat-card strong {
          display: block;
          margin: 9px 0 5px;
          font-size: 23px;
          overflow-wrap: anywhere;
        }

        .stat-card small {
          color: #aaa49a;
          font-size: 10px;
        }

        .customers-panel {
          padding: 21px;
          border: 1px solid #eeeae2;
          border-radius: 12px;
          background: white;
        }

        .panel-heading {
          margin-bottom: 17px;
        }

        .panel-heading h3 {
          margin: 0 0 6px;
          font-size: 16px;
        }

        .search-box {
          display: flex;
          align-items: center;
          gap: 10px;
          max-width: 430px;
          height: 42px;
          margin-bottom: 20px;
          padding: 0 12px;
          border: 1px solid #e9e4da;
          border-radius: 7px;
          color: #b58b39;
        }

        .search-box span {
          font-size: 22px;
        }

        .search-box input {
          width: 100%;
          border: none;
          outline: none;
          color: #444;
          font-size: 11px;
        }

        .table-wrap {
          width: 100%;
          overflow-x: auto;
        }

        table {
          width: 100%;
          min-width: 800px;
          border-collapse: collapse;
          text-align: left;
        }

        th {
          padding: 13px;
          background: #faf8f3;
          color: #928a7b;
          font-size: 9px;
          letter-spacing: 0.7px;
        }

        td {
          padding: 15px 13px;
          border-bottom: 1px solid #f0ede7;
          color: #625e56;
          font-size: 11px;
          white-space: nowrap;
        }

        .customer-info {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .avatar {
          display: grid;
          place-items: center;
          width: 35px;
          height: 35px;
          flex-shrink: 0;
          border-radius: 50%;
          background: #fbf1d9;
          color: #a67c28;
          font-weight: 800;
        }

        td strong {
          display: block;
          color: #39352f;
          font-size: 11px;
        }

        td small {
          display: block;
          margin-top: 4px;
          color: #aaa;
          font-size: 9px;
        }

        .order-count {
          display: inline-block;
          padding: 5px 10px;
          border-radius: 15px;
          background: #f8f2e6;
          color: #a67c28;
          font-weight: 700;
        }

        .amount {
          color: #987127;
          font-weight: 700;
        }

        .view-btn {
          padding: 8px 11px;
          border: 1px solid #eadfc7;
          border-radius: 6px;
          background: #fbf7ed;
          color: #987127;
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

        .error-message {
          margin-bottom: 16px;
          padding: 12px;
          border-radius: 8px;
          background: #fff0ef;
          color: #b33c33;
          font-size: 12px;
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

        .customer-modal {
          width: 100%;
          max-width: 620px;
          max-height: 90vh;
          overflow-y: auto;
          padding: 24px;
          border-radius: 14px;
          background: white;
          box-shadow: 0 20px 70px rgba(0,0,0,0.15);
        }

        .modal-heading {
          display: flex;
          align-items: center;
          gap: 13px;
          padding-bottom: 20px;
          border-bottom: 1px solid #eeeae2;
        }

        .profile-avatar {
          display: grid;
          place-items: center;
          width: 55px;
          height: 55px;
          flex-shrink: 0;
          border-radius: 50%;
          background: #fbf1d9;
          color: #a67c28;
          font-size: 22px;
          font-weight: 800;
        }

        .profile-heading-text {
          flex: 1;
          min-width: 0;
        }

        .profile-heading-text h2 {
          margin: 0 0 5px;
          font-size: 17px;
          overflow-wrap: anywhere;
        }

        .profile-heading-text p {
          margin: 0 0 8px;
          color: #999;
          font-size: 10px;
          overflow-wrap: anywhere;
        }

        .customer-tag {
          color: #a67c28;
          font-size: 9px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .close-btn {
          width: 32px;
          height: 32px;
          border: none;
          border-radius: 7px;
          background: #f5f2eb;
          color: #777;
          font-size: 21px;
          cursor: pointer;
        }

        .profile-details {
          display: grid;
          grid-template-columns: repeat(2, 1fr);
          gap: 17px;
          padding: 20px 0;
          border-bottom: 1px solid #eeeae2;
        }

        .profile-details small {
          display: block;
          margin-bottom: 6px;
          color: #999;
          font-size: 10px;
        }

        .profile-details strong {
          display: block;
          color: #45413a;
          font-size: 11px;
          overflow-wrap: anywhere;
        }

        .customer-summary {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 12px;
          padding: 17px 0;
        }

        .customer-summary div {
          padding: 14px;
          border-radius: 8px;
          background: #faf8f3;
        }

        .customer-summary span {
          display: block;
          color: #999;
          font-size: 10px;
        }

        .customer-summary strong {
          display: block;
          margin-top: 8px;
          color: #a67c28;
          font-size: 17px;
          overflow-wrap: anywhere;
        }

        .history-section {
          padding-top: 15px;
          border-top: 1px solid #eeeae2;
        }

        .history-section h3 {
          margin: 0 0 15px;
          font-size: 13px;
        }

        .history-list {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .history-item {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          padding: 12px;
          border: 1px solid #f0ede7;
          border-radius: 8px;
        }

        .history-item strong {
          display: block;
          color: #45413a;
          font-size: 11px;
        }

        .history-item small {
          display: block;
          margin-top: 5px;
          color: #999;
          font-size: 9px;
        }

        .history-right {
          text-align: right;
        }

        .status {
          display: inline-block;
          margin-top: 6px;
          padding: 4px 8px;
          border-radius: 15px;
          background: #f8f2e6;
          color: #a67c28;
          font-size: 9px;
          text-transform: capitalize;
        }

        .status.delivered {
          background: #eaf7ed;
          color: #398451;
        }

        .status.cancelled {
          background: #fff0ef;
          color: #bd5147;
        }

        .muted {
          color: #999;
          font-size: 11px;
        }

        .close-modal-btn {
          width: 100%;
          margin-top: 20px;
          padding: 12px;
          border: none;
          border-radius: 7px;
          background: #c39736;
          color: white;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        @media(max-width: 750px) {
          .stats-grid {
            grid-template-columns: 1fr 1fr;
          }
        }

        @media(max-width: 550px) {
          .page-heading {
            align-items: flex-start;
            flex-direction: column;
          }

          .profile-details {
            grid-template-columns: 1fr;
          }

          .customer-modal {
            padding: 17px;
          }
        }
      `}</style>
    </div>
  );
}
