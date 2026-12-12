const { setup } = require('./helpers');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

describe('authentication', () => {
  let ctx;
  beforeEach(() => { ctx = setup(); });
  afterEach(() => ctx?.cleanup());
  const account = { name: 'Sonali', email: 'sonali@example.com', password: 'Password123!' };
  test('registers, hashes password, returns token and safe user', async () => {
    const res = await ctx.api.post('/api/auth/register').send(account);
    expect(res.status).toBe(201);
    expect(res.body.user).toMatchObject({ name: 'Sonali', email: account.email, role: 'user' });
    expect(res.body.user.password).toBeUndefined();
    const saved = ctx.db.prepare('SELECT * FROM users WHERE email=?').get(account.email);
    expect(saved.password).not.toBe(account.password);
    expect(await bcrypt.compare(account.password, saved.password)).toBe(true);
    expect(jwt.verify(res.body.token, 'test-key-at-least-32-characters').sub).toBe(String(saved.id));
  });
  test('normalizes email and rejects duplicate registration', async () => {
    await ctx.api.post('/api/auth/register').send(account);
    const res = await ctx.api.post('/api/auth/register').send({ ...account, email: ' SONALI@EXAMPLE.COM ' });
    expect(res.status).toBe(409);
  });
  test.each([{ name: '' }, { email: 'bad-email' }, { password: 'short' }, { password: null }])('rejects invalid account %j', async override => {
    expect((await ctx.api.post('/api/auth/register').send({ ...account, ...override })).status).toBe(400);
  });
  test('does not permit role escalation via registration', async () => {
    const res = await ctx.api.post('/api/auth/register').send({ ...account, role: 'admin' });
    expect(res.status).toBe(201);
    expect(res.body.user.role).toBe('user');
  });
  test('logs in with correct credentials', async () => {
    await ctx.api.post('/api/auth/register').send(account);
    const res = await ctx.api.post('/api/auth/login').send({ email: account.email, password: account.password });
    expect(res.status).toBe(200);
    expect(res.body.token).toBeTruthy();
  });
  test.each([{ email: 'missing@example.com' }, { password: 'incorrect' }])('rejects wrong credentials %j', async override => {
    await ctx.api.post('/api/auth/register').send(account);
    expect((await ctx.api.post('/api/auth/login').send({ email: account.email, password: account.password, ...override })).status).toBe(401);
  });
  test('rejects missing credentials', async () => {
    expect((await ctx.api.post('/api/auth/login').send({})).status).toBe(400);
  });
});
