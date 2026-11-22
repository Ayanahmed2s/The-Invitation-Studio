
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  getItem,
  getSettings,
  logEnquiry,
} from '../lib/api.js';
import {
  money,
  percentOff,
  waLink,
  embedUrl,
  cld,
} from '../lib/format.js';
import { DEVICES } from '../lib/devices.js';
import DeviceFrame from '../components/DeviceFrame.jsx';

const LANGS = [
  { id: 'en', label: 'English', field: 'desc_en', dir: 'ltr' },
  { id: 'te', label: 'తెలుగు', field: 'desc_te', dir: 'ltr' },
  { id: 'ur', label: 'اردو', field: 'desc_ur', dir: 'rtl' },
];

const TYPE_LABELS = {
  website: 'Website invitation',
  video: 'Wedding film',
  pdf: 'PDF invitation',
};

export default function Detail() {
  const { slug } = useParams();

  const [item, setItem] = useState(null);
  const [settings, setSettings] = useState({});
  const [error, setError] = useState('');
  const [currency, setCurrency] = useState('INR');
  const [deviceId, setDeviceId] = useState(DEVICES[0].id);
  const [lang, setLang] = useState('en');

  useEffect(() => {
    setItem(null);
    setError('');

    getItem(slug)
      .then(setItem)
      .catch(() => setError('Design not found.'));

    getSettings()
      .then(setSettings)
      .catch(() => {});
  }, [slug]);

  if (error) {
    return (
      <main className="detail-page">
        <div className="detail-shell detail-state">
          <span className="detail-eyebrow">THE COLLECTION</span>
          <h1>Design not found</h1>
          <p>The invitation you're looking for may no longer be available.</p>
          <Link to="/" className="detail-back-button">
            ← Back to all designs
          </Link>
        </div>
      </main>
    );
  }

  if (!item) {
    return (
      <main className="detail-page">
        <div className="detail-shell detail-state">
          <span className="detail-loading-orbit" />
          <p>Preparing your invitation preview...</p>
        </div>
      </main>
    );
  }

  const cur = currency.toLowerCase();
  const price = item[`price_${cur}`];
  const disc = item[`discount_${cur}`];
  const off = percentOff(price, disc);

  const device = DEVICES.find((d) => d.id === deviceId) || DEVICES[0];

  const langs = LANGS.filter((l) => item[l.field]);
  const active = langs.find((l) => l.id === lang) || langs[0];

  const pageUrl = window.location.href;

  const order = () => {
    logEnquiry(item.id, currency);

    window.open(
      waLink(settings.whatsapp_number, item.title, pageUrl),
      '_blank',
      'noopener'
    );
  };

  return (
    <main className="detail-page">
      <div className="detail-shell">

        {/* Breadcrumb */}
        <nav className="detail-breadcrumb" aria-label="Breadcrumb">
          <Link to="/">← All designs</Link>
          <span>/</span>
          <span>{item.title}</span>
        </nav>

        {/* Invitation heading */}
        <header className="detail-header">
          <div className="detail-eyebrow">
            <span className="eyebrow-line" />
            THE INVITATION COLLECTION
            <span className="eyebrow-line" />
          </div>

          <h1>{item.title}</h1>

          <div className="detail-meta">
            <span>{item.category}</span>
            <i />
            <span>{TYPE_LABELS[item.type] || item.type}</span>
          </div>
        </header>

        {/* Preview */}
        <section className="detail-preview-section">
          <div className="detail-preview-heading">
            <div>
              <span className="detail-section-label">TAKE A CLOSER LOOK</span>
              <h2>Experience the design</h2>
            </div>
            <span className="detail-preview-type">
              {TYPE_LABELS[item.type] || item.type}
            </span>
          </div>

          <div className="detail-preview-stage">
            {item.type === 'website' ? (
              <div className="detail-website-preview">
                <div className="detail-device-toolbar">
                  <label htmlFor="detail-device-select">
                    VIEW ON DEVICE
                  </label>

                  <select
                    id="detail-device-select"
                    value={deviceId}
                    onChange={(e) => setDeviceId(e.target.value)}
                  >
                    {DEVICES.map((d) => (
                      <option key={d.id} value={d.id}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <DeviceFrame
                  device={device}
                  url={item.source_url}
                />

                <a
                  className="detail-open-link"
                  href={item.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open invitation in a new tab ↗
                </a>
              </div>
            ) : (
              <div className="detail-embed-wrap">
                {item.type === 'video' && item.source_url.includes('res.cloudinary.com') ? (
                  <video
                    className="detail-embed"
                    src={item.source_url}
                    controls
                    playsInline
                    preload="metadata"
                    poster={cld(item.thumbnail_url, 'f_auto,q_auto,w_800')}
                  />
                ) : (
                  <iframe
                    className="detail-embed"
                    src={embedUrl(item)}
                    title={item.title}
                    allowFullScreen
                    loading="lazy"
                  />
                )}
                {item.type === 'pdf' && (
                  <p className="muted center">
                    <a href={item.source_url} target="_blank" rel="noopener noreferrer">
                      Open the PDF in a new tab
                    </a>
                  </p>
                )}
              </div>
            )}
          </div>
        </section>

        {/* Purchase card */}
        <section className="detail-purchase">
          <div className="detail-purchase-top">
            <div className="detail-price-area">
              {price != null ? (
                <>
                  {off > 0 && (
                    <s className="detail-old-price">
                      {money(price, currency)}
                    </s>
                  )}

                  <strong className="detail-current-price">
                    {money(off > 0 ? disc : price, currency)}
                  </strong>

                  {off > 0 && (
                    <span className="detail-discount">
                      {off}% OFF
                    </span>
                  )}
                </>
              ) : (
                <span className="detail-price-request">
                  Price on request
                </span>
              )}
            </div>

            <div className="detail-currency-switch" role="group" aria-label="Currency">
              {['INR', 'USD'].map((c) => (
                <button
                  key={c}
                  type="button"
                  className={c === currency ? 'active' : ''}
                  aria-pressed={c === currency}
                  onClick={() => setCurrency(c)}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {(item.show_likes || item.show_buyers) && (
            <div className="detail-stats">
              {item.show_likes && (
                <span>
                  <span aria-hidden="true">♡</span>
                  {item.likes} likes
                </span>
              )}

              {item.show_buyers && (
                <span>
                  {item.buyers} couples chose this
                </span>
              )}
            </div>
          )}

          <button
            type="button"
            className="detail-order-button"
            onClick={order}
            disabled={!settings.whatsapp_number}
          >
            <span>Order this invitation</span>
            <span aria-hidden="true">↗</span>
          </button>

          <p className="detail-order-note">
            Have something special in mind? Get in touch to discuss your order.
          </p>
        </section>

        {/* Design description */}
        {active && (
          <section className="detail-description-section">
            <div className="detail-section-heading">
              <span className="detail-section-label">THE STORY BEHIND IT</span>
              <h2>Design details</h2>
            </div>

            <div className="detail-language-tabs" role="group" aria-label="Description language">
              {langs.map((l) => (
                <button
                  key={l.id}
                  type="button"
                  className={l.id === active.id ? 'active' : ''}
                  aria-pressed={l.id === active.id}
                  onClick={() => setLang(l.id)}
                >
                  {l.label}
                </button>
              ))}
            </div>

            <div
              className={`detail-description ${active.id}`}
              lang={active.id}
              dir={active.dir}
            >
              {item[active.field]}
            </div>
          </section>
        )}

        {/* Comments */}
        {item.comments?.length > 0 && (
          <section className="detail-comments-section">
            <div className="detail-section-heading">
              <span className="detail-section-label">KIND WORDS</span>
              <h2>Comments</h2>
            </div>

            <div className="detail-comments">
              {item.comments.map((c) => (
                <blockquote className="detail-comment" key={c.id}>
                  <span className="detail-quote-mark" aria-hidden="true">
                    “
                  </span>
                  <p>{c.text}</p>
                  <footer>{c.author}</footer>
                </blockquote>
              ))}
            </div>
          </section>
        )}

        {/* Closing */}
        <footer className="detail-footer">
          <Link to="/">← Explore more invitations</Link>
          <span>MADE FOR MOMENTS THAT MATTER</span>
        </footer>
      </div>
    </main>
  );
}
