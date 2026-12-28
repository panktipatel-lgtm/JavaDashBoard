/* All /api routes. One plain (req, res) handler, used by the Vercel function (api/index.js) and by server.js locally.
   Timing rules are enforced here, on the server clock: a student cannot start, save or submit outside the window,
   and quiz answers and lab solutions are never sent before the faculty's release rule allows. */
'use strict';
const { q, one } = require('./db');
const A = require('./auth');
const K = require('./course');
const B = require('./bank');

const GRACE = 15e3;             // network grace after a quiz deadline
const CODE_MAX = 20000, OUT_MAX = 5000, FB_MAX = 2000;

class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const bad = (msg, status = 400) => { throw new HttpError(status, msg); };

/* ---------- helpers ---------- */
const now = () => Date.now();
const num = x => (x == null ? x : Number(x));
const divs = s => String(s || '').split(',').map(x => x.trim().toUpperCase()).filter(Boolean);
const forStudent = (act, user) => !act.division || divs(act.division).includes(String(user.division || '').trim().toUpperCase());
const statusOf = (act, t = now()) => (t < num(act.opens_at) ? 'upcoming' : t >= num(act.closes_at) ? 'closed' : 'open');
const parseJSON = s => { try { return JSON.parse(s || '{}'); } catch { return {}; } };
const cleanStr = (s, max) => String(s ?? '').replace(/\r\n/g, '\n').slice(0, max);
const actOut = a => ({
  id: a.id, kind: a.kind, unit: a.unit, topic: a.topic, item: a.item, title: a.title, division: a.division,
  opens_at: num(a.opens_at), closes_at: num(a.closes_at), duration_min: a.duration_min, max_marks: a.max_marks,
  show_review: a.show_review, status: statusOf(a)
});

/* A quiz whose time ran out is marked from the answers saved so far. */
async function finalizeDue(where = '', params = []) {
  const rows = await q(`SELECT t.id, t.answers, t.deadline, a.unit, a.topic, a.qrefs FROM attempts t JOIN activities a ON a.id = t.activity_id
    WHERE a.kind = 'quiz' AND t.submitted_at IS NULL AND t.deadline + ${GRACE} < $1 ${where}`, [now(), ...params]);
  for (const r of rows) {
    await q('UPDATE attempts SET submitted_at = $1, score = $2 WHERE id = $3 AND submitted_at IS NULL', [num(r.deadline), K.markFrom(await B.quizQs(r.unit, r.topic, r.qrefs), parseJSON(r.answers)), r.id]);
  }
}

/* What a student sees about one attempt. Quiz scores show as soon as submitted; lab marks once faculty marks. */
const attemptOut = (t, act) => t && ({
  id: t.id, started_at: num(t.started_at), deadline: num(t.deadline), submitted_at: num(t.submitted_at),
  score: t.score == null ? null : Number(t.score), feedback: t.feedback || '', marked: t.score != null,
  ...(act.kind === 'lab' ? { code: t.code, output: t.output } : {})
});

/* Solutions and quiz answers are released after a closed activity with show_review that applies to this student. */
async function released(user, kind, unit, topic, item) {
  const rows = await q(`SELECT * FROM activities WHERE kind = $1 AND unit = $2 AND topic = $3 AND ($4::int IS NULL OR item = $4) AND show_review AND closes_at <= $5`,
    [kind, unit, topic, kind === 'lab' ? item : null, now()]);
  return user.role === 'faculty' || rows.some(a => forStudent(a, user));
}

/* ---------- routes ---------- */
const routes = [];
const route = (method, pattern, opts, fn) => {
  const keys = [];
  const re = new RegExp('^' + pattern.replace(/:(\w+)/g, (_, k) => (keys.push(k), '([^/]+)')) + '$');
  routes.push({ method, re, keys, fn, ...opts });
};
const PUBLIC = { auth: false }, ANY = { auth: true }, STUDENT = { auth: true, role: 'student' }, FAC = { auth: true, role: 'faculty' };

/* auth */
route('POST', '/api/login', PUBLIC, async ({ body, req, setCookie }) => {
  const login = String(body.login || '').trim().toLowerCase(), pw = String(body.password || '');
  if (!login || !pw) bad('Enter your login ID and password.');
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || '').split(',')[0].trim();
  const key = `login:${login}`, ipKey = `ip:${ip}`;
  if (await A.lockedOut(key)) bad('Too many wrong passwords. Wait 15 minutes, or ask your faculty to reset your password.', 429);
  const u = await one('SELECT * FROM users WHERE lower(login) = $1 AND active', [login]);
  if (!u || !(await A.checkPassword(pw, u.pass_hash))) { await A.noteFail(key); await A.noteFail(ipKey); bad('Login ID or password is wrong.', 401); }
  await A.clearFails(key);
  setCookie(await A.createSession(u.id));
  return { ok: true };
});
route('POST', '/api/logout', ANY, async ({ token, setCookie }) => { await A.dropSession(token); setCookie(''); return { ok: true }; });
route('GET', '/api/me', { auth: false }, async ({ user }) => ({
  now: now(),
  user: user && { id: user.id, role: user.role, login: user.login, name: user.name, roll: user.roll, division: user.division, must_change: user.must_change, is_admin: user.is_admin }
}));
route('POST', '/api/password', ANY, async ({ user, body, token, setCookie }) => {
  const u = await one('SELECT pass_hash FROM users WHERE id = $1', [user.id]);
  if (!(await A.checkPassword(String(body.old || ''), u.pass_hash))) bad('Your current password is wrong.');
  const pw = String(body.new || '');
  if (pw.length < 8) bad('Choose a password of at least 8 characters.');
  if (pw === body.old) bad('Choose a new password, different from the old one.');
  await q('UPDATE users SET pass_hash = $1, must_change = FALSE WHERE id = $2', [await A.hashPassword(pw), user.id]);
  await A.dropUserSessions(user.id);
  setCookie(await A.createSession(user.id));
  return { ok: true };
});

/* content */
route('GET', '/api/outline', ANY, async () => B.outline());
route('GET', '/api/lesson/:n/:topic', ANY, async ({ p }) => K.lesson(+p.n, p.topic) || bad('Topic not found.', 404));

/* Topic page: labs for this student's roll, the activities on this topic, and what is released for review. */
route('GET', '/api/topic/:n/:topic', ANY, async ({ p, user }) => {
  const n = +p.n, t = K.topicOf(n, p.topic); if (!t) bad('Topic not found.', 404);
  const acts = (await q('SELECT * FROM activities WHERE unit = $1 AND topic = $2 ORDER BY opens_at', [n, t.id])).filter(a => user.role === 'faculty' || forStudent(a, user));
  const mine = user.role === 'student' && acts.length ? await q(`SELECT * FROM attempts WHERE user_id = $1 AND activity_id = ANY($2::int[])`, [user.id, acts.map(a => a.id)]) : [];
  const byAct = Object.fromEntries(mine.map(x => [x.activity_id, x]));
  const [qs, labs] = await Promise.all([B.allQs(n, t.id), B.labsOf(n, t.id)]);
  const isRel = (kind, item) => user.role === 'faculty' || acts.some(a => a.kind === kind && (kind === 'quiz' || a.item === item) && a.show_review && statusOf(a) === 'closed');
  return {
    quiz: { count: qs.length, practice: isRel('quiz') },
    labs: labs.map(({ item, p }) => ({ item, ...K.labFrom(p, user.roll || 1, isRel('lab', item)) })),
    activities: acts.map(a => ({ ...actOut(a), attempt: attemptOut(byAct[a.id], a) }))
  };
});
/* Self-practice paper with answers, once a quiz on this topic has closed with review on. */
route('GET', '/api/practice/:n/:topic', ANY, async ({ p, user }) => {
  const n = +p.n; if (!K.topicOf(n, p.topic)) bad('Topic not found.', 404);
  if (!(await released(user, 'quiz', n, p.topic))) bad('Practice opens after your faculty\'s quiz on this topic has closed.', 403);
  return K.paperFrom(await B.allQs(n, p.topic), `practice:${user.id}`, { review: true, n, id: p.topic, title: K.topicOf(n, p.topic).title });
});

/* student tasks */
route('GET', '/api/tasks', STUDENT, async ({ user }) => {
  await finalizeDue('AND t.user_id = $2', [user.id]);
  const acts = (await q('SELECT * FROM activities ORDER BY opens_at, id')).filter(a => forStudent(a, user));
  const mine = await q('SELECT * FROM attempts WHERE user_id = $1', [user.id]);
  const byAct = Object.fromEntries(mine.map(x => [x.activity_id, x]));
  const list = acts.map(a => ({ ...actOut(a), attempt: attemptOut(byAct[a.id], a) }));
  const scored = list.filter(a => a.attempt?.marked);
  return {
    now: now(), activities: list,
    total: { earned: scored.reduce((s, a) => s + a.attempt.score, 0), max: scored.reduce((s, a) => s + a.max_marks, 0),
      waiting: list.filter(a => a.attempt?.submitted_at && !a.attempt.marked).length }
  };
});

async function studentAct(id, user) {
  const a = await one('SELECT * FROM activities WHERE id = $1', [+id]);
  if (!a || !forStudent(a, user)) bad('This activity is not set for you.', 404);
  return a;
}
const attemptFor = (actId, userId) => one('SELECT * FROM attempts WHERE activity_id = $1 AND user_id = $2', [actId, userId]);

route('GET', '/api/activities/:id', STUDENT, async ({ p, user }) => {
  const a = await studentAct(p.id, user);
  await finalizeDue('AND t.user_id = $2 AND t.activity_id = $3', [user.id, a.id]);
  const t = await attemptFor(a.id, user.id), st = statusOf(a), review = a.show_review && st === 'closed';
  const out = { now: now(), activity: actOut(a), attempt: attemptOut(t, a) };
  if (a.kind === 'quiz') {
    const inProgress = t && !t.submitted_at;
    if (inProgress || (t && review)) {
      out.paper = K.paperFrom(await B.quizQs(a.unit, a.topic, a.qrefs), `${user.id}:${a.id}`, { review: !inProgress && review, n: a.unit, id: a.topic });
      out.answers = parseJSON(t.answers);
    }
  } else {
    const lp = await B.labItem(a.unit, a.topic, a.item);
    out.lab = lp ? { item: a.item, ...K.labFrom(lp, user.roll || 1, review) } : null;
    if (!out.lab) bad('This exercise was deleted by your faculty.', 404);
  }
  return out;
});

route('POST', '/api/activities/:id/start', STUDENT, async ({ p, user }) => {
  const a = await studentAct(p.id, user);
  if (a.kind !== 'quiz') bad('Only quizzes are started.');
  const st = statusOf(a);
  if (st === 'upcoming') bad('This quiz has not opened yet.', 403);
  if (st === 'closed') bad('This quiz has closed.', 403);
  const t0 = now(), end = a.duration_min ? Math.min(num(a.closes_at), t0 + a.duration_min * 60e3) : num(a.closes_at);
  await q('INSERT INTO attempts (activity_id, user_id, started_at, deadline) VALUES ($1, $2, $3, $4) ON CONFLICT (activity_id, user_id) DO NOTHING', [a.id, user.id, t0, end]);
  return { ok: true };
});

const cleanAnswers = async (a, raw) => {
  const refs = new Set((await B.quizQs(a.unit, a.topic, a.qrefs)).map(x => x.ref)), out = {};
  for (const [k, v] of Object.entries(raw || {})) { const o = +v; if (refs.has(k) && Number.isInteger(o) && o >= 0 && o < 6) out[k] = o; }
  return out;
};
route('PUT', '/api/activities/:id/answers', STUDENT, async ({ p, user, body }) => {
  const a = await studentAct(p.id, user); if (a.kind !== 'quiz') bad('Not a quiz.');
  const t = await attemptFor(a.id, user.id);
  if (!t) bad('Start the quiz first.');
  if (t.submitted_at) bad('This quiz is already submitted.', 409);
  if (now() > num(t.deadline) + GRACE) bad('Time is up. Your saved answers were submitted.', 409);
  await q('UPDATE attempts SET answers = $1 WHERE id = $2 AND submitted_at IS NULL', [JSON.stringify(await cleanAnswers(a, body.answers)), t.id]);
  return { ok: true, now: now() };
});

route('POST', '/api/activities/:id/submit', STUDENT, async ({ p, user, body }) => {
  const a = await studentAct(p.id, user);
  if (a.kind === 'quiz') {
    const t = await attemptFor(a.id, user.id);
    if (!t) bad('Start the quiz first.');
    if (t.submitted_at) bad('This quiz is already submitted.', 409);
    let ans = parseJSON(t.answers), at = now();
    if (at <= num(t.deadline) + GRACE) ans = await cleanAnswers(a, body.answers ?? ans); else at = num(t.deadline);
    const score = K.markFrom(await B.quizQs(a.unit, a.topic, a.qrefs), ans);
    await q('UPDATE attempts SET answers = $1, submitted_at = $2, score = $3 WHERE id = $4 AND submitted_at IS NULL', [JSON.stringify(ans), at, score, t.id]);
    return { ok: true, score, max: a.max_marks };
  }
  const st = statusOf(a);
  if (st === 'upcoming') bad('This lab has not opened for submission yet.', 403);
  if (st === 'closed') bad('The deadline for this lab has passed.', 403);
  const code = cleanStr(body.code, CODE_MAX), output = cleanStr(body.output, OUT_MAX);
  if (!code.trim()) bad('Paste your Java code before submitting.');
  const t = await attemptFor(a.id, user.id);
  if (t?.score != null) bad('Your faculty has already marked this lab. Ask them if you need to resubmit.', 409);
  await q(`INSERT INTO attempts (activity_id, user_id, started_at, deadline, submitted_at, code, output) VALUES ($1, $2, $3, $4, $3, $5, $6)
    ON CONFLICT (activity_id, user_id) DO UPDATE SET code = $5, output = $6, submitted_at = $3 WHERE attempts.score IS NULL`, [a.id, user.id, now(), num(a.closes_at), code, output]);
  return { ok: true };
});

/* ---------- faculty ---------- */
const actCounts = async () => Object.fromEntries((await q(`SELECT activity_id, count(*)::int AS started,
  count(submitted_at)::int AS submitted, count(score)::int AS marked FROM attempts GROUP BY activity_id`)).map(r => [r.activity_id, r]));

route('GET', '/api/f/activities', FAC, async () => {
  await finalizeDue();
  const c = await actCounts();
  return { now: now(), activities: (await q('SELECT * FROM activities ORDER BY opens_at DESC, id DESC')).map(a => ({ ...actOut(a), counts: c[a.id] || { started: 0, submitted: 0, marked: 0 } })) };
});

const checkTimes = (o, c) => {
  if (!Number.isFinite(o) || !Number.isFinite(c)) bad('Set both the opening and the closing time.');
  if (c <= o) bad('The closing time must be after the opening time.');
};
route('POST', '/api/f/activities', FAC, async ({ body, user }) => {
  const kind = body.kind, n = +body.unit, items = Array.isArray(body.items) ? body.items : [];
  if (!['quiz', 'lab'].includes(kind)) bad('Choose quiz or lab.');
  if (!K.unitOf(n)) bad('Choose a unit.');
  if (!items.length) bad('Tick at least one topic or lab.');
  const o = Number(body.opens_at), c = Number(body.closes_at); checkTimes(o, c);
  const dur = body.duration_min ? Math.max(1, Math.min(600, +body.duration_min | 0)) : null;
  const division = divs(body.division).join(', ');
  const made = [];
  /* source: which questions a quiz uses: 'all' (built-in plus faculty-added), 'builtin' or 'custom'. Fixed when scheduled. */
  const source = ['all', 'builtin', 'custom'].includes(body.source) ? body.source : 'all';
  for (const it of items.slice(0, 100)) {
    const topic = String(it.topic || ''), item = kind === 'lab' ? +it.item : null, tp = K.topicOf(n, topic);
    if (!tp) bad('One of the chosen topics does not exist.');
    let max, title, refs = null;
    if (kind === 'quiz') {
      refs = (await B.allQs(n, topic)).filter(x => source === 'all' || (source === 'custom') === x.ref.startsWith('c')).map(x => x.ref);
      if (!refs.length) bad(`${tp.title} has no ${source === 'custom' ? 'questions added by faculty' : 'questions'} yet.`);
      max = refs.length; title = `Quiz: ${tp.title}${source === 'custom' ? ' (faculty questions)' : ''}`;
    } else {
      const lp = await B.labItem(n, topic, item); if (!lp) bad('One of the chosen labs does not exist.');
      max = Math.max(1, Math.min(100, +body.max_marks || 10)); title = `Lab: ${lp.title}`;
    }
    const r = await one(`INSERT INTO activities (kind, unit, topic, item, title, division, opens_at, closes_at, duration_min, max_marks, show_review, created_by, created_at, qrefs)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14) RETURNING id`,
      [kind, n, topic, item, title, division, o, c, kind === 'quiz' ? dur : null, max, body.show_review !== false, user.id, now(), refs && JSON.stringify(refs)]);
    made.push(r.id);
  }
  return { ok: true, ids: made };
});

route('PATCH', '/api/f/activities/:id', FAC, async ({ p, body }) => {
  const a = await one('SELECT * FROM activities WHERE id = $1', [+p.id]); if (!a) bad('Not found.', 404);
  const o = body.opens_at != null ? Number(body.opens_at) : num(a.opens_at), c = body.closes_at != null ? Number(body.closes_at) : num(a.closes_at);
  checkTimes(o, c);
  const dur = 'duration_min' in body ? (body.duration_min ? Math.max(1, Math.min(600, +body.duration_min | 0)) : null) : a.duration_min;
  const division = 'division' in body ? divs(body.division).join(', ') : a.division;
  const review = 'show_review' in body ? !!body.show_review : a.show_review;
  const max = a.kind === 'lab' && body.max_marks ? Math.max(1, Math.min(100, +body.max_marks)) : a.max_marks;
  await q('UPDATE activities SET opens_at=$1, closes_at=$2, duration_min=$3, division=$4, show_review=$5, max_marks=$6 WHERE id=$7', [o, c, a.kind === 'quiz' ? dur : null, division, review, max, a.id]);
  /* Quiz attempts that are still running follow the new closing time and duration. */
  if (a.kind === 'quiz') await q('UPDATE attempts SET deadline = LEAST($1::bigint, CASE WHEN $2::bigint IS NULL THEN $1::bigint ELSE started_at + $2::bigint END) WHERE activity_id = $3 AND submitted_at IS NULL', [c, dur ? dur * 60e3 : null, a.id]);
  return { ok: true };
});
route('DELETE', '/api/f/activities/:id', FAC, async ({ p }) => { await q('DELETE FROM activities WHERE id = $1', [+p.id]); return { ok: true }; });

route('GET', '/api/f/activities/:id/results', FAC, async ({ p }) => {
  const a = await one('SELECT * FROM activities WHERE id = $1', [+p.id]); if (!a) bad('Not found.', 404);
  await finalizeDue('AND t.activity_id = $2', [a.id]);
  const studs = (await q(`SELECT id, login, name, roll, division FROM users WHERE role = 'student' AND active ORDER BY division, roll, login`)).filter(u => forStudent(a, u));
  const atts = Object.fromEntries((await q('SELECT * FROM attempts WHERE activity_id = $1', [a.id])).map(t => [t.user_id, t]));
  return { activity: actOut(a), rows: studs.map(u => ({ user: u, attempt: atts[u.id] ? { ...attemptOut(atts[u.id], a), code: undefined, output: undefined } : null })) };
});

route('GET', '/api/f/queue', FAC, async () => {
  const rows = await q(`SELECT t.id, t.submitted_at, a.id AS activity_id, a.title, a.unit, a.closes_at, u.login, u.name, u.roll, u.division
    FROM attempts t JOIN activities a ON a.id = t.activity_id JOIN users u ON u.id = t.user_id
    WHERE a.kind = 'lab' AND t.submitted_at IS NOT NULL AND t.score IS NULL ORDER BY t.submitted_at`);
  return { rows: rows.map(r => ({ ...r, submitted_at: num(r.submitted_at), closes_at: num(r.closes_at) })) };
});

route('GET', '/api/f/attempts/:id', FAC, async ({ p }) => {
  const t = await one('SELECT * FROM attempts WHERE id = $1', [+p.id]); if (!t) bad('Not found.', 404);
  const a = await one('SELECT * FROM activities WHERE id = $1', [t.activity_id]);
  const u = await one('SELECT id, login, name, roll, division FROM users WHERE id = $1', [t.user_id]);
  const out = { activity: actOut(a), user: u, attempt: { ...attemptOut(t, a), code: t.code, output: t.output } };
  if (a.kind === 'lab') { const lp = await B.labItem(a.unit, a.topic, a.item); out.key = lp ? K.labFrom(lp, u.roll || 1, true) : null; }
  else { out.paper = K.paperFrom(await B.quizQs(a.unit, a.topic, a.qrefs), `${u.id}:${a.id}`, { review: true, n: a.unit, id: a.topic }); out.answers = parseJSON(t.answers); }
  return out;
});
route('POST', '/api/f/attempts/:id/mark', FAC, async ({ p, body, user }) => {
  const t = await one('SELECT t.*, a.max_marks, a.kind FROM attempts t JOIN activities a ON a.id = t.activity_id WHERE t.id = $1', [+p.id]);
  if (!t) bad('Not found.', 404);
  if (t.kind !== 'lab') bad('Quizzes are marked automatically.');
  if (!t.submitted_at) bad('Nothing submitted yet.');
  const s = Number(body.score);
  if (!Number.isFinite(s) || s < 0 || s > t.max_marks) bad(`Marks must be between 0 and ${t.max_marks}.`);
  await q('UPDATE attempts SET score = $1, feedback = $2, marked_by = $3, marked_at = $4 WHERE id = $5', [Math.round(s * 2) / 2, cleanStr(body.feedback, FB_MAX), user.id, now(), t.id]);
  return { ok: true };
});
/* Lets a student try again: removes their attempt (and its marks). */
route('DELETE', '/api/f/attempts/:id', FAC, async ({ p }) => { await q('DELETE FROM attempts WHERE id = $1', [+p.id]); return { ok: true }; });

route('GET', '/api/f/gradebook', FAC, async () => {
  await finalizeDue();
  const acts = await q('SELECT * FROM activities ORDER BY unit, opens_at, id');
  const studs = await q(`SELECT id, login, name, roll, division FROM users WHERE role = 'student' AND active ORDER BY division, roll, login`);
  const atts = await q('SELECT id, activity_id, user_id, submitted_at, score FROM attempts');
  return { activities: acts.map(actOut), students: studs, attempts: atts.map(t => ({ ...t, submitted_at: num(t.submitted_at), score: t.score == null ? null : Number(t.score) })) };
});

/* people */
route('GET', '/api/f/users', FAC, async () => ({
  users: await q('SELECT id, role, login, name, roll, division, must_change, is_admin, active FROM users ORDER BY role DESC, division, roll, login')
}));

/* CSV with a header row: login, name, roll, division (password optional). New logins get a temporary password. */
const parseCSV = text => {
  const rows = []; let row = [], cell = '', inq = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inq) { if (ch === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else inq = false; } else cell += ch; }
    else if (ch === '"') inq = true;
    else if (ch === ',' || ch === '\t') { row.push(cell); cell = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cell); rows.push(row); row = []; cell = ''; }
    else cell += ch;
  }
  if (cell || row.length) { row.push(cell); rows.push(row); }
  return rows.map(r => r.map(c => c.trim())).filter(r => r.some(Boolean));
};
route('POST', '/api/f/students/import', FAC, async ({ body }) => {
  const rows = parseCSV(String(body.csv || '').slice(0, 500000));
  if (rows.length < 2) bad('Paste a header row and at least one student.');
  const head = rows[0].map(h => h.toLowerCase().replace(/[^a-z]/g, ''));
  const col = names => head.findIndex(h => names.includes(h));
  const ci = { login: col(['login', 'enrollment', 'enrolment', 'enrollmentno', 'enrolmentno', 'id', 'loginid', 'username']), name: col(['name', 'studentname', 'fullname']),
    roll: col(['roll', 'rollno', 'rollnumber']), division: col(['division', 'div', 'class', 'batch']), password: col(['password']) };
  if (ci.login < 0 || ci.roll < 0) bad('The header row needs at least "login" (or "enrollment") and "roll" columns.');
  const created = [], updated = [], errors = [];
  for (const [k, r] of rows.slice(1).entries()) {
    const login = (r[ci.login] || '').toLowerCase(), roll = parseInt(r[ci.roll], 10);
    if (!/^[a-z0-9._@-]{2,64}$/.test(login) || !(roll > 0 && roll < 100000)) { errors.push(`Row ${k + 2}: needs a login (letters, digits, . _ - @) and a roll number.`); continue; }
    const name = (r[ci.name] || '').slice(0, 120), division = divs(r[ci.division] || '').join(',').slice(0, 20);
    const ex = await one('SELECT id, role FROM users WHERE lower(login) = $1', [login]);
    if (ex) {
      if (ex.role !== 'student') { errors.push(`Row ${k + 2}: ${login} is a faculty login.`); continue; }
      await q('UPDATE users SET name = $1, roll = $2, division = $3, active = TRUE WHERE id = $4', [name, roll, division, ex.id]);
      updated.push(login); continue;
    }
    const pw = r[ci.password] || A.tempPassword();
    await q(`INSERT INTO users (role, login, name, roll, division, pass_hash, must_change, created_at) VALUES ('student',$1,$2,$3,$4,$5,TRUE,$6)`, [login, name, roll, division, await A.hashPassword(pw), now()]);
    created.push({ login, name, roll, division, password: pw });
  }
  return { created, updated, errors };
});
route('POST', '/api/f/users/:id/reset', FAC, async ({ p, user }) => {
  const u = await one('SELECT id, role FROM users WHERE id = $1', [+p.id]); if (!u) bad('Not found.', 404);
  if (u.role === 'faculty' && !user.is_admin && u.id !== user.id) bad('Only the admin can reset a faculty password.', 403);
  const pw = A.tempPassword();
  await q('UPDATE users SET pass_hash = $1, must_change = TRUE WHERE id = $2', [await A.hashPassword(pw), u.id]);
  await A.dropUserSessions(u.id); await A.clearFails(`login:${(await one('SELECT login FROM users WHERE id=$1', [u.id])).login.toLowerCase()}`);
  return { password: pw };
});
route('PATCH', '/api/f/users/:id', FAC, async ({ p, body, user }) => {
  const u = await one('SELECT * FROM users WHERE id = $1', [+p.id]); if (!u) bad('Not found.', 404);
  if (u.role === 'faculty' && !user.is_admin) bad('Only the admin can change faculty accounts.', 403);
  if (u.id === user.id && body.active === false) bad('You cannot switch off your own account.');
  const name = 'name' in body ? String(body.name).slice(0, 120) : u.name;
  const roll = 'roll' in body && u.role === 'student' ? (parseInt(body.roll, 10) || u.roll) : u.roll;
  const division = 'division' in body ? divs(body.division).join(',').slice(0, 20) : u.division;
  const active = 'active' in body ? !!body.active : u.active;
  await q('UPDATE users SET name=$1, roll=$2, division=$3, active=$4 WHERE id=$5', [name, roll, division, active, u.id]);
  if (!active) await A.dropUserSessions(u.id);
  return { ok: true };
});
route('POST', '/api/f/faculty', FAC, async ({ body, user }) => {
  if (!user.is_admin) bad('Only the admin can add faculty.', 403);
  const login = String(body.login || '').trim().toLowerCase(), name = String(body.name || '').trim().slice(0, 120);
  if (!/^[a-z0-9._@-]{2,64}$/.test(login) || !name) bad('Give a login (letters, digits, . _ - @) and a name.');
  if (await one('SELECT 1 FROM users WHERE lower(login) = $1', [login])) bad('That login is already used.');
  const pw = A.tempPassword(10);
  await q(`INSERT INTO users (role, login, name, division, pass_hash, must_change, is_admin, created_at) VALUES ('faculty',$1,$2,'',$3,TRUE,$4,$5)`, [login, name, await A.hashPassword(pw), !!body.is_admin, now()]);
  return { login, password: pw };
});

/* ---------- question bank: faculty-added MCQs and lab exercises ---------- */
const topicOrBad = (n, topic) => K.topicOf(+n, topic) || bad('Choose a unit and topic.');
route('GET', '/api/f/bank/:n/:topic', FAC, async ({ p }) => {
  const n = +p.n, t = topicOrBad(n, p.topic);
  const parse = s => { try { return JSON.parse(s); } catch { return null; } };
  return {
    builtin: { mcq: K.builtinQs(n, t.id), labs: t.practice.map((x, i) => ({ item: i, title: x.title, level: x.level, lab: x.lab })) },
    mcq: (await B.mcqRows(n, t.id)).map(r => ({ id: r.id, q: r.q, code: r.code, options: parse(r.options) || [], answer: r.answer, why: r.why })),
    labs: (await B.labRows(n, t.id)).map(r => ({ id: r.id, ...(parse(r.data) || {}) }))
  };
});
const wrap = fn => { try { return fn(); } catch (e) { bad(e.message); } };
route('POST', '/api/f/mcq', FAC, async ({ body, user }) => {
  const n = +body.unit, t = topicOrBad(n, body.topic), m = wrap(() => B.cleanMcq(body));
  const r = await one(`INSERT INTO custom_mcq (unit, topic, q, code, options, answer, why, created_by, created_at) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
    [n, t.id, m.q, m.code, m.options, m.answer, m.why, user.id, now()]);
  return { id: r.id };
});
route('PUT', '/api/f/mcq/:id', FAC, async ({ p, body }) => {
  const m = wrap(() => B.cleanMcq(body));
  const r = await one('UPDATE custom_mcq SET q=$1, code=$2, options=$3, answer=$4, why=$5 WHERE id=$6 RETURNING id', [m.q, m.code, m.options, m.answer, m.why, +p.id]);
  return r ? { ok: true } : bad('Not found.', 404);
});
route('DELETE', '/api/f/mcq/:id', FAC, async ({ p }) => {
  if (await one(`SELECT 1 FROM activities WHERE qrefs LIKE $1 LIMIT 1`, [`%"c${+p.id}"%`])) bad('This question is part of a scheduled quiz. Edit it instead, or delete that quiz first (under Schedule).', 409);
  await q('DELETE FROM custom_mcq WHERE id = $1', [+p.id]); return { ok: true };
});
/* Paste from Excel: question, option A, option B, [C], [D], [E], [F], answer letter, [explanation]. Header row optional. */
route('POST', '/api/f/mcq/import', FAC, async ({ body, user }) => {
  const n = +body.unit, t = topicOrBad(n, body.topic);
  const rows = parseCSV(String(body.csv || '').slice(0, 300000));
  const made = [], errors = [];
  for (const [k, r] of rows.entries()) {
    if (k === 0 && /^question$/i.test(r[0])) continue;
    const ai = r.findIndex((c, i) => i >= 3 && /^[A-Fa-f]$/.test(c));
    if (ai < 0) { errors.push(`Row ${k + 1}: no answer letter (A to F) after the options.`); continue; }
    try {
      const m = B.cleanMcq({ q: r[0], options: r.slice(1, ai), answer: r[ai].toUpperCase().charCodeAt(0) - 65, why: r.slice(ai + 1).join(', ') });
      const x = await one(`INSERT INTO custom_mcq (unit, topic, q, code, options, answer, why, created_by, created_at) VALUES ($1,$2,$3,'',$4,$5,$6,$7,$8) RETURNING id`,
        [n, t.id, m.q, m.options, m.answer, m.why, user.id, now()]);
      made.push(x.id);
    } catch (e) { errors.push(`Row ${k + 1}: ${e.message}`); }
  }
  return { added: made.length, errors };
});
route('POST', '/api/f/lab', FAC, async ({ body, user }) => {
  const n = +body.unit, t = topicOrBad(n, body.topic), d = wrap(() => B.cleanLab(body));
  const r = await one('INSERT INTO custom_lab (unit, topic, data, created_by, created_at) VALUES ($1,$2,$3,$4,$5) RETURNING id', [n, t.id, JSON.stringify(d), user.id, now()]);
  return { id: r.id };
});
route('PUT', '/api/f/lab/:id', FAC, async ({ p, body }) => {
  const d = wrap(() => B.cleanLab(body));
  const r = await one('UPDATE custom_lab SET data = $1 WHERE id = $2 RETURNING id, unit, topic', [JSON.stringify(d), +p.id]);
  if (!r) bad('Not found.', 404);
  await q(`UPDATE activities SET title = $1 WHERE kind = 'lab' AND unit = $2 AND topic = $3 AND item = $4`, [`Lab: ${d.title}`, r.unit, r.topic, -r.id]);
  return { ok: true };
});
route('DELETE', '/api/f/lab/:id', FAC, async ({ p }) => {
  if (await one(`SELECT 1 FROM activities a JOIN custom_lab l ON l.id = $1 WHERE a.kind = 'lab' AND a.unit = l.unit AND a.topic = l.topic AND a.item = -l.id LIMIT 1`, [+p.id]))
    bad('This exercise is used in a scheduled lab. Delete that activity first (under Schedule), or keep the exercise.', 409);
  await q('DELETE FROM custom_lab WHERE id = $1', [+p.id]); return { ok: true };
});

/* ---------- first admin ---------- */
let seeded = null;
async function ensureAdmin() {
  if (await one(`SELECT 1 FROM users WHERE role = 'faculty' LIMIT 1`)) return;
  const login = (process.env.ADMIN_LOGIN || 'admin').toLowerCase(), pw = process.env.ADMIN_PASSWORD;
  if (!pw) { console.warn('No faculty account yet. Set ADMIN_PASSWORD (and optionally ADMIN_LOGIN) to create the first one.'); return; }
  await q(`INSERT INTO users (role, login, name, pass_hash, must_change, is_admin, created_at) VALUES ('faculty',$1,'Admin',$2,TRUE,TRUE,$3) ON CONFLICT (login) DO NOTHING`, [login, await A.hashPassword(pw), now()]);
}

/* ---------- the handler ---------- */
const readBody = req => new Promise((ok, no) => {
  if (req.body !== undefined) return ok(typeof req.body === 'string' ? (req.body ? JSON.parse(req.body) : {}) : (req.body || {}));
  let s = '', size = 0;
  req.on('data', c => { size += c.length; if (size > 600000) { no(new HttpError(413, 'Too much data.')); req.destroy(); } else s += c; });
  req.on('end', () => { try { ok(s ? JSON.parse(s) : {}); } catch { no(new HttpError(400, 'Bad JSON.')); } });
  req.on('error', no);
});
const cookie = (req, name) => (String(req.headers.cookie || '').split(/;\s*/).find(c => c.startsWith(name + '=')) || '').slice(name.length + 1) || null;

async function handler(req, res) {
  const send = (status, obj) => {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Cache-Control', 'no-store');
    res.end(JSON.stringify(obj));
  };
  try {
    const url = new URL(req.url, 'http://x');
    const r = routes.find(x => x.method === req.method && x.re.test(url.pathname));
    if (!r) return send(404, { error: 'Not found.' });
    if (req.method !== 'GET' && req.headers['x-requested-with'] !== 'fetch') return send(403, { error: 'Blocked request.' });
    seeded ||= ensureAdmin().catch(e => { seeded = null; throw e; });
    await seeded;
    const m = url.pathname.match(r.re), p = Object.fromEntries(r.keys.map((k, i) => [k, decodeURIComponent(m[i + 1])]));
    const token = cookie(req, 'sid');
    const user = await A.userFromToken(token);
    if (r.auth && !user) return send(401, { error: 'Please sign in.' });
    if (r.role && user.role !== r.role) return send(403, { error: r.role === 'faculty' ? 'Faculty only.' : 'Students only.' });
    if (user?.must_change && r.auth && !['/api/password', '/api/logout'].includes(url.pathname)) return send(403, { error: 'Change your password first.', must_change: true });
    const secure = !!process.env.VERCEL || req.headers['x-forwarded-proto'] === 'https';
    const setCookie = v => res.setHeader('Set-Cookie', `sid=${v}; Path=/; HttpOnly; SameSite=Lax${secure ? '; Secure' : ''}; Max-Age=${v ? A.SESSION_DAYS * 86400 : 0}`);
    const body = ['POST', 'PUT', 'PATCH'].includes(req.method) ? await readBody(req) : {};
    const out = await r.fn({ req, res, p, body, user, token, setCookie, query: url.searchParams });
    send(200, out);
  } catch (e) {
    if (e instanceof HttpError) return send(e.status, { error: e.message });
    console.error(e);
    send(500, { error: 'Something went wrong on the server. Try again in a moment.' });
  }
}

module.exports = { handler, routes, _test: { parseCSV, statusOf, forStudent } };
