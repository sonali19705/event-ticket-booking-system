const { DatabaseSync } = require('node:sqlite');
const fs = require('node:fs');
const path = require('node:path');

function openDatabase(filename) {
  if (typeof filename !== 'string' || filename === ':memory:') throw new Error('A file-backed SQLite database is required.');
  fs.mkdirSync(path.dirname(path.resolve(filename)), { recursive: true });
  const db = new DatabaseSync(filename);
  db.exec(`
    PRAGMA foreign_keys = ON;
    PRAGMA journal_mode = WAL;
    PRAGMA busy_timeout = 5000;
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE COLLATE NOCASE,
      password TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'user' CHECK(role IN ('user','admin'))
    );
    CREATE TABLE IF NOT EXISTS events (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      eventCode TEXT NOT NULL UNIQUE COLLATE NOCASE,
      name TEXT NOT NULL,
      venue TEXT NOT NULL,
      category TEXT NOT NULL,
      dateTime TEXT NOT NULL,
      ticketPrice INTEGER NOT NULL CHECK(ticketPrice>=0),
      seatsAvailable INTEGER NOT NULL CHECK(seatsAvailable>=0),
      deletedAt TEXT
    );
    CREATE TABLE IF NOT EXISTS bookings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      userId INTEGER NOT NULL REFERENCES users(id),
      eventId INTEGER NOT NULL REFERENCES events(id),
      tickets INTEGER NOT NULL CHECK(tickets>0),
      totalPrice INTEGER NOT NULL CHECK(totalPrice>=0),
      bookingDate TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'confirmed' CHECK(status IN ('confirmed','cancelled'))
    );
    CREATE INDEX IF NOT EXISTS events_date ON events(dateTime);
    CREATE INDEX IF NOT EXISTS bookings_user ON bookings(userId);
    CREATE INDEX IF NOT EXISTS bookings_event ON bookings(eventId,status);
  `);
  return db;
}
function transaction(db, work) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = work();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}
module.exports = { openDatabase, transaction };
