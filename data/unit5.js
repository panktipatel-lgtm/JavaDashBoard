/* Unit V: Bridge Unit, Java to Database and Spring Boot.
   Follows theory sessions T-33..T-36 and lab sessions P-33..P-36 (E17, E18). All labs use Eclipse.
   Java code is written with J`...` (String.raw). In HTML text fields, write < as &lt;. */
(() => {
const { txt, box, arrow, code, svg } = window.ART;
const J = String.raw;

const POM = `<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>in.ljica</groupId>
  <artifactId>student-db</artifactId>
  <version>1.0</version>

  <properties>
    <maven.compiler.release>21</maven.compiler.release>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
  </properties>

  <dependencies>
    <!-- JDBC driver for PostgreSQL -->
    <dependency>
      <groupId>org.postgresql</groupId>
      <artifactId>postgresql</artifactId>
      <version>42.7.15</version>
    </dependency>
    <!-- JSON: Jackson 3 (package tools.jackson) -->
    <dependency>
      <groupId>tools.jackson.core</groupId>
      <artifactId>jackson-databind</artifactId>
      <version>3.3.1</version>
    </dependency>
    <!-- Logging: SLF4J API plus a simple console logger -->
    <dependency>
      <groupId>org.slf4j</groupId>
      <artifactId>slf4j-api</artifactId>
      <version>2.0.20</version>
    </dependency>
    <dependency>
      <groupId>org.slf4j</groupId>
      <artifactId>slf4j-simple</artifactId>
      <version>2.0.20</version>
    </dependency>
    <!-- Tests -->
    <dependency>
      <groupId>org.junit.jupiter</groupId>
      <artifactId>junit-jupiter</artifactId>
      <version>5.14.5</version>
      <scope>test</scope>
    </dependency>
  </dependencies>
</project>`;

const DBPROPS = 'db.url=jdbc:postgresql://localhost:5432/college\ndb.user=postgres\ndb.password=your_password';

const CONNECT = J`    // Reads db.properties from the project folder, so the password is never in the code.
    static Connection connect() throws IOException, SQLException {
        Properties p = new Properties();
        try (FileInputStream in = new FileInputStream("db.properties")) {
            p.load(in);
        }
        return DriverManager.getConnection(p.getProperty("db.url"), p.getProperty("db.user"), p.getProperty("db.password"));
    }`;

const MENU = [['Masala Dosa', 120], ['Paneer Roll', 150], ['Cold Coffee', 90], ['Veg Biryani', 180], ['Gulab Jamun', 60]];
const INJ = ['asha', "' OR '1'='1", 'ravi', "admin'--", 'meera'];

const topics = [

/* ───────────────────────── Topic 1 ───────────────────────── */
{
  id: 'jdbc', glyph: 'SQL',
  title: 'JDBC: Java talks to a database',
  short: 'The JDBC driver, Connection, PreparedStatement and ResultSet, CRUD on PostgreSQL, transactions with commit and rollback, and why string-joined SQL is unsafe (SQL injection).',
  sessions: 'Theory T-33 · Lab P-33, P-34 (E17)',
  analogy: 'JDBC is the courier between Java and the database. A PreparedStatement is a sealed envelope: whatever the user types travels as data and can never become a hidden command.',
  notes: [
    { h: 'What JDBC is',
      b: '<p>Your programs so far forgot everything when they stopped. Real systems (bank accounts, results, train bookings) keep data in a <b>database</b>. <b>JDBC</b> (Java Database Connectivity, package <code>java.sql</code>) is the standard Java API for talking to any SQL database. Each database ships a <b>driver</b>, a JAR that does the real work; for PostgreSQL it is <b>pgJDBC</b>. You add it as a Maven dependency.</p><p>The <b>JDBC URL</b> says where the database is: <code>jdbc:postgresql://localhost:5432/college</code> (host, port, database name). For MySQL it would be <code>jdbc:mysql://localhost:3306/college</code>.</p>',
      pre: 'Java program  →  JDBC API (java.sql)  →  driver (pgJDBC JAR)  →  PostgreSQL server\n   your code        same for every DB        one per database           tables and rows' },
    { h: 'Set up the project (Maven + PostgreSQL)',
      b: '<p>In Eclipse: <b>File › New › Other › Maven › Maven Project</b>, tick "Create a simple project", Group Id <code>in.ljica</code>, Artifact Id <code>student-db</code>. Replace the pom.xml with the one below and save: Eclipse downloads the driver and the other libraries (see Maven Dependencies in Package Explorer). This one pom is used for every lab in this unit.</p><p>Keep the password in a <b>db.properties</b> file in the project folder and add that file to <code>.gitignore</code>. The lab rule is: no password in code or in Git.</p>',
      xml: POM },
    { h: 'Connect, query, read: the four steps',
      b: '<ol><li><b>Connection</b>: <code>DriverManager.getConnection(url, user, password)</code>.</li><li><b>PreparedStatement</b>: SQL with <code>?</code> placeholders; fill them with <code>setInt</code>, <code>setString</code>….</li><li><b>Execute</b>: <code>executeQuery()</code> for SELECT (returns a ResultSet), <code>executeUpdate()</code> for INSERT, UPDATE, DELETE (returns the number of rows changed).</li><li><b>ResultSet</b>: a cursor that starts <i>before</i> the first row. <code>next()</code> moves to the next row and returns false at the end; read columns with <code>getInt("roll")</code>, <code>getString("name")</code>.</li></ol><p>All three (Connection, PreparedStatement, ResultSet) hold database resources, so open them in <b>try-with-resources</b>. A forgotten connection is like a phone line left off the hook: the server runs out of lines.</p>',
      java: J`String sql = "SELECT roll, name, cgpa FROM student WHERE city = ? ORDER BY roll";
try (Connection con = DriverManager.getConnection(url, user, password);
     PreparedStatement ps = con.prepareStatement(sql)) {
    ps.setString(1, "Surat");                      // first ? gets "Surat"
    try (ResultSet rs = ps.executeQuery()) {
        while (rs.next()) {
            System.out.println(rs.getInt("roll") + " " + rs.getString("name") + " " + rs.getBigDecimal("cgpa"));
        }
    }
}` },
    { h: 'CRUD with PreparedStatement',
      b: '<div class="scroll"><table><thead><tr><th>Operation</th><th>SQL</th><th>JDBC call</th><th>Returns</th></tr></thead><tbody><tr><td>Create</td><td>INSERT INTO student VALUES (?, ?, ?, ?)</td><td>executeUpdate()</td><td>rows inserted</td></tr><tr><td>Read</td><td>SELECT … WHERE roll = ?</td><td>executeQuery()</td><td>ResultSet</td></tr><tr><td>Update</td><td>UPDATE student SET cgpa = ? WHERE roll = ?</td><td>executeUpdate()</td><td>rows changed</td></tr><tr><td>Delete</td><td>DELETE FROM student WHERE roll = ?</td><td>executeUpdate()</td><td>rows deleted</td></tr></tbody></table></div><p>A return value of 0 from UPDATE or DELETE means no row matched, which is often how you report "not found".</p>' },
    { h: 'SQL injection: why joined strings are dangerous',
      b: '<p>If you build SQL by joining strings, the user\'s text becomes part of the <b>command</b>. Type <code>\' OR \'1\'=\'1</code> as a name and the WHERE condition is always true, so every row comes back. Worse inputs can delete tables. This is one of the most common real-world attacks (OWASP Top 10).</p><p>With <code>?</code> placeholders the SQL is sent first and the values separately, so input is always treated as <b>data</b>, never as SQL. Rule for this course: <b>PreparedStatement only, for every value</b>.</p>',
      java: J`// UNSAFE: input becomes part of the SQL
String sql = "SELECT * FROM users WHERE name = '" + input + "'";
// input = ' OR '1'='1   →   SELECT * FROM users WHERE name = '' OR '1'='1'   (all rows!)

// SAFE: the value travels separately
PreparedStatement ps = con.prepareStatement("SELECT * FROM users WHERE name = ?");
ps.setString(1, input);   // looks for a user literally named ' OR '1'='1  → 0 rows` },
    { h: 'Transactions: all or nothing',
      b: '<p>A money transfer is two updates: credit one account, debit the other. If the second fails, the first must be undone, or money appears from nowhere. A <b>transaction</b> groups statements so they succeed or fail together. JDBC is in <b>auto-commit</b> mode by default (each statement is saved at once), so switch it off, then <code>commit()</code> on success or <code>rollback()</code> on failure.</p>',
      java: J`con.setAutoCommit(false);
try {
    credit.executeUpdate();        // + amount to Ravi
    debit.executeUpdate();         // - amount from Asha (may fail a CHECK constraint)
    con.commit();                  // both saved together
} catch (SQLException e) {
    con.rollback();                // both undone
} finally {
    con.setAutoCommit(true);
}` }
  ],
  clip: { title: 'The courier and the sealed envelope', scenes: [
    { cap: 'JDBC is a courier. Your Java program hands a request to the JDBC driver, the driver carries it to PostgreSQL, and the rows come back the same way.',
      art: svg(box(20, 110, 150, 80, ['Java app', 'your code'], { z: 16 }) + arrow(175, 140, 235, 140, { d: .4 }) + box(240, 110, 160, 80, ['JDBC driver', 'pgJDBC JAR'], { z: 16, c: 'bx acf', tc: 't w', d: .6 }) + arrow(405, 140, 465, 140, { d: 1 }) + box(470, 100, 150, 100, ['PostgreSQL', 'college DB'], { z: 16, d: 1.2 }) + arrow(465, 175, 175, 175, { d: 1.8, c: 'acc' }) + txt(320, 240, 'rows come back as a ResultSet', { z: 15, c: 't acc', d: 2 })) },
    { cap: 'Four steps every time. Open a Connection, prepare the SQL with question marks, execute it, and read the ResultSet.',
      art: svg([['1', 'Connection'], ['2', 'PreparedStatement'], ['3', 'execute'], ['4', 'ResultSet']].map(([n, s], i) => box(20 + i * 155, 110, 140, 90, [n, s], { z: 13, d: i * .5, c: i === 1 ? 'bx acf' : 'bx', tc: i === 1 ? 't w' : 't' }) + (i < 3 ? arrow(162 + i * 155, 155, 173 + i * 155, 155, { d: .3 + i * .5 }) : '')).join('') + txt(320, 250, 'all inside try-with-resources', { z: 15, c: 't b', d: 2.2 })) },
    { cap: 'A ResultSet is a cursor that starts before the first row. Each call to next moves it down one row, until next returns false.',
      art: svg(box(120, 40, 400, 230, '', { r: 10 }) + txt(320, 62, 'roll   name    city        cgpa', { z: 14, c: 't b' }) + [['121', 'Asha', 'Ahmedabad', '8.4'], ['122', 'Ravi', 'Surat', '8.2'], ['123', 'Meera', 'Rajkot', '9.1']].map((r, i) => txt(320, 110 + i * 50, r.join('   '), { z: 15, d: .3 })).join('') + `<rect class="a mv acf" style="--d:.8s;--fx:0px;--fy:-100px;opacity:.25" x="130" y="88" width="380" height="44" rx="8"/>` + txt(560, 110, 'next()', { z: 15, c: 't acc', d: 1 }) + txt(320, 290, 'while (rs.next()) { … }', { z: 15, c: 't b', d: 1.6 })) },
    { cap: 'Joining strings is dangerous. The input quote OR quote one equals one closes the name and adds a condition that is always true. Every user comes back.',
      art: svg(code(20, 40, ['"... WHERE name = \'" + input + "\'"'], { w: 600 }) + box(20, 120, 230, 50, "input:  ' OR '1'='1", { z: 14, c: 'bx warnb', d: .6 }) + code(20, 190, ["WHERE name = '' OR '1'='1'"], { w: 420, d: 1.2 }) + txt(540, 215, 'all 4 rows!', { z: 18, c: 't acc', d: 1.8 })) },
    { cap: 'A PreparedStatement is a sealed envelope. The SQL goes first with a question mark, and the input travels separately as plain data. No row is named that, so nothing comes back.',
      art: svg(code(20, 40, ['"SELECT * FROM users WHERE name = ?"'], { w: 480 }) + box(60, 130, 260, 110, ['sealed envelope', "' OR '1'='1"], { z: 15, c: 'bx acf', tc: 't w', d: .6 }) + arrow(325, 185, 420, 185, { d: 1 }) + box(425, 150, 190, 70, '0 rows', { z: 20, d: 1.3 }) + txt(320, 290, 'input is data, never SQL', { z: 16, c: 't acc', d: 1.8 })) },
    { cap: 'A transfer is two updates. The credit worked, but the debit broke the balance rule. Rollback undoes both, so no money is created out of thin air.',
      art: svg(box(40, 50, 250, 60, 'credit Ravi + 1000  ✓', { z: 15 }) + box(40, 130, 250, 60, 'debit Asha − 1000  ✗', { z: 15, c: 'bx warnb', d: .6 }) + arrow(300, 160, 380, 160, { d: 1 }) + box(385, 110, 230, 100, ['rollback()', 'both undone'], { z: 17, c: 'bx acf', tc: 't w', d: 1.2 }) + txt(320, 260, 'commit = save all · rollback = undo all', { z: 15, c: 't b', d: 1.8 })) }
  ] },
  mcq: [
    { q: 'What is a JDBC driver?', o: ['A database', 'A library (JAR) that lets JDBC talk to one particular database', 'An Eclipse plugin', 'A SQL command'], a: 1, why: 'Each database vendor ships its own driver; pgJDBC is PostgreSQL\'s.' },
    { q: 'Which is a valid PostgreSQL JDBC URL?', o: ['postgresql://localhost/college', 'jdbc:postgresql://localhost:5432/college', 'http://localhost:5432/college', 'jdbc:localhost:college'], a: 1, why: 'Format: jdbc:postgresql://host:port/database.' },
    { q: 'Which method runs a SELECT?', o: ['executeUpdate()', 'executeQuery()', 'commit()', 'next()'], a: 1, why: 'executeQuery returns a ResultSet.' },
    { q: 'What does <code>executeUpdate()</code> return for a DELETE that matched 2 rows?', o: ['true', '2', 'A ResultSet', 'void'], a: 1, why: 'It returns the number of rows changed.' },
    { q: 'Where is the ResultSet cursor right after executeQuery?', o: ['On the first row', 'Before the first row', 'On the last row', 'It has no cursor'], a: 1, why: 'Call next() once to reach the first row.' },
    { q: 'Input <code>\' OR \'1\'=\'1</code> is joined into <code>"... WHERE name = \'" + input + "\'"</code>. What happens?', o: ['No rows', 'An exception', 'The condition becomes always true and all rows come back', 'Only the first row'], a: 2, why: 'The input changes the logic of the SQL: that is SQL injection.' },
    { q: 'How does PreparedStatement stop SQL injection?', o: ['It encrypts the input', 'It sends values separately, so they are always treated as data', 'It removes quotes', 'It runs slower'], a: 1, why: 'Placeholders keep data out of the SQL command.' },
    { q: 'In <code>ps.setString(2, "Surat")</code>, what is 2?', o: ['The column number in the table', 'The position of the ? placeholder, counting from 1', 'The row number', 'The string length'], a: 1, why: 'Placeholders are numbered from 1 in the order they appear.' },
    { q: 'By default, a JDBC connection is in…', o: ['Manual commit mode', 'Auto-commit mode: each statement is saved at once', 'Read-only mode', 'Rollback mode'], a: 1, why: 'Call setAutoCommit(false) to group statements into a transaction.' },
    { q: 'Why keep the database password in db.properties and out of Git?', o: ['It makes the program faster', 'Anyone who can see the repository would get the password', 'Java cannot read passwords from code', 'Maven needs it'], a: 1, why: 'Secrets in code end up on GitHub; this is a real and common leak.' }
  ],
  practice: [
    { title: 'Student table CRUD with PreparedStatement', level: 'Easy', lab: 'E17 · P-33',
      scenario: r => `The exam cell is moving from Excel to PostgreSQL. Create the student table, insert 4 students whose roll numbers start from your roll no. × 10 (${r * 10 + 1} to ${r * 10 + 4}), update one CGPA, delete one student and list everyone with CGPA 7.0 or more.`,
      files: { 'db.properties': DBPROPS },
      task: ['In pgAdmin or psql run <code>CREATE DATABASE college;</code> once.', 'Create the Maven project with the pom from Notes, and <code>db.properties</code> in the project folder (put your own password).', 'Create the table if it does not exist, delete old rows, then insert the 4 rows with one PreparedStatement inside a loop.', r => `Update roll ${r * 10 + 2}'s CGPA to 8.2, delete roll ${r * 10 + 4}, then SELECT with <code>WHERE cgpa >= ?</code> and print each row and the row count.`],
      eclipse: ['File › New › Other › Maven › Maven Project › tick "Create a simple project". Group Id in.ljica, Artifact Id student-db.', 'Paste the pom from Notes, save, then right-click the project › Maven › Update Project (Alt+F5) if the libraries do not appear.', 'Right-click the project › New › File › db.properties. Then New › File › .gitignore with the line <code>db.properties</code>.', 'Put the class in src/main/java and run it with Ctrl+F11.'],
      output: r => `Connected: true\nInserted 4 rows\nUpdated 1 row\nDeleted 1 row\n${String(r * 10 + 1).padEnd(5)} Asha   Ahmedabad  8.4\n${String(r * 10 + 2).padEnd(5)} Ravi   Surat      8.2\n${String(r * 10 + 3).padEnd(5)} Meera  Rajkot     9.1\nRows: 3`,
      hints: ['"Connection refused" means PostgreSQL is not running or the port is wrong; "password authentication failed" means db.properties is wrong.', 'Use <code>setBigDecimal(…, new BigDecimal("8.4"))</code> for NUMERIC columns, so 8.4 stays exactly 8.4.', 'printf with <code>%-5d %-6s %-10s %.1f%n</code> lines up the columns.'],
      solution: J`import java.io.FileInputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.Properties;

public class StudentCrud {
${CONNECT}

    public static void main(String[] args) throws IOException, SQLException {
        int roll = 12;                                         // change to your roll number
        String[][] rows = {
            { "Asha", "Ahmedabad", "8.4" }, { "Ravi", "Surat", "7.9" },
            { "Meera", "Rajkot", "9.1" }, { "Imran", "Vadodara", "6.8" } };

        try (Connection con = connect()) {
            System.out.println("Connected: " + con.isValid(2));

            try (Statement st = con.createStatement()) {
                st.execute("CREATE TABLE IF NOT EXISTS student (roll INT PRIMARY KEY, name VARCHAR(40) NOT NULL, "
                         + "city VARCHAR(30), cgpa NUMERIC(3,1))");
                st.execute("DELETE FROM student");             // fresh start on every run
            }

            int added = 0;
            try (PreparedStatement ps = con.prepareStatement("INSERT INTO student (roll, name, city, cgpa) VALUES (?, ?, ?, ?)")) {
                for (int i = 0; i < rows.length; i++) {
                    ps.setInt(1, roll * 10 + i + 1);
                    ps.setString(2, rows[i][0]);
                    ps.setString(3, rows[i][1]);
                    ps.setBigDecimal(4, new BigDecimal(rows[i][2]));
                    added += ps.executeUpdate();
                }
            }
            System.out.println("Inserted " + added + " rows");

            try (PreparedStatement ps = con.prepareStatement("UPDATE student SET cgpa = ? WHERE roll = ?")) {
                ps.setBigDecimal(1, new BigDecimal("8.2"));
                ps.setInt(2, roll * 10 + 2);
                System.out.println("Updated " + ps.executeUpdate() + " row");
            }

            try (PreparedStatement ps = con.prepareStatement("DELETE FROM student WHERE roll = ?")) {
                ps.setInt(1, roll * 10 + 4);
                System.out.println("Deleted " + ps.executeUpdate() + " row");
            }

            try (PreparedStatement ps = con.prepareStatement(
                     "SELECT roll, name, city, cgpa FROM student WHERE cgpa >= ? ORDER BY roll")) {
                ps.setBigDecimal(1, new BigDecimal("7.0"));
                try (ResultSet rs = ps.executeQuery()) {
                    int count = 0;
                    while (rs.next()) {
                        System.out.printf("%-5d %-6s %-10s %.1f%n", rs.getInt("roll"), rs.getString("name"),
                                          rs.getString("city"), rs.getBigDecimal("cgpa"));
                        count++;
                    }
                    System.out.println("Rows: " + count);
                }
            }
        }
    }
}` },
    { title: 'Show SQL injection, then fix it', level: 'Medium', lab: 'E17 · P-34',
      scenario: r => `A college portal looks up a user by name. A tester types strange inputs to see if the query can be fooled. Your input is "${INJ[r % 5]}" (from the list asha, ' OR '1'='1, ravi, admin'--, meera, item roll no. mod 5).`,
      files: { 'db.properties': DBPROPS },
      task: ['Create a <code>users</code> table with 4 rows: asha, ravi, meera, admin.', 'UNSAFE: build the SQL by joining your input into the string, print the final SQL and the names that come back.', 'SAFE: run the same lookup with a PreparedStatement and print the names.', 'Print whether the input changed the logic of the query.'],
      eclipse: ['Reuse the student-db project and db.properties from the previous exercise.', 'Set a breakpoint on the executeQuery line and inspect the <b>sql</b> variable: you can see the injected text inside the command.'],
      output: r => { const inp = INJ[r % 5]; const sql = `SELECT name FROM users WHERE name = '${inp}' ORDER BY name`; const unsafe = { 'asha': '[asha]', "' OR '1'='1": '[admin, asha, meera, ravi]', 'ravi': '[ravi]', "admin'--": '[admin]', 'meera': '[meera]' }[inp]; const safe = ['asha', 'ravi', 'meera'].includes(inp) ? `[${inp}]` : '[]'; return `Input: ${inp}\nUnsafe SQL: ${sql}\nUnsafe rows: ${unsafe}\nSafe rows:   ${safe}\nLogic changed: ${unsafe === safe ? 'no' : 'YES, this input is an attack'}`; },
      hints: ["With admin'-- the two dashes start an SQL comment, so the rest of the line (the closing quote and ORDER BY) is ignored.", 'Never "clean" input by removing quotes yourself. Placeholders are the fix.', 'Collect names into a List with a small helper method that loops over the ResultSet.'],
      solution: J`import java.io.FileInputStream;
import java.io.IOException;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;
import java.util.Properties;

public class InjectionDemo {
${CONNECT}

    static List<String> names(ResultSet rs) throws SQLException {
        List<String> list = new ArrayList<>();
        while (rs.next()) list.add(rs.getString("name"));
        return list;
    }

    public static void main(String[] args) throws IOException, SQLException {
        int roll = 12;                                          // change to your roll number
        String[] inputs = { "asha", "' OR '1'='1", "ravi", "admin'--", "meera" };
        String input = inputs[roll % 5];

        try (Connection con = connect()) {
            try (Statement st = con.createStatement()) {
                st.execute("CREATE TABLE IF NOT EXISTS users (name VARCHAR(30) PRIMARY KEY, pin VARCHAR(4))");
                st.execute("DELETE FROM users");
                st.execute("INSERT INTO users VALUES ('asha','1111'), ('ravi','2222'), ('meera','3333'), ('admin','9999')");
            }
            System.out.println("Input: " + input);

            // UNSAFE: never do this in real code
            String sql = "SELECT name FROM users WHERE name = '" + input + "' ORDER BY name";
            System.out.println("Unsafe SQL: " + sql);
            List<String> unsafe;
            try (Statement st = con.createStatement(); ResultSet rs = st.executeQuery(sql)) {
                unsafe = names(rs);
            }
            System.out.println("Unsafe rows: " + unsafe);

            // SAFE: placeholder, value sent separately
            List<String> safe;
            try (PreparedStatement ps = con.prepareStatement("SELECT name FROM users WHERE name = ? ORDER BY name")) {
                ps.setString(1, input);
                try (ResultSet rs = ps.executeQuery()) {
                    safe = names(rs);
                }
            }
            System.out.println("Safe rows:   " + safe);
            System.out.println("Logic changed: " + (unsafe.equals(safe) ? "no" : "YES, this input is an attack"));
        }
    }
}` },
    { title: 'Wallet transfer with commit and rollback', level: 'Medium', lab: 'E17 · P-34 transactions',
      scenario: r => `A campus wallet app (like a small UPI wallet) moves money between students. Asha has ₹1,500 and Ravi ₹800. Asha first sends ₹700, then ₹${400 + (r % 5) * 200} (your roll-based amount). The database refuses any balance below zero, so a transfer must save both sides or neither.`,
      files: { 'db.properties': DBPROPS },
      task: ['Create <code>wallet(owner VARCHAR(20) PRIMARY KEY, balance NUMERIC(10,2) CHECK (balance >= 0))</code> with the two rows.', 'Write <code>transfer(con, from, to, amount)</code>: auto-commit off, credit first, then debit, then commit.', 'If an SQLException happens, roll back and print why. Turn auto-commit back on in finally.', 'Print balances before and after.'],
      eclipse: ['Reuse the student-db project.', 'Experiment: comment out <code>con.rollback()</code> and <code>setAutoCommit(false)</code>, run with a large amount, and look at the balances: money appears from nowhere. Then put the lines back.'],
      output: r => { const amt = 400 + (r % 5) * 200; let a = 800, b = 1500; const ok = amt <= a; if (ok) { a -= amt; b += amt; } return `Before: Asha=1500.00 Ravi=800.00\nTransfer 700.00 Asha -> Ravi: committed\nTransfer ${amt.toFixed(2)} Asha -> Ravi: ${ok ? 'committed' : 'rolled back (insufficient balance)'}\nAfter: Asha=${a.toFixed(2)} Ravi=${b.toFixed(2)}`; },
      hints: ['PostgreSQL reports a broken CHECK constraint with SQL state <code>23514</code>; read it with <code>e.getSQLState()</code>.', 'Credit happens before debit on purpose: it shows that rollback really undoes work that already ran.'],
      solution: J`import java.io.FileInputStream;
import java.io.IOException;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.Properties;

public class WalletTransfer {
${CONNECT}

    static void transfer(Connection con, String from, String to, double amount) throws SQLException {
        con.setAutoCommit(false);
        try (PreparedStatement credit = con.prepareStatement("UPDATE wallet SET balance = balance + ? WHERE owner = ?");
             PreparedStatement debit = con.prepareStatement("UPDATE wallet SET balance = balance - ? WHERE owner = ?")) {
            credit.setDouble(1, amount);
            credit.setString(2, to);
            credit.executeUpdate();

            debit.setDouble(1, amount);
            debit.setString(2, from);
            debit.executeUpdate();                 // fails if the balance would go below 0

            con.commit();
            System.out.printf("Transfer %.2f %s -> %s: committed%n", amount, from, to);
        } catch (SQLException e) {
            con.rollback();
            String why = "23514".equals(e.getSQLState()) ? "insufficient balance" : e.getMessage();
            System.out.printf("Transfer %.2f %s -> %s: rolled back (%s)%n", amount, from, to, why);
        } finally {
            con.setAutoCommit(true);
        }
    }

    static void show(Connection con, String label) throws SQLException {
        StringBuilder sb = new StringBuilder(label + ":");
        try (Statement st = con.createStatement();
             ResultSet rs = st.executeQuery("SELECT owner, balance FROM wallet ORDER BY owner")) {
            while (rs.next()) sb.append(String.format(" %s=%.2f", rs.getString("owner"), rs.getBigDecimal("balance")));
        }
        System.out.println(sb);
    }

    public static void main(String[] args) throws IOException, SQLException {
        int roll = 12;                                       // change to your roll number
        double second = 400 + (roll % 5) * 200;

        try (Connection con = connect()) {
            try (Statement st = con.createStatement()) {
                st.execute("CREATE TABLE IF NOT EXISTS wallet (owner VARCHAR(20) PRIMARY KEY, "
                         + "balance NUMERIC(10,2) CHECK (balance >= 0))");
                st.execute("DELETE FROM wallet");
                st.execute("INSERT INTO wallet VALUES ('Asha', 1500), ('Ravi', 800)");
            }
            show(con, "Before");
            transfer(con, "Asha", "Ravi", 700);
            transfer(con, "Asha", "Ravi", second);
            show(con, "After");
        }
    }
}` }
  ],
  links: [
    { t: 'Oracle tutorial: JDBC Basics', u: 'https://docs.oracle.com/javase/tutorial/jdbc/index.html' },
    { t: 'pgJDBC documentation', u: 'https://jdbc.postgresql.org/documentation/' },
    { t: 'OWASP: SQL Injection Prevention Cheat Sheet', u: 'https://cheatsheetseries.owasp.org/cheatsheets/SQL_Injection_Prevention_Cheat_Sheet.html' },
    { t: 'NPTEL: Programming in Java, Week 11 (JDBC)', u: 'https://nptel.ac.in/courses/106105191' }
  ]
},

/* ───────────────────────── Topic 2 ───────────────────────── */
{
  id: 'libs', glyph: '@',
  title: 'Libraries, annotations, JSON and logging',
  short: 'Maven dependencies and project layout, annotations and reflection basics (the idea behind frameworks), JSON with Jackson, and logging with SLF4J.',
  sessions: 'Theory T-34 · Lab P-34, P-36 (E17, E18)',
  analogy: 'Annotations are labels stuck on boxes; a framework is the warehouse worker who reads the labels and decides where each box goes. Reflection is how the worker reads them.',
  notes: [
    { h: 'Maven dependencies and the standard layout',
      b: '<p>A <b>dependency</b> is a library your project needs, written in pom.xml as <b>groupId : artifactId : version</b>. Maven downloads it from Maven Central into your local cache (<code>~/.m2</code>) and also fetches the libraries <i>it</i> needs (<b>transitive</b> dependencies). <code>&lt;scope&gt;test&lt;/scope&gt;</code> means "only for tests".</p><p>Every Maven project has the same layout, so any developer (and Eclipse) knows where things are.</p>',
      pre: 'student-db/\n├── pom.xml                  ← dependencies and build settings\n├── db.properties            ← local settings (kept out of Git)\n└── src/\n    ├── main/java/           ← your code (in/ljica/result/...)\n    ├── main/resources/      ← config files packed into the JAR\n    └── test/java/           ← JUnit tests\n\nmvn dependency:tree      shows every library and who pulled it in' },
    { h: 'Annotations',
      b: '<p>An <b>annotation</b> is a label that starts with <code>@</code>. It does nothing by itself; some tool reads it. You already know <code>@Override</code> (read by the compiler) and <code>@Test</code> (read by JUnit). Spring is built on them: <code>@RestController</code>, <code>@Service</code>, <code>@GetMapping</code>.</p><p>You can write your own. <code>@Retention(RUNTIME)</code> keeps it in the class file so code can read it while running; <code>@Target(METHOD)</code> says where it may be placed.</p>',
      java: J`@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.METHOD)
@interface Check {
    String value();          // the description: @Check("5% GST on 1000 is 50")
}` },
    { h: 'Reflection: looking at a class while the program runs',
      b: '<p><b>Reflection</b> lets code inspect classes at run time: list their methods and fields, read annotations, create objects and call methods by name. This is exactly how JUnit finds your <code>@Test</code> methods and how Spring finds your controllers. You will rarely write reflection in business code, but knowing it removes the "magic" from frameworks.</p>',
      java: J`Class<?> cls = GstChecks.class;
Object obj = cls.getDeclaredConstructor().newInstance();     // like new GstChecks()
for (Method m : cls.getDeclaredMethods()) {
    if (m.isAnnotationPresent(Check.class)) {
        System.out.println("Running " + m.getAnnotation(Check.class).value());
        m.invoke(obj);                                         // call the method
    }
}` },
    { h: 'JSON with Jackson',
      b: '<p><b>JSON</b> is the text format every web API speaks: <code>{"roll": 101, "name": "Asha", "marks": [78, 85]}</code>. Objects use braces, lists use square brackets, text is in double quotes. <b>Jackson</b> converts Java objects to JSON (<i>serialise</i>) and back (<i>deserialise</i>). Records work directly. This course uses Jackson 3 (package <code>tools.jackson</code>), which Spring Boot 4 uses; many older tutorials show Jackson 2 (<code>com.fasterxml.jackson</code>), whose API is almost the same.</p>',
      java: J`record Item(String name, int qty, double price) { }

JsonMapper mapper = JsonMapper.builder().build();
String json = mapper.writeValueAsString(new Item("Cold Coffee", 2, 90));
// {"name":"Cold Coffee","qty":2,"price":90.0}
Item back = mapper.readValue(json, Item.class);   // JSON text → Java object` },
    { h: 'Logging with SLF4J',
      b: '<p><code>System.out.println</code> is fine for homework, but servers use a <b>logger</b>: every line gets a time, a level and the class name, and you can switch levels on or off without changing code. <b>SLF4J</b> is the standard logging API; a binding such as slf4j-simple (or Logback in Spring Boot) prints it.</p><p>Levels, from most to least serious: <b>ERROR</b>, <b>WARN</b>, <b>INFO</b>, <b>DEBUG</b>, <b>TRACE</b>. The default threshold is INFO, so DEBUG lines are hidden. Use <code>{}</code> placeholders instead of joining strings. Never log passwords, PINs or full card numbers.</p>',
      java: J`private static final Logger log = LoggerFactory.getLogger(UpiCheck.class);

log.info("Valid UPI id {}", id);
log.warn("Invalid UPI id {}", id);
log.error("Could not read amount '{}'", raw, e);   // last argument may be the exception
log.debug("Hidden unless the level is DEBUG");` }
  ],
  clip: { title: 'Labels, mirrors and couriers', scenes: [
    { cap: 'Write one dependency in pom dot xml. Maven fetches it from Maven Central, stores it in your local cache, and also brings the libraries it depends on.',
      art: svg(code(20, 40, ['&lt;dependency&gt;', '  tools.jackson.core', '  jackson-databind 3.3.1', '&lt;/dependency&gt;'], { w: 260 }) + arrow(290, 90, 360, 90, { d: .5 }) + box(365, 50, 250, 80, ['Maven Central', 'repo1.maven.org'], { z: 15, c: 'bx acf', tc: 't w', d: .7 }) + arrow(490, 135, 490, 175, { d: 1.1 }) + box(365, 180, 250, 100, ['~/.m2 cache', 'jackson-databind', '+ jackson-core (transitive)'], { z: 14, d: 1.3 })) },
    { cap: 'Every Maven project has the same shape: pom at the top, main code in source main java, tests in source test java. Anyone can find their way around.',
      art: svg(code(120, 30, ['student-db/', '├── pom.xml', '├── db.properties   (not in Git)', '└── src/', '    ├── main/java/', '    ├── main/resources/', '    └── test/java/'], { w: 400 })) },
    { cap: 'An annotation is a label on a box. The box does nothing different, but the warehouse worker reads the label and knows what to do with it.',
      art: svg([['@Check', 'run me'], ['@Test', 'JUnit runs me'], ['@GetMapping', 'Spring routes me']].map(([a, b], i) => box(40 + i * 200, 80, 170, 120, ['', b], { z: 14, d: i * .4 }) + box(55 + i * 200, 60, 140, 40, a, { z: 15, c: 'bx acf', tc: 't w', d: .2 + i * .4 })).join('') + txt(320, 260, 'labels do nothing until a tool reads them', { z: 15, c: 't acc', d: 1.6 })) },
    { cap: 'Reflection is a mirror. While the program runs, it can list a class\'s methods, read their labels and call the ones marked Check.',
      art: svg(box(30, 70, 200, 170, ['GstChecks', 'five()', 'eighteen()', 'twelve()', 'helper()'], { z: 15 }) + arrow(235, 155, 330, 155, { d: .5 }) + box(335, 60, 280, 190, '', { d: .7 }) + txt(475, 85, 'getDeclaredMethods()', { z: 14, c: 't b', d: .8 }) + [['five', '@Check ✓'], ['eighteen', '@Check ✓'], ['twelve', '@Check ✓'], ['helper', 'no label']].map(([m, s], i) => txt(475, 120 + i * 32, `${m}  ${s}`, { z: 14, c: i === 3 ? 't m' : 't', d: 1 + i * .3 })).join('')) },
    { cap: 'Jackson turns a Java object into JSON text for the web, and turns JSON text back into an object. One line each way.',
      art: svg(box(20, 80, 220, 140, ['Order', 'id = ORD-12', 'customer = Asha', 'items = [ … ]'], { z: 15 }) + arrow(245, 120, 385, 120, { d: .5 }) + txt(315, 100, 'writeValueAsString', { z: 13, c: 't acc', d: .6 }) + arrow(385, 185, 245, 185, { d: 1.2 }) + txt(315, 210, 'readValue', { z: 13, c: 't acc', d: 1.3 }) + code(390, 70, ['{', '  "id": "ORD-12",', '  "customer": "Asha",', '  "items": [ … ]', '}'], { w: 230, d: .8 })) },
    { cap: 'Log levels are a ladder. With the threshold at INFO, errors, warnings and info lines are printed, and debug and trace stay hidden.',
      art: svg(['ERROR', 'WARN', 'INFO', 'DEBUG', 'TRACE'].map((l, i) => box(200, 30 + i * 55, 240, 45, l, { z: 16, d: i * .3, c: i < 3 ? 'bx acf' : 'bx', tc: i < 3 ? 't w' : 't m', a: i < 3 ? 'pop' : 'fade' })).join('') + `<line class="a draw ar acc" style="--d:1.6s" x1="160" y1="187" x2="480" y2="187" pathLength="1" stroke-dasharray="1"/>` + txt(560, 187, 'threshold', { z: 14, c: 't acc', d: 1.8 })) }
  ] },
  mcq: [
    { q: 'In Maven, a dependency is identified by…', o: ['Its file name', 'groupId, artifactId and version', 'Its URL only', 'The package name'], a: 1, why: 'These three coordinates find it on Maven Central.' },
    { q: 'What is a transitive dependency?', o: ['A dependency you wrote twice', 'A library that your dependency itself needs, fetched automatically', 'A test-only library', 'A broken dependency'], a: 1, why: 'mvn dependency:tree shows them.' },
    { q: 'Where do JUnit tests go in a Maven project?', o: ['src/main/java', 'src/test/java', 'the project root', 'src/main/resources'], a: 1, why: 'Standard layout: production code in main, tests in test.' },
    { q: 'What does an annotation do by itself?', o: ['Runs the method', 'Nothing: a compiler, tool or framework must read it', 'Makes the method public', 'Speeds up the code'], a: 1, why: 'Annotations are labels; JUnit, Spring or the compiler act on them.' },
    { q: 'Why does a custom annotation need <code>@Retention(RetentionPolicy.RUNTIME)</code> for reflection?', o: ['Otherwise it is not kept for the running program to see', 'It makes it faster', 'It is needed for every annotation', 'It allows it on classes'], a: 0, why: 'Without RUNTIME retention, reflection cannot find it.' },
    { q: 'Which call lists the methods declared in a class?', o: ['cls.getMethodsDeclared()', 'cls.getDeclaredMethods()', 'cls.methods()', 'Method.list(cls)'], a: 1, why: 'getDeclaredMethods() returns Method objects for that class.' },
    { q: 'Which is valid JSON for a student?', o: ["{name: 'Asha', roll: 101}", '{"name": "Asha", "roll": 101}', '("name" = "Asha")', '[name: Asha]'], a: 1, why: 'JSON keys and text need double quotes.' },
    { q: 'Jackson\'s <code>readValue(json, Order.class)</code> does what?', o: ['Writes Order as JSON', 'Converts JSON text into an Order object', 'Validates the JSON only', 'Reads a file'], a: 1, why: 'This is deserialisation.' },
    { q: 'With the default INFO level, which line is NOT printed?', o: ['log.error(…)', 'log.warn(…)', 'log.info(…)', 'log.debug(…)'], a: 3, why: 'DEBUG and TRACE are below the INFO threshold.' },
    { q: 'Which logging line is best?', o: ['log.info("User " + user + " pin " + pin)', 'log.info("User {} logged in", user)', 'System.out.println(user)', 'log.debug(pin)'], a: 1, why: 'Use placeholders, and never log secrets such as PINs.' }
  ],
  practice: [
    { title: 'Build a tiny test runner with annotations', level: 'Medium', lab: 'E18 · how JUnit works',
      scenario: 'Students often ask how JUnit "knows" which methods are tests. Build a 40-line version: a @Check annotation, a class of GST checks, and a runner that finds and runs them with reflection.',
      task: ['Write <code>@interface Check { String value(); }</code> with RUNTIME retention and METHOD target.', 'Write <code>Gst.tax(amount, rate)</code> that throws IllegalArgumentException for negative amounts.', 'In <code>GstChecks</code>, write 4 @Check methods (one on purpose expects the wrong answer) and one helper without @Check.', 'The runner sorts methods by name, invokes each @Check method, prints PASS or FAIL with the reason, and a summary.'],
      eclipse: ['New › Annotation creates the @interface file for you.', 'When m.invoke throws, the real error is inside InvocationTargetException: use <code>e.getCause()</code>.'],
      output: 'Running 4 checks in GstChecks\nPASS  18% GST on 2500 is 450\nPASS  5% GST on 1000 is 50\nPASS  negative amount is rejected\nFAIL  12% GST on 999 is 120 -> expected 120.0 but got 119.88\n3 passed, 1 failed',
      hints: ['getDeclaredMethods() returns methods in no fixed order; sort with <code>Arrays.sort(ms, Comparator.comparing(Method::getName))</code>.', 'Throw <code>new AssertionError(message)</code> from a check to make it fail.'],
      solution: J`import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;
import java.lang.reflect.InvocationTargetException;
import java.lang.reflect.Method;
import java.util.Arrays;
import java.util.Comparator;

@Retention(RetentionPolicy.RUNTIME)
@Target(ElementType.METHOD)
@interface Check {
    String value();
}

class Gst {
    static double tax(double amount, int rate) {
        if (amount < 0) throw new IllegalArgumentException("amount cannot be negative");
        return amount * rate / 100;
    }
}

class GstChecks {
    @Check("5% GST on 1000 is 50")
    void five() { expect(50.0, Gst.tax(1000, 5)); }

    @Check("18% GST on 2500 is 450")
    void eighteen() { expect(450.0, Gst.tax(2500, 18)); }

    @Check("12% GST on 999 is 120")
    void twelve() { expect(120.0, Gst.tax(999, 12)); }       // wrong on purpose

    @Check("negative amount is rejected")
    void negative() {
        try {
            Gst.tax(-1, 5);
            throw new AssertionError("no exception thrown");
        } catch (IllegalArgumentException e) {
            // expected
        }
    }

    void expect(double expected, double actual) {             // helper: no @Check, so not run
        if (expected != actual) throw new AssertionError("expected " + expected + " but got " + actual);
    }
}

public class MiniTestRunner {
    public static void main(String[] args) throws ReflectiveOperationException {
        Class<?> cls = GstChecks.class;
        Object checks = cls.getDeclaredConstructor().newInstance();

        Method[] methods = cls.getDeclaredMethods();
        Arrays.sort(methods, Comparator.comparing(Method::getName));
        long total = Arrays.stream(methods).filter(m -> m.isAnnotationPresent(Check.class)).count();
        System.out.println("Running " + total + " checks in " + cls.getSimpleName());

        int passed = 0, failed = 0;
        for (Method m : methods) {
            Check check = m.getAnnotation(Check.class);
            if (check == null) continue;
            try {
                m.invoke(checks);
                System.out.println("PASS  " + check.value());
                passed++;
            } catch (InvocationTargetException e) {
                System.out.println("FAIL  " + check.value() + " -> " + e.getCause().getMessage());
                failed++;
            }
        }
        System.out.println(passed + " passed, " + failed + " failed");
    }
}` },
    { title: 'Food order to JSON and back with Jackson', level: 'Easy', lab: 'E18 · JSON',
      scenario: r => `A food-delivery partner app sends and receives orders as JSON. Your order is ${1 + r % 3} × ${MENU[r % 5][0]} (₹${MENU[r % 5][1]}) and 1 × ${MENU[(r + 2) % 5][0]} (₹${MENU[(r + 2) % 5][1]}), chosen by roll no.`,
      task: ['Write records <code>Item(String name, int qty, double price)</code> and <code>Order(String id, String customer, List&lt;Item&gt; items)</code>.', r => `Build order ORD-${r} for customer Asha with your two items.`, 'Print it as pretty JSON with <code>mapper.writerWithDefaultPrettyPrinter()</code>.', 'Read the JSON back into an Order and print the item count and total; also read one field with <code>readTree</code>.'],
      eclipse: ['The pom from Topic 1 already has Jackson; check that jackson-databind 3.3.1 appears under Maven Dependencies.', 'Ctrl+Shift+O: choose <b>tools.jackson.databind.json.JsonMapper</b>, not a com.fasterxml class.'],
      output: r => { const a = MENU[r % 5], b = MENU[(r + 2) % 5], q = 1 + r % 3; const it = (n, qq, p) => `{\n    "name" : "${n}",\n    "qty" : ${qq},\n    "price" : ${p.toFixed(1)}\n  }`; return `{\n  "id" : "ORD-${r}",\n  "customer" : "Asha",\n  "items" : [ ${it(a[0], q, a[1])}, ${it(b[0], 1, b[1])} ]\n}\nRead back: ORD-${r} with 2 items, total ${(q * a[1] + b[1]).toFixed(1)}\nCustomer field: Asha`; },
      hints: ['Jackson writes record fields in the order they are declared. The order of fields in JSON never matters to a program.', 'Total: <code>items.stream().mapToDouble(i -> i.qty() * i.price()).sum()</code>.', '<code>mapper.readTree(json).get("customer").asString()</code> reads one field without a class.'],
      solution: J`import java.util.List;
import tools.jackson.databind.json.JsonMapper;

record Item(String name, int qty, double price) { }

record Order(String id, String customer, List<Item> items) {
    double total() {
        return items.stream().mapToDouble(i -> i.qty() * i.price()).sum();
    }
}

public class OrderJson {
    public static void main(String[] args) {
        int roll = 12;                                         // change to your roll number
        String[] names = { "Masala Dosa", "Paneer Roll", "Cold Coffee", "Veg Biryani", "Gulab Jamun" };
        double[] prices = { 120, 150, 90, 180, 60 };

        Order order = new Order("ORD-" + roll, "Asha", List.of(
            new Item(names[roll % 5], 1 + roll % 3, prices[roll % 5]),
            new Item(names[(roll + 2) % 5], 1, prices[(roll + 2) % 5])));

        JsonMapper mapper = JsonMapper.builder().build();
        String json = mapper.writerWithDefaultPrettyPrinter().writeValueAsString(order);
        System.out.println(json);

        Order back = mapper.readValue(json, Order.class);
        System.out.println("Read back: " + back.id() + " with " + back.items().size() + " items, total " + back.total());
        System.out.println("Customer field: " + mapper.readTree(json).get("customer").asString());
    }
}` },
    { title: 'Log UPI id checks with SLF4J', level: 'Easy', lab: 'E18 · logging',
      scenario: 'A payment gateway checks UPI ids before sending money. Operations staff read the logs, not the console, so every check must be logged at the right level, and a bad amount must be logged as an error.',
      task: ['Create <code>private static final Logger log = LoggerFactory.getLogger(UpiCheck.class);</code>', 'Check 4 ids with a regex: INFO for valid, WARN for invalid.', 'Parse the amount "12a"; on NumberFormatException log an ERROR with the bad text.', 'Add one DEBUG line and notice that it is not printed. Finish with an INFO summary.'],
      eclipse: ['slf4j-simple prints to the error stream, so Eclipse shows these lines in red. That is normal, not an error.', 'Try <code>-Dorg.slf4j.simpleLogger.defaultLogLevel=debug</code> in Run Configurations › Arguments › VM arguments to see the DEBUG line.'],
      output: '[main] INFO UpiCheck - Valid UPI id asha.patel@okaxis\n[main] INFO UpiCheck - Valid UPI id ravi@ybl\n[main] WARN UpiCheck - Invalid UPI id meera@@paytm\n[main] WARN UpiCheck - Invalid UPI id imran\n[main] ERROR UpiCheck - Could not read amount \'12a\'\n[main] INFO UpiCheck - Checked 4 ids, 2 valid',
      hints: ['A simple UPI pattern: <code>[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}</code>.', 'Placeholders: <code>log.warn("Invalid UPI id {}", id)</code>.'],
      solution: J`import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

public class UpiCheck {
    private static final Logger log = LoggerFactory.getLogger(UpiCheck.class);

    static boolean isValid(String id) {
        return id.matches("[a-zA-Z0-9._-]{2,256}@[a-zA-Z]{2,64}");
    }

    public static void main(String[] args) {
        String[] ids = { "asha.patel@okaxis", "ravi@ybl", "meera@@paytm", "imran" };
        int valid = 0;
        for (String id : ids) {
            if (isValid(id)) {
                log.info("Valid UPI id {}", id);
                valid++;
            } else {
                log.warn("Invalid UPI id {}", id);
            }
        }

        String raw = "12a";
        try {
            Integer.parseInt(raw);
        } catch (NumberFormatException e) {
            log.error("Could not read amount '{}'", raw);
        }

        log.debug("This line is hidden at the default INFO level");
        log.info("Checked {} ids, {} valid", ids.length, valid);
    }
}` }
  ],
  links: [
    { t: 'Maven in 5 minutes', u: 'https://maven.apache.org/guides/getting-started/maven-in-five-minutes.html' },
    { t: 'dev.java: Reflection', u: 'https://dev.java/learn/api/reflection-method-handles/' },
    { t: 'SLF4J user manual', u: 'https://www.slf4j.org/manual.html' }
  ]
},

/* ───────────────────────── Topic 3 ───────────────────────── */
{
  id: 'http', glyph: '200',
  title: 'HTTP, REST and HttpClient',
  short: 'Request and response, status codes, GET, POST, PUT and DELETE, REST-style URLs, and calling an API with java.net.http.HttpClient.',
  sessions: 'Theory T-35 · Lab P-35',
  analogy: 'HTTP is ordering at a counter: you say what you want (method and address), maybe hand over a form (body), and get back a token number that tells you how it went (status code) along with your food (response body).',
  notes: [
    { h: 'Request and response',
      b: '<p>Every app that talks to a server (UPI apps, IRCTC, Swiggy) uses <b>HTTP</b>. The client sends a <b>request</b>; the server sends back a <b>response</b>. Both have a first line, <b>headers</b> (extra information such as <code>Content-Type: application/json</code>), and an optional <b>body</b>.</p>',
      pre: 'REQUEST                                   RESPONSE\nPOST /transfers HTTP/1.1                  HTTP/1.1 201 Created\nHost: api.bank.example                    Content-Type: application/json\nContent-Type: application/json\n                                          {"status":"created","id":"T-1001"}\n{"from":"1001","to":"1002","amount":500}' },
    { h: 'Methods and REST',
      b: '<p><b>REST</b> is a style of designing APIs: each thing is a <b>resource</b> with a URL (<code>/students</code>, <code>/students/101</code>), and the HTTP method says what to do with it.</p><div class="scroll"><table><thead><tr><th>Method</th><th>Meaning</th><th>Example</th><th>Success code</th></tr></thead><tbody><tr><td>GET</td><td>read</td><td>GET /students/101</td><td>200 OK</td></tr><tr><td>POST</td><td>create</td><td>POST /students (body: JSON)</td><td>201 Created</td></tr><tr><td>PUT</td><td>replace / update</td><td>PUT /students/101</td><td>200 OK</td></tr><tr><td>DELETE</td><td>remove</td><td>DELETE /students/101</td><td>204 No Content</td></tr></tbody></table></div><p>Notice the match with CRUD and with your repository methods. Use nouns in URLs, not verbs: <code>/students</code>, not <code>/getStudents</code>.</p>' },
    { h: 'Status codes',
      b: '<p>The first digit tells the family: <b>2xx</b> success, <b>3xx</b> go elsewhere, <b>4xx</b> the client made a mistake, <b>5xx</b> the server failed.</p><div class="scroll"><table><thead><tr><th>Code</th><th>Meaning</th><th>When</th></tr></thead><tbody><tr><td>200</td><td>OK</td><td>data returned</td></tr><tr><td>201</td><td>Created</td><td>POST made a new record</td></tr><tr><td>204</td><td>No Content</td><td>deleted, nothing to return</td></tr><tr><td>400</td><td>Bad Request</td><td>marks = 150, missing field</td></tr><tr><td>401 / 403</td><td>Unauthorised / Forbidden</td><td>not logged in / not allowed</td></tr><tr><td>404</td><td>Not Found</td><td>no student 999</td></tr><tr><td>405</td><td>Method Not Allowed</td><td>DELETE on a read-only resource</td></tr><tr><td>500</td><td>Internal Server Error</td><td>a bug on the server</td></tr><tr><td>503</td><td>Service Unavailable</td><td>Tatkal rush: server busy, try later</td></tr></tbody></table></div>' },
    { h: 'Calling an API with HttpClient',
      b: '<p>Since Java 11 the JDK has a built-in client, <code>java.net.http.HttpClient</code>. Three objects: the <b>client</b> (create once, reuse), the <b>request</b> (method, URI, headers, body) and the <b>response</b> (status code, headers, body). <code>send</code> waits for the reply; <code>sendAsync</code> returns a CompletableFuture, which you met in Unit 4.</p>',
      java: J`HttpClient client = HttpClient.newHttpClient();

HttpRequest get = HttpRequest.newBuilder(URI.create("http://localhost:8081/accounts/1001")).GET().build();
HttpResponse<String> res = client.send(get, HttpResponse.BodyHandlers.ofString());
System.out.println(res.statusCode() + " " + res.body());

HttpRequest post = HttpRequest.newBuilder(URI.create("http://localhost:8081/transfers"))
        .header("Content-Type", "application/json")
        .POST(HttpRequest.BodyPublishers.ofString("{\"from\":\"1001\",\"to\":\"1002\",\"amount\":500}"))
        .build();` },
    { h: 'Handling errors well',
      b: '<p>An HTTP error code is <b>not</b> a Java exception: <code>send</code> returns normally with status 404 or 503, so always check <code>statusCode()</code>. An <code>IOException</code> means the network itself failed (server down, no internet). For 503 or a timeout, retry a few times with a growing wait (<b>backoff</b>); never retry a 400, because the same request will fail again.</p>',
      java: J`String message = switch (res.statusCode()) {
    case 200 -> "OK: " + res.body();
    case 404 -> "Not found";
    case 503 -> "Server busy, try again";
    default  -> "Unexpected status " + res.statusCode();
};` }
  ],
  clip: { title: 'Ordering at the counter: HTTP', scenes: [
    { cap: 'The client sends a request: GET slash accounts slash one thousand and one. The server sends back a response with status two hundred and a JSON body.',
      art: svg(box(20, 100, 160, 100, ['Client', 'HttpClient'], { z: 16 }) + arrow(185, 125, 445, 125, { d: .4 }) + txt(315, 105, 'GET /accounts/1001', { z: 15, c: 't b', d: .5 }) + box(450, 100, 170, 100, ['Server', 'bank API'], { z: 16, c: 'bx acf', tc: 't w', d: .2 }) + arrow(445, 180, 185, 180, { d: 1.2, c: 'acc' }) + txt(315, 205, '200 {"balance":5400}', { z: 15, c: 't acc', d: 1.4 })) },
    { cap: 'Every request has a method, an address, some headers and sometimes a body. The response has a status line, headers and a body.',
      art: svg(code(10, 40, ['POST /transfers HTTP/1.1', 'Content-Type: application/json', '', '{"from":"1001","amount":500}'], { w: 305 }) + code(330, 40, ['HTTP/1.1 201 Created', 'Content-Type: application/json', '', '{"status":"created"}'], { w: 300, d: .8 }) + txt(162, 180, 'request', { z: 16, c: 't b', d: .4 }) + txt(480, 180, 'response', { z: 16, c: 't b', d: 1 })) },
    { cap: 'REST matches HTTP methods to CRUD. GET reads, POST creates, PUT updates and DELETE removes, all on the same resource address.',
      art: svg([['GET', 'read', '/students/101'], ['POST', 'create', '/students'], ['PUT', 'update', '/students/101'], ['DELETE', 'remove', '/students/101']].map(([m, c, u], i) => box(40, 30 + i * 68, 120, 52, m, { z: 17, c: 'bx acf', tc: 't w', d: i * .35 }) + txt(230, 56 + i * 68, c, { z: 16, d: .1 + i * .35 }) + txt(430, 56 + i * 68, u, { z: 15, c: 't b', d: .2 + i * .35 })).join('')) },
    { cap: 'Status codes come in families. Two hundreds mean success, four hundreds mean the client asked wrongly, five hundreds mean the server is in trouble.',
      art: svg([['2xx', 'success', '200 201 204'], ['3xx', 'go elsewhere', '301 302'], ['4xx', 'your mistake', '400 404 405'], ['5xx', 'server trouble', '500 503']].map(([f, m, e], i) => box(20 + i * 155, 80, 140, 150, [f, m, e], { z: 15, d: i * .4, c: i === 2 ? 'bx acf' : 'bx', tc: i === 2 ? 't w' : 't' })).join('')) },
    { cap: 'HttpClient in three steps. Make the client once, build a request, and send it. The response gives you the status code and the body.',
      art: svg(code(30, 40, ['HttpClient client = HttpClient.newHttpClient();', 'HttpRequest req = HttpRequest.newBuilder(uri).GET().build();', 'HttpResponse&lt;String&gt; res = client.send(req, ofString());', 'res.statusCode()   res.body()'], { w: 580 }) + ['1', '2', '3', '4'].map((n, i) => box(590, 44 + i * 22, 22, 20, n, { z: 12, c: 'bx acf', tc: 't w', d: .4 + i * .4, r: 10 })).join('')) },
    { cap: 'At ten a.m. the Tatkal server is busy and answers five oh three. The client waits a little longer each time and tries again, and the third try works.',
      art: svg([['try 1', '503', 'wait 500 ms'], ['try 2', '503', 'wait 1000 ms'], ['try 3', '200', 'PNR: CNF']].map(([a, s, w], i) => box(40 + i * 200, 90, 160, 110, [a, s, w], { z: 16, d: i * .7, c: i === 2 ? 'bx acf' : 'bx warnb', tc: i === 2 ? 't w' : 't' }) + (i < 2 ? arrow(205 + i * 200, 145, 235 + i * 200, 145, { d: .4 + i * .7 }) : '')).join('') + txt(320, 250, 'retry 5xx with backoff · never retry 400', { z: 15, c: 't acc', d: 2.2 })) }
  ] },
  mcq: [
    { q: 'Which HTTP method should create a new order?', o: ['GET', 'POST', 'DELETE', 'HEAD'], a: 1, why: 'POST creates; it usually answers 201 Created.' },
    { q: 'Which status code means "not found"?', o: ['200', '201', '404', '500'], a: 2, why: '404: the resource does not exist.' },
    { q: 'A client sends marks = 150, which is not allowed. The best status code is…', o: ['200 OK', '400 Bad Request', '500 Internal Server Error', '503 Service Unavailable'], a: 1, why: 'The client sent invalid data: a 4xx code.' },
    { q: 'What does the 5 in 5xx tell you?', o: ['The client made a mistake', 'The server failed', 'Success', 'Redirect'], a: 1, why: '5xx = server-side problem.' },
    { q: 'Which is the most REST-style URL for one student?', o: ['/getStudent?id=101', '/students/101', '/student_get/101', '/api?action=read&id=101'], a: 1, why: 'Resources are nouns; the method says the action.' },
    { q: 'Which header tells the server the body is JSON?', o: ['Accept-Language', 'Content-Type: application/json', 'Host', 'User-Agent'], a: 1, why: 'Content-Type describes the body being sent.' },
    { q: 'HttpClient.send() gets a 404 response. What happens in Java?', o: ['An IOException is thrown', 'It returns normally; statusCode() is 404', 'The program stops', 'It retries automatically'], a: 1, why: 'HTTP errors are normal responses; check the status code yourself.' },
    { q: 'What does <code>client.sendAsync(...)</code> return?', o: ['HttpResponse', 'CompletableFuture&lt;HttpResponse&lt;T&gt;&gt;', 'void', 'String'], a: 1, why: 'It does not block; you get the response later.' },
    { q: 'Which response should you retry with backoff?', o: ['400 Bad Request', '404 Not Found', '503 Service Unavailable', '201 Created'], a: 2, why: 'A busy server may recover; a bad request will fail again.' },
    { q: 'Which code fits a successful DELETE with nothing to send back?', o: ['200', '201', '204', '404'], a: 2, why: '204 No Content.' }
  ],
  practice: [
    { title: 'Call a mock bank API with HttpClient', level: 'Medium', lab: 'E18 · P-35 HTTP client',
      scenario: r => `Your team is building a mobile front end for a bank. The real API is not ready, so the program starts a tiny mock bank server on your own computer (port 8081) and then calls it like a real client: two balance checks, a transfer of ₹${100 * (1 + r % 9)} (roll-based) and one wrong method.`,
      task: ['Copy the <code>startServer</code> and <code>send</code> methods as given (they are the mock server; you do not need to understand every line yet).', 'With HttpClient: GET /accounts/1001 and GET /accounts/9999; print status and body.', r => `POST /transfers with JSON body {"from":"1001","to":"1002","amount":${100 * (1 + r % 9)}} and Content-Type application/json.`, 'Send DELETE /accounts/1001 and print the 405. Stop the server at the end.'],
      eclipse: ['If Eclipse marks <code>com.sun.net.httpserver</code> with an access warning, the project JRE is not JDK 21: fix it in Project › Properties › Java Build Path › Libraries.', '"Address already in use" means the previous run is still alive: press the red Terminate button in the Console.'],
      output: r => `GET /accounts/1001 -> 200 {"account":"1001","balance":5400}\nGET /accounts/9999 -> 404 {"error":"account not found"}\nPOST /transfers -> 201 {"status":"created","request":{"from":"1001","to":"1002","amount":${100 * (1 + r % 9)}}}\nDELETE /accounts/1001 -> 405 {"error":"method not allowed"}`,
      hints: ['Build each request with <code>HttpRequest.newBuilder(URI.create(base + path))</code>.', 'For DELETE use <code>.DELETE()</code>; for POST use <code>.POST(HttpRequest.BodyPublishers.ofString(json))</code>.'],
      solution: J`import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.Map;

public class BankApiClient {

    // ---- Mock bank server (given). It runs inside this program on port 8081. ----
    static HttpServer startServer() throws IOException {
        Map<String, Integer> balances = Map.of("1001", 5400, "1002", 1200);
        HttpServer server = HttpServer.create(new InetSocketAddress("localhost", 8081), 0);
        server.createContext("/accounts/", ex -> {
            String acc = ex.getRequestURI().getPath().substring("/accounts/".length());
            if (!ex.getRequestMethod().equals("GET")) send(ex, 405, "{\"error\":\"method not allowed\"}");
            else if (!balances.containsKey(acc)) send(ex, 404, "{\"error\":\"account not found\"}");
            else send(ex, 200, "{\"account\":\"" + acc + "\",\"balance\":" + balances.get(acc) + "}");
        });
        server.createContext("/transfers", ex -> {
            String body = new String(ex.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
            if (!ex.getRequestMethod().equals("POST")) send(ex, 405, "{\"error\":\"use POST\"}");
            else send(ex, 201, "{\"status\":\"created\",\"request\":" + body + "}");
        });
        server.start();
        return server;
    }

    static void send(HttpExchange ex, int status, String body) throws IOException {
        byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
        ex.getResponseHeaders().set("Content-Type", "application/json");
        ex.sendResponseHeaders(status, bytes.length);
        try (OutputStream os = ex.getResponseBody()) {
            os.write(bytes);
        }
    }
    // ---- End of mock server. Your client code starts here. ----

    public static void main(String[] args) throws IOException, InterruptedException {
        int roll = 12;                                         // change to your roll number
        int amount = 100 * (1 + roll % 9);
        HttpServer server = startServer();
        HttpClient client = HttpClient.newHttpClient();
        String base = "http://localhost:8081";

        for (String acc : new String[] { "1001", "9999" }) {
            HttpRequest get = HttpRequest.newBuilder(URI.create(base + "/accounts/" + acc)).GET().build();
            HttpResponse<String> res = client.send(get, HttpResponse.BodyHandlers.ofString());
            System.out.println("GET /accounts/" + acc + " -> " + res.statusCode() + " " + res.body());
        }

        String json = "{\"from\":\"1001\",\"to\":\"1002\",\"amount\":" + amount + "}";
        HttpRequest post = HttpRequest.newBuilder(URI.create(base + "/transfers"))
                .header("Content-Type", "application/json")
                .POST(HttpRequest.BodyPublishers.ofString(json))
                .build();
        HttpResponse<String> created = client.send(post, HttpResponse.BodyHandlers.ofString());
        System.out.println("POST /transfers -> " + created.statusCode() + " " + created.body());

        HttpRequest delete = HttpRequest.newBuilder(URI.create(base + "/accounts/1001")).DELETE().build();
        HttpResponse<String> refused = client.send(delete, HttpResponse.BodyHandlers.ofString());
        System.out.println("DELETE /accounts/1001 -> " + refused.statusCode() + " " + refused.body());

        server.stop(0);
    }
}` },
    { title: 'PNR status with retry on 503', level: 'Medium', lab: 'E18 · status codes and backoff',
      scenario: r => `At 10 a.m. Tatkal opens and the railway server is overloaded. The mock server answers 503 for the first ${1 + r % 3} request(s) (roll-based), then the PNR status. Your client must retry politely, at most 3 tries, waiting longer each time, and must not retry a 404.`,
      task: ['Use the given mock server: <code>/pnr/4521873690</code> returns 503 a few times, then 200; any other PNR returns 404.', 'Write <code>fetchPnr(client, pnr)</code> with up to 3 attempts; wait 500 ms × attempt number after each 503.', 'Turn status codes into messages with a <code>switch</code> expression.', 'Check PNR 4521873690 and then 1111111111.'],
      eclipse: ['Watch the pauses in the Console: the waits are real.', 'Change the busy count in startServer to 5 to see the "giving up" message.'],
      output: r => { const busy = 1 + r % 3; const lines = []; for (let a = 1; a <= 3; a++) { if (a <= busy) { lines.push(a < 3 ? `Attempt ${a}: 503 server busy, retrying in ${500 * a} ms` : `Attempt ${a}: 503 server busy, giving up`); } else { lines.push(`Attempt ${a}: 200 {"pnr":"4521873690","status":"CNF","coach":"B2","berth":34}`); break; } } if (busy >= 3) lines.push('PNR 4521873690: try again later'); lines.push('Attempt 1: 404 PNR not found, not retrying'); return lines.join('\n'); },
      hints: ['Count requests in the server with an <code>AtomicInteger</code>, because the server handles requests on its own thread.', 'Thread.sleep(500L * attempt) gives 500, 1000 ms.'],
      solution: J`import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import java.io.IOException;
import java.io.OutputStream;
import java.net.InetSocketAddress;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicInteger;

public class PnrStatus {

    // ---- Mock railway server (given): busy for the first few calls. ----
    static HttpServer startServer(int busyCalls) throws IOException {
        AtomicInteger calls = new AtomicInteger();
        HttpServer server = HttpServer.create(new InetSocketAddress("localhost", 8082), 0);
        server.createContext("/pnr/", ex -> {
            String pnr = ex.getRequestURI().getPath().substring("/pnr/".length());
            if (!pnr.equals("4521873690")) send(ex, 404, "{\"error\":\"PNR not found\"}");
            else if (calls.incrementAndGet() <= busyCalls) send(ex, 503, "{\"error\":\"server busy\"}");
            else send(ex, 200, "{\"pnr\":\"4521873690\",\"status\":\"CNF\",\"coach\":\"B2\",\"berth\":34}");
        });
        server.start();
        return server;
    }

    static void send(HttpExchange ex, int status, String body) throws IOException {
        byte[] bytes = body.getBytes(StandardCharsets.UTF_8);
        ex.sendResponseHeaders(status, bytes.length);
        try (OutputStream os = ex.getResponseBody()) {
            os.write(bytes);
        }
    }
    // ---- End of mock server. ----

    static void fetchPnr(HttpClient client, String pnr) throws IOException, InterruptedException {
        HttpRequest req = HttpRequest.newBuilder(URI.create("http://localhost:8082/pnr/" + pnr)).GET().build();
        for (int attempt = 1; attempt <= 3; attempt++) {
            HttpResponse<String> res = client.send(req, HttpResponse.BodyHandlers.ofString());
            String message = switch (res.statusCode()) {
                case 200 -> res.body();
                case 404 -> "PNR not found, not retrying";
                case 503 -> attempt < 3 ? "server busy, retrying in " + 500 * attempt + " ms" : "server busy, giving up";
                default -> "unexpected status";
            };
            System.out.println("Attempt " + attempt + ": " + res.statusCode() + " " + message);
            if (res.statusCode() != 503) return;
            if (attempt < 3) Thread.sleep(500L * attempt);
        }
        System.out.println("PNR " + pnr + ": try again later");
    }

    public static void main(String[] args) throws IOException, InterruptedException {
        int roll = 12;                                         // change to your roll number
        HttpServer server = startServer(1 + roll % 3);
        HttpClient client = HttpClient.newHttpClient();
        fetchPnr(client, "4521873690");
        fetchPnr(client, "1111111111");
        server.stop(0);
    }
}` }
  ],
  links: [
    { t: 'MDN: HTTP response status codes', u: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status' },
    { t: 'Java 21 API: HttpClient', u: 'https://docs.oracle.com/en/java/javase/21/docs/api/java.net.http/java/net/http/HttpClient.html' },
    { t: 'Spring guide: Building a RESTful Web Service', u: 'https://spring.io/guides/gs/rest-service' }
  ]
},

/* ───────────────────────── Topic 4 ───────────────────────── */
{
  id: 'layers', glyph: '≡',
  title: 'Layered architecture and dependency injection',
  short: 'Controller, service and repository layers, the dependency injection idea, and interface-based design that makes code easy to test and replace. This is the E18 mini project.',
  sessions: 'Theory T-35 · Lab P-35, P-36 (E18)',
  analogy: 'A restaurant: the customer gives the order to the waiter (controller), the kitchen cooks by the rules (service), and the store room supplies ingredients (repository). The waiter never walks into the store room.',
  notes: [
    { h: 'Why layers?',
      b: '<p>A beginner project puts input, rules and SQL in one huge <code>main</code>. It works until you need to change anything. Real applications split the work into <b>layers</b>, each with one job, and each talks only to the layer below it.</p><div class="scroll"><table><thead><tr><th>Layer</th><th>Job</th><th>Knows about</th><th>Example method</th></tr></thead><tbody><tr><td>Controller</td><td>take input, show output (console menu now, web endpoint later)</td><td>service</td><td>handle("add 101 Asha 78")</td></tr><tr><td>Service</td><td>business rules and validation</td><td>repository interface</td><td>add(roll, name, marks)</td></tr><tr><td>Repository</td><td>store and fetch data, all SQL lives here</td><td>database</td><td>save(student), findByRoll(101)</td></tr><tr><td>Model</td><td>the data itself</td><td>nothing</td><td>record Student(roll, name, marks)</td></tr></tbody></table></div>' },
    { h: 'Package layout for the mini project',
      b: '<p>One package per layer. Lab rule: <b>SQL only in the repository</b>, never in the menu.</p>',
      pre: 'src/main/java/in/ljica/result/\n├── Main.java                         ← creates the objects and wires them\n├── model/Student.java                ← record\n├── repository/StudentRepository.java ← interface\n├── repository/InMemoryStudentRepository.java\n├── repository/JdbcStudentRepository.java\n├── service/StudentService.java       ← rules\n├── service/StudentNotFoundException.java\n└── controller/ConsoleMenu.java       ← Scanner input, printing' },
    { h: 'Program to an interface',
      b: '<p>The service depends on the <code>StudentRepository</code> <b>interface</b>, not on a class. Today you pass an in-memory version (fast, no database); tomorrow a JDBC version; in tests a fake. The service code never changes. This is the "O" and "D" of SOLID from Unit 2 in action.</p>',
      java: J`public interface StudentRepository {
    void save(Student s);
    Optional<Student> findByRoll(int roll);
    List<Student> findAll();
    boolean deleteByRoll(int roll);
}` },
    { h: 'Dependency injection: hand it in, do not create it',
      b: '<p>If the service wrote <code>new JdbcStudentRepository()</code> inside itself, it would be stuck with it forever. Instead it <b>receives</b> its repository through the constructor. Someone outside (our <code>Main</code>, later Spring) decides which one. That is <b>dependency injection</b>: objects get their helpers handed to them.</p>',
      java: J`public class StudentService {
    private final StudentRepository repo;

    public StudentService(StudentRepository repo) {   // injected
        this.repo = repo;
    }
}

// Main.java: the only place that chooses
StudentRepository repo = new InMemoryStudentRepository();   // or new JdbcStudentRepository(con)
StudentService service = new StudentService(repo);
new ConsoleMenu(service).run(new Scanner(System.in));` },
    { h: 'Mini project checklist (E18)',
      b: '<p>Your domain is chosen by roll no. mod 4: <b>0</b> Bank transfer, <b>1</b> Student result, <b>2</b> Food order, <b>3</b> Train booking. The exercises below build <b>Student result</b> as the worked example; build the same layers for your own domain.</p><ul><li>4 menu actions: add, list, update, delete</li><li>Input validation and a custom exception</li><li>PreparedStatement only; password in db.properties, not in Git</li><li>Logging with SLF4J</li><li>5 JUnit tests, including error cases</li><li>README with run steps, at least 6 small Git commits</li><li>A 5-minute demo; in the viva, explain every layer</li></ul>' }
  ],
  clip: { title: 'The restaurant: layers', scenes: [
    { cap: 'A restaurant runs in layers. The customer talks to the waiter, the waiter passes the order to the kitchen, and the kitchen gets ingredients from the store room.',
      art: svg([['Customer', 'you'], ['Waiter', 'controller'], ['Kitchen', 'service'], ['Store room', 'repository']].map(([a, b], i) => box(15 + i * 157, 100, 140, 100, [a, b], { z: 15, d: i * .5, c: i === 0 ? 'bx' : 'bx acf', tc: i === 0 ? 't' : 't w' }) + (i < 3 ? arrow(157 + i * 157, 150, 170 + i * 157, 150, { d: .3 + i * .5 }) : '')).join('') + txt(320, 250, 'each layer talks only to the next one', { z: 15, c: 't acc', d: 2.2 })) },
    { cap: 'The same idea in code. The console menu reads commands, the service checks the rules, the repository stores the data, and the model is the student record itself.',
      art: svg([['ConsoleMenu', 'input / output'], ['StudentService', 'rules, validation'], ['StudentRepository', 'SQL lives here'], ['PostgreSQL', 'tables']].map(([a, b], i) => box(150, 15 + i * 75, 340, 58, [a, b], { z: 15, d: i * .4, c: i === 1 ? 'bx acf' : 'bx', tc: i === 1 ? 't w' : 't' }) + (i < 3 ? arrow(320, 75 + i * 75, 320, 88 + i * 75, { d: .2 + i * .4 }) : '')).join('') + box(520, 120, 100, 80, ['Student', 'record'], { z: 14, d: 1.8 })) },
    { cap: 'Without layers, the menu code does everything: reads input, checks marks, writes SQL. One change breaks three things. That is the classic beginner mistake.',
      art: svg(box(160, 40, 320, 220, '', { c: 'bx warnb' }) + txt(320, 65, 'main()  — 400 lines', { z: 16, c: 't b' }) + ['Scanner input', 'if (marks > 100) …', '"INSERT … \'" + name + "\'"', 'System.out.println', '"DELETE …"'].map((s, i) => txt(320, 105 + i * 32, s, { z: 14, d: .3 + i * .3 })).join('') + txt(560, 150, ['hard to', 'test or', 'change'], { z: 15, c: 't acc', d: 2 })) },
    { cap: 'Dependency injection: the service does not build its own repository. Main creates one and hands it in through the constructor.',
      art: svg(box(30, 40, 180, 70, 'Main', { z: 18 }) + box(30, 180, 220, 70, 'InMemoryStudentRepository', { z: 13, d: .4 }) + arrow(120, 115, 120, 175, { d: .6 }) + arrow(255, 215, 375, 215, { d: 1.1, c: 'acc' }) + txt(315, 195, 'handed in', { z: 14, c: 't acc', d: 1.2 }) + box(380, 170, 240, 90, ['StudentService', '(StudentRepository repo)'], { z: 14, c: 'bx acf', tc: 't w', d: 1.4 })) },
    { cap: 'Because the service only knows the interface, you can swap the in-memory store for the database version without touching one line of the service.',
      art: svg(box(200, 30, 240, 60, 'StudentService', { z: 16, c: 'bx acf', tc: 't w' }) + arrow(320, 95, 320, 135, { d: .3 }) + box(180, 140, 280, 50, '«interface» StudentRepository', { z: 14, d: .5 }) + arrow(250, 195, 140, 235, { d: .8 }) + arrow(390, 195, 500, 235, { d: .8 }) + box(30, 240, 220, 50, 'InMemory… (fast)', { z: 14, d: 1 }) + box(390, 240, 220, 50, 'Jdbc… (PostgreSQL)', { z: 14, d: 1.2 })) },
    { cap: 'Tests get the same benefit. Give the service an in-memory repository and five tests run in a blink, with no database needed.',
      art: svg(box(30, 60, 200, 180, ['StudentServiceTest', '✓ add valid', '✓ marks 150 rejected', '✓ missing roll', '✓ update', '✓ delete'], { z: 13 }) + arrow(235, 150, 315, 150, { d: .6 }) + box(320, 110, 140, 80, 'service', { z: 16, c: 'bx acf', tc: 't w', d: .8 }) + arrow(465, 150, 500, 150, { d: 1 }) + box(505, 110, 115, 80, ['fake', 'repo'], { z: 15, d: 1.2 }) + txt(320, 280, '5 tests, 0 databases, 0.1 s', { z: 16, c: 't acc', d: 1.6 })) }
  ] },
  mcq: [
    { q: 'Which layer should contain the SQL?', o: ['Controller', 'Service', 'Repository', 'Model'], a: 2, why: 'Lab rule: SQL only in the repository.' },
    { q: 'Where should "marks must be 0 to 100" be checked?', o: ['Repository', 'Service', 'Model only', 'In the database only'], a: 1, why: 'Business rules and validation belong in the service.' },
    { q: 'The console menu (and later a REST endpoint) is which layer?', o: ['Controller', 'Service', 'Repository', 'Model'], a: 0, why: 'The controller takes input and shows output.' },
    { q: 'What is dependency injection?', o: ['Inserting SQL into a query', 'Giving an object its helpers from outside, for example through the constructor', 'Adding a Maven dependency', 'Calling a static method'], a: 1, why: 'The service receives its repository instead of creating it.' },
    { q: 'Why does StudentService depend on the StudentRepository interface rather than JdbcStudentRepository?', o: ['Interfaces run faster', 'So any implementation (in-memory, JDBC, fake) can be swapped in without changing the service', 'Java requires it', 'To avoid exceptions'], a: 1, why: 'Interface-based design makes code easy to replace and test.' },
    { q: 'In which class should the program choose InMemory or Jdbc repository?', o: ['StudentService', 'ConsoleMenu', 'Main (the wiring code)', 'Student'], a: 2, why: 'One place does the wiring; later Spring does it for you.' },
    { q: 'A method <code>printMenu()</code> belongs in…', o: ['Repository', 'Service', 'Controller', 'Model'], a: 2, why: 'It is about input and output.' },
    { q: 'Why can service tests use an in-memory repository?', o: ['Tests cannot use databases', 'It makes tests fast and independent of a database, and the service cannot tell the difference', 'JUnit requires it', 'To skip validation'], a: 1, why: 'Same interface, so the service behaves the same.' },
    { q: 'Which is a sign of a badly layered app?', o: ['A record for the model', 'SQL strings inside the menu code', 'An interface for the repository', 'Constructor injection'], a: 1, why: 'The controller should never talk to the database directly.' },
    { q: 'Which is the correct direction of calls?', o: ['Repository → Service → Controller', 'Controller → Service → Repository', 'Service → Controller → Repository', 'Model → Controller'], a: 1, why: 'Each layer calls only the layer below it.' }
  ],
  practice: [
    { title: 'Layered Student result app (in memory)', level: 'Medium', lab: 'E18 · P-35',
      scenario: 'The exam cell wants a small console tool to add, list, update and delete student results. Build it with proper layers so that, in the next exercise, the storage can move to PostgreSQL without touching the rules or the menu.',
      task: ['model: <code>record Student(int roll, String name, int marks)</code> with a <code>grade()</code> method.', 'repository: the <code>StudentRepository</code> interface and an <code>InMemoryStudentRepository</code> using a TreeMap.', 'service: <code>StudentService</code> with add (name not blank, marks 0 to 100, no duplicate roll), list, find, updateMarks, remove; throw <code>StudentNotFoundException</code> for a missing roll.', 'controller: <code>ConsoleMenu</code> reads commands with a Scanner and catches the exceptions. Main wires everything.'],
      input: 'add 101 Asha 78\nadd 102 Ravi 64\nadd 103 Kiran 150\nadd 103 Kiran 38\nlist\nupdate 102 71\ndelete 104\ndelete 103\nlist\nexit',
      eclipse: ['Create the packages first: right-click src/main/java › New › Package › in.ljica.result.model (then repository, service, controller).', 'New › Interface for StudentRepository; New › Class for InMemoryStudentRepository with "Add" interface, and tick "Inherited abstract methods": Eclipse writes the method stubs.', 'Paste the sample input into the Console after starting the program, or set Run Configurations › Common › Input File.'],
      output: 'Commands: add <roll> <name> <marks> | list | update <roll> <marks> | delete <roll> | exit\nAdded Asha\nAdded Ravi\nError: marks must be 0 to 100\nAdded Kiran\n101  Asha   78  Distinction\n102  Ravi   64  First\n103  Kiran  38  Fail\nUpdated 102\nError: no student with roll 104\nDeleted 103\n101  Asha   78  Distinction\n102  Ravi   71  First\nBye',
      hints: ['ConsoleMenu splits each line with <code>line.trim().split("\\\\s+")</code> and uses a switch on the first word.', 'Catch <code>IllegalArgumentException</code> and <code>StudentNotFoundException</code> in the menu and print "Error: " + message.', 'Keep Scanner only in the controller; the service never prints anything.'],
      solution: J`// File: src/main/java/in/ljica/result/model/Student.java
package in.ljica.result.model;

public record Student(int roll, String name, int marks) {
    public String grade() {
        if (marks >= 75) return "Distinction";
        if (marks >= 60) return "First";
        if (marks >= 40) return "Pass";
        return "Fail";
    }
}
// File: src/main/java/in/ljica/result/repository/StudentRepository.java
package in.ljica.result.repository;

import in.ljica.result.model.Student;
import java.util.List;
import java.util.Optional;

public interface StudentRepository {
    void save(Student s);                    // insert or replace
    Optional<Student> findByRoll(int roll);
    List<Student> findAll();                 // sorted by roll
    boolean deleteByRoll(int roll);
}
// File: src/main/java/in/ljica/result/repository/InMemoryStudentRepository.java
package in.ljica.result.repository;

import in.ljica.result.model.Student;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import java.util.TreeMap;

public class InMemoryStudentRepository implements StudentRepository {
    private final Map<Integer, Student> data = new TreeMap<>();

    @Override public void save(Student s) { data.put(s.roll(), s); }
    @Override public Optional<Student> findByRoll(int roll) { return Optional.ofNullable(data.get(roll)); }
    @Override public List<Student> findAll() { return new ArrayList<>(data.values()); }
    @Override public boolean deleteByRoll(int roll) { return data.remove(roll) != null; }
}
// File: src/main/java/in/ljica/result/service/StudentNotFoundException.java
package in.ljica.result.service;

public class StudentNotFoundException extends RuntimeException {
    public StudentNotFoundException(int roll) {
        super("no student with roll " + roll);
    }
}
// File: src/main/java/in/ljica/result/service/StudentService.java
package in.ljica.result.service;

import in.ljica.result.model.Student;
import in.ljica.result.repository.StudentRepository;
import java.util.List;
import java.util.Optional;

public class StudentService {
    private final StudentRepository repo;

    public StudentService(StudentRepository repo) {     // dependency injection
        this.repo = repo;
    }

    public Student add(int roll, String name, int marks) {
        if (name == null || name.isBlank()) throw new IllegalArgumentException("name is required");
        checkMarks(marks);
        if (repo.findByRoll(roll).isPresent()) throw new IllegalArgumentException("roll " + roll + " already exists");
        Student s = new Student(roll, name, marks);
        repo.save(s);
        return s;
    }

    public List<Student> list() { return repo.findAll(); }

    public Optional<Student> find(int roll) { return repo.findByRoll(roll); }

    public Student updateMarks(int roll, int marks) {
        checkMarks(marks);
        Student old = repo.findByRoll(roll).orElseThrow(() -> new StudentNotFoundException(roll));
        Student updated = new Student(roll, old.name(), marks);
        repo.save(updated);
        return updated;
    }

    public void remove(int roll) {
        if (!repo.deleteByRoll(roll)) throw new StudentNotFoundException(roll);
    }

    private void checkMarks(int marks) {
        if (marks < 0 || marks > 100) throw new IllegalArgumentException("marks must be 0 to 100");
    }
}
// File: src/main/java/in/ljica/result/controller/ConsoleMenu.java
package in.ljica.result.controller;

import in.ljica.result.model.Student;
import in.ljica.result.service.StudentNotFoundException;
import in.ljica.result.service.StudentService;
import java.util.Scanner;

public class ConsoleMenu {
    private final StudentService service;

    public ConsoleMenu(StudentService service) {
        this.service = service;
    }

    public void run(Scanner in) {
        System.out.println("Commands: add <roll> <name> <marks> | list | update <roll> <marks> | delete <roll> | exit");
        while (in.hasNextLine()) {
            String[] p = in.nextLine().trim().split("\\s+");
            try {
                switch (p[0]) {
                    case "add" -> System.out.println("Added " + service.add(Integer.parseInt(p[1]), p[2], Integer.parseInt(p[3])).name());
                    case "list" -> {
                        for (Student s : service.list())
                            System.out.printf("%-4d %-6s %-3d %s%n", s.roll(), s.name(), s.marks(), s.grade());
                    }
                    case "update" -> { service.updateMarks(Integer.parseInt(p[1]), Integer.parseInt(p[2])); System.out.println("Updated " + p[1]); }
                    case "delete" -> { service.remove(Integer.parseInt(p[1])); System.out.println("Deleted " + p[1]); }
                    case "exit" -> { System.out.println("Bye"); return; }
                    default -> System.out.println("Unknown command");
                }
            } catch (IllegalArgumentException | StudentNotFoundException e) {
                System.out.println("Error: " + e.getMessage());
            } catch (ArrayIndexOutOfBoundsException e) {
                System.out.println("Error: missing values");
            }
        }
    }
}
// File: src/main/java/in/ljica/result/Main.java
package in.ljica.result;

import in.ljica.result.controller.ConsoleMenu;
import in.ljica.result.repository.InMemoryStudentRepository;
import in.ljica.result.repository.StudentRepository;
import in.ljica.result.service.StudentService;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) {
        StudentRepository repo = new InMemoryStudentRepository();   // the only line that picks the storage
        StudentService service = new StudentService(repo);
        new ConsoleMenu(service).run(new Scanner(System.in));
    }
}` },
    { title: 'Swap in a PostgreSQL repository', level: 'Hard', lab: 'E18 · P-35, P-36',
      scenario: 'The exam cell liked the tool but lost all data when it closed. Move storage to PostgreSQL by writing one new class and changing one line in Main. The service and the menu must not change at all: that is the proof your layers work.',
      files: { 'db.properties': DBPROPS },
      task: ['Write <code>JdbcStudentRepository implements StudentRepository</code>; its constructor receives a Connection and creates table <code>result_student</code> if needed.', '<code>save</code> uses PostgreSQL\'s upsert: <code>INSERT … ON CONFLICT (roll) DO UPDATE SET …</code>. Every query uses PreparedStatement.', 'Put the connect code in a small <code>Db</code> class. In Main, open the connection with try-with-resources and pass a JdbcStudentRepository to the service.', 'Run with the same input as before (on an empty table), then run again with just <code>list</code> and <code>exit</code>: the data is still there.'],
      input: 'add 101 Asha 78\nadd 102 Ravi 64\nadd 103 Kiran 150\nadd 103 Kiran 38\nlist\nupdate 102 71\ndelete 104\ndelete 103\nlist\nexit',
      eclipse: ['Use Ctrl+1 on the class name after typing <code>implements StudentRepository</code> › "Add unimplemented methods".', 'Wrap SQLException in a RuntimeException inside the repository, so the interface does not have to change.', 'Check the table in pgAdmin (or psql: <code>SELECT * FROM result_student;</code>) after the run.'],
      output: 'Commands: add <roll> <name> <marks> | list | update <roll> <marks> | delete <roll> | exit\nAdded Asha\nAdded Ravi\nError: marks must be 0 to 100\nAdded Kiran\n101  Asha   78  Distinction\n102  Ravi   64  First\n103  Kiran  38  Fail\nUpdated 102\nError: no student with roll 104\nDeleted 103\n101  Asha   78  Distinction\n102  Ravi   71  First\nBye',
      hints: ['The output is exactly the same as the in-memory version. That is the point.', 'A small private method <code>Student map(ResultSet rs)</code> avoids repeating the column reading.', 'For a fresh start while testing, run <code>DELETE FROM result_student;</code> in psql.'],
      solution: J`// File: src/main/java/in/ljica/result/Db.java
package in.ljica.result;

import java.io.FileInputStream;
import java.io.IOException;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
import java.util.Properties;

public class Db {
    public static Connection connect() throws IOException, SQLException {
        Properties p = new Properties();
        try (FileInputStream in = new FileInputStream("db.properties")) {
            p.load(in);
        }
        return DriverManager.getConnection(p.getProperty("db.url"), p.getProperty("db.user"), p.getProperty("db.password"));
    }
}
// File: src/main/java/in/ljica/result/repository/JdbcStudentRepository.java
package in.ljica.result.repository;

import in.ljica.result.model.Student;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

public class JdbcStudentRepository implements StudentRepository {
    private final Connection con;

    public JdbcStudentRepository(Connection con) {
        this.con = con;
        try (Statement st = con.createStatement()) {
            st.execute("CREATE TABLE IF NOT EXISTS result_student (roll INT PRIMARY KEY, name VARCHAR(40) NOT NULL, marks INT NOT NULL)");
        } catch (SQLException e) {
            throw new RuntimeException("Could not create table", e);
        }
    }

    @Override
    public void save(Student s) {
        String sql = "INSERT INTO result_student (roll, name, marks) VALUES (?, ?, ?) "
                   + "ON CONFLICT (roll) DO UPDATE SET name = EXCLUDED.name, marks = EXCLUDED.marks";
        try (PreparedStatement ps = con.prepareStatement(sql)) {
            ps.setInt(1, s.roll());
            ps.setString(2, s.name());
            ps.setInt(3, s.marks());
            ps.executeUpdate();
        } catch (SQLException e) {
            throw new RuntimeException("Could not save " + s.roll(), e);
        }
    }

    @Override
    public Optional<Student> findByRoll(int roll) {
        try (PreparedStatement ps = con.prepareStatement("SELECT roll, name, marks FROM result_student WHERE roll = ?")) {
            ps.setInt(1, roll);
            try (ResultSet rs = ps.executeQuery()) {
                return rs.next() ? Optional.of(map(rs)) : Optional.empty();
            }
        } catch (SQLException e) {
            throw new RuntimeException("Could not read " + roll, e);
        }
    }

    @Override
    public List<Student> findAll() {
        List<Student> list = new ArrayList<>();
        try (PreparedStatement ps = con.prepareStatement("SELECT roll, name, marks FROM result_student ORDER BY roll");
             ResultSet rs = ps.executeQuery()) {
            while (rs.next()) list.add(map(rs));
        } catch (SQLException e) {
            throw new RuntimeException("Could not list students", e);
        }
        return list;
    }

    @Override
    public boolean deleteByRoll(int roll) {
        try (PreparedStatement ps = con.prepareStatement("DELETE FROM result_student WHERE roll = ?")) {
            ps.setInt(1, roll);
            return ps.executeUpdate() == 1;
        } catch (SQLException e) {
            throw new RuntimeException("Could not delete " + roll, e);
        }
    }

    private Student map(ResultSet rs) throws SQLException {
        return new Student(rs.getInt("roll"), rs.getString("name"), rs.getInt("marks"));
    }
}
// File: src/main/java/in/ljica/result/Main.java
package in.ljica.result;

import in.ljica.result.controller.ConsoleMenu;
import in.ljica.result.repository.JdbcStudentRepository;
import in.ljica.result.repository.StudentRepository;
import in.ljica.result.service.StudentService;
import java.sql.Connection;
import java.util.Scanner;

public class Main {
    public static void main(String[] args) throws Exception {
        try (Connection con = Db.connect()) {
            StudentRepository repo = new JdbcStudentRepository(con);    // the one line that changed
            StudentService service = new StudentService(repo);
            new ConsoleMenu(service).run(new Scanner(System.in));
        }
    }
}` },
    { title: 'Five JUnit tests for the service', level: 'Medium', lab: 'E18 · P-36',
      scenario: 'Before the demo, the faculty asks: "How do you know your rules work?" Write 5 JUnit 5 tests for StudentService, including the error cases. Use the in-memory repository so the tests need no database.',
      task: ['Create <code>src/test/java/in/ljica/result/service/StudentServiceTest.java</code>.', 'In <code>@BeforeEach</code>, make a fresh service with a new InMemoryStudentRepository.', 'Test: valid add, marks 150 rejected, duplicate roll rejected, update of a missing roll throws StudentNotFoundException, update then list shows the new marks and grade.', 'Run with Run As › JUnit Test (or <code>mvn test</code>) and get a green bar.'],
      eclipse: ['Right-click StudentService › New › JUnit Test Case, choose "New JUnit Jupiter test" and the source folder <b>src/test/java</b>.', 'A green bar in the JUnit view means all 5 passed. Break a rule in the service on purpose and watch one test go red.'],
      output: 'Tests run: 5, Failures: 0, Errors: 0, Skipped: 0',
      hints: ['<code>assertThrows(IllegalArgumentException.class, () -> service.add(103, "Kiran", 150))</code>', 'Check the message too: <code>assertEquals("marks must be 0 to 100", e.getMessage())</code>.', 'One rule per test, and give each test a name that reads like a sentence.'],
      solution: J`// File: src/test/java/in/ljica/result/service/StudentServiceTest.java
package in.ljica.result.service;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import in.ljica.result.model.Student;
import in.ljica.result.repository.InMemoryStudentRepository;
import java.util.List;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class StudentServiceTest {
    private StudentService service;

    @BeforeEach
    void setUp() {
        service = new StudentService(new InMemoryStudentRepository());   // fake storage: no database
    }

    @Test
    void addValidStudentIsListed() {
        service.add(101, "Asha", 78);
        assertEquals(List.of(new Student(101, "Asha", 78)), service.list());
    }

    @Test
    void marksAbove100AreRejected() {
        IllegalArgumentException e = assertThrows(IllegalArgumentException.class, () -> service.add(103, "Kiran", 150));
        assertEquals("marks must be 0 to 100", e.getMessage());
    }

    @Test
    void duplicateRollIsRejected() {
        service.add(101, "Asha", 78);
        assertThrows(IllegalArgumentException.class, () -> service.add(101, "Ravi", 64));
    }

    @Test
    void updatingMissingRollThrows() {
        StudentNotFoundException e = assertThrows(StudentNotFoundException.class, () -> service.updateMarks(104, 50));
        assertEquals("no student with roll 104", e.getMessage());
    }

    @Test
    void updateChangesMarksAndGrade() {
        service.add(102, "Ravi", 64);
        service.updateMarks(102, 81);
        Student s = service.find(102).orElseThrow();
        assertEquals(81, s.marks());
        assertEquals("Distinction", s.grade());
    }
}` }
  ],
  links: [
    { t: 'Spring guide: Building a RESTful Web Service (see how the layers map)', u: 'https://spring.io/guides/gs/rest-service' },
    { t: 'Coursera (Duke): Principles of Software Design', u: 'https://www.coursera.org/specializations/java-programming' }
  ]
},

/* ───────────────────────── Topic 5 ───────────────────────── */
{
  id: 'spring', glyph: 'SB',
  title: 'Bridge to Spring Boot',
  short: 'A "Hello API" preview, what Spring adds on top of what you built by hand, the same Student service as a REST API, and a learning roadmap for Spring Boot and Microservices (Semester VI).',
  sessions: 'Theory T-36 · Lab P-36 (preview)',
  analogy: 'In the mini project you were the restaurant manager who hired the waiter, cook and store keeper and introduced them to each other. Spring is a manager who reads their name badges (annotations) and does all of that for you.',
  notes: [
    { h: 'What Spring Boot adds',
      b: '<p>You already know every idea Spring uses. Spring just automates the boring parts.</p><div class="scroll"><table><thead><tr><th>You did it by hand (this course)</th><th>Spring Boot does it with</th></tr></thead><tbody><tr><td>Main created repository, service and menu and wired them</td><td><b>IoC container</b> creates and injects beans: <code>@Service</code>, <code>@Repository</code>, constructor injection</td></tr><tr><td>Console menu read commands (controller)</td><td><code>@RestController</code>, <code>@GetMapping</code>, <code>@PostMapping</code></td></tr><tr><td>Mock server with HttpServer</td><td>Embedded Tomcat starts on port 8080 automatically</td></tr><tr><td>Jackson by hand</td><td>Objects returned from controllers become JSON automatically</td></tr><tr><td>JDBC boilerplate, try-with-resources, map(ResultSet)</td><td>Spring Data JPA: <code>interface StudentRepository extends JpaRepository&lt;Student, Integer&gt;</code></td></tr><tr><td>db.properties</td><td>application.properties</td></tr><tr><td>SLF4J</td><td>SLF4J + Logback built in</td></tr><tr><td>JUnit tests</td><td>JUnit 5 + <code>@SpringBootTest</code>, MockMvc</td></tr></tbody></table></div>' },
    { h: 'Create a Spring Boot project and import it into Eclipse',
      b: '<ol><li>Open <b>start.spring.io</b>: Project <b>Maven</b>, Language Java, Spring Boot <b>4.2.x</b>, Group <code>in.ljica</code>, Artifact <code>hello</code>, Java <b>21</b>. Add the dependency <b>Spring Web</b>. Click Generate and unzip.</li><li>In Eclipse: <b>File › Import › Maven › Existing Maven Projects</b>, choose the unzipped folder. Wait for the downloads to finish (first time only).</li><li>Run <code>HelloApplication</code> with Ctrl+F11. The Console shows "Tomcat started on port 8080".</li><li>Open <code>http://localhost:8080/hello?name=Asha</code> in a browser.</li></ol><p>Optional: install <b>Spring Tools</b> from Help › Eclipse Marketplace for a Boot Dashboard and Spring-aware content assist.</p>',
      xml: J`<parent>
  <groupId>org.springframework.boot</groupId>
  <artifactId>spring-boot-starter-parent</artifactId>
  <version>4.2.1</version>
</parent>
<groupId>in.ljica</groupId>
<artifactId>hello</artifactId>
<version>1.0</version>
<properties>
  <java.version>21</java.version>
</properties>
<dependencies>
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-webmvc</artifactId>
  </dependency>
  <dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-webmvc-test</artifactId>
    <scope>test</scope>
  </dependency>
</dependencies>
<build>
  <plugins>
    <plugin>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-maven-plugin</artifactId>
    </plugin>
  </plugins>
</build>` },
    { h: 'Hello API: the smallest Spring Boot app',
      b: '<p>Two classes. <code>@SpringBootApplication</code> turns on auto-configuration and scans the package for your components. <code>@RestController</code> says "the return value is the HTTP response body". <code>@GetMapping("/hello")</code> maps a GET request to the method, and <code>@RequestParam</code> reads <code>?name=…</code> from the URL. A record you return becomes JSON.</p>',
      java: J`@SpringBootApplication
public class HelloApplication {
    public static void main(String[] args) {
        SpringApplication.run(HelloApplication.class, args);
    }
}

@RestController
public class HelloController {
    @GetMapping("/hello")
    public String hello(@RequestParam(defaultValue = "student") String name) {
        return "Hello, " + name + "! Welcome to Spring Boot.";
    }
}` },
    { h: 'Java concept → Spring feature',
      b: '<div class="scroll"><table><thead><tr><th>Unit</th><th>What you learnt</th><th>Where Spring uses it</th></tr></thead><tbody><tr><td>II</td><td>Interfaces, packages, records</td><td>Repositories are interfaces; DTOs are records; one package per layer</td></tr><tr><td>III</td><td>Exceptions, Maven, JUnit</td><td><code>@ExceptionHandler</code> turns exceptions into 400/404; every Boot app is a Maven project; tests with JUnit 5</td></tr><tr><td>IV</td><td>Collections, lambdas, streams, threads</td><td>Controllers return List and Optional; stream code in services; each request runs on its own (virtual) thread</td></tr><tr><td>V</td><td>JDBC, annotations, JSON, HTTP, layers, DI</td><td>Spring Data, the annotation model, automatic JSON, REST controllers, the IoC container</td></tr></tbody></table></div>' },
    { h: 'Roadmap and placement checklist',
      b: '<p><b>Semester VI (Spring Boot and Microservices)</b>: REST APIs with Spring Web → Spring Data JPA with PostgreSQL → validation and error handling → security (Spring Security, JWT) → testing → several small services talking over HTTP (microservices) → Docker and cloud deployment.</p><p><b>Interview checklist for Java roles</b> (most questions come from Units IV and V):</p><ul><li>OOP pillars with a real example; interface vs abstract class</li><li>Checked vs unchecked exceptions; try-with-resources</li><li>ArrayList vs LinkedList; HashMap internals; equals/hashCode</li><li>Streams: filter/map/collect/groupingBy; one coding problem with streams</li><li>Race condition and synchronized; ExecutorService</li><li>JDBC steps; PreparedStatement and SQL injection; transactions</li><li>REST methods and status codes; layered architecture; dependency injection</li><li>Your mini project: explain every layer in 2 minutes</li></ul>' }
  ],
  clip: { title: 'The manager who reads name badges', scenes: [
    { cap: 'In your mini project, Main did the manager\'s job: create the repository, create the service, hand one to the other, start the menu.',
      art: svg(code(40, 50, ['StudentRepository repo = new InMemoryStudentRepository();', 'StudentService service = new StudentService(repo);', 'new ConsoleMenu(service).run(new Scanner(System.in));'], { w: 560 }) + txt(320, 200, 'you wired everything by hand', { z: 17, c: 't acc', d: 1 })) },
    { cap: 'Spring reads the name badges instead. Repository, Service, RestController. It creates each object once and injects it where it is needed.',
      art: svg([['@Repository', 'InMemoryStudentRepository'], ['@Service', 'StudentService'], ['@RestController', 'StudentController']].map(([a, b], i) => box(15 + i * 207, 150, 195, 70, b, { z: 12, d: i * .4 }) + box(42 + i * 207, 125, 140, 36, a, { z: 13, c: 'bx acf', tc: 't w', d: .2 + i * .4 })).join('') + box(170, 30, 300, 60, 'Spring IoC container', { z: 17, d: 1.4 }) + txt(320, 270, 'creates, wires and manages the beans', { z: 15, c: 't acc', d: 1.8 })) },
    { cap: 'Hello API. The browser asks for slash hello with name Asha. Spring routes it to the method marked GetMapping, and the returned text goes back as the response.',
      art: svg(box(20, 110, 170, 80, ['browser', '/hello?name=Asha'], { z: 14 }) + arrow(195, 150, 255, 150, { d: .4 }) + code(260, 90, ['@GetMapping("/hello")', 'hello(String name)'], { w: 220, d: .6 }) + arrow(485, 125, 530, 125, { d: 1 }) + box(535, 95, 90, 60, '200', { z: 18, c: 'bx acf', tc: 't w', d: 1.2 }) + txt(320, 250, 'Hello, Asha! Welcome to Spring Boot.', { z: 16, c: 't b', d: 1.6 })) },
    { cap: 'Starting is four steps. Generate the project at start dot spring dot io, import it into Eclipse as a Maven project, run it, and open localhost port eight thousand eighty.',
      art: svg([['1', 'start.spring.io'], ['2', 'Import into', 'Eclipse'], ['3', 'Run (Ctrl+F11)'], ['4', 'localhost:8080']].map(([n, ...s], i) => box(20 + i * 155, 110, 140, 90, [n, ...s], { z: 14, d: i * .5, c: i === 3 ? 'bx acf' : 'bx', tc: i === 3 ? 't w' : 't' }) + (i < 3 ? arrow(162 + i * 155, 155, 173 + i * 155, 155, { d: .3 + i * .5 }) : '')).join('') + txt(320, 250, 'Tomcat started on port 8080', { z: 15, c: 't acc', d: 2.2 })) },
    { cap: 'Your Student service from E18 moves in almost unchanged. Only the console menu is replaced by a REST controller, and the badges are added.',
      art: svg(box(30, 40, 260, 230, ['E18 console app', 'ConsoleMenu', 'StudentService', 'StudentRepository', 'Student'], { z: 15 }) + arrow(300, 155, 340, 155, { d: .6 }) + box(350, 40, 260, 230, ['Spring Boot API', 'StudentController', '@Service StudentService', '@Repository …Repository', 'Student'], { z: 15, c: 'bx acf', tc: 't w', d: .8 })) },
    { cap: 'Where this leads. Java this semester, Spring Boot and Microservices in semester six, then real banking, UPI and FinTech projects in Ahmedabad and GIFT City.',
      art: svg([['Sem IV', 'Java'], ['Sem VI', 'Spring Boot +', 'Microservices'], ['Jobs', 'banking, UPI,', 'GIFT City FinTech']].map((s, i) => box(30 + i * 205, 100, 175, 110, s, { z: 15, d: i * .6, c: i === 2 ? 'bx acf' : 'bx', tc: i === 2 ? 't w' : 't' }) + (i < 2 ? arrow(210 + i * 205, 155, 230 + i * 205, 155, { d: .4 + i * .6 }) : '')).join('')) }
  ] },
  mcq: [
    { q: 'What does <code>@RestController</code> mean?', o: ['The class is a database table', 'Its methods handle HTTP requests and their return values become the response body', 'It runs tests', 'It is a thread'], a: 1, why: 'Strings are sent as text, objects as JSON.' },
    { q: 'Which annotation maps GET /hello to a method?', o: ['@PostMapping("/hello")', '@GetMapping("/hello")', '@Hello', '@Route("/hello")'], a: 1, why: 'There is one mapping annotation per HTTP method.' },
    { q: 'In <code>hello(@RequestParam String name)</code>, where does name come from?', o: ['The request body', 'The query string, for example ?name=Asha', 'A database', 'application.properties'], a: 1, why: '@RequestParam reads URL query parameters.' },
    { q: 'What does the Spring IoC container do?', o: ['Compiles Java', 'Creates objects (beans) and injects them where needed', 'Runs SQL', 'Draws the UI'], a: 1, why: 'It automates the wiring that your Main did by hand.' },
    { q: 'Which annotation marks the business-rules class?', o: ['@Repository', '@Service', '@RestController', '@Entity'], a: 1, why: '@Service for the service layer.' },
    { q: 'Where does a Spring Boot web app run by default?', o: ['Port 80 on a separate Tomcat you install', 'An embedded server on port 8080', 'Port 5432', 'Only inside Eclipse'], a: 1, why: 'Boot starts an embedded Tomcat on 8080.' },
    { q: 'A controller method returns a <code>Student</code> record. The client receives…', o: ['A Java object', 'JSON, converted automatically by Jackson', 'An HTML page', 'Nothing'], a: 1, why: 'Spring uses Jackson behind the scenes.' },
    { q: 'How do you best return 404 for a missing student from a controller?', o: ['Return null', 'ResponseEntity.notFound().build()', 'Throw Error', 'System.exit(404)'], a: 1, why: 'ResponseEntity lets you choose the status code.' },
    { q: 'Which site generates a new Spring Boot project?', o: ['maven.apache.org', 'start.spring.io', 'github.com/spring', 'dev.java'], a: 1, why: 'Spring Initializr at start.spring.io.' },
    { q: 'Which Java idea from this course is the base of Spring\'s wiring?', o: ['Arrays', 'Dependency injection through constructors and interfaces', 'Static methods', 'Threads'], a: 1, why: 'The service received its repository; Spring does the same automatically.' }
  ],
  practice: [
    { title: 'Your first Spring Boot Hello API', level: 'Easy', lab: 'P-36 · preview',
      scenario: 'The faculty shows how little code a real web API needs. Build it yourself: a GET endpoint that greets a student by name, and one that returns course information as JSON.',
      task: ['Generate the project at start.spring.io (Maven, Java 21, Spring Web) with Group in.ljica and Artifact hello, and import it into Eclipse.', 'Add <code>HelloController</code> with <code>GET /hello?name=…</code> (default "student").', 'Add <code>GET /api/info</code> returning <code>record CourseInfo(String course, int semester, String next)</code>.', 'Run HelloApplication and open both URLs in the browser.'],
      eclipse: ['File › Import › Maven › Existing Maven Projects, then pick the unzipped folder that contains pom.xml.', 'If port 8080 is busy, add <code>server.port=8085</code> in src/main/resources/application.properties.', 'Stop the app with the red Terminate button before running it again.'],
      output: 'Browser: http://localhost:8080/hello?name=Asha\nHello, Asha! Welcome to Spring Boot.\n\nBrowser: http://localhost:8080/hello\nHello, student! Welcome to Spring Boot.\n\nBrowser: http://localhost:8080/api/info\n{"course":"Java Programming","semester":4,"next":"Spring Boot and Microservices"}',
      hints: ['HelloApplication is generated for you; you only add the controller in the same package (or a sub-package).', 'The record becomes JSON automatically, with its fields in the order they are declared.'],
      solution: J`// File: src/main/java/in/ljica/hello/HelloApplication.java
package in.ljica.hello;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class HelloApplication {
    public static void main(String[] args) {
        SpringApplication.run(HelloApplication.class, args);
    }
}
// File: src/main/java/in/ljica/hello/HelloController.java
package in.ljica.hello;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HelloController {

    record CourseInfo(String course, int semester, String next) { }

    @GetMapping("/hello")
    public String hello(@RequestParam(defaultValue = "student") String name) {
        return "Hello, " + name + "! Welcome to Spring Boot.";
    }

    @GetMapping("/api/info")
    public CourseInfo info() {
        return new CourseInfo("Java Programming", 4, "Spring Boot and Microservices");
    }
}` },
    { title: 'The Student service as a REST API', level: 'Medium', lab: 'P-36 · bridge to Semester VI',
      scenario: 'Show the faculty the same E18 rules running as a web API, the way it will look in the Spring Boot course. The model, repository and service come from your mini project; only the controller is new.',
      task: ['Copy the model, repository (interface + in-memory) and service packages from the E18 project into <code>in.ljica.hello</code> sub-packages.', 'Add <code>@Repository</code> on InMemoryStudentRepository and <code>@Service</code> on StudentService. Nothing else changes: Spring injects the repository through the constructor.', 'Write <code>StudentController</code>: GET /students, GET /students/{roll} (200 or 404), POST /students (201, or 400 with the error message).', 'Test with curl (Git Bash or Windows Terminal) or Postman.'],
      eclipse: ['Drag the three packages from the E18 project into src/main/java of the Spring project, then fix the package lines with Ctrl+1 › "Move to package…" if needed.', 'Postman: choose POST, Body › raw › JSON, then paste the student JSON.'],
      input: `curl -i -X POST localhost:8080/students -H "Content-Type: application/json" -d '{"roll":101,"name":"Asha","marks":78}'\ncurl localhost:8080/students\ncurl -i localhost:8080/students/999\ncurl -i -X POST localhost:8080/students -H "Content-Type: application/json" -d '{"roll":102,"name":"Ravi","marks":150}'`,
      output: 'POST /students         -> 201 {"roll":101,"name":"Asha","marks":78}\nGET  /students         -> 200 [{"roll":101,"name":"Asha","marks":78}]\nGET  /students/999     -> 404\nPOST /students (150)   -> 400 marks must be 0 to 100',
      hints: ['<code>service.find(roll).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build())</code>', 'An <code>@ExceptionHandler(IllegalArgumentException.class)</code> method in the controller turns the service\'s exception into a 400.', '<code>@RequestBody Student s</code> turns the JSON body into a record.'],
      solution: J`// File: src/main/java/in/ljica/hello/student/StudentController.java
package in.ljica.hello.student;

// model, repository and service are the E18 classes, moved into in.ljica.hello.student.*
// Only two lines change in them: @Repository on InMemoryStudentRepository, @Service on StudentService.
import in.ljica.hello.student.model.Student;
import in.ljica.hello.student.service.StudentNotFoundException;
import in.ljica.hello.student.service.StudentService;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/students")
public class StudentController {
    private final StudentService service;

    public StudentController(StudentService service) {       // injected by Spring
        this.service = service;
    }

    @GetMapping
    public List<Student> all() {
        return service.list();
    }

    @GetMapping("/{roll}")
    public ResponseEntity<Student> one(@PathVariable int roll) {
        return service.find(roll).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Student> add(@RequestBody Student s) {
        Student saved = service.add(s.roll(), s.name(), s.marks());
        return ResponseEntity.status(HttpStatus.CREATED).body(saved);
    }

    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<String> badRequest(IllegalArgumentException e) {
        return ResponseEntity.badRequest().body(e.getMessage());
    }

    @ExceptionHandler(StudentNotFoundException.class)
    public ResponseEntity<String> notFound(StudentNotFoundException e) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND).body(e.getMessage());
    }
}` }
  ],
  links: [
    { t: 'Spring Quickstart', u: 'https://spring.io/quickstart' },
    { t: 'Spring Initializr (start.spring.io)', u: 'https://start.spring.io' },
    { t: 'Spring guide: Building a RESTful Web Service', u: 'https://spring.io/guides/gs/rest-service' }
  ]
}
];

COURSE.addUnit(5, topics);
})();
