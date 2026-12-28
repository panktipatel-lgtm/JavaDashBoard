/* Faculty-added MCQs and lab exercises, merged with the built-in course content.
   Lab items: a built-in lab is its index in the data file (0, 1, 2 ...); a faculty-added lab is -id. */
'use strict';
const { q, one } = require('./db');
const K = require('./course');

const MAX = { q: 2000, code: 4000, opt: 400, why: 1500, field: 6000, line: 600 };
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
/* Faculty text is shown as text, not HTML: escape it, then allow `code` in backticks and line breaks. */
const fmt = s => esc(s).replace(/`([^`\n]+)`/g, '<code>$1</code>').replace(/\n/g, '<br>');
const lines = s => (Array.isArray(s) ? s : String(s || '').split('\n')).map(x => String(x).trim()).filter(Boolean).slice(0, 30).map(x => x.slice(0, MAX.line));
const parse = s => { try { return JSON.parse(s); } catch { return null; } };

/* ---------- MCQs ---------- */
const mcqRows = (n, topic) => q('SELECT * FROM custom_mcq WHERE unit = $1 AND topic = $2 ORDER BY id', [n, topic]);
const mcqOut = r => ({ ref: 'c' + r.id, q: fmt(r.q), code: r.code || null, o: (parse(r.options) || []).map(fmt), a: r.answer, why: fmt(r.why) || 'No explanation given.' });
async function allQs(n, topic) { return [...K.builtinQs(n, topic), ...(await mcqRows(n, topic)).map(mcqOut)]; }
/* The questions of one quiz activity: its saved list of refs, or all built-in ones for activities made before custom MCQs. */
async function quizQs(n, topic, qrefs) {
  const refs = parse(qrefs);
  const all = Array.isArray(refs) && refs.some(r => r.startsWith('c')) ? await allQs(n, topic) : K.builtinQs(n, topic);
  if (!Array.isArray(refs)) return all;
  const by = Object.fromEntries(all.map(x => [x.ref, x]));
  return refs.map(r => by[r]).filter(Boolean);
}
function cleanMcq(b) {
  const opts = (Array.isArray(b.options) ? b.options : []).map(o => String(o ?? '').trim().slice(0, MAX.opt)).filter(Boolean);
  const question = String(b.q || '').trim().slice(0, MAX.q);
  if (!question) throw new Error('Write the question.');
  if (opts.length < 2 || opts.length > 6) throw new Error('Give 2 to 6 options.');
  if (new Set(opts).size !== opts.length) throw new Error('Two options are the same.');
  const a = Number(b.answer);
  if (!Number.isInteger(a) || a < 0 || a >= opts.length) throw new Error('Choose which option is correct.');
  return { q: question, code: String(b.code || '').replace(/\r\n/g, '\n').slice(0, MAX.code).replace(/\s+$/, ''), options: JSON.stringify(opts), answer: a, why: String(b.why || '').trim().slice(0, MAX.why) };
}

/* ---------- labs ---------- */
const LEVELS = ['Easy', 'Medium', 'Hard'];
function cleanLab(b) {
  const t = s => String(s ?? '').replace(/\r\n/g, '\n').slice(0, MAX.field);
  const d = {
    title: t(b.title).trim().slice(0, 120), level: LEVELS.includes(b.level) ? b.level : 'Medium', lab: t(b.lab).trim().slice(0, 40) || 'Faculty exercise',
    scenario: t(b.scenario).trim(), task: lines(b.task), starter: t(b.starter).replace(/\s+$/, ''), input: t(b.input).replace(/\s+$/, ''),
    output: t(b.output).replace(/\s+$/, ''), hints: lines(b.hints), eclipse: lines(b.eclipse), solution: t(b.solution).replace(/\s+$/, '')
  };
  if (!d.title) throw new Error('Give the exercise a title.');
  if (!d.scenario) throw new Error('Describe the scenario.');
  if (!d.task.length) throw new Error('Write at least one task step.');
  if (!d.output) throw new Error('Give the expected output.');
  return d;
}
/* Shape a stored lab like a built-in one (task, hints and eclipse steps become safe HTML). */
const labShape = (r) => {
  const d = parse(r.data) || {};
  return { ...d, task: (d.task || []).map(fmt), hints: (d.hints || []).map(fmt), eclipse: d.eclipse?.length ? d.eclipse.map(fmt) : null,
    starter: d.starter || null, input: d.input || null, custom: true };
};
const labRows = (n, topic) => q('SELECT * FROM custom_lab WHERE unit = $1 AND topic = $2 ORDER BY id', [n, topic]);
/* All labs of a topic: [{ item, p }] */
async function labsOf(n, topic) {
  const t = K.topicOf(n, topic); if (!t) return [];
  return [...t.practice.map((p, i) => ({ item: i, p })), ...(await labRows(n, topic)).map(r => ({ item: -r.id, p: labShape(r) }))];
}
async function labItem(n, topic, item) {
  item = Number(item);
  if (!Number.isInteger(item)) return null;
  if (item >= 0) { const p = K.topicOf(n, topic)?.practice[item]; return p || null; }
  const r = await one('SELECT * FROM custom_lab WHERE id = $1 AND unit = $2 AND topic = $3', [-item, n, topic]);
  return r ? labShape(r) : null;
}

/* Outline with faculty items counted in. */
async function outline() {
  const o = K.outline();
  const mc = await q('SELECT unit, topic, count(*)::int AS c FROM custom_mcq GROUP BY unit, topic');
  const labs = await q('SELECT id, unit, topic, data FROM custom_lab ORDER BY id');
  for (const u of o.units) for (const t of u.topics) {
    t.labs = t.labs.map((l, i) => ({ ...l, item: i }));
    t.mcq += mc.find(x => x.unit === u.n && x.topic === t.id)?.c || 0;
    for (const r of labs.filter(x => x.unit === u.n && x.topic === t.id)) { const d = parse(r.data) || {}; t.labs.push({ title: d.title, level: d.level, lab: d.lab, item: -r.id, custom: true }); }
  }
  return o;
}

module.exports = { allQs, quizQs, cleanMcq, mcqRows, cleanLab, labRows, labsOf, labItem, outline, fmt };
