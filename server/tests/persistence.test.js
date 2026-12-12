const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const request = require('supertest');
const { openDatabase } = require('../src/database');
const { createApp } = require('../src/app');
const { register, admin, eventData, bearer } = require('./helpers');

test('events, users, bookings and inventory survive database restart', async () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'eventease-restart-'));
  const file = path.join(dir,'persist.sqlite');
  const config = { jwtSecret: 'test-key-at-least-32-characters', passwordRounds: 4 };
  let db = openDatabase(file);
  try {
    let api = request(createApp({ db, ...config }));
    const user = await register(api);
    const adminToken = await admin(db, api);
    const event = (await api.post('/api/events').set(bearer(adminToken)).send(eventData())).body;
    expect((await api.post('/api/events/'+event.id+'/book').set(bearer(user)).send({tickets:2})).status).toBe(201);
    db.close(); db = openDatabase(file);
    api = request(createApp({ db, ...config }));
    expect((await api.get('/api/events').set(bearer(user))).body[0].seatsAvailable).toBe(8);
    const mine = await api.get('/api/bookings/me').set(bearer(user));
    expect(mine.body[0]).toMatchObject({tickets:2,status:'confirmed',totalPrice:1500});
  } finally { db.close(); fs.rmSync(dir,{recursive:true,force:true}); }
});
