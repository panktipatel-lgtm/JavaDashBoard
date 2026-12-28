/* Loads the course content from the dashboard's own data files (../data/*.js, ../js/art.js) so there is one
   source of truth, and turns it into what a student may see: no quiz answers and no lab solutions unless the
   server decides they are released. Lab text that depends on the roll number is filled in per student. */
'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

/* Vercel: `npm run build` copies the data files into webapp/content. Locally they are read from the repo root. */
const ROOT = process.env.CONTENT_DIR || [path.join(__dirname, '..', 'content'), path.join(process.cwd(), 'content'), path.join(__dirname, '..', '..')]
  .find(d => fs.existsSync(path.join(d, 'data', 'course.js'))) || path.join(__dirname, '..', '..');
const FILES = ['js/art.js', 'data/course.js', ...[1, 2, 3, 4, 5].map(n => `data/unit${n}.js`)];

function load() {
  const ctx = {}; ctx.window = ctx;
  vm.createContext(ctx);
  for (const f of FILES) {
    const file = path.join(ROOT, f);
    if (fs.existsSync(file)) vm.runInContext(fs.readFileSync(file, 'utf8'), ctx, { filename: f });
  }
  const C = ctx.COURSE;
  if (!C) throw new Error(`Course data not found under ${ROOT}`);
  return C;
}

const C = load();
const val = (x, r) => (typeof x === 'function' ? x(r) : x);

const unitOf = n => C.units[n - 1];
const topicOf = (n, id) => unitOf(n)?.topics.find(t => t.id === id);

/* Small deterministic RNG so a student's question and option order stays the same on every reload. */
const hash = s => [...String(s)].reduce((h, c) => (Math.imul(h, 31) + c.charCodeAt(0)) >>> 0, 2166136261);
const rng = seed => () => ((seed = (Math.imul(seed, 1103515245) + 12345) >>> 0) / 4294967296);
const shuffle = (arr, rnd) => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

/* Course outline for menus: no questions or labs inside. */
function outline() {
  return {
    title: C.title, sub: C.sub,
    units: C.units.map(u => ({
      n: u.n, title: u.title, co: u.co, theory: u.theory, lab: u.lab, weight: u.weight, goal: u.goal, india: u.india,
      topics: u.topics.map(t => ({ id: t.id, title: t.title, short: t.short, sessions: t.sessions, glyph: t.glyph || null,
        mcq: t.mcq.length, labs: t.practice.map(p => ({ title: p.title, level: p.level, lab: p.lab })) }))
    }))
  };
}

/* Notes, explainer and links for one topic: safe for anyone signed in. */
function lesson(n, id) {
  const t = topicOf(n, id); if (!t) return null;
  return { n, id: t.id, title: t.title, short: t.short, sessions: t.sessions, analogy: t.analogy, notes: t.notes, clip: t.clip, links: t.links || [] };
}

/* Lab text for one roll number. Works for built-in labs (fields may be functions of r) and faculty-added labs
   (plain text where {roll} or a small formula such as {r % 9 + 1} or {120 + r * 7} is filled in). */
const fill = (s, r) => String(s ?? '').replace(/\{([^{}\n]{1,80})\}/g, (m, e) => {
  const x = e.replace(/\broll\b/g, 'r');
  if (!/^[\dr+\-*/%(). ]+$/.test(x) || !/\br\b/.test(x)) return m;
  try { const v = Function('r', `"use strict";return (${x})`)(r); return Number.isFinite(v) ? String(Math.round(v * 100) / 100) : m; } catch { return m; }
});
const txt = (x, r) => (typeof x === 'function' ? x(r) : fill(x, r));
function labFrom(p, roll, solution) {
  const r = Math.max(1, roll | 0 || 1);
  return {
    title: p.title, level: p.level, lab: p.lab, scenario: txt(p.scenario, r), task: p.task, starter: p.starter || null,
    files: p.files || null, input: p.input ? txt(p.input, r) : null, output: txt(p.output, r), eclipse: p.eclipse || null,
    hints: p.hints || [], solution: solution ? p.solution : null, custom: !!p.custom
  };
}
function lab(n, id, i, roll, { solution = false } = {}) {
  const p = topicOf(n, id)?.practice[i];
  return p ? labFrom(p, roll, solution) : null;
}

/* Built-in questions get refs "0".."9" (their index in the data file), so answers saved before faculty
   questions existed still mark correctly. Faculty-added questions get refs like "c12". */
const builtinQs = (n, id) => (topicOf(n, id)?.mcq || []).map((q, i) => ({ ref: String(i), ...q }));

/* Quiz paper for one student: questions and options in a per-student order, without answers unless review. */
function paperFrom(qs, seed, { review = false, n, id, title } = {}) {
  const rnd = rng(hash(`${seed}:${n}.${id}`));
  const questions = shuffle(qs, rnd).map(q => {
    const allNum = q.o.every(o => /^-?[\d.]+$/.test(o));
    const order = allNum ? q.o.map((_, k) => k) : shuffle(q.o.map((_, k) => k), rnd);
    return { id: q.ref, q: q.q, code: q.code || null, o: order.map(k => ({ id: k, t: q.o[k] })), ...(review ? { a: q.a, why: q.why } : {}) };
  });
  return { n, id, title, count: qs.length, questions };
}
const markFrom = (qs, answers) => qs.reduce((s, q) => s + (answers && answers[q.ref] != null && Number(answers[q.ref]) === q.a ? 1 : 0), 0);

module.exports = { outline, lesson, lab, labFrom, builtinQs, paperFrom, markFrom, topicOf, unitOf, fill };
