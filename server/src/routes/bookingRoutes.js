const express = require('express');

const {
  authenticate,
  requireCustomer
} = require('../middleware/auth');

const {
  bookingService
} = require('../services/bookingService');

function bookingRoutes(db, secret) {
  const router = express.Router();
  const service = bookingService(db);

  router.use(authenticate(db, secret));
  router.use(requireCustomer);

  router.get('/me', (req, res) => {
    res.json(service.mine(req.user.id));
  });

  router.post('/:id/cancel', (req, res) => {
    res.json(
      service.cancel(
        req.params.id,
        req.user.id
      )
    );
  });

  return router;
}

module.exports = { bookingRoutes };