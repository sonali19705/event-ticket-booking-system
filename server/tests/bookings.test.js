const { setup, register, admin, bearer, eventData, past } = require('./helpers');

describe('booking and inventory', () => {
  let ctx, userToken, adminToken, event;
  const book = (tickets, token = userToken, eventId = event.id) => ctx.api.post('/api/events/' + eventId + '/book').set(bearer(token)).send({ tickets });
  const cancel = (bookingId, token = userToken) => ctx.api.post('/api/bookings/' + bookingId + '/cancel').set(bearer(token));
  const seats = () => ctx.db.prepare('SELECT seatsAvailable FROM events WHERE id=?').get(event.id).seatsAvailable;
  const add = (count, token = adminToken) => ctx.api.post('/api/events/' + event.id + '/add-seats').set(bearer(token)).send({ seats: count });
  beforeEach(async () => {
    ctx = setup(); userToken = await register(ctx.api); adminToken = await admin(ctx.db, ctx.api);
    event = (await ctx.api.post('/api/events').set(bearer(adminToken)).send(eventData({ ticketPrice: 199.99 }))).body;
  });
  afterEach(() => ctx?.cleanup());
  test('requires authentication on all booking routes', async () => {
    expect((await ctx.api.post('/api/events/' + event.id + '/book').send({ tickets: 1 })).status).toBe(401);
    expect((await ctx.api.get('/api/bookings/me')).status).toBe(401);
    expect((await ctx.api.post('/api/bookings/1/cancel')).status).toBe(401);
    expect((await ctx.api.post('/api/events/' + event.id + '/add-seats').send({ seats: 2 })).status).toBe(401);
  });
  test('books multiple tickets, persists snapshot total and decrements seats', async () => {
    const res = await book(3);
    expect(res.status).toBe(201);
    expect(res.body.booking).toMatchObject({ eventId: event.id, userId: expect.any(Number), tickets: 3, totalPrice: 599.97, status: 'confirmed', bookingDate: expect.any(String) });
    expect(res.body.event.seatsAvailable).toBe(7);
    expect(seats()).toBe(7);
    expect(ctx.db.prepare('SELECT COUNT(*) AS count FROM bookings').get().count).toBe(1);
    await ctx.api.put('/api/events/' + event.id).set(bearer(adminToken)).send({ ticketPrice: 999 });
    expect((await ctx.api.get('/api/bookings/me').set(bearer(userToken))).body[0].totalPrice).toBe(599.97);
  });
  test.each([0, -1, 1.5, '2', null, undefined])('rejects invalid ticket count %j with unchanged seats', async count => {
    expect((await book(count)).status).toBe(400);
    expect(seats()).toBe(10);
    expect(ctx.db.prepare('SELECT COUNT(*) AS count FROM bookings').get().count).toBe(0);
  });
  test('rejects tickets above inventory', async () => {
    expect((await book(11)).status).toBe(409);
    expect(seats()).toBe(10);
  });
  test('allows exact capacity, then rejects sold-out requests', async () => {
    expect((await book(10)).status).toBe(201);
    expect((await book(1)).status).toBe(409);
    expect(seats()).toBe(0);
  });
  test('rejects past, missing and deleted events', async () => {
    expect((await book(1, userToken, 999)).status).toBe(404);
    await ctx.api.put('/api/events/' + event.id).set(bearer(adminToken)).send({ dateTime: past() });
    expect((await book(1)).status).toBe(409);
    expect(seats()).toBe(10);
    await ctx.api.delete('/api/events/' + event.id).set(bearer(adminToken));
    expect((await book(1)).status).toBe(404);
  });
  test('simultaneous booking attempts never oversell', async () => {
    const outcomes = await Promise.all([book(7), book(7)]);
    expect(outcomes.map(x => x.status).sort()).toEqual([201, 409]);
    expect(seats()).toBe(3);
  });
  test('rolls back inventory if booking record creation fails', async () => {
    ctx.db.exec("CREATE TRIGGER reject_booking BEFORE INSERT ON bookings BEGIN SELECT RAISE(ABORT, 'simulated failure'); END;");
    const spy = jest.spyOn(console, 'error').mockImplementation(() => { });
    try {
      expect((await book(2)).status).toBe(500);
      expect(seats()).toBe(10);
      expect(ctx.db.prepare('SELECT COUNT(*) AS count FROM bookings').get().count).toBe(0);
    } finally { spy.mockRestore(); }
  });
  test('adds seats only for admin', async () => {
    expect((await add(5, userToken)).status).toBe(403);
    expect((await add(5)).body.seatsAvailable).toBe(15);
    expect(seats()).toBe(15);
  });
  test.each([0, -1, 1.5, '5', null])('rejects invalid added seats %j', async count => {
    expect((await add(count)).status).toBe(400);
    expect(seats()).toBe(10);
  });
  test('My Bookings returns only authenticated user records', async () => {
    const other = await register(ctx.api, 'other@example.com');
    await book(2); await book(1, other);
    const list = await ctx.api.get('/api/bookings/me').set(bearer(userToken));
    expect(list.status).toBe(200);
    expect(list.body).toHaveLength(1);
    expect(list.body[0]).toMatchObject({ tickets: 2, event: { name: event.name, dateTime: event.dateTime } });
  });
  test('owner can cancel; seats restored once; status preserved', async () => {
    const booking = (await book(3)).body.booking;
    const res = await cancel(booking.id);
    expect(res.status).toBe(200);
    expect(res.body.booking.status).toBe('cancelled');
    expect(seats()).toBe(10);
    expect((await cancel(booking.id)).status).toBe(409);
    expect(seats()).toBe(10);
    expect((await ctx.api.get('/api/bookings/me').set(bearer(userToken))).body[0].status).toBe('cancelled');
  });
  test('another user and admin cannot cancel customer booking', async () => {
    const booking = (await book(3)).body.booking;
    const other = await register(ctx.api, 'other@example.com');
    expect((await cancel(booking.id, other)).status).toBe(403);
    expect((await cancel(booking.id, adminToken)).status).toBe(403);
    expect(seats()).toBe(7);
  });
  test('cannot cancel after event starts or cancel nonexistent booking', async () => {
    const booking = (await book(3)).body.booking;
    await ctx.api.put('/api/events/' + event.id).set(bearer(adminToken)).send({ dateTime: past() });
    expect((await cancel(booking.id)).status).toBe(409);
    expect((await cancel(99999)).status).toBe(404);
    expect(seats()).toBe(7);
  });
  test('deleted event retains booking history and can still be cancelled before start', async () => {
    const booking = (await book(3)).body.booking;
    await ctx.api.delete('/api/events/' + event.id).set(bearer(adminToken));
    expect((await ctx.api.get('/api/bookings/me').set(bearer(userToken))).body[0].event.deleted).toBe(true);
    expect((await cancel(booking.id)).status).toBe(200);
    expect(seats()).toBe(10);
  });
  test('simultaneous cancellations restore inventory exactly once', async () => {
    const booking = (await book(4)).body.booking;
    const outcomes = await Promise.all([cancel(booking.id), cancel(booking.id)]);
    expect(outcomes.map(x => x.status).sort()).toEqual([200, 409]);
    expect(seats()).toBe(10);
  });
  test('admin cannot book tickets', async () => {
    const res = await book(2, adminToken);

    expect(res.status).toBe(403);
    expect(seats()).toBe(10);
  });

  test('admin cannot access customer bookings', async () => {
    const res = await ctx.api
      .get('/api/bookings/me')
      .set(bearer(adminToken));

    expect(res.status).toBe(403);
  });
});

