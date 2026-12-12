const bcrypt = require('bcryptjs');
const { dbPath } = require('./config');
const { openDatabase } = require('./database');
const { eventService } = require('./services/eventService');

async function seed() {
  const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD;
  if (!email || !password || password.length < 8 || Buffer.byteLength(password) > 72 || password.includes('replace-with')) {
    throw new Error('Set ADMIN_EMAIL and a strong ADMIN_PASSWORD in server/.env before seeding.');
  }
  const db = openDatabase(dbPath);
  try {
    const existing = db.prepare('SELECT role FROM users WHERE email=?').get(email);
    if (existing && existing.role !== 'admin') throw new Error('Admin email already belongs to a regular user. Use a different email.');
    if (!existing) {
      db.prepare('INSERT INTO users (name,email,password,role) VALUES (?,?,?,?)')
        .run(process.env.ADMIN_NAME || 'EventEase Admin', email, await bcrypt.hash(password, 12), 'admin');
    }
    const service = eventService(db);
    const examples = [
      ['EE-101', 'Midnight Jazz Sessions', 'The Courtyard, Ahmedabad', 'Concert', 5, 899,  80],
      ['EE-102', 'Builders & Beyond', 'Riverfront Convention Centre, Ahmedabad', 'Conference', 8, 1499, 120],
      ['EE-103', 'City Rush: Football Weekend', 'EKA Arena, Ahmedabad', 'Sports', 12, 499, 200],
      ['EE-104', 'The Other Side of the Curtain', 'Natarani Amphitheatre, Ahmedabad', 'Theatre', 15, 650, 45],
      ['EE-105', 'Canvas & Chai', 'Creative Studio, Surat', 'Workshop', 18, 350, 25],
      ['EE-106', 'Golden Hour Live', 'Sabarmati Riverfront, Ahmedabad', 'Concert', 22, 1199, 0]
    ];
    for (const [eventCode,name,venue,category,days,ticketPrice,seatsAvailable] of examples) {
      if (db.prepare('SELECT id FROM events WHERE eventCode=?').get(eventCode)) continue;
      const date = new Date(Date.now() + days * 86400000); date.setUTCHours(13,30,0,0);
      service.create({eventCode,name,venue,category,dateTime:date.toISOString(),ticketPrice,seatsAvailable});
    }
    console.log('Seed complete. Admin: ' + email + '. Sample events added if absent.');
  } finally { db.close(); }
}
seed().catch(error => { console.error(error.message); process.exitCode=1; });
