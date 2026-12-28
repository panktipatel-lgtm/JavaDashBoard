# Java class dashboard (Semester IV) — branch `claude/project-thread-i2ebhb`

This branch is the **class edition** of the learning dashboard (the original stays on the default branch and its own artifact).
It adds sign-in roles, quiz and lab submission, scoring and a faculty gradebook in `js/class.js`. It needs the
artifact runtime (`user`, `db`, `sample` capabilities); opened as a plain file it behaves like the original.

- **Faculty** = anyone who can edit the artifact (owner and Editors). Gradebook at `#faculty`, AI checking, every solution.
- **Students** = everyone else signed in; share as **Contributor** so they can save. Live score at `#scores`.
- Quizzes: one attempt, marked automatically from the answer key (marks are computed, never stored).
- Labs: students paste code and Eclipse output; faculty mark out of 10 or click AI check, then can override.
- Data: `roster/<uid>`, `sub1..5/<uid>` (student writes own), `grd1..5/<uid>` (faculty writes, student reads own).

---

# Java learning dashboard (Semester IV)

An interactive, static web dashboard for the Semester IV Java course, built from the theory and practical syllabus.
Open `index.html` in a browser; there is no build step.

Each topic has four tabs:

- **Learn**: short notes with Python-vs-Java comparisons and copyable code.
- **Watch**: an animated, captioned step-through explainer (HTML/SVG), with optional read-aloud.
- **Quiz**: MCQs with instant feedback and a reason for every answer. Options are reordered when the page loads (the same way every time) so the right answer is spread over A to D; in the data files you can write the right answer anywhere.
- **Practice**: real-world lab exercises (Unit I: E1–E4, Unit II: E5–E8, Unit III: E9–E12, Unit IV: E13–E16, Unit V: E17–E18), with Eclipse steps, with sample input, expected output, hints and solutions. Values change with the student's roll number.

Progress is saved in the browser's localStorage only.

## Adding a unit

1. Create `data/unitN.js` that calls `COURSE.addUnit(N, [...topics])` (copy the shape of `data/unit1.js`).
2. Add `<script src="data/unitN.js"></script>` to `index.html` before `js/app.js`.
3. Add a glyph for each new topic id in `GLYPH` in `js/app.js` (optional).

Every solution in Units I to V has been compiled and run with JDK 21 (JUnit tests, the Maven JAR build, the JDBC labs against PostgreSQL 16 and the Spring Boot 4.2 previews too) and its output matches the "Expected output" shown. Where output depends on timing or thread scheduling (the speed test and the unsafe race-condition total), the page says the value varies.
