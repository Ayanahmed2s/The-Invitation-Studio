export const ADMIN_TOKEN_KEY = 'manha-admin-token';

async function request(url, options = {}) {
  const res = await fetch(url, options);
  const data = await res.json();
  if (!res.ok) throw new Error(data.error || `Request failed: ${res.status}`);
  return data;
}

function adminRequest(url, options = {}) {
  const token = window.sessionStorage.getItem(ADMIN_TOKEN_KEY);
  const headers = new Headers(options.headers);
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) headers.set('Authorization', `Bearer ${token}`);
  return request(url, { ...options, headers });
}

const jsonBody = (body) => JSON.stringify(body);

export const getItems = () => request('/api/items');
export const getItem = (slug) => request(`/api/items/${encodeURIComponent(slug)}`);
export const getSettings = () => request('/api/settings');
export const getCategories = () => request('/api/categories');

export const loginAdmin = (passcode) =>
  request('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: jsonBody({ passcode }),
  });

export const verifyAdmin = (token) =>
  request('/api/admin/session', {
    headers: { Authorization: `Bearer ${token}` },
  });

export const getAdminItems = () => adminRequest('/api/admin/items');
export const getAdminUploadSignature = () =>
  adminRequest('/api/admin/upload-signature', { method: 'POST' });
export const createAdminItem = (item) =>
  adminRequest('/api/admin/items', { method: 'POST', body: jsonBody(item) });
export const updateAdminItem = (id, item) =>
  adminRequest(`/api/admin/items/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: jsonBody(item),
  });
export const deleteAdminItem = (id) =>
  adminRequest(`/api/admin/items/${encodeURIComponent(id)}`, { method: 'DELETE' });

export const getAdminItem = async (id) => {
  const items = await getAdminItems();
  const item = items.find((entry) => String(entry.id) === String(id));
  if (!item) throw new Error('Item not found.');
  return item;
};

export const getAdminComments = (itemId) =>
  adminRequest(`/api/admin/items/${encodeURIComponent(itemId)}/comments`);
export const addAdminComment = (itemId, comment) =>
  adminRequest(`/api/admin/items/${encodeURIComponent(itemId)}/comments`, {
    method: 'POST',
    body: jsonBody(comment),
  });
export const updateAdminComment = (id, comment) =>
  adminRequest(`/api/admin/comments/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: jsonBody(comment),
  });
export const deleteAdminComment = (id) =>
  adminRequest(`/api/admin/comments/${encodeURIComponent(id)}`, { method: 'DELETE' });

export const getAdminEnquiries = () => adminRequest('/api/admin/enquiries');
export const updateAdminEnquiry = (id, changes) =>
  adminRequest(`/api/admin/enquiries/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: jsonBody(changes),
  });

export const getAdminSettings = () => adminRequest('/api/admin/settings');
export const updateAdminSetting = (key, value) =>
  adminRequest(`/api/admin/settings/${encodeURIComponent(key)}`, {
    method: 'PUT',
    body: jsonBody({ value }),
  });

export const getAdminCategories = () => adminRequest('/api/admin/categories');
export const createAdminCategory = (category) =>
  adminRequest('/api/admin/categories', { method: 'POST', body: jsonBody(category) });
export const checkEmbed = (url) =>
  adminRequest('/api/admin/check-embed', {
    method: 'POST',
    body: jsonBody({ url }),
  });

export const logEnquiry = (item_id, currency) =>
  fetch('/api/enquiry', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: jsonBody({ item_id, currency }),
    keepalive: true,
  }).catch(() => {});
