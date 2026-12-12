const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { fail } = require('../errors');

const cleanEmail = email => typeof email === 'string' ? email.trim().toLowerCase() : '';
const safeUser = ({ id, name, email, role }) => ({ id, name, email, role });
function validateAccount({ name, email, password }) {
  const normalized = cleanEmail(email);
  if (typeof name !== 'string' || !name.trim() || name.trim().length > 100) fail(400, 'Enter a valid name.');
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized) || normalized.length > 254) fail(400, 'Enter a valid email.');
  if (typeof password !== 'string' || password.length < 8 || Buffer.byteLength(password) > 72) fail(400, 'Password must contain at least 8 characters and at most 72 bytes.');
  return { name, normalized, password };
}
function authService(db, jwtSecret, rounds = 12) {
  const session = user => ({
    user: safeUser(user),
    token: jwt.sign({}, jwtSecret, { subject: String(user.id), expiresIn: '8h', algorithm: 'HS256' })
  });
  return {
    async register(body = {}) {
      const { name, normalized, password } = validateAccount(body);
      if (db.prepare('SELECT id FROM users WHERE email=?').get(normalized)) fail(409, 'Email already registered.');
      const hash = await bcrypt.hash(password, rounds);
      try {
        const result = db.prepare('INSERT INTO users (name,email,password,role) VALUES (?,?,?,?)').run(name.trim(), normalized, hash, 'user');
        return session({ id: Number(result.lastInsertRowid), name: name.trim(), email: normalized, role: 'user' });
      } catch (error) {
        if (String(error.message).includes('UNIQUE constraint failed')) fail(409, 'Email already registered.');
        throw error;
      }
    },
    async login(body = {}) {
      const email = cleanEmail(body.email);
      if (!email || typeof body.password !== 'string' || !body.password) fail(400, 'Email and password are required.');
      const user = db.prepare('SELECT * FROM users WHERE email=?').get(email);
      if (!user || !await bcrypt.compare(body.password, user.password)) fail(401, 'Invalid email or password.');
      return session(user);
    }
  };
}
module.exports = { authService };
