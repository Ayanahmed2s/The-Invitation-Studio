const jwt = require('jsonwebtoken');
const crypto = require('crypto');
 
function login(req, res) {
  const configuredPasscode = process.env.ADMIN_PASSCODE;
  const jwtSecret = process.env.JWT_SECRET;
  if (!configuredPasscode || !jwtSecret) {
    console.error('Admin authentication is not configured');
    return res.status(503).json({ error: 'admin login is not configured' });
  }

  const a = Buffer.from(String(req.body?.passcode ?? ''));
  const b = Buffer.from(configuredPasscode);
  const ok = a.length === b.length && crypto.timingSafeEqual(a, b);
  if (!ok) return res.status(401).json({ error: 'wrong passcode' });
  const token = jwt.sign({ admin: true }, jwtSecret, { expiresIn: '5d' });
  res.json({ token });
}

function requireAdmin(req, res, next) {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret) {
    console.error('Admin authentication is not configured');
    return res.status(503).json({ error: 'admin authentication is not configured' });
  }

  const h = req.headers.authorization || '';
  const token = h.startsWith('Bearer ') ? h.slice(7) : '';
  try {
    const payload = jwt.verify(token, jwtSecret);
    if (payload.admin !== true) return res.status(401).json({ error: 'unauthorized' });
  } catch {
    return res.status(401).json({ error: 'unauthorized' });
  }
  next();
}
module.exports = { login, requireAdmin };
