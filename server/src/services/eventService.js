const { fail } = require('../errors');
const { text, whole, cents, isoDate, id } = require('../validation');
const { transaction } = require('../database');

const publicEvent = ({ deletedAt, ticketPrice, ...event }) => ({ ...event, ticketPrice: ticketPrice / 100 });
function validateEvent(data) {
  return {
    eventCode: text(data.eventCode, 'Event code', 40),
    name: text(data.name, 'Name'),
    venue: text(data.venue, 'Venue', 180),
    category: text(data.category, 'Category', 60),
    dateTime: isoDate(data.dateTime),
    ticketPrice: cents(data.ticketPrice, 'Ticket price'),
    seatsAvailable: whole(data.seatsAvailable, 'Available seats', 0)
  };
}
function eventValues(data) {
  return [data.eventCode, data.name, data.venue, data.category, data.dateTime, data.ticketPrice, data.seatsAvailable];
}
function findEvent(db, eventId, includeDeleted = false) {
  const event = db.prepare('SELECT * FROM events WHERE id=?' + (includeDeleted ? '' : ' AND deletedAt IS NULL')).get(id(eventId));
  if (!event) fail(404, 'Event not found.');
  return event;
}
function checkCode(db, code, exceptId = 0) {
  if (db.prepare('SELECT id FROM events WHERE eventCode=? COLLATE NOCASE AND id<>?').get(code, exceptId)) fail(409, 'Event code already exists.');
}
function searchStatement(query, upcoming = true) {
  const where = ['deletedAt IS NULL'], params = [];
  if (upcoming) { where.push('dateTime>?'); params.push(new Date().toISOString()); }
  for (const field of ['name', 'venue', 'category']) {
    if (query[field] !== undefined && query[field] !== '') {
      where.push('instr(lower(' + field + '), lower(?))>0');
      params.push(text(query[field], field, 180));
    }
  }
  const start = query.startDate ? isoDate(query.startDate, 'Start date') : null;
  let end = query.endDate ? isoDate(query.endDate, 'End date') : null;
  if (end && /^\d{4}-\d{2}-\d{2}$/.test(query.endDate)) end = new Date(Date.parse(end) + 86400000 - 1).toISOString();
  if (start && end && start > end) fail(400, 'Start date cannot be after end date.');
  if (start) { where.push('dateTime>=?'); params.push(start); }
  if (end) { where.push('dateTime<=?'); params.push(end); }
  const priceFilter = key => query[key] !== undefined && query[key] !== '' ? cents(typeof query[key] === 'string' ? Number(query[key]) : NaN, key) : null;
  const min = priceFilter('minPrice'), max = priceFilter('maxPrice');
  if (min !== null && max !== null && min > max) fail(400, 'Minimum price cannot exceed maximum price.');
  if (min !== null) { where.push('ticketPrice>=?'); params.push(min); }
  if (max !== null) { where.push('ticketPrice<=?'); params.push(max); }
  return { sql: 'SELECT * FROM events WHERE ' + where.join(' AND ') + ' ORDER BY dateTime, id', params };
}
function eventService(db) {
  return {
    create(body) {
      const data = validateEvent(body || {});
      return transaction(db, () => {
        checkCode(db, data.eventCode);
        const result = db.prepare('INSERT INTO events (eventCode,name,venue,category,dateTime,ticketPrice,seatsAvailable) VALUES (?,?,?,?,?,?,?)').run(...eventValues(data));
        return publicEvent(findEvent(db, Number(result.lastInsertRowid)));
      });
    },
    list(query = {}, upcoming = true) {
      const { sql, params } = searchStatement(query, upcoming);
      return db.prepare(sql).all(...params).map(publicEvent);
    },
    update(eventId, body) {
      return transaction(db, () => {
        const event = findEvent(db, eventId);
        const data = validateEvent({ ...publicEvent(event), ...body });
        checkCode(db, data.eventCode, event.id);
        db.prepare('UPDATE events SET eventCode=?,name=?,venue=?,category=?,dateTime=?,ticketPrice=?,seatsAvailable=? WHERE id=?').run(...eventValues(data), event.id);
        return publicEvent(findEvent(db, event.id));
      });
    },
    remove(eventId) {
      return transaction(db, () => {
        const event = findEvent(db, eventId);
        // Soft deletion keeps historical bookings and permits their valid cancellation.
        db.prepare('UPDATE events SET deletedAt=? WHERE id=?').run(new Date().toISOString(), event.id);
      });
    }
  };
}
module.exports = { eventService, findEvent, publicEvent };
