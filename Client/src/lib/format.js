export const money = (v, cur) =>
  new Intl.NumberFormat(cur === 'INR' ? 'en-IN' : 'en-US', {
    style: 'currency', currency: cur, maximumFractionDigits: 0,
  }).format(v);

export const percentOff = (price, disc) =>
  price && disc && disc < price ? Math.round((1 - disc / price) * 100) : 0;

export const cld = (url, t = 'f_auto,q_auto,w_600') =>
  url && url.includes('res.cloudinary.com') && url.includes('/upload/')
    ? url.replace('/upload/', `/upload/${t}/`)
    : url;

export const waLink = (number, title, url) =>
  `https://wa.me/${number}?text=` +
  encodeURIComponent(`Hello, I would like to order the invitation design “${title}”. Link: ${url}`);

// Turns pasted links into something an iframe can show.
export function embedUrl(item) {
  const u = item.source_url;
  if (item.type === 'video') {
    const m = u.match(/(?:youtu\.be\/|v=|embed\/)([\w-]{11})/);
    if (m) return `https://www.youtube.com/embed/${m[1]}`;
  }
  const drive = u.match(/drive\.google\.com\/file\/d\/([^/]+)/);
  if (drive) return `https://drive.google.com/file/d/${drive[1]}/preview`;
  return u;
}
