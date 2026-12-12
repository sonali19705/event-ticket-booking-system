const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const envPath = path.join(__dirname, '../server/.env');
if (fs.existsSync(envPath)) {
  console.log('server/.env already exists; no changes made. Check your existing settings.');
} else {
  const secret = crypto.randomBytes(48).toString('hex');
  const password = 'EE-' + crypto.randomBytes(12).toString('hex') + '!';
  fs.writeFileSync(envPath, [
    'PORT=5000',
    'JWT_SECRET=' + secret,
    'DB_PATH=./data/eventease.sqlite',
    'CLIENT_ORIGIN=http://localhost:5173',
    'ADMIN_NAME=EventEase Admin',
    'ADMIN_EMAIL=admin@example.com',
    'ADMIN_PASSWORD=' + password,
    ''
  ].join('\n'), { mode: 0o600, flag: 'wx' });
  console.log('Created server/.env with generated credentials.');
  console.log('Admin email: admin@example.com');
  console.log('Admin password: ' + password);
  console.log('Keep these private. You can inspect or edit server/.env before running npm run seed.');
}
