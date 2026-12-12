const { fail } = require('../errors');
const { transaction } = require('../database');
const { whole, id } = require('../validation');
const { findEvent, publicEvent } = require('./eventService');

function ensureUpcoming(event, message) {
  if (Date.parse(event.dateTime) <= Date.now()) fail(409, message);
}
function bookingDetails(row) {
  const { eventCode, eventName, venue, category, dateTime, deletedAt, totalPrice, ...booking } = row;
  return {
    ...booking, totalPrice: totalPrice / 100,
    event: { id: booking.eventId, eventCode, name: eventName, venue, category, dateTime, deleted: !!deletedAt }
  };
}
const bookingQuery = `
  SELECT b.*, e.eventCode, e.name AS eventName, e.venue, e.category, e.dateTime, e.deletedAt
  FROM bookings b JOIN events e ON e.id=b.eventId
`;
function getBooking(db, bookingId) {
  const row = db.prepare(bookingQuery + ' WHERE b.id=?').get(id(bookingId));
  if (!row) fail(404, 'Booking not found.');
  return row;
}
function mutationResult(db, bookingId, eventId, includeDeleted = false) {
  return {
    booking: bookingDetails(getBooking(db, bookingId)),
    event: publicEvent(findEvent(db, eventId, includeDeleted))
  };
}
function bookingService(db) {
  return {
    book(eventId, userId, body) {
      const tickets = whole(body?.tickets, 'Ticket count');
      return transaction(db, () => {
        const event = findEvent(db, eventId);
        ensureUpcoming(event, 'This event has already started.');
        if (tickets > event.seatsAvailable) fail(409, 'Not enough seats available.');
        const totalPrice = event.ticketPrice * tickets;
        if (!Number.isSafeInteger(totalPrice)) fail(400, 'Booking total exceeds the supported limit.');
        // Both the inventory update and booking insert succeed or roll back together.
        db.prepare('UPDATE events SET seatsAvailable=seatsAvailable-? WHERE id=?').run(tickets, event.id);
        const result = db.prepare('INSERT INTO bookings (userId,eventId,tickets,totalPrice,bookingDate,status) VALUES (?,?,?,?,?,?)')
          .run(userId, event.id, tickets, totalPrice, new Date().toISOString(), 'confirmed');
        return mutationResult(db, Number(result.lastInsertRowid), event.id);
      });
    },
    addSeats(eventId, body) {
      const seats = whole(body?.seats, 'Seat count');
      return transaction(db, () => {
        const event = findEvent(db, eventId);
        if (event.seatsAvailable + seats > 1000000) fail(400, 'Available seats cannot exceed 1,000,000.');
        db.prepare('UPDATE events SET seatsAvailable=seatsAvailable+? WHERE id=?').run(seats, event.id);
        return publicEvent(findEvent(db, event.id));
      });
    },
    mine(userId) {
      return db.prepare(bookingQuery + ' WHERE b.userId=? ORDER BY b.bookingDate DESC,b.id DESC').all(userId).map(bookingDetails);
    },
    cancel(bookingId, userId) {
      return transaction(db, () => {
        const booking = getBooking(db, bookingId);
        if (booking.userId !== userId) fail(403, 'Only the booking owner can cancel it.');
        if (booking.status !== 'confirmed') fail(409, 'Booking has already been cancelled.');
        ensureUpcoming(booking, 'Bookings cannot be cancelled after the event starts.');
        db.prepare("UPDATE bookings SET status='cancelled' WHERE id=?").run(booking.id);
        db.prepare('UPDATE events SET seatsAvailable=seatsAvailable+? WHERE id=?').run(booking.tickets, booking.eventId);
        return mutationResult(db, booking.id, booking.eventId, true);
      });
    }
  };
}
module.exports = { bookingService };
