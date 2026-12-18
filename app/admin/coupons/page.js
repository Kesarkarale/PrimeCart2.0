
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const initialForm = {
  code: "",
  discount_type: "percentage",
  discount_value: "",
  min_order_amount: "0",
  max_discount: "",
  usage_limit: "",
  expires_at: "",
  is_active: true,
};

export default function CouponsPage() {
  const supabase = createClient();

  const [coupons, setCoupons] = useState([]);
  const [form, setForm] = useState(initialForm);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [showForm, setShowForm] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const loadCoupons = async () => {
    setLoading(true);
    setError("");

    try {
      const { data, error } = await supabase
        .from("coupons")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;

      setCoupons(data || []);
    } catch (err) {
      setError(err.message || "Unable to load coupons.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCoupons();
  }, []);

  const updateField = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const resetForm = () => {
    setForm(initialForm);
    setEditingId(null);
    setShowForm(false);
  };

  const openAddForm = () => {
    setForm(initialForm);
    setEditingId(null);
    setError("");
    setShowForm(true);
  };

  const openEditForm = (coupon) => {
    setEditingId(coupon.id);

    setForm({
      code: coupon.code || "",
      discount_type: coupon.discount_type || "percentage",
      discount_value: String(coupon.discount_value ?? ""),
      min_order_amount: String(coupon.min_order_amount ?? 0),
      max_discount: String(coupon.max_discount ?? ""),
      usage_limit: String(coupon.usage_limit ?? ""),
      expires_at: coupon.expires_at
        ? coupon.expires_at.slice(0, 10)
        : "",
      is_active: coupon.is_active ?? true,
    });

    setError("");
    setShowForm(true);
  };

  const saveCoupon = async (e) => {
    e.preventDefault();

    const discountValue = Number(form.discount_value);
    const minimumOrder = Number(form.min_order_amount || 0);
    const maxDiscount =
      form.max_discount === "" ? null : Number(form.max_discount);
    const usageLimit =
      form.usage_limit === "" ? null : Number(form.usage_limit);

    if (!form.code.trim()) {
      setError("Please enter a coupon code.");
      return;
    }

    if (!Number.isFinite(discountValue) || discountValue <= 0) {
      setError("Enter a valid discount value.");
      return;
    }

    if (
      form.discount_type === "percentage" &&
      discountValue > 100
    ) {
      setError("Percentage discount cannot exceed 100%.");
      return;
    }

    if (!Number.isFinite(minimumOrder) || minimumOrder < 0) {
      setError("Enter a valid minimum order amount.");
      return;
    }

    if (
      maxDiscount !== null &&
      (!Number.isFinite(maxDiscount) || maxDiscount <= 0)
    ) {
      setError("Maximum discount must be greater than zero.");
      return;
    }

    if (
      usageLimit !== null &&
      (!Number.isInteger(usageLimit) || usageLimit <= 0)
    ) {
      setError("Usage limit must be a positive whole number.");
      return;
    }

    if (
      form.expires_at &&
      Number.isNaN(new Date(form.expires_at).getTime())
    ) {
      setError("Enter a valid expiry date.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    const payload = {
      code: form.code.trim().toUpperCase(),
      discount_type: form.discount_type,
      discount_value: discountValue,
      min_order_amount: minimumOrder,
      max_discount: maxDiscount,
      usage_limit: usageLimit,
      expires_at: form.expires_at
        ? new Date(`${form.expires_at}T23:59:59`).toISOString()
        : null,
      is_active: form.is_active,
    };

    try {
      let result;

      if (editingId) {
        result = await supabase
          .from("coupons")
          .update(payload)
          .eq("id", editingId);
      } else {
        result = await supabase
          .from("coupons")
          .insert([payload]);
      }

      if (result.error) throw result.error;

      setMessage(
        editingId
          ? "Coupon updated successfully."
          : "New coupon created successfully."
      );

      resetForm();
      await loadCoupons();
    } catch (err) {
      setError(err.message || "Unable to save coupon.");
    } finally {
      setSaving(false);
    }
  };

  const toggleCoupon = async (coupon) => {
    setError("");
    setMessage("");

    const { error } = await supabase
      .from("coupons")
      .update({ is_active: !coupon.is_active })
      .eq("id", coupon.id);

    if (error) {
      setError(error.message);
      return;
    }

    setMessage(
      coupon.is_active
        ? "Coupon deactivated."
        : "Coupon activated."
    );

    await loadCoupons();
  };

  const deleteCoupon = async (coupon) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete coupon ${coupon.code}?`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    const { error } = await supabase
      .from("coupons")
      .delete()
      .eq("id", coupon.id);

    if (error) {
      setError(error.message);
      return;
    }

    setMessage("Coupon deleted successfully.");
    await loadCoupons();
  };

  const isExpired = (coupon) =>
    coupon.expires_at &&
    new Date(coupon.expires_at).getTime() < Date.now();

  const isUsageComplete = (coupon) =>
    coupon.usage_limit !== null &&
    coupon.usage_limit !== undefined &&
    Number(coupon.used_count || 0) >= Number(coupon.usage_limit);

  const getStatus = (coupon) => {
    if (!coupon.is_active) return "inactive";
    if (isExpired(coupon)) return "expired";
    if (isUsageComplete(coupon)) return "limit reached";
    return "active";
  };

  const filteredCoupons = coupons.filter((coupon) => {
    const term = search.toLowerCase();

    const matchesSearch = (coupon.code || "")
      .toLowerCase()
      .includes(term);

    const status = getStatus(coupon);

    const matchesFilter =
      filter === "all" ||
      (filter === "active" && status === "active") ||
      (filter === "inactive" && status === "inactive") ||
      (filter === "expired" && status === "expired") ||
      (filter === "limit" && status === "limit reached");

    return matchesSearch && matchesFilter;
  });

  const activeCount = coupons.filter(
    (coupon) => getStatus(coupon) === "active"
  ).length;

  const totalUsage = coupons.reduce(
    (total, coupon) => total + Number(coupon.used_count || 0),
    0
  );

  const formatMoney = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  const formatDate = (date) =>
    date
      ? new Date(date).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "No expiry";

  return (
    <div className="coupons-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">PROMOTIONS MANAGEMENT</span>
          <h1>Coupons & Discounts</h1>
          <p>Create and manage promotional offers for your customers.</p>
        </div>

        <button className="add-btn" onClick={openAddForm}>
          + Create Coupon
        </button>
      </div>

      {message && (
        <div className="success-message">
          ✓ {message}
          <button onClick={() => setMessage("")}>×</button>
        </div>
      )}

      {error && !showForm && (
        <div className="error-message">
          {error}
          <button onClick={() => setError("")}>×</button>
        </div>
      )}

      <div className="stats-grid">
        <div className="stat-card">
          <span>Total Coupons</span>
          <strong>{coupons.length}</strong>
          <small>All created coupons</small>
        </div>

        <div className="stat-card">
          <span>Active Coupons</span>
          <strong>{activeCount}</strong>
          <small>Currently available offers</small>
        </div>

        <div className="stat-card">
          <span>Total Coupon Uses</span>
          <strong>{totalUsage}</strong>
          <small>Recorded coupon usage</small>
        </div>
      </div>

      <section className="coupons-panel">
        <div className="panel-heading">
          <div>
            <h3>All Coupons</h3>
            <p>{filteredCoupons.length} coupons found</p>
          </div>
        </div>

        <div className="filters">
          <input
            type="search"
            placeholder="Search coupon code..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All Coupons</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
            <option value="expired">Expired</option>
            <option value="limit">Limit Reached</option>
          </select>
        </div>

        {loading ? (
          <div className="empty-state">Loading coupons...</div>
        ) : filteredCoupons.length === 0 ? (
          <div className="empty-state">
            <span>✦</span>
            <strong>No coupons found</strong>
            <p>Create a coupon to start offering discounts.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>COUPON CODE</th>
                  <th>DISCOUNT</th>
                  <th>MINIMUM ORDER</th>
                  <th>USAGE</th>
                  <th>EXPIRY DATE</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredCoupons.map((coupon) => (
                  <tr key={coupon.id}>
                    <td>
                      <strong className="coupon-code">
                        {coupon.code}
                      </strong>
                    </td>

                    <td>
                      <strong className="discount">
                        {coupon.discount_type === "percentage"
                          ? `${coupon.discount_value}% OFF`
                          : `${formatMoney(coupon.discount_value)} OFF`}
                      </strong>

                      {coupon.max_discount && (
                        <small>
                          Max {formatMoney(coupon.max_discount)}
                        </small>
                      )}
                    </td>

                    <td>{formatMoney(coupon.min_order_amount)}</td>

                    <td>
                      {coupon.used_count || 0} /{" "}
                      {coupon.usage_limit ?? "Unlimited"}
                    </td>

                    <td>{formatDate(coupon.expires_at)}</td>

                    <td>
                      <span className={`status ${getStatus(coupon).replace(" ", "-")}`}>
                        {getStatus(coupon)}
                      </span>
                    </td>

                    <td>
                      <div className="action-buttons">
                        <button
                          className="edit-btn"
                          onClick={() => openEditForm(coupon)}
                        >
                          Edit
                        </button>

                        <button
                          className="toggle-btn"
                          onClick={() => toggleCoupon(coupon)}
                        >
                          {coupon.is_active ? "Disable" : "Enable"}
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() => deleteCoupon(coupon)}
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showForm && (
        <div className="modal-overlay">
          <form className="coupon-modal" onSubmit={saveCoupon}>
            <div className="modal-heading">
              <div>
                <span className="eyebrow">COUPON SETTINGS</span>
                <h2>{editingId ? "Edit Coupon" : "Create New Coupon"}</h2>
              </div>

              <button
                type="button"
                className="close-btn"
                onClick={resetForm}
              >
                ×
              </button>
            </div>

            {error && (
              <div className="error-message">{error}</div>
            )}

            <div className="form-grid">
              <div className="form-group full">
                <label>Coupon Code *</label>
                <input
                  name="code"
                  value={form.code}
                  onChange={updateField}
                  placeholder="Example: PRIME10"
                  maxLength={30}
                  required
                />
              </div>

              <div className="form-group">
                <label>Discount Type *</label>
                <select
                  name="discount_type"
                  value={form.discount_type}
                  onChange={updateField}
                >
                  <option value="percentage">Percentage (%)</option>
                  <option value="fixed">Fixed Amount (₹)</option>
                </select>
              </div>

              <div className="form-group">
                <label>Discount Value *</label>
                <input
                  type="number"
                  name="discount_value"
                  value={form.discount_value}
                  onChange={updateField}
                  placeholder="Enter discount"
                  min="0.01"
                  step="0.01"
                  required
                />
              </div>

              <div className="form-group">
                <label>Minimum Order Amount</label>
                <input
                  type="number"
                  name="min_order_amount"
                  value={form.min_order_amount}
                  onChange={updateField}
                  min="0"
                  step="0.01"
                />
              </div>

              <div className="form-group">
                <label>Maximum Discount (₹)</label>
                <input
                  type="number"
                  name="max_discount"
                  value={form.max_discount}
                  onChange={updateField}
                  min="0.01"
                  step="0.01"
                  placeholder="Optional"
                />
              </div>

              <div className="form-group">
                <label>Usage Limit</label>
                <input
                  type="number"
                  name="usage_limit"
                  value={form.usage_limit}
                  onChange={updateField}
                  min="1"
                  step="1"
                  placeholder="Unlimited if empty"
                />
              </div>

              <div className="form-group">
                <label>Expiry Date</label>
                <input
                  type="date"
                  name="expires_at"
                  value={form.expires_at}
                  onChange={updateField}
                />
              </div>
            </div>

            <label className="active-option">
              <input
                type="checkbox"
                name="is_active"
                checked={form.is_active}
                onChange={updateField}
              />
              Enable this coupon
            </label>

            <div className="modal-actions">
              <button
                type="button"
                className="cancel-btn"
                onClick={resetForm}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="save-btn"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                    ? "Update Coupon"
                    : "Create Coupon"}
              </button>
            </div>
          </form>
        </div>
      )}

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .coupons-page {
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

        .add-btn {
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
          padding: 20px;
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
          margin: 10px 0 5px;
          font-size: 24px;
        }

        .stat-card small {
          color: #aaa49a;
          font-size: 10px;
        }

        .coupons-panel {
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
          width: 100%;
          overflow-x: auto;
        }

        table {
          width: 100%;
          min-width: 950px;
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

        .coupon-code {
          color: #a77d27;
          letter-spacing: 1px;
        }

        .discount {
          color: #398451;
        }

        td small {
          display: block;
          margin-top: 4px;
          color: #999;
          font-size: 9px;
        }

        .status {
          display: inline-block;
          padding: 6px 9px;
          border-radius: 20px;
          background: #eaf7ed;
          color: #398451;
          font-size: 9px;
          font-weight: 700;
          text-transform: capitalize;
        }

        .status.inactive {
          background: #f0f0f0;
          color: #777;
        }

        .status.expired,
        .status.limit-reached {
          background: #fff0ef;
          color: #bd5147;
        }

        .action-buttons {
          display: flex;
          gap: 6px;
        }

        .action-buttons button {
          padding: 7px 9px;
          border-radius: 5px;
          font-size: 9px;
          font-weight: 700;
          cursor: pointer;
        }

        .edit-btn {
          border: 1px solid #eadfc7;
          background: #fbf7ed;
          color: #987127;
        }

        .toggle-btn {
          border: 1px solid #dcebe0;
          background: #eff8f1;
          color: #398451;
        }

        .delete-btn {
          border: 1px solid #f3d9d6;
          background: #fff3f2;
          color: #bd5147;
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

        .success-message,
        .error-message {
          display: flex;
          justify-content: space-between;
          gap: 10px;
          padding: 12px;
          margin-bottom: 15px;
          border-radius: 8px;
          font-size: 12px;
        }

        .success-message {
          background: #effaf2;
          color: #247a45;
        }

        .error-message {
          background: #fff0ef;
          color: #b33c33;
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

        .coupon-modal {
          width: 100%;
          max-width: 600px;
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
          align-items: center;
          margin-bottom: 22px;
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
          cursor: pointer;
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 15px;
        }

        .form-group {
          display: flex;
          flex-direction: column;
          gap: 7px;
        }

        .form-group.full {
          grid-column: 1 / -1;
        }

        .form-group label,
        .coupon-modal > label {
          color: #555;
          font-size: 11px;
          font-weight: 700;
        }

        .form-group input,
        .form-group select {
          width: 100%;
          height: 41px;
          padding: 0 11px;
          border: 1px solid #e9e4da;
          border-radius: 7px;
          outline: none;
          background: white;
          color: #444;
          font-size: 11px;
        }

        .active-option {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-top: 19px;
          font-size: 11px;
          cursor: pointer;
        }

        .active-option input {
          accent-color: #c39736;
        }

        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 24px;
        }

        .cancel-btn,
        .save-btn {
          padding: 11px 17px;
          border-radius: 7px;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        .cancel-btn {
          border: 1px solid #e9e4da;
          background: white;
          color: #777;
        }

        .save-btn {
          border: none;
          background: #c39736;
          color: white;
        }

        .save-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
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

          .filters {
            flex-direction: column;
          }

          .filters input,
          .filters select {
            width: 100%;
          }

          .form-grid {
            grid-template-columns: 1fr;
          }

          .form-group.full {
            grid-column: auto;
          }

          .coupon-modal {
            padding: 18px;
          }
        }
      `}</style>
    </div>
  );
}
