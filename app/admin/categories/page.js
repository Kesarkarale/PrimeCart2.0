
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

const emptyForm = {
  name: "",
  description: "",
  image_url: "",
  is_active: true,
};

export default function CategoriesPage() {
  const supabase = createClient();

  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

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
      const [categoryResult, productResult] = await Promise.all([
        supabase
          .from("categories")
          .select("*")
          .order("created_at", { ascending: false }),

        supabase
          .from("products")
          .select("id, category_id"),
      ]);

      if (categoryResult.error) throw categoryResult.error;
      if (productResult.error) throw productResult.error;

      setCategories(categoryResult.data || []);
      setProducts(productResult.data || []);
    } catch (err) {
      setError(err.message || "Unable to load categories.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getProductCount = (categoryId) =>
    products.filter((product) => product.category_id === categoryId).length;

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setError("");
    setMessage("");
    setShowForm(true);
  };

  const openEditForm = (category) => {
    setEditingId(category.id);

    setForm({
      name: category.name || "",
      description: category.description || "",
      image_url: category.image_url || "",
      is_active: category.is_active ?? true,
    });

    setError("");
    setMessage("");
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
      setError("Please enter category name.");
      return;
    }

    const slug = makeSlug(form.name);

    if (!slug) {
      setError("Please enter a valid category name.");
      return;
    }

    const categoryData = {
      name: form.name.trim(),
      slug,
      description: form.description.trim(),
      image_url: form.image_url.trim() || null,
      is_active: form.is_active,
    };

    setSaving(true);

    try {
      // Check whether another category already uses this slug.
      let slugQuery = supabase
        .from("categories")
        .select("id")
        .eq("slug", slug);

      if (editingId) {
        slugQuery = slugQuery.neq("id", editingId);
      }

      const { data: existing, error: slugError } = await slugQuery;

      if (slugError) throw slugError;

      if (existing && existing.length > 0) {
        throw new Error(
          "A category with this name already exists. Please use another name."
        );
      }

      let result;

      if (editingId) {
        result = await supabase
          .from("categories")
          .update(categoryData)
          .eq("id", editingId);
      } else {
        result = await supabase
          .from("categories")
          .insert([categoryData]);
      }

      if (result.error) throw result.error;

      setShowForm(false);
      setForm(emptyForm);
      setEditingId(null);

      await loadData();

      setMessage(
        editingId
          ? "Category updated successfully."
          : "Category created successfully."
      );
    } catch (err) {
      setError(err.message || "Unable to save category.");
    } finally {
      setSaving(false);
    }
  };

  const toggleStatus = async (category) => {
    setError("");
    setMessage("");

    const { error: updateError } = await supabase
      .from("categories")
      .update({ is_active: !category.is_active })
      .eq("id", category.id);

    if (updateError) {
      setError(updateError.message);
      return;
    }

    setMessage("Category status updated.");
    await loadData();
  };

  const deleteCategory = async (category) => {
    const productCount = getProductCount(category.id);

    if (productCount > 0) {
      setError(
        `This category has ${productCount} products. Move or delete those products before deleting this category.`
      );
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete "${category.name}"?`
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    const { error: deleteError } = await supabase
      .from("categories")
      .delete()
      .eq("id", category.id);

    if (deleteError) {
      setError(deleteError.message);
      return;
    }

    setMessage("Category deleted successfully.");
    await loadData();
  };

  const filteredCategories = categories.filter((category) => {
    const value = search.toLowerCase();

    const matchesSearch =
      (category.name || "").toLowerCase().includes(value) ||
      (category.slug || "").toLowerCase().includes(value);

    const matchesFilter =
      filter === "all" ||
      (filter === "active" && category.is_active) ||
      (filter === "inactive" && !category.is_active);

    return matchesSearch && matchesFilter;
  });

  const activeCount = categories.filter((c) => c.is_active).length;
  const totalAssignedProducts = products.length;

  return (
    <div className="categories-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">STORE MANAGEMENT</span>
          <h1>Categories</h1>
          <p>Organize and manage your store product categories.</p>
        </div>

        <button className="primary-btn" onClick={openAddForm}>
          ＋ Add Category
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
          <span>Total Categories</span>
          <strong>{categories.length}</strong>
          <small>All created categories</small>
        </div>

        <div className="summary-card">
          <span>Active Categories</span>
          <strong>{activeCount}</strong>
          <small>Visible in the store</small>
        </div>

        <div className="summary-card">
          <span>Products Assigned</span>
          <strong>{totalAssignedProducts}</strong>
          <small>Products across all categories</small>
        </div>
      </div>

      <section className="categories-panel">
        <div className="toolbar">
          <div>
            <h3>All Categories</h3>
            <p>{filteredCategories.length} categories found</p>
          </div>

          <div className="filters">
            <input
              type="search"
              placeholder="Search categories..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />

            <select
              value={filter}
              onChange={(e) => setFilter(e.target.value)}
            >
              <option value="all">All Categories</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>

            <button className="refresh-btn" onClick={loadData}>
              ↻
            </button>
          </div>
        </div>

        {loading ? (
          <div className="empty-state">Loading categories...</div>
        ) : filteredCategories.length === 0 ? (
          <div className="empty-state">
            <span>◈</span>
            <strong>No categories found</strong>
            <p>Create a category to organize your products.</p>
          </div>
        ) : (
          <div className="category-grid">
            {filteredCategories.map((category) => (
              <div className="category-card" key={category.id}>
                <div className="category-image">
                  {category.image_url ? (
                    <img
                      src={category.image_url}
                      alt={category.name}
                    />
                  ) : (
                    <span>◈</span>
                  )}

                  <span
                    className={`category-status ${
                      category.is_active ? "active" : "inactive"
                    }`}
                  >
                    {category.is_active ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="category-details">
                  <h3>{category.name}</h3>
                  <small>/{category.slug}</small>

                  <p>
                    {category.description || "No description added."}
                  </p>

                  <div className="product-count">
                    <strong>{getProductCount(category.id)}</strong>
                    <span>Products</span>
                  </div>

                  <div className="card-actions">
                    <button
                      className="edit-btn"
                      onClick={() => openEditForm(category)}
                    >
                      Edit
                    </button>

                    <button
                      className="status-btn"
                      onClick={() => toggleStatus(category)}
                    >
                      {category.is_active ? "Deactivate" : "Activate"}
                    </button>

                    <button
                      className="delete-btn"
                      onClick={() => deleteCategory(category)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {showForm && (
        <div className="modal-overlay">
          <div className="category-modal">
            <div className="modal-heading">
              <div>
                <span className="eyebrow">CATEGORY MANAGEMENT</span>
                <h2>{editingId ? "Edit Category" : "Create Category"}</h2>
                <p>Enter the category information below.</p>
              </div>

              <button
                className="close-btn"
                onClick={() => setShowForm(false)}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>Category Name *</label>
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="e.g. Electronics"
                  required
                />
              </div>

              <div className="form-group">
                <label>Category Image URL</label>
                <input
                  type="url"
                  name="image_url"
                  value={form.image_url}
                  onChange={handleChange}
                  placeholder="https://example.com/category.jpg"
                />
              </div>

              {form.image_url && (
                <div className="image-preview">
                  <span>Image Preview</span>
                  <img
                    src={form.image_url}
                    alt="Category preview"
                  />
                </div>
              )}

              <div className="form-group">
                <label>Description</label>
                <textarea
                  name="description"
                  rows="4"
                  value={form.description}
                  onChange={handleChange}
                  placeholder="Write category description..."
                />
              </div>

              <div className="checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    name="is_active"
                    checked={form.is_active}
                    onChange={handleChange}
                  />
                  Make this category active and visible in the store
                </label>
              </div>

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
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Category"
                    : "Save Category"}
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

        .categories-page {
          width: 100%;
        }

        .page-heading {
          display: flex;
          align-items: center;
          justify-content: space-between;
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
          padding: 12px 17px;
          border-radius: 8px;
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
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
          background: #fff;
          border: 1px solid #eeeae2;
          border-radius: 11px;
          padding: 19px;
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

        .categories-panel {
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
          margin-bottom: 22px;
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
          background: white;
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

        .category-grid {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 17px;
        }

        .category-card {
          min-width: 0;
          overflow: hidden;
          border: 1px solid #eeeae2;
          border-radius: 11px;
          background: #fff;
          transition: 0.2s;
        }

        .category-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 25px rgba(60,45,15,0.06);
        }

        .category-image {
          height: 145px;
          position: relative;
          display: grid;
          place-items: center;
          background: #f8f4eb;
          overflow: hidden;
        }

        .category-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
        }

        .category-image > span:first-child {
          font-size: 43px;
          color: #c39736;
        }

        .category-status {
          position: absolute;
          top: 11px;
          right: 11px;
          border-radius: 20px;
          padding: 6px 10px;
          font-size: 9px;
          font-weight: 700;
        }

        .category-status.active {
          background: #eaf7ed;
          color: #398451;
        }

        .category-status.inactive {
          background: #f1eee8;
          color: #817b70;
        }

        .category-details {
          padding: 16px;
        }

        .category-details h3 {
          color: #34312b;
          font-size: 15px;
          margin: 0 0 5px;
        }

        .category-details > small {
          color: #b18a3a;
          font-size: 10px;
        }

        .category-details p {
          height: 34px;
          overflow: hidden;
          color: #999;
          font-size: 11px;
          line-height: 1.5;
          margin: 12px 0;
        }

        .product-count {
          display: flex;
          align-items: center;
          gap: 7px;
          border-top: 1px solid #f0ede7;
          padding-top: 12px;
          color: #777;
          font-size: 10px;
        }

        .product-count strong {
          color: #a77d27;
          font-size: 17px;
        }

        .card-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 7px;
          margin-top: 15px;
        }

        .card-actions button {
          flex: 1;
          padding: 8px 6px;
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

        .status-btn {
          border: 1px solid #e4e9dc;
          background: #f4f8ef;
          color: #65824c;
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
          background: rgba(28,25,19,0.48);
          display: flex;
          justify-content: center;
          align-items: center;
          padding: 20px;
        }

        .category-modal {
          width: 100%;
          max-width: 540px;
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
          border: none;
          border-radius: 7px;
          background: #f5f2eb;
          color: #777;
          font-size: 21px;
          cursor: pointer;
        }

        .form-group {
          margin-bottom: 17px;
        }

        .form-group label {
          display: block;
          margin-bottom: 8px;
          color: #514d45;
          font-size: 11px;
          font-weight: 700;
        }

        .form-group input,
        .form-group textarea {
          width: 100%;
          padding: 11px;
          border: 1px solid #e8e4da;
          border-radius: 7px;
          outline: none;
          color: #444;
          background: white;
          font-size: 12px;
          font-family: inherit;
        }

        .form-group input:focus,
        .form-group textarea:focus {
          border-color: #c39736;
        }

        .form-group textarea {
          resize: vertical;
        }

        .image-preview {
          display: flex;
          align-items: center;
          gap: 13px;
          margin: -5px 0 17px;
          color: #999;
          font-size: 10px;
        }

        .image-preview img {
          width: 65px;
          height: 55px;
          object-fit: cover;
          border-radius: 6px;
        }

        .checkbox-group {
          margin: 15px 0;
        }

        .checkbox-group label {
          display: flex;
          align-items: center;
          gap: 9px;
          color: #666;
          font-size: 11px;
          cursor: pointer;
        }

        .checkbox-group input {
          accent-color: #c39736;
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
          padding: 11px 17px;
          border: 1px solid #e8e4da;
          border-radius: 7px;
          background: white;
          color: #777;
          font-size: 11px;
          font-weight: 700;
          cursor: pointer;
        }

        @media(max-width: 1050px) {
          .category-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media(max-width: 700px) {
          .page-heading,
          .toolbar {
            align-items: flex-start;
            flex-direction: column;
          }

          .filters {
            width: 100%;
            flex-wrap: wrap;
          }

          .filters input {
            flex: 1;
            min-width: 0;
          }

          .category-grid {
            grid-template-columns: 1fr;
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

          .category-modal {
            padding: 19px;
          }
        }
      `}</style>
    </div>
  );
}
