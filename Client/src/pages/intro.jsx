
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { getItems } from '../lib/api.js';
import { cld, money, percentOff } from '../lib/format.js';

const CATEGORIES = [
  'All',
  'Hyderabadi Muslim',
  'Hindu',
  'Christian',
  'Modern',
];

const TYPES = ['All', 'website', 'video', 'pdf'];

const TYPE_LABELS = {
  website: 'Website',
  video: 'Video',
  pdf: 'PDF',
};

export default function Intro() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  const [category, setCategory] = useState('All');
  const [type, setType] = useState('All');
  const [q, setQ] = useState('');

  useEffect(() => {
    getItems()
      .then(setItems)
      .catch(() => setError('Could not load designs. Please try again.'));
  }, []);

  const shown = useMemo(() => {
    if (!items) return [];
console.log('items:', items);
    const search = q.trim().toLowerCase();

    return items.filter((item) =>
      (category === 'All' || item.category === category) &&
      (type === 'All' || item.type === type) &&
      (item.title || '').toLowerCase().includes(search)
    );
  }, [items, category, type, q]);
  return (
    <main className="gallery-page">
      <div className="gallery-shell">

        {/* Catalogue introduction */}
        <section className="gallery-intro">
          <div className="gallery-eyebrow">
            <span className="eyebrow-line" />
            THE INVITATION STUDIO
            <span className="eyebrow-line" />
          </div>

          <h1>
            Find the invitation
            <br />
            <span>that tells your story.</span>
          </h1>

          <p className="gallery-description">
            Explore a curated collection of digital wedding invitations,
            beautifully created for celebrations worth remembering.
          </p>

          <div className="gallery-intro-meta">
            <span>INVITATION WEBSITES</span>
            <i />
            <span>INVITATION PDF</span>
            <i />
            <span>INVITATION VIDEOS</span>
          </div>
        </section>

        {/* Collection controls */}
        <section className="gallery-controls" aria-label="Filter designs">
          <div className="gallery-controls-top">
            <div>
              <span className="gallery-section-label">THE COLLECTION</span>
              <h2>Explore designs</h2>
            </div>

            <span className="gallery-count">
              {items ? `${shown.length} DESIGNS` : 'LOADING'}
            </span>
          </div>

          <div className="gallery-search-wrap">
            <svg
              viewBox="0 0 24 24"
              aria-hidden="true"
              className="gallery-search-icon"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m16 16 4 4" />
            </svg>

            <input
              className="gallery-search"
              placeholder="Search invitation designs..."
              aria-label="Search invitation designs"
              value={q}
              onChange={(e) => setQ(e.target.value)}
            />

            {q && (
              <button
                type="button"
                className="gallery-clear-search"
                onClick={() => setQ('')}
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>

          <div className="gallery-filter-group">
            <span className="filter-heading">BY CELEBRATION</span>

            <div className="gallery-chips" role="group" aria-label="Category">
              {CATEGORIES.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`gallery-chip ${c === category ? 'active' : ''}`}
                  aria-pressed={c === category}
                  onClick={() => setCategory(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          <div className="gallery-filter-group gallery-type-group">
            <span className="filter-heading">BY FORMAT</span>

            <div className="gallery-chips" role="group" aria-label="Type">
              {TYPES.map((t) => (
                <button
                  key={t}
                  type="button"
                  className={`gallery-chip type-chip ${t === type ? 'active' : ''}`}
                  aria-pressed={t === type}
                  onClick={() => setType(t)}
                >
                  {t === 'All' ? 'All formats' : TYPE_LABELS[t]}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Catalogue results */}
        <section className="gallery-results" aria-label="Invitation designs">
          {error && (
            <div className="gallery-message error">
              <span>Something went wrong</span>
              <p>{error}</p>
            </div>
          )}

          {!items && !error && (
            <div className="gallery-loading">
              <span className="loading-orbit" />
              <p>Curating the collection...</p>
            </div>
          )}

          {items && items.length === 0 && (
            <div className="gallery-message">
              <span>The collection is growing</span>
              <p>No designs have been published yet.</p>
            </div>
          )}

          {items && items.length > 0 && shown.length === 0 && (
            <div className="gallery-message">
              <span>No matching designs</span>
              <p>Try another search or change your filters.</p>
              <button
                className="reset-filters"
                onClick={() => {
                  setCategory('All');
                  setType('All');
                  setQ('');
                }}
              >
                Clear all filters
              </button>
            </div>
          )}

          <div className="gallery-grid">
            {shown.map((item, index) => {
              const off = percentOff(
                item.price_inr,
                item.discount_inr
              );

              const hasPrice = item.price_inr != null;

              return (
                <Link
                  key={item.id}
                  to={`/d/${item.slug}`}
                  className="gallery-card"
                  style={{ '--card-index': index }}
                >
                  <div className="gallery-card-media">
                    {item.thumbnail_url ? (
                      <img
                        src={cld(item.thumbnail_url)}
                        alt={`${item.title} invitation preview`}
                        loading="lazy"
                        decoding="async"
                      />
                    ) : (
                      <div className="gallery-card-placeholder">
                        <span>{TYPE_LABELS[item.type] || item.type}</span>
                        <div className="placeholder-ornament">✳</div>
                        <small>INVITATION COLLECTION</small>
                      </div>
                    )}

                    <span className="gallery-format">
                      {TYPE_LABELS[item.type] || item.type}
                    </span>

                    <span className="gallery-card-arrow" aria-hidden="true">
                      ↗
                    </span>
                  </div>

                  <div className="gallery-card-content">
                    <div className="gallery-card-heading">
                      <div>
                        <span className="gallery-card-category">
                          {item.category}
                        </span>
                        <h3>{item.title}</h3>
                      </div>
                    </div>

                    <div className="gallery-card-footer">
                      <div className="gallery-price">
                        {hasPrice ? (
                          <>
                            {off > 0 && (
                              <s>{money(item.price_inr, 'INR')}</s>
                            )}
                            <strong>
                              {money(
                                off > 0
                                  ? item.discount_inr
                                  : item.price_inr,
                                'INR'
                              )}
                            </strong>
                          </>
                        ) : (
                          <span className="price-on-request">
                            Price on request
                          </span>
                        )}
                      </div>

                      {off > 0 && (
                        <span className="gallery-discount">
                          {off}% OFF
                        </span>
                      )}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <footer className="gallery-footer">
          <span>MADE FOR MOMENTS THAT MATTER</span>
          <span>© {new Date().getFullYear()} · ALL DESIGNS</span>
        </footer>
      </div>
    </main>
  );
}
