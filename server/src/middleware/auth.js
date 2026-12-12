const jwt = require('jsonwebtoken');
const { fail } = require('../errors');

function authenticate(db, secret) {
  return (req, res, next) => {
    const header = req.get('authorization') || '';
    const match = /^Bearer ([^\s]+)$/i.exec(header);
    if (!match) fail(401, 'Authentication required.');
    let claims;
    try { claims = jwt.verify(match[1], secret, { algorithms: ['HS256'] }); }
    catch { fail(401, 'Invalid or expired token.'); }
    const user = db.prepare('SELECT id,name,email,role FROM users WHERE id=?').get(Number(claims.sub));
    if (!user) fail(401, 'Account not found.');
    req.user = user;
    next();
  };
}
function requireAdmin(req, res, next) {
  if (req.user.role !== 'admin') fail(403, 'Administrator access required.');
  next();
}
function requireCustomer(req, res, next) {
  if (req.user.role !== 'user') {
    fail(403, 'Customer access required.');
  }

  next();
}
module.exports = { authenticate, requireAdmin,requireCustomer };
