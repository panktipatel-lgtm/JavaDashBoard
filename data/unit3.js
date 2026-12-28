/* Unit III: Exceptions, Text, Files and Testing.
   Follows theory sessions T-17..T-24 and lab sessions P-17..P-24 (E9 to E12). All labs use Eclipse.
   Java code is written with J`...` (String.raw) so regex backslashes stay exactly as in Java.
   A practice item may list `files` (name -> content) that students create in the Eclipse project folder.
   A solution may hold several files, each starting with a line "// File: path". */
(() => {
const { txt, box, arrow, code, svg } = window.ART;
const J = String.raw;

const topics = [

/* ───────────────────────── Topic 1 ───────────────────────── */
{
  id: 'exceptions', glyph: 'try',
  title: 'Exception handling',
  short: 'try, catch, finally, the exception hierarchy, checked versus unchecked exceptions, throw and throws, multi-catch, custom exceptions and try-with-resources.',
  sessions: 'Theory T-17, T-18 · Lab P-17, P-18 (E9)',
  analogy: 'Exception handling is the spare tyre and puncture kit: you plan for the journey going wrong. throw is raising your hand to report a problem; throws is the notice on the door saying a problem may come.',
  notes: [
    { h: 'What is an exception?',
      b: '<p>An <b>exception</b> is an event that stops the normal flow of a program: dividing by zero, a missing file, a wrong index. If nobody handles it, the program prints a stack trace and stops. Handling it lets the program recover or fail politely.</p>',
      py: J`try:
    x = 10 / 0
except ZeroDivisionError as e:
    print("Error:", e)
finally:
    print("done")`,
      java: J`try {
    int x = 10 / 0;
} catch (ArithmeticException e) {
    System.out.println("Error: " + e.getMessage());
} finally {
    System.out.println("done");
}` },
    { h: 'try, catch and finally',
      b: '<p>Put risky code in <code>try</code>. When an exception happens, Java skips the rest of the try block and jumps to the first <code>catch</code> whose type matches. <code>finally</code> runs <b>always</b>: after success, after a catch, even after a <code>return</code> (only <code>System.exit</code> stops it). Use it for clean-up such as printing a slip or closing a drawer.</p><p>Order matters: put <b>specific</b> catches before <b>general</b> ones. <code>catch (Exception e)</code> first makes the later catches unreachable, which is a compile error.</p>',
      java: J`try {
    int[] seats = new int[3];
    seats[5] = 1;                         // jumps to catch
    System.out.println("not printed");
} catch (ArrayIndexOutOfBoundsException e) {
    System.out.println("No such seat");
} catch (Exception e) {                   // general one last
    System.out.println("Something else went wrong");
} finally {
    System.out.println("Counter closed");
}` },
    { h: 'The exception hierarchy: checked and unchecked',
      b: '<p>Everything starts at <code>Throwable</code>. Under it, <code>Error</code> means serious JVM problems (OutOfMemoryError) that you do not catch, and <code>Exception</code> means problems your program can handle.</p><ul><li><b>Checked</b> exceptions (Exception but not RuntimeException), such as <code>IOException</code>: the compiler <b>forces</b> you to catch them or declare them with <code>throws</code>.</li><li><b>Unchecked</b> exceptions (<code>RuntimeException</code> and its children), such as <code>ArithmeticException</code>, <code>NullPointerException</code>, <code>ArrayIndexOutOfBoundsException</code>, <code>NumberFormatException</code>: usually programming mistakes; the compiler does not force handling.</li></ul>' },
    { h: 'throw, throws and custom exceptions',
      b: '<p><code>throw</code> raises an exception object yourself. <code>throws</code> in a method header warns callers that the method may pass a checked exception up to them. For business rules (low balance, seat not available) create your <b>own</b> exception: extend <code>Exception</code> for checked or <code>RuntimeException</code> for unchecked, and pass a clear message.</p>',
      java: J`class InsufficientBalanceException extends Exception {
    InsufficientBalanceException(String msg) { super(msg); }
}

void withdraw(double amt) throws InsufficientBalanceException {
    if (amt > balance)
        throw new InsufficientBalanceException(
            "Balance " + balance + " is less than " + amt);
    balance -= amt;
}` },
    { h: 'Multi-catch',
      b: '<p>When two exceptions need the same handling, catch both in one block with <code>|</code>. The types must not be parent and child: <code>catch (NumberFormatException | IllegalArgumentException e)</code> does not compile because NumberFormatException already <i>is</i> an IllegalArgumentException.</p>',
      java: J`try {
    int seats = Integer.parseInt(text);
    int perSeat = total / seats;
} catch (NumberFormatException | ArithmeticException e) {
    System.out.println("Bad input: " + e.getMessage());
}` },
    { h: 'try-with-resources and good habits',
      b: '<p>Anything that must be closed (files, Scanner, database connections) implements <code>AutoCloseable</code>. Open it in the brackets of <code>try ( … )</code> and Java closes it automatically, even when an exception happens. Several resources close in <b>reverse</b> order.</p><p>Habits: never leave an empty catch block (it hides bugs); add context to messages ("Row 7: marks not a number"), not just "Error"; catch only what you can actually handle.</p>',
      java: J`try (Scanner sc = new Scanner(System.in)) {
    int amount = sc.nextInt();
    System.out.println("Amount: " + amount);
} catch (InputMismatchException e) {
    System.out.println("Please type a whole number");
}   // sc.close() already called here` }
  ],
  clip: { title: 'The puncture kit: exception handling', scenes: [
    { cap: 'The program runs line by line inside try. At line two, ten divided by zero throws an ArithmeticException. Line three is skipped, and control jumps straight to catch.',
      art: svg(box(40, 30, 320, 200, '', { r: 14, c: 'bx2' }) + txt(70, 55, 'try', { z: 16, al: 'start', c: 't b' }) + box(70, 75, 260, 40, 'line 1: print "Start"', { z: 14, d: .2 }) + box(70, 125, 260, 40, 'line 2: 10 / 0', { z: 14, c: 'bx warnb', d: .6 }) + box(70, 175, 260, 40, 'line 3: skipped', { z: 14, a: 'fade', d: 1.2 }) + arrow(335, 145, 420, 145, { d: 1, c: 'acc' }) + box(425, 105, 190, 80, ['catch', 'ArithmeticException'], { z: 14, c: 'bx acf', tc: 't w', d: 1.3 }) + txt(200, 275, 'the program does not crash', { z: 16, c: 't b', d: 1.8 })) },
    { cap: 'finally always runs: after success, after a catch, even after return. It is where the bank counter prints its slip and closes the drawer.',
      art: svg(['no error', 'error caught', 'return inside try'].map((s, i) => box(30, 40 + i * 80, 200, 56, s, { z: 15, d: i * .4 }) + arrow(235, 68 + i * 80, 360, 150, { d: .3 + i * .4 })).join('') + box(365, 110, 240, 80, ['finally', 'print slip'], { z: 17, c: 'bx acf', tc: 't w', d: 1.4 }) + txt(485, 230, 'runs every time', { z: 16, c: 't acc', d: 1.8 })) },
    { cap: 'The family tree. Throwable at the top. Error is for JVM disasters. Exception splits into checked ones like IOException, and unchecked RuntimeExceptions.',
      art: svg(box(240, 15, 160, 44, 'Throwable', { z: 15 }) + box(70, 95, 160, 44, 'Error', { z: 15, d: .3 }) + box(410, 95, 160, 44, 'Exception', { z: 15, d: .5 }) + arrow(150, 90, 290, 64, { d: .4 }) + arrow(490, 90, 350, 64, { d: .6 }) + box(300, 190, 160, 50, ['IOException', 'checked'], { z: 13, d: .9 }) + box(470, 190, 160, 50, ['RuntimeException', 'unchecked'], { z: 13, c: 'bx acf', tc: 't w', d: 1.1 }) + arrow(380, 185, 470, 144, { d: 1 }) + arrow(550, 185, 510, 144, { d: 1.2 }) + txt(150, 210, ['OutOfMemory', 'do not catch'], { z: 13, c: 't m', d: .7 }) + txt(470, 285, 'NullPointer · Arithmetic · NumberFormat …', { z: 13, d: 1.5 })) },
    { cap: 'throw raises the hand: withdraw sees the balance is too low and throws an InsufficientBalanceException. throws is the notice on the door, warning every caller.',
      art: svg(code(30, 40, ['void withdraw(double amt)', '    throws InsufficientBalanceException {', '  if (amt &gt; balance)', '    throw new InsufficientBalanceException(…);', '}'], { w: 400 }) + box(450, 60, 170, 70, ['notice:', 'may throw'], { z: 14, d: .7 }) + box(450, 160, 170, 70, ['raised!', '6000 &gt; 4500'], { z: 14, c: 'bx acf', tc: 't w', d: 1.3 }) + txt(320, 280, 'checked: caller must catch it or declare it', { z: 15, c: 't b', d: 1.8 })) },
    { cap: 'Catch order matters. Specific first, general last. If catch Exception comes first, the specific catch below can never run, and the compiler refuses the code.',
      art: svg(txt(170, 35, 'wrong', { z: 17, c: 't acc' }) + box(40, 55, 260, 50, 'catch (Exception e)', { z: 14 }) + box(40, 115, 260, 50, 'catch (ArithmeticException e)', { z: 13, c: 'bx warnb', d: .4 }) + txt(170, 195, 'unreachable: compile error', { z: 14, c: 't acc', d: .8 }) + txt(470, 35, 'right', { z: 17, c: 't b', d: 1.1 }) + box(340, 55, 260, 50, 'catch (ArithmeticException e)', { z: 13, d: 1.3 }) + box(340, 115, 260, 50, 'catch (Exception e)', { z: 14, c: 'bx acf', tc: 't w', d: 1.5 })) },
    { cap: 'try-with-resources closes things for you. Open the file and the scanner in the brackets; when the block ends, even with an error, Java closes them in reverse order.',
      art: svg(code(30, 40, ['try (BufferedReader in = …;', '     BufferedWriter out = …) {', '    // work', '}'], { w: 340 }) + box(420, 50, 190, 50, 'out.close()  1st', { z: 14, d: .9 }) + box(420, 115, 190, 50, 'in.close()  2nd', { z: 14, d: 1.4 }) + arrow(380, 110, 415, 80, { d: .7 }) + txt(320, 250, 'closed automatically, newest first', { z: 16, c: 't acc', d: 1.9 })) }
  ] },
  mcq: [
    { q: 'Which one is a checked exception?', o: ['NullPointerException', 'ArithmeticException', 'IOException', 'ArrayIndexOutOfBoundsException'], a: 2, why: 'IOException extends Exception but not RuntimeException, so the compiler checks it.' },
    { q: 'What is printed?', code: J`try {
    System.out.print("A");
    int x = 5 / 0;
    System.out.print("B");
} catch (ArithmeticException e) {
    System.out.print("C");
} finally {
    System.out.print("D");
}`, o: ['ABCD', 'ACD', 'AD', 'ABD'], a: 1, why: 'B is skipped after the exception; the catch prints C and finally prints D.' },
    { q: 'When does a finally block NOT run?', o: ['When try has a return', 'When an exception is caught', 'When System.exit() is called in try', 'When no exception happens'], a: 2, why: 'finally runs in every normal case, even after return. System.exit stops the JVM.' },
    { q: 'What happens?', code: J`try { int x = 5 / 0; }
catch (Exception e) { System.out.println("E"); }
catch (ArithmeticException e) { System.out.println("A"); }`, o: ['Prints E', 'Prints A', 'Prints E then A', 'Compile error'], a: 3, why: 'The second catch is unreachable because Exception already caught everything.' },
    { q: 'What is the difference between throw and throws?', o: ['They are the same', 'throw raises an exception; throws in the header declares that a method may pass one on', 'throws raises an exception; throw declares it', 'throw is for errors, throws for exceptions'], a: 1, why: 'throw is a statement; throws is part of the method signature.' },
    { q: 'To make a custom <b>checked</b> exception, your class should extend…', o: ['RuntimeException', 'Exception', 'Error', 'Throwable directly, always'], a: 1, why: 'Extending Exception (not RuntimeException) makes it checked.' },
    { q: 'A class used in try-with-resources must implement…', o: ['Serializable', 'Runnable', 'AutoCloseable', 'Comparable'], a: 2, why: 'try-with-resources calls close() from AutoCloseable (or its child Closeable).' },
    { q: 'Which class is at the top of the exception hierarchy?', o: ['Exception', 'Error', 'Throwable', 'Object only'], a: 2, why: 'Throwable is the parent of both Error and Exception (and it extends Object).' },
    { q: 'Why does this not compile?', code: J`catch (NumberFormatException | IllegalArgumentException e) { }`, o: ['Multi-catch needs three types', 'NumberFormatException is a subclass of IllegalArgumentException', 'You cannot catch unchecked exceptions', 'The variable name e is reserved'], a: 1, why: 'Types in a multi-catch must not be related by inheritance.' },
    { q: 'What is printed by <code>System.out.println(f());</code>?', code: J`static int f() {
    try { return 1; }
    finally { System.out.print("F"); }
}`, o: ['1F', 'F1', '1', 'F'], a: 1, why: 'finally runs before the method really returns, so F prints first, then println prints 1.' }
  ],
  practice: [
    { title: 'ATM with custom exceptions', level: 'Medium', lab: 'E9 · P-17',
      scenario: r => `A bank ATM must never crash. It needs clear errors for a wrong amount and for low balance. Your account starts with ₹${5000 + r * 100} (5000 + roll × 100). Try withdrawing −100, then 6000, then 2000.`,
      task: ['Create <code>InvalidAmountException</code> and <code>InsufficientBalanceException</code>, both checked (extend Exception).', 'Write <code>withdraw(double)</code> that throws the right one, and declares both with <code>throws</code>.', 'In main, call it inside try/catch for each amount, and print a slip line in <code>finally</code> every time.'],
      eclipse: ['New › Class, name <b>InvalidAmountException</b>, Superclass <b>java.lang.Exception</b>. Tick "Constructors from superclass".', 'If you call withdraw without try/catch, Eclipse shows "Unhandled exception type". Use the quick fix (Ctrl+1) › Surround with try/catch.'],
      output: r => { let b = 5000 + r * 100; const out = ['Error: amount must be positive', '--- slip printed ---']; if (6000 <= b) { b -= 6000; out.push(`Withdrawn 6000.0, balance ${b.toFixed(1)}`); } else out.push(`Error: balance ${b.toFixed(1)} is less than 6000.0`); out.push('--- slip printed ---'); if (2000 <= b) { b -= 2000; out.push(`Withdrawn 2000.0, balance ${b.toFixed(1)}`); } else out.push(`Error: balance ${b.toFixed(1)} is less than 2000.0`); out.push('--- slip printed ---'); return out.join('\n'); },
      hints: ['Pass the message to the parent: <code>super(msg)</code>.', 'Catch both custom types in one multi-catch, they are siblings.', 'finally runs whether the withdrawal worked or not.'],
      solution: J`class InvalidAmountException extends Exception {
    InvalidAmountException(String msg) { super(msg); }
}

class InsufficientBalanceException extends Exception {
    InsufficientBalanceException(String msg) { super(msg); }
}

public class SafeAtm {
    private double balance;

    SafeAtm(double balance) { this.balance = balance; }

    void withdraw(double amt) throws InvalidAmountException, InsufficientBalanceException {
        if (amt <= 0) throw new InvalidAmountException("amount must be positive");
        if (amt > balance) throw new InsufficientBalanceException("balance " + balance + " is less than " + amt);
        balance -= amt;
        System.out.println("Withdrawn " + amt + ", balance " + balance);
    }

    public static void main(String[] args) {
        int roll = 12;                                  // change to your roll number
        SafeAtm atm = new SafeAtm(5000 + roll * 100);
        double[] requests = { -100, 6000, 2000 };
        for (double amt : requests) {
            try {
                atm.withdraw(amt);
            } catch (InvalidAmountException | InsufficientBalanceException e) {
                System.out.println("Error: " + e.getMessage());
            } finally {
                System.out.println("--- slip printed ---");
            }
        }
    }
}` },
    { title: 'Ask again until the input is right', level: 'Easy', lab: 'E9 · P-18',
      eclipse: ['Run and deliberately type letters in the Console to see the catch block work.', 'If the loop never ends, check that the catch block calls <code>sc.next()</code> to throw away the bad input.'],
      scenario: 'Customers at a bill-payment kiosk type letters or negative numbers by mistake. The kiosk must keep asking politely, and its cash drawer must always be locked at the end.',
      task: ['Write a class <code>CashDrawer implements AutoCloseable</code> whose <code>close()</code> prints "Cash drawer locked".', 'Open the Scanner and the CashDrawer together in try-with-resources.', 'Loop: read an int; on <code>InputMismatchException</code> print a message and discard the bad token with <code>sc.next()</code>; refuse zero or negative amounts.', 'Print the accepted amount.'],
      input: 'abc\n-50\n500',
      output: 'Enter amount: Not a number, try again\nEnter amount: Amount must be positive\nEnter amount: Accepted: 500\nCash drawer locked',
      hints: ['Resources close in reverse order of opening, so open the drawer after the Scanner if you want it locked first.', 'Without <code>sc.next()</code> the bad token stays and the loop never ends.'],
      solution: J`import java.util.InputMismatchException;
import java.util.Scanner;

class CashDrawer implements AutoCloseable {
    @Override
    public void close() {
        System.out.println("Cash drawer locked");
    }
}

public class KioskInput {
    public static void main(String[] args) {
        try (Scanner sc = new Scanner(System.in);
             CashDrawer drawer = new CashDrawer()) {
            int amount = 0;
            while (amount <= 0) {
                System.out.print("Enter amount: ");
                try {
                    amount = sc.nextInt();
                    if (amount <= 0) System.out.println("Amount must be positive");
                } catch (InputMismatchException e) {
                    System.out.println("Not a number, try again");
                    sc.next();                     // throw away the bad token
                }
            }
            System.out.println("Accepted: " + amount);
        }
    }
}` },
    { title: 'Train booking errors, IRCTC style', level: 'Medium', lab: 'E9 · throw, throws and multi-catch',
      eclipse: ['New › Class, Superclass <b>java.lang.Exception</b>, tick "Constructors from superclass".', 'An unhandled checked exception is underlined in red; Ctrl+1 › Surround with try/catch or Add throws declaration.'],
      scenario: 'A booking server gets requests as "trainNo:seats". Some have unknown trains, some ask for more seats than are free, and one has letters instead of a number. Every request must get a clear answer, and the server must keep running.',
      task: ['Create a parent <code>BookingException</code> (checked) and two children: <code>TrainNotFoundException</code> and <code>SeatsNotAvailableException</code>.', 'Write <code>book(int trainNo, int seats)</code> that throws them. Free seats: train 12951 has 4, train 12009 has 10.', 'Process the requests "12951:2", "12009:abc", "99999:1", "12951:5". Catch <code>NumberFormatException</code> separately from <code>BookingException</code>.'],
      output: 'Booked 2 seat(s) on 12951\nRequest "12009:abc": seats must be a number\nRequest "99999:1": train 99999 not found\nRequest "12951:5": only 2 seat(s) left on 12951',
      hints: ['Keep free seats in two arrays, or a simple if-else on trainNo.', 'catch (BookingException e) handles both child types through polymorphism.'],
      solution: J`class BookingException extends Exception {
    BookingException(String msg) { super(msg); }
}
class TrainNotFoundException extends BookingException {
    TrainNotFoundException(int no) { super("train " + no + " not found"); }
}
class SeatsNotAvailableException extends BookingException {
    SeatsNotAvailableException(int no, int left) { super("only " + left + " seat(s) left on " + no); }
}

public class BookingServer {
    static int[] trains = { 12951, 12009 };
    static int[] free   = { 4, 10 };

    static void book(int trainNo, int seats) throws BookingException {
        for (int i = 0; i < trains.length; i++) {
            if (trains[i] == trainNo) {
                if (seats > free[i]) throw new SeatsNotAvailableException(trainNo, free[i]);
                free[i] -= seats;
                System.out.println("Booked " + seats + " seat(s) on " + trainNo);
                return;
            }
        }
        throw new TrainNotFoundException(trainNo);
    }

    public static void main(String[] args) {
        String[] requests = { "12951:2", "12009:abc", "99999:1", "12951:5" };
        for (String req : requests) {
            String[] parts = req.split(":");
            try {
                book(Integer.parseInt(parts[0]), Integer.parseInt(parts[1]));
            } catch (NumberFormatException e) {
                System.out.println("Request \"" + req + "\": seats must be a number");
            } catch (BookingException e) {
                System.out.println("Request \"" + req + "\": " + e.getMessage());
            }
        }
    }
}` }
  ],
  links: [
    { t: 'dev.java: Exceptions', u: 'https://dev.java/learn/language/annotations-exceptions/' },
    { t: 'NPTEL: Programming in Java, Week 6 (Exception Handling)', u: 'https://nptel.ac.in/courses/106105191' }
  ]
},

/* ───────────────────────── Topic 2 ───────────────────────── */
{
  id: 'text', glyph: '.*',
  title: 'Text, regular expressions and dates',
  short: 'StringBuilder, String.format and text blocks, regular expressions with Pattern and Matcher (PAN, mobile, email, IFSC checks), and the java.time date and time API.',
  sessions: 'Theory T-19, T-20 · Lab P-19, P-20 (E10)',
  analogy: 'A regex is a stencil: only text that fits the holes passes. java.time is a modern calendar app; the old Date class is a paper diary full of cross-outs.',
  notes: [
    { h: 'Formatted output: printf and String.format',
      b: '<p><code>printf</code> prints and <code>String.format</code> returns the same text as a String. Common placeholders:</p><div class="scroll"><table><thead><tr><th>Code</th><th>Meaning</th><th>Example</th><th>Result</th></tr></thead><tbody><tr><td>%s</td><td>text</td><td>"%s", "Tea"</td><td>Tea</td></tr><tr><td>%d</td><td>whole number</td><td>"%d", 42</td><td>42</td></tr><tr><td>%.2f</td><td>2 decimals</td><td>"%.2f", 3.14159</td><td>3.14</td></tr><tr><td>%8.2f</td><td>width 8, right aligned</td><td>"%8.2f", 99.5</td><td>&nbsp;&nbsp;&nbsp;99.50</td></tr><tr><td>%-12s</td><td>width 12, left aligned</td><td>"%-12s|", "Tea"</td><td>Tea&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;|</td></tr><tr><td>%n</td><td>new line</td><td></td><td></td></tr><tr><td>%%</td><td>a % sign</td><td>"18%%"</td><td>18%</td></tr></tbody></table></div>' },
    { h: 'Text blocks and StringBuilder',
      b: '<p>A <b>text block</b> (Java 15) is a multi-line String between <code>"""</code> marks; the opening <code>"""</code> must end its line. Great for invoice headers or SQL. When you build text piece by piece in a loop, use <code>StringBuilder</code>: <code>+</code> creates a new String every time.</p>',
      java: J`String header = """
        ===============================
           SHREE GANESH ELECTRONICS
           GSTIN 24ABCDE1234F1Z5
        ===============================
        """;
System.out.print(header);

StringBuilder sb = new StringBuilder();
for (int i = 1; i <= 5; i++) sb.append(i).append(i < 5 ? "," : "");
System.out.println(sb);   // 1,2,3,4,5` },
    { h: 'Regular expressions: the stencil',
      b: '<p>A <b>regular expression</b> describes a text pattern.</p><div class="scroll"><table><thead><tr><th>Piece</th><th>Means</th></tr></thead><tbody><tr><td>^ and $</td><td>start and end of the text</td></tr><tr><td>[A-Z] [6-9] [A-Z0-9]</td><td>one character from the set</td></tr><tr><td>\\d  \\w  \\s</td><td>digit, word character, space</td></tr><tr><td>{5}  {1,2}</td><td>exactly 5 times, 1 to 2 times</td></tr><tr><td>+  *  ?</td><td>1 or more, 0 or more, optional</td></tr><tr><td>.</td><td>any character (\\. for a real dot)</td></tr></tbody></table></div><p><b>In a Java String every backslash is written twice</b>: the regex <code>\\d</code> is typed <code>"\\\\d"</code>. Eclipse does this for you when you paste into a String.</p>',
      java: J`String MOBILE = "^[6-9]\\d{9}$";              // 10 digits, starts 6-9
String PAN    = "^[A-Z]{5}[0-9]{4}[A-Z]$";      // ABCDE1234F
String IFSC   = "^[A-Z]{4}0[A-Z0-9]{6}$";       // SBIN0001234
String EMAIL  = "^[\\w.+-]+@[\\w-]+\\.[\\w.]+$"; // simple check
String GJVEH  = "^[A-Z]{2}\\d{2}[A-Z]{1,2}\\d{4}$"; // GJ01AB1234` },
    { h: 'Pattern and Matcher',
      b: '<p><code>String.matches(regex)</code> is the quick way. For repeated checks, compile once with <code>Pattern.compile</code> and get a <code>Matcher</code>. <code>matches()</code> needs the <b>whole</b> text to fit; <code>find()</code> looks for the pattern <b>anywhere</b> inside, and can be called in a loop to find every match.</p>',
      java: J`import java.util.regex.*;

Pattern pan = Pattern.compile("[A-Z]{5}[0-9]{4}[A-Z]");
System.out.println(pan.matcher("ABCDE1234F").matches());    // true

Matcher m = Pattern.compile("\\d{10}").matcher("Call 9876543210 or 9123456780");
while (m.find()) {
    System.out.println("Found " + m.group());               // both numbers
}` },
    { h: 'Dates and times with java.time',
      b: '<p>Use <code>java.time</code>, not the old <code>Date</code>. Its objects are <b>immutable</b>: <code>plusDays</code> returns a new date.</p><ul><li><code>LocalDate</code> (date only), <code>LocalTime</code>, <code>LocalDateTime</code>.</li><li><code>Period</code> = years, months, days between dates (age). <code>Duration</code> = hours, minutes, seconds (time taken).</li><li><code>ChronoUnit.DAYS.between(a, b)</code> = total days.</li><li><code>DateTimeFormatter.ofPattern("dd-MM-yyyy")</code> for Indian date style.</li></ul>',
      java: J`import java.time.*;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;

LocalDate today = LocalDate.now();
LocalDate dob = LocalDate.of(2006, 8, 15);
Period age = Period.between(dob, today);
System.out.println(age.getYears() + " years");

LocalDate exam = LocalDate.of(2027, 3, 15);
System.out.println(ChronoUnit.DAYS.between(today, exam) + " days to the exam");

DateTimeFormatter f = DateTimeFormatter.ofPattern("dd-MM-yyyy");
System.out.println(exam.format(f));                // 15-03-2027
System.out.println(LocalDate.parse("26-01-2027", f).getDayOfWeek()); // TUESDAY` }
  ],
  clip: { title: 'Stencils and calendars: text and dates', scenes: [
    { cap: 'A regex is a stencil. The mobile pattern has one hole for a digit from six to nine, then nine holes for any digit. 9876543210 fits. 5876543210 does not.',
      art: svg(txt(320, 40, '^[6-9]\\d{9}$', { z: 22, c: 't b' }) + [...'9876543210'].map((ch, i) => box(70 + i * 50, 80, 44, 54, ch, { z: 20, d: i * .1, c: i === 0 ? 'bx acf' : 'bx', tc: i === 0 ? 't w' : 't' })).join('') + txt(320, 160, 'VALID', { z: 18, c: 't b', d: 1.2 }) + [...'5876543210'].map((ch, i) => box(70 + i * 50, 195, 44, 54, ch, { z: 20, d: 1.4 + i * .05, c: i === 0 ? 'bx warnb' : 'bx' })).join('') + txt(320, 280, 'INVALID: must start with 6-9', { z: 16, c: 't acc', d: 2 })) },
    { cap: 'A PAN card number is five capital letters, four digits and one capital letter. Each block of the regex checks one part of the card.',
      art: svg(box(60, 60, 520, 100, '', { r: 14 }) + [['ABCDE', '[A-Z]{5}'], ['1234', '[0-9]{4}'], ['F', '[A-Z]']].map(([v, rx], i) => box([90, 300, 470][i], 80, [190, 150, 80][i], 60, v, { z: 26, d: .3 + i * .5, c: 'bx acf', tc: 't w' }) + txt([185, 375, 510][i], 200, rx, { z: 16, c: 't acc', d: .5 + i * .5 })).join('') + txt(320, 270, '"\\\\d" in a Java String = \\d in the regex', { z: 15, c: 't b', d: 2 })) },
    { cap: 'matches checks the whole text. find looks for the pattern anywhere inside and can be called again and again to pick out every phone number in a message.',
      art: svg(box(40, 50, 560, 60, 'Call 9876543210 or 9123456780 today', { z: 18 }) + box(190, 62, 110, 36, '', { c: 'ring', d: .6 }) + box(329, 62, 110, 36, '', { c: 'ring', d: 1.2 }) + txt(320, 160, 'find() → found 2', { z: 20, c: 't acc', d: 1.6 }) + txt(320, 220, 'matches() → false (whole text is not a number)', { z: 16, c: 't b', d: 2.1 })) },
    { cap: 'printf lines things up. Percent minus twelve s gives the item name a twelve-character column; percent eight point two f right-aligns the price with two decimals.',
      art: svg(code(30, 30, ['printf("%-12s%8.2f%n", item, price);'], { w: 580 }) + ['Tea         ', 'Samosa      ', 'Paneer Roll '].map((s, i) => box(120, 110 + i * 50, 220, 42, s.trim(), { z: 16, d: .5 + i * .3 }) + box(345, 110 + i * 50, 140, 42, ['   15.00', '   18.00', '  120.00'][i], { z: 16, c: 'bx acf', tc: 't w', d: .7 + i * .3 })).join('') + txt(230, 280, '12 chars, left', { z: 13, c: 't m', d: 1.6 }) + txt(415, 280, '8 chars, right', { z: 13, c: 't m', d: 1.6 })) },
    { cap: 'java.time dates are immutable. today dot plus days of sixty does not change today. It returns a new date, so you must store it.',
      art: svg(box(60, 70, 200, 120, ['LocalDate', '10-01-2027'], { z: 18 }) + arrow(265, 130, 375, 130, { d: .5 }) + txt(320, 110, 'plusDays(60)', { z: 14, c: 't acc', d: .5 }) + box(380, 70, 200, 120, ['new LocalDate', '11-03-2027'], { z: 18, c: 'bx acf', tc: 't w', d: .9 }) + txt(160, 230, 'unchanged', { z: 15, c: 't m', d: 1.3 }) + code(150, 250, ['LocalDate opens = today.plusDays(60);'], { w: 340, d: 1.6 })) },
    { cap: 'Period counts years, months and days, perfect for age. ChronoUnit days between counts the total days, perfect for a countdown to the exam.',
      art: svg(box(40, 50, 270, 110, ['Period.between(dob, today)', '20 y 4 m 26 d'], { z: 15 }) + box(330, 50, 270, 110, ['DAYS.between(today, exam)', '64 days'], { z: 15, c: 'bx acf', tc: 't w', d: .6 }) + txt(175, 200, 'age', { z: 18, c: 't b', d: 1 }) + txt(465, 200, 'countdown', { z: 18, c: 't b', d: 1.2 }) + txt(320, 265, 'dob 15-08-2006 · today 10-01-2027 · exam 15-03-2027', { z: 13, c: 't m', d: 1.5 })) }
  ] },
  mcq: [
    { q: 'What is printed?', code: J`System.out.println("5876543210".matches("^[6-9]\\d{9}$"));`, o: ['true', 'false', 'Compile error', 'PatternSyntaxException'], a: 1, why: 'The first digit must be 6, 7, 8 or 9; 5 is not allowed.' },
    { q: 'What is <code>String.format("%5.1f", 3.14159)</code>?', o: ['"3.1"', '"  3.1"', '"3.14159"', '"3.1  "'], a: 1, why: 'Width 5, one decimal, right aligned: two spaces then 3.1.' },
    { q: 'Which value matches <code>^[A-Z]{5}[0-9]{4}[A-Z]$</code>?', o: ['ABCDE1234F', 'ABCD12345F', 'abcde1234f', 'ABCDE1234'], a: 0, why: 'Five capitals, four digits, one capital.' },
    { q: 'How do <code>matches()</code> and <code>find()</code> differ?', o: ['They are the same', 'matches() needs the whole text to fit; find() looks for the pattern anywhere', 'find() needs the whole text to fit', 'matches() can be used in a loop'], a: 1, why: 'Use find() in a loop to pick out every occurrence.' },
    { q: 'How is the regex <code>\\d</code> written inside a Java String?', o: ['"\\d"', '"\\\\d"', '"/d"', '"d"'], a: 1, why: 'In Java source, a backslash in a String must be escaped, so it is written twice.' },
    { q: 'What do <code>^</code> and <code>$</code> mean in a regex?', o: ['Power and money', 'Start and end of the text', 'Any digit', 'Optional'], a: 1, why: 'They anchor the pattern to the start and end.' },
    { q: 'What is <code>LocalDate.of(2027, 1, 31).plusMonths(1)</code>?', o: ['2027-02-31', '2027-03-03', '2027-02-28', 'DateTimeException'], a: 2, why: 'java.time clamps to the last valid day of February.' },
    { q: 'What is printed?', code: J`LocalDate d = LocalDate.of(2027, 1, 10);
d.plusDays(5);
System.out.println(d);`, o: ['2027-01-15', '2027-01-10', '10-01-2027', 'null'], a: 1, why: 'LocalDate is immutable; the new date was never stored.' },
    { q: 'Which format string prints a name left aligned in 10 characters?', o: ['"%10s"', '"%-10s"', '"%s10"', '"%.10s"'], a: 1, why: 'The minus sign means left align; 10 is the width.' },
    { q: 'How must a text block start?', o: ['With """ and text on the same line', 'With """ followed by a new line', "With '''", 'With a backtick'], a: 1, why: 'The opening triple quote must be followed by a line break.' }
  ],
  practice: [
    { title: 'KYC form validator', level: 'Medium', lab: 'E10 · P-19',
      scenario: 'A bank\'s KYC form accepts mobile, PAN, IFSC, email and Gujarat vehicle numbers. Wrong entries waste a branch visit. Check every field before the form is submitted and say why it failed.',
      task: ['Write one method <code>check(String type, String value)</code> that picks a compiled <code>Pattern</code> by type and prints VALID or INVALID with a reason.', 'Trim the input and turn letters to upper case first (but not for email).', 'Test the 10 values given in the expected output.'],
      eclipse: ['Paste regexes into a String: Eclipse adds the extra backslashes automatically (Window › Preferences › Java › Editor › Typing › "Escape text when pasting into a string literal").'],
      output: 'MOBILE  9876543210         VALID\nMOBILE  5876543210         INVALID: 10 digits starting with 6-9\nPAN     abcde1234f         VALID\nPAN     ABCD12345F         INVALID: 5 letters, 4 digits, 1 letter\nIFSC    SBIN0001234        VALID\nIFSC    SBIN1001234        INVALID: 4 letters, 0, then 6 letters or digits\nEMAIL   asha.p@ljku.edu.in VALID\nEMAIL   asha@ljku          INVALID: name@domain.ext\nVEHICLE GJ01AB1234         VALID\nVEHICLE GJ1AB1234          INVALID: like GJ01AB1234',
      hints: ['Keep three parallel arrays (types, patterns, reasons) or one small switch.', 'Use <code>printf("%-7s %-18s %s%n", ...)</code> for neat columns.'],
      solution: J`import java.util.regex.Pattern;

public class KycValidator {
    static final Pattern MOBILE  = Pattern.compile("^[6-9]\\d{9}$");
    static final Pattern PAN     = Pattern.compile("^[A-Z]{5}[0-9]{4}[A-Z]$");
    static final Pattern IFSC    = Pattern.compile("^[A-Z]{4}0[A-Z0-9]{6}$");
    static final Pattern EMAIL   = Pattern.compile("^[\\w.+-]+@[\\w-]+\\.[\\w.]+$");
    static final Pattern VEHICLE = Pattern.compile("^[A-Z]{2}\\d{2}[A-Z]{1,2}\\d{4}$");

    static void check(String type, String value) {
        String v = value.trim();
        if (!type.equals("EMAIL")) v = v.toUpperCase();
        Pattern p;
        String reason;
        switch (type) {
            case "MOBILE"  -> { p = MOBILE;  reason = "10 digits starting with 6-9"; }
            case "PAN"     -> { p = PAN;     reason = "5 letters, 4 digits, 1 letter"; }
            case "IFSC"    -> { p = IFSC;    reason = "4 letters, 0, then 6 letters or digits"; }
            case "EMAIL"   -> { p = EMAIL;   reason = "name@domain.ext"; }
            default        -> { p = VEHICLE; reason = "like GJ01AB1234"; }
        }
        String result = p.matcher(v).matches() ? "VALID" : "INVALID: " + reason;
        System.out.printf("%-7s %-18s %s%n", type, value, result);
    }

    public static void main(String[] args) {
        check("MOBILE", "9876543210");
        check("MOBILE", "5876543210");
        check("PAN", "abcde1234f");
        check("PAN", "ABCD12345F");
        check("IFSC", "SBIN0001234");
        check("IFSC", "SBIN1001234");
        check("EMAIL", "asha.p@ljku.edu.in");
        check("EMAIL", "asha@ljku");
        check("VEHICLE", "GJ01AB1234");
        check("VEHICLE", "GJ1AB1234");
    }
}` },
    { title: 'Neat GST invoice', level: 'Easy', lab: 'E10 · P-20',
      eclipse: ['Check column alignment in the Console: Window › Preferences › General › Appearance › Colors and Fonts, make sure the Console uses a monospaced font.', 'Hover over <code>printf</code> to see the format codes.'],
      scenario: 'A small electronics shop prints invoices on a receipt printer. The columns keep going out of line. Print a clean invoice with a text-block header and aligned columns.',
      task: ['Put the shop header in a text block.', 'Store items, quantities and rates in arrays; print columns Item (left, 14), Qty (right, 3), Rate and Amount (right, 9, 2 decimals).', 'Add GST 18% and the grand total; build the dashed line with <code>"-".repeat(40)</code>.'],
      output: '========================================\n       SHREE GANESH ELECTRONICS\n  CG Road, Ahmedabad  GSTIN 24ABCDE1234F1Z5\n========================================\nItem           Qty      Rate    Amount\n----------------------------------------\nUSB Cable        2    199.00    398.00\nPower Bank       1   1299.00   1299.00\nEarphones        3    499.00   1497.00\n----------------------------------------\nSubtotal                       3194.00\nGST 18%                         574.92\nGrand total                    3768.92',
      hints: ['Row format: <code>"%-14s %3d %9.2f %9.2f%n"</code>.', 'Write a literal % in printf as %%.'],
      solution: J`public class GstInvoice {
    public static void main(String[] args) {
        String header = """
            ========================================
                   SHREE GANESH ELECTRONICS
              CG Road, Ahmedabad  GSTIN 24ABCDE1234F1Z5
            ========================================
            """;
        String[] items = { "USB Cable", "Power Bank", "Earphones" };
        int[] qty = { 2, 1, 3 };
        double[] rate = { 199, 1299, 499 };

        System.out.print(header);
        System.out.printf("%-14s %3s %9s %9s%n", "Item", "Qty", "Rate", "Amount");
        System.out.println("-".repeat(40));
        double subtotal = 0;
        for (int i = 0; i < items.length; i++) {
            double amount = qty[i] * rate[i];
            subtotal += amount;
            System.out.printf("%-14s %3d %9.2f %9.2f%n", items[i], qty[i], rate[i], amount);
        }
        System.out.println("-".repeat(40));
        double gst = subtotal * 0.18;
        System.out.printf("%-28s %9.2f%n", "Subtotal", subtotal);
        System.out.printf("%-28s %9.2f%n", "GST 18%", gst);
        System.out.printf("%-28s %9.2f%n", "Grand total", subtotal + gst);
    }
}` },
    { title: 'Age, exam countdown and booking window', level: 'Medium', lab: 'E10 · java.time',
      eclipse: ['Type <code>LocalDate.</code> and use content assist to explore of, now, plusDays and more.', 'Ctrl+Shift+O imports java.time classes.'],
      scenario: 'The student help desk app shows a student\'s exact age, the days left to the end-semester exam, and when train booking opens for the trip home (sample rule: 60 days before the journey). Use the fixed date 10-01-2027 as "today" so everyone gets the same answer.',
      task: ['Parse the date of birth "15-08-2006" with a dd-MM-yyyy formatter.', 'Print the age as years, months and days with <code>Period</code>.', 'Print the days to the exam on 15-03-2027 with <code>ChronoUnit.DAYS.between</code>, and the exam weekday.', 'Journey on 20-05-2027: print the booking opening date (60 days before) in dd-MM-yyyy.', 'Then replace the fixed today with <code>LocalDate.now()</code> and run again.'],
      output: 'Age: 20 years 4 months 26 days\nExam in 64 days, on a MONDAY\nBooking opens on 21-03-2027',
      hints: ['<code>Period p = Period.between(dob, today); p.getYears()…</code>', '<code>journey.minusDays(60).format(f)</code>'],
      solution: J`import java.time.LocalDate;
import java.time.Period;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;

public class HelpDeskDates {
    public static void main(String[] args) {
        DateTimeFormatter f = DateTimeFormatter.ofPattern("dd-MM-yyyy");
        LocalDate today = LocalDate.of(2027, 1, 10);    // later: LocalDate.now()

        LocalDate dob = LocalDate.parse("15-08-2006", f);
        Period age = Period.between(dob, today);
        System.out.println("Age: " + age.getYears() + " years " + age.getMonths() + " months " + age.getDays() + " days");

        LocalDate exam = LocalDate.of(2027, 3, 15);
        long days = ChronoUnit.DAYS.between(today, exam);
        System.out.println("Exam in " + days + " days, on a " + exam.getDayOfWeek());

        LocalDate journey = LocalDate.parse("20-05-2027", f);
        System.out.println("Booking opens on " + journey.minusDays(60).format(f));
    }
}` }
  ],
  links: [
    { t: 'dev.java: Regular expressions', u: 'https://dev.java/learn/api/date-time-regex/regex/' },
    { t: 'Oracle tutorial: Regular expressions', u: 'https://docs.oracle.com/javase/tutorial/essential/regex/index.html' },
    { t: 'dev.java: Date and time', u: 'https://dev.java/learn/api/date-time-regex/' }
  ]
},

/* ───────────────────────── Topic 3 ───────────────────────── */
{
  id: 'files', glyph: 'I/O',
  title: 'File handling',
  short: 'java.nio.file (Path, Files), reading and writing text and CSV files, BufferedReader and BufferedWriter, byte and character streams, and serialization basics.',
  sessions: 'Theory T-21, T-22 · Lab P-21, P-22 (E11)',
  analogy: 'A file is a register book: reading is opening it, writing is adding entries. Serialization is packing a flat-pack wardrobe to move it, then assembling it again.',
  notes: [
    { h: 'Path and Files (java.nio.file)',
      b: '<p><code>Path</code> names a file or folder; <code>Files</code> has ready-made static methods to work with it. File methods throw the checked <code>IOException</code>, so you must handle it.</p><p><b>Where is the file?</b> A relative path such as <code>"marks.csv"</code> means the <b>project folder</b> when you run from Eclipse (not the src folder). Lab PCs often have spaces or OneDrive in paths: print <code>path.toAbsolutePath()</code> when a file "is not found".</p>',
      java: J`import java.nio.file.*;
import java.io.IOException;
import java.util.List;

Path p = Path.of("marks.csv");
System.out.println(p.toAbsolutePath());
if (Files.exists(p)) {
    try {
        List<String> lines = Files.readAllLines(p);
        System.out.println(lines.size() + " lines");
    } catch (IOException e) {
        System.out.println("Could not read: " + e.getMessage());
    }
}` },
    { h: 'Reading and writing CSV files',
      b: '<p>CSV = comma-separated values, one record per line, usually with a <b>header row</b>. Read the lines, <b>skip the header</b>, <code>split(",")</code> each line and convert numbers with <code>Integer.parseInt</code> (which throws <code>NumberFormatException</code> for bad data). <code>Files.write</code> <b>replaces</b> an existing file unless you pass <code>StandardOpenOption.APPEND</code>.</p>',
      java: J`List<String> lines = Files.readAllLines(Path.of("marks.csv"));
for (int i = 1; i < lines.size(); i++) {          // i = 1 skips the header
    String[] f = lines.get(i).split(",");
    int total = Integer.parseInt(f[2].trim()) + Integer.parseInt(f[3].trim());
    System.out.println(f[1] + " " + total);
}

Files.write(Path.of("result.csv"), List.of("roll,name,total", "101,Asha,172"));` },
    { h: 'BufferedReader and BufferedWriter',
      b: '<p>For big files, read <b>one line at a time</b> instead of loading everything. <code>readLine()</code> returns <code>null</code> at the end of the file. Always open them in try-with-resources so they are closed (and the writer is flushed) even if something fails.</p>',
      java: J`try (BufferedReader in = Files.newBufferedReader(Path.of("marks.csv"));
     BufferedWriter out = Files.newBufferedWriter(Path.of("result.csv"))) {
    String line;
    while ((line = in.readLine()) != null) {
        out.write(line.toUpperCase());
        out.newLine();
    }
}` },
    { h: 'Byte streams and character streams',
      b: '<div class="scroll"><table><thead><tr><th></th><th>Byte streams</th><th>Character streams</th></tr></thead><tbody><tr><td>Base classes</td><td>InputStream, OutputStream</td><td>Reader, Writer</td></tr><tr><td>Unit</td><td>8-bit bytes</td><td>characters (with encoding)</td></tr><tr><td>Use for</td><td>images, PDFs, any binary file</td><td>text, CSV, logs</td></tr><tr><td>Examples</td><td>FileInputStream, BufferedInputStream</td><td>FileReader, BufferedReader</td></tr></tbody></table></div><p>A <code>Scanner</code> can also read a file: <code>new Scanner(Path.of("marks.txt"))</code>.</p>' },
    { h: 'Serialization basics, and why to be careful',
      b: '<p><b>Serialization</b> turns an object into bytes (<code>ObjectOutputStream.writeObject</code>) so it can be saved and later rebuilt (<code>ObjectInputStream.readObject</code>). The class must implement the marker interface <code>Serializable</code>. Fields marked <code>transient</code> are <b>not saved</b>; they come back as null or 0. Use it for secrets such as a PIN.</p><p><b>Risk:</b> reading serialized bytes from an untrusted source can run harmful code, and the format breaks easily when the class changes. Real projects prefer CSV, JSON or a database.</p>',
      java: J`class Draft implements Serializable {
    String passenger;
    transient String upiPin;      // never written to the file
}

try (ObjectOutputStream out = new ObjectOutputStream(
        Files.newOutputStream(Path.of("draft.ser")))) {
    out.writeObject(draft);
}` }
  ],
  clip: { title: 'Register books: reading and writing files', scenes: [
    { cap: 'Read, process, write. The program opens marks dot csv, works out totals and grades in memory, and writes a new result dot csv. The source file is never changed.',
      art: svg(box(30, 100, 150, 110, ['marks.csv', 'read'], { z: 16 }) + arrow(185, 155, 245, 155, { d: .4 }) + box(250, 90, 150, 130, ['Java', 'total', 'grade'], { z: 16, c: 'bx acf', tc: 't w', d: .7 }) + arrow(405, 155, 465, 155, { d: 1.1 }) + box(470, 100, 150, 110, ['result.csv', 'write'], { z: 16, d: 1.4 })) },
    { cap: 'Each CSV line is one record. Skip the header row, split on commas, and turn each mark from text into a number with Integer dot parseInt.',
      art: svg(box(30, 30, 580, 40, 'roll,name,java,dbms,maths   ← header: skip', { z: 15, a: 'fade', d: 1 }) + box(30, 85, 580, 40, '101,Asha,78,85,90', { z: 16 }) + ['101', 'Asha', '78', '85', '90'].map((s, i) => box(40 + i * 115, 170, 100, 50, s, { z: 18, d: .6 + i * .2, c: i > 1 ? 'bx acf' : 'bx', tc: i > 1 ? 't w' : 't' })).join('') + txt(320, 150, 'split(",")', { z: 15, c: 't acc', d: .5 }) + txt(320, 260, 'total = 253 · average 84.33', { z: 17, c: 't b', d: 1.8 })) },
    { cap: 'A bad line does not crash the program. Row 4 has the letters ab instead of marks. Catch NumberFormatException, log the line number, and carry on with the next row.',
      art: svg(['101,Asha,78,85,90', '102,Ravi,66,72,58', '103,Kiran,78,ab,66', '104,Meera,91,88,95'].map((s, i) => box(40, 30 + i * 55, 300, 44, s, { z: 15, d: i * .3, c: i === 2 ? 'bx warnb' : 'bx' })).join('') + arrow(345, 162, 400, 162, { d: 1.2, c: 'acc' }) + box(405, 125, 210, 75, ['log: row 4', 'not a number: ab'], { z: 14, c: 'bx acf', tc: 't w', d: 1.4 }) + txt(500, 250, 'keep going', { z: 16, c: 't b', d: 1.8 })) },
    { cap: 'BufferedReader reads one line at a time, like turning one page of the register at a time. readLine returns null at the end of the file.',
      art: svg(box(60, 40, 220, 240, '', { r: 10 }) + [0, 1, 2, 3].map(i => box(80, 60 + i * 50, 180, 36, `line ${i + 1}`, { z: 14, d: i * .5 })).join('') + `<g class="a scan" style="--d:.2s;--step:0px"></g>` + arrow(285, 170, 380, 170, { d: .4 }) + box(385, 130, 220, 80, ['readLine()', '→ null at the end'], { z: 15, c: 'bx acf', tc: 't w', d: 2 })) },
    { cap: 'Two families of streams. Byte streams move raw bytes, for images and PDFs. Character streams move text with the right encoding, for CSV and logs.',
      art: svg(box(40, 50, 260, 200, ['Byte streams', 'InputStream', 'OutputStream', 'photo.jpg · fees.pdf'], { z: 16 }) + box(340, 50, 260, 200, ['Character streams', 'Reader', 'Writer', 'marks.csv · log.txt'], { z: 16, c: 'bx acf', tc: 't w', d: .7 })) },
    { cap: 'Serialization packs an object into bytes, like a flat-pack wardrobe, and unpacks it later. A transient field, such as the UPI PIN, is left out of the box.',
      art: svg(box(30, 70, 190, 130, ['Draft object', 'passenger = Asha', 'upiPin = 4321'], { z: 14 }) + arrow(225, 135, 290, 135, { d: .5 }) + box(295, 100, 120, 70, 'draft.ser', { z: 15, c: 'bx acf', tc: 't w', d: .8 }) + arrow(420, 135, 480, 135, { d: 1.2 }) + box(485, 70, 140, 130, ['loaded', 'Asha', 'pin = null'], { z: 14, d: 1.5 }) + txt(320, 260, 'transient → not saved', { z: 16, c: 't acc', d: 2 })) }
  ] },
  mcq: [
    { q: 'What does <code>Files.readAllLines(path)</code> return?', o: ['A String', 'A List&lt;String&gt; with one item per line', 'A char[]', 'A BufferedReader'], a: 1, why: 'Every line of the file becomes one String in the list.' },
    { q: 'You read <code>marks.csv</code> but the file is missing. What is thrown?', o: ['NullPointerException', 'NoSuchFileException (an IOException)', 'FileMissingError', 'Nothing; it returns an empty list'], a: 1, why: 'Files methods throw NoSuchFileException, a subclass of IOException.' },
    { q: 'Why open files in try-with-resources?', o: ['It makes reading faster', 'The file is closed automatically, even if an exception happens', 'It creates the file', 'It is the only way to read files'], a: 1, why: 'Unclosed files leak resources and writers may lose data that was not flushed.' },
    { q: 'Character streams are built on which base classes?', o: ['InputStream and OutputStream', 'Reader and Writer', 'Scanner and Printer', 'File and Path'], a: 1, why: 'Reader/Writer handle text; InputStream/OutputStream handle bytes.' },
    { q: 'What does <code>transient</code> do to a field?', o: ['Makes it constant', 'Leaves it out of serialization', 'Makes it thread-safe', 'Makes it public'], a: 1, why: 'After loading, a transient field holds its default value (null, 0, false).' },
    { q: '<code>Files.write(path, lines)</code> is called on a file that already exists. What happens by default?', o: ['An exception', 'The new lines are added at the end', 'The file is replaced with the new lines', 'Nothing'], a: 2, why: 'The default options create or truncate the file. Use StandardOpenOption.APPEND to add.' },
    { q: 'In Eclipse, <code>Path.of("marks.csv")</code> looks for the file in…', o: ['The src folder', 'The project folder (working directory)', 'The Desktop', 'The JDK folder'], a: 1, why: 'Eclipse runs programs with the project folder as the working directory.' },
    { q: 'What kind of interface is <code>Serializable</code>?', o: ['One with a writeObject method to implement', 'A marker interface with no methods', 'A functional interface', 'An abstract class'], a: 1, why: 'It only marks the class as allowed to be serialized.' },
    { q: 'What happens?', code: J`String[] f = "107,Kiran,ab".split(",");
int m = Integer.parseInt(f[2]);`, o: ['m is 0', 'NumberFormatException', 'ArrayIndexOutOfBoundsException', 'm is -1'], a: 1, why: '"ab" is not a number.' },
    { q: 'What does <code>BufferedReader.readLine()</code> return at the end of the file?', o: ['An empty string', '-1', 'null', 'It throws EOFException'], a: 2, why: 'null signals that there are no more lines.' }
  ],
  practice: [
    { title: 'Class results from marks.csv', level: 'Easy', lab: 'E11 · P-21',
      scenario: 'The exam cell exported internal marks to a CSV file. Read it, print each student\'s total, average and grade, and give a friendly message if the file is missing.',
      files: { 'marks.csv': 'roll,name,java,dbms,maths\n101,Asha,78,85,90\n102,Ravi,66,72,58\n103,Kiran,45,38,52\n104,Meera,91,88,95\n105,Imran,35,41,30' },
      task: ['Create <code>marks.csv</code> in the project folder (right-click the project › New › File).', 'Read it with <code>Files.readAllLines</code>, skip the header, split and convert each mark.', 'Grade by average: 75+ Distinction, 60+ First, 40+ Pass, else Fail.', 'Catch <code>IOException</code> and print the absolute path you tried.'],
      eclipse: ['The file must be next to <b>src</b>, not inside it. If you made it in the wrong place, drag it in Package Explorer.', 'Press F5 on the project after creating files outside Eclipse.'],
      output: 'Roll  Name    Total  Average  Grade\n101   Asha      253    84.33  Distinction\n102   Ravi      196    65.33  First\n103   Kiran     135    45.00  Pass\n104   Meera     274    91.33  Distinction\n105   Imran     106    35.33  Fail',
      hints: ['Start the loop at index 1 to skip the header.', 'Average: <code>total / 3.0</code>.', 'Row format: <code>"%-5s %-7s %5d %8.2f  %s%n"</code>.'],
      solution: J`import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

public class ClassResults {
    static String grade(double avg) {
        if (avg >= 75) return "Distinction";
        if (avg >= 60) return "First";
        if (avg >= 40) return "Pass";
        return "Fail";
    }

    public static void main(String[] args) {
        Path file = Path.of("marks.csv");
        try {
            List<String> lines = Files.readAllLines(file);
            System.out.println("Roll  Name    Total  Average  Grade");
            for (int i = 1; i < lines.size(); i++) {
                String[] f = lines.get(i).split(",");
                int total = 0;
                for (int c = 2; c < f.length; c++) total += Integer.parseInt(f[c].trim());
                double avg = total / 3.0;
                System.out.printf("%-5s %-7s %5d %8.2f  %s%n", f[0], f[1], total, avg, grade(avg));
            }
        } catch (IOException e) {
            System.out.println("Cannot read " + file.toAbsolutePath());
        }
    }
}` },
    { title: 'Write result.csv and log bad rows', level: 'Medium', lab: 'E11 · P-22',
      eclipse: ['Create marks_raw.csv next to src (right-click the project › New › File).', 'After the run, press F5 on the project to see result.csv appear in Package Explorer, then open it.'],
      scenario: 'This time the export has mistakes: one row has letters in a marks column and one row is cut short. Write a clean result.csv with only the good rows, report each bad row by its line number, then read result.csv back to check it.',
      files: { 'marks_raw.csv': 'roll,name,java,dbms,maths\n101,Asha,78,85,90\n102,Ravi,66,72,58\n103,Kiran,78,ab,66\n104,Meera,91,88\n105,Imran,35,41,30' },
      task: ['Read <code>marks_raw.csv</code> line by line with a <code>BufferedReader</code>, counting line numbers.', 'For each row: if it does not have 5 fields, or a mark is not a number, print "Line N skipped: reason".', 'Write good rows as <code>roll,name,total</code> with a <code>BufferedWriter</code> into <code>result.csv</code>. Use one try-with-resources for both.', 'Read result.csv back with <code>Files.readAllLines</code> and print it.'],
      output: 'Line 4 skipped: not a number (ab)\nLine 5 skipped: expected 5 fields, found 4\nresult.csv:\nroll,name,total\n101,Asha,253\n102,Ravi,196\n105,Imran,106',
      hints: ['Line numbers start at 1 for the header.', 'Catch <code>NumberFormatException</code> inside the loop so one bad row does not stop the rest.', 'Never write to the file you are reading from.'],
      solution: J`import java.io.BufferedReader;
import java.io.BufferedWriter;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;

public class CleanResults {
    public static void main(String[] args) {
        Path in = Path.of("marks_raw.csv");
        Path out = Path.of("result.csv");

        try (BufferedReader reader = Files.newBufferedReader(in);
             BufferedWriter writer = Files.newBufferedWriter(out)) {
            String line = reader.readLine();          // header
            int lineNo = 1;
            writer.write("roll,name,total");
            writer.newLine();
            while ((line = reader.readLine()) != null) {
                lineNo++;
                String[] f = line.split(",");
                if (f.length != 5) {
                    System.out.println("Line " + lineNo + " skipped: expected 5 fields, found " + f.length);
                    continue;
                }
                int total = 0;
                try {
                    for (int c = 2; c < 5; c++) total += Integer.parseInt(f[c].trim());
                } catch (NumberFormatException e) {
                    System.out.println("Line " + lineNo + " skipped: not a number (" + e.getMessage().replace("For input string: ", "").replace("\"", "") + ")");
                    continue;
                }
                writer.write(f[0] + "," + f[1] + "," + total);
                writer.newLine();
            }
        } catch (IOException e) {
            System.out.println("File problem: " + e.getMessage());
            return;
        }

        try {
            System.out.println("result.csv:");
            for (String l : Files.readAllLines(out)) System.out.println(l);
        } catch (IOException e) {
            System.out.println("Cannot read back: " + e.getMessage());
        }
    }
}` },
    { title: 'Save a booking draft (and keep the PIN out)', level: 'Medium', lab: 'E11 · serialization',
      eclipse: ['After the run, press F5 on the project to see the saved file.', 'Mark the PIN field <code>transient</code> and check the loaded object: the PIN is null.'],
      scenario: 'A travel app lets users save a half-filled booking and continue later. The passenger list must be saved, but the UPI PIN must never be written to disk.',
      task: ['Write <code>BookingDraft implements Serializable</code> with route, passengers (String[]) and a <code>transient</code> upiPin.', 'Save one draft to <code>draft.ser</code> with <code>ObjectOutputStream</code>.', 'Load it with <code>ObjectInputStream</code> and print the fields. Notice the PIN.', 'Handle <code>IOException</code> and <code>ClassNotFoundException</code> in one multi-catch.'],
      output: 'Saved draft to draft.ser\nLoaded: Ahmedabad -> Mumbai\nPassengers: Asha, Ravi\nUPI PIN: null',
      hints: ['Cast the result of <code>readObject()</code> to BookingDraft.', 'Add <code>private static final long serialVersionUID = 1L;</code> so small class changes do not break old files.'],
      solution: J`import java.io.*;
import java.nio.file.Files;
import java.nio.file.Path;

class BookingDraft implements Serializable {
    private static final long serialVersionUID = 1L;
    String route;
    String[] passengers;
    transient String upiPin;

    BookingDraft(String route, String[] passengers, String upiPin) {
        this.route = route;
        this.passengers = passengers;
        this.upiPin = upiPin;
    }
}

public class DraftStore {
    public static void main(String[] args) {
        Path file = Path.of("draft.ser");
        BookingDraft draft = new BookingDraft("Ahmedabad -> Mumbai", new String[] { "Asha", "Ravi" }, "4321");

        try (ObjectOutputStream out = new ObjectOutputStream(Files.newOutputStream(file))) {
            out.writeObject(draft);
            System.out.println("Saved draft to " + file);
        } catch (IOException e) {
            System.out.println("Save failed: " + e.getMessage());
        }

        try (ObjectInputStream in = new ObjectInputStream(Files.newInputStream(file))) {
            BookingDraft loaded = (BookingDraft) in.readObject();
            System.out.println("Loaded: " + loaded.route);
            System.out.println("Passengers: " + String.join(", ", loaded.passengers));
            System.out.println("UPI PIN: " + loaded.upiPin);
        } catch (IOException | ClassNotFoundException e) {
            System.out.println("Load failed: " + e.getMessage());
        }
    }
}` }
  ],
  links: [
    { t: 'dev.java: Java I/O API', u: 'https://dev.java/learn/api/io/' },
    { t: 'NPTEL: Programming in Java', u: 'https://nptel.ac.in/courses/106105191' }
  ]
},

/* ───────────────────────── Topic 4 ───────────────────────── */
{
  id: 'build', glyph: 'mvn',
  title: 'Maven, JAR files and clean code',
  short: 'Packages, Maven project structure, JAR files, Javadoc comments and Java coding standards (naming, formatting, clean code).',
  sessions: 'Theory T-23 · Lab P-24 (E12 part 2)',
  analogy: 'Packages are folders in a college office; Maven is the office assistant who fetches every file you need and assembles the final report.',
  notes: [
    { h: 'Maven: the project assistant',
      b: '<p><b>Maven</b> builds Java projects in a standard way. It downloads the libraries you list (such as JUnit), compiles, runs tests and packages a JAR, using one file: <code>pom.xml</code>. Every project is identified by three <b>coordinates</b>: <code>groupId</code> (organisation, like a package name), <code>artifactId</code> (project name) and <code>version</code>.</p><p>In Eclipse: <b>File › New › Maven Project</b>, tick <i>Create a simple project (skip archetype selection)</i>, then fill in the coordinates. Eclipse\'s built-in Maven (m2e) does the rest.</p>' },
    { h: 'Standard folder layout',
      b: '<p>Every Maven project looks the same, so any developer can find things:</p>',
      pre: 'gst-invoice/\n├── pom.xml                 project settings and libraries\n├── src/\n│   ├── main/java/          your code (packages inside)\n│   ├── main/resources/     config files, data\n│   └── test/java/          JUnit tests\n└── target/                 compiled classes and the JAR (generated)',
      after: '<p>Common commands (or right-click the project › <b>Run As</b> in Eclipse): <code>mvn compile</code>, <code>mvn test</code>, <code>mvn package</code> (makes the JAR in target/), <code>mvn clean</code> (deletes target/).</p>' },
    { h: 'A minimal pom.xml',
      b: '<p>This pom sets Java 21, adds JUnit 5 for tests, and writes the <code>Main-Class</code> into the JAR so it can be run with <code>java -jar</code>.</p>',
      xml: `<project xmlns="http://maven.apache.org/POM/4.0.0">
  <modelVersion>4.0.0</modelVersion>
  <groupId>in.ljica</groupId>
  <artifactId>gst-invoice</artifactId>
  <version>1.0</version>

  <properties>
    <maven.compiler.release>21</maven.compiler.release>
    <project.build.sourceEncoding>UTF-8</project.build.sourceEncoding>
  </properties>

  <dependencies>
    <dependency>
      <groupId>org.junit.jupiter</groupId>
      <artifactId>junit-jupiter</artifactId>
      <version>5.14.5</version>
      <scope>test</scope>
    </dependency>
  </dependencies>

  <build>
    <plugins>
      <plugin>
        <groupId>org.apache.maven.plugins</groupId>
        <artifactId>maven-jar-plugin</artifactId>
        <version>3.4.2</version>
        <configuration>
          <archive>
            <manifest>
              <mainClass>in.ljica.billing.InvoiceApp</mainClass>
            </manifest>
          </archive>
        </configuration>
      </plugin>
    </plugins>
  </build>
</project>` },
    { h: 'JAR files',
      b: '<p>A <b>JAR</b> (Java ARchive) is a zip of your .class files plus a <code>META-INF/MANIFEST.MF</code>. A <b>runnable</b> JAR names its <code>Main-Class</code> in the manifest, so anyone with Java can run it with one command. Without that entry you get "no main manifest attribute".</p><p>In Eclipse without Maven: <b>File › Export › Java › Runnable JAR file</b>, choose the launch configuration and a destination.</p>',
      java: J`// From the command prompt, in the project folder:
// mvn package
// java -jar target/gst-invoice-1.0.jar
// java -jar receipt.jar Ravi 1500     (arguments arrive in String[] args)` },
    { h: 'Javadoc comments',
      b: '<p>Comments that start with <code>/**</code> become HTML documentation. Describe what the method does, then use tags: <code>@param</code>, <code>@return</code>, <code>@throws</code>. Hover over a method in Eclipse to see its Javadoc; <b>Project › Generate Javadoc…</b> creates the HTML pages. Type <code>/**</code> and press Enter above a method and Eclipse fills in the tags.</p>',
      java: J`/**
 * Calculates GST on a taxable amount.
 *
 * @param amount taxable amount in rupees, must not be negative
 * @param ratePercent GST rate, for example 18 for 18%
 * @return the GST amount
 * @throws IllegalArgumentException if amount is negative
 */
public static double gst(double amount, double ratePercent) { ... }` },
    { h: 'Coding standards and clean code',
      b: '<div class="scroll"><table><thead><tr><th>Kind</th><th>Style</th><th>Good</th><th>Bad</th></tr></thead><tbody><tr><td>Class, record, enum</td><td>UpperCamelCase noun</td><td>StudentResult</td><td>student_result</td></tr><tr><td>Method</td><td>lowerCamelCase verb</td><td>calculateTotal()</td><td>Calc()</td></tr><tr><td>Variable</td><td>lowerCamelCase</td><td>totalMarks</td><td>tm, a1</td></tr><tr><td>Constant</td><td>UPPER_SNAKE_CASE</td><td>MAX_SEATS</td><td>maxSeats</td></tr><tr><td>Package</td><td>all lowercase</td><td>in.ljica.billing</td><td>In.LJICA.Billing</td></tr></tbody></table></div><p>Clean-code habits: small methods that do one thing; names that explain themselves; no "magic numbers" (use <code>GST_RATE</code>, not 0.18 everywhere); format with <b>Ctrl+Shift+F</b> in Eclipse; delete commented-out code.</p>' }
  ],
  clip: { title: 'The office assistant: Maven and JARs', scenes: [
    { cap: 'Maven reads one file, pom dot xml. It lists who you are, groupId, artifactId and version, and which libraries you need. Maven fetches them for you.',
      art: svg(box(40, 40, 240, 220, ['pom.xml', 'groupId in.ljica', 'artifactId gst-invoice', 'version 1.0', 'junit-jupiter 5.14'], { z: 14 }) + arrow(285, 150, 370, 150, { d: .6 }) + box(375, 60, 240, 70, 'Maven Central', { z: 16, c: 'bx acf', tc: 't w', d: .9 }) + box(375, 170, 240, 70, 'libraries downloaded', { z: 15, d: 1.4 }) + arrow(495, 135, 495, 165, { d: 1.2 })) },
    { cap: 'Every Maven project has the same shape. Your code goes in source main java, tests in source test java, and everything Maven builds lands in target.',
      art: svg(['gst-invoice/', '├ pom.xml', '├ src/main/java', '├ src/main/resources', '├ src/test/java', '└ target/'].map((s, i) => txt(120, 40 + i * 44, s, { z: 18, al: 'start', c: [2, 4].includes(i) ? 't acc' : 't', d: i * .3 })).join('') + txt(480, 128, '← your code', { z: 15, c: 't b', d: 1.8 }) + txt(480, 216, '← JUnit tests', { z: 15, c: 't b', d: 2 }) + txt(480, 260, '← generated', { z: 15, c: 't m', d: 2.2 })) },
    { cap: 'The build runs in steps. compile turns code into classes, test runs every JUnit test, and package zips it all into a JAR. If a test fails, the build stops.',
      art: svg(['compile', 'test', 'package'].map((s, i) => box(40 + i * 200, 110, 160, 70, s, { z: 18, d: i * .6, c: i === 2 ? 'bx acf' : 'bx', tc: i === 2 ? 't w' : 't' }) + (i < 2 ? arrow(205 + i * 200, 145, 235 + i * 200, 145, { d: .3 + i * .6 }) : '')).join('') + txt(320, 230, 'mvn package  →  target/gst-invoice-1.0.jar', { z: 16, c: 't b', d: 1.8 })) },
    { cap: 'A runnable JAR carries a label inside, the manifest, saying which class has main. With it, java dash jar runs the app. Without it, Java says no main manifest attribute.',
      art: svg(box(60, 60, 250, 180, ['app.jar', 'in/ljica/…/*.class', 'META-INF/MANIFEST.MF'], { z: 15 }) + box(90, 190, 190, 36, 'Main-Class: …InvoiceApp', { z: 12, c: 'bx acf', tc: 't w', d: .8 }) + code(350, 110, ['&gt; java -jar app.jar', 'Invoice printed'], { w: 260, d: 1.3 })) },
    { cap: 'Javadoc turns special comments into documentation. Start with slash star star, explain the method, and add at-param, at-return and at-throws tags.',
      art: svg(code(40, 40, ['/**', ' * Calculates GST.', ' * @param amount taxable amount', ' * @return GST in rupees', ' */'], { w: 330 }) + arrow(380, 110, 440, 110, { d: .7 }) + box(445, 50, 170, 130, ['gst(double)', 'Calculates GST.', 'Returns: GST'], { z: 13, d: 1 }) + txt(320, 250, 'hover in Eclipse, or Project › Generate Javadoc', { z: 15, c: 't b', d: 1.5 })) },
    { cap: 'Names tell the story. Classes are nouns in UpperCamelCase, methods are verbs in lowerCamelCase, and constants are all capitals. No magic numbers.',
      art: svg([['class marks_calc', 'class ResultCalculator'], ['int a(int[] x)', 'int totalMarks(int[] marks)'], ['0.18', 'GST_RATE']].map(([b, g], i) => box(30, 40 + i * 80, 250, 56, b, { z: 15, c: 'bx warnb', d: i * .4 }) + arrow(285, 68 + i * 80, 345, 68 + i * 80, { d: .2 + i * .4 }) + box(350, 40 + i * 80, 260, 56, g, { z: 15, c: 'bx acf', tc: 't w', d: .3 + i * .4 })).join('')) }
  ] },
  mcq: [
    { q: 'In a Maven project, where does your main Java code go?', o: ['src/', 'src/main/java', 'main/src', 'target/classes'], a: 1, why: 'The standard layout keeps production code in src/main/java.' },
    { q: 'Where do JUnit test classes go?', o: ['src/main/java', 'src/test/java', 'test/', 'target/test'], a: 1, why: 'Maven runs tests found in src/test/java.' },
    { q: 'Which command builds the JAR file?', o: ['mvn compile', 'mvn package', 'mvn run', 'javac -jar'], a: 1, why: 'package compiles, tests, and zips the result into target/.' },
    { q: 'Where does Maven put compiled classes and the JAR?', o: ['src/', 'bin/', 'target/', 'lib/'], a: 2, why: 'target/ holds everything Maven generates; mvn clean deletes it.' },
    { q: 'A Javadoc comment begins with…', o: ['//', '/*', '/**', '#'], a: 2, why: 'Only /** … */ comments are picked up by the javadoc tool.' },
    { q: 'Which is the correct name for a constant?', o: ['maxSeats', 'MaxSeats', 'MAX_SEATS', 'max_seats'], a: 2, why: 'Constants (static final) use UPPER_SNAKE_CASE.' },
    { q: 'Which is the best class name?', o: ['studentresult', 'Student_Result', 'StudentResult', 'SR'], a: 2, why: 'Classes use UpperCamelCase nouns that say what they are.' },
    { q: 'java -jar app.jar says "no main manifest attribute". What is missing?', o: ['The .class files', 'The Main-Class entry in the manifest', 'The pom.xml', 'A package statement'], a: 1, why: 'A runnable JAR must name its main class in META-INF/MANIFEST.MF.' },
    { q: 'How do you run a runnable JAR from the command prompt?', o: ['java app.jar', 'java -jar app.jar', 'javac app.jar', 'run app.jar'], a: 1, why: 'The -jar option tells java to read the manifest.' },
    { q: 'groupId, artifactId and version together are called Maven…', o: ['coordinates', 'plugins', 'phases', 'goals'], a: 0, why: 'They uniquely identify a project or library.' }
  ],
  practice: [
    { title: 'Clean up badly named code', level: 'Easy', lab: 'T-23 · find the bug in names',
      scenario: 'A senior left a working but unreadable class in the result-processing project. Before adding features, the team lead wants it cleaned: good names, no magic numbers, Javadoc on public methods.',
      task: ['Read the code below: it works.', 'Rename the class, methods and variables using Java naming rules.', 'Replace 40 and 3 with named constants.', 'Add Javadoc to the public method. Format with Ctrl+Shift+F.', 'Run it: the output must stay the same.'],
      starter: J`public class marks_calc {
    public static void main(String[] args) {
        int[] x = {78, 35, 66};
        System.out.println(a(x) + " " + b(x));
    }
    static int a(int[] x) { int t = 0; for (int i : x) t += i; return t; }
    static String b(int[] x) { for (int i : x) if (i < 40) return "FAIL"; return a(x) / 3 >= 40 ? "PASS" : "FAIL"; }
}`,
      eclipse: ['Rename safely with <b>Alt+Shift+R</b> on a name: Eclipse updates every use.', 'Rename the class from Package Explorer (F2) so the file is renamed too.', 'Extract a number into a constant: select it › <b>Refactor › Extract Constant</b>.'],
      output: '179 FAIL',
      hints: ['Good names: ResultCalculator, totalMarks, resultStatus, PASS_MARK, SUBJECT_COUNT.', 'A student fails if any one subject is below the pass mark.'],
      solution: J`/**
 * Works out a student's total and pass status from subject marks.
 */
public class ResultCalculator {
    static final int PASS_MARK = 40;
    static final int SUBJECT_COUNT = 3;

    public static void main(String[] args) {
        int[] marks = { 78, 35, 66 };
        System.out.println(totalMarks(marks) + " " + resultStatus(marks));
    }

    /**
     * Adds up all subject marks.
     *
     * @param marks marks of each subject
     * @return the total
     */
    public static int totalMarks(int[] marks) {
        int total = 0;
        for (int mark : marks) {
            total += mark;
        }
        return total;
    }

    /**
     * Decides PASS or FAIL: every subject and the average must reach the pass mark.
     *
     * @param marks marks of each subject
     * @return "PASS" or "FAIL"
     */
    public static String resultStatus(int[] marks) {
        for (int mark : marks) {
            if (mark < PASS_MARK) {
                return "FAIL";
            }
        }
        return totalMarks(marks) / SUBJECT_COUNT >= PASS_MARK ? "PASS" : "FAIL";
    }
}` },
    { title: 'Package the GST invoice as a runnable JAR with Maven', level: 'Medium', lab: 'E12 · P-24',
      scenario: 'The shop owner wants to run the invoice program on the billing PC without Eclipse. Build it with Maven into a JAR that runs with one command.',
      task: ['Create a Maven project with groupId <code>in.ljica</code>, artifactId <code>gst-invoice</code>, version <code>1.0</code>.', 'Use the pom.xml from the Learn tab (Java 21 and the jar plugin with mainClass).', 'Create <code>in.ljica.billing.InvoiceApp</code> in src/main/java that prints a short invoice.', 'Run <code>mvn package</code> (Run As › Maven build…, Goals: package).', 'Open a command prompt in the project folder and run <code>java -jar target/gst-invoice-1.0.jar</code>.'],
      eclipse: ['File › New › Maven Project › tick <b>Create a simple project</b> › Next › fill the coordinates › Finish.', 'Paste the pom.xml, save, then right-click the project › <b>Maven › Update Project</b>.', 'Right-click src/main/java › New › Class with package <b>in.ljica.billing</b>.', 'Right-click the project › <b>Run As › Maven build…</b> › Goals: <b>clean package</b> › Run. Look for BUILD SUCCESS in the Console.', 'Right-click the project › Show In › System Explorer, then open a terminal there.'],
      output: 'Invoice for Ravi Patel\nTaxable : 2500.00\nGST 18% : 450.00\nTotal   : 2950.00',
      hints: ['If Eclipse shows a red X after pasting the pom, run Maven › Update Project.', '"no main manifest attribute" means the mainClass in the pom is wrong or misspelled.'],
      solution: J`// File: src/main/java/in/ljica/billing/InvoiceApp.java
package in.ljica.billing;

/**
 * Prints a GST invoice. Packaged as a runnable JAR with Maven.
 */
public class InvoiceApp {
    static final double GST_RATE = 0.18;

    public static void main(String[] args) {
        String customer = "Ravi Patel";
        double taxable = 2500;
        double gst = taxable * GST_RATE;
        System.out.println("Invoice for " + customer);
        System.out.printf("Taxable : %.2f%n", taxable);
        System.out.printf("GST 18%% : %.2f%n", gst);
        System.out.printf("Total   : %.2f%n", taxable + gst);
    }
}` },
    { title: 'Receipt printer that takes command-line arguments', level: 'Easy', lab: 'E12 · runnable JAR from Eclipse',
      scenario: 'The counter clerk wants to print a quick receipt by typing the customer name and amount in the command prompt, without opening any app.',
      task: ['Write <code>Receipt</code> whose main reads the name from <code>args[0]</code> and the amount from <code>args[1]</code>.', 'If arguments are missing or the amount is not a number, print a usage line instead of crashing.', 'Export it from Eclipse as a runnable JAR <code>receipt.jar</code> and run <code>java -jar receipt.jar Ravi 1500</code>.'],
      eclipse: ['Run it once in Eclipse first. To pass arguments: Run › Run Configurations… › Arguments tab › Program arguments: <b>Ravi 1500</b>.', 'File › Export › Java › <b>Runnable JAR file</b> › pick the Receipt launch configuration › choose a destination › Finish.'],
      input: 'java -jar receipt.jar Ravi 1500',
      output: 'Received Rs 1500.00 from Ravi. Thank you!',
      hints: ['Check <code>args.length &lt; 2</code> first.', 'Wrap <code>Double.parseDouble(args[1])</code> in try/catch for NumberFormatException.'],
      solution: J`public class Receipt {
    public static void main(String[] args) {
        if (args.length < 2) {
            System.out.println("Usage: java -jar receipt.jar <name> <amount>");
            return;
        }
        try {
            double amount = Double.parseDouble(args[1]);
            System.out.printf("Received Rs %.2f from %s. Thank you!%n", amount, args[0]);
        } catch (NumberFormatException e) {
            System.out.println("Amount must be a number, got: " + args[1]);
        }
    }
}` }
  ],
  links: [
    { t: 'Maven in 5 minutes', u: 'https://maven.apache.org/guides/getting-started/maven-in-five-minutes' },
    { t: 'dev.java: Organizing your code', u: 'https://dev.java/learn/organizing/' }
  ]
},

/* ───────────────────────── Topic 5 ───────────────────────── */
{
  id: 'testing', glyph: '@T',
  title: 'Debugging and JUnit testing',
  short: 'The IDE debugger (breakpoints, watch, step), JUnit 5 tests (@Test, assertions), writing testable code, and test-first thinking.',
  sessions: 'Theory T-24 · Lab P-23, P-24 (E12) · Unit III quiz',
  analogy: 'A test is a home inspection before you move in. The debugger is a slow-motion replay: you pause the match and look at every player\'s position.',
  notes: [
    { h: 'The Eclipse debugger',
      b: '<ul><li><b>Breakpoint</b>: double-click in the left margin of a line. A blue dot appears.</li><li>Start with <b>Debug As › Java Application</b> (or F11). Eclipse asks to open the <b>Debug perspective</b>: say yes.</li><li><b>F6 Step Over</b>: run this line, do not go inside methods. <b>F5 Step Into</b>: go inside the method on this line. <b>F7 Step Return</b>: finish this method. <b>F8 Resume</b>: run to the next breakpoint.</li><li>The <b>Variables</b> view shows current values. Add a <b>watch</b> in the Expressions view to follow something like <code>total / count</code>.</li><li><b>Conditional breakpoint</b>: right-click the dot › Breakpoint Properties › Conditional, e.g. <code>i == 57</code>. Perfect inside a loop of 1,000 records.</li></ul>' },
    { h: 'Testable code',
      b: '<p>Code is easy to test when the <b>logic is a method that takes inputs and returns a result</b>, with no Scanner and no printing inside. Keep input and output in main; keep rules in small methods.</p>',
      java: J`// Hard to test: reads input and prints inside
static void gradeFromKeyboard() { /* Scanner ... println ... */ }

// Easy to test: pure method
static char grade(int marks) {
    if (marks < 0 || marks > 100) throw new IllegalArgumentException("marks 0-100");
    if (marks >= 75) return 'A';
    if (marks >= 60) return 'B';
    if (marks >= 40) return 'C';
    return 'F';
}` },
    { h: 'JUnit 5 basics',
      b: '<p>A test class sits in <code>src/test/java</code> (same package as the class tested). Each test is a method marked <code>@Test</code>. Check results with assertions; a failing assertion turns the bar <b>red</b>.</p><ul><li><code>assertEquals(expected, actual)</code>: expected comes <b>first</b>.</li><li><code>assertTrue(condition)</code>, <code>assertFalse(condition)</code>.</li><li><code>assertThrows(Type.class, () -> code)</code>: passes only if that exception is thrown.</li><li><code>@BeforeEach</code>: runs before every test, to give each a fresh object.</li><li><code>@DisplayName("…")</code>: readable test names.</li></ul>',
      java: J`import static org.junit.jupiter.api.Assertions.*;
import org.junit.jupiter.api.Test;

class GraderTest {
    @Test
    void seventyFiveIsA() {
        assertEquals('A', Grader.grade(75));
    }

    @Test
    void negativeMarksRejected() {
        assertThrows(IllegalArgumentException.class, () -> Grader.grade(-1));
    }
}` },
    { h: 'Normal, boundary and error cases',
      b: '<p>For every method write three kinds of tests:</p><ul><li><b>Normal</b>: a typical value (82 → A).</li><li><b>Boundary</b>: values on both sides of every limit (39 and 40, 74 and 75, 0 and 100). Off-by-one bugs live here.</li><li><b>Error</b>: values that must be refused (−1, 101) using <code>assertThrows</code>.</li></ul><p>Tests must not depend on each other or on the order they run in.</p>' },
    { h: 'Test-first thinking',
      b: '<p>Write the test <b>before</b> the code: red (the test fails because the code does not exist or is wrong), green (write just enough code to pass), then refactor (clean up while staying green). This makes you decide exactly what "correct" means before you start, which is half of solving the problem.</p>' },
    { h: 'Adding JUnit 5 in Eclipse',
      b: '<ul><li><b>Maven project</b> (recommended): add the <code>junit-jupiter</code> dependency from the Maven topic, then right-click the class › New › <b>JUnit Test Case</b> › choose <i>New JUnit Jupiter test</i>, and set the source folder to <code>src/test/java</code>.</li><li><b>Plain Java project</b>: when you create the first JUnit Test Case, Eclipse offers to add the JUnit 5 library to the build path. Accept it.</li><li>Run with right-click › <b>Run As › JUnit Test</b>. The JUnit view shows a green or red bar and each test.</li></ul>' }
  ],
  clip: { title: 'Slow motion and home inspections', scenes: [
    { cap: 'A breakpoint pauses the program on a line. Double-click the left margin, start Debug, and Eclipse stops there with every variable on display.',
      art: svg(box(30, 30, 380, 240, '', { r: 10, c: 'cd' }) + ['for (int i = 0; i &lt; n; i++) {', '  total += marks[i];', '  if (marks[i] &gt; 40) pass++;', '}'].map((s, i) => `<text class="a up ct" style="--d:${i * .2}s" x="70" y="${80 + i * 40}" font-size="15">${s}</text>`).join('') + `<circle class="a pop acf" style="--d:.9s" cx="50" cy="155" r="9"/>` + box(40, 140, 360, 26, '', { c: 'ring', d: 1.1 }) + box(430, 40, 180, 150, ['Variables', 'i = 2', 'total = 208', 'pass = 2'], { z: 14, d: 1.4 })) },
    { cap: 'Step over runs the current line and stops on the next. Step into goes inside the method being called. Resume runs until the next breakpoint.',
      art: svg([['F6', 'Step Over'], ['F5', 'Step Into'], ['F7', 'Step Return'], ['F8', 'Resume']].map(([k, s], i) => box(40 + i * 150, 110, 130, 90, [k, s], { z: 16, d: i * .4, c: i === 0 ? 'bx acf' : 'bx', tc: i === 0 ? 't w' : 't' })).join('') + txt(320, 250, 'Debug perspective in Eclipse', { z: 16, c: 't b', d: 1.8 })) },
    { cap: 'A conditional breakpoint stops only when a condition is true. In a loop over a thousand students, stop only when marks of i equals forty, where the bug hides.',
      art: svg([...Array(10)].map((_, i) => box(30 + i * 60, 110, 50, 50, String([72, 55, 81, 40, 66, 39, 90, 48, 77, 61][i]), { z: 15, a: 'none', c: i === 3 ? 'bx acf' : 'bx', tc: i === 3 ? 't w' : 't' })).join('') + txt(205, 195, '▲ paused here', { z: 15, c: 't acc', d: 1 }) + code(130, 230, ['condition:  marks[i] == 40'], { w: 380, d: .4 })) },
    { cap: 'A JUnit test calls your method and checks the answer. assertEquals expected A, actual grade of seventy-five. Green means pass.',
      art: svg(code(30, 50, ['@Test', 'void seventyFiveIsA() {', '  assertEquals(\'A\', Grader.grade(75));', '}'], { w: 400 }) + box(450, 70, 160, 80, 'grade(75) → A', { z: 15, d: .8 }) + box(450, 180, 160, 50, 'PASS', { z: 18, c: 'bx acf', tc: 't w', d: 1.4 }) + txt(230, 260, 'expected first, then actual', { z: 15, c: 't b', d: 1.8 })) },
    { cap: 'Inspect the edges. Test a normal value, both sides of every boundary, and the values that must be refused. Thirty-nine fails, forty passes, minus one throws.',
      art: svg([['82', 'normal → A'], ['39', 'boundary → F'], ['40', 'boundary → C'], ['-1', 'error → throws']].map(([v, s], i) => box(40 + i * 150, 90, 130, 110, [v, s], { z: 15, d: i * .4, c: i === 3 ? 'bx warnb' : i === 2 ? 'bx acf' : 'bx', tc: i === 2 ? 't w' : 't' })).join('') + txt(320, 250, 'assertThrows(IllegalArgumentException.class, () -> grade(-1))', { z: 13, c: 't b', d: 1.8 })) },
    { cap: 'Test first: write a failing test, red. Write just enough code to pass, green. Then tidy the code while the tests stay green. Repeat.',
      art: svg(box(60, 100, 150, 90, 'RED', { z: 22, c: 'bx warnb' }) + arrow(215, 145, 245, 145, { d: .5 }) + box(250, 100, 150, 90, 'GREEN', { z: 22, c: 'bx acf', tc: 't w', d: .8 }) + arrow(405, 145, 435, 145, { d: 1.2 }) + box(440, 100, 150, 90, 'REFACTOR', { z: 20, d: 1.5 }) + txt(320, 250, 'write the test → make it pass → clean up', { z: 16, c: 't b', d: 2 })) }
  ] },
  mcq: [
    { q: 'In <code>assertEquals(a, b)</code>, which argument is the expected value?', o: ['a (the first)', 'b (the second)', 'Either', 'Neither; it compares types'], a: 0, why: 'Expected first, actual second, so failure messages read correctly.' },
    { q: 'Which annotation marks a test method in JUnit 5?', o: ['@Run', '@Test', '@Check', '@JUnit'], a: 1, why: 'org.junit.jupiter.api.Test.' },
    { q: 'How do you check that a method throws an exception?', o: ['assertEquals(Exception.class, …)', 'assertThrows(Type.class, () -> code)', 'assertFalse(code)', 'try/catch with no assertion'], a: 1, why: 'assertThrows passes only if that exception type is thrown.' },
    { q: 'In the Eclipse debugger, Step Over (F6)…', o: ['Goes inside the method on this line', 'Runs this line and stops at the next one', 'Ends the program', 'Removes the breakpoint'], a: 1, why: 'Step Into (F5) enters the method; Step Over runs it in one go.' },
    { q: 'When is a conditional breakpoint most useful?', o: ['On the first line of main', 'In a loop, to stop only for the record that misbehaves', 'For compile errors', 'For printing output'], a: 1, why: 'It saves pressing Resume hundreds of times.' },
    { q: 'grade() should give pass from 40. Which pair of tests best catches an off-by-one bug?', o: ['50 and 90', '39 and 40', '0 and 100', '-5 and 200'], a: 1, why: 'Boundary tests sit on both sides of the limit.' },
    { q: 'A method marked <code>@BeforeEach</code> runs…', o: ['Once before all tests', 'Before every test method', 'After every test', 'Only when a test fails'], a: 1, why: 'It gives each test a fresh setup, so tests do not depend on each other.' },
    { q: 'Which method is easiest to unit test?', o: ['One that reads from Scanner and prints the result', 'One that takes parameters and returns a value', 'One that only changes a static field', 'main'], a: 1, why: 'A pure method can be called with inputs and its result checked directly.' },
    { q: 'What does test-first (red, green, refactor) mean?', o: ['Write tests after release', 'Write a failing test, make it pass, then clean up', 'Only test with red data', 'Refactor before writing tests'], a: 1, why: 'You define "correct" before you write the code.' },
    { q: 'What does a watch expression show in the debugger?', o: ['The console output', 'The current value of an expression while paused', 'The list of breakpoints', 'Compile errors'], a: 1, why: 'Add it in the Expressions view to follow a value such as total / count.' }
  ],
  practice: [
    { title: 'Test the grade() method', level: 'Easy', lab: 'E12 · P-23',
      scenario: 'The university result software has a grade() method that decides A, B, C or F. Before it goes live, write automatic tests that would catch any wrong boundary.',
      task: ['Write <code>Grader.grade(int)</code>: 75+ A, 60+ B, 40+ C, below 40 F; throw IllegalArgumentException outside 0 to 100.', 'Write <code>GraderTest</code> with at least: one normal test, boundary tests at 39/40, 59/60, 74/75, 0 and 100, and error tests for −1 and 101.', 'Run as JUnit Test and get a green bar.', 'Change 75 to 76 in grade() and watch which test turns red. Change it back.'],
      eclipse: ['Use the Maven project from the previous topic, or add JUnit 5 to the build path when Eclipse offers.', 'Right-click Grader.java › New › <b>JUnit Test Case</b> › New JUnit Jupiter test › source folder src/test/java › tick the method to test.', 'Right-click GraderTest › <b>Run As › JUnit Test</b>.'],
      output: 'JUnit view: Runs 6/6, Errors 0, Failures 0 (green bar)',
      hints: ['Group boundary checks with several assertEquals lines inside one test method.', 'assertThrows needs a lambda: <code>() -> Grader.grade(101)</code>.'],
      solution: J`// File: src/main/java/in/ljica/result/Grader.java
package in.ljica.result;

public class Grader {
    public static char grade(int marks) {
        if (marks < 0 || marks > 100) throw new IllegalArgumentException("marks must be 0-100");
        if (marks >= 75) return 'A';
        if (marks >= 60) return 'B';
        if (marks >= 40) return 'C';
        return 'F';
    }
}

// File: src/test/java/in/ljica/result/GraderTest.java
package in.ljica.result;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;

class GraderTest {
    @Test
    @DisplayName("Normal value: 82 is A")
    void normal() {
        assertEquals('A', Grader.grade(82));
    }

    @Test
    void passBoundary() {
        assertEquals('F', Grader.grade(39));
        assertEquals('C', Grader.grade(40));
    }

    @Test
    void firstClassBoundary() {
        assertEquals('C', Grader.grade(59));
        assertEquals('B', Grader.grade(60));
    }

    @Test
    void distinctionBoundary() {
        assertEquals('B', Grader.grade(74));
        assertEquals('A', Grader.grade(75));
    }

    @Test
    void ends() {
        assertEquals('F', Grader.grade(0));
        assertEquals('A', Grader.grade(100));
    }

    @Test
    void outOfRangeRejected() {
        assertThrows(IllegalArgumentException.class, () -> Grader.grade(-1));
        assertThrows(IllegalArgumentException.class, () -> Grader.grade(101));
    }
}` },
    { title: 'Test the bank account rules', level: 'Medium', lab: 'E12 · assertThrows and @BeforeEach',
      scenario: 'The bank\'s Account class from Unit II now goes to production. Auditors want proof: deposits add up, withdrawals reduce the balance, and overdrawing is refused with an exception.',
      task: ['Write <code>Account</code> with deposit and withdraw; withdraw throws <code>InsufficientBalanceException</code> (unchecked here, extend RuntimeException) and refuses non-positive amounts with IllegalArgumentException.', 'In <code>AccountTest</code>, use <code>@BeforeEach</code> to create a fresh account with ₹5,000 for every test.', 'Write tests for: deposit, exact-balance withdrawal (boundary), overdraw throws, zero amount throws, and that a failed withdrawal leaves the balance unchanged.'],
      eclipse: ['Generate test stubs: right-click Account › New › JUnit Test Case › tick deposit and withdraw.', 'Ctrl+Shift+O adds the static imports for assertions if you type <code>Assertions.</code> first.'],
      output: 'JUnit view: Runs 5/5, Errors 0, Failures 0 (green bar)',
      hints: ['assertEquals for doubles takes a third argument, the allowed difference: <code>assertEquals(5500, acc.getBalance(), 0.001)</code>.', 'For "unchanged after failure", call assertThrows first, then assertEquals on the balance.'],
      solution: J`// File: src/main/java/in/ljica/bank/Account.java
package in.ljica.bank;

public class Account {
    private double balance;

    public Account(double opening) { this.balance = opening; }

    public double getBalance() { return balance; }

    public void deposit(double amt) {
        if (amt <= 0) throw new IllegalArgumentException("amount must be positive");
        balance += amt;
    }

    public void withdraw(double amt) {
        if (amt <= 0) throw new IllegalArgumentException("amount must be positive");
        if (amt > balance) throw new InsufficientBalanceException(balance, amt);
        balance -= amt;
    }
}

// File: src/main/java/in/ljica/bank/InsufficientBalanceException.java
package in.ljica.bank;

public class InsufficientBalanceException extends RuntimeException {
    public InsufficientBalanceException(double balance, double amt) {
        super("balance " + balance + " is less than " + amt);
    }
}

// File: src/test/java/in/ljica/bank/AccountTest.java
package in.ljica.bank;

import static org.junit.jupiter.api.Assertions.*;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

class AccountTest {
    private Account acc;

    @BeforeEach
    void setUp() {
        acc = new Account(5000);
    }

    @Test
    void depositAddsToBalance() {
        acc.deposit(500);
        assertEquals(5500, acc.getBalance(), 0.001);
    }

    @Test
    void withdrawWholeBalanceAllowed() {
        acc.withdraw(5000);
        assertEquals(0, acc.getBalance(), 0.001);
    }

    @Test
    void overdrawThrows() {
        assertThrows(InsufficientBalanceException.class, () -> acc.withdraw(5000.01));
    }

    @Test
    void zeroAmountThrows() {
        assertThrows(IllegalArgumentException.class, () -> acc.withdraw(0));
    }

    @Test
    void failedWithdrawKeepsBalance() {
        assertThrows(InsufficientBalanceException.class, () -> acc.withdraw(9000));
        assertEquals(5000, acc.getBalance(), 0.001);
    }
}` },
    { title: 'Find the hidden bug with the debugger', level: 'Medium', lab: 'E12 · P-24 debugging',
      scenario: 'A class teacher says the report is wrong: one student with exactly 40 is shown as failed, and the class average looks rounded down. The code compiles and runs, so you need the debugger.',
      task: ['Paste the buggy code and run it. Compare with the expected output.', 'Put a <b>conditional breakpoint</b> on the pass-count line with condition <code>marks[i] == 40</code>; Debug and look at the Variables view.', 'Add a watch on <code>total / marks.length</code> and on <code>(double) total / marks.length</code>.', 'Fix the two bugs and run again.'],
      starter: J`public class ClassReport {
    public static void main(String[] args) {
        int[] marks = { 72, 55, 81, 40, 66, 39, 90 };
        int total = 0, pass = 0;
        for (int i = 0; i < marks.length; i++) {
            total += marks[i];
            if (marks[i] > 40) pass++;
        }
        double average = total / marks.length;
        System.out.println("Passed: " + pass + " of " + marks.length);
        System.out.printf("Average: %.2f%n", average);
    }
}`,
      eclipse: ['Double-click the margin next to <code>if (marks[i] > 40) pass++;</code>.', 'Right-click the blue dot › Breakpoint Properties › tick <b>Conditional</b> › type <code>marks[i] == 40</code>.', 'Debug As › Java Application. In the Expressions view click "Add new expression".'],
      output: 'Passed: 6 of 7\nAverage: 63.29',
      hints: ['Pass mark 40 should count as a pass: which comparison operator includes 40?', 'int divided by int drops the decimals before it is stored in the double.'],
      solution: J`public class ClassReport {
    public static void main(String[] args) {
        int[] marks = { 72, 55, 81, 40, 66, 39, 90 };
        int total = 0, pass = 0;
        for (int i = 0; i < marks.length; i++) {
            total += marks[i];
            if (marks[i] >= 40) pass++;                  // bug 1: > should be >=
        }
        double average = (double) total / marks.length;  // bug 2: integer division
        System.out.println("Passed: " + pass + " of " + marks.length);
        System.out.printf("Average: %.2f%n", average);
    }
}` }
  ],
  links: [
    { t: 'JUnit 5 user guide: Writing tests', u: 'https://docs.junit.org/5.14.0/user-guide/' },
    { t: 'Eclipse help: Debugging Java programs', u: 'https://help.eclipse.org/latest/topic/org.eclipse.jdt.doc.user/gettingStarted/qs-13.htm' }
  ]
}
];

COURSE.addUnit(3, topics);
})();
