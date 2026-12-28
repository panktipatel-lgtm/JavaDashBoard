/* Course registry. Each unit file (data/unitN.js) fills in COURSE.units[N-1].topics.
   To add a unit: create data/unitN.js that calls COURSE.addUnit(N, [...topics]),
   add a <script> tag for it in index.html, and it appears automatically. */
window.COURSE = {
  title: 'Java Programming',
  sub: 'Semester IV · Theory and practical',
  units: [
    { n: 1, title: 'Java Foundations and Problem Solving', co: 'CO1 · Understand', theory: 'T-01 to T-08', lab: 'P-01 to P-08', weight: 22,
      goal: 'Explain how a Java program is compiled and run, and use data types, operators, control statements, arrays, strings and methods.',
      india: 'Java powers bank back-ends, IRCTC-type booking systems and Aadhaar-linked services, and it is the first language in many TCS NQT, Infosys InfyTQ and Wipro NLTH coding rounds.',
      topics: [] },
    { n: 2, title: 'Object-Oriented Programming in Java', co: 'CO2 · Apply', theory: 'T-09 to T-16', lab: 'P-09 to P-16', weight: 22,
      goal: 'Classes, objects, constructors, encapsulation, inheritance, polymorphism, abstract classes, interfaces, enums and records.',
      india: 'Bank account types (Savings, Current), UPI payment modes and order status flows in Flipkart-like systems are modelled exactly like these programs.',
      topics: [] },
    { n: 3, title: 'Exceptions, Text, Files and Testing', co: 'CO3 · Analyze', theory: 'T-17 to T-24', lab: 'P-17 to P-24', weight: 22,
      goal: 'Exception handling, regular expressions and dates, file handling with java.nio.file, Maven and JAR files, debugging and JUnit 5 tests.',
      india: 'GST invoice files, PAN and IFSC validation in KYC forms, IRCTC-style error handling for failed bookings, and CSV export of university results.',
      topics: [] },
    { n: 4, title: 'Generics, Collections, Streams and Threads', co: 'CO4 · Evaluate', theory: 'T-25 to T-32', lab: 'P-25 to P-32', weight: 22,
      goal: 'Generics, List, Set, Map, lambdas and streams, and threads with safe shared data.',
      india: 'Order processing on big-sale days at Flipkart and Amazon, delivery assignment at Swiggy and Zomato, thousands of UPI payments at the same moment, and GST data analysis with streams.',
      topics: [] },
    { n: 5, title: 'Bridge Unit: Java to Database and Spring Boot', co: 'CO5 · Create', theory: 'T-33 to T-36', lab: 'P-33 to P-36', weight: 12,
      goal: 'JDBC, a small layered application, and how it leads to Spring Boot and microservices.',
      india: 'Core banking and UPI-style microservices, GIFT City FinTech platforms, and most Java jobs in Ahmedabad and Gandhinagar service companies, which use Spring Boot.',
      topics: [] }
  ],
  addUnit(n, topics) { this.units[n - 1].topics = topics; }
};
