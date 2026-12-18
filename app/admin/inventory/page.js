
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function InventoryPage() {
  const supabase = createClient();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [editingProduct, setEditingProduct] = useState(null);
  const [newStock, setNewStock] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const LOW_STOCK_LIMIT = 5;

  const loadProducts = async () => {
    setLoading(true);
    setError("");

    try {
      const { data, error } = await supabase
        .from("products")
        .select("id, name, sku, price, stock, image_url, is_active, category_id")
        .order("name", { ascending: true });

      if (error) throw error;

      setProducts(data || []);
    } catch (err) {
      setError(err.message || "Unable to load inventory.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const getStockStatus = (stock) => {
    const quantity = Number(stock || 0);

    if (quantity <= 0) return "out";
    if (quantity <= LOW_STOCK_LIMIT) return "low";
    return "available";
  };

  const formatMoney = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const totalUnits = products.reduce(
    (total, product) => total + Number(product.stock || 0),
    0
  );

  const inventoryValue = products.reduce(
    (total, product) =>
      total +
      Number(product.price || 0) * Number(product.stock || 0),
    0
  );

  const lowStockCount = products.filter(
    (product) => getStockStatus(product.stock) === "low"
  ).length;

  const outOfStockCount = products.filter(
    (product) => getStockStatus(product.stock) === "out"
  ).length;

  const filteredProducts = products.filter((product) => {
    const term = search.toLowerCase();

    const matchesSearch =
      (product.name || "").toLowerCase().includes(term) ||
      (product.sku || "").toLowerCase().includes(term);

    const status = getStockStatus(product.stock);

    const matchesFilter =
      filter === "all" ||
      (filter === "low" && status === "low") ||
      (filter === "out" && status === "out") ||
      (filter === "available" && status === "available");

    return matchesSearch && matchesFilter;
  });

  const openStockEditor = (product) => {
    setEditingProduct(product);
    setNewStock(String(product.stock ?? 0));
    setError("");
    setMessage("");
  };

  const updateStock = async () => {
    if (!editingProduct) return;

    const quantity = Number(newStock);

    if (
      newStock.trim() === "" ||
      !Number.isInteger(quantity) ||
      quantity < 0
    ) {
      setError("Enter a valid whole number (0 or more).");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const { error } = await supabase
        .from("products")
        .update({ stock: quantity })
        .eq("id", editingProduct.id);

      if (error) throw error;

      setEditingProduct(null);
      setMessage(`${editingProduct.name} stock updated successfully.`);
      await loadProducts();
    } catch (err) {
      setError(err.message || "Unable to update stock.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="inventory-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">STOCK MANAGEMENT</span>
          <h1>Inventory</h1>
          <p>Monitor product stock and manage inventory levels.</p>
        </div>

        <button className="refresh-btn" onClick={loadProducts}>
          ↻ Refresh Stock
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
          <div className="stat-icon">▤</div>
          <span>Total Products</span>
          <strong>{products.length}</strong>
          <small>Products in catalogue</small>
        </div>

        <div className="stat-card">
          <div className="stat-icon">▦</div>
          <span>Total Stock Units</span>
          <strong>{totalUnits.toLocaleString("en-IN")}</strong>
          <small>Available inventory quantity</small>
        </div>

        <div className="stat-card">
          <div className="stat-icon warning">!</div>
          <span>Low Stock</span>
          <strong>{lowStockCount}</strong>
          <small>1 to {LOW_STOCK_LIMIT} units remaining</small>
        </div>

        <div className="stat-card">
          <div className="stat-icon danger">×</div>
          <span>Out of Stock</span>
          <strong>{outOfStockCount}</strong>
          <small>Products with zero quantity</small>
        </div>
      </div>

      <div className="value-card">
        <div>
          <span>Estimated Inventory Value</span>
          <h2>{formatMoney(inventoryValue)}</h2>
          <p>Calculated using product price × available stock.</p>
        </div>
        <div className="value-icon">₹</div>
      </div>

      <section className="inventory-panel">
        <div className="panel-heading">
          <div>
            <h3>Product Stock</h3>
            <p>{filteredProducts.length} products found</p>
          </div>
        </div>

        <div className="filters">
          <input
            type="search"
            placeholder="Search product name or SKU..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All Stock</option>
            <option value="available">Available</option>
            <option value="low">Low Stock</option>
            <option value="out">Out of Stock</option>
          </select>
        </div>

        {loading ? (
          <div className="empty-state">Loading inventory...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="empty-state">
            <span>▤</span>
            <strong>No products found</strong>
            <p>Try another search or stock filter.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>PRODUCT</th>
                  <th>SKU</th>
                  <th>PRICE</th>
                  <th>STOCK</th>
                  <th>STOCK STATUS</th>
                  <th>PRODUCT STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => {
                  const status = getStockStatus(product.stock);

                  return (
                    <tr key={product.id}>
                      <td>
                        <div className="product-info">
                          {product.image_url ? (
                            <img
                              src={product.image_url}
                              alt={product.name}
                            />
                          ) : (
                            <div className="image-placeholder">◈</div>
                          )}

                          <strong>{product.name}</strong>
                        </div>
                      </td>

                      <td>{product.sku || "-"}</td>

                      <td className="price">
                        {formatMoney(product.price)}
                      </td>

                      <td>
                        <strong className="stock-number">
                          {Number(product.stock || 0)}
                        </strong>
                        <small>Units</small>
                      </td>

                      <td>
                        <span className={`stock-badge ${status}`}>
                          {status === "out"
                            ? "Out of Stock"
                            : status === "low"
                              ? "Low Stock"
                              : "Available"}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`product-badge ${
                            product.is_active ? "active" : "inactive"
                          }`}
                        >
                          {product.is_active ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td>
                        <button
                          className="edit-btn"
                          onClick={() => openStockEditor(product)}
                        >
                          Update Stock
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

      {editingProduct && (
        <div
          className="modal-overlay"
          onClick={() => setEditingProduct(null)}
        >
          <div
            className="stock-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <span className="eyebrow">INVENTORY UPDATE</span>
                <h2>Update Stock</h2>
              </div>

              <button
                className="close-btn"
                onClick={() => setEditingProduct(null)}
              >
                ×
              </button>
            </div>

            <div className="selected-product">
              {editingProduct.image_url ? (
                <img
                  src={editingProduct.image_url}
                  alt={editingProduct.name}
                />
              ) : (
                <div className="image-placeholder">◈</div>
              )}

              <div>
                <strong>{editingProduct.name}</strong>
                <small>SKU: {editingProduct.sku || "-"}</small>
                <small>Current stock: {editingProduct.stock}</small>
              </div>
            </div>

            <label>New Stock Quantity</label>

            <input
              type="number"
              min="0"
              step="1"
              value={newStock}
              onChange={(e) => setNewStock(e.target.value)}
              placeholder="Enter stock quantity"
            />

            <p className="helper-text">
              Enter 0 if the product is out of stock.
            </p>

            <button
              className="save-btn"
              onClick={updateStock}
              disabled={saving}
            >
              {saving ? "Updating..." : "Save Stock"}
            </button>
          </div>
        </div>
      )}

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .inventory-page {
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
          padding: 12px 16px;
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
          grid-template-columns: repeat(4, 1fr);
          gap: 14px;
          margin-bottom: 18px;
        }

        .stat-card {
          padding: 18px;
          border: 1px solid #eeeae2;
          border-radius: 11px;
          background: white;
        }

        .stat-icon {
          display: grid;
          place-items: center;
          width: 34px;
          height: 34px;
          margin-bottom: 12px;
          border-radius: 8px;
          background: #fbf4e5;
          color: #b58b39;
          font-size: 19px;
        }

        .stat-icon.warning {
          background: #fff4e5;
          color: #d28b27;
        }

        .stat-icon.danger {
          background: #fff0ef;
          color: #c44f45;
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
        }

        .stat-card small {
          color: #aaa49a;
          font-size: 10px;
        }

        .value-card {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 20px 23px;
          margin-bottom: 22px;
          border: 1px solid #eee4cf;
          border-radius: 11px;
          background: #fffdf8;
        }

        .value-card span {
          color: #928a7b;
          font-size: 11px;
        }

        .value-card h2 {
          margin: 8px 0;
          color: #a77d27;
          font-size: 25px;
        }

        .value-card p {
          margin: 0;
          color: #aaa;
          font-size: 10px;
        }

        .value-icon {
          display: grid;
          place-items: center;
          width: 48px;
          height: 48px;
          border-radius: 12px;
          background: #f8efd9;
          color: #a77d27;
          font-size: 24px;
          font-weight: 700;
        }

        .inventory-panel {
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
          padding: 14px 13px;
          border-bottom: 1px solid #f0ede7;
          color: #625e56;
          font-size: 11px;
          white-space: nowrap;
        }

        .product-info {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .product-info img,
        .image-placeholder {
          width: 42px;
          height: 42px;
          flex-shrink: 0;
          object-fit: cover;
          border-radius: 7px;
          background: #f8f4eb;
        }

        .image-placeholder {
          display: grid;
          place-items: center;
          color: #c39736;
          font-size: 20px;
        }

        td strong {
          color: #39352f;
          font-size: 11px;
        }

        .price {
          color: #987127;
          font-weight: 700;
        }

        .stock-number {
          display: block;
          font-size: 13px;
        }

        td small {
          display: block;
          margin-top: 4px;
          color: #aaa;
          font-size: 9px;
        }

        .stock-badge,
        .product-badge {
          display: inline-block;
          padding: 6px 9px;
          border-radius: 20px;
          font-size: 9px;
          font-weight: 700;
        }

        .stock-badge.available,
        .product-badge.active {
          background: #eaf7ed;
          color: #398451;
        }

        .stock-badge.low {
          background: #fff5e7;
          color: #b27b26;
        }

        .stock-badge.out,
        .product-badge.inactive {
          background: #fff0ef;
          color: #bd5147;
        }

        .edit-btn {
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

        .stock-modal {
          width: 100%;
          max-width: 430px;
          padding: 24px;
          border-radius: 13px;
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
          cursor: pointer;
        }

        .selected-product {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-bottom: 22px;
          padding: 12px;
          border: 1px solid #eeeae2;
          border-radius: 8px;
        }

        .selected-product img,
        .selected-product .image-placeholder {
          width: 50px;
          height: 50px;
          object-fit: cover;
          border-radius: 7px;
        }

        .selected-product strong {
          display: block;
          color: #39352f;
          font-size: 12px;
        }

        .selected-product small {
          display: block;
          margin-top: 5px;
          color: #999;
          font-size: 10px;
        }

        .stock-modal label {
          display: block;
          margin-bottom: 8px;
          color: #555;
          font-size: 11px;
          font-weight: 700;
        }

        .stock-modal input {
          width: 100%;
          height: 43px;
          padding: 0 12px;
          border: 1px solid #e9dfc9;
          border-radius: 7px;
          outline: none;
          color: #444;
          font-size: 13px;
        }

        .helper-text {
          color: #999;
          font-size: 10px;
        }

        .save-btn {
          width: 100%;
          height: 43px;
          margin-top: 13px;
          border: none;
          border-radius: 7px;
          background: #c39736;
          color: white;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        .save-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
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

          .filters {
            flex-direction: column;
          }

          .filters input,
          .filters select {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}
