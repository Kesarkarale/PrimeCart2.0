
"use client";

import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export default function ReviewsPage() {
  const supabase = createClient();

  const [reviews, setReviews] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("all");
  const [selectedReview, setSelectedReview] = useState(null);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [updating, setUpdating] = useState(false);

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [reviewsResult, profilesResult, productsResult] =
        await Promise.all([
          supabase
            .from("reviews")
            .select("*")
            .order("created_at", { ascending: false }),

          supabase
            .from("profiles")
            .select("id, full_name, email"),

          supabase
            .from("products")
            .select("id, name, image_url"),
        ]);

      if (reviewsResult.error) throw reviewsResult.error;
      if (profilesResult.error) throw profilesResult.error;
      if (productsResult.error) throw productsResult.error;

      setReviews(reviewsResult.data || []);
      setProfiles(profilesResult.data || []);
      setProducts(productsResult.data || []);
    } catch (err) {
      setError(err.message || "Unable to load reviews.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const getCustomer = (userId) =>
    profiles.find((profile) => profile.id === userId);

  const getProduct = (productId) =>
    products.find((product) => product.id === productId);

  const approvedCount = reviews.filter(
    (review) => review.is_approved
  ).length;

  const pendingCount = reviews.filter(
    (review) => !review.is_approved
  ).length;

  const averageRating =
    reviews.length > 0
      ? (
          reviews.reduce(
            (total, review) => total + Number(review.rating || 0),
            0
          ) / reviews.length
        ).toFixed(1)
      : "0.0";

  const filteredReviews = reviews.filter((review) => {
    const customer = getCustomer(review.user_id);
    const product = getProduct(review.product_id);
    const term = search.toLowerCase();

    const matchesSearch =
      (customer?.full_name || "").toLowerCase().includes(term) ||
      (customer?.email || "").toLowerCase().includes(term) ||
      (product?.name || "").toLowerCase().includes(term) ||
      (review.comment || "").toLowerCase().includes(term);

    const matchesFilter =
      filter === "all" ||
      (filter === "approved" && review.is_approved) ||
      (filter === "pending" && !review.is_approved);

    return matchesSearch && matchesFilter;
  });

  const updateReview = async (review, approved) => {
    setUpdating(true);
    setError("");
    setMessage("");

    try {
      const { error } = await supabase
        .from("reviews")
        .update({ is_approved: approved })
        .eq("id", review.id);

      if (error) throw error;

      setMessage(
        approved
          ? "Review approved successfully."
          : "Review moved to pending."
      );

      setSelectedReview(null);
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to update review.");
    } finally {
      setUpdating(false);
    }
  };

  const deleteReview = async (review) => {
    const confirmed = window.confirm(
      "Are you sure you want to permanently delete this review?"
    );

    if (!confirmed) return;

    setError("");
    setMessage("");

    try {
      const { error } = await supabase
        .from("reviews")
        .delete()
        .eq("id", review.id);

      if (error) throw error;

      setMessage("Review deleted successfully.");
      setSelectedReview(null);
      await loadData();
    } catch (err) {
      setError(err.message || "Unable to delete review.");
    }
  };

  const formatDate = (date) =>
    date
      ? new Date(date).toLocaleDateString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
        })
      : "-";

  const renderStars = (rating) => (
    <span className="stars">
      {"★".repeat(Math.max(0, Math.min(5, Number(rating || 0))))}
      <span className="empty-stars">
        {"★".repeat(5 - Math.max(0, Math.min(5, Number(rating || 0))))}
      </span>
    </span>
  );

  return (
    <div className="reviews-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">CUSTOMER FEEDBACK</span>
          <h1>Reviews & Ratings</h1>
          <p>Manage product reviews and customer feedback.</p>
        </div>

        <button className="refresh-btn" onClick={loadData}>
          ↻ Refresh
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
          <span>Total Reviews</span>
          <strong>{reviews.length}</strong>
          <small>All submitted reviews</small>
        </div>

        <div className="stat-card">
          <span>Approved Reviews</span>
          <strong>{approvedCount}</strong>
          <small>Visible to customers if product policies allow</small>
        </div>

        <div className="stat-card">
          <span>Pending Reviews</span>
          <strong>{pendingCount}</strong>
          <small>Waiting for moderation</small>
        </div>

        <div className="stat-card">
          <span>Average Rating</span>
          <strong>{averageRating} / 5</strong>
          <div className="average-stars">
            {renderStars(Math.round(Number(averageRating)))}
          </div>
        </div>
      </div>

      <section className="reviews-panel">
        <div className="panel-heading">
          <div>
            <h3>All Customer Reviews</h3>
            <p>{filteredReviews.length} reviews found</p>
          </div>
        </div>

        <div className="filters">
          <input
            type="search"
            placeholder="Search customer, product or comment..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />

          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
          >
            <option value="all">All Reviews</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
          </select>
        </div>

        {loading ? (
          <div className="empty-state">Loading reviews...</div>
        ) : filteredReviews.length === 0 ? (
          <div className="empty-state">
            <span>☆</span>
            <strong>No reviews found</strong>
            <p>Customer reviews will appear here.</p>
          </div>
        ) : (
          <div className="reviews-list">
            {filteredReviews.map((review) => {
              const customer = getCustomer(review.user_id);
              const product = getProduct(review.product_id);

              return (
                <div className="review-card" key={review.id}>
                  <div className="review-top">
                    <div className="customer-avatar">
                      {(customer?.full_name || "C")
                        .charAt(0)
                        .toUpperCase()}
                    </div>

                    <div className="customer-details">
                      <strong>{customer?.full_name || "Customer"}</strong>
                      <small>{customer?.email || "Email unavailable"}</small>
                    </div>

                    <span
                      className={`review-status ${
                        review.is_approved ? "approved" : "pending"
                      }`}
                    >
                      {review.is_approved ? "Approved" : "Pending"}
                    </span>
                  </div>

                  <div className="product-row">
                    {product?.image_url ? (
                      <img src={product.image_url} alt={product.name} />
                    ) : (
                      <div className="product-placeholder">◈</div>
                    )}

                    <div>
                      <small>PRODUCT</small>
                      <strong>{product?.name || "Product unavailable"}</strong>
                    </div>
                  </div>

                  <div className="rating-row">
                    {renderStars(review.rating)}
                    <span>{Number(review.rating || 0)} / 5</span>
                  </div>

                  <p className="review-comment">
                    {review.comment || "No written comment provided."}
                  </p>

                  <div className="review-footer">
                    <small>{formatDate(review.created_at)}</small>

                    <button
                      className="view-btn"
                      onClick={() => setSelectedReview(review)}
                    >
                      View Details
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {selectedReview && (
        <div
          className="modal-overlay"
          onClick={() => setSelectedReview(null)}
        >
          <div
            className="review-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="modal-heading">
              <div>
                <span className="eyebrow">REVIEW MODERATION</span>
                <h2>Review Details</h2>
              </div>

              <button
                className="close-btn"
                onClick={() => setSelectedReview(null)}
              >
                ×
              </button>
            </div>

            <div className="modal-info">
              <div>
                <small>Customer</small>
                <strong>
                  {getCustomer(selectedReview.user_id)?.full_name ||
                    "Customer"}
                </strong>
              </div>

              <div>
                <small>Email</small>
                <strong>
                  {getCustomer(selectedReview.user_id)?.email || "-"}
                </strong>
              </div>

              <div>
                <small>Product</small>
                <strong>
                  {getProduct(selectedReview.product_id)?.name ||
                    "Product unavailable"}
                </strong>
              </div>

              <div>
                <small>Submitted On</small>
                <strong>{formatDate(selectedReview.created_at)}</strong>
              </div>
            </div>

            <div className="modal-rating">
              <small>Customer Rating</small>
              <div>
                {renderStars(selectedReview.rating)}
                <strong>{selectedReview.rating} / 5</strong>
              </div>
            </div>

            <div className="comment-box">
              <small>Customer Comment</small>
              <p>
                {selectedReview.comment ||
                  "No written comment provided."}
              </p>
            </div>

            <div className="modal-actions">
              {selectedReview.is_approved ? (
                <button
                  className="pending-btn"
                  disabled={updating}
                  onClick={() => updateReview(selectedReview, false)}
                >
                  Move to Pending
                </button>
              ) : (
                <button
                  className="approve-btn"
                  disabled={updating}
                  onClick={() => updateReview(selectedReview, true)}
                >
                  {updating ? "Updating..." : "✓ Approve Review"}
                </button>
              )}

              <button
                className="delete-btn"
                disabled={updating}
                onClick={() => deleteReview(selectedReview)}
              >
                Delete Review
              </button>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        * {
          box-sizing: border-box;
        }

        .reviews-page {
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
          margin-bottom: 22px;
        }

        .stat-card {
          padding: 19px;
          border: 1px solid #eeeae2;
          border-radius: 11px;
          background: white;
        }

        .stat-card span {
          color: #89857d;
          font-size: 11px;
        }

        .stat-card strong {
          display: block;
          margin: 10px 0 6px;
          font-size: 23px;
        }

        .stat-card small {
          color: #aaa49a;
          font-size: 10px;
        }

        .average-stars {
          margin-top: 8px;
        }

        .stars {
          color: #e4ad36;
          letter-spacing: 2px;
          font-size: 14px;
        }

        .empty-stars {
          color: #e9e5dc;
        }

        .reviews-panel {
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

        .reviews-list {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 15px;
        }

        .review-card {
          padding: 17px;
          border: 1px solid #eeeae2;
          border-radius: 10px;
          background: #fff;
        }

        .review-top {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .customer-avatar {
          display: grid;
          place-items: center;
          width: 38px;
          height: 38px;
          flex-shrink: 0;
          border-radius: 50%;
          background: #fbf1d9;
          color: #a67c28;
          font-weight: 800;
        }

        .customer-details {
          flex: 1;
          min-width: 0;
        }

        .customer-details strong {
          display: block;
          color: #39352f;
          font-size: 11px;
        }

        .customer-details small {
          display: block;
          overflow: hidden;
          margin-top: 4px;
          color: #999;
          font-size: 9px;
          text-overflow: ellipsis;
        }

        .review-status {
          padding: 6px 9px;
          border-radius: 20px;
          font-size: 9px;
          font-weight: 700;
        }

        .review-status.approved {
          background: #eaf7ed;
          color: #398451;
        }

        .review-status.pending {
          background: #fff5e7;
          color: #b27b26;
        }

        .product-row {
          display: flex;
          align-items: center;
          gap: 10px;
          margin-top: 17px;
          padding: 10px;
          border-radius: 7px;
          background: #faf8f3;
        }

        .product-row img,
        .product-placeholder {
          width: 39px;
          height: 39px;
          flex-shrink: 0;
          border-radius: 6px;
          object-fit: cover;
          background: #f1eadb;
        }

        .product-placeholder {
          display: grid;
          place-items: center;
          color: #c39736;
          font-size: 20px;
        }

        .product-row small {
          display: block;
          margin-bottom: 4px;
          color: #999;
          font-size: 8px;
          letter-spacing: 1px;
        }

        .product-row strong {
          color: #45413a;
          font-size: 10px;
        }

        .rating-row {
          display: flex;
          align-items: center;
          gap: 9px;
          margin-top: 15px;
        }

        .rating-row > span:last-child {
          color: #999;
          font-size: 10px;
        }

        .review-comment {
          display: -webkit-box;
          overflow: hidden;
          min-height: 40px;
          margin: 12px 0;
          color: #68635b;
          font-size: 11px;
          line-height: 1.7;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
        }

        .review-footer {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 10px;
          padding-top: 12px;
          border-top: 1px solid #f0ede7;
        }

        .review-footer small {
          color: #aaa;
          font-size: 9px;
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

        .review-modal {
          width: 100%;
          max-width: 520px;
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

        .modal-info {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 16px;
          padding-bottom: 18px;
          border-bottom: 1px solid #eeeae2;
        }

        .modal-info small,
        .modal-rating small,
        .comment-box small {
          display: block;
          margin-bottom: 6px;
          color: #999;
          font-size: 10px;
        }

        .modal-info strong {
          color: #45413a;
          font-size: 11px;
          overflow-wrap: anywhere;
        }

        .modal-rating {
          padding: 17px 0;
          border-bottom: 1px solid #eeeae2;
        }

        .modal-rating div {
          display: flex;
          align-items: center;
          gap: 10px;
        }

        .modal-rating strong {
          color: #45413a;
          font-size: 11px;
        }

        .comment-box {
          margin-top: 17px;
          padding: 14px;
          border-radius: 8px;
          background: #faf8f3;
        }

        .comment-box p {
          margin: 0;
          color: #625e56;
          font-size: 12px;
          line-height: 1.7;
          overflow-wrap: anywhere;
        }

        .modal-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 9px;
          margin-top: 22px;
        }

        .modal-actions button {
          flex: 1;
          min-width: 120px;
          padding: 11px 12px;
          border: none;
          border-radius: 7px;
          font-size: 10px;
          font-weight: 700;
          cursor: pointer;
        }

        .approve-btn {
          background: #eaf7ed;
          color: #398451;
        }

        .pending-btn {
          background: #fff5e7;
          color: #b27b26;
        }

        .delete-btn {
          background: #fff0ef;
          color: #bd5147;
        }

        .modal-actions button:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }

        @media(max-width: 950px) {
          .stats-grid {
            grid-template-columns: repeat(2, 1fr);
          }

          .reviews-list {
            grid-template-columns: 1fr;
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

          .modal-info {
            grid-template-columns: 1fr;
          }

          .review-modal {
            padding: 18px;
          }
        }
      `}</style>
    </div>
  );
}
