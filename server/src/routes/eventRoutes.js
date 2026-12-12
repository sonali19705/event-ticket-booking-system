const express = require('express');
const { eventService } = require('../services/eventService');
const { authenticate, requireAdmin } = require('../middleware/auth');
function eventRoutes(db, secret) {
  const router = express.Router();
  const service = eventService(db);
  router.use(authenticate(db, secret));
  router.get('/', (req, res) => res.json(service.list()));
  router.get('/search', (req, res) => res.json(service.list(req.query)));
  router.get('/manage', requireAdmin, (req, res) => res.json(service.list({}, false)));
  router.post('/', requireAdmin, (req, res) => res.status(201).json(service.create(req.body)));
  router.put('/:id', requireAdmin, (req, res) => res.json(service.update(req.params.id, req.body)));
  router.delete('/:id', requireAdmin, (req, res) => { service.remove(req.params.id); res.status(204).end(); });
  return router;
}
module.exports = { eventRoutes };
