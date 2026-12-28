/* Unit IV: Generics, Collections, Streams and Threads.
   Follows theory sessions T-25..T-32 and lab sessions P-25..P-32 (E13 to E16). All labs use Eclipse.
   Java code is written with J`...` (String.raw). In HTML text fields, write < as &lt;. */
(() => {
const { txt, box, arrow, code, svg } = window.ART;
const J = String.raw;

const topics = [

/* ───────────────────────── Topic 1 ───────────────────────── */
{
  id: 'generics', glyph: '<T>',
  title: 'Generics and the Collections Framework',
  short: 'Generic classes and methods, bounded types and the wildcard idea, and the main collections: List (ArrayList, LinkedList), Set (HashSet, LinkedHashSet, TreeSet), Queue and Deque, Map (HashMap, TreeMap).',
  sessions: 'Theory T-25, T-26 · Lab P-25, P-26 (E13)',
  analogy: 'A generic box labelled "only mangoes": the compiler stops anyone putting apples in. Collections are Java\'s ready-made cupboards, racks and queues for many objects.',
  notes: [
    { h: 'Why generics?',
      b: '<p>Arrays have a fixed size. Collections grow and shrink, but they need to know <b>what type</b> they hold. Generics put the type in angle brackets: <code>List&lt;String&gt;</code>. The compiler then refuses wrong types and you never need a cast when reading. A <b>raw</b> <code>List</code> (no type) compiles with warnings and fails later with ClassCastException.</p>',
      py: J`names = []          # can hold anything
names.append("Asha")
names.append(42)    # Python allows this`,
      java: J`List<String> names = new ArrayList<>();   // <> = diamond, type inferred
names.add("Asha");
// names.add(42);                         // compile error: not a String
String first = names.get(0);              // no cast needed` },
    { h: 'Generic classes, generic methods and bounds',
      b: '<p>You can write your own generic types with a type parameter like <code>T</code>, <code>K</code>, <code>V</code>. A <b>bounded</b> type <code>&lt;T extends Comparable&lt;T&gt;&gt;</code> accepts only types that can be compared. The <b>wildcard</b> <code>List&lt;? extends Number&gt;</code> means "a list of some kind of Number": you can read from it but not add to it.</p><p>Generics work only with objects, so use wrapper types: <code>List&lt;Integer&gt;</code>, not <code>List&lt;int&gt;</code>.</p>',
      java: J`class Pair<K, V> {
    private final K key;
    private final V value;
    Pair(K key, V value) { this.key = key; this.value = value; }
    K getKey() { return key; }
    V getValue() { return value; }
}

static <T extends Comparable<T>> T max(List<T> items) {
    T best = items.get(0);
    for (T t : items) if (t.compareTo(best) > 0) best = t;
    return best;
}

static double total(List<? extends Number> nums) {
    double s = 0;
    for (Number n : nums) s += n.doubleValue();
    return s;
}` },
    { h: 'The Collections Framework at a glance',
      b: '<div class="scroll"><table><thead><tr><th>Interface</th><th>Rule</th><th>Main classes</th><th>Real example</th></tr></thead><tbody><tr><td>List</td><td>ordered, index, duplicates allowed</td><td>ArrayList, LinkedList</td><td>items in a cart</td></tr><tr><td>Set</td><td>no duplicates</td><td>HashSet, LinkedHashSet, TreeSet</td><td>unique roll numbers</td></tr><tr><td>Queue / Deque</td><td>first in first out; Deque adds both ends</td><td>ArrayDeque, LinkedList, PriorityQueue</td><td>canteen token line</td></tr><tr><td>Map</td><td>key → value, keys unique</td><td>HashMap, LinkedHashMap, TreeMap</td><td>phone directory</td></tr></tbody></table></div><p>Declare variables by the <b>interface</b> (<code>List&lt;String&gt; l = new ArrayList&lt;&gt;()</code>), so you can switch the class later.</p>' },
    { h: 'List: ArrayList versus LinkedList',
      b: '<p><code>ArrayList</code> keeps elements in a growing array: <code>get(i)</code> is instant, but inserting or removing in the middle shifts everything after it. <code>LinkedList</code> chains nodes: adding or removing at the ends is cheap, but <code>get(i)</code> must walk the chain. In practice ArrayList is the default choice.</p><p>Never remove from a list inside a for-each loop over the same list (ConcurrentModificationException). Use <code>removeIf</code> or an Iterator.</p>',
      java: J`List<Integer> marks = new ArrayList<>(List.of(72, 35, 88, 40));
marks.add(91);              // [72, 35, 88, 40, 91]
marks.remove(1);            // removes index 1 -> [72, 88, 40, 91]
marks.remove(Integer.valueOf(40)); // removes the value 40 -> [72, 88, 91]
System.out.println(marks.get(0) + " " + marks.size()); // 72 3
marks.removeIf(m -> m < 80);        // [88, 91]` },
    { h: 'Set and Map',
      b: '<p><b>Sets</b>: <code>HashSet</code> is fastest but has no order; <code>LinkedHashSet</code> keeps insertion order; <code>TreeSet</code> keeps elements sorted. <b>Maps</b> follow the same pattern: <code>HashMap</code>, <code>LinkedHashMap</code>, <code>TreeMap</code>. <code>put</code> with an existing key <b>replaces</b> the old value and returns it; <code>get</code> of a missing key returns <code>null</code>, so use <code>getOrDefault</code>.</p>',
      java: J`Set<String> cities = new TreeSet<>(List.of("Surat", "Ahmedabad", "Rajkot", "Surat"));
System.out.println(cities);              // [Ahmedabad, Rajkot, Surat]

Map<String, Integer> count = new HashMap<>();
for (String w : "to be or not to be".split(" "))
    count.put(w, count.getOrDefault(w, 0) + 1);   // or count.merge(w, 1, Integer::sum)
System.out.println(count.get("be"));     // 2
for (Map.Entry<String, Integer> e : new TreeMap<>(count).entrySet())
    System.out.println(e.getKey() + "=" + e.getValue());` },
    { h: 'Queue and Deque',
      b: '<p>A <b>Queue</b> serves first come, first served: <code>offer</code> adds at the back, <code>poll</code> removes from the front (returns null when empty), <code>peek</code> looks without removing. A <b>Deque</b> ("deck") works at both ends, so <code>ArrayDeque</code> is also the modern <b>stack</b>: <code>push</code>, <code>pop</code>. Prefer it over the old <code>Stack</code> class.</p>',
      java: J`Queue<String> tokens = new ArrayDeque<>();
tokens.offer("T1"); tokens.offer("T2"); tokens.offer("T3");
System.out.println(tokens.poll());   // T1 served first

Deque<String> undo = new ArrayDeque<>();
undo.push("add Tea"); undo.push("add Vada Pav");
System.out.println(undo.pop());      // add Vada Pav (last in, first out)` }
  ],
  clip: { title: 'Labelled boxes and cupboards: collections', scenes: [
    { cap: 'A generic list is a box labelled only Strings. Names go in. Try to put in the number forty-two and the compiler stops you before the program even runs.',
      art: svg(box(200, 60, 240, 170, '', { r: 16 }) + txt(320, 85, 'List&lt;String&gt;', { z: 18, c: 't b' }) + ['"Asha"', '"Ravi"', '"Meera"'].map((s, i) => box(230, 110 + i * 38, 180, 32, s, { z: 14, d: .3 + i * .3 })).join('') + box(500, 110, 100, 50, '42', { z: 20, c: 'bx warnb', d: 1.4 }) + arrow(495, 135, 445, 135, { d: 1.5, c: 'acc' }) + txt(550, 190, 'compile error', { z: 14, c: 't acc', d: 1.8 })) },
    { cap: 'Four families. List keeps order and allows duplicates. Set refuses duplicates. Queue serves first come first served. Map links each key to a value.',
      art: svg([['List', '[A, B, A]'], ['Set', '{A, B}'], ['Queue', 'A ← B ← C'], ['Map', 'key → value']].map(([n, e], i) => box(30 + i * 150, 90, 130, 120, [n, e], { z: 16, d: i * .4, c: i === 3 ? 'bx acf' : 'bx', tc: i === 3 ? 't w' : 't' })).join('') + txt(320, 260, 'java.util', { z: 16, c: 't m', d: 1.8 })) },
    { cap: 'ArrayList is a row of numbered slots: jumping to slot three is instant. Inserting in the middle means every later item shifts one place to the right.',
      art: svg([72, 35, 88, 40, 91].map((v, i) => box(60 + i * 90, 90, 76, 70, String(v), { z: 20, a: i >= 2 ? 'nudge' : 'none', d: .6 })).join('') + box(240, 200, 76, 60, '50', { z: 20, c: 'bx acf', tc: 't w', d: 1.4 }) + txt(278, 285, 'add(2, 50): items shift right', { z: 15, c: 't acc', d: 1.6 })) },
    { cap: 'HashSet keeps no order, LinkedHashSet keeps the order you added, and TreeSet keeps everything sorted. All three drop the duplicate Surat.',
      art: svg(txt(320, 35, 'add: Surat, Ahmedabad, Rajkot, Surat', { z: 15, c: 't b' }) + [['HashSet', 'any order'], ['LinkedHashSet', 'Surat, Ahmedabad, Rajkot'], ['TreeSet', 'Ahmedabad, Rajkot, Surat']].map(([n, e], i) => box(40, 70 + i * 75, 160, 56, n, { z: 15, d: i * .5 }) + box(215, 70 + i * 75, 385, 56, e, { z: 15, d: .2 + i * .5, c: i === 2 ? 'bx acf' : 'bx', tc: i === 2 ? 't w' : 't' })).join('')) },
    { cap: 'A HashMap is a phone directory. Each name is a key that maps to one number. Put the same key again, and the old number is replaced.',
      art: svg([['Asha', '98250 11111'], ['Ravi', '99090 22222'], ['Imran', '97120 33333']].map(([k, v], i) => box(60, 50 + i * 70, 150, 50, k, { z: 16, d: i * .3 }) + arrow(215, 75 + i * 70, 300, 75 + i * 70, { d: .2 + i * .3 }) + box(305, 50 + i * 70, 200, 50, v, { z: 16, d: .3 + i * .3, c: i === 1 ? 'bx acf' : 'bx', tc: i === 1 ? 't w' : 't' })).join('') + txt(320, 275, 'put("Ravi", new number) replaces the old one', { z: 15, c: 't acc', d: 1.6 })) },
    { cap: 'A Queue is the canteen token line: first in, first out. A Deque can also act as a stack, like a pile of plates: the last one pushed is the first one popped.',
      art: svg(txt(170, 40, 'Queue (FIFO)', { z: 17, c: 't b' }) + ['T1', 'T2', 'T3'].map((s, i) => box(40 + i * 90, 80, 76, 56, s, { z: 18, d: i * .3, c: i === 0 ? 'bx acf' : 'bx', tc: i === 0 ? 't w' : 't' })).join('') + txt(78, 160, 'poll()', { z: 14, c: 't acc', d: 1 }) + txt(480, 40, 'Stack (LIFO)', { z: 17, c: 't b', d: 1.2 }) + ['Tea', 'Vada Pav', 'Lassi'].map((s, i) => box(400, 230 - i * 55, 160, 46, s, { z: 15, a: 'drop', d: 1.4 + i * .3, c: i === 2 ? 'bx acf' : 'bx', tc: i === 2 ? 't w' : 't' })).join('') + txt(600, 120, 'pop()', { z: 14, c: 't acc', d: 2.4 })) }
  ] },
  mcq: [
    { q: 'What does generics give you?', o: ['Faster loops', 'Type checking at compile time and no casts when reading', 'Automatic sorting', 'Thread safety'], a: 1, why: 'Wrong types are refused by the compiler.' },
    { q: 'Which list declaration is valid?', o: ['List&lt;int&gt; a = new ArrayList&lt;&gt;();', 'List&lt;Integer&gt; a = new ArrayList&lt;&gt;();', 'List a&lt;Integer&gt; = new ArrayList();', 'ArrayList&lt;&gt; a = new List&lt;Integer&gt;();'], a: 1, why: 'Generics need object types, so use the wrapper Integer.' },
    { q: 'What is printed?', code: J`List<Integer> a = new ArrayList<>(List.of(10, 20, 30, 40));
a.remove(1);
a.add(50);
System.out.println(a);`, o: ['[10, 30, 40, 50]', '[20, 30, 40, 50]', '[10, 20, 30, 40, 50]', '[10, 30, 40]'], a: 0, why: 'remove(1) removes the item at index 1 (20); add puts 50 at the end.' },
    { q: 'Which collection keeps elements sorted and refuses duplicates?', o: ['ArrayList', 'HashSet', 'TreeSet', 'LinkedList'], a: 2, why: 'TreeSet is a sorted Set.' },
    { q: 'What is printed?', code: J`Set<Integer> s = new HashSet<>(List.of(3, 1, 3, 2, 1));
System.out.println(s.size());`, o: ['5', '3', '2', '1'], a: 1, why: 'Duplicates are dropped: {1, 2, 3}.' },
    { q: 'What does <code>map.put("A", 2)</code> return if "A" was already mapped to 1?', o: ['null', '1, and A now maps to 2', '2', 'It throws an exception'], a: 1, why: 'put replaces the value and returns the old one.' },
    { q: '<code>map.get(key)</code> for a key that is not present returns…', o: ['0', 'An exception', 'null', 'An empty string'], a: 2, why: 'Use getOrDefault(key, 0) to avoid nulls.' },
    { q: 'Which is best for "first come, first served" token processing?', o: ['TreeSet', 'Queue (ArrayDeque)', 'HashMap', 'Stack'], a: 1, why: 'A queue serves in arrival order.' },
    { q: 'Removing items with <code>list.remove(x)</code> inside a for-each loop over the same list usually causes…', o: ['Nothing special', 'ConcurrentModificationException', 'A compile error', 'An infinite loop'], a: 1, why: 'Use removeIf or an Iterator\'s remove instead.' },
    { q: 'What does <code>List&lt;? extends Number&gt;</code> accept?', o: ['Only List&lt;Number&gt;', 'A list of Number or any subtype such as Integer or Double', 'Any list at all', 'Only primitives'], a: 1, why: 'The wildcard with extends accepts lists of Number or its subclasses (read-only use).' }
  ],
  practice: [
    { title: 'Phone directory with HashMap', level: 'Easy', lab: 'E13 · P-25',
      scenario: 'The college office keeps staff phone numbers in a register. Build a directory that can add, search, update and delete numbers, and print everyone in alphabetical order.',
      task: ['Use <code>Map&lt;String, String&gt;</code> (name → number) with a HashMap.', 'Add 4 contacts, search one that exists and one that does not, update one number, delete one contact.', 'Print all contacts sorted by name by copying into a <code>TreeMap</code>.'],
      eclipse: ['Type <code>Map&lt;String, String&gt; dir = new HashMap&lt;&gt;();</code> then press Ctrl+Shift+O to import java.util.Map and HashMap.', 'Put a breakpoint after the puts and expand the map in the Variables view to see its table of buckets.'],
      output: 'Ravi -> 99090 22222\nKiran -> not found\nUpdated Asha: old number 98250 11111\nDeleted Imran\nAsha    98250 99999\nMeera   94260 44444\nRavi    99090 22222',
      hints: ['<code>getOrDefault(name, "not found")</code> avoids null.', '<code>put</code> returns the old value, which is handy for the "Updated" message.', '<code>new TreeMap&lt;&gt;(dir)</code> sorts by key.'],
      solution: J`import java.util.HashMap;
import java.util.Map;
import java.util.TreeMap;

public class PhoneDirectory {
    public static void main(String[] args) {
        Map<String, String> dir = new HashMap<>();
        dir.put("Asha", "98250 11111");
        dir.put("Ravi", "99090 22222");
        dir.put("Imran", "97120 33333");
        dir.put("Meera", "94260 44444");

        System.out.println("Ravi -> " + dir.getOrDefault("Ravi", "not found"));
        System.out.println("Kiran -> " + dir.getOrDefault("Kiran", "not found"));

        String old = dir.put("Asha", "98250 99999");
        System.out.println("Updated Asha: old number " + old);

        dir.remove("Imran");
        System.out.println("Deleted Imran");

        for (Map.Entry<String, String> e : new TreeMap<>(dir).entrySet()) {
            System.out.printf("%-7s %s%n", e.getKey(), e.getValue());
        }
    }
}` },
    { title: 'Word frequency from customer reviews', level: 'Medium', lab: 'E13 · P-26',
      eclipse: ['Create class <b>ReviewWords</b> in your Unit 4 Java Project. Type <code>counts.merge(</code> and press Ctrl+Space to see the parameter hints.', 'Set a breakpoint inside the loop and use Debug As › Java Application (F11); watch <b>counts</b> grow in the Variables view.'],
      scenario: r => `A food app wants to know which words appear most in short reviews. Your review sentence is number ${r % 3 + 1} from the list below (roll no. mod 3, plus 1): 1 "Good food good service fast delivery good price", 2 "Late delivery cold food but good taste and good price", 3 "Fast fast delivery hot food great taste great price".`,
      task: ['Lower-case the sentence and split it into words.', 'Count each word with a <code>HashMap&lt;String, Integer&gt;</code> and <code>merge</code>.', 'Print the unique words in first-seen order with a <code>LinkedHashSet</code>.', 'Print the most frequent word and its count (on a tie, the word seen first).'],
      output: r => { const s = ['Good food good service fast delivery good price', 'Late delivery cold food but good taste and good price', 'Fast fast delivery hot food great taste great price'][r % 3].toLowerCase().split(' '); const c = new Map(); s.forEach(w => c.set(w, (c.get(w) || 0) + 1)); const u = [...new Set(s)]; let best = u[0]; u.forEach(w => { if (c.get(w) > c.get(best)) best = w; }); return `Unique words: [${u.join(', ')}]\nMost frequent: ${best} (${c.get(best)})`; },
      hints: ['<code>counts.merge(w, 1, Integer::sum)</code> adds 1, or starts at 1 for a new word.', 'Walk the LinkedHashSet to find the max: then ties go to the word seen first.'],
      solution: J`import java.util.HashMap;
import java.util.LinkedHashSet;
import java.util.Map;
import java.util.Set;

public class ReviewWords {
    public static void main(String[] args) {
        String[] reviews = {
            "Good food good service fast delivery good price",
            "Late delivery cold food but good taste and good price",
            "Fast fast delivery hot food great taste great price"
        };
        int roll = 12;                                   // change to your roll number
        String[] words = reviews[roll % 3].toLowerCase().split(" ");

        Map<String, Integer> counts = new HashMap<>();
        Set<String> unique = new LinkedHashSet<>();
        for (String w : words) {
            counts.merge(w, 1, Integer::sum);
            unique.add(w);
        }
        System.out.println("Unique words: " + unique);

        String best = null;
        for (String w : unique) {
            if (best == null || counts.get(w) > counts.get(best)) best = w;
        }
        System.out.println("Most frequent: " + best + " (" + counts.get(best) + ")");
    }
}` },
    { title: 'Canteen token queue with undo', level: 'Easy', lab: 'E13 · Queue and Deque',
      eclipse: ['Ctrl+Shift+O adds all the java.util imports at once.', 'Hover over <code>pop()</code> and press F2 to pin its Javadoc: it says pop is the same as removeFirst.'],
      scenario: 'At lunch the canteen counter issues tokens. Orders are served in token order, and the cashier sometimes needs to undo the last item added to the current bill.',
      task: ['Use <code>Queue&lt;String&gt;</code> (ArrayDeque) for tokens T101 to T104; serve two with <code>poll</code> and show who is next with <code>peek</code>.', 'Use <code>Deque&lt;String&gt;</code> as a stack for the bill: push three items, pop once to undo, print the bill.'],
      output: 'Serving T101\nServing T102\nNext: T103, waiting: 2\nUndo: Gulab Jamun\nBill now: [Masala Dosa, Filter Coffee]',
      hints: ['A Deque used as a stack prints top first; use <code>descendingIterator</code> or build a list in reverse to show the bill in the order added.', 'Use <code>new ArrayList&lt;&gt;(bill).reversed()</code> (Java 21) or <code>Collections.reverse</code>.'],
      solution: J`import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Deque;
import java.util.List;
import java.util.Queue;

public class CanteenCounter {
    public static void main(String[] args) {
        Queue<String> tokens = new ArrayDeque<>();
        for (int t = 101; t <= 104; t++) tokens.offer("T" + t);
        System.out.println("Serving " + tokens.poll());
        System.out.println("Serving " + tokens.poll());
        System.out.println("Next: " + tokens.peek() + ", waiting: " + tokens.size());

        Deque<String> bill = new ArrayDeque<>();
        bill.push("Masala Dosa");
        bill.push("Filter Coffee");
        bill.push("Gulab Jamun");
        System.out.println("Undo: " + bill.pop());

        List<String> inOrder = new ArrayList<>(bill);
        Collections.reverse(inOrder);
        System.out.println("Bill now: " + inOrder);
    }
}` },
    { title: 'Generic price comparison', level: 'Medium', lab: 'E13 · generic class and bounded method',
      eclipse: ['Put <b>Offer</b> and <b>PriceCompare</b> in one file, or use New › Class twice in the same package.', 'Try <code>max(List.of(new Object()))</code>: Eclipse underlines it in red because Object is not Comparable. Read the error, then delete the line.'],
      scenario: 'A price-comparison site shows the same product from several sellers. Write reusable generic code that works for any item type, not just phones.',
      task: ['Write <code>class Offer&lt;T&gt;</code> holding a seller name, an item of type T and a price, with a toString.', 'Write a generic method <code>&lt;T extends Comparable&lt;T&gt;&gt; T max(List&lt;T&gt;)</code> and use it on a list of ratings (Double).', 'Write <code>double total(List&lt;? extends Number&gt;)</code> and call it with a List&lt;Integer&gt; of delivery charges.', 'Find the cheapest Offer with a loop.'],
      output: 'Cheapest: ShopKart sells Redmi 13C at 8499.0\nBest rating: 4.6\nTotal delivery charges: 120.0',
      hints: ['Inside a generic class, T is used like any type.', 'A List&lt;Integer&gt; is not a List&lt;Number&gt;, but it is a List&lt;? extends Number&gt;.'],
      solution: J`import java.util.List;

class Offer<T> {
    private final String seller;
    private final T item;
    private final double price;

    Offer(String seller, T item, double price) {
        this.seller = seller;
        this.item = item;
        this.price = price;
    }
    double getPrice() { return price; }

    @Override
    public String toString() { return seller + " sells " + item + " at " + price; }
}

public class PriceCompare {
    static <T extends Comparable<T>> T max(List<T> items) {
        T best = items.get(0);
        for (T t : items) if (t.compareTo(best) > 0) best = t;
        return best;
    }

    static double total(List<? extends Number> nums) {
        double sum = 0;
        for (Number n : nums) sum += n.doubleValue();
        return sum;
    }

    public static void main(String[] args) {
        List<Offer<String>> offers = List.of(
            new Offer<>("MegaMart", "Redmi 13C", 8999),
            new Offer<>("ShopKart", "Redmi 13C", 8499),
            new Offer<>("CityMobiles", "Redmi 13C", 8799));

        Offer<String> cheapest = offers.get(0);
        for (Offer<String> o : offers) if (o.getPrice() < cheapest.getPrice()) cheapest = o;
        System.out.println("Cheapest: " + cheapest);

        System.out.println("Best rating: " + max(List.of(4.2, 4.6, 3.9)));
        System.out.println("Total delivery charges: " + total(List.of(40, 0, 80)));
    }
}` }
  ],
  links: [
    { t: 'dev.java: Collections and streams', u: 'https://dev.java/learn/api/collections-and-streams/' },
    { t: 'Oracle tutorial: Generics', u: 'https://docs.oracle.com/javase/tutorial/java/generics/index.html' }
  ]
},

/* ───────────────────────── Topic 2 ───────────────────────── */
{
  id: 'hashing', glyph: 'k:v',
  title: 'HashMap inside, sorting and choosing collections',
  short: 'How HashMap works (hashCode and equals contract), Comparable and Comparator, TreeSet and PriorityQueue, the Collections utility class, and choosing the right collection using time complexity.',
  sessions: 'Theory T-26, T-27 · Lab P-27, P-28 (E14)',
  analogy: 'A HashMap is a cupboard with numbered drawers: hashCode picks the drawer, equals finds the right file inside. A PriorityQueue is the emergency ward: the most serious case is seen first.',
  notes: [
    { h: 'How HashMap works',
      b: '<p>A HashMap keeps an array of <b>buckets</b>. To store a key it calls <code>key.hashCode()</code>, turns that number into a bucket index, and puts the entry there. To find a key it goes to the same bucket and checks each entry with <code>equals</code>. So lookups are usually <b>O(1)</b>, constant time, no matter how big the map is.</p><p>Two different keys can land in the same bucket (a <b>collision</b>); that is fine, equals tells them apart. Since Java 8, a very crowded bucket turns into a small tree.</p>' },
    { h: 'The equals and hashCode contract',
      b: '<ul><li>If <code>a.equals(b)</code> is true, then <code>a.hashCode() == b.hashCode()</code> <b>must</b> be true.</li><li>Equal hash codes do not mean equal objects (collisions).</li><li>Use only fields that do not change while the object is a key.</li></ul><p>Break the rule (override equals but not hashCode) and a HashMap or HashSet will store "duplicates" and fail to find keys. <b>Records</b> generate both correctly, so they make great keys.</p>',
      java: J`record SeatKey(String train, int seat) { }     // equals + hashCode generated

Map<SeatKey, String> booked = new HashMap<>();
booked.put(new SeatKey("12951", 23), "Asha");
System.out.println(booked.get(new SeatKey("12951", 23)));   // Asha` },
    { h: 'Comparable: the natural order',
      b: '<p>A class that implements <code>Comparable&lt;T&gt;</code> defines its <b>natural order</b> in <code>compareTo</code>: return a negative number if this comes first, zero if equal, positive if this comes after. <code>String</code>, <code>Integer</code> and <code>LocalDate</code> are already Comparable. <code>Collections.sort(list)</code> and <code>TreeSet</code> use it.</p>',
      java: J`class Student implements Comparable<Student> {
    String name; int marks;
    Student(String name, int marks) { this.name = name; this.marks = marks; }

    @Override
    public int compareTo(Student other) {
        return Integer.compare(this.marks, other.marks);   // never return only 1 or 0
    }
}` },
    { h: 'Comparator: any order you want',
      b: '<p>A <code>Comparator</code> is a separate sorting rule, so one class can be sorted many ways. Build them with <code>Comparator.comparing</code>, chain a tie-breaker with <code>thenComparing</code>, and flip with <code>reversed()</code>.</p>',
      java: J`List<Student> list = new ArrayList<>(students);
list.sort(Comparator.comparing((Student s) -> s.marks).reversed()
                    .thenComparing(s -> s.name));          // marks high to low, then name A-Z

Set<Student> ranked = new TreeSet<>(Comparator.comparing((Student s) -> s.name));` },
    { h: 'PriorityQueue and the Collections class',
      b: '<p><code>PriorityQueue</code> always gives you the <b>smallest</b> element first (by natural order or a Comparator). Pass <code>Comparator.reverseOrder()</code> for largest first. It is the standard tool for <b>top-K</b> problems.</p><p>The <code>Collections</code> utility class has ready helpers: <code>sort</code>, <code>reverse</code>, <code>shuffle</code>, <code>max</code>, <code>min</code>, <code>frequency</code>, <code>unmodifiableList</code>.</p>',
      java: J`PriorityQueue<Integer> ward = new PriorityQueue<>(Comparator.reverseOrder());
ward.addAll(List.of(3, 9, 5, 7));          // severity scores
System.out.println(ward.poll());           // 9: most serious first

System.out.println(Collections.max(List.of(4, 8, 2)));           // 8
System.out.println(Collections.frequency(List.of("a","b","a"), "a")); // 2` },
    { h: 'Choosing a collection by time complexity',
      b: '<div class="scroll"><table><thead><tr><th>Operation</th><th>ArrayList</th><th>LinkedList</th><th>HashSet / HashMap</th><th>TreeSet / TreeMap</th></tr></thead><tbody><tr><td>get by index</td><td>O(1)</td><td>O(n)</td><td>–</td><td>–</td></tr><tr><td>add at end</td><td>O(1)*</td><td>O(1)</td><td>O(1)</td><td>O(log n)</td></tr><tr><td>contains / get by key</td><td>O(n)</td><td>O(n)</td><td>O(1)</td><td>O(log n)</td></tr><tr><td>sorted order</td><td>sort first</td><td>sort first</td><td>no</td><td>yes</td></tr></tbody></table></div><p>* on average. Quick guide: need index → ArrayList; need fast "is it there?" → HashSet; need key lookup → HashMap; need sorted → TreeSet/TreeMap; need first-in-first-out → ArrayDeque; need "best first" → PriorityQueue.</p>' }
  ],
  clip: { title: 'Drawers and emergency wards', scenes: [
    { cap: 'A HashMap is a cupboard of numbered drawers. The key Asha goes through hashCode, which picks drawer three. The entry is stored there.',
      art: svg(box(30, 120, 120, 60, '"Asha"', { z: 18 }) + arrow(155, 150, 225, 150, { d: .3 }) + box(230, 115, 120, 70, ['hashCode', '→ 3'], { z: 16, c: 'bx acf', tc: 't w', d: .5 }) + [0, 1, 2, 3, 4, 5].map(i => box(470, 22 + i * 47, 140, 40, `drawer ${i}`, { z: 13, d: .8 + i * .1, c: i === 3 ? 'bx acf' : 'bx', tc: i === 3 ? 't w' : 't' })).join('') + arrow(355, 150, 465, 183, { d: 1.6, c: 'acc' })) },
    { cap: 'Two keys can land in the same drawer. That is a collision, and it is fine: equals checks each file in the drawer to find exactly the right one.',
      art: svg(box(230, 60, 180, 190, '', { r: 12 }) + txt(320, 85, 'drawer 3', { z: 15, c: 't b' }) + box(255, 110, 130, 50, 'Asha → 98…', { z: 14, d: .3 }) + box(255, 175, 130, 50, 'Imran → 97…', { z: 14, d: .6 }) + txt(110, 150, ['get("Imran")', 'equals?'], { z: 15, d: 1 }) + arrow(180, 165, 250, 195, { d: 1.2, c: 'acc' }) + txt(520, 150, 'found', { z: 18, c: 't acc', d: 1.6 })) },
    { cap: 'Override equals but forget hashCode, and two equal seat keys go to different drawers. The map thinks they are different, and lookups fail.',
      art: svg(box(40, 90, 170, 60, 'Seat(12951, 23)', { z: 14 }) + box(40, 180, 170, 60, 'Seat(12951, 23)', { z: 14, d: .3 }) + arrow(215, 120, 330, 80, { d: .6 }) + arrow(215, 210, 330, 230, { d: .8 }) + box(335, 50, 130, 60, 'drawer 1', { z: 14, d: .7 }) + box(335, 200, 130, 60, 'drawer 6', { z: 14, d: .9, c: 'bx warnb' }) + txt(545, 150, ['no hashCode', '→ duplicates'], { z: 15, c: 't acc', d: 1.3 })) },
    { cap: 'A Comparator is a sorting rule. Compare by marks, high to low. When two students tie, thenComparing breaks the tie by name.',
      art: svg([['Meera', 91], ['Asha', 85], ['Ravi', 85], ['Imran', 72]].map(([n, m], i) => box(160, 40 + i * 58, 320, 48, `${n}  ${m}`, { z: 17, a: 'up', d: i * .4, c: i === 1 || i === 2 ? 'bx acf' : 'bx', tc: i === 1 || i === 2 ? 't w' : 't' })).join('') + txt(570, 150, ['tie →', 'by name'], { z: 15, c: 't acc', d: 1.8 }) + txt(320, 290, 'comparing(marks).reversed().thenComparing(name)', { z: 13, c: 't b', d: 2 })) },
    { cap: 'A PriorityQueue is the emergency ward. Patients arrive in any order, but poll always hands you the most serious case first.',
      art: svg(txt(150, 40, 'arrive', { z: 15, c: 't m' }) + [3, 9, 5, 7].map((v, i) => box(40 + i * 60, 60, 50, 50, String(v), { z: 18, d: i * .2 })).join('') + arrow(290, 85, 370, 85, { d: .9 }) + box(375, 40, 230, 220, '', { r: 16 }) + txt(490, 65, 'PriorityQueue (max)', { z: 14, c: 't b' }) + [9, 7, 5, 3].map((v, i) => box(440, 85 + i * 42, 100, 36, String(v), { z: 16, d: 1.1 + i * .2, c: i === 0 ? 'bx acf' : 'bx', tc: i === 0 ? 't w' : 't' })).join('') + txt(150, 200, 'poll() → 9', { z: 20, c: 't acc', d: 2.2 })) },
    { cap: 'Choose by the question you ask most. Is it there? HashSet answers in one step. An ArrayList has to check every item, so for a hundred thousand items it is far slower.',
      art: svg(txt(320, 35, 'contains(x) on 100,000 items', { z: 16, c: 't b' }) + box(40, 70, 160, 50, 'ArrayList', { z: 15 }) + `<rect class="a grow acf" style="--d:.4s" x="215" y="80" width="400" height="30" rx="6"/>` + txt(415, 140, 'O(n): checks one by one', { z: 14, d: 1 }) + box(40, 180, 160, 50, 'HashSet', { z: 15, d: .3 }) + `<rect class="a pop acf" style="--d:.8s" x="215" y="190" width="12" height="30" rx="4"/>` + txt(330, 205, 'O(1): one drawer', { z: 14, d: 1.2, al: 'start' })) }
  ] },
  mcq: [
    { q: 'If <code>a.equals(b)</code> is true, what must be true?', o: ['a == b', 'a.hashCode() == b.hashCode()', 'a.toString().equals(b.toString())', 'Nothing else'], a: 1, why: 'Equal objects must have equal hash codes, or hash-based collections break.' },
    { q: 'Two different keys have the same hashCode. What happens in a HashMap?', o: ['The second overwrites the first', 'An exception', 'Both are stored in the same bucket and told apart with equals', 'The map resizes'], a: 2, why: 'This is a collision; equals finds the right entry.' },
    { q: 'Average time for <code>HashSet.contains</code>?', o: ['O(n)', 'O(log n)', 'O(1)', 'O(n log n)'], a: 2, why: 'hashCode jumps straight to one bucket.' },
    { q: '<code>compareTo</code> should return a negative number when…', o: ['this is greater', 'this comes before the other', 'they are equal', 'always'], a: 1, why: 'Negative = this first, 0 = equal, positive = this after.' },
    { q: 'Which sorts students by marks high to low, then by name A to Z?', o: ['comparing(marks).thenComparing(name)', 'comparing(marks).reversed().thenComparing(name)', 'comparing(name).reversed()', 'reverseOrder()'], a: 1, why: 'reversed() flips marks; thenComparing breaks ties by name.' },
    { q: 'What is printed?', code: J`PriorityQueue<Integer> pq = new PriorityQueue<>(List.of(5, 1, 8, 3));
System.out.println(pq.poll() + " " + pq.poll());`, o: ['5 1', '1 3', '8 5', '1 5'], a: 1, why: 'By default the smallest comes out first: 1, then 3.' },
    { q: 'Which collection for "no duplicates, kept sorted"?', o: ['ArrayList', 'HashSet', 'TreeSet', 'ArrayDeque'], a: 2, why: 'TreeSet is a sorted set.' },
    { q: 'What does <code>Collections.frequency(List.of("a","b","a"), "a")</code> return?', o: ['1', '2', '3', '0'], a: 1, why: 'It counts how many elements equal "a".' },
    { q: 'Why are records good HashMap keys?', o: ['They are faster', 'They generate correct equals and hashCode and are immutable', 'They cannot be null', 'They are sorted'], a: 1, why: 'Immutable keys with correct equals/hashCode never get lost in the map.' },
    { q: 'Getting the element at index 50,000 is fastest in…', o: ['LinkedList', 'ArrayList', 'HashSet', 'PriorityQueue'], a: 1, why: 'ArrayList get(i) is O(1); LinkedList must walk the chain.' }
  ],
  practice: [
    { title: 'Merit list with Comparator and TreeSet', level: 'Easy', lab: 'E14 · P-27',
      eclipse: ['Eclipse 2023-09 or later understands records: New › Record creates one for you.', 'Use Ctrl+1 on a lambda such as <code>s -> s.marks()</code> and choose "Convert to method reference".'],
      scenario: 'The exam cell prints a merit list: highest marks first; when marks are equal, names in alphabetical order. The scholarship desk also wants the same students as an alphabetical register.',
      task: ['Create <code>record Student(String name, int marks)</code> and a list of 6 students.', 'Sort a copy with <code>Comparator.comparing(Student::marks).reversed().thenComparing(Student::name)</code> and print with ranks.', 'Put the students into a <code>TreeSet</code> ordered by name and print the names.'],
      output: '1. Meera 91\n2. Asha 85\n3. Ravi 85\n4. Kiran 78\n5. Imran 72\n6. Neha 64\nRegister: Asha, Imran, Kiran, Meera, Neha, Ravi',
      hints: ['Records give you accessor methods such as Student::marks for method references.', 'A TreeSet with a name comparator would treat two students with the same name as duplicates; fine here, but remember it.'],
      solution: J`import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Set;
import java.util.TreeSet;

record Student(String name, int marks) { }

public class MeritList {
    public static void main(String[] args) {
        List<Student> students = List.of(
            new Student("Ravi", 85), new Student("Neha", 64), new Student("Meera", 91),
            new Student("Imran", 72), new Student("Asha", 85), new Student("Kiran", 78));

        List<Student> merit = new ArrayList<>(students);
        merit.sort(Comparator.comparing(Student::marks).reversed().thenComparing(Student::name));
        for (int i = 0; i < merit.size(); i++) {
            System.out.println((i + 1) + ". " + merit.get(i).name() + " " + merit.get(i).marks());
        }

        Set<Student> register = new TreeSet<>(Comparator.comparing(Student::name));
        register.addAll(students);
        List<String> names = new ArrayList<>();
        for (Student s : register) names.add(s.name());
        System.out.println("Register: " + String.join(", ", names));
    }
}` },
    { title: 'Top-K scores and the speed test', level: 'Medium', lab: 'E14 · P-28',
      eclipse: ['Run it 3 times (Ctrl+F11) and copy the timings into a comment; the first run is often slower because the JVM is warming up.', 'Underscores in <code>100_000</code> are allowed in Java number literals; they just make it easier to read.'],
      scenario: r => `A coding contest has 1,00,000 participants. The organisers need the top ${3 + r % 3} scores fast, and want proof that HashSet lookups beat ArrayList lookups. Scores are generated with a fixed seed so everyone gets the same data.`,
      task: ['Generate 100,000 scores with <code>new Random(42).nextInt(1000)</code>.', r => `Keep a <b>min-heap</b> PriorityQueue of size K = ${3 + r % 3}: add each score and poll when the size goes above K. Print the top K, highest first.`, 'Put the numbers 0 to 99,999 in an ArrayList and a HashSet; time 1,000 <code>contains</code> calls on each with <code>System.nanoTime()</code>.', 'Write a 3-line conclusion in comments.'],
      output: r => `Top ${3 + r % 3}: ${[999, 999, 999, 999, 999].slice(0, 3 + r % 3).join(', ')}\nArrayList contains: (varies) ms\nHashSet contains:   (varies) ms`,
      hints: ['A min-heap of size K keeps the K largest seen so far: the smallest of them sits on top, ready to be thrown out.', 'Timings change on every machine; the point is the size of the gap (often 1000× or more).'],
      solution: J`import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.PriorityQueue;
import java.util.Random;
import java.util.Set;

public class TopKContest {
    public static void main(String[] args) {
        int roll = 12;                               // change to your roll number
        int k = 3 + roll % 3;
        Random rnd = new Random(42);

        PriorityQueue<Integer> top = new PriorityQueue<>();   // min-heap
        for (int i = 0; i < 100_000; i++) {
            top.offer(rnd.nextInt(1000));
            if (top.size() > k) top.poll();                   // drop the smallest
        }
        List<Integer> best = new ArrayList<>(top);
        best.sort((a, b) -> b - a);
        System.out.println("Top " + k + ": " + best.toString().replace("[", "").replace("]", ""));

        List<Integer> list = new ArrayList<>();
        Set<Integer> set = new HashSet<>();
        for (int i = 0; i < 100_000; i++) { list.add(i); set.add(i); }

        long t0 = System.nanoTime();
        for (int i = 0; i < 1000; i++) list.contains(99_000 + i % 1000);
        long t1 = System.nanoTime();
        for (int i = 0; i < 1000; i++) set.contains(99_000 + i % 1000);
        long t2 = System.nanoTime();
        System.out.printf("ArrayList contains: %.3f ms%n", (t1 - t0) / 1e6);
        System.out.printf("HashSet contains:   %.3f ms%n", (t2 - t1) / 1e6);
        // Conclusion: ArrayList checks items one by one (O(n)).
        // HashSet jumps to one bucket (O(1)), so it stays fast as data grows.
        // Use a HashSet when the main question is "is it there?".
    }
}` },
    { title: 'Recently viewed products (LRU cache)', level: 'Medium', lab: 'E14 · placement problem',
      eclipse: ['After typing <code>extends LinkedHashMap&lt;String, String&gt;</code>, use Source › Override/Implement Methods… and tick <b>removeEldestEntry</b>.', 'Eclipse warns that the class has no serialVersionUID; Ctrl+1 › Add default serial version ID removes the warning.'],
      scenario: 'A shopping app shows the last 3 products a user viewed. Viewing a product again moves it to the front, and the oldest one drops off. This is the classic LRU (least recently used) cache asked in interviews.',
      task: ['Extend <code>LinkedHashMap&lt;String, String&gt;</code> with access order (<code>super(16, 0.75f, true)</code>).', 'Override <code>removeEldestEntry</code> to return true when size() &gt; 3.', 'View: Shoes, Watch, Phone, Shoes, Bag. Print the cache after each view, most recent last.'],
      output: 'View Shoes -> [Shoes]\nView Watch -> [Shoes, Watch]\nView Phone -> [Shoes, Watch, Phone]\nView Shoes -> [Watch, Phone, Shoes]\nView Bag -> [Phone, Shoes, Bag]',
      hints: ['With access order true, a <code>get</code> or <code>put</code> moves the entry to the end.', 'removeEldestEntry is called by put after every insert.'],
      solution: J`import java.util.LinkedHashMap;
import java.util.Map;

class RecentlyViewed extends LinkedHashMap<String, String> {
    private final int capacity;

    RecentlyViewed(int capacity) {
        super(16, 0.75f, true);          // true = access order
        this.capacity = capacity;
    }

    @Override
    protected boolean removeEldestEntry(Map.Entry<String, String> eldest) {
        return size() > capacity;
    }
}

public class LruDemo {
    public static void main(String[] args) {
        RecentlyViewed cache = new RecentlyViewed(3);
        for (String product : new String[] { "Shoes", "Watch", "Phone", "Shoes", "Bag" }) {
            cache.put(product, "details of " + product);
            System.out.println("View " + product + " -> " + cache.keySet());
        }
    }
}` }
  ],
  links: [
    { t: 'Oracle tutorial: Collections (Set and Map interfaces)', u: 'https://docs.oracle.com/javase/tutorial/collections/index.html' },
    { t: 'dev.java: Collections and streams', u: 'https://dev.java/learn/api/collections-and-streams/' }
  ]
},

/* ───────────────────────── Topic 3 ───────────────────────── */
{
  id: 'lambdas', glyph: '->',
  title: 'Lambdas and functional interfaces',
  short: 'Lambda expressions, functional interfaces (Predicate, Function, Consumer, Supplier), method references and Optional.',
  sessions: 'Theory T-28 · Lab P-29 (E15)',
  analogy: 'A lambda is a sticky note with a small instruction, handed to a method: "keep the orders above ₹1,000", "print each name".',
  notes: [
    { h: 'From anonymous class to lambda',
      b: '<p>A <b>lambda</b> is a short way to write a one-method object. <code>(parameters) -> expression</code>, or <code>-> { statements; }</code> for several lines. Types of the parameters are usually inferred.</p>',
      py: J`is_big = lambda amt: amt > 1000
print(is_big(1500))   # True`,
      java: J`// Before: anonymous class
Comparator<String> byLength = new Comparator<String>() {
    public int compare(String a, String b) { return a.length() - b.length(); }
};

// After: lambda
Comparator<String> byLen = (a, b) -> a.length() - b.length();

Predicate<Double> isBig = amt -> amt > 1000;
System.out.println(isBig.test(1500.0));   // true` },
    { h: 'Functional interfaces',
      b: '<p>A lambda can be used wherever the target type is a <b>functional interface</b>: an interface with exactly <b>one abstract method</b> (mark it <code>@FunctionalInterface</code>). The four you will use most, from <code>java.util.function</code>:</p><div class="scroll"><table><thead><tr><th>Interface</th><th>Method</th><th>Takes → gives</th><th>Example</th></tr></thead><tbody><tr><td>Predicate&lt;T&gt;</td><td>test</td><td>T → boolean</td><td>is the order above ₹1,000?</td></tr><tr><td>Function&lt;T,R&gt;</td><td>apply</td><td>T → R</td><td>price → price with GST</td></tr><tr><td>Consumer&lt;T&gt;</td><td>accept</td><td>T → nothing</td><td>print a receipt line</td></tr><tr><td>Supplier&lt;T&gt;</td><td>get</td><td>nothing → T</td><td>next invoice number</td></tr></tbody></table></div><p>Also: <code>BiFunction</code>, <code>UnaryOperator</code>, <code>BinaryOperator</code>, and primitive versions like <code>IntPredicate</code>.</p>' },
    { h: 'Combining lambdas',
      b: '<p>Predicates combine with <code>and</code>, <code>or</code>, <code>negate</code>. Functions chain with <code>andThen</code> (this first, then that) and <code>compose</code>.</p>',
      java: J`Predicate<Order> big = o -> o.amount() > 1000;
Predicate<Order> local = o -> o.city().equals("Ahmedabad");
Predicate<Order> bigLocal = big.and(local);

Function<Double, Double> discount = p -> p * 0.9;
Function<Double, Double> addGst = p -> p * 1.18;
System.out.println(discount.andThen(addGst).apply(1000.0));   // 1062.0` },
    { h: 'Lambdas with collections',
      b: '<p>Collections accept lambdas directly: <code>forEach</code>, <code>removeIf</code>, <code>replaceAll</code>, <code>sort</code>, and <code>Map.forEach</code>, <code>computeIfAbsent</code>, <code>merge</code>.</p><p>A lambda may use a local variable from outside only if it is <b>effectively final</b> (never changed after being set).</p>',
      java: J`List<String> names = new ArrayList<>(List.of("asha", "ravi", "meera"));
names.replaceAll(n -> n.substring(0, 1).toUpperCase() + n.substring(1));
names.removeIf(n -> n.startsWith("R"));
names.forEach(n -> System.out.println("Hi " + n));   // Hi Asha, Hi Meera

int limit = 1000;
// limit = 2000;            // would make the lambda below a compile error
Predicate<Integer> over = a -> a > limit;` },
    { h: 'Method references',
      b: '<p>When a lambda only calls one existing method, write a <b>method reference</b> with <code>::</code>.</p><div class="scroll"><table><thead><tr><th>Kind</th><th>Lambda</th><th>Method reference</th></tr></thead><tbody><tr><td>static method</td><td>s -> Integer.parseInt(s)</td><td>Integer::parseInt</td></tr><tr><td>instance method of the argument</td><td>s -> s.toUpperCase()</td><td>String::toUpperCase</td></tr><tr><td>method of a particular object</td><td>x -> System.out.println(x)</td><td>System.out::println</td></tr><tr><td>constructor</td><td>() -> new ArrayList&lt;&gt;()</td><td>ArrayList::new</td></tr></tbody></table></div>' },
    { h: 'Optional: no more null surprises',
      b: '<p><code>Optional&lt;T&gt;</code> is a box that either holds a value or is empty. Return it from a search method instead of returning <code>null</code>, so the caller must decide what to do when nothing is found. Use <code>orElse</code>, <code>orElseThrow</code>, <code>ifPresent</code>, <code>map</code>. Do not call <code>get()</code> without checking.</p>',
      java: J`static Optional<String> findName(Map<String, String> byPhone, String phone) {
    return Optional.ofNullable(byPhone.get(phone));
}

String n = findName(customers, "9876543210")
              .map(String::toUpperCase)
              .orElse("Guest");` }
  ],
  clip: { title: 'Sticky notes: lambdas', scenes: [
    { cap: 'Eight lines of anonymous class shrink to one lambda. Same meaning: take two names, compare their lengths.',
      art: svg(code(30, 40, ['new Comparator&lt;String&gt;() {', '  public int compare(String a, String b) {', '    return a.length() - b.length();', '  }', '}'], { w: 400, a: 'fade', d: 1 }) + code(160, 220, ['(a, b) -&gt; a.length() - b.length()'], { w: 380, d: 1.3 }) + arrow(320, 180, 320, 215, { d: 1.2, c: 'acc' })) },
    { cap: 'A lambda is a sticky note handed to a method. removeIf gets the note "amount less than one thousand" and applies it to every order.',
      art: svg([1500, 450, 2300, 800].map((v, i) => box(40 + i * 120, 60, 100, 60, '₹' + v, { z: 16, a: v < 1000 ? 'fade' : 'none', d: 1.2 })).join('') + box(150, 190, 260, 70, 'o -&gt; o &lt; 1000', { z: 20, c: 'bx acf', tc: 't w', r: 4 }) + txt(560, 225, 'removeIf', { z: 18, c: 't b', d: .5 }) + arrow(280, 185, 280, 125, { d: .6, c: 'acc' })) },
    { cap: 'Four everyday shapes. Predicate answers yes or no. Function turns one value into another. Consumer uses a value. Supplier produces one from nothing.',
      art: svg([['Predicate', 'T → boolean'], ['Function', 'T → R'], ['Consumer', 'T → (nothing)'], ['Supplier', '() → T']].map(([n, s], i) => box(30 + i * 152, 100, 140, 100, [n, s], { z: 15, d: i * .4, c: i === 0 ? 'bx acf' : 'bx', tc: i === 0 ? 't w' : 't' })).join('') + txt(320, 250, 'java.util.function', { z: 16, c: 't m', d: 1.8 })) },
    { cap: 'Functions chain like a production line. A thousand rupees, minus ten percent discount, then plus eighteen percent GST, gives one thousand and sixty-two.',
      art: svg(box(30, 120, 110, 60, '1000', { z: 20 }) + arrow(145, 150, 190, 150, { d: .3 }) + box(195, 110, 140, 80, ['discount', '× 0.9'], { z: 15, d: .5 }) + arrow(340, 150, 385, 150, { d: .8 }) + box(390, 110, 120, 80, ['addGst', '× 1.18'], { z: 15, d: 1 }) + arrow(515, 150, 545, 150, { d: 1.3 }) + box(550, 120, 70, 60, '1062', { z: 16, c: 'bx acf', tc: 't w', d: 1.5 }) + txt(320, 250, 'discount.andThen(addGst)', { z: 16, c: 't b', d: 1.8 })) },
    { cap: 'Method references are lambdas with nothing extra. s arrow s dot toUpperCase becomes String colon colon toUpperCase.',
      art: svg([['s -&gt; s.toUpperCase()', 'String::toUpperCase'], ['x -&gt; System.out.println(x)', 'System.out::println'], ['s -&gt; Integer.parseInt(s)', 'Integer::parseInt']].map(([a, b], i) => code(20, 40 + i * 80, [a], { w: 300, d: i * .5 }) + arrow(330, 60 + i * 80, 370, 60 + i * 80, { d: .3 + i * .5 }) + box(375, 40 + i * 80, 245, 42, b, { z: 15, c: 'bx acf', tc: 't w', d: .4 + i * .5 })).join('')) },
    { cap: 'Optional is a box that may be empty. Search for a phone number: if found, you get the name; if not, orElse hands back Guest instead of a crash.',
      art: svg(box(60, 60, 200, 100, ['Optional', '"Asha"'], { z: 18, c: 'bx acf', tc: 't w' }) + box(380, 60, 200, 100, ['Optional', 'empty'], { z: 18, d: .5 }) + txt(160, 200, '→ Asha', { z: 18, c: 't b', d: 1 }) + txt(480, 200, '.orElse("Guest") → Guest', { z: 16, c: 't acc', d: 1.4 }) + txt(320, 270, 'no NullPointerException', { z: 16, c: 't b', d: 1.8 })) }
  ] },
  mcq: [
    { q: 'What is a functional interface?', o: ['An interface with only default methods', 'An interface with exactly one abstract method', 'Any interface in java.util.function', 'A class with one method'], a: 1, why: 'Lambdas can implement interfaces with a single abstract method.' },
    { q: 'Which interface fits "is the marks above 60?"', o: ['Function&lt;Integer, Integer&gt;', 'Predicate&lt;Integer&gt;', 'Supplier&lt;Integer&gt;', 'Consumer&lt;Integer&gt;'], a: 1, why: 'A Predicate takes a value and returns boolean.' },
    { q: 'Which interface takes nothing and returns a value?', o: ['Consumer', 'Supplier', 'Predicate', 'Runnable'], a: 1, why: 'Supplier&lt;T&gt;.get() produces a T.' },
    { q: 'What is printed?', code: J`Function<Integer, Integer> twice = x -> x * 2;
Function<Integer, Integer> plus3 = x -> x + 3;
System.out.println(twice.andThen(plus3).apply(5));`, o: ['16', '13', '10', '8'], a: 1, why: 'andThen: first twice (10), then plus3 (13).' },
    { q: 'What is printed?', code: J`List<Integer> a = new ArrayList<>(List.of(5, 12, 7, 20));
a.removeIf(n -> n < 10);
System.out.println(a);`, o: ['[5, 7]', '[12, 20]', '[5, 12, 7, 20]', '[]'], a: 1, why: 'Items for which the predicate is true are removed.' },
    { q: 'Which is the method reference for <code>s -> s.length()</code>?', o: ['String::length', 's::length', 'String.length()', 'length::String'], a: 0, why: 'ClassName::instanceMethod, where the argument is the object.' },
    { q: 'Why does this not compile?', code: J`int count = 0;
list.forEach(x -> count++);`, o: ['forEach needs a Predicate', 'count is not effectively final', 'x has no type', 'Lambdas cannot use ++'], a: 1, why: 'Lambdas can only use local variables that never change.' },
    { q: 'What does <code>Optional.empty().orElse("Guest")</code> return?', o: ['null', 'An exception', '"Guest"', 'Optional[Guest]'], a: 2, why: 'orElse supplies a default when the Optional is empty.' },
    { q: 'What is printed?', code: J`Predicate<Integer> even = n -> n % 2 == 0;
System.out.println(even.negate().test(4));`, o: ['true', 'false', '4', 'Compile error'], a: 1, why: '4 is even, so the negated predicate gives false.' },
    { q: 'Which correctly writes a two-line lambda?', o: ['x -> int y = x * 2; return y;', 'x -> { int y = x * 2; return y; }', '(x) => { x * 2 }', 'lambda x: x * 2'], a: 1, why: 'Several statements need braces and an explicit return.' }
  ],
  practice: [
    { title: 'Order cleanup with lambdas', level: 'Easy', lab: 'E15 · P-29',
      eclipse: ['Write the loop version first, then select the anonymous class or loop and press Ctrl+1: Eclipse offers "Convert to lambda expression".', 'If you get UnsupportedOperationException, you called removeIf on a List.of list. Wrap it in new ArrayList&lt;&gt;(...).'],
      scenario: r => `A cloud kitchen exports today's orders. The manager wants cancelled orders removed, names in capitals, and a list of orders above ₹${500 + (r % 5) * 100} (your roll-based limit). Write it first with loops, then with lambdas.`,
      task: ['Create <code>record Order(String id, String customer, double amount, boolean cancelled)</code> and 6 orders.', 'Use <code>removeIf</code> to drop cancelled ones (copy the list first).', 'Use a <code>Function&lt;Order, String&gt;</code> to build a label, and <code>forEach</code> to print.', r => `Use a <code>Predicate&lt;Order&gt;</code> for "amount above ${500 + (r % 5) * 100}" and print those ids.`],
      output: r => { const lim = 500 + (r % 5) * 100; const os = [['O1', 'asha', 650], ['O2', 'ravi', 320], ['O4', 'imran', 1200], ['O5', 'neha', 540], ['O6', 'kiran', 890]]; return os.map(o => `${o[0]} ${o[1].toUpperCase()} Rs ${o[2].toFixed(1)}`).join('\n') + `\nAbove ${lim}: ` + os.filter(o => o[2] > lim).map(o => o[0]).join(' '); },
      hints: ['<code>List.of</code> is unmodifiable: copy it into an ArrayList before removeIf.', 'A lambda can read <code>limit</code> only if you never change it after setting it.'],
      solution: J`import java.util.ArrayList;
import java.util.List;
import java.util.function.Function;
import java.util.function.Predicate;

record Order(String id, String customer, double amount, boolean cancelled) { }

public class OrderCleanup {
    public static void main(String[] args) {
        int roll = 12;                                     // change to your roll number
        double limit = 500 + (roll % 5) * 100;

        List<Order> orders = new ArrayList<>(List.of(
            new Order("O1", "asha", 650, false),
            new Order("O2", "ravi", 320, false),
            new Order("O3", "meera", 980, true),
            new Order("O4", "imran", 1200, false),
            new Order("O5", "neha", 540, false),
            new Order("O6", "kiran", 890, false)));

        orders.removeIf(Order::cancelled);

        Function<Order, String> label = o -> o.id() + " " + o.customer().toUpperCase() + " Rs " + o.amount();
        orders.forEach(o -> System.out.println(label.apply(o)));

        Predicate<Order> big = o -> o.amount() > limit;
        StringBuilder sb = new StringBuilder("Above " + (int) limit + ":");
        orders.forEach(o -> { if (big.test(o)) sb.append(" ").append(o.id()); });
        System.out.println(sb);
    }
}` },
    { title: 'Festive sale discount rules', level: 'Medium', lab: 'E15 · Predicate and Function chaining',
      eclipse: ['Ctrl+Shift+O imports java.util.function.Function, Predicate and Supplier.', 'Hover over <code>andThen</code> to see that it returns a new Function: the original rules are unchanged.'],
      scenario: 'During a festive sale, an electronics store applies rules in a fixed order: 10% off for prime members, then ₹200 off on carts above ₹5,000, then 18% GST. Marketing changes rules often, so each rule must be a separate, swappable lambda.',
      task: ['Write each rule as a <code>Function&lt;Double, Double&gt;</code>, and the conditions as <code>Predicate&lt;Double&gt;</code>.', 'Build the pipeline with <code>andThen</code>.', 'Use <code>Supplier&lt;String&gt;</code> to produce invoice numbers INV-1001, INV-1002, …', 'Print the final amount for carts of ₹4,000 and ₹8,000 for a prime member.'],
      output: 'INV-1001 cart 4000.0 -> 4248.00\nINV-1002 cart 8000.0 -> 8260.00',
      hints: ['A rule with a condition: <code>p -> bigCart.test(p) ? p - 200 : p</code>.', 'For the Supplier, keep the counter in an <code>int[]</code> or AtomicInteger, because lambdas cannot change local ints.'],
      solution: J`import java.util.concurrent.atomic.AtomicInteger;
import java.util.function.Function;
import java.util.function.Predicate;
import java.util.function.Supplier;

public class FestiveSale {
    public static void main(String[] args) {
        Predicate<Double> bigCart = p -> p > 5000;

        Function<Double, Double> primeOff = p -> p * 0.90;
        Function<Double, Double> flat200 = p -> bigCart.test(p) ? p - 200 : p;
        Function<Double, Double> gst = p -> p * 1.18;
        Function<Double, Double> pipeline = primeOff.andThen(flat200).andThen(gst);

        AtomicInteger next = new AtomicInteger(1001);
        Supplier<String> invoiceNo = () -> "INV-" + next.getAndIncrement();

        for (double cart : new double[] { 4000, 8000 }) {
            System.out.printf("%s cart %.1f -> %.2f%n", invoiceNo.get(), cart, pipeline.apply(cart));
        }
    }
}` },
    { title: 'Customer lookup with Optional and method references', level: 'Easy', lab: 'E15 · Optional',
      eclipse: ['Type <code>findCustomer(phone).</code> and wait: content assist lists every Optional method (map, orElse, ifPresent…).', 'Ctrl+1 on <code>n -> System.out.println(n)</code> converts it to <code>System.out::println</code>.'],
      scenario: 'A UPI merchant app looks up a customer by phone number before showing a "Welcome back" message. Unknown numbers must not crash the app.',
      task: ['Store phone → name in a <code>Map</code>.', 'Write <code>Optional&lt;String&gt; findCustomer(String phone)</code> using <code>Optional.ofNullable</code>.', 'For two numbers, print "Welcome back, NAME" (upper case via <code>map(String::toUpperCase)</code>) or "Welcome, Guest".', 'Print every customer with <code>forEach(System.out::println)</code> on the sorted names.'],
      output: 'Welcome back, ASHA\nWelcome, Guest\nAsha\nMeera\nRavi',
      hints: ['<code>.map(n -> "Welcome back, " + n).orElse("Welcome, Guest")</code>', 'Sorted names: <code>new TreeSet&lt;&gt;(map.values())</code>.'],
      solution: J`import java.util.Map;
import java.util.Optional;
import java.util.TreeSet;

public class CustomerLookup {
    static final Map<String, String> CUSTOMERS = Map.of(
        "9876543210", "Asha",
        "9123456780", "Ravi",
        "9988776655", "Meera");

    static Optional<String> findCustomer(String phone) {
        return Optional.ofNullable(CUSTOMERS.get(phone));
    }

    public static void main(String[] args) {
        for (String phone : new String[] { "9876543210", "9000000000" }) {
            String msg = findCustomer(phone)
                .map(String::toUpperCase)
                .map(n -> "Welcome back, " + n)
                .orElse("Welcome, Guest");
            System.out.println(msg);
        }
        new TreeSet<>(CUSTOMERS.values()).forEach(System.out::println);
    }
}` }
  ],
  links: [
    { t: 'dev.java: Lambda expressions', u: 'https://dev.java/learn/language/fp/lambdas/' },
    { t: 'dev.java: Collections and streams', u: 'https://dev.java/learn/api/collections-and-streams/' }
  ]
},

/* ───────────────────────── Topic 4 ───────────────────────── */
{
  id: 'streams', glyph: '>>',
  title: 'Streams API',
  short: 'filter, map, sorted, collect, groupingBy and reduce; when a stream is clearer than a loop and when it is not.',
  sessions: 'Theory T-29, T-32 · Lab P-30 (E15)',
  analogy: 'A stream is a factory conveyor belt: each station (filter, map, sorted) does one job, and nothing moves until someone is waiting at the end to collect.',
  notes: [
    { h: 'What a stream is',
      b: '<p>A <b>stream</b> is a pipeline over data from a collection, an array or a range. It has three parts: a <b>source</b>, zero or more <b>intermediate</b> operations (filter, map, sorted, distinct, limit) and one <b>terminal</b> operation (collect, count, sum, forEach, reduce). Streams are <b>lazy</b>: nothing runs until the terminal operation. A stream can be used only <b>once</b>; it never changes the source list.</p>',
      py: J`big = [o.amount for o in orders if o.city == "Surat"]
total = sum(big)`,
      java: J`double total = orders.stream()
        .filter(o -> o.city().equals("Surat"))
        .mapToDouble(Order::amount)
        .sum();` },
    { h: 'Intermediate operations',
      b: '<ul><li><code>filter(predicate)</code>: keep only matching items.</li><li><code>map(function)</code>: turn each item into something else; <code>mapToInt</code>/<code>mapToDouble</code> give number streams with <code>sum</code>, <code>average</code>, <code>max</code>.</li><li><code>sorted()</code> or <code>sorted(comparator)</code>.</li><li><code>distinct()</code>, <code>limit(n)</code>, <code>skip(n)</code>.</li></ul>',
      java: J`List<String> top3 = students.stream()
        .filter(s -> s.marks() >= 40)
        .sorted(Comparator.comparing(Student::marks).reversed())
        .limit(3)
        .map(Student::name)
        .toList();                 // Java 16+, unmodifiable list` },
    { h: 'Collecting results and groupingBy',
      b: '<p><code>collect(Collectors…)</code> builds a result: <code>toList()</code>, <code>toSet()</code>, <code>joining(", ")</code>, <code>toMap(k, v)</code>. <code>groupingBy</code> is like SQL GROUP BY: it builds a Map from a key to a list, a count, or a sum.</p>',
      java: J`Map<String, Double> salesByCity = orders.stream()
        .collect(Collectors.groupingBy(Order::city, TreeMap::new,
                 Collectors.summingDouble(Order::amount)));

Map<String, Long> countByCity = orders.stream()
        .collect(Collectors.groupingBy(Order::city, Collectors.counting()));

String names = students.stream().map(Student::name).collect(Collectors.joining(", "));` },
    { h: 'reduce, count, anyMatch, findFirst',
      b: '<p><code>reduce(start, (a, b) -> …)</code> folds all items into one value. <code>count()</code> counts. <code>anyMatch</code>, <code>allMatch</code>, <code>noneMatch</code> answer yes/no questions and stop early. <code>findFirst()</code> and <code>max(comparator)</code> return an <code>Optional</code>.</p>',
      java: J`int product = IntStream.rangeClosed(1, 5).reduce(1, (a, b) -> a * b);   // 120
boolean anyFail = students.stream().anyMatch(s -> s.marks() < 40);
Optional<Student> topper = students.stream().max(Comparator.comparing(Student::marks));` },
    { h: 'Stream or loop?',
      b: '<p>Use a stream when the job reads like a pipeline: "filter these, transform them, group or total them". It is shorter and says <i>what</i> you want. Prefer a plain loop when you need to <b>break</b> early with complex logic, change several variables, handle checked exceptions, or when the stream would need many nested lambdas. Never change outside variables or the source list from inside a stream (side effects). Readability wins.</p>' }
  ],
  clip: { title: 'The conveyor belt: streams', scenes: [
    { cap: 'A stream is a conveyor belt. Orders enter from the list. filter keeps Surat orders, map takes their amount, and sum at the end adds them up.',
      art: svg(`<rect class="a draw" style="--d:0s" x="20" y="200" width="600" height="8" rx="4" fill="var(--ink)" opacity=".4"/>` + [['source', 'orders'], ['filter', 'city = Surat'], ['map', 'amount'], ['sum', 'terminal']].map(([a, b], i) => box(30 + i * 152, 90, 135, 90, [a, b], { z: 15, d: .3 + i * .4, c: i === 3 ? 'bx acf' : 'bx', tc: i === 3 ? 't w' : 't' }) + (i < 3 ? arrow(168 + i * 152, 135, 180 + i * 152, 135, { d: .5 + i * .4 }) : '')).join('') + txt(320, 260, 'nothing moves until the terminal operation runs', { z: 15, c: 't acc', d: 2 })) },
    { cap: 'filter is a gate. Six numbers go in; only the even ones pass through: two, four and six.',
      art: svg([1, 2, 3, 4, 5, 6].map((v, i) => box(30 + i * 60, 60, 50, 50, String(v), { z: 18, a: v % 2 ? 'fade' : 'none', d: 1 })).join('') + box(420, 50, 190, 70, 'filter(n -&gt; n % 2 == 0)', { z: 13, c: 'bx acf', tc: 't w' }) + [2, 4, 6].map((v, i) => box(180 + i * 70, 200, 56, 56, String(v), { z: 20, a: 'drop', d: 1.4 + i * .3 })).join('')) },
    { cap: 'map transforms each item. Two, four and six become four, sixteen and thirty-six when the station squares them.',
      art: svg([2, 4, 6].map((v, i) => box(60 + i * 90, 60, 70, 60, String(v), { z: 20 }) + arrow(95 + i * 90, 125, 95 + i * 90 + 200, 195, { d: .4 + i * .3 }) + box(260 + i * 90, 200, 70, 60, String(v * v), { z: 20, d: .7 + i * .3, c: 'bx acf', tc: 't w' })).join('') + txt(520, 90, 'map(n -&gt; n * n)', { z: 16, c: 't b' })) },
    { cap: 'groupingBy sorts items into bins, like a post office. Each order drops into its city bin, and summing gives the sales total for each city.',
      art: svg([['Surat', '₹2,450'], ['Rajkot', '₹1,180'], ['Ahmedabad', '₹3,900']].map(([c, s], i) => box(40 + i * 200, 150, 170, 110, [c, s], { z: 17, d: 1 + i * .3, c: i === 2 ? 'bx acf' : 'bx', tc: i === 2 ? 't w' : 't' })).join('') + ['S', 'A', 'R', 'A', 'S', 'A'].map((c, i) => box(60 + i * 90, 40, 60, 44, c, { z: 16, a: 'drop', d: i * .15 })).join('') + txt(320, 120, 'groupingBy(city, summingDouble(amount))', { z: 14, c: 't acc', d: .9 })) },
    { cap: 'reduce folds everything into one value. Start with one, multiply by one, two, three, four, five, and you get one hundred and twenty.',
      art: svg([1, 2, 3, 4, 5].map((v, i) => box(40 + i * 80, 70, 64, 60, String(v), { z: 20, d: i * .2 })).join('') + [1, 2, 6, 24, 120].map((v, i) => txt(72 + i * 80, 175, '→ ' + v, { z: 17, c: i === 4 ? 't acc' : 't', d: .8 + i * .35 })).join('') + txt(320, 250, 'reduce(1, (a, b) -&gt; a * b) = 120', { z: 17, c: 't b', d: 2.8 })) },
    { cap: 'Streams are not always better. Use a stream for a clear pipeline. Use a loop when you need to break early with complex logic or change several variables.',
      art: svg(box(40, 60, 260, 190, ['Stream', 'filter → map → collect', 'group, count, total', 'reads like a sentence'], { z: 15, c: 'bx acf', tc: 't w' }) + box(340, 60, 260, 190, ['Loop', 'early break', 'many variables', 'checked exceptions'], { z: 15, d: .6 })) }
  ] },
  mcq: [
    { q: 'Which is a terminal operation?', o: ['filter', 'map', 'collect', 'sorted'], a: 2, why: 'collect ends the pipeline and produces a result; the others are intermediate.' },
    { q: 'What is printed?', code: J`List<Integer> nums = List.of(1, 2, 3, 4, 5, 6);
System.out.println(nums.stream().filter(n -> n % 2 == 0).map(n -> n * n).toList());`, o: ['[1, 9, 25]', '[4, 16, 36]', '[2, 4, 6]', '56'], a: 1, why: 'Keep the evens (2, 4, 6), then square them.' },
    { q: 'What is printed?', code: J`long c = Stream.of("a", "bb", "cc", "ddd").filter(s -> s.length() == 2).count();
System.out.println(c);`, o: ['1', '2', '3', '4'], a: 1, why: '"bb" and "cc" have length 2.' },
    { q: 'You call a terminal operation on a stream a second time. What happens?', o: ['It runs again', 'IllegalStateException: stream has already been operated upon or closed', 'Returns an empty result', 'Compile error'], a: 1, why: 'A stream can be consumed only once; create a new one from the source.' },
    { q: 'Does <code>list.stream().map(String::toUpperCase).toList()</code> change <code>list</code>?', o: ['Yes', 'No, it returns a new list', 'Only if list is an ArrayList', 'It throws an exception'], a: 1, why: 'Streams never modify their source.' },
    { q: 'What does <code>IntStream.rangeClosed(1, 4).reduce(0, Integer::sum)</code> return?', o: ['4', '10', '24', '0'], a: 1, why: '1 + 2 + 3 + 4 = 10.' },
    { q: 'Which collector builds "Asha, Ravi, Meera" from names?', o: ['Collectors.toList()', 'Collectors.joining(", ")', 'Collectors.counting()', 'Collectors.toSet()'], a: 1, why: 'joining concatenates with a separator.' },
    { q: '<code>groupingBy(Order::city, Collectors.counting())</code> gives…', o: ['A List of cities', 'A Map from city to number of orders', 'A count of all orders', 'A sorted list'], a: 1, why: 'Key = city, value = count (Long).' },
    { q: 'Streams are lazy. This means…', o: ['They run slowly', 'Intermediate operations run only when a terminal operation is called', 'They skip items randomly', 'They cache results'], a: 1, why: 'Without a terminal operation, nothing happens.' },
    { q: 'When is a plain loop usually better than a stream?', o: ['To total a list', 'To filter and map', 'When you need complex early exits and update several variables', 'To group by a key'], a: 2, why: 'Streams shine for pipelines; complex stateful logic reads better as a loop.' }
  ],
  practice: [
    { title: 'Order analysis with streams', level: 'Medium', lab: 'E15 · P-30',
      eclipse: ['Add <code>import java.util.stream.Collectors;</code> with Ctrl+Shift+O after typing Collectors.', 'Put each stream step on its own line; Ctrl+Shift+F keeps the dots lined up.'],
      scenario: r => `An online grocery store in Gujarat wants daily numbers from its orders: totals by city, the biggest orders, and the sum of orders above ₹${400 + (r % 5) * 100} (your roll-based limit).`,
      task: ['Create <code>record Order(String id, String city, double amount)</code> with 8 orders.', 'Sales by city with <code>groupingBy</code> into a TreeMap with <code>summingDouble</code>.', 'Ids of the 3 biggest orders with <code>sorted</code>, <code>limit</code>, <code>map</code>.', 'Sum of orders above your limit, and the average order value.'],
      output: r => { const os = [['G1', 'Surat', 820], ['G2', 'Ahmedabad', 1450], ['G3', 'Rajkot', 380], ['G4', 'Surat', 640], ['G5', 'Ahmedabad', 2100], ['G6', 'Vadodara', 560], ['G7', 'Rajkot', 990], ['G8', 'Ahmedabad', 350]]; const lim = 400 + (r % 5) * 100; const by = {}; os.forEach(o => by[o[1]] = (by[o[1]] || 0) + o[2]); const top = [...os].sort((a, b) => b[2] - a[2]).slice(0, 3).map(o => o[0]); const above = os.filter(o => o[2] > lim).reduce((s, o) => s + o[2], 0); const avg = os.reduce((s, o) => s + o[2], 0) / os.length; return `Sales by city: {${Object.keys(by).sort().map(k => `${k}=${by[k].toFixed(1)}`).join(', ')}}\nTop 3 orders: [${top.join(', ')}]\nAbove ${lim}: ${above.toFixed(1)}\nAverage order: ${avg.toFixed(2)}`; },
      hints: ['<code>Collectors.groupingBy(Order::city, TreeMap::new, Collectors.summingDouble(Order::amount))</code>', 'Average: <code>mapToDouble(Order::amount).average().orElse(0)</code>.'],
      solution: J`import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.stream.Collectors;

record Order(String id, String city, double amount) { }

public class OrderAnalysis {
    public static void main(String[] args) {
        int roll = 12;                                  // change to your roll number
        double limit = 400 + (roll % 5) * 100;
        List<Order> orders = List.of(
            new Order("G1", "Surat", 820), new Order("G2", "Ahmedabad", 1450),
            new Order("G3", "Rajkot", 380), new Order("G4", "Surat", 640),
            new Order("G5", "Ahmedabad", 2100), new Order("G6", "Vadodara", 560),
            new Order("G7", "Rajkot", 990), new Order("G8", "Ahmedabad", 350));

        Map<String, Double> byCity = orders.stream()
            .collect(Collectors.groupingBy(Order::city, TreeMap::new, Collectors.summingDouble(Order::amount)));
        System.out.println("Sales by city: " + byCity);

        List<String> top3 = orders.stream()
            .sorted(Comparator.comparing(Order::amount).reversed())
            .limit(3)
            .map(Order::id)
            .toList();
        System.out.println("Top 3 orders: " + top3);

        double above = orders.stream().filter(o -> o.amount() > limit).mapToDouble(Order::amount).sum();
        System.out.println("Above " + (int) limit + ": " + above);

        double avg = orders.stream().mapToDouble(Order::amount).average().orElse(0);
        System.out.printf("Average order: %.2f%n", avg);
    }
}` },
    { title: 'GST data by tax slab', level: 'Medium', lab: 'E15 · groupingBy and reduce',
      eclipse: ['Records can have methods: add <code>double tax()</code> inside the record\'s braces.', 'Use the Debug view\'s <b>Display</b> window (Window › Show View › Display) to try <code>bySlab.keySet()</code> while paused.'],
      scenario: 'A chartered accountant has a month of invoice lines from a small trader, each with a GST rate of 5%, 12% or 18%. The GST return needs taxable value and tax for each slab, and the total tax.',
      task: ['Create <code>record Line(String item, double taxable, int rate)</code> with 7 lines.', 'Group by rate into a TreeMap: count of lines and taxable total.', 'Compute tax per line with <code>map</code>, and the total tax with <code>reduce</code>.', 'Check with <code>anyMatch</code> whether any line has a rate outside 5, 12 or 18.'],
      output: '5%: 2 lines, taxable 5200.00, tax 260.00\n12%: 2 lines, taxable 7300.00, tax 876.00\n18%: 3 lines, taxable 12450.00, tax 2241.00\nTotal tax: 3377.00\nInvalid rate present: false',
      hints: ['Two groupings, or one grouping with <code>Collectors.toList()</code> then work on each list.', '<code>reduce(0.0, Double::sum)</code> adds a stream of Doubles.'],
      solution: J`import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import java.util.stream.Collectors;

record Line(String item, double taxable, int rate) {
    double tax() { return taxable * rate / 100; }
}

public class GstSlabs {
    public static void main(String[] args) {
        List<Line> lines = List.of(
            new Line("Packaged atta", 3200, 5), new Line("Tea leaves", 2000, 5),
            new Line("Ghee", 4500, 12), new Line("Dry fruits", 2800, 12),
            new Line("Biscuits", 3150, 18), new Line("Soap", 4300, 18), new Line("Shampoo", 5000, 18));

        Map<Integer, List<Line>> bySlab = lines.stream()
            .collect(Collectors.groupingBy(Line::rate, TreeMap::new, Collectors.toList()));

        bySlab.forEach((rate, group) -> {
            double taxable = group.stream().mapToDouble(Line::taxable).sum();
            double tax = group.stream().mapToDouble(Line::tax).sum();
            System.out.printf("%d%%: %d lines, taxable %.2f, tax %.2f%n", rate, group.size(), taxable, tax);
        });

        double totalTax = lines.stream().map(Line::tax).reduce(0.0, Double::sum);
        System.out.printf("Total tax: %.2f%n", totalTax);

        Set<Integer> valid = Set.of(5, 12, 18);
        System.out.println("Invalid rate present: " + lines.stream().anyMatch(l -> !valid.contains(l.rate())));
    }
}` },
    { title: 'Placement problems with streams', level: 'Medium', lab: 'T-32 · placement session',
      eclipse: ['<code>import java.util.*;</code> is fine for practice files; Ctrl+Shift+O will expand it into single imports if your teacher prefers.', 'Solve each problem with a loop first in a scratch class, then compare the two versions.'],
      scenario: 'Four favourite questions from TCS NQT, InfyTQ and AMCAT rounds. Solve each in a few lines with streams, then explain whether a loop would be clearer.',
      task: ['First non-repeating character in "swiss" (use a LinkedHashMap of counts).', 'Duplicates in [4, 7, 1, 4, 9, 7, 4].', 'Group the words [listen, silent, enlist, google, gogole, cat] into anagram groups.', 'Sum of squares of the even numbers from 1 to 10.'],
      output: 'First non-repeating: w\nDuplicates: [4, 7]\nAnagram groups: [[listen, silent, enlist], [google, gogole], [cat]]\nSum of even squares: 220',
      hints: ['Counting characters: <code>s.chars().mapToObj(c -> (char) c).collect(groupingBy(c -> c, LinkedHashMap::new, counting()))</code>.', 'Anagram key: sort the letters of each word.', 'Use LinkedHashMap / LinkedHashSet when the output order matters.'],
      solution: J`import java.util.*;
import java.util.function.Function;
import java.util.stream.Collectors;
import java.util.stream.IntStream;

public class PlacementStreams {
    public static void main(String[] args) {
        String s = "swiss";
        Map<Character, Long> counts = s.chars().mapToObj(c -> (char) c)
            .collect(Collectors.groupingBy(Function.identity(), LinkedHashMap::new, Collectors.counting()));
        char first = counts.entrySet().stream()
            .filter(e -> e.getValue() == 1)
            .map(Map.Entry::getKey)
            .findFirst().orElse('-');
        System.out.println("First non-repeating: " + first);

        List<Integer> nums = List.of(4, 7, 1, 4, 9, 7, 4);
        Set<Integer> seen = new HashSet<>();
        Set<Integer> dups = nums.stream().filter(n -> !seen.add(n)).collect(Collectors.toCollection(LinkedHashSet::new));
        System.out.println("Duplicates: " + dups);

        List<String> words = List.of("listen", "silent", "enlist", "google", "gogole", "cat");
        Collection<List<String>> groups = words.stream()
            .collect(Collectors.groupingBy(w -> {
                char[] c = w.toCharArray();
                Arrays.sort(c);
                return new String(c);
            }, LinkedHashMap::new, Collectors.toList()))
            .values();
        System.out.println("Anagram groups: " + groups);

        int sumSq = IntStream.rangeClosed(1, 10).filter(n -> n % 2 == 0).map(n -> n * n).sum();
        System.out.println("Sum of even squares: " + sumSq);
    }
}` }
  ],
  links: [
    { t: 'dev.java: Collections and streams', u: 'https://dev.java/learn/api/collections-and-streams/' },
    { t: 'Coursera (Duke): Java Programming specialization', u: 'https://www.coursera.org/specializations/java-programming' }
  ]
},

/* ───────────────────────── Topic 5 ───────────────────────── */
{
  id: 'threads', glyph: '||',
  title: 'Multithreading',
  short: 'Thread and Runnable, the thread life cycle, race conditions, synchronized, ExecutorService, Callable and Future, CompletableFuture, and virtual threads (Java 21).',
  sessions: 'Theory T-30, T-31 · Lab P-31, P-32 (E16, MSPE)',
  analogy: 'Two cashiers updating one cash register at the same moment get the total wrong: a race condition. A thread pool is a restaurant with a fixed number of waiters; new orders wait in a queue.',
  notes: [
    { h: 'Threads: doing many things at once',
      b: '<p>A <b>thread</b> is a separate path of execution inside one program. A server handles each customer on its own thread; a UPI app checks the balance while the screen keeps responding. Create work as a <code>Runnable</code> (a lambda is fine) and start it with <code>new Thread(task).start()</code>.</p><p><b>start()</b> creates a new thread that then calls run(). Calling <b>run()</b> directly just runs it on the current thread: no parallelism. <code>join()</code> waits for a thread to finish.</p>',
      java: J`Runnable task = () -> System.out.println("Hello from " + Thread.currentThread().getName());
Thread t1 = new Thread(task, "worker-1");
Thread t2 = new Thread(task, "worker-2");
t1.start();
t2.start();
t1.join();          // wait for both before going on
t2.join();` },
    { h: 'Thread life cycle',
      b: '<p><b>NEW</b> (created, not started) → <b>RUNNABLE</b> (running or ready to run) → <b>BLOCKED</b> (waiting for a lock) / <b>WAITING</b> / <b>TIMED_WAITING</b> (sleep, join, wait) → back to RUNNABLE → <b>TERMINATED</b> (run() finished). A thread cannot be started twice. The order in which threads run is decided by the scheduler, so never rely on it.</p>' },
    { h: 'Race conditions and synchronized',
      b: '<p><code>count++</code> looks like one step but is three: read, add, write. If two threads read the same old value, one update is lost. That is a <b>race condition</b>, and the result changes from run to run.</p><p><code>synchronized</code> lets only <b>one thread at a time</b> run the method or block for the same object (a lock). For a simple counter, <code>AtomicInteger</code> does the same without a lock. <code>volatile</code> only makes changes visible to other threads; it does <b>not</b> make <code>count++</code> safe.</p>',
      java: J`class Counter {
    private int count = 0;
    public synchronized void increment() { count++; }   // one thread at a time
    public int get() { return count; }
}

AtomicInteger safe = new AtomicInteger();
safe.incrementAndGet();                                 // atomic, no lock` },
    { h: 'ExecutorService, Callable and Future',
      b: '<p>Creating a new thread for every task is costly. An <b>ExecutorService</b> keeps a <b>pool</b> of threads and a queue of tasks. Submit a <code>Runnable</code> (no result) or a <code>Callable&lt;T&gt;</code> (returns a value, may throw). <code>submit</code> returns a <code>Future&lt;T&gt;</code>; <code>future.get()</code> waits for the result. Always <code>shutdown()</code> the pool (or use try-with-resources in Java 21).</p>',
      java: J`try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
    Future<Integer> f = pool.submit(() -> countSeats("12951"));   // Callable
    System.out.println("Seats: " + f.get());
}   // pool closed: waits for tasks, then shuts down` },
    { h: 'CompletableFuture',
      b: '<p><code>CompletableFuture</code> chains asynchronous steps without blocking: start work with <code>supplyAsync</code>, transform with <code>thenApply</code>, combine two with <code>thenCombine</code>, wait for all with <code>allOf</code>, and finally <code>join()</code> to get the result.</p>',
      java: J`CompletableFuture<Double> price = CompletableFuture.supplyAsync(() -> fetchPrice("Redmi 13C"));
CompletableFuture<Double> delivery = CompletableFuture.supplyAsync(() -> fetchDelivery("380015"));
double total = price.thenCombine(delivery, Double::sum).join();` },
    { h: 'Virtual threads (Java 21)',
      b: '<p>Normal (platform) threads are heavy: a few thousand is a lot. <b>Virtual threads</b> are very light threads managed by the JVM, so you can run <b>hundreds of thousands</b>, one per task, which suits servers that mostly wait for network or database replies. The code looks the same; only the executor changes.</p>',
      java: J`try (ExecutorService ex = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 10_000; i++) {
        ex.submit(() -> handleUpiRequest());
    }
}   // waits for all 10,000

Thread.startVirtualThread(() -> System.out.println("light!"));` }
  ],
  clip: { title: 'Two cashiers, one register', scenes: [
    { cap: 'One program, two threads. Each runs its own steps at the same time, and the scheduler decides who runs when.',
      art: svg(txt(320, 30, 'main program', { z: 16, c: 't b' }) + [0, 1].map(r => box(40, 70 + r * 100, 120, 60, `thread ${r + 1}`, { z: 15, c: r ? 'bx' : 'bx acf', tc: r ? 't' : 't w' }) + [0, 1, 2, 3].map(i => box(190 + i * 105, 75 + r * 100, 90, 50, `step ${i + 1}`, { z: 13, d: (i * 2 + r) * .3 })).join('')).join('') + txt(320, 290, 'start() → runs in parallel', { z: 15, c: 't acc', d: 2.5 })) },
    { cap: 'count plus plus is really three steps: read, add one, write. Two cashiers both read one hundred, both write one hundred and one. One sale is lost.',
      art: svg(box(250, 30, 140, 60, ['register', '100'], { z: 16 }) + box(250, 30, 140, 60, ['register', '101 ?'], { z: 16, c: 'bx warnb', d: 2.2 }) + [0, 1].map(r => ['read 100', '+1 → 101', 'write 101'].map((s, i) => box(40 + r * 330, 120 + i * 55, 230, 44, (r ? 'cashier B: ' : 'cashier A: ') + s, { z: 13, d: .4 + i * .6 + r * .2 })).join('')).join('') + txt(320, 300, 'expected 102, got 101: race condition', { z: 15, c: 't acc', d: 2.4 })) },
    { cap: 'synchronized puts a lock on the register. Only one cashier holds the key at a time; the other waits. Now every sale is counted.',
      art: svg(box(230, 40, 180, 90, ['synchronized', 'register 102'], { z: 16, c: 'bx acf', tc: 't w', d: 1.4 }) + box(40, 180, 200, 60, 'A: has the lock', { z: 15, d: .3 }) + box(400, 180, 200, 60, 'B: waiting…', { z: 15, d: .5, a: 'blink' }) + arrow(140, 175, 260, 135, { d: .7 }) + txt(320, 290, 'AtomicInteger does the same for a simple counter', { z: 14, c: 't b', d: 1.8 })) },
    { cap: 'A thread pool is a restaurant with four waiters. Ten orders arrive; four are served at once and the rest wait in the queue until a waiter is free.',
      art: svg([0, 1, 2, 3].map(i => box(40 + i * 110, 50, 95, 60, `waiter ${i + 1}`, { z: 13, c: 'bx acf', tc: 't w', d: i * .2 })).join('') + txt(520, 80, 'pool of 4', { z: 15, c: 't b' }) + [...Array(6)].map((_, i) => box(40 + i * 75, 190, 62, 50, `#${i + 5}`, { z: 14, d: 1 + i * .15 })).join('') + txt(520, 215, 'queue', { z: 15, c: 't b', d: 1.8 }) + arrow(70, 185, 70, 115, { d: 2.2, c: 'acc' })) },
    { cap: 'Callable returns a result in the future. Submit it, carry on with other work, and call get when you need the answer. CompletableFuture chains these steps.',
      art: svg(box(30, 110, 150, 70, 'submit(task)', { z: 15 }) + arrow(185, 145, 245, 145, { d: .4 }) + box(250, 100, 160, 90, ['Future', 'not ready…'], { z: 15, d: .6 }) + box(250, 100, 160, 90, ['Future', 'ready: 42'], { z: 15, c: 'bx acf', tc: 't w', d: 1.8 }) + arrow(415, 145, 475, 145, { d: 2 }) + box(480, 110, 130, 70, 'get() → 42', { z: 15, d: 2.2 })) },
    { cap: 'Virtual threads are featherweight. Ten thousand UPI requests, one virtual thread each, run on a handful of real threads underneath.',
      art: svg([...Array(40)].map((_, i) => `<circle class="a pop" style="--d:${(i % 10) * .08}s" cx="${50 + (i % 20) * 28}" cy="${60 + Math.floor(i / 20) * 30}" r="9" fill="var(--acc)"/>`).join('') + txt(320, 140, '10,000 virtual threads', { z: 17, c: 't b', d: 1 }) + [0, 1, 2, 3].map(i => box(80 + i * 125, 180, 105, 56, 'carrier', { z: 14, d: 1.3 + i * .15 })).join('') + txt(320, 275, 'a few platform threads underneath', { z: 14, c: 't m', d: 2 })) }
  ] },
  mcq: [
    { q: 'What is the difference between <code>start()</code> and <code>run()</code>?', o: ['None', 'start() creates a new thread that calls run(); calling run() directly runs on the current thread', 'run() creates a new thread', 'start() can be called many times'], a: 1, why: 'Only start() gives you a new thread.' },
    { q: 'Why is <code>count++</code> not thread-safe?', o: ['It is too slow', 'It is read, add and write: two threads can interleave and lose an update', 'int cannot be shared', 'It throws an exception'], a: 1, why: 'The three steps are not atomic.' },
    { q: 'Two threads each add 1 to an unsynchronized shared counter 1,000 times. The final value is…', o: ['Always 2,000', 'Always 1,000', 'Any value up to 2,000, often less', 'Always 0'], a: 2, why: 'Lost updates make the total unpredictable.' },
    { q: 'What does <code>synchronized</code> on a method do?', o: ['Makes it run faster', 'Lets only one thread at a time run it on the same object', 'Runs it on a new thread', 'Makes it static'], a: 1, why: 'It takes the object\'s lock before running.' },
    { q: 'What does <code>t.join()</code> do?', o: ['Starts thread t', 'Makes the current thread wait until t finishes', 'Merges two threads', 'Stops t'], a: 1, why: 'Use it before reading results that t produces.' },
    { q: 'How does Callable differ from Runnable?', o: ['Callable cannot be used with executors', 'Callable returns a value and may throw checked exceptions', 'Runnable returns a value', 'They are identical'], a: 1, why: 'call() returns T; run() returns void.' },
    { q: 'What does <code>future.get()</code> do?', o: ['Returns immediately with null if not done', 'Waits until the result is ready, then returns it', 'Cancels the task', 'Starts the task'], a: 1, why: 'It blocks until the Callable finishes.' },
    { q: 'Which is best for a simple shared counter?', o: ['volatile int', 'AtomicInteger', 'Integer', 'static int'], a: 1, why: 'AtomicInteger.incrementAndGet is atomic; volatile alone is not enough.' },
    { q: 'You call <code>start()</code> twice on the same Thread object. Result?', o: ['It runs twice', 'IllegalThreadStateException', 'Nothing the second time', 'Compile error'], a: 1, why: 'A thread can be started only once; create a new Thread.' },
    { q: 'Virtual threads (Java 21) are best for…', o: ['Heavy number crunching on every core', 'Many tasks that spend most time waiting, like network calls', 'Replacing synchronized', 'GUI drawing'], a: 1, why: 'They are cheap, so you can have one per waiting task.' }
  ],
  practice: [
    { title: 'Show and fix a race condition', level: 'Medium', lab: 'E16 · P-31',
      eclipse: ['Run with Ctrl+F11 several times and write each Unsafe total in a comment.', 'In the Debug perspective, the <b>Debug</b> view lists every running thread; pause one to see where it is.'],
      scenario: r => `Four UPI servers update one shared "payments processed" counter. Each processes ${(10 + r % 10) * 10000} payments (roll-based K). Show the wrong total, then fix it two ways.`,
      task: ['Write a plain counter (<code>int count; void inc() { count++; }</code>).', 'Start 4 threads that each call inc() K times; join all; print expected and actual.', 'Repeat with a <code>synchronized</code> method, then with <code>AtomicInteger</code>.', 'Run it three times and note how the unsafe total changes.'],
      output: r => { const k = (10 + r % 10) * 10000; return `Expected     : ${4 * k}\nUnsafe       : (varies, usually less)\nSynchronized : ${4 * k}\nAtomic       : ${4 * k}`; },
      hints: ['Put the threads in an array so you can start them all, then join them all.', 'Calling run() instead of start() hides the bug, because nothing runs in parallel.'],
      solution: J`import java.util.concurrent.atomic.AtomicInteger;

public class RaceCondition {
    static int unsafeCount = 0;
    static int safeCount = 0;
    static AtomicInteger atomicCount = new AtomicInteger();

    static void unsafeInc() { unsafeCount++; }
    static synchronized void safeInc() { safeCount++; }

    static void runFourThreads(Runnable work) throws InterruptedException {
        Thread[] threads = new Thread[4];
        for (int i = 0; i < 4; i++) {
            threads[i] = new Thread(work);
            threads[i].start();
        }
        for (Thread t : threads) t.join();
    }

    public static void main(String[] args) throws InterruptedException {
        int roll = 12;                                  // change to your roll number
        int k = (10 + roll % 10) * 10_000;

        runFourThreads(() -> { for (int i = 0; i < k; i++) unsafeInc(); });
        runFourThreads(() -> { for (int i = 0; i < k; i++) safeInc(); });
        runFourThreads(() -> { for (int i = 0; i < k; i++) atomicCount.incrementAndGet(); });

        System.out.println("Expected     : " + 4 * k);
        System.out.println("Unsafe       : " + unsafeCount);
        System.out.println("Synchronized : " + safeCount);
        System.out.println("Atomic       : " + atomicCount.get());
    }
}` },
    { title: 'Tatkal booking with a thread pool', level: 'Medium', lab: 'E16 · ExecutorService',
      eclipse: ['try-with-resources on ExecutorService needs Java 21: check Project › Properties › Java Compiler › Compiler compliance level = 21.', 'Remove the word synchronized, run 10 times, and note whether Confirmed ever goes above 20.'],
      scenario: 'At 10 a.m. Tatkal booking opens and 50 users click "Book" for a train with only 20 seats. Four booking servers (a pool of 4 threads) handle the clicks. No seat may be sold twice, and no one may get a seat that does not exist.',
      task: ['Write <code>SeatInventory</code> with <code>synchronized boolean book(String user)</code> that sells a seat only if one is left.', 'Submit 50 booking tasks to <code>Executors.newFixedThreadPool(4)</code>; each returns true or false as a <code>Future&lt;Boolean&gt;</code>.', 'Count confirmed and waitlisted from the futures; print seats left.', 'Remove synchronized and run several times: can you see more than 20 confirmed?'],
      output: 'Confirmed: 20\nWaitlisted: 30\nSeats left: 0',
      hints: ['Use try-with-resources on the ExecutorService (Java 21) so it shuts down.', 'Collect the futures in a List, then loop and call get() on each.'],
      solution: J`import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.Future;

class SeatInventory {
    private int seatsLeft;
    SeatInventory(int seats) { this.seatsLeft = seats; }

    synchronized boolean book(String user) {
        if (seatsLeft == 0) return false;
        seatsLeft--;
        return true;
    }
    synchronized int left() { return seatsLeft; }
}

public class TatkalBooking {
    public static void main(String[] args) throws InterruptedException, ExecutionException {
        SeatInventory train = new SeatInventory(20);
        List<Future<Boolean>> results = new ArrayList<>();

        try (ExecutorService pool = Executors.newFixedThreadPool(4)) {
            for (int i = 1; i <= 50; i++) {
                String user = "user" + i;
                results.add(pool.submit(() -> train.book(user)));
            }
        }

        int confirmed = 0;
        for (Future<Boolean> f : results) if (f.get()) confirmed++;
        System.out.println("Confirmed: " + confirmed);
        System.out.println("Waitlisted: " + (50 - confirmed));
        System.out.println("Seats left: " + train.left());
    }
}` },
    { title: 'Price check in parallel, and 10,000 virtual threads', level: 'Medium', lab: 'E16 · CompletableFuture and virtual threads',
      eclipse: ['Virtual threads need Java 21: Window › Preferences › Java › Installed JREs must point to JDK 21.', 'Open the Debug view while the virtual-thread loop runs; with a breakpoint you can see the virtual threads listed.'],
      scenario: 'A comparison app asks three sellers for a price. Each seller takes about one second to reply. Asking one after another takes 3 seconds; asking all at once should take about 1. Then the app must handle 10,000 small requests.',
      task: ['Write <code>fetchPrice(String seller)</code> that sleeps 1 second and returns a fixed price.', 'Start three <code>CompletableFuture.supplyAsync</code> calls, wait with <code>allOf(...).join()</code>, and print the lowest price and roughly how long it took.', 'Submit 10,000 tasks to <code>Executors.newVirtualThreadPerTaskExecutor()</code>, each sleeping 100 ms and incrementing an AtomicInteger; print the count and time.'],
      output: 'Lowest price: 8499.0 from ShopKart\nParallel check took about 1 s\nVirtual threads finished: 10000 tasks',
      hints: ['<code>Thread.sleep</code> throws InterruptedException; inside a lambda wrap it in try/catch.', 'Round the time: <code>Math.round(ms / 1000.0)</code>.'],
      solution: J`import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.atomic.AtomicInteger;

public class ParallelPrices {
    static final Map<String, Double> PRICES = Map.of("MegaMart", 8999.0, "ShopKart", 8499.0, "CityMobiles", 8799.0);

    static void pause(long ms) {
        try { Thread.sleep(ms); } catch (InterruptedException e) { Thread.currentThread().interrupt(); }
    }

    static double fetchPrice(String seller) {
        pause(1000);                         // pretend network delay
        return PRICES.get(seller);
    }

    public static void main(String[] args) {
        long t0 = System.currentTimeMillis();
        String[] sellers = { "MegaMart", "ShopKart", "CityMobiles" };
        @SuppressWarnings("unchecked")
        CompletableFuture<Double>[] calls = new CompletableFuture[sellers.length];
        for (int i = 0; i < sellers.length; i++) {
            String s = sellers[i];
            calls[i] = CompletableFuture.supplyAsync(() -> fetchPrice(s));
        }
        CompletableFuture.allOf(calls).join();

        int best = 0;
        for (int i = 1; i < calls.length; i++) if (calls[i].join() < calls[best].join()) best = i;
        System.out.println("Lowest price: " + calls[best].join() + " from " + sellers[best]);
        System.out.println("Parallel check took about " + Math.round((System.currentTimeMillis() - t0) / 1000.0) + " s");

        AtomicInteger done = new AtomicInteger();
        try (ExecutorService ex = Executors.newVirtualThreadPerTaskExecutor()) {
            for (int i = 0; i < 10_000; i++) {
                ex.submit(() -> { pause(100); done.incrementAndGet(); });
            }
        }
        System.out.println("Virtual threads finished: " + done.get() + " tasks");
    }
}` }
  ],
  links: [
    { t: 'dev.java: Virtual threads', u: 'https://dev.java/learn/api/virtual-threads/' },
    { t: 'NPTEL: Programming in Java, Week 7 (Multithreaded Programming)', u: 'https://nptel.ac.in/courses/106105191' }
  ]
}
];

COURSE.addUnit(4, topics);
})();
