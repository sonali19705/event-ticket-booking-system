const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '../.env') });
const dbPath = path.resolve(__dirname, '..', process.env.DB_PATH || './data/eventease.sqlite');
function serverConfig() {
  const jwtSecret = process.env.JWT_SECRET;
  if (!jwtSecret || jwtSecret.length < 32 || jwtSecret.includes('replace-this')) {
    throw new Error('Set JWT_SECRET to a unique, random value of at least 32 characters in server/.env.');
  }
  return { dbPath, jwtSecret, port: Number(process.env.PORT || 5000), clientOrigin: process.env.CLIENT_ORIGIN || 'http://localhost:5173' };
}
module.exports = { serverConfig, dbPath };
