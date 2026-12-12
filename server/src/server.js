const fs = require('node:fs');
const path = require('node:path');
const express = require('express');
const { serverConfig } = require('./config');
const { openDatabase } = require('./database');
const { createApp } = require('./app');

const config = serverConfig();
const db = openDatabase(config.dbPath);
// Mount API and optionally the built React application for one-port local hosting.
const outer = express();
outer.disable('x-powered-by');
const api = createApp({ db, ...config });
outer.get('/health', (req, res) => res.json({ status: 'ok' }));
outer.use((req, res, next) => req.path === '/api' || req.path.startsWith('/api/') ? api(req, res, next) : next());
const clientDist = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(path.join(clientDist, 'index.html'))) {
  outer.use(express.static(clientDist));
  outer.get(/.*/, (req, res) => res.sendFile(path.join(clientDist, 'index.html')));
}
const server = outer.listen(config.port, () => console.log('EventEase listening at http://localhost:' + config.port));
function shutdown() { server.close(() => { db.close(); process.exit(0); }); }
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
