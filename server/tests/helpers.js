const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const request = require('supertest');
const { createApp } = require('../src/app');
const { openDatabase } = require('../src/database');
const bcrypt = require('bcryptjs');

function setup() {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'eventease-test-'));
  const db = openDatabase(path.join(dir, 'test.sqlite'));
  const app = createApp({ db, jwtSecret: 'test-key-at-least-32-characters', passwordRounds: 4 });
  return { db, api: request(app), cleanup() { db.close(); fs.rmSync(dir, { recursive: true, force: true }); } };
}

async function register(api, email = 'customer@example.com') {
  const res = await api.post('/api/auth/register').send({ name: 'Customer', email, password: 'Password123!' });
  if (res.status !== 201) throw new Error(JSON.stringify(res.body));
  return res.body.token;
}
async function admin(db, api) {
  db.prepare('INSERT INTO users (name,email,password,role) VALUES (?,?,?,?)')
    .run('Admin', 'admin@example.com', await bcrypt.hash('AdminPass123!', 4), 'admin');
  const res = await api.post('/api/auth/login').send({ email: 'admin@example.com', password: 'AdminPass123!' });
  return res.body.token;
}
const bearer = token => ({ Authorization: 'Bearer ' + token });
const future = () => new Date(Date.now() + 86400000 * 7).toISOString();
const past = () => new Date(Date.now() - 86400000).toISOString();
const eventData = overrides => ({ eventCode: 'EVT-01', name: 'Jazz Night', venue: 'Ahmedabad Arena', category: 'Concert', dateTime: future(), ticketPrice: 750, seatsAvailable: 10, ...overrides });
module.exports = { setup, register, admin, bearer, future, past, eventData };
