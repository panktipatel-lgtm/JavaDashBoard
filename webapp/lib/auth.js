'use strict';
const crypto = require('node:crypto');
const { q, one } = require('./db');

const SESSION_DAYS = 7;
const scrypt = (pw, salt) => new Promise((ok, no) => crypto.scrypt(pw, salt, 32, { N: 16384, r: 8, p: 1 }, (e, k) => e ? no(e) : ok(k)));

async function hashPassword(pw) {
  const salt = crypto.randomBytes(16);
  return `scrypt$${salt.toString('base64')}$${(await scrypt(String(pw), salt)).toString('base64')}`;
}
async function checkPassword(pw, stored) {
  const [kind, salt, hash] = String(stored || '').split('$');
  if (kind !== 'scrypt' || !salt || !hash) { await scrypt('x', 'y'); return false; }
  const got = await scrypt(String(pw), Buffer.from(salt, 'base64'));
  const want = Buffer.from(hash, 'base64');
  return want.length === got.length && crypto.timingSafeEqual(got, want);
}
/* Short temporary passwords that are easy to read aloud: no 0/O, 1/l/I. */
function tempPassword(len = 8) {
  const A = 'abcdefghjkmnpqrstuvwxyz23456789';
  return Array.from(crypto.randomBytes(len), b => A[b % A.length]).join('');
}
const sha = s => crypto.createHash('sha256').update(s).digest('hex');

async function createSession(userId) {
  const token = crypto.randomBytes(32).toString('base64url');
  await q('DELETE FROM sessions WHERE expires_at < $1', [Date.now()]);
  await q('INSERT INTO sessions (token_hash, user_id, expires_at) VALUES ($1, $2, $3)', [sha(token), userId, Date.now() + SESSION_DAYS * 864e5]);
  return token;
}
async function userFromToken(token) {
  if (!token) return null;
  return one(`SELECT u.id, u.role, u.login, u.name, u.roll, u.division, u.must_change, u.is_admin
    FROM sessions s JOIN users u ON u.id = s.user_id WHERE s.token_hash = $1 AND s.expires_at > $2 AND u.active`, [sha(token), Date.now()]);
}
const dropSession = token => token ? q('DELETE FROM sessions WHERE token_hash = $1', [sha(token)]) : null;
const dropUserSessions = id => q('DELETE FROM sessions WHERE user_id = $1', [id]);

/* Brute-force guard kept in the database, so it works across serverless instances: 8 failures in 15 minutes locks that login. */
const WINDOW = 15 * 60e3, MAX_FAILS = 8;
async function lockedOut(key) {
  const r = await one('SELECT count, first_at FROM login_fails WHERE key = $1', [key]);
  return !!r && Date.now() - Number(r.first_at) < WINDOW && r.count >= MAX_FAILS;
}
async function noteFail(key) {
  const r = await one('SELECT count, first_at FROM login_fails WHERE key = $1', [key]);
  if (!r || Date.now() - Number(r.first_at) >= WINDOW) await q('INSERT INTO login_fails (key, count, first_at) VALUES ($1, 1, $2) ON CONFLICT (key) DO UPDATE SET count = 1, first_at = $2', [key, Date.now()]);
  else await q('UPDATE login_fails SET count = count + 1 WHERE key = $1', [key]);
}
const clearFails = key => q('DELETE FROM login_fails WHERE key = $1', [key]);

module.exports = { hashPassword, checkPassword, tempPassword, createSession, userFromToken, dropSession, dropUserSessions, lockedOut, noteFail, clearFails, SESSION_DAYS };
