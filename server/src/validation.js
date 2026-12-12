const { fail } = require('./errors');
function text(value, label, max = 120) {
  if (typeof value !== 'string' || !value.trim() || value.trim().length > max) fail(400, label + ' must be a non-empty string of at most ' + max + ' characters.');
  return value.trim();
}
function whole(value, label, min = 1) {
  if (!Number.isSafeInteger(value) || value < min || value > 1000000) fail(400, label + ' must be a whole number between ' + min + ' and 1,000,000.');
  return value;
}
function cents(value, label = 'Price') {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value > 100000000 || Math.abs(value * 100 - Math.round(value * 100)) > 0.000001) {
    fail(400, label + ' must be a non-negative amount with at most two decimal places.');
  }
  return Math.round(value * 100);
}
function isoDate(value, label = 'Date and time') {
  if (typeof value !== 'string' || !value.trim() || !Number.isFinite(Date.parse(value))) fail(400, label + ' must be a valid date.');
  return new Date(value).toISOString();
}
function id(value) {
  if (!/^\d+$/.test(String(value)) || !Number.isSafeInteger(Number(value)) || Number(value) < 1) fail(400, 'Invalid ID.');
  return Number(value);
}
module.exports = { text, whole, cents, isoDate, id };
