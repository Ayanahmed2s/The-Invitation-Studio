

import { useEffect, useMemo, useState } from 'react';
import { deleteAdminItem, getAdminItems } from '../../lib/api.js';


const formatMoney = (amount) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(amount || 0));

export default function AdminItems({
  onEdit,
  onPreview,
}) {
  const [items, setItems] = useState([]);
  const [error, setError] = useState('');
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");

  useEffect(() => {
    getAdminItems()
      .then(setItems)
      .catch((loadError) => setError(loadError.message || 'Could not load designs. Please try again.'));
  }, []);
  const safeItems = items;

  const stats = useMemo(() => {
    return {
      total: safeItems.length,
      published: safeItems.filter(
        (item) => item.status === "live"
      ).length,
      drafts: safeItems.filter(
        (item) => item.status === "draft"
      ).length,
      likes: safeItems.reduce(
        (sum, item) => sum + Number(item.likes || 0),
        0
      ),
    };
  }, [safeItems]);

  const categories = [
    ...new Set(safeItems.map((item) => item.category).filter(Boolean)),
  ];

  const filteredItems = useMemo(() => {
    let result = safeItems.filter((item) => {
      const matchesSearch = item.title
        ?.toLowerCase()
        .includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "all" || item.status === statusFilter;

      const matchesCategory =
        categoryFilter === "all" || item.category === categoryFilter;

      const matchesType =
        typeFilter === "all" || item.type === typeFilter;

      return (
        matchesSearch &&
        matchesStatus &&
        matchesCategory &&
        matchesType
      );
    });

    result = [...result].sort((a, b) => {
      if (sortBy === "price-high") return Number(b.price_inr || 0) - Number(a.price_inr || 0);
      if (sortBy === "price-low") return Number(a.price_inr || 0) - Number(b.price_inr || 0);
      if (sortBy === "likes") return Number(b.likes || 0) - Number(a.likes || 0);
      return new Date(b.created_at || 0) - new Date(a.created_at || 0);
    });

    return result;
  }, [
    safeItems,
    search,
    statusFilter,
    categoryFilter,
    typeFilter,
    sortBy,
  ]);

  const handleDelete = (item) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.title}"?`
    );

    if (!confirmed) return;

    deleteAdminItem(item.id)
      .then(() => setItems((current) => current.filter((entry) => entry.id !== item.id)))
      .catch((deleteError) => setError(deleteError.message || 'Could not delete the item.'));
  };
  const handleEdit = (item) => {
    onEdit?.(item);
  };
  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
    setCategoryFilter("all");
    setTypeFilter("all");
    setSortBy("newest");
  };

  return (
    <main className="admin-inventory">
      <div className="admin-inventory__container">
        {/* Header */}
        <header className="admin-header">
          <div>
            <p className="admin-eyebrow">WORKSPACE / INVENTORY</p>
            <h1>Invitation Library</h1>
            <p className="admin-header__description">
              Manage your collection, pricing and publication status.
            </p>
          </div>

          <button
            className="admin-primary-btn"
            onClick={() => onEdit?.(null)}
          >
            <span>＋</span> Add new item
          </button>
        </header>

        {/* Statistics */}
        <section className="admin-stats">
          <StatCard
            label="Total invitations"
            value={stats.total}
            note="Across your collection"
            icon="▦"
          />
          <StatCard
            label="Published"
            value={stats.published}
            note="Visible in the gallery"
            icon="↗"
            accent="green"
          />
          <StatCard
            label="Drafts"
            value={stats.drafts}
            note="Not yet published"
            icon="◷"
            accent="amber"
          />
          <StatCard
            label="Total likes"
            value={stats.likes.toLocaleString("en-IN")}
            note="Across all invitations"
            icon="♡"
          />
        </section>

        {/* Inventory */}
        <section className="admin-panel">
          <div className="admin-panel__heading">
            <div>
              <p className="admin-eyebrow">YOUR COLLECTION</p>
              <h2>All invitations</h2>
            </div>
            <span className="admin-result-count">
              {filteredItems.length} items
            </span>
          </div>

          {/* Filters */}
          <div className="admin-toolbar">
            <div className="admin-search">
              <span>⌕</span>
              <input
                type="search"
                placeholder="Search invitations..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by status"
            >
              <option value="all">All statuses</option>
              <option value="live">Published</option>
              <option value="draft">Draft</option>
            </select>

            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              aria-label="Filter by category"
            >
              <option value="all">All categories</option>
              {categories.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>

            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              aria-label="Filter by format"
            >
              <option value="all">All formats</option>
              <option value="website">Website</option>
              <option value="pdf">PDF</option>
              <option value="video">Video</option>
            </select>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              aria-label="Sort invitations"
            >
              <option value="newest">Newest first</option>
              <option value="price-high">Highest price</option>
              <option value="price-low">Lowest price</option>
              <option value="likes">Most liked</option>
            </select>
          </div>

          {/* Table */}
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Invitation</th>
                  <th>Format</th>
                  <th>Status</th>
                  <th>Deployment</th>
                  <th>Cost</th>
                  <th>Price</th>
                  <th>Profit</th>
                  <th>Likes</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {error && (
                  <tr>
                    <td colSpan="9"><p className="error" role="alert">{error}</p></td>
                  </tr>
                )}
                {filteredItems.map((item) => {
                  const profit =
                    Number(item.price || 0) - Number(item.cost || 0);

                  return (
                    <tr key={item.id}>
                      <td>
                        <div className="admin-item-cell">
                          <div className="admin-item-thumbnail">
                            {item.title?.charAt(0)?.toUpperCase() || "I"}
                          </div>
                          <div>
                            <strong>{item.title}</strong>
                            <span>{item.category}</span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="admin-format">
                          {item.type}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`admin-status admin-status--${item.status}`}
                        >
                          <i />
                          {item.status}
                        </span>
                      </td>

                      <td>
                        {item.type === "website" ? (
                          <span
                            className={`admin-deployment ${
                              item.deploymentStatus === "deployed"
                                ? "is-deployed"
                                : "is-not-deployed"
                            }`}
                          >
                            {item.deploymentStatus === "deployed"
                              ? "Deployed"
                              : "Not deployed"}
                          </span>
                        ) : (
                          <span className="admin-na">—</span>
                        )}
                      </td>

                      <td>{formatMoney(item.price_inr)}</td>
                      <td className="admin-price">
                        {formatMoney(item.price_inr)}
                      </td>
                      <td
                        className={
                          profit >= 0
                            ? "admin-profit"
                            : "admin-loss"
                        }
                      >
                        {formatMoney(profit)}
                      </td>
                      <td>
                        <span className="admin-likes">
                          ♡ {Number(item.likes || 0)}
                        </span>
                      </td>

                      <td>
                        <div className="admin-actions">
                          <button
                            title="Preview"
                            aria-label={`Preview ${item.title}`}
                            onClick={() => onPreview?.(item)}
                          >
                            ↗
                          </button>
                          <button
                            title="Edit"
                            aria-label={`Edit ${item.title}`}
                            onClick={() => handleEdit(item)}
                          >
                            ✎
                          </button>
                          <button
                            title="Delete"
                            aria-label={`Delete ${item.title}`}
                            className="admin-delete-btn"
                            onClick={() => handleDelete(item)}
                          >
                            ×
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {filteredItems.length === 0 && (
                  <tr>
                    <td colSpan="9">
                      <div className="admin-empty">
                        <span>⌕</span>
                        <h3>No invitations found</h3>
                        <p>Try changing your search or filters.</p>
                        <button onClick={clearFilters}>
                          Clear filters
                        </button>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <footer className="admin-table-footer">
            <span>
              Showing {filteredItems.length} of {safeItems.length} invitations
            </span>
            <button onClick={clearFilters}>Reset filters</button>
          </footer>
        </section>

        <p className="admin-bottom-note">
          Your collection · Invitation Studio
        </p>
      </div>
    </main>
  );
}

function StatCard({ label, value, note, icon, accent = "" }) {
  return (
    <article className="admin-stat-card">
      <div className="admin-stat-card__top">
        <span>{label}</span>
        <span className={`admin-stat-icon ${accent}`}>{icon}</span>
      </div>
      <strong>{value}</strong>
      <p>{note}</p>
    </article>
  );
}
