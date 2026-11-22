// Public routes (no token). Mount: app.use('/api', require('./public'));
const express = require('express');
const rateLimit = require('express-rate-limit');
const supabase = require('./supabase');
const router = express.Router();

const fail = (res, error) => {
  console.error(error);
  res.status(500).json({ error: 'server error' });
};

router.get('/items', async (req, res) => {
  const { data, error } = await supabase
    .from('items').select('*').eq('status', 'live')
    .order('featured', { ascending: false })
    .order('sort_order').order('id', { ascending: false });
  if (error) return fail(res, error);
  res.json(data);
});

router.get('/items/:slug', async (req, res) => {
  const { data, error } = await supabase
    .from('items').select('*, comments(id, author, text, visible, created_at)')
    .eq('slug', req.params.slug).eq('status', 'live').maybeSingle();
  if (error) return fail(res, error);
  if (!data) return res.status(404).json({ error: 'not found' });
  data.comments = (data.comments || [])
    .filter((c) => c.visible)
    .sort((a, b) => b.id - a.id)
    .map(({ id, author, text }) => ({ id, author, text }));
  res.json(data);
});

router.get('/settings', async (req, res) => {
  const { data, error } = await supabase
    .from('settings').select('value').eq('key', 'whatsapp_number').maybeSingle();
  if (error) return fail(res, error);
  res.json({ whatsapp_number: data ? data.value : '' });
});

router.post('/enquiry', rateLimit({ windowMs: 60 * 1000, max: 20 }), async (req, res) => {
  const item_id = Number(req.body.item_id);
  const currency = req.body.currency === 'USD' ? 'USD' : 'INR';
  if (!Number.isInteger(item_id)) return res.status(400).json({ error: 'bad item' });
  const { error } = await supabase.from('enquiries').insert({ item_id, currency });
  if (error) return fail(res, error);
  res.json({ ok: true });
});

module.exports = router;
