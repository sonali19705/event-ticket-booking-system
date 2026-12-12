const express = require('express');
const cors = require('cors');
const { authRoutes } = require('./routes/authRoutes');
const { bookingRoutes } = require('./routes/bookingRoutes');
const { eventRoutes } = require('./routes/eventRoutes');
const { errorHandler } = require('./errors');
function createApp({ db, jwtSecret, passwordRounds, clientOrigin = 'http://localhost:5173' }) {
  const app = express();
  app.disable('x-powered-by');
  app.use(cors({ origin: clientOrigin }));
  app.use(express.json({ limit: '100kb' }));
  app.use('/api/auth', authRoutes(db, jwtSecret, passwordRounds));
  app.use('/api/events', eventRoutes(db, jwtSecret));
  app.use('/api/bookings', bookingRoutes(db, jwtSecret));
  app.use((req, res) => res.status(404).json({ message: 'Route not found.' }));
  app.use(errorHandler);
  return app;
}
module.exports = { createApp };
