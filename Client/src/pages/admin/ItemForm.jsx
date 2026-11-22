import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  addAdminComment,
  checkEmbed,
  createAdminItem,
  deleteAdminComment,
  getAdminCategories,
  getAdminComments,
  getAdminItem,
  updateAdminComment,
  updateAdminItem,
} from '../../lib/api.js';
import UploadButton from '../../components/admin/UploadButton.jsx';

const EMPTY_ITEM = {
  title: '',
  slug: '',
  type: 'website',
  category: '',
  source_url: '',
  source_public_id: '',
  source_resource_type: '',
  thumbnail_url: '',
  thumbnail_public_id: '',
  status: 'draft',
  featured: false,
  sort_order: 0,
  price_inr: '',
  discount_inr: '',
  price_usd: '',
  discount_usd: '',
  likes: 0,
  buyers: 0,
  show_likes: true,
  show_buyers: true,
  desc_en: '',
  desc_te: '',
  desc_ur: '',
};
const NUMBER_FIELDS = [
  'sort_order',
  'price_inr',
  'discount_inr',
  'price_usd',
  'discount_usd',
  'likes',
  'buyers',
];
const OPTIONAL_FIELDS = [
  'category',
  'source_public_id',
  'source_resource_type',
  'thumbnail_url',
  'thumbnail_public_id',
  'desc_en',
  'desc_te',
  'desc_ur',
];
const slugify = (value) =>
  value.toLowerCase().trim().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

export default function ItemForm() {
  const { item_id: itemId } = useParams();
  const navigate = useNavigate();
  const isNew = itemId === 'new';
  const [item, setItem] = useState(null);
  const [form, setForm] = useState(EMPTY_ITEM);
  const [categories, setCategories] = useState([]);
  const [slugTouched, setSlugTouched] = useState(!isNew);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [embedMessage, setEmbedMessage] = useState('');

  useEffect(() => {
    let active = true;
    const loadForm = async () => {
      try {
        const [loadedItem, categoryRows] = await Promise.all([
          isNew ? Promise.resolve(null) : getAdminItem(itemId),
          getAdminCategories(),
        ]);
        if (!active) return;
        setItem(loadedItem);
        setSlugTouched(!isNew);
        setForm(Object.fromEntries(
          Object.keys(EMPTY_ITEM).map((key) => [
            key,
            loadedItem?.[key] ?? EMPTY_ITEM[key],
          ]),
        ));
        setCategories(categoryRows.map((category) => category.name));
      } catch (loadError) {
        if (active) setError(loadError.message || 'Could not load the item.');
      } finally {
        if (active) setLoading(false);
      }
    };

    loadForm();
    return () => {
      active = false;
    };
  }, [isNew, itemId]);

  const setField = (field, value) =>
    setForm((current) => ({ ...current, [field]: value }));

  const changeTitle = (title) =>
    setForm((current) => ({
      ...current,
      title,
      slug: slugTouched ? current.slug : slugify(title),
    }));

  async function handleCheckEmbed() {
    setEmbedMessage('Checking…');
    try {
      const result = await checkEmbed(form.source_url);
      setEmbedMessage(
        result.blocked
          ? 'This site blocks framing. Clients will see the Open in new tab link.'
          : 'Can be framed.',
      );
    } catch (embedError) {
      setEmbedMessage(embedError.message || 'Could not check this link.');
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');
    if (!form.title.trim() || !form.slug.trim() || !form.source_url.trim()) {
      setError('Title, slug and link are required.');
      return;
    }

    const payload = { ...form, title: form.title.trim(), slug: form.slug.trim() };
    NUMBER_FIELDS.forEach((field) => {
      payload[field] = payload[field] === '' ? null : Number(payload[field]);
    });
    OPTIONAL_FIELDS.forEach((field) => {
      payload[field] = payload[field] || null;
    });

    setSaving(true);
    try {
      if (isNew) {
        await createAdminItem(payload);
      } else {
        await updateAdminItem(itemId, payload);
      }
      navigate('/studio-k7q2');
    } catch (saveError) {
      setError(saveError.message || 'Could not save the item.');
      setSaving(false);
    }
  }

  const numberInput = (field, label) => (
    <label key={field}>
      {label}
      <input
        type="number"
        min="0"
        value={form[field]}
        onChange={(event) => setField(field, event.target.value)}
      />
    </label>
  );

  if (loading) return <main className="wrap admin"><p role="status">Loading item…</p></main>;
  if (error && !item && !isNew) {
    return (
      <main className="wrap admin">
        <p className="error" role="alert">{error}</p>
        <button className="btn" type="button" onClick={() => navigate('/studio-k7q2')}>Back to items</button>
      </main>
    );
  }

  return (
        <main className="admin-inventory wrap admin">
          <form className="form" onSubmit={handleSubmit}>
        <h1>{isNew ? 'Add item' : `Edit: ${item?.title || ''}`}</h1>

        <fieldset>
          <legend>Basics</legend>
          <label>
            Title
            <input value={form.title} onChange={(event) => changeTitle(event.target.value)} />
          </label>
          <label>
            Slug (the link name)
            <input
              value={form.slug}
              onChange={(event) => {
                setSlugTouched(true);
                setField('slug', event.target.value);
              }}
            />
          </label>
          <label>
            Format
            <select value={form.type} onChange={(event) => setField('type', event.target.value)}>
              <option value="website">Website</option>
              <option value="video">Video</option>
              <option value="pdf">PDF</option>
            </select>
          </label>
          <label>
            Category
            <select value={form.category || ''} onChange={(event) => setField('category', event.target.value)}>
              <option value="">None</option>
              {categories.map((category) => <option key={category} value={category}>{category}</option>)}
            </select>
          </label>
          <label>
            Status
            <select value={form.status} onChange={(event) => setField('status', event.target.value)}>
              <option value="draft">Draft</option>
              <option value="live">Live</option>
            </select>
          </label>
          {numberInput('sort_order', 'Display order')}
          <label className="check">
            <input type="checkbox" checked={form.featured} onChange={(event) => setField('featured', event.target.checked)} />
            Featured
          </label>
        </fieldset>

        <fieldset>
          <legend>Links</legend>
          <label>
            Live link (website, video or PDF)
            <input type="url" value={form.source_url} onChange={(event) => setField('source_url', event.target.value)} />
          </label>
          {form.type !== 'website' && (
            <div>
              <UploadButton
                kind={form.type}
                label={`Upload ${form.type}`}
                onDone={(asset) => setForm((current) => ({
                  ...current,
                  source_url: asset.url,
                  source_public_id: asset.public_id,
                  source_resource_type: asset.resource_type,
                }))}
              />
            </div>
          )}
          {form.type === 'website' && (
            <div>
              <button type="button" className="btn" onClick={handleCheckEmbed} disabled={!form.source_url}>
                Test embed
              </button>{' '}
              <span className="muted">{embedMessage}</span>
            </div>
          )}
          <label>
            Thumbnail link
            <input type="url" value={form.thumbnail_url || ''} onChange={(event) => setField('thumbnail_url', event.target.value)} />
          </label>
          <div>
            <UploadButton
              kind="image"
              label="Upload thumbnail"
              onDone={(asset) => setForm((current) => ({
                ...current,
                thumbnail_url: asset.url,
                thumbnail_public_id: asset.public_id,
              }))}
            />
          </div>
        </fieldset>

        <fieldset>
          <legend>Prices (whole numbers)</legend>
          {numberInput('price_inr', 'Price ₹')}
          {numberInput('discount_inr', 'Discount price ₹')}
          {numberInput('price_usd', 'Price $')}
          {numberInput('discount_usd', 'Discount price $')}
        </fieldset>

        <fieldset>
          <legend>Numbers shown to clients</legend>
          {numberInput('likes', 'Likes')}
          {numberInput('buyers', 'Couples who chose this')}
          <label className="check">
            <input type="checkbox" checked={form.show_likes} onChange={(event) => setField('show_likes', event.target.checked)} />
            Show likes
          </label>
          <label className="check">
            <input type="checkbox" checked={form.show_buyers} onChange={(event) => setField('show_buyers', event.target.checked)} />
            Show buyers
          </label>
        </fieldset>

        <fieldset>
          <legend>Design details</legend>
          <label>English<textarea rows="4" value={form.desc_en || ''} onChange={(event) => setField('desc_en', event.target.value)} /></label>
          <label>తెలుగు<textarea rows="4" lang="te" value={form.desc_te || ''} onChange={(event) => setField('desc_te', event.target.value)} /></label>
          <label>اردو<textarea rows="4" lang="ur" dir="rtl" value={form.desc_ur || ''} onChange={(event) => setField('desc_ur', event.target.value)} /></label>
        </fieldset>

        {error && <p className="error" role="alert">{error}</p>}
        <div className="form-actions">
          <button className="btn primary" disabled={saving}>{saving ? 'Saving…' : 'Save'}</button>
          <button type="button" className="btn" onClick={() => navigate('/studio-k7q2')}>Cancel</button>
        </div>
        {!isNew && item && <Comments itemId={item.id} />}
      </form>
    </main>
  );
}

function Comments({ itemId }) {
  const [comments, setComments] = useState([]);
  const [author, setAuthor] = useState('');
  const [text, setText] = useState('');
  const [error, setError] = useState('');

  const loadComments = async () => {
    try {
      setComments(await getAdminComments(itemId));
      setError('');
    } catch (loadError) {
      setError(loadError.message || 'Could not load comments.');
    }
  };

  useEffect(() => {
    let active = true;
    getAdminComments(itemId)
      .then((loadedComments) => {
        if (active) {
          setComments(loadedComments);
          setError('');
        }
      })
      .catch((loadError) => {
        if (active) setError(loadError.message || 'Could not load comments.');
      });

    return () => {
      active = false;
    };
  }, [itemId]);

  async function addComment() {
    if (!text.trim()) return;
    try {
      await addAdminComment(itemId, { author, text: text.trim(), visible: true });
      setAuthor('');
      setText('');
      await loadComments();
    } catch (addError) {
      setError(addError.message || 'Could not add comment.');
    }
  }

  async function toggleComment(comment) {
    try {
      await updateAdminComment(comment.id, { visible: !comment.visible });
      await loadComments();
    } catch (updateError) {
      setError(updateError.message || 'Could not update comment.');
    }
  }

  async function removeComment(id) {
    try {
      await deleteAdminComment(id);
      await loadComments();
    } catch (deleteError) {
      setError(deleteError.message || 'Could not delete comment.');
    }
  }

  return (
    <fieldset>
      <legend>Comments</legend>
      {error && <p className="error" role="alert">{error}</p>}
      {comments.map((comment) => (
        <div key={comment.id} className="comment">
          <span><strong>{comment.author || 'Anonymous'}:</strong> {comment.text}</span>
          <button type="button" className="btn" onClick={() => toggleComment(comment)}>
            {comment.visible ? 'Hide' : 'Show'}
          </button>
          <button type="button" className="btn danger" onClick={() => removeComment(comment.id)}>Delete</button>
        </div>
      ))}
      <label>Name<input value={author} onChange={(event) => setAuthor(event.target.value)} /></label>
      <label>Comment<textarea rows="2" value={text} onChange={(event) => setText(event.target.value)} /></label>
      <div><button type="button" className="btn" onClick={addComment}>Add comment</button></div>
    </fieldset>
  );
}
