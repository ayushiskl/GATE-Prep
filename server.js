const express = require('express');
const fs = require('fs');
const multer = require('multer');
const path = require('path');
const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());
app.use(express.static(path.join(__dirname)));
// If client build exists, serve it from /client/dist
const clientDist = path.join(__dirname, 'client', 'dist');
if (fs.existsSync(clientDist)) {
  app.use(express.static(clientDist));
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const year = req.body.year?.trim() || 'misc';
    const dir = path.join(__dirname, 'assets', 'papers', year);
    fs.mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    const safeName = file.originalname.replace(/\s+/g, '_');
    cb(null, `${Date.now()}-${safeName}`);
  }
});

const upload = multer({
  storage,
  fileFilter: (req, file, cb) => {
    cb(null, file.mimetype === 'application/pdf');
  }
});

const subjects = [
  {
    id: 'dsalgo',
    title: 'Data Structures & Algorithms',
    description: 'Arrays, Linked Lists, Trees, Graphs, Sorting, Searching, Greedy, DP, Backtracking.',
    topics: ['Arrays', 'Linked Lists', 'Stacks & Queues', 'Trees', 'Graphs', 'Dynamic Programming', 'Greedy']
  },
  {
    id: 'os',
    title: 'Operating Systems',
    description: 'Processes, Threads, Scheduling, Concurrency, Deadlock, Memory Management.',
    topics: ['Process Scheduling', 'Deadlock', 'Paging', 'Segmentation', 'Synchronization', 'Virtual Memory']
  },
  {
    id: 'dbms',
    title: 'Database Management Systems',
    description: 'ER modeling, Normalization, SQL, Transactions, Indexing, Query Optimization.',
    topics: ['ER Diagrams', 'Relational Algebra', 'Normalization', 'SQL Queries', 'Transactions', 'Indexing']
  },
  {
    id: 'cn',
    title: 'Computer Networks',
    description: 'OSI/TCP models, Routing, Switching, Flow Control, Congestion Control, Network Security.',
    topics: ['OSI Model', 'TCP/IP', 'Routing', 'Subnetting', 'Error Control', 'Network Layers']
  },
  {
    id: 'coa',
    title: 'Computer Organization & Architecture',
    description: 'Number systems, Boolean algebra, CPU design, pipelining, memory hierarchy, instruction sets.',
    topics: ['Digital Logic', 'CPU Design', 'Pipelining', 'Cache Memory', 'Number Systems']
  },
  {
    id: 'toc',
    title: 'Theory of Computation',
    description: 'Automata theory, regular expressions, grammars, decidability, complexity classes.',
    topics: ['DFAs', 'NFAs', 'Pumping Lemma', 'Context-Free Grammars', 'Turing Machines']
  },
  {
    id: 'compiler',
    title: 'Compiler Design',
    description: 'Lexical analysis, parsing, syntax trees, intermediate code, optimization.',
    topics: ['Lexical Analysis', 'Parsing', 'Syntax Directed Translation', 'Code Optimization', 'Symbol Tables']
  },
  {
    id: 'se',
    title: 'Software Engineering',
    description: 'Software process models, requirements, design, testing, project management.',
    topics: ['SDLC Models', 'UML', 'Software Testing', 'Metrics', 'Agile Methodology']
  },
  {
    id: 'dm',
    title: 'Discrete Mathematics',
    description: 'Logic, sets, relations, functions, combinatorics, graph theory, probability.',
    topics: ['Propositional Logic', 'Sets', 'Relations', 'Graphs', 'Combinatorics', 'Probability']
  }
];

const mockTests = [
  {
    id: 1,
    title: 'GATE CSE Mock 1',
    description: 'Mixed PYQ-style questions from recent GATE CSE papers.',
    questions: [
      {
        id: 101,
        year: 2024,
        question: 'What is the time complexity of inserting an element at the end of a max-heap of n elements?',
        options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'],
        answer: 'O(log n)',
        topic: 'Data Structures'
      },
      {
        id: 102,
        year: 2023,
        question: 'A page replacement algorithm that removes the page that will not be used for the longest period of time is called?',
        options: ['LRU', 'FIFO', 'OPTIMAL', 'CLOCK'],
        answer: 'OPTIMAL',
        topic: 'Operating Systems'
      },
      {
        id: 103,
        year: 2022,
        question: 'Which normal form is achieved when there are no transitive dependencies among non-prime attributes?',
        options: ['1NF', '2NF', '3NF', 'BCNF'],
        answer: '3NF',
        topic: 'DBMS'
      },
      {
        id: 104,
        year: 2021,
        question: 'In a TCP connection, the sender receives an ACK for packet 5. What is the next expected sequence number if each packet has 1 byte of data?',
        options: ['4', '5', '6', '7'],
        answer: '6',
        topic: 'Computer Networks'
      },
      {
        id: 105,
        year: 2020,
        question: 'Which automata can recognize the language {a^n b^n | n ≥ 0}?',
        options: ['DFA', 'NFA', 'PDA', 'Turing Machine'],
        answer: 'PDA',
        topic: 'Theory of Computation'
      }
    ]
  },
  {
    id: 2,
    title: 'GATE CSE Mock 2',
    description: 'Important questions from Computer Architecture, Algorithms, and DBMS.',
    questions: [
      {
        id: 201,
        year: 2024,
        question: 'Which scheduling algorithm gives minimum average waiting time for a given set of processes?',
        options: ['FCFS', 'SJF', 'RR', 'Priority'],
        answer: 'SJF',
        topic: 'Operating Systems'
      },
      {
        id: 202,
        year: 2023,
        question: 'What is the result when boolean expression (A AND B) OR (A AND NOT B) is simplified?',
        options: ['A', 'B', 'A AND B', 'A XOR B'],
        answer: 'A',
        topic: 'Digital Logic'
      },
      {
        id: 203,
        year: 2022,
        question: 'Which of the following is a stable sorting algorithm?',
        options: ['Quick Sort', 'Heap Sort', 'Merge Sort', 'Selection Sort'],
        answer: 'Merge Sort',
        topic: 'Algorithms'
      },
      {
        id: 204,
        year: 2021,
        question: 'A relation with attributes (A, B, C) has primary key {A, B}. Which dependency violates 3NF?',
        options: ['A -> C', 'B -> C', 'AB -> C', 'C -> A'],
        answer: 'B -> C',
        topic: 'DBMS'
      },
      {
        id: 205,
        year: 2020,
        question: 'In pipelined CPU, which hazard occurs when an instruction depends on the result of a previous instruction?',
        options: ['Control hazard', 'Structural hazard', 'Data hazard', 'Branch hazard'],
        answer: 'Data hazard',
        topic: 'Computer Architecture'
      }
    ]
  },
  {
    id: 3,
    title: 'GATE CSE Mock 3',
    description: 'Revision set for high-weight topics and recent PYQs.',
    questions: [
      {
        id: 301,
        year: 2024,
        question: 'Which SQL command is used to remove duplicate rows from a result set?',
        options: ['REMOVE', 'DISTINCT', 'UNIQUE', 'DROP DUPLICATES'],
        answer: 'DISTINCT',
        topic: 'DBMS'
      },
      {
        id: 302,
        year: 2023,
        question: 'A context-free grammar is ambiguous if?',
        options: ['It has no parse tree', 'A sentence has more than one parse tree', 'It is not regular', 'It has left recursion'],
        answer: 'A sentence has more than one parse tree',
        topic: 'Compiler Design'
      },
      {
        id: 303,
        year: 2022,
        question: 'What is the space complexity of DFS on a graph with n vertices and m edges?',
        options: ['O(n)', 'O(m)', 'O(n+m)', 'O(log n)'],
        answer: 'O(n+m)',
        topic: 'Algorithms'
      },
      {
        id: 304,
        year: 2021,
        question: 'Which protocol is used to resolve IPv4 addresses to MAC addresses?',
        options: ['ARP', 'ICMP', 'DNS', 'DHCP'],
        answer: 'ARP',
        topic: 'Computer Networks'
      },
      {
        id: 305,
        year: 2020,
        question: 'The smallest grammar that generates the language of all strings of balanced parentheses is?',
        options: ['Regular grammar', 'Context-free grammar', 'Context-sensitive grammar', 'Unrestricted grammar'],
        answer: 'Context-free grammar',
        topic: 'Theory of Computation'
      }
    ]
  }
];

const pyqs = [
  {
    id: 1,
    year: 2024,
    paper: 'GATE CSE 2024 - Section A',
    topic: 'Algorithms',
    question: 'Which algorithm is best suited for finding the shortest path in a weighted directed graph with non-negative weights?',
    options: ['Dijkstra', 'Prim', 'Kruskal', 'Bellman-Ford'],
    answer: 'Dijkstra'
  },
  {
    id: 2,
    year: 2024,
    paper: 'GATE CSE 2024 - Section B',
    topic: 'DBMS',
    question: 'Which normal form removes transitive dependency?',
    options: ['1NF', '2NF', '3NF', 'BCNF'],
    answer: '3NF'
  },
  {
    id: 3,
    year: 2024,
    paper: 'GATE CSE 2024',
    topic: 'Computer Networks',
    question: 'Which protocol resolves IP addresses to MAC addresses?',
    options: ['ARP', 'ICMP', 'DNS', 'DHCP'],
    answer: 'ARP'
  },
  {
    id: 4,
    year: 2023,
    paper: 'GATE CSE 2023',
    topic: 'Operating Systems',
    question: 'Which scheduling policy can cause starvation for long jobs?',
    options: ['FCFS', 'SJF', 'RR', 'Priority'],
    answer: 'SJF'
  },
  {
    id: 5,
    year: 2023,
    paper: 'GATE CSE 2023',
    topic: 'Computer Architecture',
    question: 'In pipelined execution, a data hazard is caused by?',
    options: ['Control dependency', 'Structural dependency', 'Data dependency', 'Resource conflict'],
    answer: 'Data dependency'
  },
  {
    id: 6,
    year: 2023,
    paper: 'GATE CSE 2023',
    topic: 'Theory of Computation',
    question: 'Which machine model recognizes context-free languages?',
    options: ['DFA', 'PDA', 'TM', 'NFA'],
    answer: 'PDA'
  },
  {
    id: 7,
    year: 2022,
    paper: 'GATE CSE 2022',
    topic: 'Compiler Design',
    question: 'Which parser uses a stack and input buffer for bottom-up parsing?',
    options: ['LL(1)', 'LR(1)', 'Recursive descent', 'Predictive parser'],
    answer: 'LR(1)'
  },
  {
    id: 8,
    year: 2022,
    paper: 'GATE CSE 2022',
    topic: 'Discrete Mathematics',
    question: 'How many edges can a simple undirected graph with 8 vertices have at most?',
    options: ['28', '32', '56', '16'],
    answer: '28'
  },
  {
    id: 9,
    year: 2022,
    paper: 'GATE CSE 2022',
    topic: 'Digital Logic',
    question: 'Which logic gate outputs 1 only when both inputs are 1?',
    options: ['OR', 'AND', 'XOR', 'NAND'],
    answer: 'AND'
  },
  {
    id: 10,
    year: 2021,
    paper: 'GATE CSE 2021',
    topic: 'DBMS',
    question: 'Which transaction property ensures that once a transaction commits, its results persist despite system failures?',
    options: ['Atomicity', 'Consistency', 'Isolation', 'Durability'],
    answer: 'Durability'
  },
  {
    id: 11,
    year: 2021,
    paper: 'GATE CSE 2021',
    topic: 'Algorithms',
    question: 'Which sorting algorithm is stable and uses divide-and-conquer?',
    options: ['Heap Sort', 'Quick Sort', 'Merge Sort', 'Selection Sort'],
    answer: 'Merge Sort'
  },
  {
    id: 12,
    year: 2020,
    paper: 'GATE CSE 2020',
    topic: 'Operating Systems',
    question: 'Which page replacement algorithm selects the page that will not be used for the longest time in the future?',
    options: ['LRU', 'FIFO', 'Optimal', 'Clock'],
    answer: 'Optimal'
  },
  {
    id: 13,
    year: 2020,
    paper: 'GATE CSE 2020',
    topic: 'Computer Networks',
    question: 'Which protocol provides congestion control in the transport layer?',
    options: ['IP', 'UDP', 'TCP', 'ARP'],
    answer: 'TCP'
  },
  {
    id: 14,
    year: 2020,
    paper: 'GATE CSE 2020',
    topic: 'Theory of Computation',
    question: 'Which language class is recognized by a deterministic finite automaton?',
    options: ['Regular', 'Context-free', 'Context-sensitive', 'Recursive'],
    answer: 'Regular'
  }
];

const liveSummary = {
  examDate: 'February 1, 2027',
  daysLeft: null,
  completedMocks: 1,
  progressPercentage: 62,
  weakTopics: ['Dynamic Programming', 'Operating Systems Scheduling', 'Database Normalization'],
  focusSubject: 'Algorithms',
  nextMock: 'Mock 2'
};

app.get('/api/subjects', (req, res) => {
  res.json(subjects);
});

app.get('/api/topics', (req, res) => {
  const allTopics = subjects.flatMap((subject) =>
    subject.topics.map((topic) => ({
      subject: subject.title,
      topic
    }))
  );
  res.json(allTopics);
});

app.get('/api/mock-tests', (req, res) => {
  res.json(mockTests);
});

app.get('/api/pyqs', (req, res) => {
  res.json(pyqs);
});

app.get('/api/papers', (req, res) => {
  const baseDir = path.join(__dirname, 'assets', 'papers');
  const years = fs.existsSync(baseDir)
    ? fs.readdirSync(baseDir, { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => entry.name)
    : [];

  const papers = years.map((year) => {
    const files = fs.readdirSync(path.join(baseDir, year))
      .filter((file) => file.toLowerCase().endsWith('.pdf'))
      .map((name) => ({
        name,
        url: `/assets/papers/${encodeURIComponent(year)}/${encodeURIComponent(name)}`
      }));

    return { year, files };
  });

  res.json(papers);
});

app.post('/api/upload-pdf', upload.single('pdf'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: 'A valid PDF file is required.' });
  }

  const year = req.body.year?.trim() || 'misc';
  res.json({
    uploaded: true,
    year,
    file: req.file.filename,
    path: `/assets/papers/${encodeURIComponent(year)}/${encodeURIComponent(req.file.filename)}`
  });
});

app.get('/api/summary', (req, res) => {
  const examDate = new Date(liveSummary.examDate);
  const now = new Date();
  const distance = examDate - now;
  const daysLeft = distance > 0 ? Math.ceil(distance / (1000 * 60 * 60 * 24)) : 0;

  res.json({
    ...liveSummary,
    daysLeft
  });
});

// Server-Sent Events endpoint for real-time summary updates
app.get('/api/stream-summary', (req, res) => {
  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');
  res.flushHeaders && res.flushHeaders();

  const send = () => {
    const examDate = new Date(liveSummary.examDate);
    const now = new Date();
    const distance = examDate - now;
    const daysLeft = distance > 0 ? Math.ceil(distance / (1000 * 60 * 60 * 24)) : 0;
    const payload = JSON.stringify({ ...liveSummary, daysLeft });
    res.write(`data: ${payload}\n\n`);
  };

  // send initial
  send();
  const iv = setInterval(send, 3000);

  req.on('close', () => {
    clearInterval(iv);
  });
});

app.post('/api/mock-tests/:id/submit', (req, res) => {
  const { id } = req.params;
  const { answers } = req.body;
  const test = mockTests.find((t) => t.id === Number(id));

  if (!test) {
    return res.status(404).json({ error: 'Mock test not found' });
  }

  const score = test.questions.reduce((sum, question) => {
    const userAnswer = answers?.[question.id];
    return sum + (userAnswer === question.answer ? 1 : 0);
  }, 0);

  liveSummary.completedMocks = Math.min(5, liveSummary.completedMocks + 1);
  liveSummary.progressPercentage = Math.min(100, liveSummary.progressPercentage + 8);
  liveSummary.nextMock = `Mock ${Math.min(3, liveSummary.completedMocks + 1)}`;

  res.json({
    testId: test.id,
    score,
    total: test.questions.length,
    passed: score >= Math.ceil(test.questions.length * 0.6)
  });
});

app.get('*', (req, res) => {
  // If client build exists, serve SPA index
  if (fs.existsSync(clientDist)) {
    return res.sendFile(path.join(clientDist, 'index.html'));
  }
  return res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(port, () => {
  console.log(`GATE Prep portal running at http://localhost:${port}`);
});
