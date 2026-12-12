const { setup, admin, register, bearer, eventData, future, past } = require('./helpers');

describe('event management', () => {
  let ctx, userToken, adminToken;
  beforeEach(async () => {
    ctx = setup();
    userToken = await register(ctx.api);
    adminToken = await admin(ctx.db, ctx.api);
  });
  afterEach(() => ctx?.cleanup());
  const create = (ctx, token, data = eventData()) => ctx.api.post('/api/events').set(bearer(token)).send(data);
  test('requires a valid JWT', async () => {
    expect((await ctx.api.get('/api/events')).status).toBe(401);
    expect((await ctx.api.get('/api/events').set(bearer('invalid'))).status).toBe(401);
  });
  test('ordinary users cannot create events', async () => {
    expect((await create(ctx, userToken)).status).toBe(403);
  });
  test('admin creates event with all fields and generated id', async () => {
    const data = eventData({ ticketPrice: 299.99 });
    const res = await create(ctx, adminToken, data);
    expect(res.status).toBe(201);
    expect(res.body).toMatchObject(data);
    expect(res.body.id).toEqual(expect.any(Number));
  });
  test('rejects duplicate codes, case-insensitively', async () => {
    await create(ctx, adminToken);
    expect((await create(ctx, adminToken, eventData({ eventCode: 'evt-01' }))).status).toBe(409);
  });
  test.each([{ name: '' }, { eventCode: '' }, { venue: '' }, { category: '' }, { ticketPrice: -1 }, { ticketPrice: 1.234 }, { ticketPrice: '100' }, { seatsAvailable: -1 }, { seatsAvailable: 0.5 }, { dateTime: 'invalid' }])('rejects invalid event %j', async override => {
    expect((await create(ctx, adminToken, eventData(override))).status).toBe(400);
  });
  test('lists only upcoming events, ordered by date', async () => {
    await create(ctx, adminToken, eventData({ eventCode: 'LATE', dateTime: new Date(Date.now() + 15*86400000).toISOString() }));
    await create(ctx, adminToken, eventData({ eventCode: 'PAST', dateTime: past() }));
    await create(ctx, adminToken);
    const res = await ctx.api.get('/api/events').set(bearer(userToken));
    expect(res.status).toBe(200);
    expect(res.body.map(e => e.eventCode)).toEqual(['EVT-01', 'LATE']);
  });
  test('admin list includes past events', async () => {
    await create(ctx, adminToken, eventData({ dateTime: past() }));
    expect((await ctx.api.get('/api/events/manage').set(bearer(adminToken))).body).toHaveLength(1);
    expect((await ctx.api.get('/api/events/manage').set(bearer(userToken))).status).toBe(403);
  });
  test('searches by all fields and inclusive ranges', async () => {
    await create(ctx, adminToken);
    await create(ctx, adminToken, eventData({ eventCode: 'EVT-02', name: 'Tech Expo', venue: 'Surat Hall', category: 'Conference', ticketPrice: 1200 }));
    const res = await ctx.api.get('/api/events/search').set(bearer(userToken)).query({
      name: 'jazz', venue: 'ahmedabad', category: 'concert', minPrice: 750, maxPrice: 750,
      startDate: new Date().toISOString().slice(0,10), endDate: future().slice(0,10)
    });
    expect(res.status).toBe(200);
    expect(res.body.map(e => e.eventCode)).toEqual(['EVT-01']);
    for (const filter of [{ name: 'expo' }, { venue: 'surat' }, { category: 'Conference' }, { minPrice: 1000 }, { maxPrice: 800 }]) {
      expect((await ctx.api.get('/api/events/search').set(bearer(userToken)).query(filter)).body).toHaveLength(1);
    }
  });
  test.each([{ minPrice: 'x' }, { minPrice: 10, maxPrice: 5 }, { startDate: 'abc' }, { startDate: '2028-01-01', endDate: '2027-01-01' }])('rejects invalid search range %j', async query => {
    expect((await ctx.api.get('/api/events/search').set(bearer(userToken)).query(query)).status).toBe(400);
  });
  test('updates event and prevents duplicate event code', async () => {
    const first = (await create(ctx, adminToken)).body;
    await create(ctx, adminToken, eventData({ eventCode: 'EVT-02' }));
    const update = await ctx.api.put('/api/events/' + first.id).set(bearer(adminToken)).send({ name: 'New show', ticketPrice: 100 });
    expect(update.status).toBe(200);
    expect(update.body).toMatchObject({ name: 'New show', ticketPrice: 100 });
    expect((await ctx.api.put('/api/events/' + first.id).set(bearer(adminToken)).send({ eventCode: 'EVT-02' })).status).toBe(409);
    expect((await ctx.api.put('/api/events/' + first.id).set(bearer(userToken)).send({ name: 'Not allowed' })).status).toBe(403);
  });
  test('deletes event from listings and rejects missing ids', async () => {
    const event = (await create(ctx, adminToken)).body;
    expect((await ctx.api.delete('/api/events/' + event.id).set(bearer(userToken))).status).toBe(403);
    expect((await ctx.api.delete('/api/events/' + event.id).set(bearer(adminToken))).status).toBe(204);
    expect((await ctx.api.get('/api/events').set(bearer(userToken))).body).toHaveLength(0);
    expect((await ctx.api.delete('/api/events/' + event.id).set(bearer(adminToken))).status).toBe(404);
    expect((await ctx.api.put('/api/events/999999').set(bearer(adminToken)).send({ name: 'No' })).status).toBe(404);
  });
});
