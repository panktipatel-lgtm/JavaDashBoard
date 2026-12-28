/* Database: PostgreSQL. On Vercel set DATABASE_URL (Neon / Vercel Postgres / Supabase all work).
   With no DATABASE_URL, a local embedded Postgres (PGlite) in ./.localdb is used, for demos on a laptop. */
'use strict';
const path = require('node:path');

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  role TEXT NOT NULL CHECK (role IN ('student','faculty')),
  login TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL DEFAULT '',
  roll INTEGER,
  division TEXT NOT NULL DEFAULT '',
  pass_hash TEXT NOT NULL,
  must_change BOOLEAN NOT NULL DEFAULT TRUE,
  is_admin BOOLEAN NOT NULL DEFAULT FALSE,
  active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at BIGINT NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires_at BIGINT NOT NULL
);
CREATE TABLE IF NOT EXISTS login_fails (
  key TEXT PRIMARY KEY,
  count INTEGER NOT NULL,
  first_at BIGINT NOT NULL
);
CREATE TABLE IF NOT EXISTS activities (
  id SERIAL PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('quiz','lab')),
  unit INTEGER NOT NULL,
  topic TEXT NOT NULL,
  item INTEGER,
  title TEXT NOT NULL,
  division TEXT NOT NULL DEFAULT '',
  opens_at BIGINT NOT NULL,
  closes_at BIGINT NOT NULL,
  duration_min INTEGER,
  max_marks INTEGER NOT NULL,
  show_review BOOLEAN NOT NULL DEFAULT TRUE,
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at BIGINT NOT NULL
);
CREATE TABLE IF NOT EXISTS attempts (
  id SERIAL PRIMARY KEY,
  activity_id INTEGER NOT NULL REFERENCES activities(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  started_at BIGINT NOT NULL,
  deadline BIGINT NOT NULL,
  submitted_at BIGINT,
  answers TEXT NOT NULL DEFAULT '{}',
  code TEXT NOT NULL DEFAULT '',
  output TEXT NOT NULL DEFAULT '',
  score REAL,
  feedback TEXT NOT NULL DEFAULT '',
  marked_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  marked_at BIGINT,
  UNIQUE (activity_id, user_id)
);
CREATE TABLE IF NOT EXISTS custom_mcq (
  id SERIAL PRIMARY KEY,
  unit INTEGER NOT NULL,
  topic TEXT NOT NULL,
  q TEXT NOT NULL,
  code TEXT NOT NULL DEFAULT '',
  options TEXT NOT NULL,
  answer INTEGER NOT NULL,
  why TEXT NOT NULL DEFAULT '',
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at BIGINT NOT NULL
);
CREATE TABLE IF NOT EXISTS custom_lab (
  id SERIAL PRIMARY KEY,
  unit INTEGER NOT NULL,
  topic TEXT NOT NULL,
  data TEXT NOT NULL,
  created_by INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at BIGINT NOT NULL
);
ALTER TABLE activities ADD COLUMN IF NOT EXISTS qrefs TEXT;
CREATE INDEX IF NOT EXISTS custom_mcq_topic ON custom_mcq(unit, topic);
CREATE INDEX IF NOT EXISTS custom_lab_topic ON custom_lab(unit, topic);
CREATE INDEX IF NOT EXISTS attempts_user ON attempts(user_id);
CREATE INDEX IF NOT EXISTS sessions_user ON sessions(user_id);
`;

let ready = null;

async function connect() {
  if (process.env.DATABASE_URL || process.env.POSTGRES_URL) {
    const { Pool } = require('pg');
    const url = process.env.DATABASE_URL || process.env.POSTGRES_URL;
    const local = /@(localhost|127\.0\.0\.1)[:/]/.test(url) || /sslmode=disable/.test(url);
    const pool = new Pool({ connectionString: url, max: Number(process.env.DB_POOL || 3), ssl: local ? false : { rejectUnauthorized: false } });
    await pool.query(SCHEMA).catch(() => pool.query(SCHEMA)); // two cold starts can race on CREATE TABLE
    return { query: (sql, params = []) => pool.query(sql, params), kind: 'postgres', end: () => pool.end() };
  }
  if (process.env.VERCEL) throw new Error('DATABASE_URL is not set. Add a Postgres database (Neon) to this Vercel project.');
  const { PGlite } = await import('@electric-sql/pglite');
  const dir = process.env.LOCAL_DB_DIR || path.join(__dirname, '..', '.localdb');
  const pg = new PGlite(dir === ':memory:' ? undefined : dir);
  await pg.exec(SCHEMA);
  return { query: (sql, params = []) => pg.query(sql, params), kind: 'pglite', end: () => pg.close() };
}

const db = () => (ready ||= connect().catch(e => { ready = null; throw e; }));
const q = async (sql, params) => (await (await db()).query(sql, params)).rows;
const one = async (sql, params) => (await q(sql, params))[0] || null;

module.exports = { db, q, one };
