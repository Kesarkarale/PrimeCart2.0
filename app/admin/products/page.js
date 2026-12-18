
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const emptyForm = {
  name: "",
  category_id: "",
  description: "",
  price: "",
  compare_price: "",
  sku: "",
  stock: "0",
  image_url: "",
  is_active: true,
};

export default function ProductsPage() {
  const supabase = createClient();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const money = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(Number(amount || 0));

  const makeSlug = (value) =>
    value
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "");

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [productsRes, categoriesRes] = await Promise.all([
        supabase
          .from("products")
          .select("*")
          .order("created_at", { ascending: false }),

        supabase
          .from("categories")
          .select("id, name")
          .order("name"),
      ]);

      if (productsRes.error) throw productsRes.error;
      if (categoriesRes.error) throw categoriesRes.error;

      setProducts(productsRes.data || []);
      setCategories(categoriesRes.data || []);
    } catch (err) {
      setError(err.message || "Unable to load products.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setMessage("");
    setError("");
    setShowForm(true);
  };

  const openEditForm = (product) => {
    setEditingId(product.id);

    setForm({
      name: product.name || "",
      category_id: product.category_id || "",
      description: product.description || "",
      price: String(product.price ?? ""),
      compare_price: String(product.compare_price ?? ""),
      sku: product.sku || "",
      stock: String(product.stock ?? 0),
      image_url: product.image_url || "",
      is_active: product.is_active ?? true,
    });

    setMessage("");
    setError("");
    setShowForm(true);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!form.name.trim()) {
      setError("Please enter product name.");
      return;
    }

    if (!form.category_id) {
      setError("Please select a category.");
      return;
    }

    if (form.price === "" || Number(form.price) < 0) {
      setError("Please enter a valid product price.");
      return;
    }

    if (
      form.compare_price !== "" &&
      Number(form.compare_price) < 0
    ) {
      setError("Compare price cannot be negative.");
      return;
    }

    if (!form.sku.trim()) {
      setError("Please enter product SKU.");
      return;
    }

    if (
      form.stock === "" ||
      !Number.isInteger(Number(form.stock)) ||
      Number(form.stock) < 0
    ) {
      setError("Stock must be a valid non-negative whole number.");
      return;
    }

    const slug = makeSlug(form.name);

    if (!slug) {
      setError("Please enter a valid product name.");
      return;
    }

    const productData = {
      name: form.name.trim(),
      slug,
      category_id: form.category_id,
      description: form.description.trim(),
      price: Number(form.price),
      compare_price:
        form.compare_price === "" ? null : Number(form.compare_price),
      sku: form.sku.trim(),
      stock: Number(form.stock),
      image_url: form.image_url.trim() || null,
      is_active: form.is_active,
    };

    setSaving(true);

    try {
      let result;

      if (editingId) {
        result = await supabase
          .from("products")
          .update(productData)
          .eq("id", editingId);
      } else {
        result = await supabase
          .from("products")
          .insert([productData]);
      }

      if (result.error) throw result.error;

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);

      await loadData();
      setMessage(
        editingId
          ? "Product updated successfully."
          : "Product added successfully."
      );
    } catch (err) {
      setError(err.message || "Unable to save product.");
    } finally {
      setSaving(false);
    }
  };

  const deleteProduct = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this product?"
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    const { error: deleteError } = await supabase
      .from("products")
      .delete()
      .eq("id", id);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    setMessage("Product deleted successfully.");
    await loadData();
  };

  const toggleStatus = async (product) => {
    setError("");
    setMessage("");

    const { error: updateError } = await supabase
      .from("products")
      .update({ is_active: !product.is_active })
      .eq("id", product.id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setMessage("Product status updated.");
    await loadData();
  };

  const filteredProducts = products.filter((product) => {
    const searchValue = search.toLowerCase();

    const matchesSearch =
      (product.name || "").toLowerCase().includes(searchValue) ||
      (product.sku || "").toLowerCase().includes(searchValue);

    const matchesFilter =
      filter === "all" ||
      (filter === "active" && product.is_active) ||
      (filter === "inactive" && !product.is_active) ||
      (filter === "low" && Number(product.stock) <= 5);

    return matchesSearch && matchesFilter;
  });

  const activeCount = products.filter((p) => p.is_active).length;
  const lowStockCount = products.filter(
    (p) => Number(p.stock) <= 5
  ).length;

  return (
    <div className="products-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">STORE MANAGEMENT</span>
          <h1>Products</h1>
          <p>Manage your products, pricing and inventory.</p>
        </div>

        <button className="primary-btn" onClick={openAddForm}>
          <span>＋</span> Add Product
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

      <div className="summary-grid">
        <div className="summary-card">
          <span>Total Products</span>
          <strong>{products.length}</strong>
          <small>All products in store</small>
        </div>

        <div className="summary-card">
          <span>Active Products</span>
          <strong>{activeCount}</strong>
          <small>Visible in online store</small>
        </div>

        <div className="summary-card">
          <span>Low Stock</span>
          <strong>{lowStockCount}</strong>
          <small>5 or fewer units</small>
        </div>
      </div>

      <section className="products-panel">
        <div className="toolbar">
          <div>
            <h3>All Products</h3>
            <p>{filteredProducts.length} products found</p>
          </div>

          <div className="filters">
            <input
              type="search"
              placeholder="Search name or SKU..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All Products</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="low">Low Stock</option>
            </select>

            <button className="refresh-btn" onClick={loadData}>
              ↻
            </button>
          </div>
        </div>

        {loading ? (
          <div className="empty-state">Loading products...</div>
        ) : filteredProducts.length === 0 ? (
          <div className="empty-state">
            <span>▣</span>
            <strong>No products found</strong>
            <p>Add a product or change your search filter.</p>
          </div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>PRODUCT</th>
                  <th>SKU</th>
                  <th>CATEGORY</th>
                  <th>PRICE</th>
                  <th>STOCK</th>
                  <th>STATUS</th>
                  <th>ACTIONS</th>
                </tr>
              </thead>

              <tbody>
                {filteredProducts.map((product) => {
                  const category = categories.find(
                    (cat) => cat.id === product.category_id
                  );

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
                            <div className="image-placeholder">▣</div>
                          )}

                          <div>
                            <strong>{product.name}</strong>
                            <small>
                              {product.slug}
                            </small>
                          </div>
                        </div>
                      </td>

                      <td>{product.sku}</td>

                      <td>{category?.name || "Uncategorized"}</td>

                      <td className="price">{money(product.price)}</td>

                      <td>
                        <span
                          className={
                            Number(product.stock) <= 5
                              ? "stock low"
                              : "stock"
                          }
                        >
                          {product.stock}
                        </span>
                      </td>

                      <td>
                        <button
                          className={`status-btn ${
                            product.is_active ? "active" : "inactive"
                          }`}
                          onClick={() => toggleStatus(product)}
                        >
                          {product.is_active ? "Active" : "Inactive"}
                        </button>
                      </td>

                      <td>
                        <div className="actions">
                          <button
                            className="edit-btn"
                            onClick={() => openEditForm(product)}
                          >
                            Edit
                          </button>

                          <button
                            className="delete-btn"
                            onClick={() => deleteProduct(product.id)}
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showForm && (
        <div className="modal-overlay">
          <div className="product-modal">
            <div className="modal-heading">
              <div>
                <span className="eyebrow">PRODUCT MANAGEMENT</span>
                <h2>{editingId ? "Edit Product" : "Add New Product"}</h2>
                <p>Enter the product details below.</p>
              </div>

              <button
                className="close-btn"
                onClick={() => setShowForm(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="form-grid">
                <div className="form-group full">
                  <label>Product Name *</label>
                  <input
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    placeholder="Enter product name"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Category *</label>
                  <select
                    name="category_id"
                    value={form.category_id}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Select Category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                  </select>
                  {categories.length === 0 && (
                    <small className="hint">
                      Add a category before creating a product.
                    </small>
                  )}
                </div>

                <div className="form-group">
                  <label>SKU *</label>
                  <input
                    name="sku"
                    value={form.sku}
                    onChange={handleChange}
                    placeholder="e.g. PC-001"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Price (₹) *</label>
                  <input
                    type="number"
                    name="price"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={handleChange}
                    placeholder="0.00"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Compare Price (₹)</label>
                  <input
                    type="number"
                    name="compare_price"
                    min="0"
                    step="0.01"
                    value={form.compare_price}
                    onChange={handleChange}
                    placeholder="Optional"
                  />
                </div>

                <div className="form-group">
                  <label>Stock Quantity *</label>
                  <input
                    type="number"
                    name="stock"
                    min="0"
                    step="1"
                    value={form.stock}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Product Image URL</label>
                  <input
                    type="url"
                    name="image_url"
                    value={form.image_url}
                    onChange={handleChange}
                    placeholder="https://example.com/image.jpg"
                  />
                </div>

                <div className="form-group full">
                  <label>Description</label>
                  <textarea
                    name="description"
                    rows="4"
                    value={form.description}
                    onChange={handleChange}
                    placeholder="Write product description..."
                  />
                </div>

                <div className="form-group full checkbox-group">
                  <label>
                    <input
                      type="checkbox"
                      name="is_active"
                      checked={form.is_active}
                      onChange={handleChange}
                    />
                    Make this product active and visible in the store
                  </label>
                </div>
              </div>

              {error && (
                <div className="error-message">{error}</div>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="cancel-btn"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="primary-btn"
                  disabled={saving || categories.length === 0}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Product"
                    : "Save Product"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .products-page {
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
        .toolbar p,
        .modal-heading p {
          color: #999;
          font-size: 12px;
          margin: 0;
        }

        .primary-btn {
          border: none;
          background: #c39736;
          color: white;
          border-radius: 8px;
          padding: 12px 17px;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          white-space: nowrap;
        }

        .primary-btn:hover {
          background: #a97d25;
        }

        .primary-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .summary-grid {
          display: grid;
          grid-template-columns: repeat(3, 1fr);
          gap: 16px;
          margin-bottom: 22px;
        }

        .summary-card {
          padding: 19px;
          background: white;
          border: 1px solid #eeeae2;
          border-radius: 11px;
        }

        .summary-card span,
        .summary-card small {
          display: block;
          color: #89857d;
          font-size: 11px;
        }

        .summary-card strong {
          display: block;
          font-size: 27px;
          margin: 9px 0 5px;
        }

        .summary-card small {
          color: #aaa49a;
          font-size: 10px;
        }

        .products-panel {
          background: white;
          border: 1px solid #eeeae2;
          border-radius: 12px;
          padding: 21px;
        }

        .toolbar {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 15px;
          margin-bottom: 20px;
        }

        .toolbar h3 {
          font-size: 16px;
          margin: 0 0 6px;
        }

        .filters {
          display: flex;
          gap: 9px;
        }

        .filters input,
        .filters select {
          height: 39px;
          padding: 0 11px;
          border: 1px solid #e9e4da;
          border-radius: 7px;
          background: #fff;
          color: #555;
          font-size: 11px;
          outline: none;
        }

        .filters input {
          width: 210px;
        }

        .refresh-btn {
          width: 39px;
          border: 1px solid #e9e4da;
          border-radius: 7px;
          background: white;
          color: #a77d27;
          cursor: pointer;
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
          padding: 13px 10px;
          border-bottom: 1px solid #eeeae2;
          color: #a49e93;
          font-size: 9px;
          letter-spacing: 0.8px;
        }

        td {
          padding: 13px 10px;
          border-bottom: 1px solid #f1eee8;
          color: #77736c;
          font-size: 11px;
        }

        .product-info {
          display: flex;
          align-items: center;
          gap: 11px;
          min-width: 190px;
        }

        .product-info img,
        .image-placeholder {
          width: 43px;
          height: 43px;
          border-radius: 7px;
          object-fit: cover;
          background: #f7f2e8;
        }

        .image-placeholder {
          display: grid;
          place-items: center;
          color: #b58b39;
          font-size: 18px;
        }

        .product-info strong,
        .product-info small {
          display: block;
          max-width: 155px;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .product-info strong {
          color: #34312b;
          font-size: 11px;
        }

        .product-info small {
          margin-top: 5px;
          color: #aaa;
          font-size: 9px;
        }

        .price {
          color: #34312b;
          font-weight: 700;
        }

        .stock {
          color: #43845a;
          font-weight: 700;
        }

        .stock.low {
          color: #c17d2e;
        }

        .status-btn {
          border: 0;
          border-radius: 20px;
          padding: 6px 10px;
          font-size: 9px;
          font-weight: 700;
          cursor: pointer;
        }

        .status-btn.active {
          background: #eaf7ed;
          color: #398451;
        }

        .status-btn.inactive {
          background: #f1eee8;
          color: #817b70;
        }

        .actions {
          display: flex;
          gap: 7px;
        }

        .edit-btn,
        .delete-btn {
          padding: 7px 9px;
          border-radius: 6px;
          font-size: 10px;
          font-weight: 700;
          cursor: pointer;
        }

        .edit-btn {
          border: 1px solid #e9dfc9;
          background: #fbf7ed;
          color: #987127;
        }

        .delete-btn {
          border: 1px solid #f0d8d5;
          background: #fff5f4;
          color: #b94e43;
        }

        .empty-state {
          min-height: 190px;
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
          font-size: 28px;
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
          border: 0;
          background: transparent;
          color: inherit;
          font-size: 17px;
          cursor: pointer;
        }

        .modal-overlay {
          position: fixed;
          inset: 0;
          z-index: 100;
          background: rgba(28, 25, 19, 0.48);
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
        }

        .product-modal {
          width: 100%;
          max-width: 650px;
          max-height: 90vh;
          overflow-y: auto;
          padding: 27px;
          background: #fff;
          border-radius: 14px;
          box-shadow: 0 20px 70px rgba(0,0,0,0.15);
        }

        .modal-heading {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          margin-bottom: 24px;
        }

        .modal-heading h2 {
          font-size: 21px;
          margin: 8px 0;
        }

        .close-btn {
          width: 32px;
          height: 32px;
          border: 0;
          border-radius: 7px;
          background: #f5f2eb;
          color: #777;
          font-size: 21px;
          cursor: pointer;
        }

        .form-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
        }

        .form-group {
          min-width: 0;
        }

        .form-group.full {
          grid-column: 1 / -1;
        }

        .form-group label {
          display: block;
          margin-bottom: 8px;
          color: #514d45;
          font-size: 11px;
          font-weight: 700;
        }

        .form-group input:not([type="checkbox"]),
        .form-group select,
        .form-group textarea {
          width: 100%;
          border: 1px solid #e8e4da;
          border-radius: 7px;
          padding: 11px;
          outline: none;
          background: white;
          color: #444;
          font-size: 12px;
          font-family: inherit;
        }

        .form-group input:focus,
        .form-group select:focus,
        .form-group textarea:focus {
          border-color: #c39736;
        }

        .form-group textarea {
          resize: vertical;
        }

        .checkbox-group label {
          display: flex;
          align-items: center;
          gap: 9px;
          cursor: pointer;
        }

        .checkbox-group input {
          accent-color: #c39736;
        }

        .hint {
          display: block;
          color: #b17d28;
          font-size: 10px;
          margin-top: 6px;
        }

        .modal-actions {
          display: flex;
          justify-content: flex-end;
          gap: 10px;
          margin-top: 24px;
          padding-top: 18px;
          border-top: 1px solid #eeeae2;
        }

        .cancel-btn {
          border: 1px solid #e8e4da;
          background: white;
          color: #777;
          padding: 11px 17px;
          border-radius: 7px;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        @media(max-width: 900px) {
          .toolbar {
            align-items: flex-start;
            flex-direction: column;
          }

          .filters {
            width: 100%;
          }

          .filters input {
            flex: 1;
            min-width: 0;
          }
        }

        @media(max-width: 550px) {
          .page-heading {
            align-items: flex-start;
            flex-direction: column;
          }

          .summary-grid {
            gap: 8px;
          }

          .summary-card {
            padding: 12px;
          }

          .summary-card strong {
            font-size: 22px;
          }

          .filters {
            flex-wrap: wrap;
          }

          .filters input {
            flex-basis: 100%;
          }

          .form-grid {
            grid-template-columns: 1fr;
          }

          .form-group.full {
            grid-column: auto;
          }

          .product-modal {
            padding: 19px;
          }
        }
      `}</style>
    </div>
  );
}
