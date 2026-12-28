/* End-to-end API tests on a throwaway in-memory database. Run: npm test */
'use strict';
process.env.LOCAL_DB_DIR = ':memory:';
process.env.ADMIN_LOGIN = 'admin'; process.env.ADMIN_PASSWORD = 'admin-pass-1';
delete process.env.DATABASE_URL;
const test = require('node:test');
const assert = require('node:assert/strict');
const http = require('node:http');
const { handler } = require('../lib/api');
const K = require('../lib/course');

let base;
const server = http.createServer(handler);
test.before(() => new Promise(ok => server.listen(0, () => { base = `http://127.0.0.1:${server.address().port}`; ok(); })));
test.after(() => server.close());

const client = () => {
  let cookie = '';
  const call = async (method, path, body) => {
    const r = await fetch(base + path, { method, headers: { 'X-Requested-With': 'fetch', 'Content-Type': 'application/json', cookie }, body: body ? JSON.stringify(body) : undefined });
    const sc = r.headers.get('set-cookie'); if (sc) cookie = sc.split(';')[0];
    return { status: r.status, body: await r.json() };
  };
  return { get: p => call('GET', p), post: (p, b) => call('POST', p, b || {}), put: (p, b) => call('PUT', p, b), patch: (p, b) => call('PATCH', p, b), del: p => call('DELETE', p) };
};
const fac = client(), stu = client(), stuB = client();
const H = 3600e3, now = () => Date.now();

test('first admin signs in and must change the password', async () => {
  assert.equal((await fac.post('/api/login', { login: 'admin', password: 'wrong' })).status, 401);
  assert.equal((await fac.post('/api/login', { login: 'ADMIN', password: 'admin-pass-1' })).status, 200);
  assert.equal((await fac.get('/api/f/activities')).status, 403);
  assert.equal((await fac.post('/api/password', { old: 'admin-pass-1', new: 'short' })).status, 400);
  assert.equal((await fac.post('/api/password', { old: 'admin-pass-1', new: 'a-better-password' })).status, 200);
  assert.equal((await fac.get('/api/f/activities')).status, 200);
});

test('requests without the fetch header are blocked (CSRF guard)', async () => {
  const r = await fetch(base + '/api/login', { method: 'POST', body: '{}' });
  assert.equal(r.status, 403);
});

let pwA, pwB;
test('faculty imports students from CSV', async () => {
  const r = await fac.post('/api/f/students/import', { csv: 'Enrollment No,Name,Roll No,Division\n24IT001,"Shah, Aarav",7,A\n24IT002,Diya,8,b\nbad row,,x,\n' });
  assert.equal(r.status, 200);
  assert.equal(r.body.created.length, 2); assert.equal(r.body.errors.length, 1);
  pwA = r.body.created[0].password; pwB = r.body.created[1].password;
  assert.equal(r.body.created[0].name, 'Shah, Aarav');
  const again = await fac.post('/api/f/students/import', { csv: 'login,roll,division\n24it001,7,A' });
  assert.equal(again.body.updated.length, 1);
});

test('students sign in, set passwords, and cannot reach faculty routes', async () => {
  assert.equal((await stu.post('/api/login', { login: '24it001', password: pwA })).status, 200);
  assert.equal((await stu.post('/api/password', { old: pwA, new: 'student-pass-1' })).status, 200);
  assert.equal((await stuB.post('/api/login', { login: '24it002', password: pwB })).status, 200);
  assert.equal((await stuB.post('/api/password', { old: pwB, new: 'student-pass-2' })).status, 200);
  assert.equal((await stu.get('/api/f/gradebook')).status, 403);
  const me = (await stu.get('/api/me')).body.user;
  assert.equal(me.roll, 7); assert.equal(me.division, 'A');
});

test('content has no answers or solutions for students', async () => {
  const t = (await stu.get('/api/topic/1/platform')).body;
  assert.equal(t.labs.length, K.topicOf(1, 'platform').practice.length);
  assert.ok(t.labs.every(l => l.solution === null));
  assert.match(t.labs[1].scenario, /lucky number is 8/);        // roll 7 -> 7 % 9 + 1
  assert.equal((await stu.get('/api/practice/1/platform')).status, 403);
  const L = (await stu.get('/api/lesson/1/platform')).body;
  assert.ok(L.notes.length && L.clip.scenes.length);
});

let quizId, labId, upcomingId, divBId;
test('faculty schedules activities with validation', async () => {
  assert.equal((await fac.post('/api/f/activities', { kind: 'quiz', unit: 1, items: [{ topic: 'platform' }], opens_at: now() + H, closes_at: now() })).status, 400);
  assert.equal((await fac.post('/api/f/activities', { kind: 'quiz', unit: 1, items: [{ topic: 'nope' }], opens_at: now(), closes_at: now() + H })).status, 400);
  let r = await fac.post('/api/f/activities', { kind: 'quiz', unit: 1, items: [{ topic: 'platform' }], opens_at: now() - 1000, closes_at: now() + H, duration_min: 10 });
  quizId = r.body.ids[0];
  r = await fac.post('/api/f/activities', { kind: 'lab', unit: 1, items: [{ topic: 'platform', item: 1 }], opens_at: now() - 1000, closes_at: now() + H, max_marks: 10 });
  labId = r.body.ids[0];
  r = await fac.post('/api/f/activities', { kind: 'quiz', unit: 1, items: [{ topic: 'types' }], opens_at: now() + H, closes_at: now() + 2 * H });
  upcomingId = r.body.ids[0];
  r = await fac.post('/api/f/activities', { kind: 'quiz', unit: 1, items: [{ topic: 'control' }], opens_at: now() - 1000, closes_at: now() + H, division: 'b' });
  divBId = r.body.ids[0];
});

test('division filter: only division B sees the B quiz', async () => {
  const a = (await stu.get('/api/tasks')).body.activities.map(x => x.id);
  const b = (await stuB.get('/api/tasks')).body.activities.map(x => x.id);
  assert.ok(!a.includes(divBId)); assert.ok(b.includes(divBId));
  assert.equal((await stu.get(`/api/activities/${divBId}`)).status, 404);
});

test('upcoming quiz cannot be started', async () => {
  assert.equal((await stu.post(`/api/activities/${upcomingId}/start`)).status, 403);
});

test('quiz: start, paper without answers, autosave, submit, scored once', async () => {
  assert.equal((await stu.put(`/api/activities/${quizId}/answers`, { answers: { 0: 1 } })).status, 400);
  assert.equal((await stu.post(`/api/activities/${quizId}/start`)).status, 200);
  const d = (await stu.get(`/api/activities/${quizId}`)).body;
  assert.equal(d.paper.questions.length, 10);
  assert.ok(d.paper.questions.every(q => q.a === undefined && q.why === undefined));
  assert.ok(d.attempt.deadline <= now() + 10 * 60e3 + 1000);
  const T = K.topicOf(1, 'platform');
  const ans = Object.fromEntries(T.mcq.map((q, i) => [i, i < 7 ? q.a : (q.a + 1) % q.o.length]));
  assert.equal((await stu.put(`/api/activities/${quizId}/answers`, { answers: ans })).status, 200);
  const s = await stu.post(`/api/activities/${quizId}/submit`, {});
  assert.equal(s.body.score, 7);
  assert.equal((await stu.post(`/api/activities/${quizId}/submit`, { answers: {} })).status, 409);
  const after = (await stu.get(`/api/activities/${quizId}`)).body;
  assert.equal(after.attempt.score, 7);
  assert.equal(after.paper, undefined);       // still open: no review yet
});

test('lab: submit while open, faculty marks, resubmit blocked after marking', async () => {
  assert.equal((await stu.post(`/api/activities/${labId}/submit`, { code: '' })).status, 400);
  assert.equal((await stu.post(`/api/activities/${labId}/submit`, { code: 'class A {}', output: 'x' })).status, 200);
  assert.equal((await stu.post(`/api/activities/${labId}/submit`, { code: 'class B {}', output: 'y' })).status, 200);
  const qd = (await fac.get('/api/f/queue')).body.rows;
  assert.equal(qd.length, 1);
  const att = (await fac.get(`/api/f/attempts/${qd[0].id}`)).body;
  assert.equal(att.attempt.code, 'class B {}');
  assert.match(att.key.output, /Lucky no: 8/);
  assert.equal((await fac.post(`/api/f/attempts/${qd[0].id}/mark`, { score: 11 })).status, 400);
  assert.equal((await fac.post(`/api/f/attempts/${qd[0].id}/mark`, { score: 8.5, feedback: 'Good, <b>tidy</b>' })).status, 200);
  assert.equal((await stu.post(`/api/activities/${labId}/submit`, { code: 'class C {}' })).status, 409);
  const tasks = (await stu.get('/api/tasks')).body;
  assert.equal(tasks.total.earned, 15.5); assert.equal(tasks.total.max, 20);
});

test('closing releases review: answers, practice and solution', async () => {
  assert.equal((await fac.patch(`/api/f/activities/${quizId}`, { opens_at: now() - 2 * H, closes_at: now() - 1000 })).status, 200);
  assert.equal((await fac.patch(`/api/f/activities/${labId}`, { opens_at: now() - 2 * H, closes_at: now() - 1000 })).status, 200);
  const d = (await stu.get(`/api/activities/${quizId}`)).body;
  assert.ok(d.paper.questions.every(q => typeof q.a === 'number' && q.why));
  assert.equal((await stu.get('/api/practice/1/platform')).status, 200);
  const t = (await stu.get('/api/topic/1/platform')).body;
  assert.ok(t.labs[1].solution); assert.equal(t.labs[0].solution, null);
  assert.equal((await stu.post(`/api/activities/${labId}/submit`, { code: 'late' })).status, 403);
});

test('time limit: an unsubmitted quiz is auto-marked after its deadline', async () => {
  const r = await fac.post('/api/f/activities', { kind: 'quiz', unit: 2, items: [{ topic: 'classes' }], opens_at: now() - 1000, closes_at: now() + H, duration_min: 5 });
  const id = r.body.ids[0];
  await stuB.post(`/api/activities/${id}/start`);
  const T = K.topicOf(2, 'classes');
  await stuB.put(`/api/activities/${id}/answers`, { answers: { 0: T.mcq[0].a, 1: T.mcq[1].a } });
  // Faculty shortens the window so the deadline is long past.
  await fac.patch(`/api/f/activities/${id}`, { opens_at: now() - 2 * H, closes_at: now() - 60e3 });
  assert.equal((await stuB.put(`/api/activities/${id}/answers`, { answers: {} })).status, 409);
  const d = (await stuB.get(`/api/activities/${id}`)).body;
  assert.equal(d.attempt.score, 2); assert.ok(d.attempt.submitted_at);
});

test('gradebook, retake and password reset', async () => {
  const g = (await fac.get('/api/f/gradebook')).body;
  assert.equal(g.students.length, 2); assert.ok(g.attempts.length >= 3);
  const res = (await fac.get(`/api/f/activities/${divBId}/results`)).body;
  assert.equal(res.rows.length, 1);
  const users = (await fac.get('/api/f/users')).body.users, s = users.find(u => u.login === '24it001');
  const pr = await fac.post(`/api/f/users/${s.id}/reset`);
  assert.equal(pr.status, 200);
  assert.equal((await stu.get('/api/tasks')).status, 401);       // old session ended
});

test('question bank: faculty MCQs and labs flow into quizzes, practice and labs', async () => {
  assert.equal((await stuB.post('/api/f/mcq', {})).status, 403);
  assert.equal((await fac.post('/api/f/mcq', { unit: 1, topic: 'arrays', q: 'Q?', options: ['x', 'x'], answer: 0 })).status, 400);
  const m1 = await fac.post('/api/f/mcq', { unit: 1, topic: 'arrays', q: 'Index of the first element? <script>', options: ['0', '1'], answer: 0, why: 'Arrays start at `0`.' });
  assert.equal(m1.status, 200);
  const imp = await fac.post('/api/f/mcq/import', { unit: 1, topic: 'arrays', csv: 'question,a,b,c,d,answer,why\nLength field?,len,length,size(),count,B,"It is a field, not a method"\nbroken,only one\n' });
  assert.equal(imp.body.added, 1); assert.equal(imp.body.errors.length, 1);
  const bank = (await fac.get('/api/f/bank/1/arrays')).body;
  assert.equal(bank.mcq.length, 2); assert.equal(bank.mcq[1].why, 'It is a field, not a method');
  // A quiz made only of faculty questions
  const r = await fac.post('/api/f/activities', { kind: 'quiz', unit: 1, items: [{ topic: 'arrays' }], source: 'custom', opens_at: now() - 1000, closes_at: now() + H });
  const id = r.body.ids[0];
  await stuB.post(`/api/activities/${id}/start`);
  const d = (await stuB.get(`/api/activities/${id}`)).body;
  assert.equal(d.paper.count, 2);
  assert.ok(d.paper.questions.every(q => /^c\d+$/.test(q.id) && q.a === undefined));
  assert.ok(d.paper.questions.some(q => q.q.includes('&lt;script&gt;')));
  const ans = Object.fromEntries(d.paper.questions.map(q => [q.id, q.q.startsWith('Index') ? 0 : 0]));
  assert.equal((await stuB.post(`/api/activities/${id}/submit`, { answers: ans })).body.score, 1);
  assert.equal((await fac.del(`/api/f/mcq/${m1.body.id}`)).status, 409);       // used in a quiz
  // Built-in + faculty questions together
  const all = await fac.post('/api/f/activities', { kind: 'quiz', unit: 1, items: [{ topic: 'arrays' }], opens_at: now() + H, closes_at: now() + 2 * H });
  assert.equal((await fac.get('/api/f/activities')).body.activities.find(a => a.id === all.body.ids[0]).max_marks, 12);
  // Faculty lab with roll formulas
  assert.equal((await fac.post('/api/f/lab', { unit: 1, topic: 'arrays', title: 'x' })).status, 400);
  const lab = await fac.post('/api/f/lab', { unit: 1, topic: 'arrays', title: 'Marks list', level: 'Easy', scenario: 'Store {roll} marks, total {r * 10 + 5}.', task: 'Make an array\nPrint total', output: 'Total: {r * 10 + 5}', solution: 'class M {}' });
  const item = -lab.body.id;
  const T = (await stuB.get('/api/topic/1/arrays')).body;
  const mine = T.labs.find(l => l.item === item);
  assert.equal(mine.scenario, 'Store 8 marks, total 85.'); assert.equal(mine.output, 'Total: 85'); assert.equal(mine.solution, null);
  assert.equal(T.quiz.count, 12);
  const la = await fac.post('/api/f/activities', { kind: 'lab', unit: 1, items: [{ topic: 'arrays', item }], opens_at: now() - 1000, closes_at: now() + H });
  assert.equal((await stuB.post(`/api/activities/${la.body.ids[0]}/submit`, { code: 'class M {}', output: 'Total: 85' })).status, 200);
  const qd = (await fac.get('/api/f/queue')).body.rows.find(x => x.activity_id === la.body.ids[0]);
  assert.equal((await fac.get(`/api/f/attempts/${qd.id}`)).body.key.output, 'Total: 85');
  assert.equal((await fac.del(`/api/f/lab/${lab.body.id}`)).status, 409);
  const outline = (await stuB.get('/api/outline')).body;
  assert.ok(outline.units[0].topics.find(t => t.id === 'arrays').labs.some(l => l.item === item));
});

test('login lockout after repeated failures', async () => {
  const c = client();
  for (let i = 0; i < 8; i++) await c.post('/api/login', { login: '24it002', password: 'nope' });
  assert.equal((await c.post('/api/login', { login: '24it002', password: 'student-pass-2' })).status, 429);
});
