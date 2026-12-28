/* Fills an empty database with demo accounts and activities so the app can be tried at once.
   Runs against DATABASE_URL if set, else the local embedded database. Does nothing if any student exists. */
'use strict';
const { q, one, db } = require('../lib/db');
const A = require('../lib/auth');
const K = require('../lib/course');

(async () => {
  if (await one(`SELECT 1 FROM users WHERE role = 'student' LIMIT 1`)) { console.log('Demo data already there.'); (await db()).end?.(); return; }
  const now = Date.now(), H = 3600e3, D = 24 * H;
  const fpw = await A.hashPassword('faculty123'), spw = await A.hashPassword('student123');
  await q(`INSERT INTO users (role, login, name, pass_hash, must_change, is_admin, created_at) VALUES ('faculty','faculty','Demo Faculty',$1,FALSE,TRUE,$2) ON CONFLICT (login) DO NOTHING`, [fpw, now]);
  const fac = (await one(`SELECT id FROM users WHERE login = 'faculty'`)).id;
  const names = ['Aarav Shah', 'Diya Patel', 'Kabir Mehta', 'Isha Desai', 'Vivaan Joshi', 'Anaya Trivedi'];
  const ids = [];
  for (const [i, name] of names.entries()) {
    const r = await one(`INSERT INTO users (role, login, name, roll, division, pass_hash, must_change, created_at) VALUES ('student',$1,$2,$3,$4,$5,FALSE,$6) RETURNING id`,
      [`s0${i + 1}`, name, i + 1, i < 4 ? 'A' : 'B', spw, now]);
    ids.push(r.id);
  }
  const act = async (kind, unit, topic, item, opens, closes, dur, max) => (await one(`INSERT INTO activities (kind, unit, topic, item, title, division, opens_at, closes_at, duration_min, max_marks, show_review, created_by, created_at)
    VALUES ($1,$2,$3,$4,$5,'',$6,$7,$8,$9,TRUE,$10,$11) RETURNING id`, [kind, unit, topic, item, `${kind === 'quiz' ? 'Quiz' : 'Lab'}: ${kind === 'quiz' ? K.topicOf(unit, topic).title : K.topicOf(unit, topic).practice[item].title}`, opens, closes, dur, max, fac, now])).id;

  const closedQuiz = await act('quiz', 1, 'platform', null, now - 3 * D, now - 2 * D, 15, 10);
  await act('quiz', 1, 'types', null, now - H, now + 2 * H, 15, 10);
  await act('quiz', 1, 'control', null, now + D, now + D + H, 20, 10);
  const lab = await act('lab', 1, 'platform', 1, now - D, now + 5 * D, null, 10);
  await act('lab', 1, 'types', 0, now + 2 * D, now + 9 * D, null, 10);

  /* Some finished quiz attempts (answers picked so scores vary) and two lab submissions waiting for marks. */
  const t = K.topicOf(1, 'platform');
  for (const [k, uid] of ids.slice(0, 5).entries()) {
    const ans = Object.fromEntries(t.mcq.map((q, i) => [i, (i + k) % 3 === 0 ? (q.a + 1) % q.o.length : q.a]));
    await q(`INSERT INTO attempts (activity_id, user_id, started_at, deadline, submitted_at, answers, score) VALUES ($1,$2,$3,$4,$5,$6,$7)`,
      [closedQuiz, uid, now - 3 * D + k * 60e3, now - 3 * D + 15 * 60e3, now - 3 * D + 12 * 60e3, JSON.stringify(ans), K.markFrom(K.builtinQs(1, 'platform'), ans)]);
  }
  const sol = K.topicOf(1, 'platform').practice[1].solution;
  for (const uid of ids.slice(1, 3)) await q(`INSERT INTO attempts (activity_id, user_id, started_at, deadline, submitted_at, code, output) VALUES ($1,$2,$3,$4,$3,$5,$6)`,
    [lab, uid, now - 3 * H, now + 5 * D, sol, 'Name: Diya\nRoll no: 2\n+---------------------------+\n  TECH FEST 2027 ENTRY PASS\n  Name    : Diya\n  Roll no : 2\n  Lucky no: 3\n+---------------------------+']);
  /* One faculty-added MCQ and lab, to show the question bank. */
  await q(`INSERT INTO custom_mcq (unit, topic, q, code, options, answer, why, created_by, created_at) VALUES (1,'platform',$1,'',$2,1,$3,$4,$5)`,
    ['Which command shows the installed Java compiler version?', JSON.stringify(['java -compile', 'javac -version', 'jvm --check', 'jdk version']), '`javac -version` prints the compiler version, for example javac 21.0.5.', fac, now]);
  await q(`INSERT INTO custom_lab (unit, topic, data, created_by, created_at) VALUES (1,'platform',$1,$2,$3)`, [JSON.stringify({
    title: 'Canteen token printer', level: 'Easy', lab: 'Faculty exercise',
    scenario: 'The college canteen prints a token for each order. Your token number is {roll + 100} and your table is {r % 5 + 1}.',
    task: ['Create a class `CanteenToken` with a main method.', 'Store the token and table numbers in int variables.', 'Print them exactly as shown.'],
    starter: '', input: '', output: 'Token: {roll + 100}\nTable: {r % 5 + 1}', hints: ['Use `System.out.println` twice.'], eclipse: ['File › New › Java Project, then New › Class CanteenToken.'],
    solution: 'public class CanteenToken {\n    public static void main(String[] args) {\n        int token = 101; // roll + 100\n        int table = 2;   // roll % 5 + 1\n        System.out.println("Token: " + token);\n        System.out.println("Table: " + table);\n    }\n}' }), fac, now]);
  console.log('Demo data added. Faculty: faculty / faculty123 · Students: s01 to s06 / student123');
  (await db()).end?.();
})().catch(e => { console.error(e); process.exit(1); });
