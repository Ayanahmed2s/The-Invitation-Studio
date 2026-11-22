// Admin routes. Mount AFTER the login route:
//   app.post('/api/admin/login', limiter, login);
//   app.use('/api/admin', requireAdmin, require('./admin'));
const express = require('express');
const supabase = require('./supabase');
const router = express.Router();
const cloudinary = require('./cloudinary');
const ITEM_FIELDS = ['slug','title','type','category','source_url','thumbnail_url','status',
  'featured','sort_order','price_inr','discount_inr','price_usd','discount_usd','likes','buyers',
  'show_likes','show_buyers','desc_en','desc_te','desc_ur',
  'source_public_id','source_resource_type','thumbnail_public_id'];
const COMMENT_FIELDS = ['author','text','visible'];
const ENQUIRY_FIELDS = ['status','admin_note'];

// Only allow known columns, so nobody can write id or created_at.
const pick = (o, keys) => Object.fromEntries(keys.filter((k) => k in o).map((k) => [k, o[k]]));
const send = (res, { data, error }) =>
  error ? res.status(400).json({ error: error.message }) : res.json(data);

router.get('/session', (req, res) => res.json({ ok: true }));

// Items
router.get('/items', async (req, res) =>
  send(res, await supabase.from('items').select('*').order('sort_order').order('id', { ascending: false })));

router.post('/items', async (req, res) =>
  send(res, await supabase.from('items').insert(pick(req.body, ITEM_FIELDS)).select().single()));

router.put('/items/:id', async (req, res) =>
  send(res, await supabase.from('items').update(pick(req.body, ITEM_FIELDS)).eq('id', req.params.id).select().single()));

// Comments
router.get('/items/:id/comments', async (req, res) =>
  send(res, await supabase.from('comments').select('*').eq('item_id', req.params.id).order('id', { ascending: false })));

router.post('/items/:id/comments', async (req, res) =>
  send(res, await supabase.from('comments')
    .insert({ ...pick(req.body, COMMENT_FIELDS), item_id: req.params.id }).select().single()));

router.put('/comments/:id', async (req, res) =>
  send(res, await supabase.from('comments').update(pick(req.body, COMMENT_FIELDS)).eq('id', req.params.id).select().single()));

router.delete('/comments/:id', async (req, res) =>
  send(res, await supabase.from('comments').delete().eq('id', req.params.id).select('id')));

// Enquiries (CRM pipeline)
router.get('/enquiries', async (req, res) =>
  send(res, await supabase.from('enquiries').select('*, items(title, slug)').order('created_at', { ascending: false }).limit(500)));

router.put('/enquiries/:id', async (req, res) =>
  send(res, await supabase.from('enquiries').update(pick(req.body, ENQUIRY_FIELDS)).eq('id', req.params.id).select().single()));

// Settings and categories
router.get('/settings', async (req, res) => send(res, await supabase.from('settings').select('*')));
router.put('/settings/:key', async (req, res) =>
  send(res, await supabase.from('settings').upsert({ key: req.params.key, value: String(req.body.value ?? '') }).select().single()));

router.get('/categories', async (req, res) => send(res, await supabase.from('categories').select('*').order('sort_order')));
router.post('/categories', async (req, res) =>
  send(res, await supabase.from('categories').insert({ name: req.body.name, sort_order: req.body.sort_order ?? 0 }).select().single()));

// Embed check (same as before)
router.post('/check-embed', async (req, res) => {
  const url = String(req.body.url || '');
  if (!/^https?:\/\//i.test(url)) return res.status(400).json({ error: 'bad url' });
  try {
    const r = await fetch(url, { redirect: 'follow' });
    const xfo = r.headers.get('x-frame-options');
    const csp = r.headers.get('content-security-policy') || '';
    res.json({ status: r.status, blocked: !!xfo || /frame-ancestors/i.test(csp) });
  } catch { res.status(400).json({ error: 'could not fetch' }); }
});


router.post('/upload-signature', (req, res) => {
  const folder = 'invitations';
  const timestamp = Math.round(Date.now() / 1000);
  const signature = cloudinary.utils.api_sign_request(
    { timestamp, folder },
    process.env.CLOUDINARY_API_SECRET
  );
  res.json({
    timestamp, folder, signature,
    api_key: process.env.CLOUDINARY_API_KEY,
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  });
});

router.delete('/items/:id', async (req, res) => {
  const { data, error } = await supabase
    .from('items').delete().eq('id', req.params.id)
    .select('id, source_public_id, source_resource_type, thumbnail_public_id');
  if (error) return res.status(400).json({ error: error.message });
  for (const it of data) {
    if (it.source_public_id)
      cloudinary.uploader.destroy(it.source_public_id, { resource_type: it.source_resource_type || 'image' }).catch(console.error);
    if (it.thumbnail_public_id)
      cloudinary.uploader.destroy(it.thumbnail_public_id).catch(console.error);
  }
  res.json(data);
});

module.exports = router;
