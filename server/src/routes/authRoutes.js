const express = require('express');
const { authService } = require('../services/authService');
function authRoutes(db, secret, rounds) {
  const router = express.Router();
  const service = authService(db, secret, rounds);
  router.post('/register', async (req, res) => res.status(201).json(await service.register(req.body)));
  router.post('/login', async (req, res) => res.json(await service.login(req.body)));
  return router;
}
module.exports = { authRoutes };
