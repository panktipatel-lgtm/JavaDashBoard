/* Java class portal: one page app for students and faculty. All marks and timing are decided by the server. */
{
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const ROMAN = ['I', 'II', 'III', 'IV', 'V'];
const GLYPH = { platform: '{ }', types: 'int', control: '?:', arrays: '[ ]', methods: 'f()' };
let ME = null, OUTLINE = null, skew = 0;                 // skew = server clock - this computer's clock
const serverNow = () => Date.now() + skew;

/* ---------- api ---------- */
async function api(path, opts = {}) {
  const r = await fetch(path, { method: opts.method || 'GET', credentials: 'same-origin',
    headers: { 'X-Requested-With': 'fetch', ...(opts.body ? { 'Content-Type': 'application/json' } : {}) },
    body: opts.body ? JSON.stringify(opts.body) : undefined });
  let d = {}; try { d = await r.json(); } catch {}
  if (d.now) skew = d.now - Date.now();
  if (!r.ok) {
    if (r.status === 401 && ME) { ME = null; render(); }
    if (d.must_change && ME) { ME.must_change = true; render(); }
    const e = new Error(d.error || `Request failed (${r.status})`); e.status = r.status; throw e;
  }
  return d;
}
const toast = (msg, ms = 2600) => { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(t._h); t._h = setTimeout(() => t.classList.remove('on'), ms); };

/* ---------- formatting ---------- */
const when = t => t ? new Date(t).toLocaleString([], { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' }) : '';
const dur = ms => {
  ms = Math.max(0, ms); const s = Math.floor(ms / 1000), d = Math.floor(s / 86400), h = Math.floor(s % 86400 / 3600), m = Math.floor(s % 3600 / 60);
  return d ? `${d}d ${h}h` : h ? `${h}h ${m}m` : m >= 5 ? `${m} min` : `${m}:${String(s % 60).padStart(2, '0')}`;
};
const clock = ms => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };
const toLocalInput = t => { const d = new Date(t - new Date(t).getTimezoneOffset() * 60e3); return d.toISOString().slice(0, 16); };
const fromLocalInput = s => s ? new Date(s).getTime() : NaN;
const statusTag = a => `<span class="tag ${a.status}">${a.status === 'open' ? 'Open now' : a.status === 'upcoming' ? 'Upcoming' : 'Closed'}</span>`;
const kindTag = a => `<span class="tag ${a.kind}">${a.kind === 'quiz' ? 'Quiz' : 'Lab'}</span>`;
const topicName = (n, id) => OUTLINE?.units[n - 1]?.topics.find(t => t.id === id)?.title || id;
const scoreTxt = s => (Math.round(s * 10) / 10).toString();

/* ---------- Java highlighting (same rules as the dashboard) ---------- */
const KW = 'abstract|boolean|break|byte|case|catch|char|class|continue|default|do|double|else|enum|extends|final|finally|float|for|if|implements|import|instanceof|int|interface|long|new|package|private|protected|public|return|short|static|super|switch|this|throw|throws|try|void|while|var|record|true|false|null|String|System|Scanner|Math|Integer|Arrays|StringBuilder|Character|Long|Double';
const PYKW = 'def|return|if|elif|else|for|in|while|import|print|True|False|None|and|or|not|range|len|input|int|str';
const hl = (src, py) => {
  const re = new RegExp(`(${py ? '#.*$' : '\\/\\/.*$|\\/\\*[\\s\\S]*?\\*\\/'})|("(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*')|\\b(${py ? PYKW : KW})\\b|\\b(\\d[\\d_]*(?:\\.\\d+)?[LfFdD]?)\\b`, 'gm');
  let out = '', last = 0;
  src.replace(re, (m, c, s, k, n, i) => { out += esc(src.slice(last, i)) + `<span class="${c ? 'hc' : s ? 'hs' : k ? 'hk' : 'hn'}">${esc(m)}</span>`; last = i + m.length; return m; });
  return out + esc(src.slice(last));
};
const codeBlock = (src, label = 'Java', py = false) => `<div class="cb ${py ? 'py' : ''}"><div class="lbl"><span>${esc(label)}</span><button type="button" data-copy>Copy</button></div><pre><code>${hl(String(src), py)}</code></pre></div>`;
const plainBlock = (src, label, copy) => `<div class="cb"><div class="lbl"><span>${esc(label)}</span>${copy ? '<button type="button" data-copy>Copy</button>' : ''}</div><pre><code>${esc(src)}</code></pre></div>`;

/* ---------- header ---------- */
function drawHeader() {
  const nav = $('#nav'), who = $('#who'), h = location.hash.slice(1) || 'home';
  if (!ME || ME.must_change) { nav.innerHTML = ''; who.innerHTML = ME ? '<button type="button" data-act="logout">Sign out</button>' : ''; return; }
  const links = ME.role === 'faculty'
    ? [['f-schedule', 'Schedule'], ['f-bank', 'Question bank'], ['f-mark', 'Marking'], ['f-grades', 'Gradebook'], ['f-people', 'Students'], ['u1', 'Content']]
    : [['home', 'My tasks'], ['u1', 'Units'], ['scores', 'My scores']];
  const on = k => (k === 'u1' ? /^u\d/.test(h) : k === 'home' ? h === 'home' || /^a\d/.test(h) : h.startsWith(k));
  nav.innerHTML = links.map(([k, l]) => `<a href="#${k}" class="${on(k) ? 'on' : ''}">${l}</a>`).join('');
  who.innerHTML = `<span>${esc(ME.name || ME.login)}${ME.role === 'student' && ME.roll ? ` · Roll ${esc(ME.roll)}` : ME.role === 'faculty' ? ' · Faculty' : ''}</span>
    <button type="button" data-act="pw">Password</button><button type="button" data-act="logout">Sign out</button>`;
}
$('#who').addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  if (b.dataset.act === 'logout') { await api('/api/logout', { method: 'POST' }).catch(() => {}); ME = null; location.hash = ''; render(); }
  if (b.dataset.act === 'pw') location.hash = 'password';
});

/* ---------- sign in and password ---------- */
const loginView = () => `<section class="band"><div class="card auth">
  <p class="kick">Semester IV · Java Programming</p><h1>Sign in</h1>
  <p class="muted">Students: use the login ID and password your faculty gave you. You'll choose your own password the first time.</p>
  <form id="loginf"><div class="field"><label for="lg">Login ID</label><input id="lg" class="w" autocomplete="username" required></div>
  <div class="field"><label for="pw">Password</label><input id="pw" class="w" type="password" autocomplete="current-password" required></div>
  <p class="err" id="lerr"></p><button class="pri" type="submit">Sign in</button></form></div></section>`;
const passwordView = forced => `<section class="band"><div class="card auth">
  <h1>${forced ? 'Choose your password' : 'Change password'}</h1>
  ${forced ? '<p class="muted">You signed in with a temporary password. Choose your own to continue. Use at least 8 characters and keep it to yourself.</p>' : ''}
  <form id="pwf"><div class="field"><label for="op">${forced ? 'Temporary password' : 'Current password'}</label><input id="op" class="w" type="password" autocomplete="current-password" required></div>
  <div class="field"><label for="np">New password</label><input id="np" class="w" type="password" autocomplete="new-password" minlength="8" required></div>
  <div class="field"><label for="np2">New password again</label><input id="np2" class="w" type="password" autocomplete="new-password" minlength="8" required></div>
  <p class="err" id="perr"></p><button class="pri" type="submit">Save password</button></form></div></section>`;

app.addEventListener('submit', async e => {
  e.preventDefault();
  const f = e.target;
  if (f.id === 'loginf') {
    $('#lerr').textContent = '';
    try { await api('/api/login', { method: 'POST', body: { login: $('#lg').value, password: $('#pw').value } }); await boot(); }
    catch (x) { $('#lerr').textContent = x.message; }
  } else if (f.id === 'pwf') {
    $('#perr').textContent = '';
    if ($('#np').value !== $('#np2').value) { $('#perr').textContent = 'The two new passwords do not match.'; return; }
    try { await api('/api/password', { method: 'POST', body: { old: $('#op').value, new: $('#np').value } }); toast('Password saved.'); location.hash = ME.role === 'faculty' ? 'f-schedule' : 'home'; await boot(); }
    catch (x) { $('#perr').textContent = x.message; }
  } else if (FORMS[f.id]) FORMS[f.id](f);
});

/* ---------- student: home ---------- */
async function homeView() {
  const d = await api('/api/tasks'), A = d.activities, now = serverNow();
  const open = A.filter(a => a.status === 'open'), up = A.filter(a => a.status === 'upcoming'), done = A.filter(a => a.status === 'closed').reverse();
  const todo = open.filter(a => !a.attempt?.submitted_at);
  const card = a => {
    const t = a.attempt, sub = t?.submitted_at;
    let right = '', meta = '';
    if (a.status === 'open') {
      meta = `Closes ${when(a.closes_at)} · <b data-count="${a.closes_at}">${dur(a.closes_at - now)}</b> left${a.kind === 'quiz' && a.duration_min ? ` · ${a.duration_min} min once started` : ''}`;
      right = sub ? (t.marked ? `<span class="tag open">${scoreTxt(t.score)}/${a.max_marks}</span>` : '<span class="tag">Submitted</span>')
        : `<a class="btn pri" href="#a${a.id}">${a.kind === 'quiz' ? (t ? 'Continue quiz' : 'Start quiz') : 'Open lab'}</a>`;
      if (sub && a.kind === 'lab') right += ` <a class="btn sm" href="#a${a.id}">View</a>`;
    } else if (a.status === 'upcoming') {
      meta = `Opens ${when(a.opens_at)} (in ${dur(a.opens_at - now)}) · closes ${when(a.closes_at)}`;
      right = a.kind === 'lab' ? `<a class="btn sm" href="#u${a.unit}-${a.topic}-labs">Read task</a>` : '';
    } else {
      meta = `Closed ${when(a.closes_at)}`;
      right = t?.marked ? `<span class="tag open">${scoreTxt(t.score)}/${a.max_marks}</span>` : sub ? '<span class="tag">Waiting for marks</span>' : '<span class="tag warn">Missed</span>';
      right += ` <a class="btn sm" href="#a${a.id}">Details</a>`;
    }
    return `<article class="card task"><div><div class="row">${kindTag(a)}${statusTag(a)}<span class="muted small">Unit ${a.unit} · ${esc(topicName(a.unit, a.topic))}</span></div>
      <h3 style="margin-top:6px">${esc(a.title)}</h3><div class="meta">${meta}</div></div><div class="row">${right}</div></article>`;
  };
  return `<section class="band"><div class="wrap">
    <p class="kick">Hello ${esc(ME.name || ME.login)}</p><h1>My tasks</h1>
    <div class="kpis"><div class="kpi"><div class="v">${scoreTxt(d.total.earned)}<small class="muted" style="font-size:16px"> / ${d.total.max}</small></div><div class="k">marks so far</div></div>
      <div class="kpi"><div class="v">${todo.length}</div><div class="k">open and not yet submitted</div></div>
      <div class="kpi"><div class="v">${up.length}</div><div class="k">coming up</div></div>
      <div class="kpi"><div class="v">${d.total.waiting}</div><div class="k">labs waiting for marks</div></div></div>
    <h2 class="sec">Open now</h2><div class="stack">${open.map(card).join('') || '<p class="muted">Nothing is open right now.</p>'}</div>
    <h2 class="sec">Coming up</h2><div class="stack">${up.map(card).join('') || '<p class="muted">Nothing scheduled yet. Meanwhile, read the notes and watch the explainers in <a href="#u1">Units</a>.</p>'}</div>
    <h2 class="sec">Finished</h2><div class="stack">${done.slice(0, 12).map(card).join('') || '<p class="muted">Nothing yet.</p>'}</div>
    ${done.length > 12 ? '<p><a href="#scores">See all scores →</a></p>' : ''}
  </div></section>`;
}

async function scoresView() {
  const d = await api('/api/tasks'), A = d.activities.filter(a => a.status !== 'upcoming');
  const byUnit = [1, 2, 3, 4, 5].map(n => { const xs = A.filter(a => a.unit === n && a.attempt?.marked); return { n, e: xs.reduce((s, a) => s + a.attempt.score, 0), m: xs.reduce((s, a) => s + a.max_marks, 0) }; });
  return `<section class="band"><div class="wrap"><h1>My scores</h1>
    <div class="kpis"><div class="kpi"><div class="v">${scoreTxt(d.total.earned)} / ${d.total.max}</div><div class="k">all marked work${d.total.max ? ` · ${Math.round(d.total.earned / d.total.max * 100)}%` : ''}</div></div>
    ${byUnit.filter(u => u.m).map(u => `<div class="kpi"><div class="v">${scoreTxt(u.e)} / ${u.m}</div><div class="k">Unit ${u.n}</div></div>`).join('')}</div>
    <div class="tblwrap"><table class="tbl"><thead><tr><th>Activity</th><th>Unit</th><th>Closed</th><th>Status</th><th class="n">Marks</th><th>Feedback</th></tr></thead><tbody>
    ${A.map(a => { const t = a.attempt; return `<tr><td><a href="#a${a.id}">${esc(a.title)}</a></td><td>${a.unit}</td><td>${a.status === 'open' ? 'open now' : when(a.closes_at)}</td>
      <td>${t?.marked ? 'Marked' : t?.submitted_at ? (a.kind === 'lab' ? 'Waiting for marks' : 'Submitted') : t ? 'In progress' : a.status === 'open' ? 'Not started' : 'Missed'}</td>
      <td class="n">${t?.marked ? `${scoreTxt(t.score)} / ${a.max_marks}` : '–'}</td><td>${esc(t?.feedback || '')}</td></tr>`; }).join('') || '<tr><td colspan="6" class="muted">Nothing yet.</td></tr>'}
    </tbody></table></div></div></section>`;
}

/* ---------- content: units and topics ---------- */
const unitView = n => {
  const u = OUTLINE.units[n - 1];
  return `<section class="band hero"><div class="wrap">
    <nav class="units" style="margin-bottom:16px">${OUTLINE.units.map(x => `<a href="#u${x.n}" class="${x.n === n ? 'on' : ''}" style="color:inherit;${x.n === n ? 'background:var(--card)' : ''}">Unit ${x.n}</a>`).join('')}</nav>
    <p class="kick">Unit ${ROMAN[n - 1]} · ${esc(u.co)} · Theory ${esc(u.theory)} · Lab ${esc(u.lab)}</p><h1>${esc(u.title)}</h1>
    <p class="lede">${esc(u.goal)}</p>
    <ol class="route" style="--n:${u.topics.length}">${u.topics.map((t, i) => `<li><a href="#u${n}-${t.id}-learn"><span class="stn" style="--p:0"><span>${esc(t.glyph || GLYPH[t.id] || i + 1)}</span></span>
      <span><span class="nm">${esc(t.title)}</span></span></a></li>`).join('')}</ol></div></section>
  <section class="band" style="padding-top:8px"><div class="wrap grid">${u.topics.map((t, i) => `<article class="card tcard"><span class="n">Topic ${i + 1} · ${esc(t.sessions)}</span>
    <h3>${esc(t.title)}</h3><p>${esc(t.short)}</p><div class="chips"><span class="chip">${t.mcq} MCQs</span><span class="chip">${t.labs.length} labs</span></div>
    <div class="row"><a class="btn pri" href="#u${n}-${t.id}-learn">Open</a><a class="btn" href="#u${n}-${t.id}-labs">Labs</a></div></article>`).join('')}</div></section>
  ${u.india ? `<section class="band facts"><div class="wrap"><p class="india"><b>Why it matters in India.</b> ${esc(u.india)}</p></div></section>` : ''}`;
};

const TABS = [['learn', 'Learn'], ['watch', 'Watch'], ['quiz', 'Quiz'], ['labs', 'Labs']];
async function topicView(n, id, tab) {
  const u = OUTLINE.units[n - 1], i = u.topics.findIndex(t => t.id === id), t = u.topics[i];
  if (!t) return notFound();
  const [L, T] = await Promise.all([api(`/api/lesson/${n}/${id}`), api(`/api/topic/${n}/${id}`)]);
  const prev = u.topics[i - 1], next = u.topics[i + 1];
  const pane = { learn: () => learnPane(L), watch: () => watchPane(L), quiz: () => quizPane(n, id, T), labs: () => labsPane(n, id, T) }[tab]();
  return `<section class="band"><div class="wrap tlayout">
    <nav class="side" aria-label="Topics"><a class="back" href="#u${n}">← Unit ${n}</a>${u.topics.map(x => `<a href="#u${n}-${x.id}-${tab}" class="${x === t ? 'on' : ''}"><span class="dot" style="--p:0"></span>${esc(x.title)}</a>`).join('')}</nav>
    <div><div class="thead"><span class="meta">Unit ${n} · Topic ${i + 1} of ${u.topics.length} · ${esc(L.sessions)}</span><h1>${esc(L.title)}</h1>
      <p class="lede" style="margin:0">${esc(L.short)}</p><div class="analogy"><b>Remember it like this:</b> ${esc(L.analogy)}</div></div>
      <nav class="tabs">${TABS.map(([k, l]) => `<a href="#u${n}-${id}-${k}" class="${k === tab ? 'on' : ''}">${l}</a>`).join('')}</nav>
      <div id="pane">${pane}</div>
      <div class="pager">${prev ? `<a class="btn" href="#u${n}-${prev.id}-learn">← ${esc(prev.title)}</a>` : `<a class="btn" href="#u${n}">← Unit ${n}</a>`}
      ${next ? `<a class="btn pri" href="#u${n}-${next.id}-learn">${esc(next.title)} →</a>` : `<a class="btn pri" href="#u${n}">Back to Unit ${n}</a>`}</div></div></div></section>`;
}
const learnPane = L => L.notes.map(x => `<article class="card note"><h3>${esc(x.h)}</h3>${x.b}
  ${x.py && x.java ? `<div class="pair">${codeBlock(x.py, 'Python (you know this)', true)}${codeBlock(x.java, 'Java')}</div>` : x.java ? codeBlock(x.java) : ''}
  ${x.pre ? plainBlock(x.pre, 'Diagram (text sketch)') : ''}${x.xml ? plainBlock(x.xml, 'pom.xml', true) : ''}${x.after || ''}</article>`).join('');
const watchPane = L => `<div class="player" id="player"><div class="stage" id="stage"></div>
  <div class="dots" id="dots">${L.clip.scenes.map((_, i) => `<button type="button" aria-label="Scene ${i + 1}" data-go="${i}"></button>`).join('')}</div>
  <p class="cap" id="cap" aria-live="polite"></p>
  <div class="ctrl"><button type="button" id="pv" aria-label="Previous scene">◀</button><button type="button" class="pri" id="pp">▶ Play</button>
  <button type="button" id="nx" aria-label="Next scene">▶▶</button><button type="button" id="rp">Replay scene</button><span class="sp"></span>
  ${'speechSynthesis' in window ? '<label class="check"><input type="checkbox" id="voice"> Read captions aloud</label>' : ''}<span class="small" id="sc"></span></div></div>
  <p class="small" style="margin-top:10px">${esc(L.clip.title)} · ${L.clip.scenes.length} short scenes.</p>
  ${L.links.length ? `<div class="card links"><h3>Want more?</h3>${L.links.map(l => /^https:\/\//.test(l.u) ? `<a href="${esc(l.u)}" target="_blank" rel="noopener">${esc(l.t)} ↗</a>` : '').join('')}</div>` : ''}`;
const actLine = a => {
  const t = a.attempt;
  const state = a.status === 'open' ? (t?.submitted_at ? (t.marked ? `${scoreTxt(t.score)}/${a.max_marks}` : 'submitted') : `closes ${when(a.closes_at)}`)
    : a.status === 'upcoming' ? `opens ${when(a.opens_at)}` : t?.marked ? `${scoreTxt(t.score)}/${a.max_marks}` : t?.submitted_at ? 'waiting for marks' : 'closed';
  return `<div class="row">${kindTag(a)}${statusTag(a)}<span>${esc(state)}</span>${ME.role === 'student' && a.status !== 'upcoming' ? `<a class="btn sm ${a.status === 'open' && !t?.submitted_at ? 'pri' : ''}" href="#a${a.id}">${a.status === 'open' && !t?.submitted_at ? (a.kind === 'quiz' ? 'Take quiz' : 'Submit') : 'Details'}</a>` : ''}</div>`;
};
const quizPane = (n, id, T) => {
  const acts = T.activities.filter(a => a.kind === 'quiz');
  return `<div class="card stack"><h3>Quiz: ${T.quiz.count} questions</h3>
    <p class="muted">Quizzes count for marks only when your faculty opens them. Each quiz can be attempted once, within its time window.</p>
    ${acts.map(actLine).join('') || '<p class="muted">No quiz is scheduled on this topic yet. You will see it in My tasks when it is.</p>'}</div>
    ${T.quiz.practice ? `<div class="card" style="margin-top:14px"><h3>Practice mode</h3><p class="muted">The marked quiz on this topic has closed, so you can now practise all its questions with answers and reasons. Practice does not change your marks.</p>
      <a class="btn pri" href="#p${n}-${id}">Practise this quiz</a></div>` : ''}`;
};
const labCard = (p, i, extra = '') => `<article class="card ex">
  <div class="top"><span class="lvl ${esc(p.level)}">${esc(p.level)}</span><span class="chip">${esc(p.lab)}</span>${p.custom ? '<span class="chip">Added by faculty</span>' : ''}</div>
  <h3>${i == null ? '' : `${i + 1}. `}${esc(p.title)}</h3>
  <div class="scn"><b>Real-world scenario</b>${esc(p.scenario)}</div>
  <b>Your task</b><ol>${p.task.map(s => `<li>${s}</li>`).join('')}</ol>
  ${p.starter ? codeBlock(p.starter, /^#/.test(p.starter) ? 'Given code (Python)' : 'Starter code', /^#/.test(p.starter)) : ''}
  ${p.files ? Object.entries(p.files).map(([f, c]) => plainBlock(c, 'File: ' + f, true)).join('') : ''}
  <div class="io">${p.input ? plainBlock(p.input, 'Sample input') : ''}${plainBlock(p.output, 'Expected output')}</div>
  ${p.eclipse ? `<details><summary>Do it in Eclipse</summary><ol>${p.eclipse.map(s => `<li>${s}</li>`).join('')}</ol></details>` : ''}
  ${p.hints.length ? `<details><summary>Hints (${p.hints.length})</summary>${p.hints.map((h, k) => `<p class="hint"><b>Hint ${k + 1}.</b> ${h}</p>`).join('')}</details>` : ''}
  ${p.solution ? `<details><summary>Solution (released by your faculty)</summary>${codeBlock(p.solution, 'Solution')}</details>` : ''}
  ${extra}</article>`;
const labsPane = (n, id, T) => `<p class="small">${ME.role === 'student' ? `Numbers below are made for your roll number (${esc(ME.roll)}).` : 'Faculty view: numbers shown for roll 1.'} Expected output leaves out input prompts. Solutions appear here after the lab's deadline, when your faculty releases them.</p>` +
  T.labs.map((p, i) => labCard(p, i, `<div class="stack" style="margin-top:12px">${T.activities.filter(a => a.kind === 'lab' && a.item === p.item).map(actLine).join('') || '<p class="small">No submission window is set for this lab yet.</p>'}</div>`)).join('');

/* ---------- explainer player ---------- */
let player = null;
const stopPlayer = () => { if (player) { clearTimeout(player.tm); try { speechSynthesis.cancel(); } catch {} player = null; } };
function startPlayer(L) {
  stopPlayer();
  const P = player = { i: 0, playing: false, tm: 0, seen: new Set() };
  const sc = L.clip.scenes, stage = $('#stage'), cap = $('#cap'), pp = $('#pp'), voice = $('#voice');
  const show = i => {
    clearTimeout(P.tm); try { speechSynthesis.cancel(); } catch {}
    P.i = Math.max(0, Math.min(sc.length - 1, i)); P.seen.add(P.i);
    stage.innerHTML = sc[P.i].art; cap.textContent = sc[P.i].cap; $('#sc').textContent = `Scene ${P.i + 1} of ${sc.length}`;
    document.querySelectorAll('#dots button').forEach((b, k) => b.className = k === P.i ? 'on' : P.seen.has(k) ? 'seen' : '');
    if (!P.playing && !P.started) stage.insertAdjacentHTML('beforeend', '<button type="button" class="startover" id="big"><span>▶ Play explainer</span></button>');
    if (P.playing) schedule();
  };
  const schedule = () => {
    const ms = Math.max(6500, sc[P.i].cap.split(/\s+/).length * 420);
    const adv = () => { if (P.i < sc.length - 1) show(P.i + 1); else setPlaying(false); };
    if (voice?.checked) { try { const u = new SpeechSynthesisUtterance(sc[P.i].cap); u.lang = 'en-IN'; u.rate = .95; u.onend = () => { if (player === P && P.playing) P.tm = setTimeout(adv, 900); }; speechSynthesis.speak(u); return; } catch {} }
    P.tm = setTimeout(adv, ms);
  };
  const setPlaying = on => { P.playing = on; P.started = true; pp.textContent = on ? '❚❚ Pause' : '▶ Play'; clearTimeout(P.tm); try { speechSynthesis.cancel(); } catch {} if (on) show(P.i === sc.length - 1 && P.seen.size > 1 ? 0 : P.i); };
  P.toggle = () => setPlaying(!P.playing); P.go = i => { P.started = true; show(i); }; P.replay = () => { P.started = true; show(P.i); };
  show(0);
}

/* ---------- student: one activity (quiz attempt or lab submission) ---------- */
let QZ = null;     // live quiz: { id, answers, deadline, saveTm, timer }
const stopQuiz = () => { if (QZ) { clearInterval(QZ.timer); clearTimeout(QZ.saveTm); QZ = null; } };
const LS = id => `portal.quiz.${ME?.id}.${id}`;

async function activityView(id) {
  const d = await api(`/api/activities/${id}`), a = d.activity, t = d.attempt, now = serverNow();
  const head = `<p><a href="#home">← My tasks</a></p><div class="row">${kindTag(a)}${statusTag(a)}<span class="muted">Unit ${a.unit} · ${esc(topicName(a.unit, a.topic))}</span></div>
    <h1 style="margin:8px 0">${esc(a.title)}</h1><p class="muted">Opens ${when(a.opens_at)} · closes ${when(a.closes_at)}${a.kind === 'quiz' && a.duration_min ? ` · ${a.duration_min} minutes once you start` : ''}</p>`;
  let body = '';
  if (a.kind === 'quiz') {
    if (!t) {
      body = a.status === 'open' ? `<div class="card stack"><h3>Before you start</h3><ul>
          <li>${d.activity.max_marks} multiple-choice questions, one mark each. No negative marks.</li>
          <li>${a.duration_min ? `You get <b>${a.duration_min} minutes</b> from when you press Start (or until the quiz closes at ${when(a.closes_at)}, whichever is first).` : `You can work until the quiz closes at ${when(a.closes_at)}.`}</li>
          <li>Your answers save as you click. If your connection drops, open this page again and carry on. When time runs out, what you saved is submitted.</li>
          <li>One attempt only. Your score shows as soon as you submit.</li></ul>
          <div><button type="button" class="pri" data-act="start" data-id="${a.id}">Start quiz now</button></div></div>`
        : a.status === 'upcoming' ? `<div class="notice">This quiz opens ${when(a.opens_at)} (in ${dur(a.opens_at - now)}).</div>` : '<div class="notice">This quiz has closed and you did not attempt it.</div>';
    } else if (!t.submitted_at) {
      const saved = d.answers || {};
      try { Object.assign(saved, JSON.parse(localStorage.getItem(LS(a.id)) || '{}')); } catch {}
      QZ = { id: a.id, answers: saved, deadline: t.deadline };
      body = `<div class="timer" id="timer"><div><small>Time left</small><div class="t" id="tleft">${clock(t.deadline - now)}</div></div>
        <div><small id="saved">Answers save automatically</small><div id="acount">${Object.keys(saved).length} of ${d.paper.count} answered</div></div>
        <button type="button" class="pri" data-act="submit-quiz">Submit quiz</button></div>` +
        d.paper.questions.map((q, k) => `<article class="card q"><div class="qn">Question ${k + 1} of ${d.paper.count}</div><div class="qt">${q.q}</div>${q.code ? codeBlock(q.code) : ''}
          <div class="opts">${q.o.map((o, j) => `<button type="button" class="opt ${saved[q.id] === o.id ? 'sel' : ''}" data-q="${q.id}" data-o="${o.id}"><b>${'ABCDEF'[j]}</b><span>${o.t}</span></button>`).join('')}</div></article>`).join('') +
        `<div class="card done-row"><b>Done?</b> Check every question is answered, then submit. <button type="button" class="pri" data-act="submit-quiz">Submit quiz</button></div>`;
    } else {
      body = `<div class="kpis"><div class="kpi"><div class="v">${scoreTxt(t.score)} / ${a.max_marks}</div><div class="k">your marks · submitted ${when(t.submitted_at)}</div></div></div>` +
        (d.paper ? `<h2 class="sec">Review</h2>` + d.paper.questions.map((q, k) => {
          const ch = d.answers[q.id];
          return `<article class="card q"><div class="qn">Question ${k + 1}</div><div class="qt">${q.q}</div>${q.code ? codeBlock(q.code) : ''}
          <div class="opts">${q.o.map((o, j) => `<button type="button" class="opt ${o.id === q.a ? 'right' : ''} ${o.id === ch && ch !== q.a ? 'wrong' : ''}" disabled><b>${'ABCDEF'[j]}</b><span>${o.t}</span></button>`).join('')}</div>
          <div class="why ${ch === q.a ? 'right' : 'wrong'}"><strong>${ch === q.a ? 'Correct.' : ch == null ? 'Not answered.' : 'Not quite.'}</strong>${q.why}</div></article>`;
        }).join('') : `<p class="muted">${a.status === 'closed' ? 'Your faculty has not released the answers for this quiz.' : `Correct answers and reasons appear here after the quiz closes (${when(a.closes_at)}).`}</p>`);
    }
  } else {
    const p = d.lab, canSubmit = a.status === 'open' && !t?.marked;
    const draft = (() => { try { return JSON.parse(localStorage.getItem(LS(a.id)) || 'null'); } catch { return null; } })();
    const code = draft?.code ?? t?.code ?? '', out = draft?.output ?? t?.output ?? '';
    const marks = t?.marked ? `<div class="kpis"><div class="kpi"><div class="v">${scoreTxt(t.score)} / ${a.max_marks}</div><div class="k">your marks</div></div></div>${t.feedback ? `<div class="notice"><b>Feedback:</b> ${esc(t.feedback)}</div>` : ''}` : t?.submitted_at ? `<div class="notice">Submitted ${when(t.submitted_at)}. ${canSubmit ? 'You can change and resubmit until the deadline.' : ''} Your faculty will mark it.</div>` : '';
    body = marks + labCard(p, null) + (canSubmit ? `<form id="labf" class="card stack" data-id="${a.id}"><h3>Your submission</h3>
      <p class="muted">Write and run the program in Eclipse. Then paste your complete code and the output from Eclipse's Console here. Deadline: ${when(a.closes_at)} (<span data-count="${a.closes_at}">${dur(a.closes_at - now)}</span> left).</p>
      <div class="field"><label for="code">Java code</label><textarea id="code" rows="16" spellcheck="false" required placeholder="public class ...">${esc(code)}</textarea>
        <label class="small">Or load a .java file: <input type="file" id="jfile" accept=".java,.txt" style="width:auto;min-height:0;border:0;padding:0"></label></div>
      <div class="field"><label for="out">Console output</label><textarea id="out" rows="6" spellcheck="false" placeholder="Paste what your program printed">${esc(out)}</textarea></div>
      <p class="err" id="labErr"></p><div><button class="pri" type="submit">${t?.submitted_at ? 'Resubmit' : 'Submit lab'}</button></div></form>`
      : t?.submitted_at ? `<div class="card"><h3>What you submitted</h3>${codeBlock(t.code, 'Your code')}${t.output ? plainBlock(t.output, 'Your output') : ''}</div>`
      : a.status === 'upcoming' ? `<div class="notice">Submission opens ${when(a.opens_at)}. You can start working on it in Eclipse now.</div>` : '<div class="notice">The deadline has passed and nothing was submitted.</div>');
  }
  return `<section class="band"><div class="wrap" style="max-width:960px">${head}${body}</div></section>`;
}

const saveQuiz = (immediate) => {
  if (!QZ) return;
  try { localStorage.setItem(LS(QZ.id), JSON.stringify(QZ.answers)); } catch {}
  clearTimeout(QZ.saveTm);
  const go = async () => {
    const z = QZ; if (!z) return;
    try { await api(`/api/activities/${z.id}/answers`, { method: 'PUT', body: { answers: z.answers } }); const s = $('#saved'); if (s) s.textContent = 'All answers saved'; }
    catch (e) { const s = $('#saved'); if (s) s.textContent = e.status === 409 ? e.message : 'Not saved yet (offline?), will retry'; if (e.status !== 409 && QZ) QZ.saveTm = setTimeout(go, 4000); else if (e.status === 409) render(); }
  };
  if (immediate) return go(); QZ.saveTm = setTimeout(go, 500);
};
async function submitQuiz(auto) {
  if (!QZ) return;
  const z = QZ;
  if (!auto) {
    const missing = document.querySelectorAll('.q').length - Object.keys(z.answers).length;
    if (!confirm(missing > 0 ? `${missing} question(s) are not answered. Submit anyway? You cannot change answers after this.` : 'Submit your quiz? You cannot change answers after this.')) return;
  }
  try {
    const r = await api(`/api/activities/${z.id}/submit`, { method: 'POST', body: { answers: z.answers } });
    try { localStorage.removeItem(LS(z.id)); } catch {}
    stopQuiz(); toast(auto ? `Time is up. Submitted: ${r.score}/${r.max}` : `Submitted: ${r.score}/${r.max}`, 4000); render();
  } catch (e) { if (e.status === 409) { stopQuiz(); render(); } else toast(e.message + ' Trying again…'); if (auto && QZ) setTimeout(() => submitQuiz(true), 3000); }
}

/* self-practice (answers already released) */
let PR = null;
async function practiceView(n, id) {
  const d = await api(`/api/practice/${n}/${id}`);
  PR = { d, ans: {} };
  return `<section class="band"><div class="wrap" style="max-width:960px"><p><a href="#u${n}-${id}-quiz">← ${esc(d.title)}</a></p><h1>Practice: ${esc(d.title)}</h1>
    <p class="muted">Instant feedback. Practice does not change your marks.</p><div id="prq">${practiceQs()}</div></div></section>`;
}
const practiceQs = () => {
  const { d, ans } = PR, right = d.questions.filter(q => ans[q.id] === q.a).length;
  return `<div class="qhead"><div class="score">${right} / ${d.count} <small>correct · ${Object.keys(ans).length} answered</small></div><button type="button" data-act="pr-reset">Try again</button></div>` +
    d.questions.map((q, k) => { const ch = ans[q.id], done = ch != null;
      return `<article class="card q"><div class="qn">Question ${k + 1}</div><div class="qt">${q.q}</div>${q.code ? codeBlock(q.code) : ''}
      <div class="opts">${q.o.map((o, j) => `<button type="button" class="opt ${done && o.id === q.a ? 'right' : ''} ${done && o.id === ch && ch !== q.a ? 'wrong' : ''}" data-pq="${q.id}" data-o="${o.id}" ${done ? 'disabled' : ''}><b>${'ABCDEF'[j]}</b><span>${o.t}</span></button>`).join('')}</div>
      ${done ? `<div class="why ${ch === q.a ? 'right' : 'wrong'}"><strong>${ch === q.a ? 'Correct.' : 'Not quite.'}</strong>${q.why}</div>` : ''}</article>`; }).join('');
};

/* ======================= FACULTY ======================= */
const itemsFor = (n, kind) => OUTLINE.units[n - 1].topics.flatMap(t => kind === 'quiz'
  ? [{ topic: t.id, label: `${t.title} (${t.mcq} MCQs)` }]
  : t.labs.map(l => ({ topic: t.id, item: l.item, label: `${t.title}: ${l.title} · ${l.custom ? 'added by faculty' : l.lab}` })));
let FS = { kind: 'quiz', unit: 1 };
async function scheduleView() {
  const d = await api('/api/f/activities'), A = d.activities, now = serverNow();
  const start = new Date(now + 3600e3); start.setMinutes(0, 0, 0);
  const groups = [['open', 'Open now'], ['upcoming', 'Upcoming'], ['closed', 'Closed']];
  return `<section class="band"><div class="wrap"><h1>Schedule quizzes and labs</h1>
    <p class="muted">Pick what to open, for whom, and when. Students see each item in <b>My tasks</b> and can only attempt it between the two times. Times are in this computer's time zone (${esc(Intl.DateTimeFormat().resolvedOptions().timeZone)}).</p>
    <form id="schedf" class="card stack" style="margin-top:14px">
      <div class="row"><div class="field"><label for="s_kind">Type</label><select id="s_kind"><option value="quiz" ${FS.kind === 'quiz' ? 'selected' : ''}>Quiz (auto-marked)</option><option value="lab" ${FS.kind === 'lab' ? 'selected' : ''}>Lab practical (faculty-marked)</option></select></div>
      <div class="field"><label for="s_unit">Unit</label><select id="s_unit">${OUTLINE.units.map(u => `<option value="${u.n}" ${FS.unit === u.n ? 'selected' : ''}>Unit ${u.n}: ${esc(u.title)}</option>`).join('')}</select></div></div>
      <fieldset class="card" style="padding:12px"><legend>Items (one activity is made for each ticked item)</legend><div class="checks">${itemsFor(FS.unit, FS.kind).map((x, k) => `<label class="check"><input type="checkbox" name="it" value="${k}"> ${esc(x.label)}</label>`).join('')}</div></fieldset>
      <div class="row"><div class="field"><label for="s_open">Opens</label><input id="s_open" type="datetime-local" style="width:auto" value="${toLocalInput(start.getTime())}" required></div>
      <div class="field"><label for="s_close">Closes</label><input id="s_close" type="datetime-local" style="width:auto" value="${toLocalInput(start.getTime() + (FS.kind === 'quiz' ? 3600e3 : 7 * 864e5))}" required></div>
      ${FS.kind === 'quiz' ? '<div class="field"><label for="s_src">Questions</label><select id="s_src"><option value="all">Built-in and faculty-added</option><option value="builtin">Built-in only</option><option value="custom">Faculty-added only</option></select></div><div class="field"><label for="s_dur">Time limit (minutes, blank = until close)</label><input id="s_dur" type="number" min="1" max="600" value="15"></div>' : '<div class="field"><label for="s_max">Marks</label><input id="s_max" type="number" min="1" max="100" value="10"></div>'}
      <div class="field"><label for="s_div">Divisions (blank = everyone)</label><input id="s_div" placeholder="e.g. A, B" style="width:10em"></div></div>
      <label class="check"><input type="checkbox" id="s_rev" checked> After it closes, show students the ${FS.kind === 'quiz' ? 'correct answers and open practice mode' : 'model solution'}</label>
      <p class="err" id="schedErr"></p><div><button class="pri" type="submit">Schedule</button></div></form>
    ${groups.map(([k, l]) => { const xs = A.filter(a => a.status === k); return `<h2 class="sec">${l} (${xs.length})</h2>${xs.length ? `<div class="tblwrap"><table class="tbl"><thead><tr><th>Activity</th><th>Unit</th><th>For</th><th>Opens</th><th>Closes</th><th class="n">Submitted</th><th class="n">Marked</th><th></th></tr></thead><tbody>
      ${xs.map(a => `<tr><td>${kindTag(a)} <a href="#f-act${a.id}">${esc(a.title)}</a>${a.kind === 'quiz' && a.duration_min ? ` <span class="small">${a.duration_min} min</span>` : ''}</td><td>${a.unit}</td><td>${esc(a.division || 'All')}</td>
        <td>${when(a.opens_at)}</td><td>${when(a.closes_at)}${k === 'open' ? `<br><span class="small" data-count="${a.closes_at}">${dur(a.closes_at - now)}</span> <span class="small">left</span>` : ''}</td><td class="n">${a.counts.submitted}</td><td class="n">${a.counts.marked}</td>
        <td><a class="btn sm" href="#f-act${a.id}">Results</a></td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">None.</p>'}`; }).join('')}
  </div></section>`;
}

async function actResultsView(id) {
  const d = await api(`/api/f/activities/${id}/results`), a = d.activity, R = d.rows;
  const sub = R.filter(r => r.attempt?.submitted_at), marked = R.filter(r => r.attempt?.marked);
  const avg = marked.length ? marked.reduce((s, r) => s + r.attempt.score, 0) / marked.length : 0;
  return `<section class="band"><div class="wrap"><p><a href="#f-schedule">← Schedule</a></p>
    <div class="row">${kindTag(a)}${statusTag(a)}<span class="muted">Unit ${a.unit} · ${esc(topicName(a.unit, a.topic))} · for ${esc(a.division || 'all divisions')}</span></div><h1 style="margin:8px 0">${esc(a.title)}</h1>
    <div class="kpis"><div class="kpi"><div class="v">${sub.length} / ${R.length}</div><div class="k">submitted</div></div><div class="kpi"><div class="v">${marked.length}</div><div class="k">marked</div></div>
      <div class="kpi"><div class="v">${marked.length ? scoreTxt(avg) : '–'} / ${a.max_marks}</div><div class="k">average</div></div></div>
    <form id="editf" class="card stack" data-id="${a.id}"><h3>Change timing</h3>
      <div class="row"><div class="field"><label for="e_open">Opens</label><input id="e_open" type="datetime-local" style="width:auto" value="${toLocalInput(a.opens_at)}"></div>
      <div class="field"><label for="e_close">Closes</label><input id="e_close" type="datetime-local" style="width:auto" value="${toLocalInput(a.closes_at)}"></div>
      ${a.kind === 'quiz' ? `<div class="field"><label for="e_dur">Time limit (min)</label><input id="e_dur" type="number" min="1" max="600" value="${a.duration_min || ''}"></div>` : `<div class="field"><label for="e_max">Marks</label><input id="e_max" type="number" min="1" max="100" value="${a.max_marks}"></div>`}
      <div class="field"><label for="e_div">Divisions</label><input id="e_div" value="${esc(a.division)}" style="width:10em"></div></div>
      <label class="check"><input type="checkbox" id="e_rev" ${a.show_review ? 'checked' : ''}> Show answers or solution after it closes</label>
      <div class="row"><button class="pri" type="submit">Save changes</button><button type="button" class="danger" data-act="del-act" data-id="${a.id}">Delete activity</button></div><p class="err" id="editErr"></p></form>
    <h2 class="sec">Students</h2><div class="tblwrap"><table class="tbl"><thead><tr><th>Roll</th><th>Div</th><th>Login</th><th>Name</th><th>Status</th><th class="n">Marks</th><th></th></tr></thead><tbody>
    ${R.map(({ user: u, attempt: t }) => `<tr><td>${esc(u.roll)}</td><td>${esc(u.division)}</td><td>${esc(u.login)}</td><td>${esc(u.name)}</td>
      <td>${t?.marked ? 'Marked' : t?.submitted_at ? `Submitted ${when(t.submitted_at)}` : t ? 'In progress' : a.status === 'closed' ? '<span class="tag warn">Missed</span>' : 'Not started'}</td>
      <td class="n">${t?.marked ? `${scoreTxt(t.score)}/${a.max_marks}` : '–'}</td>
      <td class="row">${t ? `<a class="btn sm ${a.kind === 'lab' && t.submitted_at && !t.marked ? 'pri' : ''}" href="#f-att${t.id}">${a.kind === 'lab' && !t.marked ? 'Mark' : 'Open'}</a><button type="button" class="sm danger" data-act="del-att" data-id="${t.id}">Allow retake</button>` : ''}</td></tr>`).join('') || '<tr><td colspan="7" class="muted">No students in this division yet.</td></tr>'}
    </tbody></table></div></div></section>`;
}

async function attemptView(id) {
  const d = await api(`/api/f/attempts/${id}`), a = d.activity, u = d.user, t = d.attempt;
  const who = `<p><a href="#f-act${a.id}">← ${esc(a.title)}</a></p><h1 style="margin:6px 0">${esc(u.name || u.login)} <span class="muted" style="font-size:.5em">Roll ${esc(u.roll)} · ${esc(u.division || '')} · ${esc(u.login)}</span></h1>`;
  if (a.kind === 'quiz') {
    return `<section class="band"><div class="wrap" style="max-width:960px">${who}<p>${t.submitted_at ? `Submitted ${when(t.submitted_at)} · <b>${scoreTxt(t.score ?? 0)} / ${a.max_marks}</b>` : 'In progress'}</p>` +
      d.paper.questions.map((q, k) => { const ch = d.answers[q.id];
        return `<article class="card q"><div class="qn">Question ${k + 1}</div><div class="qt">${q.q}</div><div class="opts">${q.o.map((o, j) => `<button type="button" class="opt ${o.id === q.a ? 'right' : ''} ${o.id === ch && ch !== q.a ? 'wrong' : ''}" disabled><b>${'ABCDEF'[j]}</b><span>${o.t}</span></button>`).join('')}</div></article>`; }).join('') + '</div></section>';
  }
  const queue = (await api('/api/f/queue')).rows.filter(r => r.id !== t.id);
  return `<section class="band"><div class="wrap">${who}<p class="muted">${esc(a.title)} · submitted ${when(t.submitted_at)}</p>
    <div class="grid2"><div>${codeBlock(t.code || '(no code)', 'Student code')}${plainBlock(t.output || '(no output pasted)', 'Student output')}</div>
    <div>${!d.key ? '<p class="notice">This exercise was deleted from the question bank.</p>' : `${plainBlock(d.key.output, `Expected output for roll ${u.roll || 1}`)}${d.key.input ? plainBlock(d.key.input, 'Sample input') : ''}<details><summary>Model solution</summary>${codeBlock(d.key.solution, 'Solution')}</details>
    <details><summary>Task as the student saw it</summary><div class="scn">${esc(d.key.scenario)}</div><ol>${d.key.task.map(s => `<li>${s}</li>`).join('')}</ol></details>`}</div></div>
    <form id="markf" class="card stack" data-id="${t.id}" style="margin-top:16px"><h3>Marks</h3>
      <div class="row"><div class="field"><label for="m_s">Marks out of ${a.max_marks}</label><input id="m_s" type="number" min="0" max="${a.max_marks}" step="0.5" value="${t.marked ? t.score : ''}" required></div>
      <div class="row">${[a.max_marks, Math.round(a.max_marks * .8), Math.round(a.max_marks * .5), 0].map(v => `<button type="button" class="sm" data-act="quick" data-v="${v}">${v}</button>`).join('')}</div></div>
      <div class="field"><label for="m_f">Feedback for the student (optional)</label><textarea id="m_f" rows="3" style="font-family:Inter,sans-serif">${esc(t.feedback)}</textarea></div>
      <p class="err" id="markErr"></p><div class="row"><button class="pri" type="submit">Save marks${queue.length ? ' and open next' : ''}</button><span class="muted">${queue.length} more waiting</span></div>
      <input type="hidden" id="m_next" value="${queue[0]?.id || ''}"></form></div></section>`;
}

async function markView() {
  const d = await api('/api/f/queue');
  return `<section class="band"><div class="wrap"><h1>Labs to mark</h1><p class="muted">Oldest first. Quizzes are marked automatically.</p>
    ${d.rows.length ? `<p><a class="btn pri" href="#f-att${d.rows[0].id}">Start marking (${d.rows.length})</a></p><div class="tblwrap"><table class="tbl"><thead><tr><th>Lab</th><th>Unit</th><th>Roll</th><th>Div</th><th>Name</th><th>Submitted</th><th></th></tr></thead><tbody>
    ${d.rows.map(r => `<tr><td>${esc(r.title)}</td><td>${r.unit}</td><td>${esc(r.roll)}</td><td>${esc(r.division)}</td><td>${esc(r.name || r.login)}</td><td>${when(r.submitted_at)}</td><td><a class="btn sm" href="#f-att${r.id}">Mark</a></td></tr>`).join('')}
    </tbody></table></div>` : '<p class="notice">Nothing waiting. Well done.</p>'}</div></section>`;
}

let GB = { div: '', unit: '' };
async function gradesView() {
  const d = await api('/api/f/gradebook');
  const divsAll = [...new Set(d.students.map(s => s.division).filter(Boolean))].sort();
  const S = d.students.filter(s => !GB.div || s.division === GB.div);
  const A = d.activities.filter(a => a.status !== 'upcoming' && (!GB.unit || a.unit === +GB.unit) && (!GB.div || !a.division || a.division.split(/,\s*/).includes(GB.div)));
  const cell = {}; d.attempts.forEach(t => cell[`${t.user_id}:${t.activity_id}`] = t);
  const applies = (a, s) => !a.division || a.division.split(/,\s*/).includes(s.division);
  const tot = s => A.reduce((r, a) => { const t = cell[`${s.id}:${a.id}`]; if (applies(a, s) && (t?.score != null || a.status === 'closed')) { r.e += t?.score || 0; r.m += a.max_marks; } return r; }, { e: 0, m: 0 });
  GB.csv = [['Roll', 'Division', 'Login', 'Name', ...A.map(a => `${a.title} (/${a.max_marks})`), 'Total', 'Out of', '%'],
    ...S.map(s => { const x = tot(s); return [s.roll, s.division, s.login, s.name, ...A.map(a => { const t = cell[`${s.id}:${a.id}`]; return !applies(a, s) ? '' : t?.score != null ? t.score : t?.submitted_at ? 'pending' : a.status === 'closed' ? 0 : ''; }), x.e, x.m, x.m ? Math.round(x.e / x.m * 100) : '']; })];
  return `<section class="band"><div class="wrap"><h1>Gradebook</h1>
    <p class="muted">Open and closed activities. A missed activity counts as 0 once it closes; "pending" means a lab waiting for marks.</p>
    <div class="row" style="margin:14px 0"><label>Division <select id="gb_div"><option value="">All</option>${divsAll.map(x => `<option ${GB.div === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></label>
      <label>Unit <select id="gb_unit"><option value="">All</option>${[1, 2, 3, 4, 5].map(n => `<option value="${n}" ${+GB.unit === n ? 'selected' : ''}>Unit ${n}</option>`).join('')}</select></label>
      <button type="button" class="pri" data-act="csv">Download CSV (Excel)</button></div>
    <div class="tblwrap"><table class="tbl"><thead><tr><th>Roll</th><th>Div</th><th>Name</th>${A.map(a => `<th class="n" title="${esc(a.title)}"><a href="#f-act${a.id}">${a.kind === 'quiz' ? 'Q' : 'L'}: ${esc(a.title.replace(/^(Quiz|Lab): /, '').slice(0, 18))}</a><br><span class="small">/${a.max_marks}</span></th>`).join('')}<th class="n">Total</th><th class="n">%</th></tr></thead><tbody>
    ${S.map(s => { const x = tot(s); return `<tr><td>${esc(s.roll)}</td><td>${esc(s.division)}</td><td>${esc(s.name || s.login)}</td>${A.map(a => { const t = cell[`${s.id}:${a.id}`];
      return `<td class="n">${!applies(a, s) ? '' : t?.score != null ? `<a href="#f-att${t.id}">${scoreTxt(t.score)}</a>` : t?.submitted_at ? `<a href="#f-att${t.id}" class="tag">mark</a>` : a.status === 'closed' ? '<span class="muted">0</span>' : '·'}</td>`; }).join('')}
      <td class="n"><b>${scoreTxt(x.e)}</b>/${x.m}</td><td class="n">${x.m ? Math.round(x.e / x.m * 100) + '%' : '–'}</td></tr>`; }).join('') || `<tr><td colspan="${A.length + 5}" class="muted">No students yet. Add them under Students.</td></tr>`}
    </tbody></table></div></div></section>`;
}

let PEOPLE = { made: null };
async function peopleView() {
  const d = await api('/api/f/users'), S = d.users.filter(u => u.role === 'student'), F = d.users.filter(u => u.role === 'faculty');
  return `<section class="band"><div class="wrap"><h1>Students and faculty</h1>
    ${PEOPLE.made ? `<div class="card stack" style="margin:14px 0"><h3>New login details</h3><p class="muted">Copy or download these now. The passwords are shown only once. Each person must choose their own password when they first sign in.</p>
      <div class="tblwrap"><table class="tbl"><thead><tr><th>Login</th><th>Name</th><th>Roll</th><th>Div</th><th>Temporary password</th></tr></thead><tbody>${PEOPLE.made.map(m => `<tr><td>${esc(m.login)}</td><td>${esc(m.name || '')}</td><td>${esc(m.roll || '')}</td><td>${esc(m.division || '')}</td><td><span class="pwbox">${esc(m.password)}</span></td></tr>`).join('')}</tbody></table></div>
      <div class="row"><button type="button" class="pri" data-act="made-csv">Download as CSV</button><button type="button" data-act="made-clear">Done, hide passwords</button></div></div>` : ''}
    <div class="grid2" style="margin-top:14px"><form id="importf" class="card stack"><h3>Add students from a list</h3>
      <p class="muted">Paste from Excel or a CSV file. The first row must be headings. Needed: <b>login</b> (e.g. enrollment number) and <b>roll</b>. Optional: <b>name</b>, <b>division</b>, <b>password</b>. Existing logins are updated, not duplicated.</p>
      <textarea id="csv" rows="8" placeholder="login,name,roll,division&#10;24bscit001,Aarav Shah,1,A&#10;24bscit002,Diya Patel,2,A"></textarea>
      <label class="small">Or choose a .csv file: <input type="file" id="csvfile" accept=".csv,.txt" style="width:auto;min-height:0;border:0;padding:0"></label>
      <p class="err" id="impErr"></p><div><button class="pri" type="submit">Add students</button></div></form>
    ${ME.is_admin ? `<form id="facf" class="card stack"><h3>Add a faculty member</h3><div class="field"><label for="f_login">Login</label><input id="f_login" class="w" required></div>
      <div class="field"><label for="f_name">Name</label><input id="f_name" class="w" required></div><label class="check"><input type="checkbox" id="f_admin"> Can add faculty (admin)</label>
      <p class="err" id="facErr"></p><div><button class="pri" type="submit">Add faculty</button></div></form>` : ''}</div>
    <h2 class="sec">Faculty (${F.length})</h2>${peopleTable(F)}
    <h2 class="sec">Students (${S.filter(s => s.active).length} active)</h2>${peopleTable(S)}</div></section>`;
}
const peopleTable = L => `<div class="tblwrap"><table class="tbl"><thead><tr><th>Login</th><th>Name</th><th>Roll</th><th>Div</th><th>Status</th><th></th></tr></thead><tbody>
  ${L.map(u => `<tr${u.active ? '' : ' class="muted"'}><td>${esc(u.login)}</td><td>${esc(u.name)}</td><td>${esc(u.roll ?? '')}</td><td>${esc(u.division)}</td>
    <td>${!u.active ? 'Switched off' : u.must_change ? 'Not signed in yet' : 'Active'}${u.is_admin ? ' · admin' : ''}</td>
    <td class="row">${u.role === 'student' || ME.is_admin ? `<button type="button" class="sm" data-act="edit-user" data-id="${u.id}" data-name="${esc(u.name)}" data-roll="${esc(u.roll ?? '')}" data-div="${esc(u.division)}" data-role="${u.role}">Edit</button>
      <button type="button" class="sm" data-act="reset" data-id="${u.id}" data-login="${esc(u.login)}">Reset password</button>
      ${u.id !== ME.id ? `<button type="button" class="sm ${u.active ? 'danger' : ''}" data-act="toggle" data-id="${u.id}" data-on="${u.active ? 0 : 1}">${u.active ? 'Switch off' : 'Switch on'}</button>` : ''}` : ''}</td></tr>`).join('') || '<tr><td colspan="6" class="muted">None yet.</td></tr>'}</tbody></table></div>`;

const downloadCSV = (rows, name) => {
  const s = '\ufeff' + rows.map(r => r.map(c => { c = String(c ?? ''); return /[",\n]/.test(c) || /^[=+\-@]/.test(c) ? `"${(/^[=+\-@]/.test(c) ? "'" : '') + c.replace(/"/g, '""')}"` : c; }).join(',')).join('\r\n');
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([s], { type: 'text/csv' })); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
};

/* ---------- question bank: faculty add MCQs and lab exercises ---------- */
let BANK = { unit: 1, topic: null, editQ: null, editL: null, data: null };
const LETTERS = 'ABCDEF';
async function bankView() {
  const u = OUTLINE.units[BANK.unit - 1];
  if (!u.topics.some(t => t.id === BANK.topic)) BANK.topic = u.topics[0].id;
  const d = BANK.data = await api(`/api/f/bank/${BANK.unit}/${BANK.topic}`);
  const eq = BANK.editQ ? d.mcq.find(m => m.id === BANK.editQ) : null, el = BANK.editL ? d.labs.find(l => l.id === BANK.editL) : null;
  const opts = eq ? [...eq.options, '', '', '', ''].slice(0, Math.max(4, eq.options.length)) : ['', '', '', ''];
  const v = (x, k) => esc(x?.[k] ?? ''), vl = (x, k) => esc((x?.[k] || []).join('\n'));
  return `<section class="band"><div class="wrap"><h1>Question bank</h1>
    <p class="muted">Add your own MCQs and lab exercises to any topic. They sit next to the built-in ones: students see your labs on the topic's Labs tab, and you can include your MCQs when you schedule a quiz. Write plain text; put code inside \`backticks\` for code style.</p>
    <div class="row" style="margin:14px 0"><label>Unit <select id="bk_unit">${OUTLINE.units.map(x => `<option value="${x.n}" ${x.n === BANK.unit ? 'selected' : ''}>Unit ${x.n}: ${esc(x.title)}</option>`).join('')}</select></label>
      <label>Topic <select id="bk_topic">${u.topics.map(t => `<option value="${t.id}" ${t.id === BANK.topic ? 'selected' : ''}>${esc(t.title)}</option>`).join('')}</select></label></div>

    <h2 class="sec">MCQs: ${d.builtin.mcq.length} built-in, ${d.mcq.length} added by faculty</h2>
    <div class="grid2"><form id="mcqf" class="card stack"><h3>${eq ? 'Edit question' : 'Add a question'}</h3>
      <div class="field"><label for="mq_q">Question</label><textarea id="mq_q" rows="3" style="font-family:Inter,sans-serif" required>${v(eq, 'q')}</textarea></div>
      <div class="field"><label for="mq_code">Code shown with the question (optional)</label><textarea id="mq_code" rows="3" spellcheck="false">${v(eq, 'code')}</textarea></div>
      <fieldset class="card" style="padding:10px 14px"><legend>Options: tick the correct one</legend><div id="mq_opts" class="stack" style="gap:8px">${opts.map((o, k) => mcqOptRow(k, o, eq ? eq.answer === k : k === 0)).join('')}</div>
        <div class="row" style="margin-top:8px"><button type="button" class="sm" data-act="mq-add">Add option</button><span class="small">2 to 6 options. Empty ones are ignored.</span></div></fieldset>
      <div class="field"><label for="mq_why">Why this answer is right (shown after the quiz closes)</label><textarea id="mq_why" rows="2" style="font-family:Inter,sans-serif">${v(eq, 'why')}</textarea></div>
      <p class="err" id="mqErr"></p><div class="row"><button class="pri" type="submit">${eq ? 'Save changes' : 'Add question'}</button>${eq ? '<button type="button" data-act="mq-cancel">Cancel</button>' : ''}</div></form>
    <form id="mqimpf" class="card stack"><h3>Paste many questions</h3>
      <p class="muted">One question per row, from Excel or a CSV file: <b>question, option A, option B, option C, option D, answer letter, explanation</b>. You can use 2 to 6 options; the answer letter comes right after the last option. A heading row is skipped if its first cell is "question".</p>
      <textarea id="mq_csv" rows="7" placeholder="question,option A,option B,option C,option D,answer,explanation&#10;Which keyword makes a constant?,static,final,const,var,B,final variables cannot be reassigned"></textarea>
      <label class="small">Or choose a .csv file: <input type="file" id="mqfile" accept=".csv,.txt" style="width:auto;min-height:0;border:0;padding:0"></label>
      <p class="err" id="mqiErr"></p><div><button class="pri" type="submit">Add these questions</button></div></form></div>
    <div class="stack" style="margin-top:14px">${d.mcq.map((m, k) => `<article class="card q"><div class="row sp"><div class="qn">Faculty question ${k + 1}</div>
      <div class="row"><button type="button" class="sm" data-act="mq-edit" data-id="${m.id}">Edit</button><button type="button" class="sm danger" data-act="mq-del" data-id="${m.id}">Delete</button></div></div>
      <div class="qt">${esc(m.q)}</div>${m.code ? codeBlock(m.code) : ''}<div class="opts">${m.options.map((o, j) => `<button type="button" class="opt ${j === m.answer ? 'right' : ''}" disabled><b>${LETTERS[j]}</b><span>${esc(o)}</span></button>`).join('')}</div>
      ${m.why ? `<div class="why right">${esc(m.why)}</div>` : ''}</article>`).join('') || '<p class="muted">No questions added for this topic yet.</p>'}</div>
    <details><summary>See the ${d.builtin.mcq.length} built-in questions</summary>${d.builtin.mcq.map((m, k) => `<div class="card q" style="margin:8px 0"><div class="qn">Built-in ${k + 1}</div><div class="qt">${m.q}</div>${m.code ? codeBlock(m.code) : ''}
      <div class="opts">${m.o.map((o, j) => `<button type="button" class="opt ${j === m.a ? 'right' : ''}" disabled><b>${LETTERS[j]}</b><span>${o}</span></button>`).join('')}</div></div>`).join('')}</details>

    <h2 class="sec">Lab exercises: ${d.builtin.labs.length} built-in, ${d.labs.length} added by faculty</h2>
    <form id="labaddf" class="card stack"><h3>${el ? 'Edit exercise' : 'Add an exercise'}</h3>
      <p class="muted">To give each student different numbers, write a formula with <b>r</b> (the roll number) in curly brackets, for example <code>{roll}</code>, <code>{r % 9 + 1}</code> or <code>{120 + r * 7}</code>. It works in the scenario, sample input and expected output. Example: "Your bill is for {120 + r * 7} units."</p>
      <div class="row"><div class="field" style="flex:2"><label for="lb_title">Title</label><input id="lb_title" class="w" value="${v(el, 'title')}" required></div>
        <div class="field"><label for="lb_level">Level</label><select id="lb_level">${['Easy', 'Medium', 'Hard'].map(x => `<option ${el?.level === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
        <div class="field"><label for="lb_lab">Label (e.g. P-03)</label><input id="lb_lab" value="${v(el, 'lab')}" style="width:9em"></div></div>
      <div class="field"><label for="lb_scn">Real-world scenario</label><textarea id="lb_scn" rows="3" style="font-family:Inter,sans-serif" required>${v(el, 'scenario')}</textarea></div>
      <div class="field"><label for="lb_task">Task steps (one per line)</label><textarea id="lb_task" rows="4" style="font-family:Inter,sans-serif" required>${vl(el, 'task')}</textarea></div>
      <div class="grid2"><div class="field"><label for="lb_in">Sample input (optional)</label><textarea id="lb_in" rows="3">${v(el, 'input')}</textarea></div>
        <div class="field"><label for="lb_out">Expected output</label><textarea id="lb_out" rows="3" required>${v(el, 'output')}</textarea></div></div>
      <div class="field"><label for="lb_start">Starter code (optional)</label><textarea id="lb_start" rows="4" spellcheck="false">${v(el, 'starter')}</textarea></div>
      <div class="grid2"><div class="field"><label for="lb_hints">Hints (one per line, optional)</label><textarea id="lb_hints" rows="3" style="font-family:Inter,sans-serif">${vl(el, 'hints')}</textarea></div>
        <div class="field"><label for="lb_ecl">Eclipse steps (one per line, optional)</label><textarea id="lb_ecl" rows="3" style="font-family:Inter,sans-serif">${vl(el, 'eclipse')}</textarea></div></div>
      <div class="field"><label for="lb_sol">Model solution (shown to students only after the deadline, if you allow it)</label><textarea id="lb_sol" rows="8" spellcheck="false">${v(el, 'solution')}</textarea></div>
      <p class="err" id="lbErr"></p><div class="row"><button class="pri" type="submit">${el ? 'Save changes' : 'Add exercise'}</button>${el ? '<button type="button" data-act="lb-cancel">Cancel</button>' : ''}<button type="button" data-act="lb-preview">Preview for roll 1</button></div>
      <div id="lb_prev"></div></form>
    <div class="stack" style="margin-top:14px">${d.labs.map(l => `<article class="card task"><div><div class="row"><span class="lvl ${esc(l.level)}">${esc(l.level)}</span><span class="chip">${esc(l.lab)}</span></div><h3 style="margin-top:6px">${esc(l.title)}</h3><div class="meta">${esc(String(l.scenario).slice(0, 160))}</div></div>
      <div class="row"><button type="button" class="sm" data-act="lb-edit" data-id="${l.id}">Edit</button><button type="button" class="sm danger" data-act="lb-del" data-id="${l.id}">Delete</button></div></article>`).join('') || '<p class="muted">No exercises added for this topic yet.</p>'}
    <p class="small">Built-in labs on this topic: ${d.builtin.labs.map(l => esc(l.title)).join(' · ')}</p></div>
  </div></section>`;
}
const mcqOptRow = (k, val, on) => `<div class="row mqopt"><label class="check" style="min-height:0"><input type="radio" name="mq_ans" value="${k}" ${on ? 'checked' : ''} aria-label="Option ${LETTERS[k]} is correct"> ${LETTERS[k]}</label><input class="mq_o" value="${esc(val)}" style="flex:1;width:auto" placeholder="Option ${LETTERS[k]}"></div>`;
const labBody = () => ({ unit: BANK.unit, topic: BANK.topic, title: $('#lb_title').value, level: $('#lb_level').value, lab: $('#lb_lab').value, scenario: $('#lb_scn').value,
  task: $('#lb_task').value, input: $('#lb_in').value, output: $('#lb_out').value, starter: $('#lb_start').value, hints: $('#lb_hints').value, eclipse: $('#lb_ecl').value, solution: $('#lb_sol').value });
/* Same {r ...} filling as the server, only for the faculty preview. */
const fillPreview = (s, r) => String(s || '').replace(/\{([^{}\n]{1,80})\}/g, (m, e) => { const x = e.replace(/\broll\b/g, 'r'); if (!/^[\dr+\-*/%(). ]+$/.test(x) || !/\br\b/.test(x)) return m;
  try { const v = Function('r', `"use strict";return (${x})`)(r); return Number.isFinite(v) ? String(Math.round(v * 100) / 100) : m; } catch { return m; } });

/* faculty form handlers */
const FORMS = {
  async mcqf() {
    const options = [...document.querySelectorAll('.mq_o')].map(x => x.value.trim());
    const pick = +(document.querySelector('input[name=mq_ans]:checked')?.value ?? -1);
    const kept = options.map((o, k) => [o, k]).filter(([o]) => o), answer = kept.findIndex(([, k]) => k === pick);
    if (answer < 0) { $('#mqErr').textContent = 'Tick the correct option (and make sure it is not empty).'; return; }
    const body = { unit: BANK.unit, topic: BANK.topic, q: $('#mq_q').value, code: $('#mq_code').value, options: kept.map(([o]) => o), answer, why: $('#mq_why').value };
    try { await api(BANK.editQ ? `/api/f/mcq/${BANK.editQ}` : '/api/f/mcq', { method: BANK.editQ ? 'PUT' : 'POST', body }); toast(BANK.editQ ? 'Question saved.' : 'Question added.'); BANK.editQ = null; await refreshOutline(); render(); }
    catch (e) { $('#mqErr').textContent = e.message; }
  },
  async mqimpf() {
    try { const r = await api('/api/f/mcq/import', { method: 'POST', body: { unit: BANK.unit, topic: BANK.topic, csv: $('#mq_csv').value } });
      toast(`${r.added} question${r.added === 1 ? '' : 's'} added${r.errors.length ? `, ${r.errors.length} skipped` : ''}.`, 5000); await refreshOutline(); await render();
      if (r.errors.length) $('#mqiErr').textContent = r.errors.slice(0, 8).join(' '); } catch (e) { $('#mqiErr').textContent = e.message; }
  },
  async labaddf() {
    try { await api(BANK.editL ? `/api/f/lab/${BANK.editL}` : '/api/f/lab', { method: BANK.editL ? 'PUT' : 'POST', body: labBody() }); toast(BANK.editL ? 'Exercise saved.' : 'Exercise added.'); BANK.editL = null; await refreshOutline(); render(); }
    catch (e) { $('#lbErr').textContent = e.message; }
  },
  async schedf() {
    const its = itemsFor(FS.unit, FS.kind), picked = [...document.querySelectorAll('input[name=it]:checked')].map(x => its[+x.value]);
    try {
      const r = await api('/api/f/activities', { method: 'POST', body: { kind: FS.kind, unit: FS.unit, items: picked.map(x => ({ topic: x.topic, item: x.item })),
        opens_at: fromLocalInput($('#s_open').value), closes_at: fromLocalInput($('#s_close').value), duration_min: $('#s_dur')?.value || null, source: $('#s_src')?.value, max_marks: $('#s_max')?.value, division: $('#s_div').value, show_review: $('#s_rev').checked } });
      toast(`Scheduled ${r.ids.length} activit${r.ids.length === 1 ? 'y' : 'ies'}.`); render();
    } catch (e) { $('#schedErr').textContent = e.message; }
  },
  async editf(f) {
    try {
      await api(`/api/f/activities/${f.dataset.id}`, { method: 'PATCH', body: { opens_at: fromLocalInput($('#e_open').value), closes_at: fromLocalInput($('#e_close').value),
        ...($('#e_dur') ? { duration_min: $('#e_dur').value || null } : { max_marks: $('#e_max').value }), division: $('#e_div').value, show_review: $('#e_rev').checked } });
      toast('Saved.'); render();
    } catch (e) { $('#editErr').textContent = e.message; }
  },
  async markf(f) {
    try {
      await api(`/api/f/attempts/${f.dataset.id}/mark`, { method: 'POST', body: { score: $('#m_s').value, feedback: $('#m_f').value } });
      toast('Marks saved.'); const nx = $('#m_next').value; if (nx) location.hash = `f-att${nx}`; else history.back();
    } catch (e) { $('#markErr').textContent = e.message; }
  },
  async importf() {
    try {
      const r = await api('/api/f/students/import', { method: 'POST', body: { csv: $('#csv').value } });
      PEOPLE.made = r.created.length ? r.created : null;
      toast(`${r.created.length} added, ${r.updated.length} updated${r.errors.length ? `, ${r.errors.length} skipped` : ''}.`, 5000);
      await render(); if (r.errors.length) $('#impErr').textContent = r.errors.slice(0, 8).join(' ');
    } catch (e) { $('#impErr').textContent = e.message; }
  },
  async facf() {
    try { const r = await api('/api/f/faculty', { method: 'POST', body: { login: $('#f_login').value, name: $('#f_name').value, is_admin: $('#f_admin').checked } });
      PEOPLE.made = [{ ...r, name: $('#f_name').value }]; render(); } catch (e) { $('#facErr').textContent = e.message; }
  },
  async labf(f) {
    const id = f.dataset.id;
    try { await api(`/api/activities/${id}/submit`, { method: 'POST', body: { code: $('#code').value, output: $('#out').value } });
      try { localStorage.removeItem(LS(id)); } catch {} toast('Lab submitted.'); render(); } catch (e) { $('#labErr').textContent = e.message; }
  }
};

/* ---------- clicks and inputs ---------- */
app.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return;
  const act = b.dataset.act;
  if (b.dataset.copy != null) { const txt = b.closest('.cb').querySelector('pre').innerText; navigator.clipboard?.writeText(txt).then(() => { b.textContent = 'Copied'; setTimeout(() => b.textContent = 'Copy', 1400); }); return; }
  if (b.dataset.q != null && QZ) {
    QZ.answers[b.dataset.q] = +b.dataset.o;
    b.closest('.opts').querySelectorAll('.opt').forEach(o => o.classList.toggle('sel', o === b));
    $('#acount').textContent = `${Object.keys(QZ.answers).length} of ${document.querySelectorAll('.q').length} answered`; $('#saved').textContent = 'Saving…';
    saveQuiz(); return;
  }
  if (b.dataset.pq != null) { PR.ans[b.dataset.pq] = +b.dataset.o; const y = scrollY; $('#prq').innerHTML = practiceQs(); scrollTo(0, y); return; }
  if (player && !act) {
    if (b.id === 'pp' || b.id === 'big') player.toggle(); else if (b.id === 'nx') player.go(player.i + 1); else if (b.id === 'pv') player.go(player.i - 1);
    else if (b.id === 'rp') player.replay(); else if (b.dataset.go != null) player.go(+b.dataset.go);
    return;
  }
  try {
    if (act === 'start') { await api(`/api/activities/${b.dataset.id}/start`, { method: 'POST' }); render(); }
    else if (act === 'submit-quiz') submitQuiz(false);
    else if (act === 'pr-reset') { PR.ans = {}; $('#prq').innerHTML = practiceQs(); }
    else if (act === 'del-act') { if (confirm('Delete this activity and every student attempt and mark in it? This cannot be undone.')) { await api(`/api/f/activities/${b.dataset.id}`, { method: 'DELETE' }); location.hash = 'f-schedule'; } }
    else if (act === 'del-att') { if (confirm('Remove this student\'s attempt and marks so they can try again (while the activity is open)?')) { await api(`/api/f/attempts/${b.dataset.id}`, { method: 'DELETE' }); toast('Attempt removed.'); render(); } }
    else if (act === 'mq-add') { const n = document.querySelectorAll('.mqopt').length; if (n < 6) $('#mq_opts').insertAdjacentHTML('beforeend', mcqOptRow(n, '', false)); }
    else if (act === 'mq-edit') { BANK.editQ = +b.dataset.id; await render(); $('#mcqf').scrollIntoView(); }
    else if (act === 'mq-cancel') { BANK.editQ = null; render(); }
    else if (act === 'mq-del') { if (confirm('Delete this question?')) { await api(`/api/f/mcq/${b.dataset.id}`, { method: 'DELETE' }); await refreshOutline(); render(); } }
    else if (act === 'lb-edit') { BANK.editL = +b.dataset.id; await render(); $('#labaddf').scrollIntoView(); }
    else if (act === 'lb-cancel') { BANK.editL = null; render(); }
    else if (act === 'lb-del') { if (confirm('Delete this exercise?')) { await api(`/api/f/lab/${b.dataset.id}`, { method: 'DELETE' }); await refreshOutline(); render(); } }
    else if (act === 'lb-preview') {
      const x = labBody(), split = s => s.split('\n').map(t => t.trim()).filter(Boolean), f = t => esc(t).replace(/`([^`\n]+)`/g, '<code>$1</code>');
      $('#lb_prev').innerHTML = labCard({ title: x.title || '(title)', level: x.level, lab: x.lab || 'Faculty exercise', custom: true, scenario: fillPreview(x.scenario, 1), task: split(x.task).map(f),
        starter: x.starter, input: x.input ? fillPreview(x.input, 1) : null, output: fillPreview(x.output, 1), hints: split(x.hints).map(f), eclipse: split(x.eclipse).length ? split(x.eclipse).map(f) : null, solution: x.solution || null }, null);
    }
    else if (act === 'reload') location.reload();
    else if (act === 'quick') $('#m_s').value = b.dataset.v;
    else if (act === 'csv') downloadCSV(GB.csv, `java-gradebook${GB.div ? '-div' + GB.div : ''}${GB.unit ? '-unit' + GB.unit : ''}.csv`);
    else if (act === 'made-csv') downloadCSV([['login', 'name', 'roll', 'division', 'temporary password'], ...PEOPLE.made.map(m => [m.login, m.name, m.roll, m.division, m.password])], 'new-logins.csv');
    else if (act === 'made-clear') { PEOPLE.made = null; render(); }
    else if (act === 'reset') { if (confirm(`Give ${b.dataset.login} a new temporary password? Their old one stops working.`)) { const r = await api(`/api/f/users/${b.dataset.id}/reset`, { method: 'POST' }); PEOPLE.made = [{ login: b.dataset.login, password: r.password }]; render(); } }
    else if (act === 'toggle') { await api(`/api/f/users/${b.dataset.id}`, { method: 'PATCH', body: { active: b.dataset.on === '1' } }); render(); }
    else if (act === 'edit-user') {
      const name = prompt('Name', b.dataset.name); if (name == null) return;
      const roll = b.dataset.role === 'student' ? prompt('Roll number', b.dataset.roll) : null; if (b.dataset.role === 'student' && roll == null) return;
      const div = b.dataset.role === 'student' ? prompt('Division', b.dataset.div) : ''; if (div == null) return;
      await api(`/api/f/users/${b.dataset.id}`, { method: 'PATCH', body: { name, ...(roll != null ? { roll } : {}), division: div } }); render();
    }
  } catch (x) { toast(x.message, 4000); }
});
app.addEventListener('change', async e => {
  const x = e.target;
  if (x.id === 's_kind' || x.id === 's_unit') { FS = { kind: $('#s_kind').value, unit: +$('#s_unit').value }; render(); }
  if (x.id === 'bk_unit' || x.id === 'bk_topic') { BANK = { ...BANK, unit: +$('#bk_unit').value, topic: x.id === 'bk_topic' ? $('#bk_topic').value : null, editQ: null, editL: null }; render(); }
  if (x.id === 'gb_div' || x.id === 'gb_unit') { GB.div = $('#gb_div').value; GB.unit = $('#gb_unit').value; render(); }
  if ((x.id === 'csvfile' || x.id === 'jfile' || x.id === 'mqfile') && x.files[0]) {
    if (x.files[0].size > 500000) return toast('That file is too big.');
    const txt = await x.files[0].text(); const ta = x.id === 'csvfile' ? $('#csv') : x.id === 'mqfile' ? $('#mq_csv') : $('#code'); ta.value = txt; ta.dispatchEvent(new Event('input', { bubbles: true }));
  }
  if (x.id === 'voice' && !x.checked) { try { speechSynthesis.cancel(); } catch {} }
});
let draftTm = 0;
app.addEventListener('input', e => {
  const f = e.target.closest('#labf'); if (!f) return;
  clearTimeout(draftTm); draftTm = setTimeout(() => { try { localStorage.setItem(LS(f.dataset.id), JSON.stringify({ code: $('#code').value, output: $('#out').value })); } catch {} }, 400);
});
addEventListener('keydown', e => { if (!player || /input|textarea|select/i.test(e.target.tagName)) return; if (e.key === 'ArrowRight') player.go(player.i + 1); if (e.key === 'ArrowLeft') player.go(player.i - 1); });

/* Live countdowns and the quiz timer. */
setInterval(() => {
  const now = serverNow();
  document.querySelectorAll('[data-count]').forEach(el => { el.textContent = dur(+el.dataset.count - now); });
  if (QZ) {
    const left = QZ.deadline - now, el = $('#tleft');
    if (el) { el.textContent = clock(left); $('#timer').classList.toggle('low', left < 60e3); }
    if (left <= 0 && !QZ.ending) { QZ.ending = true; saveQuiz(true).finally(() => submitQuiz(true)); }
  }
}, 1000);
addEventListener('beforeunload', e => { if (QZ && !QZ.ending) { saveQuiz(true); } });

/* ---------- router ---------- */
const notFound = () => '<section class="band"><div class="wrap card"><h1>Page not found</h1><p><a href="#home">Go home</a></p></div></section>';
let renderSeq = 0;
async function render() {
  const seq = ++renderSeq;
  stopPlayer(); stopQuiz(); drawHeader();
  if (!ME) { app.innerHTML = loginView(); $('#lg')?.focus(); return; }
  if (ME.must_change) { app.innerHTML = passwordView(true); return; }
  const fac = ME.role === 'faculty';
  let h = location.hash.slice(1) || (fac ? 'f-schedule' : 'home'), m, html, after = null;
  try {
    if (h === 'password') html = passwordView(false);
    else if (h === 'home' && !fac) html = await homeView();
    else if (h === 'scores' && !fac) html = await scoresView();
    else if ((m = h.match(/^u(\d)$/)) && OUTLINE.units[m[1] - 1]) html = unitView(+m[1]);
    else if ((m = h.match(/^u(\d)-([a-z0-9]+)-(learn|watch|quiz|labs)$/))) { html = await topicView(+m[1], m[2], m[3]); if (m[3] === 'watch') after = async () => startPlayer(await api(`/api/lesson/${m[1]}/${m[2]}`)); }
    else if ((m = h.match(/^p(\d)-([a-z0-9]+)$/))) html = await practiceView(+m[1], m[2]);
    else if ((m = h.match(/^a(\d+)$/)) && !fac) html = await activityView(+m[1]);
    else if (fac && h === 'f-schedule') html = await scheduleView();
    else if (fac && (m = h.match(/^f-act(\d+)$/))) html = await actResultsView(+m[1]);
    else if (fac && (m = h.match(/^f-att(\d+)$/))) html = await attemptView(+m[1]);
    else if (fac && h === 'f-mark') html = await markView();
    else if (fac && h === 'f-bank') html = await bankView();
    else if (fac && h === 'f-grades') html = await gradesView();
    else if (fac && h === 'f-people') html = await peopleView();
    else html = notFound();
  } catch (e) {
    if (!ME) return;
    html = `<section class="band"><div class="wrap card"><h2>Could not load this page</h2><p class="err">${esc(e.message)}</p><p><button type="button" data-act="reload">Try again</button></p></div></section>`;
  }
  if (seq !== renderSeq) { stopQuiz(); return; }
  app.innerHTML = html;
  if (after) after();
  document.title = `${(app.querySelector('h1')?.textContent || 'Java class portal').trim()} · Java class portal`;
}
addEventListener('hashchange', () => { render().then(() => scrollTo(0, 0)); });

const refreshOutline = async () => { OUTLINE = await api('/api/outline'); };
async function boot() {
  const d = await api('/api/me').catch(() => ({}));
  ME = d.user || null;
  if (ME && !ME.must_change) OUTLINE = await api('/api/outline');
  await render();
}
boot();
}
