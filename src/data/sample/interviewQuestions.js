// SAMPLE DATA. Sample interview questions used only while no backend is connected.

export const sampleInterviewQuestions = [
  // Technical
  {
    id: "int-t01",
    type: "technical",
    topic: "OOP",
    difficulty: "easy",
    question: "What are the four pillars of object-oriented programming?",
    answer:
      "Encapsulation keeps data and the methods that change it together. Abstraction shows only what a caller needs. Inheritance lets a class reuse another class. Polymorphism lets one call behave differently for different types.",
    tips: [
      "Give one short example for each pillar.",
      "A bank account is a good single example that covers all four.",
    ],
    companies: ["tcs", "wipro", "cognizant"],
  },
  {
    id: "int-t02",
    type: "technical",
    topic: "OOP",
    difficulty: "medium",
    question: "What is the difference between an abstract class and an interface in Java?",
    answer:
      "An abstract class can hold instance fields, constructors and both abstract and concrete methods, and a class can extend only one. An interface defines a contract, and a class can implement many. Since Java 8, interfaces can also have default and static methods.",
    tips: [
      "Say when you would choose each: shared state suggests an abstract class, shared behaviour an interface.",
    ],
    companies: ["infosys", "accenture"],
  },
  {
    id: "int-t03",
    type: "technical",
    topic: "DBMS",
    difficulty: "medium",
    question: "Explain the ACID properties of a transaction.",
    answer:
      "Atomicity means all steps succeed or none do. Consistency means the database moves from one valid state to another. Isolation means concurrent transactions do not see each other's unfinished work. Durability means committed changes survive a crash.",
    tips: ["Use a money transfer between two accounts to explain all four."],
    companies: ["tcs", "infosys", "cognizant"],
  },
  {
    id: "int-t04",
    type: "technical",
    topic: "DBMS",
    difficulty: "easy",
    question: "What is the difference between an INNER JOIN and a LEFT JOIN?",
    answer:
      "An INNER JOIN returns only rows that match in both tables. A LEFT JOIN returns every row from the left table, with NULL in the right table's columns where there is no match.",
    tips: ["Sketch two small tables if the interviewer gives you paper."],
    companies: ["tcs", "wipro", "accenture"],
  },
  {
    id: "int-t05",
    type: "technical",
    topic: "Operating systems",
    difficulty: "medium",
    question: "What is the difference between a process and a thread?",
    answer:
      "A process is a running program with its own memory space. A thread is a unit of execution inside a process. Threads of one process share memory, so they are cheaper to create and switch between, but they need synchronisation to avoid race conditions.",
    tips: ["Mention that one crashed process usually does not bring down another."],
    companies: ["infosys", "cognizant"],
  },
  {
    id: "int-t06",
    type: "technical",
    topic: "Operating systems",
    difficulty: "hard",
    question: "What is virtual memory and what happens on a page fault?",
    answer:
      "Virtual memory gives each process its own address space, which the operating system maps to physical memory in pages. When a process touches a page that is not in RAM, a page fault occurs. The system loads the page from disk, evicting another if needed, updates the page table and restarts the instruction.",
    tips: ["Link it to thrashing if you are asked a follow-up."],
    companies: ["accenture"],
  },
  {
    id: "int-t07",
    type: "technical",
    topic: "Computer networks",
    difficulty: "easy",
    question: "How do TCP and UDP differ?",
    answer:
      "TCP sets up a connection and guarantees ordered, reliable delivery, which suits web pages and email. UDP sends datagrams without a connection or delivery guarantee, so it has less overhead and suits live video, games and DNS lookups.",
    tips: ["Name the TCP three-way handshake: SYN, SYN-ACK, ACK."],
    companies: ["tcs", "wipro"],
  },
  {
    id: "int-t08",
    type: "technical",
    topic: "Computer networks",
    difficulty: "hard",
    question: "What happens when you type a web address into a browser and press Enter?",
    answer:
      "The browser finds the server's IP address through DNS, opens a TCP connection and, for HTTPS, completes a TLS handshake. It sends an HTTP request, receives the response, then parses the HTML, requests the linked CSS, scripts and images, and renders the page.",
    tips: ["Keep to the order: DNS, TCP, TLS, HTTP, render."],
    companies: ["infosys", "accenture"],
  },
  {
    id: "int-t09",
    type: "technical",
    topic: "Data structures",
    difficulty: "medium",
    question: "When would you use a hash table instead of a balanced search tree?",
    answer:
      "Use a hash table when you mainly need fast lookup by exact key, as it gives O(1) on average. Use a balanced tree when you need sorted order, range queries or a guaranteed O(log n) worst case.",
    tips: ["Mention collisions and how they affect the worst case."],
    companies: ["infosys", "cognizant"],
  },

  // HR
  {
    id: "int-h01",
    type: "hr",
    topic: "About you",
    difficulty: "easy",
    question: "Tell me about yourself.",
    answer:
      "Use a present, past and future structure in about a minute. Start with your degree and main interest, add one project or internship with a clear result, and finish with why this role is your next step.",
    tips: [
      "Do not read out your resume.",
      "Practise aloud until it sounds natural, not memorised.",
    ],
    companies: ["tcs", "infosys", "wipro", "accenture", "cognizant"],
  },
  {
    id: "int-h02",
    type: "hr",
    topic: "About you",
    difficulty: "medium",
    question: "What is your biggest weakness?",
    answer:
      "Choose a real weakness that is not essential to the job. Explain what you are doing about it and give one sign that it is improving. For example, you may have found presenting difficult, so you volunteered to lead your project reviews.",
    tips: ["Avoid “I am a perfectionist”. Interviewers hear it every day."],
    companies: ["tcs", "wipro", "cognizant"],
  },
  {
    id: "int-h03",
    type: "hr",
    topic: "Motivation",
    difficulty: "easy",
    question: "Why do you want to join our company?",
    answer:
      "Connect two or three specific facts about the company to what you want to learn or do. Mention a technology area, training programme or type of client work you have read about, and link it to your own experience.",
    tips: ["Read the company's careers page and one recent news item before the interview."],
    companies: ["tcs", "infosys", "accenture"],
  },
  {
    id: "int-h04",
    type: "hr",
    topic: "Motivation",
    difficulty: "medium",
    question: "Where do you see yourself in five years?",
    answer:
      "Describe growth in skill and responsibility rather than a job title. You could say you want to be strong in one technology area, trusted to own a module and able to guide new joiners.",
    tips: ["Keep the goal realistic for the role."],
    companies: ["wipro", "cognizant", "infosys"],
  },
  {
    id: "int-h05",
    type: "hr",
    topic: "Teamwork",
    difficulty: "medium",
    question: "Tell me about a disagreement in your team and how you handled it.",
    answer:
      "Use the STAR method: situation, task, action, result. Pick a disagreement about work, not personality. Show that you listened, compared the options fairly and helped the team move on.",
    tips: ["Spend most of your answer on what you did."],
    companies: ["accenture", "infosys"],
  },
  {
    id: "int-h06",
    type: "hr",
    topic: "Work preferences",
    difficulty: "easy",
    question: "Are you willing to relocate or work in shifts?",
    answer:
      "Answer honestly. If you are flexible, say so directly and mention anything that shows it. If you have a limit, state it politely and say what you can offer.",
    tips: ["Decide your answer before the interview so you do not hesitate."],
    companies: ["tcs", "wipro", "cognizant"],
  },
  {
    id: "int-h07",
    type: "hr",
    topic: "Teamwork",
    difficulty: "hard",
    question: "Describe a time you failed at something.",
    answer:
      "Choose a real setback with limited damage. Take responsibility, explain what you learned and describe how you worked differently the next time. The change you made matters more than the failure.",
    tips: ["Never blame a teammate or a teacher."],
    companies: ["accenture"],
  },

  // Programming
  {
    id: "int-p01",
    type: "programming",
    topic: "Strings",
    difficulty: "easy",
    question: "Check whether a string is a palindrome.",
    answer:
      "Compare characters from both ends and move inwards. Stop at the first mismatch. This takes O(n) time and O(1) extra space.",
    code: `def is_palindrome(text):
    left, right = 0, len(text) - 1
    while left < right:
        if text[left] != text[right]:
            return False
        left += 1
        right -= 1
    return True`,
    tips: ["Ask whether spaces, punctuation and letter case should be ignored."],
    companies: ["tcs", "wipro", "cognizant"],
  },
  {
    id: "int-p02",
    type: "programming",
    topic: "Arrays",
    difficulty: "easy",
    question: "Find two numbers in an array that add up to a target.",
    answer:
      "Store each value's index in a dictionary as you go. For each number, check whether target − number has been seen. This takes O(n) time and O(n) space.",
    code: `def two_sum(numbers, target):
    seen = {}
    for index, value in enumerate(numbers):
        needed = target - value
        if needed in seen:
            return [seen[needed], index]
        seen[value] = index
    return []`,
    tips: ["Mention the O(n²) nested loop first, then improve on it."],
    companies: ["infosys", "accenture"],
  },
  {
    id: "int-p03",
    type: "programming",
    topic: "Arrays",
    difficulty: "medium",
    question: "Find the maximum sum of a contiguous subarray.",
    answer:
      "Kadane's algorithm keeps the best sum ending at the current position. At each item, either extend the previous subarray or start a new one. It runs in O(n) time and O(1) space.",
    code: `def max_subarray(numbers):
    best = current = numbers[0]
    for value in numbers[1:]:
        current = max(value, current + value)
        best = max(best, current)
    return best`,
    tips: ["Test it with an array of only negative numbers."],
    companies: ["infosys", "cognizant"],
  },
  {
    id: "int-p04",
    type: "programming",
    topic: "Linked lists",
    difficulty: "medium",
    question: "Reverse a singly linked list.",
    answer:
      "Walk the list with two pointers. Save the next node, point the current node back to the previous one, then move both forward. It takes O(n) time and O(1) space.",
    code: `def reverse(head):
    previous = None
    while head:
        next_node = head.next
        head.next = previous
        previous = head
        head = next_node
    return previous`,
    tips: ["Draw three nodes and trace the pointers before you write code."],
    companies: ["tcs", "infosys", "accenture"],
  },
  {
    id: "int-p05",
    type: "programming",
    topic: "Linked lists",
    difficulty: "medium",
    question: "Detect whether a linked list has a cycle.",
    answer:
      "Move one pointer a node at a time and another two nodes at a time. If they meet, there is a cycle. If the fast pointer reaches the end, there is none. It uses O(1) space.",
    code: `def has_cycle(head):
    slow = fast = head
    while fast and fast.next:
        slow = slow.next
        fast = fast.next.next
        if slow is fast:
            return True
    return False`,
    tips: ["Be ready to explain why the two pointers must meet inside a cycle."],
    companies: ["infosys", "accenture"],
  },
  {
    id: "int-p06",
    type: "programming",
    topic: "Recursion",
    difficulty: "easy",
    question: "Return the nth Fibonacci number without exponential recursion.",
    answer:
      "Plain recursion repeats the same work many times. Keep only the last two values and loop instead. This takes O(n) time and O(1) space.",
    code: `def fibonacci(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a`,
    tips: ["Offer memoised recursion as an alternative."],
    companies: ["tcs", "wipro"],
  },
  {
    id: "int-p07",
    type: "programming",
    topic: "Strings",
    difficulty: "medium",
    question: "Find the length of the longest substring without repeating characters.",
    answer:
      "Use a sliding window. Remember the last index of each character and move the window's start past a repeat. Each character is visited once, so it takes O(n) time.",
    code: `def longest_unique(text):
    last_seen = {}
    start = best = 0
    for index, char in enumerate(text):
        if last_seen.get(char, -1) >= start:
            start = last_seen[char] + 1
        last_seen[char] = index
        best = max(best, index - start + 1)
    return best`,
    tips: ["Trace “abba” by hand. It catches the most common mistake."],
    companies: ["accenture", "cognizant"],
  },
];
