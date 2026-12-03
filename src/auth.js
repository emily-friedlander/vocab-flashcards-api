const crypto = require('crypto');

const hash = (value) => crypto.createHash('sha256').update(value).digest();

// Requires "Authorization: Bearer <APP_PASSWORD>". Refuses everything if no password is set.
function requireAuth(req, res, next) {
  const password = process.env.APP_PASSWORD;
  if (!password) {
    return res.status(500).json({ error: 'APP_PASSWORD is not set on the server' });
  }

  const [scheme, ...rest] = (req.get('authorization') || '').split(' ');
  const supplied = rest.join(' ');
  if (scheme !== 'Bearer' || !crypto.timingSafeEqual(hash(supplied), hash(password))) {
    return res.status(401).json({ error: 'unauthorized' });
  }
  next();
}

module.exports = requireAuth;
