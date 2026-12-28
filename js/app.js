/* Java learning dashboard: routing, rendering, progress, explainer player, quiz and practice. */
{
const C = window.COURSE;
const $ = s => document.querySelector(s);
const app = $('#app');
const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const val = (x, r) => typeof x === 'function' ? x(r) : x;
const TABS = [['learn', 'Learn'], ['watch', 'Watch'], ['quiz', 'Quiz'], ['practice', 'Practice']];
const GLYPH = { platform: '{ }', types: 'int', control: '?:', arrays: '[ ]', methods: 'f()' };

/* The data files often list the right answer second. For each topic, give every question a target position
   (A, B, C and D in turn, in a fixed shuffled order) and move the right answer there, keeping the other options
   in their written order. Same result on every visit. Questions whose options are all numbers keep their order. */
const seeded = s => () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648;
C.units.forEach(u => u.topics.forEach(t => {
  const qs = t.mcq.filter(q => !q.o.every(o => /^-?[\d.]+$/.test(o)));
  const rnd = seeded([...`${u.n}.${t.id}`].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7) % 2147483648);
  const targets = qs.map((_, k) => k % 4);
  for (let k = targets.length - 1; k > 0; k--) { const j = Math.floor(rnd() * (k + 1)); [targets[k], targets[j]] = [targets[j], targets[k]]; }
  qs.forEach((q, k) => {
    const pos = Math.min(targets[k], q.o.length - 1), right = q.o[q.a], rest = q.o.filter((_, x) => x !== q.a);
    rest.splice(pos, 0, right); q.o = rest; q.a = pos;
  });
}));

/* ---------- saved progress (this browser only) ---------- */
const KEY = 'javadash.v1';
let store = { roll: '', p: {} };
try { store = { ...store, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) {} };
const prog = (u, t) => (store.p[`u${u}.${t}`] ||= { read: false, watched: false, quiz: 0, done: [] });
const pct = (u, t) => {
  const g = prog(u, t.id);
  const q = t.mcq.length ? g.quiz / t.mcq.length : 0, d = t.practice.length ? g.done.length / t.practice.length : 0;
  return Math.round(((g.read ? 1 : 0) + (g.watched ? 1 : 0) + q + d) / 4 * 100);
};
const unitPct = u => { const ts = C.units[u - 1].topics; return ts.length ? Math.round(ts.reduce((s, t) => s + pct(u, t), 0) / ts.length) : 0; };
const K = () => window.CLS;
const rollTxt = () => K()?.myRoll?.() || store.roll;
const roll = () => Math.max(1, parseInt(rollTxt(), 10) || 1);

/* ---------- live session state (kept across a page republish) ---------- */
let quizState = {};          // topicKey -> {qIndex: chosenIndex}
const hot = window.claude?.hot;
hot?.snapshot?.(() => ({ quizState }));

/* ---------- Java syntax highlighting ---------- */
const KW = 'abstract|boolean|break|byte|case|catch|char|class|continue|default|do|double|else|enum|extends|final|finally|float|for|if|implements|import|instanceof|int|interface|long|new|package|private|protected|public|return|short|static|super|switch|this|throw|throws|try|void|while|var|record|true|false|null|String|System|Scanner|Math|Integer|Arrays|StringBuilder|Character|Long|Double';
const PYKW = 'def|return|if|elif|else|for|in|while|import|print|True|False|None|and|or|not|range|len|input|int|str';
const hl = (src, py) => {
  const re = new RegExp(`(${py ? '#.*$' : '\\/\\/.*$|\\/\\*[\\s\\S]*?\\*\\/'})|("(?:\\\\.|[^"\\\\])*"|'(?:\\\\.|[^'\\\\])*')|\\b(${py ? PYKW : KW})\\b|\\b(\\d[\\d_]*(?:\\.\\d+)?[LfFdD]?)\\b`, 'gm');
  let out = '', last = 0;
  src.replace(re, (m, c, s, k, n, i) => {
    out += esc(src.slice(last, i)) + `<span class="${c ? 'hc' : s ? 'hs' : k ? 'hk' : 'hn'}">${esc(m)}</span>`;
    last = i + m.length; return m;
  });
  return out + esc(src.slice(last));
};
const codeBlock = (src, label = 'Java', py = false) =>
  `<div class="cb ${py ? 'py' : ''}"><div class="lbl"><span>${label}</span><button type="button" data-copy>Copy</button></div><pre><code>${hl(src, py)}</code></pre></div>`;
const plainBlock = (src, label, copy) => `<div class="cb"><div class="lbl"><span>${label}</span>${copy ? '<button type="button" data-copy>Copy</button>' : ''}</div><pre><code>${esc(src)}</code></pre></div>`;

/* ---------- header ---------- */
const navUnits = cur => {
  $('#unitnav').innerHTML = C.units.map(u =>
    `<a href="#u${u.n}" class="${u.n === cur ? 'on' : ''} ${u.topics.length ? '' : 'soon'}">Unit ${u.n}</a>`).join('');
};
const rollIn = $('#roll');
rollIn.value = store.roll || '';
rollIn.addEventListener('input', () => { store.roll = rollIn.value; save(); if (/practice$/.test(location.hash)) render(); });

/* ---------- unit overview ---------- */
const unitView = n => {
  const u = C.units[n - 1];
  if (!u.topics.length) return `<section class="band"><div class="wrap card soonbox">
      <p class="kick">Unit ${n} · ${esc(u.co)} · ${u.weight}% weightage</p><h1>${esc(u.title)}</h1>
      <p class="lede" style="margin:14px auto">${esc(u.goal)}</p><p><b>Coming soon.</b> Finish Unit I first.</p>
      <a class="btn pri" href="#u1">Go to Unit I</a></div></section>`;
  const nextIdx = u.topics.findIndex(t => pct(n, t) < 100);
  return `
  <section class="band hero"><div class="wrap">
    <div class="top"><div>
      <p class="kick">Unit ${['I', 'II', 'III', 'IV', 'V'][n - 1]} · ${esc(u.co)} · Theory ${u.theory} · Lab ${u.lab}</p>
      <h1>${esc(u.title)}</h1>
      <p class="lede">${esc(u.goal)} Pick a station to start. Each one has notes, an animated explainer, a quiz and lab exercises.</p>
    </div><div class="big">${unitPct(n)}%<small>of Unit ${n} complete</small></div></div>
    <ol class="route" style="--n:${u.topics.length}">${u.topics.map((t, i) => `
      <li>${i === nextIdx ? '<span class="here">Next stop</span>' : ''}<a href="#u${n}-${t.id}-learn">
        <span class="stn" style="--p:${pct(n, t)}"><span>${esc(t.glyph || GLYPH[t.id] || i + 1)}</span></span>
        <span><span class="nm">${esc(t.title)}</span><br><span class="pc">${pct(n, t)}% done</span></span></a></li>`).join('')}
    </ol>
  </div></section>
  <section class="band" style="padding-top:8px"><div class="wrap grid">${u.topics.map((t, i) => topicCard(n, t, i)).join('')}</div></section>
  <section class="band facts"><div class="wrap">
    <div class="grid">
      <div><div class="v">${u.topics.length} topics</div><div class="k">from the syllabus, in teaching order</div></div>
      <div><div class="v">${u.topics.reduce((s, t) => s + t.mcq.length, 0)} MCQs</div><div class="k">instant feedback with reasons</div></div>
      <div><div class="v">${u.topics.reduce((s, t) => s + t.practice.length, 0)} lab tasks</div><div class="k">real-world scenarios, roll-based values</div></div>
      <div><div class="v">${u.weight}%</div><div class="k">of the exam weightage · 8 theory + 8 lab sessions</div></div>
    </div>
    ${u.india ? `<p class="india"><b>Why it matters in India.</b> ${esc(u.india)}</p>` : ''}
  </div></section>
  <section class="band"><div class="wrap"><h2 style="margin-bottom:16px">All units</h2><div class="ulist">${C.units.map(x => `
    <a class="urow" href="#u${x.n}"><span class="un">${x.n}</span><span><b>${esc(x.title)}</b><br><small>${esc(x.co)} · ${x.weight}% weightage</small></span>
    <span class="chip ${x.topics.length ? 'ok' : ''}">${x.topics.length ? unitPct(x.n) + '% done' : 'Coming soon'}</span></a>`).join('')}</div></div></section>`;
};
const topicCard = (n, t, i) => {
  const g = prog(n, t.id);
  return `<article class="card tcard"><span class="n">Topic ${i + 1} · ${esc(t.sessions)}</span><h3>${esc(t.title)}</h3><p>${esc(t.short)}</p>
    <div class="chips"><span class="chip ${g.read ? 'ok' : ''}">${g.read ? '✓ ' : ''}Notes</span><span class="chip ${g.watched ? 'ok' : ''}">${g.watched ? '✓ ' : ''}Explainer</span>
    <span class="chip ${g.quiz === t.mcq.length ? 'ok' : ''}">Quiz best ${g.quiz}/${t.mcq.length}</span><span class="chip ${g.done.length === t.practice.length ? 'ok' : ''}">Lab ${g.done.length}/${t.practice.length}</span></div>
    <div class="bar" aria-label="${pct(n, t)}% done"><i style="width:${pct(n, t)}%"></i></div>
    <div><a class="btn pri" href="#u${n}-${t.id}-learn">${pct(n, t) ? 'Continue' : 'Start'}</a></div></article>`;
};

/* ---------- topic page ---------- */
const topicView = (n, t, tab) => {
  const u = C.units[n - 1], i = u.topics.indexOf(t), g = prog(n, t.id);
  const ticks = { learn: g.read, watch: g.watched, quiz: g.quiz === t.mcq.length, practice: g.done.length === t.practice.length };
  const prev = u.topics[i - 1], next = u.topics[i + 1];
  return `<section class="band"><div class="wrap tlayout">
    <nav class="side" aria-label="Topics"><a class="back" href="#u${n}">← Unit ${n} route map</a>${u.topics.map(x =>
      `<a href="#u${n}-${x.id}-${tab}" class="${x === t ? 'on' : ''}"><span class="dot" style="--p:${pct(n, x)}"></span>${esc(x.title)}</a>`).join('')}</nav>
    <div>
      <div class="thead"><span class="meta">Unit ${n} · Topic ${i + 1} of ${u.topics.length} · ${esc(t.sessions)}</span>
        <h1>${esc(t.title)}</h1><p class="lede" style="margin:0">${esc(t.short)}</p>
        <div class="analogy"><b>Remember it like this:</b> ${esc(t.analogy)}</div></div>
      <nav class="tabs" aria-label="Sections">${TABS.map(([k, l]) =>
        `<a href="#u${n}-${t.id}-${k}" class="${k === tab ? 'on' : ''}" ${k === tab ? 'aria-current="page"' : ''}>${l}${ticks[k] ? ' <span class="tick">✓</span>' : ''}</a>`).join('')}</nav>
      <div id="pane">${({ learn, watch, quiz, practice })[tab](n, t)}</div>
      <div class="pager">${prev ? `<a class="btn" href="#u${n}-${prev.id}-learn">← ${esc(prev.title)}</a>` : `<a class="btn" href="#u${n}">← Route map</a>`}
        ${next ? `<a class="btn pri" href="#u${n}-${next.id}-learn">${esc(next.title)} →</a>` : `<a class="btn pri" href="#u${n}">Back to the route map</a>`}</div>
    </div></div></section>`;
};

const learn = (n, t) => t.notes.map(x => `<article class="card note"><h3>${esc(x.h)}</h3>${x.b}
    ${x.py && x.java ? `<div class="pair">${codeBlock(x.py, 'Python (you know this)', true)}${codeBlock(x.java, 'Java')}</div>` : x.java ? codeBlock(x.java) : ''}
    ${x.pre ? plainBlock(x.pre, 'Diagram (text sketch)') : ''}${x.xml ? plainBlock(x.xml, 'pom.xml', true) : ''}${x.after || ''}</article>`).join('') +
  `<div class="card done-row"><label class="check"><input type="checkbox" id="read-${t.id}" data-read ${prog(n, t.id).read ? 'checked' : ''}> I have read these notes</label>
   <a class="btn pri" href="#u${n}-${t.id}-watch">Next: watch the explainer</a></div>`;

const watch = (n, t) => `<div class="player" id="player">
    <div class="stage" id="stage"></div>
    <div class="dots" id="dots">${t.clip.scenes.map((_, i) => `<button type="button" aria-label="Scene ${i + 1}" data-go="${i}"></button>`).join('')}</div>
    <p class="cap" id="cap" aria-live="polite"></p>
    <div class="ctrl"><button type="button" id="pv" aria-label="Previous scene">◀</button><button type="button" class="pri" id="pp">▶ Play</button>
      <button type="button" id="nx" aria-label="Next scene">▶▶</button><button type="button" id="rp">Replay scene</button><span class="sp"></span>
      ${'speechSynthesis' in window ? '<label class="check"><input type="checkbox" id="voice"> Read captions aloud</label>' : ''}<span class="small" id="sc"></span></div>
  </div>
  <p class="small" style="margin-top:10px">${esc(t.clip.title)} · ${t.clip.scenes.length} short scenes. Play it in class, pause on any scene, or step through with the arrows.</p>
  <div class="card links"><h3>Want more? Recommended videos and reading from the syllabus</h3>${t.links.map(l => `<a href="${esc(l.u)}" target="_blank" rel="noopener">${esc(l.t)} ↗</a>`).join('')}</div>`;

const quiz = (n, t) => {
  if (K()?.isStudent()) return K().quizView(n, t);
  const key = `${n}.${t.id}`, st = quizState[key] ||= {};
  const answered = Object.keys(st).length, right = t.mcq.filter((q, i) => st[i] === q.a).length;
  return `<div class="qhead"><div class="score">${right} / ${t.mcq.length} <small>correct · ${answered} answered · best ${prog(n, t.id).quiz}</small></div>
    <button type="button" data-reset>Try again</button></div>
    <div class="bar" style="margin-bottom:16px"><i style="width:${answered / t.mcq.length * 100}%"></i></div>` +
    t.mcq.map((q, i) => {
      const ch = st[i], done = ch != null;
      return `<article class="card q"><div class="qn">Question ${i + 1}</div><div class="qt">${q.q}</div>${q.code ? codeBlock(q.code) : ''}
      <div class="opts">${q.o.map((o, j) => `<button type="button" class="opt ${done && j === q.a ? 'right' : ''} ${done && j === ch && ch !== q.a ? 'wrong' : ''}" data-q="${i}" data-o="${j}" ${done ? 'disabled' : ''}><b>${'ABCD'[j]}</b><span>${o}</span></button>`).join('')}</div>
      ${done ? `<div class="why ${ch === q.a ? 'right' : 'wrong'}"><strong>${ch === q.a ? 'Correct.' : 'Not quite.'}</strong>${q.why}</div>` : ''}</article>`;
    }).join('') +
    (answered === t.mcq.length ? `<div class="card done-row"><b>Quiz finished: ${right} of ${t.mcq.length}.</b> ${right === t.mcq.length ? 'Full marks!' : 'Read the reasons above, then try again.'}
      <a class="btn pri" href="#u${n}-${t.id}-practice">Next: lab practice</a></div>` : '');
};

const practice = (n, t) => {
  const r = roll(), g = prog(n, t.id);
  const stu = K()?.isStudent();
  return (stu ? K().rollBox() : '') + `<p class="small">${rollTxt() ? `Numbers below are made for roll no. ${esc(r)}.` : stu ? 'Showing roll no. 1 until you save your roll number.' : 'Type your roll number at the top to get your own numbers. Showing roll no. 1.'} Shop names, rates and amounts are sample values for practice. Expected output leaves out input prompts.</p>` +
    t.practice.map((p, i) => `<article class="card ex">
      <div class="top"><span class="lvl ${p.level}">${p.level}</span><span class="chip">${esc(p.lab)}</span></div>
      <h3>${i + 1}. ${esc(p.title)}</h3>
      <div class="scn"><b>Real-world scenario</b>${esc(val(p.scenario, r))}</div>
      <b>Your task</b><ol>${p.task.map(s => `<li>${s}</li>`).join('')}</ol>
      ${p.starter ? codeBlock(p.starter, /^#/.test(p.starter) ? 'Given code (Python)' : 'Starter code', /^#/.test(p.starter)) : ''}
      ${p.files ? Object.entries(p.files).map(([f, c]) => plainBlock(c, 'File: ' + f, true)).join('') : ''}
      <div class="io">${p.input ? plainBlock(val(p.input, r), 'Sample input') : ''}${plainBlock(val(p.output, r), 'Expected output')}</div>
      ${p.eclipse ? `<details><summary>Do it in Eclipse</summary><ol>${p.eclipse.map(s => `<li>${s}</li>`).join('')}</ol></details>` : ''}
      <details><summary>Hints (${p.hints.length})</summary>${p.hints.map((h, k) => `<p class="hint"><b>Hint ${k + 1}.</b> ${h}</p>`).join('')}</details>
      ${stu ? K().solutionGate(n, t, i) : ''}<details ${stu && !K().solutionOpen(n, t, i) ? 'hidden' : ''}><summary>Show solution</summary>${codeBlock(p.solution, 'Solution')}<p class="small">Try it yourself first. ${n === 1 ? 'In P-01 to P-08 all code is typed by hand, no AI.' : n === 5 ? 'P-29 to P-36 are AI-first: AI may draft the code, but you must review it, test it and defend every line in the viva.' : 'AI is allowed as a pair programmer from P-09, but explain every line it writes.'}</p></details>
      ${stu ? K().labBox(n, t, i, p) : `<div class="done-row"><label class="check"><input type="checkbox" id="done-${t.id}-${i}" data-done="${i}" ${g.done.includes(i) ? 'checked' : ''}> I solved this and my output matches</label></div>`}
    </article>`).join('');
};

/* ---------- explainer player ---------- */
let player = null;
const stopPlayer = () => { if (player) { clearTimeout(player.tm); try { speechSynthesis.cancel(); } catch (e) {} player = null; } };
const startPlayer = (n, t) => {
  stopPlayer();
  const P = player = { i: 0, playing: false, tm: 0, seen: new Set() };
  const sc = t.clip.scenes, stage = $('#stage'), cap = $('#cap'), pp = $('#pp'), voice = $('#voice');
  const show = (i, auto) => {
    clearTimeout(P.tm); try { speechSynthesis.cancel(); } catch (e) {}
    P.i = Math.max(0, Math.min(sc.length - 1, i)); P.seen.add(P.i);
    stage.innerHTML = sc[P.i].art;
    cap.textContent = sc[P.i].cap;
    $('#sc').textContent = `Scene ${P.i + 1} of ${sc.length}`;
    document.querySelectorAll('#dots button').forEach((b, k) => b.className = k === P.i ? 'on' : P.seen.has(k) ? 'seen' : '');
    if (P.seen.size === sc.length && !prog(n, t.id).watched) { prog(n, t.id).watched = true; save(); }
    if (!stage.querySelector('.startover') && !P.playing && !P.started) stage.insertAdjacentHTML('beforeend', '<button type="button" class="startover" id="big"><span>▶ Play explainer</span></button>');
    if (P.playing) schedule();
  };
  const schedule = () => {
    const words = sc[P.i].cap.split(/\s+/).length, ms = Math.max(6500, words * 420);
    const advance = () => { if (P.i < sc.length - 1) show(P.i + 1); else setPlaying(false); };
    if (voice?.checked) {
      try {
        const u = new SpeechSynthesisUtterance(sc[P.i].cap); u.lang = 'en-IN'; u.rate = .95;
        u.onend = () => { if (player === P && P.playing) P.tm = setTimeout(advance, 900); };
        speechSynthesis.speak(u); return;
      } catch (e) {}
    }
    P.tm = setTimeout(advance, ms);
  };
  const setPlaying = on => {
    P.playing = on; P.started = true; pp.textContent = on ? '❚❚ Pause' : '▶ Play';
    clearTimeout(P.tm); try { speechSynthesis.cancel(); } catch (e) {}
    if (on) { if (P.i === sc.length - 1 && P.seen.size > 1) show(0); else show(P.i); }
  };
  P.toggle = () => setPlaying(!P.playing);
  P.go = i => { P.started = true; show(i); };
  P.replay = () => { P.started = true; show(P.i); };
  show(0);
};

/* ---------- router ---------- */
let cur = { n: 1 };
const render = () => {
  stopPlayer();
  const h = location.hash.slice(1) || 'u1';
  if (h === 'scores' || h === 'faculty') {
    cur = { n: cur.n || 1 }; navUnits(0);
    app.innerHTML = K() ? K().page(h) : '<section class="band"><div class="wrap card">Loading…</div></section>';
    document.title = (h === 'scores' ? 'My scores' : 'Gradebook') + ' · Java learning dashboard';
    return;
  }
  const m = h.match(/^u(\d)(?:-([a-z]+)-(learn|watch|quiz|practice))?$/);
  let n = m ? +m[1] : 1; if (!C.units[n - 1]) n = 1;
  const t = m && m[2] ? C.units[n - 1].topics.find(x => x.id === m[2]) : null;
  cur = { n, t, tab: m && m[3] };
  navUnits(n);
  app.innerHTML = t ? topicView(n, t, cur.tab) : unitView(n);
  if (t && cur.tab === 'watch') startPlayer(n, t);
  document.title = t ? `${t.title} · Java learning dashboard` : 'Java learning dashboard';
};
addEventListener('hashchange', () => { render(); scrollTo(0, 0); });

/* ---------- events ---------- */
app.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const { n, t } = cur;
  if (b.dataset.copy != null) {
    const txt = b.closest('.cb').querySelector('pre').innerText;
    navigator.clipboard?.writeText(txt).then(() => { b.textContent = 'Copied'; setTimeout(() => b.textContent = 'Copy', 1400); }, () => { b.textContent = 'Select and copy'; });
  } else if (b.dataset.q != null) {
    const key = `${n}.${t.id}`, st = quizState[key] ||= {};
    st[b.dataset.q] = +b.dataset.o;
    const right = t.mcq.filter((q, i) => st[i] === q.a).length;
    if (Object.keys(st).length === t.mcq.length && right > prog(n, t.id).quiz) { prog(n, t.id).quiz = right; save(); }
    const y = scrollY; $('#pane').innerHTML = quiz(n, t); scrollTo(0, y);
  } else if (b.dataset.reset != null) {
    quizState[`${n}.${t.id}`] = {}; $('#pane').innerHTML = quiz(n, t); $('#pane').scrollIntoView();
  } else if (player) {
    if (b.id === 'pp' || b.id === 'big') player.toggle();
    else if (b.id === 'nx') player.go(player.i + 1);
    else if (b.id === 'pv') player.go(player.i - 1);
    else if (b.id === 'rp') player.replay();
    else if (b.dataset.go != null) player.go(+b.dataset.go);
  }
});
app.addEventListener('change', e => {
  const x = e.target, { n, t } = cur; if (!t) return;
  if (x.dataset.read != null) { prog(n, t.id).read = x.checked; save(); }
  if (x.dataset.done != null) {
    const g = prog(n, t.id), i = +x.dataset.done;
    g.done = x.checked ? [...new Set([...g.done, i])] : g.done.filter(k => k !== i); save();
  }
  if (x.id === 'voice' && !x.checked) { try { speechSynthesis.cancel(); } catch (e) {} }
});
addEventListener('keydown', e => {
  if (!player || /input|textarea/i.test(e.target.tagName)) return;
  if (e.key === 'ArrowRight') player.go(player.i + 1);
  if (e.key === 'ArrowLeft') player.go(player.i - 1);
});

window.APP = { C, esc, codeBlock, plainBlock, val, render, cur: () => cur, prog, save };
const boot = d => { if (d?.quizState) quizState = d.quizState; render(); };
hot?.ready ? hot.ready(boot) : boot(hot?.data ?? {});
}
