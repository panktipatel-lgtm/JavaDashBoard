# Java class portal (student web app)

Live site: https://ljku-java-portalnew.vercel.app

A web app for the Semester IV Java course. Students sign in with a login ID and password (no claude.ai account needed), read every unit's notes, watch the explainers, take timed quizzes and submit lab practicals inside the windows faculty set, and see their marks. Faculty schedule the windows, mark labs, and download the gradebook.

It reuses the dashboard's own content files (`../data/*.js`, `../js/art.js`, `../css/style.css`), so there is one copy of the course. Edit those files and the portal picks up the change on the next deploy.

## What students can do

- **My tasks**: what is open now (with a countdown to the deadline), what is coming up, and what is finished, with marks.
- **Units**: notes, animated explainers and lab tasks for all 5 units. Lab numbers are made for the student's own roll number.
- **Quizzes**: start inside the window, then a timer runs (for example 15 minutes). Answers save on every click, so a dropped connection loses nothing. When time runs out the saved answers are submitted. One attempt; the score shows as soon as they submit. Question and option order is different for each student.
- **Labs**: write and run the program in Eclipse, then paste the code (or load the .java file) and the console output. They can resubmit until the deadline or until faculty mark it.
- **After the window closes** (if faculty leave "show answers" ticked): quiz review with the right answers and reasons, a practice mode for that quiz, and the lab's model solution.
- **My scores**: every mark and any feedback.

## What faculty can do

- **Schedule**: pick quiz or lab, unit, tick topics or labs, set opening and closing time, time limit, and divisions (blank means everyone). Change times later; running quizzes follow the new closing time.
- **Question bank**: add your own MCQs and lab exercises to any topic, edit or delete them, or paste many MCQs at once from Excel (`question, option A, option B, …, answer letter, explanation`). Faculty labs can give each student different numbers with formulas such as `{roll}`, `{r % 9 + 1}` or `{120 + r * 7}` in the scenario, input and expected output, with a preview. When scheduling a quiz, choose built-in questions, faculty questions, or both; the question list is fixed when the quiz is scheduled.
- **Marking**: a queue of lab submissions, oldest first, with the student's code and output next to the expected output for their roll number and the model solution. Quick-mark buttons and feedback.
- **Gradebook**: every student against every activity, filter by division and unit, download as CSV for Excel. Missed work counts 0 once closed.
- **Students**: paste the class list from Excel (`login, name, roll, division`), get temporary passwords to hand out, reset a password, switch an account off. The admin can add other faculty.
- **Allow retake**: removes one student's attempt so they can try again while the window is open.

Answers and solutions are never sent to a student's browser before the release rule allows, and all timing uses the server clock.

## Try it on your computer (no accounts needed)

Needs Node.js 20 or newer (https://nodejs.org, the LTS installer).

```
cd webapp
npm install
npm run demo
```

Open http://localhost:3000.

- Faculty: `faculty` / `faculty123`
- Students: `s01` to `s06` / `student123`

The demo uses a small database stored in `webapp/.localdb` (embedded PostgreSQL, nothing to install). Delete that folder to start fresh.

## Put it live on Vercel (free)

Accounts needed: a free **Vercel** account (sign up with GitHub). The database is a free **Neon** Postgres database that you create from inside Vercel, so there is no separate sign-up.

1. Go to https://vercel.com/new and import the GitHub repository `JavaDashBoard`.
2. In **Configure Project**:
   - **Root Directory**: `webapp`
   - Framework Preset: **Other** (the build settings come from `webapp/vercel.json`)
   - **Environment Variables**: add `ADMIN_PASSWORD` with a strong password. This creates the first faculty login `admin` the first time the app runs. Optionally add `ADMIN_LOGIN` to use a different login name.
3. Click **Deploy**. The first deploy will show a database error until step 4 is done; that is expected.
4. In the project, open **Storage › Create Database › Neon (Serverless Postgres)**, choose the free plan and a region close to India (Singapore, `ap-southeast-1`), and connect it to the project. Vercel adds `DATABASE_URL` for you.
5. Open **Deployments**, click the three dots on the latest one, and **Redeploy**.
6. Open the site, sign in as `admin` with your `ADMIN_PASSWORD`, choose a new password, then go to **Students** to add the other faculty and paste the class list.

The tables are created automatically on first use. The site address will look like `https://java-class-portal.vercel.app`; you can rename it under **Settings › Domains**.

Note: Vercel deploys the repository's default branch to production. Until this branch is merged, Vercel builds it as a preview link. In **Settings › General**, make sure "Include files outside the Root Directory in the Build Step" stays on, because the build copies the course content from the repository root.

### Free-tier limits

Vercel Hobby and Neon Free are comfortably enough for a few class divisions (hundreds of students). The Neon free database sleeps when nobody uses it, so the first request after a quiet spell can take a second or two. Vercel's Hobby plan is meant for non-commercial use; if the college wants an SLA, upgrade to Pro.

## Other hosting

Any Node.js host works with `npm start` and a `DATABASE_URL` pointing at PostgreSQL (Neon, Supabase, Render, Railway, or a college server). Without `DATABASE_URL` it uses the embedded database in `.localdb`, which is fine on a single server with a persistent disk.

## Settings

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` (or `POSTGRES_URL`) | PostgreSQL connection string. |
| `ADMIN_PASSWORD` | Creates the first faculty login when there is none. |
| `ADMIN_LOGIN` | Login for that first account (default `admin`). |
| `PORT` | Port for `npm start` (default 3000). |

## Tests

`npm test` runs end-to-end API tests (sign-in, CSV import, divisions, quiz timing and auto-submit, lab marking, answer release, question bank, lockout) on a throwaway in-memory database.

## Files

- `lib/course.js`: loads the course content and removes answers and solutions for students.
- `lib/bank.js`: faculty-added MCQs and lab exercises, merged with the built-in content.
- `lib/api.js`: every `/api` route and the timing rules.
- `lib/db.js`, `lib/auth.js`: database and sign-in (scrypt password hashes, HttpOnly session cookie, login lockout).
- `api/index.js`: the Vercel function. `server.js`: the same app for a normal server or a laptop.
- `public/`: the web page (`js/portal.js`, `css/portal.css`).
