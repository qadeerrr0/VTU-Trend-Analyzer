import React, { useState } from 'react';
import {
  GraduationCap,
  ArrowRight,
  FolderOpen,
  Users,
  Target,
  Check,
  Home,
  CloudUpload,
  BookOpen,
  Upload,
  FileText,
  BarChart2,
  Sparkles,
  Layers,
  CheckCircle2,
  RotateCcw,
  HelpCircle,
  Building2,
  User,
  UserPlus,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  ShieldCheck,
  LogIn,
  LogOut,
  IdCard,
  KeyRound,
  ArrowLeft
} from 'lucide-react';
import './index.css';

// VTU 2022 Scheme B.E. Curriculum mapped by Department -> Semester (1st to 8th)
const VTU_CURRICULUM = {
  'Computer Science & Engineering (CSE)': {
    '1st Semester': [
      'BMATS101 - Mathematics-I for CSE Stream',
      'BPHYS102 - Applied Physics for CSE Stream',
      'BPOPS103 - Principles of Programming Using C',
      'BESCK104A - Introduction to Civil Engineering',
      'BESCK104B - Introduction to Electrical Engineering',
      'BESCK104C - Introduction to Electronics Communication',
      'BETCK105H - Introduction to Internet of Things (IoT)',
      'BPLCK105B - Introduction to Python Programming',
      'BENGK106 - Communicative English',
      'BIDTK158 - Innovation and Design Thinking'
    ],
    '2nd Semester': [
      'BMATS201 - Mathematics-II for CSE Stream',
      'BCHES202 - Applied Chemistry for CSE Stream',
      'BCEDK203 - Computer-Aided Engineering Drawing',
      'BESCK204D - Introduction to Mechanical Engineering',
      'BPLCK205A - Introduction to Web Programming',
      'BPLCK205B - Introduction to Python Programming',
      'BPWSK206 - Professional Writing Skills in English',
      'BICOK207 - Indian Constitution',
      'BSFHK258 - Scientific Foundations of Health'
    ],
    '3rd Semester': [
      'BCS301 - Mathematics for Computer Science',
      'BCS302 - Digital Design & Computer Organization',
      'BCS303 - Operating Systems',
      'BCS304 - Data Structures and Applications',
      'BCS306A - Object Oriented Programming with Java',
      'BCS306B - Object Oriented Programming with C++',
      'BCS358A - Data Analytics with Excel',
      'BCS358D - Data Visualization with Python'
    ],
    '4th Semester': [
      'BCS401 - Analysis & Design of Algorithms',
      'BCS402 - Microcontrollers',
      'BCS403 - Database Management Systems',
      'BCS405A - Discrete Mathematical Structures',
      'BCS405B - Graph Theory',
      'BCS405C - Optimization Technique',
      'BBOC407 - Biology For Computer Engineers',
      'BUHK408 - Universal Human Values'
    ],
    '5th Semester': [
      'BCS501 - Software Engineering & Project Management',
      'BCS502 - Computer Networks',
      'BCS503 - Theory of Computation',
      'BCS515A - Computer Graphics',
      'BCS515B - Artificial Intelligence',
      'BCS515C - Unix System Programming',
      'BCS515D - Distributed Systems',
      'BRMK557 - Research Methodology and IPR',
      'BESK508 - Environmental Studies'
    ],
    '6th Semester': [
      'BCS601 - Cloud Computing (Open Stack / Google)',
      'BCS602 - Machine Learning',
      'BCS613A - Blockchain Technology',
      'BCS613B - Computer Vision',
      'BCS613C - Compiler Design',
      'BCS613D - Advanced Java',
      'BCS654A - Introduction to Data Structures (OEC)',
      'BCS657D - DevOps'
    ],
    '7th Semester': [
      'BCS701 - Internet of Things',
      'BCS702 - Parallel Computing',
      'BCS703 - Cryptography & Network Security',
      'BCS714A - Deep Learning',
      'BCS714B - Natural Language Processing',
      'BCS714D - Big Data Analytics',
      'BCS786 - Major Project Phase-II'
    ],
    '8th Semester': [
      'BCS801 - Technical Seminar & Emerging Tech Review',
      'BCS802 - Industry / Research Internship (16–20 Weeks)',
      'BCS803 - Major Project Final Viva & Thesis'
    ]
  },

  'Information Science & Engineering (ISE)': {
    '1st Semester': [
      'BMATS101 - Mathematics-I for CSE/ISE Stream',
      'BPHYS102 - Applied Physics for CSE/ISE Stream',
      'BPOPS103 - Principles of Programming Using C',
      'BESCK104C - Introduction to Electronics Communication',
      'BPLCK105B - Introduction to Python Programming',
      'BENGK106 - Communicative English',
      'BIDTK158 - Innovation and Design Thinking'
    ],
    '2nd Semester': [
      'BMATS201 - Mathematics-II for CSE/ISE Stream',
      'BCHES202 - Applied Chemistry for CSE/ISE Stream',
      'BCEDK203 - Computer-Aided Engineering Drawing',
      'BPLCK205A - Introduction to Web Programming',
      'BPWSK206 - Professional Writing Skills in English',
      'BICOK207 - Indian Constitution'
    ],
    '3rd Semester': [
      'BCS301 - Mathematics for Computer Science',
      'BCS302 - Digital Design & Computer Organization',
      'BCS303 - Operating Systems',
      'BCS304 - Data Structures and Applications',
      'BCS306A - Object Oriented Programming with Java',
      'BIS358C - Project Management with Git'
    ],
    '4th Semester': [
      'BCS401 - Analysis & Design of Algorithms',
      'BCS402 - Microcontrollers',
      'BCS403 - Database Management Systems',
      'BCS405A - Discrete Mathematical Structures',
      'BBOC407 - Biology For Engineers',
      'BUHK408 - Universal Human Values'
    ],
    '5th Semester': [
      'BIS501 - Software Engineering & Project Management',
      'BCS502 - Computer Networks',
      'BCS503 - Theory of Computation',
      'BIS515B - Artificial Intelligence',
      'BIS515D - Distributed Systems',
      'BRMK557 - Research Methodology and IPR'
    ],
    '6th Semester': [
      'BIS601 - Full Stack Development',
      'BCS602 - Machine Learning',
      'BIS613A - Cloud Computing & Security',
      'BIS613B - Software Testing & Quality Assurance',
      'BIS657D - DevOps & CI/CD'
    ],
    '7th Semester': [
      'BIS701 - Big Data & Data Warehousing',
      'BIS702 - Information & Network Security',
      'BIS703 - Internet of Things & Edge Computing',
      'BIS714A - Deep Learning',
      'BIS786 - Major Project Phase-II'
    ],
    '8th Semester': [
      'BIS801 - Technical Seminar',
      'BIS802 - Industry / Research Internship',
      'BIS803 - Major Project Final Evaluation'
    ]
  },

  'AI & Machine Learning (AIML / AIDS)': {
    '1st Semester': [
      'BMATS101 - Mathematics-I for CSE/AI Stream',
      'BPHYS102 - Applied Physics for CSE/AI Stream',
      'BPOPS103 - Principles of Programming Using C',
      'BPLCK105B - Introduction to Python Programming',
      'BETCK105E - Introduction to Cyber Security',
      'BENGK106 - Communicative English'
    ],
    '2nd Semester': [
      'BMATS201 - Mathematics-II for CSE/AI Stream',
      'BCHES202 - Applied Chemistry for CSE/AI Stream',
      'BCEDK203 - Computer-Aided Engineering Drawing',
      'BPLCK205A - Introduction to Web Programming',
      'BPWSK206 - Professional Writing Skills in English',
      'BICOK207 - Indian Constitution'
    ],
    '3rd Semester': [
      'BCS301 - Mathematics for Computer Science',
      'BCS302 - Digital Design & Computer Organization',
      'BCS303 - Operating Systems',
      'BCS304 - Data Structures and Applications',
      'BCS306A - Object Oriented Programming with Java',
      'BAI358D - Data Visualization with Python'
    ],
    '4th Semester': [
      'BCS401 - Analysis & Design of Algorithms',
      'BAI402 - Artificial Intelligence & Search Techniques',
      'BCS403 - Database Management Systems',
      'BCS405D - Linear Algebra for AI',
      'BBOC407 - Biology For Engineers'
    ],
    '5th Semester': [
      'BAI501 - Machine Learning Foundations',
      'BCS502 - Computer Networks',
      'BCS503 - Theory of Computation',
      'BAI515A - Computer Vision & Image Processing',
      'BAI515B - Data Mining & Warehousing',
      'BRMK557 - Research Methodology and IPR'
    ],
    '6th Semester': [
      'BAI601 - Deep Learning & Neural Networks',
      'BAI602 - Natural Language Processing',
      'BAI613A - Reinforcement Learning',
      'BAI613B - Big Data Analytics',
      'BAI657A - Generative AI & LLM Applications'
    ],
    '7th Semester': [
      'BAI701 - Explainable & Responsible AI',
      'BAI702 - Parallel & Distributed AI Computing',
      'BAI703 - Time Series Analysis & Forecasting',
      'BAI714A - Edge AI & IoT',
      'BAI786 - Major Project Phase-II'
    ],
    '8th Semester': [
      'BAI801 - Technical Seminar in AI/ML',
      'BAI802 - Industry / Research Internship',
      'BAI803 - Major Project Final Viva'
    ]
  },

  'Electronics & Communication Engg (ECE)': {
    '1st Semester': [
      'BMATE101 - Mathematics-I for EEE/ECE Stream',
      'BPHEC102 - Applied Physics for ECE Stream',
      'BELEC103 - Elements of Electronics Engineering',
      'BESCK104B - Introduction to Electrical Engineering',
      'BPLCK105E - Introduction to C Programming',
      'BENGK106 - Communicative English'
    ],
    '2nd Semester': [
      'BMATE201 - Mathematics-II for EEE/ECE Stream',
      'BCHEE202 - Applied Chemistry for EEE/ECE Stream',
      'BCEDK203 - Computer-Aided Engineering Drawing',
      'BESCK204C - Introduction to Electronics Communication',
      'BPLCK205B - Introduction to Python Programming',
      'BPWSK206 - Professional Writing Skills in English'
    ],
    '3rd Semester': [
      'BMATEC301 - AV Mathematics-III for EC Engineering',
      'BEC302 - Digital System Design using Verilog',
      'BEC303 - Electronic Principles and Circuits',
      'BEC304 - Network Analysis',
      'BEC306A - Electronic Devices',
      'BEC306C - Computer Organization and Architecture'
    ],
    '4th Semester': [
      'BEC401 - Electromagnetics Theory',
      'BEC402 - Principles of Communication Systems',
      'BEC403 - Control Systems',
      'BEC405A - Microcontrollers',
      'BEC405D - Data Structures using C',
      'BBOK407 - Biology For Engineers'
    ],
    '5th Semester': [
      'BEC501 - Technological Innovation & Management Entrepreneurship',
      'BEC502 - Digital Signal Processing',
      'BEC503 - Digital Communication',
      'BEC515A - Intelligent Systems & ML Algorithms',
      'BEC515B - Computer Communication Networks',
      'BRMK557 - Research Methodology and IPR'
    ],
    '6th Semester': [
      'BEC601 - Embedded System Design',
      'BEC602 - VLSI Design & Testing',
      'BEC613A - Microwave Theory & Antennas',
      'BEC613B - Satellite & Optical Communication',
      'BEC654A - Internet of Things (OEC)'
    ],
    '7th Semester': [
      'BEC701 - Microwave Engineering & Radar',
      'BEC702 - Wireless Communication Systems (4G/5G)',
      'BEC703 - Digital Image Processing',
      'BEC714A - Automotive Electronics',
      'BEC786 - Major Project Phase-II'
    ],
    '8th Semester': [
      'BEC801 - Technical Seminar',
      'BEC802 - Industry / Core Internship',
      'BEC803 - Major Project Final Viva'
    ]
  },

  'Electrical & Electronics Engg (EEE)': {
    '1st Semester': [
      'BMATE101 - Mathematics-I for EEE Stream',
      'BPHEE102 - Applied Physics for EEE Stream',
      'BEE103 - Elements of Electrical Engineering',
      'BESCK104C - Introduction to Electronics Communication',
      'BPLCK105E - Introduction to C Programming',
      'BENGK106 - Communicative English'
    ],
    '2nd Semester': [
      'BMATE201 - Mathematics-II for EEE Stream',
      'BCHEE202 - Applied Chemistry for EEE Stream',
      'BCEDK203 - Computer-Aided Engineering Drawing',
      'BPLCK205B - Introduction to Python Programming',
      'BPWSK206 - Professional Writing Skills in English',
      'BICOK207 - Indian Constitution'
    ],
    '3rd Semester': [
      'BEE301 - Engineering Mathematics for EEE',
      'BEE302 - Electric Circuit Analysis',
      'BEE303 - Analog Electronic Circuits',
      'BEE304 - Transformers and Generators',
      'BEE306A - Digital Logic Circuits',
      'BEE306C - Electromagnetic Field Theory'
    ],
    '4th Semester': [
      'BEE401 - Electric Motors',
      'BEE402 - Transmission and Distribution',
      'BEE403 - Microcontrollers',
      'BEE405A - Electrical Measurements & Instrumentation',
      'BBOK407 - Biology For Engineers'
    ],
    '5th Semester': [
      'BEE501 - Engineering Management and Entrepreneurship',
      'BEE502 - Signals & Digital Signal Processing',
      'BEE503 - Power Electronics',
      'BEE515A - Renewable Energy Systems',
      'BRMK557 - Research Methodology and IPR'
    ],
    '6th Semester': [
      'BEE601 - Power System Analysis - I',
      'BEE602 - Control Systems',
      'BEE613A - Electric Vehicle Technology',
      'BEE613B - High Voltage Engineering'
    ],
    '7th Semester': [
      'BEE701 - Switchgear and Protection',
      'BEE702 - Power System Analysis - II',
      'BEE703 - Industrial Drives & Applications',
      'BEE714A - Smart Grid & Microgrids',
      'BEE786 - Major Project Phase-II'
    ],
    '8th Semester': [
      'BEE801 - Technical Seminar',
      'BEE802 - Industry / Substation Internship',
      'BEE803 - Major Project Final Viva'
    ]
  },

  'Mechanical Engineering (ME)': {
    '1st Semester': [
      'BMATM101 - Mathematics-I for Mechanical Stream',
      'BPHYM102 - Applied Physics for Mechanical Stream',
      'BEMEM103 - Elements of Mechanical Engineering',
      'BESCK104A - Introduction to Civil Engineering',
      'BPLCK105E - Introduction to C Programming',
      'BENGK106 - Communicative English'
    ],
    '2nd Semester': [
      'BMATM201 - Mathematics-II for Mechanical Stream',
      'BCHEM202 - Applied Chemistry for Mechanical Stream',
      'BCEDK203 - Computer-Aided Engineering Drawing',
      'BESCK204B - Introduction to Electrical Engineering',
      'BPLCK205B - Introduction to Python Programming',
      'BPWSK206 - Professional Writing Skills in English'
    ],
    '3rd Semester': [
      'BME301 - Mechanics of Materials',
      'BME302 - Manufacturing Process',
      'BME303 - Material Science and Engineering',
      'BME304 - Basic Thermodynamics',
      'BME306A - Electric and Hybrid Vehicle Technology',
      'BME306C - Internet of Things (IoT)'
    ],
    '4th Semester': [
      'BME401 - Applied Thermodynamics',
      'BME402 - Machining Science & Metrology',
      'BME403 - Fluid Mechanics',
      'BME405A - Theory of Machines & Kinematics',
      'BBOK407 - Biology For Engineers'
    ],
    '5th Semester': [
      'BME501 - Industrial Management & Entrepreneurship',
      'BME502 - Turbo Machines',
      'BME503 - Dynamics of Machines',
      'BME515A - Robotics & Industrial Automation',
      'BRMK557 - Research Methodology and IPR'
    ],
    '6th Semester': [
      'BME601 - Heat Transfer',
      'BME602 - Machine Design',
      'BME613A - Additive Manufacturing (3D Printing)',
      'BME613B - Mechatronics & Control Engineering'
    ],
    '7th Semester': [
      'BME701 - Finite Element Methods (FEM)',
      'BME702 - Control Engineering',
      'BME703 - Operations Research & Supply Chain',
      'BME714A - Computational Fluid Dynamics (CFD)',
      'BME786 - Major Project Phase-II'
    ],
    '8th Semester': [
      'BME801 - Technical Seminar',
      'BME802 - Manufacturing / Industry Internship',
      'BME803 - Major Project Final Viva'
    ]
  },

  'Civil Engineering (CV)': {
    '1st Semester': [
      'BMATC101 - Mathematics-I for Civil Stream',
      'BPHYC102 - Applied Physics for Civil Stream',
      'BCIVC103 - Engineering Mechanics',
      'BESCK104D - Introduction to Mechanical Engineering',
      'BPLCK105E - Introduction to C Programming',
      'BENGK106 - Communicative English'
    ],
    '2nd Semester': [
      'BMATC201 - Mathematics-II for Civil Stream',
      'BCHEC202 - Applied Chemistry for Civil Stream',
      'BCEDK203 - Computer-Aided Engineering Drawing',
      'BESCK204A - Building Sciences & Mechanics',
      'BPLCK205B - Introduction to Python Programming',
      'BPWSK206 - Professional Writing Skills in English'
    ],
    '3rd Semester': [
      'BCV301 - Strength of Materials',
      'BCV302 - Engineering Survey',
      'BCV303 - Engineering Geology',
      'BCV304 - Water Supply and Wastewater Engineering',
      'BCV306A - Rural, Urban Planning and Architecture',
      'BCV306D - Fire Safety in Buildings'
    ],
    '4th Semester': [
      'BCV401 - Analysis of Structures',
      'BCV402 - Fluid Mechanics and Hydraulics',
      'BCV403 - Transportation Engineering',
      'BCV405C - Concreting Techniques & Practices',
      'BBOK407 - Biology For Engineers'
    ],
    '5th Semester': [
      'BCV501 - Construction Management and Entrepreneurship',
      'BCV502 - Geotechnical Engineering',
      'BCV503 - Concrete Technology',
      'BCV515D - Remote Sensing and GIS',
      'BRMK557 - Research Methodology and IPR'
    ],
    '6th Semester': [
      'BCV601 - Design of RCC Structures',
      'BCV602 - Irrigation Engineering & Hydraulic Structures',
      'BCV613A - Highway & Pavement Design',
      'BCV613B - Environmental Impact Assessment'
    ],
    '7th Semester': [
      'BCV701 - Quantity Surveying, Estimation and Valuation',
      'BCV702 - Environmental Engineering - II',
      'BCV703 - Design of Steel Structural Elements',
      'BCV714A - Earthquake Resistant Design of Structures',
      'BCV786 - Major Project Phase-II'
    ],
    '8th Semester': [
      'BCV801 - Technical Seminar',
      'BCV802 - Site / Construction Internship',
      'BCV803 - Major Project Final Viva'
    ]
  }
};

const DEPARTMENTS = Object.keys(VTU_CURRICULUM);
const SEMESTERS = [
  '1st Semester',
  '2nd Semester',
  '3rd Semester',
  '4th Semester',
  '5th Semester',
  '6th Semester',
  '7th Semester',
  '8th Semester'
];

const USERS_STORAGE_KEY = 'vtu_pyq_registered_users_v2';
const SESSION_STORAGE_KEY = 'vtu_pyq_current_session_v2';
const ACTIVE_TAB_STORAGE_KEY = 'vtu_pyq_active_tab';
const RESTORABLE_TABS = ['home', 'analyze', 'features', 'how-it-works', 'about', 'profile'];

function hashDemoPassword(email, password) {
  const input = `${email.trim().toLowerCase()}::${password}::vtu_pyq_salt_2026`;
  let h1 = 0x811c9dc5;
  let h2 = 0x01000193;
  for (let i = 0; i < input.length; i += 1) {
    const code = input.charCodeAt(i);
    h1 ^= code;
    h1 = Math.imul(h1, 0x01000193);
    h2 = Math.imul(h2 ^ code, 0x85ebca6b);
  }
  return `vtu_hash_${(h1 >>> 0).toString(16).padStart(8, '0')}${(h2 >>> 0).toString(16).padStart(8, '0')}`;
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function isStrongEnoughPassword(password) {
  return password.length >= 8 && /[A-Za-z]/.test(password) && /\d/.test(password);
}

function getRegisteredUsers() {
  try {
    const raw = localStorage.getItem(USERS_STORAGE_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveRegisteredUsers(users) {
  try {
    localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch {
    // Ignore storage errors in restricted environments
  }
}

function getSavedSession() {
  try {
    const raw = localStorage.getItem(SESSION_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function saveSession(user) {
  try {
    if (user) {
      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors in restricted environments
  }
}

function getSavedTab(hasSession) {
  if (!hasSession) return 'register';
  try {
    const saved = localStorage.getItem(ACTIVE_TAB_STORAGE_KEY);
    if (saved && RESTORABLE_TABS.includes(saved)) {
      return saved;
    }
  } catch {
    // Ignore storage errors
  }
  return 'home';
}

function saveActiveTab(tabName) {
  try {
    if (tabName && RESTORABLE_TABS.includes(tabName)) {
      localStorage.setItem(ACTIVE_TAB_STORAGE_KEY, tabName);
    } else if (!tabName) {
      localStorage.removeItem(ACTIVE_TAB_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

function buildSubjectAnalysis(department, semester, subject) {
  const lower = subject.toLowerCase();

  if (lower.includes('mathematics') || lower.includes('discrete') || lower.includes('linear algebra')) {
    return {
      topics: [
        { topic: 'Eigenvalues, Eigenvectors & Matrix Diagonalization', weight: 92, repeated: '6 of last 7 exams' },
        { topic: 'Partial Derivatives, Jacobian & Taylor Series', weight: 88, repeated: '6 of last 7 exams' },
        { topic: 'Higher-Order Linear Differential Equations', weight: 85, repeated: '5 of last 7 exams' },
        { topic: 'Numerical Methods (Newton-Raphson, Runge-Kutta, Simpson)', weight: 84, repeated: '6 of last 7 exams' },
        { topic: 'Probability Distributions & Statistical Inference', weight: 79, repeated: '5 of last 7 exams' },
        { topic: 'Vector Calculus / Graph Theory & Combinatorics', weight: 75, repeated: '4 of last 7 exams' }
      ],
      questions: [
        {
          question: 'Find eigenvalues and corresponding eigenvectors of a 3x3 matrix and reduce to diagonal form.',
          module: 'Module 1 • 8–10 Marks',
          askedCount: 6,
          years: '2021, 2022, 2023, 2024, 2025'
        },
        {
          question: 'Evaluate Jacobian of implicit/composite functions and test functional dependence.',
          module: 'Module 2 • 8 Marks',
          askedCount: 5,
          years: '2021, 2023, 2024, 2025'
        },
        {
          question: 'Solve dy/dx using Runge-Kutta 4th order method and Predictor-Corrector formula.',
          module: 'Module 4 • 8–10 Marks',
          askedCount: 5,
          years: '2022, 2023, 2024, 2025'
        },
        {
          question: 'Fit a Poisson / Normal distribution to given frequency data and test goodness of fit.',
          module: 'Module 5 • 8 Marks',
          askedCount: 4,
          years: '2022, 2023, 2025'
        }
      ]
    };
  }

  if (lower.includes('programming using c') || lower.includes('python') || lower.includes('data structures') || lower.includes('java') || lower.includes('algorithms')) {
    return {
      topics: [
        { topic: 'Pointers / Dynamic Memory & Recursion Trees', weight: 93, repeated: '7 of last 7 exams' },
        { topic: 'Trees (BST, AVL, B-Trees) & Graph Traversals (BFS/DFS)', weight: 90, repeated: '6 of last 7 exams' },
        { topic: 'Sorting, Searching & Asymptotic Complexity (Big-O)', weight: 86, repeated: '6 of last 7 exams' },
        { topic: 'Stacks, Queues, Linked Lists & Expression Conversion', weight: 84, repeated: '5 of last 7 exams' },
        { topic: 'Dynamic Programming, Greedy & Backtracking', weight: 81, repeated: '5 of last 7 exams' },
        { topic: 'OOP Concepts, Exception Handling & File Operations', weight: 76, repeated: '4 of last 7 exams' }
      ],
      questions: [
        {
          question: 'Write an algorithm/program for Binary Search Tree insertion, deletion, and Inorder/Preorder/Postorder traversals.',
          module: 'Module 3 • 8–10 Marks',
          askedCount: 6,
          years: '2021, 2022, 2023, 2024, 2025'
        },
        {
          question: 'Convert an infix expression to postfix using stack and evaluate the postfix expression step-by-step.',
          module: 'Module 2 • 8 Marks',
          askedCount: 6,
          years: '2021, 2022, 2023, 2024, 2025'
        },
        {
          question: 'Trace Dijkstra’s shortest path or Kruskal’s MST algorithm on a weighted connected graph.',
          module: 'Module 4 • 8–10 Marks',
          askedCount: 5,
          years: '2022, 2023, 2024, 2025'
        },
        {
          question: 'Explain time and space complexity cases (Best, Average, Worst) with recurrence relation solving.',
          module: 'Module 1 • 6–8 Marks',
          askedCount: 4,
          years: '2021, 2023, 2025'
        }
      ]
    };
  }

  if (lower.includes('database') || lower.includes('software engineering') || lower.includes('computer networks') || lower.includes('operating systems')) {
    return {
      topics: [
        { topic: 'Core Architecture, Protocols & Normalization / Process Models', weight: 94, repeated: '7 of last 7 exams' },
        { topic: 'Scheduling, Deadlocks / TCP Congestion & Concurrency Control', weight: 89, repeated: '6 of last 7 exams' },
        { topic: 'SQL Queries, Triggers / Routing Algorithms & Subnetting', weight: 86, repeated: '6 of last 7 exams' },
        { topic: 'Memory Paging, Virtual Memory / Testing & COCOMO Estimation', weight: 82, repeated: '5 of last 7 exams' },
        { topic: 'ER Modeling, Indexing / Application Layer DNS & HTTP', weight: 78, repeated: '5 of last 7 exams' },
        { topic: 'Security, Fault Tolerance & Agile Project Management', weight: 74, repeated: '4 of last 7 exams' }
      ],
      questions: [
        {
          question: 'Explain 1NF, 2NF, 3NF, and BCNF normalization / Process Scheduling algorithms with step-by-step numerical trace.',
          module: 'Module 3 • 10 Marks',
          askedCount: 7,
          years: '2020, 2021, 2022, 2023, 2024, 2025'
        },
        {
          question: 'Explain TCP congestion control phases (Slow Start, Congestion Avoidance) / ACID properties & 2PL protocol.',
          module: 'Module 4 • 8–10 Marks',
          askedCount: 5,
          years: '2021, 2022, 2023, 2024, 2025'
        },
        {
          question: 'Compare Agile Scrum vs Waterfall models / IPv4 Subnetting numerical problem with host range.',
          module: 'Module 2 • 8 Marks',
          askedCount: 5,
          years: '2021, 2023, 2024, 2025'
        },
        {
          question: 'Explain Banker’s deadlock avoidance algorithm / Black-box vs White-box testing techniques.',
          module: 'Module 3 • 8 Marks',
          askedCount: 4,
          years: '2022, 2023, 2025'
        }
      ]
    };
  }

  if (lower.includes('internship') || lower.includes('seminar') || lower.includes('project')) {
    return {
      topics: [
        { topic: 'Problem Formulation, Literature Survey & IEEE Base Paper Review', weight: 95, repeated: 'Mandatory Rubric' },
        { topic: 'System Architecture, Methodology & Implementation Pipeline', weight: 92, repeated: 'Mandatory Rubric' },
        { topic: 'Experimental Results, Dataset Metrics & Comparative Evaluation', weight: 88, repeated: 'Mandatory Rubric' },
        { topic: 'Industry Internship Logbook, Skill Outcomes & Domain Application', weight: 85, repeated: 'Mandatory Rubric' },
        { topic: 'Technical Report Formatting (LaTeX/IEEE) & Plagiarism Check', weight: 80, repeated: 'Mandatory Rubric' },
        { topic: 'Viva-Voce Defense, Limitations & Future Enhancement Scope', weight: 78, repeated: 'Mandatory Rubric' }
      ],
      questions: [
        {
          question: 'What gap did you identify in existing IEEE literature and how does your proposed architecture improve accuracy/efficiency?',
          module: 'Phase-I / Seminar Viva • High Frequency',
          askedCount: 7,
          years: 'Every VTU Final-Year Evaluation'
        },
        {
          question: 'Explain your system block diagram, dataset/input parameters, and validation metrics used.',
          module: 'Implementation Review • High Frequency',
          askedCount: 6,
          years: 'Every VTU Final-Year Evaluation'
        },
        {
          question: 'What real-world engineering constraints, scalability limits, and future enhancements apply to your work?',
          module: 'Final Viva-Voce • High Frequency',
          askedCount: 5,
          years: 'Every VTU Final-Year Evaluation'
        },
        {
          question: 'Summarize the tools, standards, and workflows practiced during your 8th-semester internship.',
          module: 'Internship Assessment • High Frequency',
          askedCount: 5,
          years: 'Every VTU Final-Year Evaluation'
        }
      ]
    };
  }

  const cleanTitle = subject.includes(' - ') ? subject.split(' - ')[1] : subject;
  return {
    topics: [
      { topic: `${cleanTitle}: Fundamental Laws, Governing Equations & Derivations`, weight: 92, repeated: '6 of last 7 exams' },
      { topic: 'Module 2 Core Design & Analytical Numerical Problems', weight: 88, repeated: '6 of last 7 exams' },
      { topic: 'System Architecture, Circuit / Structural / Process Block Analysis', weight: 84, repeated: '5 of last 7 exams' },
      { topic: 'Performance Characteristics, Efficiency & Testing Standards', weight: 80, repeated: '5 of last 7 exams' },
      { topic: 'Comparative Methods, Limitations & Industrial Applications', weight: 76, repeated: '4 of last 7 exams' },
      { topic: `Modern Engineering Tools, Simulation & Case Studies (${department.split(' ')[0]})`, weight: 72, repeated: '4 of last 7 exams' }
    ],
    questions: [
      {
        question: `Derive the fundamental governing equation for ${cleanTitle} and state all underlying assumptions clearly.`,
        module: 'Module 1 • 8–10 Marks',
        askedCount: 6,
        years: '2021, 2022, 2023, 2024, 2025'
      },
      {
        question: `Explain the working principle and neat labeled block/schematic diagram of the primary system in ${cleanTitle}.`,
        module: 'Module 2 • 8 Marks',
        askedCount: 5,
        years: '2021, 2023, 2024, 2025'
      },
      {
        question: `Solve a standard VTU design/evaluation numerical problem from Module 3 of ${cleanTitle}.`,
        module: 'Module 3 • 8–10 Marks',
        askedCount: 5,
        years: '2022, 2023, 2024, 2025'
      },
      {
        question: `Compare conventional vs modern techniques in ${cleanTitle} with advantages, drawbacks, and real-world applications.`,
        module: 'Module 4 • 6–8 Marks',
        askedCount: 4,
        years: '2022, 2024, 2025'
      }
    ]
  };
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => getSavedSession());
  const isAuthenticated = Boolean(currentUser);

  const [activeTab, setActiveTab] = useState(() => getSavedTab(Boolean(getSavedSession())));

  // Start unselected ("") so user explicitly selects Department, Scheme, Semester, and Subject
  const [department, setDepartment] = useState('');
  const [selectedScheme, setSelectedScheme] = useState('');
  const [semester, setSemester] = useState('');
  const [subject, setSubject] = useState('');

  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [resultSection, setResultSection] = useState('analysis');

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [authMessage, setAuthMessage] = useState('');
  const [authError, setAuthError] = useState('');

  const openAuthPage = (mode, message = '') => {
    setAuthMessage(message);
    setAuthError('');
    setShowPassword(false);
    setShowConfirmPassword(false);
    setActiveTab(mode);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleRegister = (event) => {
    event.preventDefault();
    setAuthMessage('');
    setAuthError('');

    const form = new FormData(event.currentTarget);
    const name = String(form.get('fullName') || '').trim().replace(/\s+/g, ' ');
    const usn = String(form.get('usn') || '').trim().toUpperCase();
    const phone = String(form.get('phone') || '').trim();
    const email = String(form.get('email') || '').trim().toLowerCase();
    const password = String(form.get('password') || '');
    const confirmPassword = String(form.get('confirmPassword') || '');

    if (!name || !phone || !email || !password || !confirmPassword) {
      setAuthError('Please fill in all required fields.');
      return;
    }
    if (name.length < 2) {
      setAuthError('Please enter your full name (at least 2 characters).');
      return;
    }
    if (usn && !/^[1-9][A-Z]{2}[0-9]{2}[A-Z]{2,3}[0-9]{3}$/.test(usn)) {
      setAuthError('Enter a valid VTU USN format (for example: 2KL24CS001) or leave USN blank.');
      return;
    }
    if (!/^[6-9]\d{9}$/.test(phone)) {
      setAuthError('Enter a valid 10-digit Indian mobile number starting with 6–9.');
      return;
    }
    if (!isValidEmail(email)) {
      setAuthError('Please enter a valid email address.');
      return;
    }
    if (!isStrongEnoughPassword(password)) {
      setAuthError('Password must be at least 8 characters long and include both letters and numbers.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Password and confirm password do not match.');
      return;
    }

    const existingUsers = getRegisteredUsers();
    const emailExists = existingUsers.some((u) => u.email === email);
    const phoneExists = existingUsers.some((u) => u.phone === phone);
    const usnExists = Boolean(usn) && existingUsers.some((u) => u.usn === usn);

    if (emailExists || phoneExists || usnExists) {
      const matchedFields = [];
      if (emailExists) matchedFields.push('email ID');
      if (phoneExists) matchedFields.push('mobile number');
      if (usnExists) matchedFields.push('USN');
      setAuthError(
        `An account with this ${matchedFields.join(' and ')} is already registered. Please login instead.`
      );
      return;
    }

    const newUser = {
      id: `USR_${Date.now()}`,
      name,
      usn: usn || '',
      phone,
      email,
      passwordHash: hashDemoPassword(email, password),
      createdAt: new Date().toISOString()
    };

    saveRegisteredUsers([...existingUsers, newUser]);

    openAuthPage(
      'login',
      'Account created successfully! Please login with your registered email and password.'
    );
  };

  const handleLogin = (event) => {
    event.preventDefault();
    setAuthMessage('');
    setAuthError('');

    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') || '').trim().toLowerCase();
    const password = String(form.get('password') || '');

    if (!email || !password) {
      setAuthError('Please enter both your email address and password.');
      return;
    }
    if (!isValidEmail(email)) {
      setAuthError('Please enter a valid email address.');
      return;
    }

    const registeredUsers = getRegisteredUsers();
    const candidateHash = hashDemoPassword(email, password);
    const matchedUser = registeredUsers.find(
      (u) => u.email === email && u.passwordHash === candidateHash
    );

    if (!matchedUser) {
      setAuthError('Invalid email or password. Please check your credentials or create an account.');
      return;
    }

    const sessionUser = {
      id: matchedUser.id,
      name: matchedUser.name,
      usn: matchedUser.usn || '',
      phone: matchedUser.phone,
      email: matchedUser.email,
      loggedInAt: new Date().toISOString()
    };

    saveSession(sessionUser);
    saveActiveTab('home');
    setCurrentUser(sessionUser);
    setAuthMessage('');
    setAuthError('');
    setShowPassword(false);
    setActiveTab('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetPassword = (event) => {
    event.preventDefault();
    setAuthMessage('');
    setAuthError('');

    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') || '').trim().toLowerCase();
    const usn = String(form.get('usn') || '').trim().toUpperCase();
    const newPassword = String(form.get('newPassword') || '');
    const confirmPassword = String(form.get('confirmPassword') || '');

    if (!email || !newPassword || !confirmPassword) {
      setAuthError('Please fill in your registered email and new password fields.');
      return;
    }
    if (!isValidEmail(email)) {
      setAuthError('Please enter a valid registered email address.');
      return;
    }
    if (usn && !/^[1-9][A-Z]{2}[0-9]{2}[A-Z]{2,3}[0-9]{3}$/.test(usn)) {
      setAuthError('Enter a valid VTU USN format (for example: 2KL24CS001) or leave USN blank.');
      return;
    }
    if (!isStrongEnoughPassword(newPassword)) {
      setAuthError('New password must be at least 8 characters long and include both letters and numbers.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setAuthError('New password and confirm password do not match.');
      return;
    }

    const registeredUsers = getRegisteredUsers();
    const userIndex = registeredUsers.findIndex((u) => u.email === email);

    if (userIndex === -1) {
      setAuthError('No account found with this email ID. Please register first.');
      return;
    }

    const targetUser = registeredUsers[userIndex];
    if (usn && targetUser.usn && targetUser.usn !== usn) {
      setAuthError('The entered VTU USN does not match this registered account.');
      return;
    }

    const updatedUsers = [...registeredUsers];
    updatedUsers[userIndex] = {
      ...targetUser,
      passwordHash: hashDemoPassword(email, newPassword),
      updatedAt: new Date().toISOString()
    };

    saveRegisteredUsers(updatedUsers);

    openAuthPage(
      'login',
      'Password reset successful! Please login with your new password.'
    );
  };

  const handleLogout = () => {
    saveSession(null);
    saveActiveTab(null);
    setCurrentUser(null);
    openAuthPage('login', 'You have been logged out safely.');
  };

  const availableSubjects =
    selectedScheme === '2022' && department && semester
      ? VTU_CURRICULUM[department]?.[semester] || []
      : [];

  const handleDepartmentChange = (newDept) => {
    setDepartment(newDept);
    setSubject('');
    setReportData(null);
  };

  const handleSchemeChange = (newScheme) => {
    setSelectedScheme(newScheme);
    setSubject('');
    setSelectedFile(null);
    setReportData(null);
  };

  const handleSemesterChange = (newSem) => {
    setSemester(newSem);
    setSubject('');
    setReportData(null);
  };

  const goToTab = (tabName) => {
    const publicTabs = ['login', 'register', 'forgot-password'];
    if (!isAuthenticated && !publicTabs.includes(tabName)) {
      setActiveTab('register');
      return;
    }
    setActiveTab(tabName);
    if (isAuthenticated && RESTORABLE_TABS.includes(tabName)) {
      saveActiveTab(tabName);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleFileSelection = (file) => {
    if (!file) return;
    setSelectedFile(file);
  };

  const handleFileInputChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      handleFileSelection(e.target.files[0]);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileSelection(e.dataTransfer.files[0]);
    }
  };

  const handleUseSamplePaper = () => {
    const codePart = subject
      ? subject.split(' - ')[0].replace(/[^a-zA-Z0-9]+/g, '_')
      : 'VTU_2022';
    const sampleName = `${codePart}_VTU_PYQ_Archive.pdf`;
    setSelectedFile({
      name: sampleName,
      size: 1480240,
      isSample: true
    });
  };

  const canAnalyze = Boolean(
    department && selectedScheme === '2022' && semester && subject && availableSubjects.length > 0
  );

  const handleAnalyzeSubmit = () => {
    if (!canAnalyze) return;

    const analysis = buildSubjectAnalysis(department, semester, subject);
    const codePart = subject.split(' - ')[0].replace(/[^a-zA-Z0-9]+/g, '_');
    const sourceLabel = selectedFile
      ? selectedFile.name
      : `${codePart}_VTU_PYQ_Archive.pdf`;

    setReportData({
      scheme: selectedScheme,
      department,
      semester,
      subject,
      sourceLabel,
      topics: analysis.topics,
      questions: analysis.questions
    });
    setResultSection('analysis');
    goToTab('results');
  };

  const handleResetAnalysis = () => {
    setDepartment('');
    setSelectedScheme('');
    setSemester('');
    setSubject('');
    setSelectedFile(null);
    setReportData(null);
  };

  return (
    <div className="page-wrapper">
      <div className="dots-top-left"></div>
      <div className="dots-bottom-right"></div>

      {/* ================= NAVBAR ================= */}
      <header className="navbar">
        <div
          className="brand"
          onClick={() => isAuthenticated && goToTab('home')}
          style={{ cursor: isAuthenticated ? 'pointer' : 'default' }}
        >
          <GraduationCap size={32} color="#0f294a" strokeWidth={2.2} />
          <span>VTU PYQ Analyzer</span>
        </div>

        {isAuthenticated && (
          <nav className="nav-links">
            <button
              type="button"
              className={`nav-btn ${activeTab === 'home' ? 'active' : ''}`}
              onClick={() => goToTab('home')}
            >
              Home
            </button>
            <button
              type="button"
              className={`nav-btn ${activeTab === 'features' ? 'active' : ''}`}
              onClick={() => goToTab('features')}
            >
              Features
            </button>
            <button
              type="button"
              className={`nav-btn ${activeTab === 'how-it-works' ? 'active' : ''}`}
              onClick={() => goToTab('how-it-works')}
            >
              How It Works
            </button>
            <button
              type="button"
              className={`nav-btn ${activeTab === 'about' ? 'active' : ''}`}
              onClick={() => goToTab('about')}
            >
              About
            </button>
          </nav>
        )}

        <div
          className="nav-auth-actions"
          style={{ display: 'flex', alignItems: 'center', gap: '16px' }}
        >
          {isAuthenticated && activeTab === 'home' && (
            <button
              type="button"
              className="btn-primary"
              onClick={() => goToTab('analyze')}
            >
              Start Analyzing <ArrowRight size={18} />
            </button>
          )}

          {isAuthenticated && activeTab !== 'profile' ? (
            <button
              type="button"
              className="btn-navy"
              onClick={() => goToTab('profile')}
            >
              <User size={16} /> My Account
            </button>
          ) : isAuthenticated && activeTab === 'profile' ? (
            <button
              type="button"
              className="btn-navy"
              onClick={() => goToTab('home')}
            >
              <Home size={16} /> Back to Home
            </button>
          ) : null}
        </div>
      </header>

      {/* ================= LOGIN, REGISTRATION & FORGOT PASSWORD PAGES ================= */}
      {(activeTab === 'login' || activeTab === 'register' || activeTab === 'forgot-password') && (
        <>
          <style>{`
            .auth-page {
              width: min(1120px, calc(100% - 40px));
              margin: 36px auto 84px;
              display: grid;
              grid-template-columns: minmax(0, 1fr) minmax(360px, 470px);
              min-height: 620px;
              background: #ffffff;
              border: 1px solid #dbeafe;
              border-radius: 26px;
              overflow: hidden;
              box-shadow: 0 24px 70px rgba(37, 99, 235, 0.12);
              position: relative;
              z-index: 1;
            }
            .auth-visual {
              padding: 54px 50px;
              color: #ffffff;
              background: linear-gradient(145deg, #0f3474 0%, #1761c9 55%, #3987f5 100%);
              display: flex;
              flex-direction: column;
              justify-content: space-between;
              position: relative;
              overflow: hidden;
            }
            .auth-visual::before, .auth-visual::after {
              content: "";
              position: absolute;
              border: 1px solid rgba(255,255,255,.18);
              border-radius: 50%;
              pointer-events: none;
            }
            .auth-visual::before {
              width: 360px; height: 360px; right: -150px; top: -125px;
            }
            .auth-visual::after {
              width: 260px; height: 260px; right: -95px; top: -75px;
            }
            .auth-brand-mark {
              width: 58px; height: 58px; border-radius: 18px;
              display: grid; place-items: center;
              background: rgba(255,255,255,.16);
              border: 1px solid rgba(255,255,255,.25);
              margin-bottom: 24px;
            }
            .auth-visual h2 {
              font-size: clamp(2rem, 4vw, 2.75rem);
              line-height: 1.15; letter-spacing: -.8px;
              margin: 0 0 16px; color: #ffffff;
            }
            .auth-visual p {
              color: rgba(255,255,255,.84);
              line-height: 1.75; font-size: 0.98rem; max-width: 440px;
            }
            .auth-benefits {
              display: grid; gap: 14px; margin-top: 30px;
            }
            .auth-benefit {
              display: flex; align-items: center; gap: 12px;
              color: #ffffff; font-size: .94rem;
            }
            .auth-benefit-icon {
              width: 30px; height: 30px; flex: 0 0 30px;
              display: grid; place-items: center;
              border-radius: 50%; background: rgba(255,255,255,.16);
            }
            .auth-visual-foot {
              color: rgba(255,255,255,.74);
              font-size: .82rem; margin-top: 38px;
            }
            .auth-form-panel {
              padding: 42px 42px;
              display: flex; flex-direction: column; justify-content: center;
            }
            .auth-kicker {
              color: #2563eb; font-weight: 700; font-size: .78rem;
              letter-spacing: 1.5px; text-transform: uppercase; margin-bottom: 8px;
            }
            .auth-form-panel h1 {
              color: #102b4e; font-size: 1.9rem; line-height: 1.2;
              margin: 0 0 8px; letter-spacing: -.5px;
            }
            .auth-description {
              color: #64748b; line-height: 1.55; margin: 0 0 22px;
              font-size: .92rem;
            }
            .auth-fields { display: grid; gap: 13px; }
            .auth-field label {
              display: block; color: #233d5c; font-size: .83rem;
              font-weight: 650; margin-bottom: 6px;
            }
            .auth-label-row {
              display: flex; align-items: center; justify-content: space-between;
              gap: 8px; margin-bottom: 6px;
            }
            .auth-label-row label {
              margin-bottom: 0;
            }
            .auth-inline-link {
              border: 0; background: transparent; color: #1d63dc;
              font-size: .8rem; font-weight: 650; cursor: pointer; padding: 0;
            }
            .auth-inline-link:hover {
              text-decoration: underline;
            }
            .auth-input-wrap { position: relative; }
            .auth-input-icon {
              position: absolute; left: 14px; top: 50%;
              transform: translateY(-50%); color: #7b91ad;
              pointer-events: none;
            }
            .auth-input {
              width: 100%; height: 47px; box-sizing: border-box;
              border: 1px solid #d7e2f0; border-radius: 12px;
              padding: 0 44px 0 43px; color: #102b4e;
              background: #f9fbff; outline: none; font-size: .91rem;
              transition: border-color .2s, box-shadow .2s, background .2s;
            }
            .auth-input:focus {
              border-color: #4385ef; background: #ffffff;
              box-shadow: 0 0 0 3px rgba(37,99,235,.11);
            }
            .auth-input::placeholder { color: #9aa9bd; }
            .auth-eye {
              position: absolute; right: 11px; top: 50%;
              transform: translateY(-50%); border: 0; background: transparent;
              color: #7186a1; cursor: pointer; padding: 5px;
              display: grid; place-items: center;
            }
            .auth-submit {
              width: 100%; height: 50px; border: 0; border-radius: 13px;
              margin-top: 6px; display: flex; align-items: center;
              justify-content: center; gap: 10px; cursor: pointer;
              color: #ffffff; font-size: .96rem; font-weight: 700;
              background: linear-gradient(100deg, #2563eb, #1553c7);
              box-shadow: 0 10px 22px rgba(37,99,235,.22);
              transition: transform .2s, box-shadow .2s;
            }
            .auth-submit:hover {
              transform: translateY(-1px);
              box-shadow: 0 13px 26px rgba(37,99,235,.28);
            }
            .auth-switch {
              text-align: center; color: #64748b; font-size: .88rem;
              margin: 20px 0 0;
            }
            .auth-link {
              border: 0; background: transparent; color: #1d63dc;
              font-weight: 700; cursor: pointer; padding: 0 0 0 4px;
            }
            .auth-message {
              padding: 11px 13px; border-radius: 10px; font-size: .82rem;
              line-height: 1.5; margin: 0 0 14px;
            }
            .auth-message.success {
              color: #14532d; background: #f0fdf4; border: 1px solid #bbf7d0;
            }
            .auth-message.error {
              color: #991b1b; background: #fef2f2; border: 1px solid #fecaca;
            }
            .auth-security-note {
              display: flex; align-items: flex-start; gap: 8px;
              color: #64748b; font-size: .75rem; line-height: 1.5;
              margin-top: 18px;
            }
            @media (max-width: 820px) {
              .auth-page { grid-template-columns: 1fr; width: min(560px, calc(100% - 28px)); margin-top: 24px; }
              .auth-visual { padding: 34px 28px; }
              .auth-visual-foot { margin-top: 24px; }
              .auth-form-panel { padding: 34px 28px; }
            }
            @media (max-width: 480px) {
              .auth-page { border-radius: 18px; }
              .auth-visual { padding: 28px 22px; }
              .auth-form-panel { padding: 28px 20px; }
              .auth-form-panel h1 { font-size: 1.65rem; }
            }
            @media (max-width: 760px) {
              .nav-auth-actions { gap: 10px !important; }
              .nav-auth-actions .btn-primary, .nav-auth-actions .btn-navy {
                padding-left: 12px; padding-right: 12px; font-size: .82rem;
              }
            }
          `}</style>

          <main className="auth-page">
            <section className="auth-visual">
              <div>
                <div className="auth-brand-mark">
                  <GraduationCap size={34} color="#ffffff" />
                </div>
                <div style={{ color: '#bfdbfe', fontWeight: 700, letterSpacing: '1.8px', fontSize: '.78rem', marginBottom: '14px' }}>
                  VTU PYQ ANALYZER
                </div>
                <h2>Study smarter.<br />Prepare with confidence.</h2>
                <p>
                  Find important topics, explore previous-year question trends,
                  and make your VTU exam preparation more focused.
                </p>

                <div className="auth-benefits">
                  <div className="auth-benefit">
                    <span className="auth-benefit-icon"><BarChart2 size={16} /></span>
                    Topic-wise trend analysis
                  </div>
                  <div className="auth-benefit">
                    <span className="auth-benefit-icon"><Sparkles size={16} /></span>
                    Extra practice questions
                  </div>
                  <div className="auth-benefit">
                    <span className="auth-benefit-icon"><BookOpen size={16} /></span>
                    Department and semester-wise subjects
                  </div>
                </div>
              </div>
              <div className="auth-visual-foot">
                Your focused companion for VTU exam preparation.
              </div>
            </section>

            <section className="auth-form-panel">
              {activeTab === 'register' && (
                <>
                  <div className="auth-kicker">Create your account</div>
                  <h1>Join VTU PYQ Analyzer</h1>
                  <p className="auth-description">
                    Register with your student details to access semester-wise VTU paper analysis.
                  </p>

                  {authError && <div className="auth-message error" role="alert">{authError}</div>}
                  {authMessage && <div className="auth-message success" role="status">{authMessage}</div>}

                  <form key="register-form" className="auth-fields" onSubmit={handleRegister} noValidate>
                    <div className="auth-field">
                      <label htmlFor="register-name">Full Name</label>
                      <div className="auth-input-wrap">
                        <User className="auth-input-icon" size={18} />
                        <input id="register-name" className="auth-input" name="fullName" type="text" placeholder="Enter your full name" autoComplete="name" required />
                      </div>
                    </div>
                    <div className="auth-field">
                      <label htmlFor="register-usn">VTU USN (Optional)</label>
                      <div className="auth-input-wrap">
                        <IdCard className="auth-input-icon" size={18} />
                        <input id="register-usn" className="auth-input" name="usn" type="text" placeholder="e.g. 2KL24CS001" maxLength={10} style={{ textTransform: 'uppercase' }} />
                      </div>
                    </div>
                    <div className="auth-field">
                      <label htmlFor="register-phone">Phone Number</label>
                      <div className="auth-input-wrap">
                        <Phone className="auth-input-icon" size={18} />
                        <input id="register-phone" className="auth-input" name="phone" type="tel" placeholder="10-digit mobile number" autoComplete="tel" inputMode="numeric" maxLength={10} required />
                      </div>
                    </div>
                    <div className="auth-field">
                      <label htmlFor="register-email">Email ID</label>
                      <div className="auth-input-wrap">
                        <Mail className="auth-input-icon" size={18} />
                        <input id="register-email" className="auth-input" name="email" type="email" placeholder="you@example.com" autoComplete="email" required />
                      </div>
                    </div>
                    <div className="auth-field">
                      <label htmlFor="register-password">Password</label>
                      <div className="auth-input-wrap">
                        <Lock className="auth-input-icon" size={18} />
                        <input id="register-password" className="auth-input" name="password" type={showPassword ? 'text' : 'password'} placeholder="Min 8 chars (letters & numbers)" autoComplete="new-password" required />
                        <button type="button" className="auth-eye" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((value) => !value)}>
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>
                    <div className="auth-field">
                      <label htmlFor="register-confirm-password">Confirm Password</label>
                      <div className="auth-input-wrap">
                        <Lock className="auth-input-icon" size={18} />
                        <input id="register-confirm-password" className="auth-input" name="confirmPassword" type={showConfirmPassword ? 'text' : 'password'} placeholder="Re-enter your password" autoComplete="new-password" required />
                        <button type="button" className="auth-eye" aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'} onClick={() => setShowConfirmPassword((value) => !value)}>
                          {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>
                    <button type="submit" className="auth-submit">
                      <UserPlus size={18} /> Create Account
                    </button>
                  </form>

                  <p className="auth-switch">
                    Already have an account?
                    <button type="button" className="auth-link" onClick={() => openAuthPage('login')}>Login</button>
                  </p>
                </>
              )}

              {activeTab === 'login' && (
                <>
                  <div className="auth-kicker">Welcome back</div>
                  <h1>Login to your account</h1>
                  <p className="auth-description">
                    Sign in with your registered email and password to continue.
                  </p>

                  {authError && <div className="auth-message error" role="alert">{authError}</div>}
                  {authMessage && <div className="auth-message success" role="status">{authMessage}</div>}

                  <form key="login-form" className="auth-fields" onSubmit={handleLogin} noValidate>
                    <div className="auth-field">
                      <label htmlFor="login-email">Email ID</label>
                      <div className="auth-input-wrap">
                        <Mail className="auth-input-icon" size={18} />
                        <input id="login-email" className="auth-input" name="email" type="email" placeholder="Enter your registered email" autoComplete="email" required />
                      </div>
                    </div>
                    <div className="auth-field">
                      <div className="auth-label-row">
                        <label htmlFor="login-password">Password</label>
                        <button
                          type="button"
                          className="auth-inline-link"
                          onClick={() => openAuthPage('forgot-password')}
                        >
                          Forgot Password?
                        </button>
                      </div>
                      <div className="auth-input-wrap">
                        <Lock className="auth-input-icon" size={18} />
                        <input id="login-password" className="auth-input" name="password" type={showPassword ? 'text' : 'password'} placeholder="Enter your password" autoComplete="current-password" required />
                        <button type="button" className="auth-eye" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((value) => !value)}>
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>
                    <button type="submit" className="auth-submit">
                      <LogIn size={18} /> Login
                    </button>
                  </form>

                  <p className="auth-switch">
                    Don&apos;t have an account?
                    <button type="button" className="auth-link" onClick={() => openAuthPage('register')}>Create Account</button>
                  </p>
                </>
              )}

              {activeTab === 'forgot-password' && (
                <>
                  <div className="auth-kicker">Account recovery</div>
                  <h1>Reset your password</h1>
                  <p className="auth-description">
                    Verify your registered email ID and set a new password for your account.
                  </p>

                  {authError && <div className="auth-message error" role="alert">{authError}</div>}
                  {authMessage && <div className="auth-message success" role="status">{authMessage}</div>}

                  <form key="forgot-password-form" className="auth-fields" onSubmit={handleResetPassword} noValidate>
                    <div className="auth-field">
                      <label htmlFor="reset-email">Registered Email ID</label>
                      <div className="auth-input-wrap">
                        <Mail className="auth-input-icon" size={18} />
                        <input id="reset-email" className="auth-input" name="email" type="email" placeholder="you@example.com" autoComplete="email" required />
                      </div>
                    </div>
                    <div className="auth-field">
                      <label htmlFor="reset-usn">VTU USN (If registered)</label>
                      <div className="auth-input-wrap">
                        <IdCard className="auth-input-icon" size={18} />
                        <input id="reset-usn" className="auth-input" name="usn" type="text" placeholder="e.g. 2KL24CS001" maxLength={10} style={{ textTransform: 'uppercase' }} />
                      </div>
                    </div>
                    <div className="auth-field">
                      <label htmlFor="reset-new-password">New Password</label>
                      <div className="auth-input-wrap">
                        <Lock className="auth-input-icon" size={18} />
                        <input id="reset-new-password" className="auth-input" name="newPassword" type={showPassword ? 'text' : 'password'} placeholder="Min 8 chars (letters & numbers)" autoComplete="new-password" required />
                        <button type="button" className="auth-eye" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((value) => !value)}>
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>
                    <div className="auth-field">
                      <label htmlFor="reset-confirm-password">Confirm New Password</label>
                      <div className="auth-input-wrap">
                        <Lock className="auth-input-icon" size={18} />
                        <input id="reset-confirm-password" className="auth-input" name="confirmPassword" type={showConfirmPassword ? 'text' : 'password'} placeholder="Re-enter your new password" autoComplete="new-password" required />
                        <button type="button" className="auth-eye" aria-label={showConfirmPassword ? 'Hide confirm password' : 'Show confirm password'} onClick={() => setShowConfirmPassword((value) => !value)}>
                          {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>
                    <button type="submit" className="auth-submit">
                      <KeyRound size={18} /> Update Password
                    </button>
                  </form>

                  <p className="auth-switch">
                    <button type="button" className="auth-link" onClick={() => openAuthPage('login')} style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}>
                      <ArrowLeft size={15} /> Back to Login
                    </button>
                  </p>
                </>
              )}

              <div className="auth-security-note">
                <ShieldCheck size={17} style={{ flexShrink: 0, marginTop: '1px' }} />
                <span>Client demo mode: credentials are validated and hashed locally in browser storage; connect your backend API and MySQL database for production.</span>
              </div>
            </section>
          </main>
        </>
      )}

      {/* ================= PROFILE / MY ACCOUNT VIEW ================= */}
      {activeTab === 'profile' && isAuthenticated && (
        <main className="analyze-container">
          <div
            style={{
              width: '72px',
              height: '72px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #2563eb, #1553c7)',
              color: '#ffffff',
              display: 'grid',
              placeItems: 'center',
              margin: '0 auto 14px',
              boxShadow: '0 12px 24px rgba(37, 99, 235, 0.22)'
            }}
          >
            <User size={34} />
          </div>
          <h1 className="analyze-title">
            My <span>Account</span>
          </h1>
          <p className="analyze-subtitle">
            Manage your VTU PYQ Analyzer profile details and session.
          </p>

          <section
            className="report-card"
            style={{
              maxWidth: '580px',
              margin: '0 auto',
              textAlign: 'left'
            }}
          >
            <div style={{ display: 'grid', gap: '16px' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  padding: '14px 16px',
                  borderRadius: '12px',
                  background: '#f8fbff',
                  border: '1px solid #dbeafe'
                }}
              >
                <User size={20} color="#1d63dc" />
                <div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>
                    Full Name
                  </div>
                  <div style={{ fontSize: '1rem', color: '#0f294a', fontWeight: 700 }}>
                    {currentUser?.name || 'Student'}
                  </div>
                </div>
              </div>

              {currentUser?.usn && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '14px',
                    padding: '14px 16px',
                    borderRadius: '12px',
                    background: '#f8fbff',
                    border: '1px solid #dbeafe'
                  }}
                >
                  <IdCard size={20} color="#1d63dc" />
                  <div>
                    <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>
                      VTU USN
                    </div>
                    <div style={{ fontSize: '1rem', color: '#0f294a', fontWeight: 700 }}>
                      {currentUser.usn}
                    </div>
                  </div>
                </div>
              )}

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  padding: '14px 16px',
                  borderRadius: '12px',
                  background: '#f8fbff',
                  border: '1px solid #dbeafe'
                }}
              >
                <Mail size={20} color="#1d63dc" />
                <div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>
                    Email ID
                  </div>
                  <div style={{ fontSize: '1rem', color: '#0f294a', fontWeight: 700 }}>
                    {currentUser?.email || '-'}
                  </div>
                </div>
              </div>

              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '14px',
                  padding: '14px 16px',
                  borderRadius: '12px',
                  background: '#f8fbff',
                  border: '1px solid #dbeafe'
                }}
              >
                <Phone size={20} color="#1d63dc" />
                <div>
                  <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>
                    Phone Number
                  </div>
                  <div style={{ fontSize: '1rem', color: '#0f294a', fontWeight: 700 }}>
                    {currentUser?.phone || '-'}
                  </div>
                </div>
              </div>
            </div>

            <div className="action-row" style={{ marginTop: '24px', justifyContent: 'space-between' }}>
              <button
                type="button"
                className="btn-primary"
                onClick={() => goToTab('analyze')}
              >
                Start Analyzing <ArrowRight size={18} />
              </button>

              <button
                type="button"
                className="btn-secondary"
                onClick={handleLogout}
                style={{ color: '#b91c1c', borderColor: '#fecaca', background: '#fef2f2' }}
              >
                <LogOut size={16} /> Logout
              </button>
            </div>
          </section>
        </main>
      )}

      {/* ================= HOME VIEW ================= */}
      {activeTab === 'home' && (
        <>
          <main className="hero-container">
            <div>
              <h1 className="hero-title">
                Prepare Smarter with <br />
                <span>VTU Previous-Year</span> <br />
                Question Papers
              </h1>
              <p className="hero-subtitle">
                Department-wise & semester-wise VTU 2022 Scheme syllabus topic
                trends, repeated questions, and exam focus from 1st to 8th
                semester.
              </p>

              <div className="cta-wrapper">
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => goToTab('analyze')}
                >
                  Start Analyzing <ArrowRight size={18} />
                </button>
                <div className="spark-lines">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>

            <div className="laptop-wrapper">
              <div className="laptop-screen">
                <div className="chart-box">
                  <div className="chart-title">Topic Trends</div>
                  <div className="bars-container">
                    <div className="bar" style={{ height: '35%' }}></div>
                    <div className="bar" style={{ height: '48%' }}></div>
                    <div className="bar" style={{ height: '62%' }}></div>
                    <div className="bar" style={{ height: '55%' }}></div>
                    <div className="bar" style={{ height: '80%' }}></div>
                    <div className="bar" style={{ height: '95%' }}></div>
                  </div>
                </div>

                <div className="checklist-box">
                  <button
                    type="button"
                    className="check-item"
                    onClick={() => goToTab('analyze')}
                  >
                    <div className="check-icon">
                      <Check size={14} strokeWidth={3} />
                    </div>
                    <span>Extra Practice Questions</span>
                  </button>
                  <button
                    type="button"
                    className="check-item"
                    onClick={() => goToTab('features')}
                  >
                    <div className="check-icon">
                      <Check size={14} strokeWidth={3} />
                    </div>
                    <span>Important Topics</span>
                  </button>
                  <button
                    type="button"
                    className="check-item"
                    onClick={() => goToTab('how-it-works')}
                  >
                    <div className="check-icon">
                      <Check size={14} strokeWidth={3} />
                    </div>
                    <span>Year-wise Analysis</span>
                  </button>
                </div>
              </div>
              <div className="laptop-base"></div>
            </div>
          </main>

          <section className="stats-bar">
            <button
              type="button"
              className="stat-item"
              onClick={() => goToTab('how-it-works')}
            >
              <FolderOpen size={30} color="#1d63dc" />
              <div className="stat-text">
                <h4>1st–8th Sem</h4>
                <p>All B.E. Branches</p>
              </div>
            </button>

            <div className="stat-divider"></div>

            <button
              type="button"
              className="stat-item"
              onClick={() => goToTab('features')}
            >
              <Users size={30} color="#1d63dc" />
              <div className="stat-text">
                <h4>Smart Study</h4>
                <p>VTU 2022 Scheme</p>
              </div>
            </button>

            <div className="stat-divider"></div>

            <button
              type="button"
              className="stat-item"
              onClick={() => goToTab('analyze')}
            >
              <Target size={30} color="#1d63dc" />
              <div className="stat-text">
                <h4>Score Better</h4>
                <p>Exam Focused</p>
              </div>
            </button>
          </section>
        </>
      )}

      {/* ================= ANALYZE PAPER VIEW ================= */}
      {activeTab === 'analyze' && (
        <main className="analyze-container">
          <CloudUpload
            size={44}
            strokeWidth={2.2}
            className="cloud-header-icon"
          />
          <h1 className="analyze-title">
            Analyze Your <span>Question Paper</span>
          </h1>
          <p className="analyze-subtitle">
            Select your B.E. department, VTU scheme, semester (1st–8th), and
            subject to analyze trends or upload a PDF paper.
          </p>

          <div
            className="form-grid-top"
            style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(235px, 1fr))' }}
          >
            <div className="form-card">
              <div className="card-header">
                <div className="card-header-left">
                  <Building2 size={20} className="card-icon" />
                  <span>Select Department (B.E.)</span>
                </div>
              </div>
              <select
                className="custom-select"
                value={department}
                onChange={(e) => handleDepartmentChange(e.target.value)}
              >
                <option value="">Select Department</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-card">
              <div className="card-header">
                <div className="card-header-left">
                  <Layers size={20} className="card-icon" />
                  <span>Select Scheme</span>
                </div>
              </div>
              <select
                className="custom-select"
                value={selectedScheme}
                onChange={(e) => handleSchemeChange(e.target.value)}
              >
                <option value="">Select Scheme</option>
                <option value="2022">2022 Scheme</option>
                <option value="2025">2025 Scheme</option>
              </select>
            </div>

            <div className="form-card">
              <div className="card-header">
                <div className="card-header-left">
                  <GraduationCap size={20} className="card-icon" />
                  <span>Select Semester</span>
                </div>
              </div>
              <select
                className="custom-select"
                value={semester}
                onChange={(e) => handleSemesterChange(e.target.value)}
              >
                <option value="">Select Semester</option>
                {SEMESTERS.map((sem) => (
                  <option key={sem} value={sem}>
                    {sem}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-card">
              <div className="card-header">
                <div className="card-header-left">
                  <BookOpen size={20} className="card-icon" />
                  <span>Select Subject</span>
                </div>
                {semester && (
                  <span className="sem-tag">{semester.replace(' Semester', '')}</span>
                )}
              </div>
              <select
                className="custom-select"
                value={subject}
                disabled={availableSubjects.length === 0}
                onChange={(e) => setSubject(e.target.value)}
              >
                {!department || !selectedScheme || !semester ? (
                  <option value="">Select Department, Scheme & Semester first</option>
                ) : selectedScheme !== '2022' ? (
                  <option value="">No subjects available for this scheme yet</option>
                ) : (
                  <>
                    <option value="">Select Subject</option>
                    {availableSubjects.map((subj) => (
                      <option key={subj} value={subj}>
                        {subj}
                      </option>
                    ))}
                  </>
                )}
              </select>
            </div>
          </div>

          {selectedScheme === '2025' && (
            <div className="form-card" style={{ marginTop: '16px' }}>
              <p style={{ color: '#b45309', margin: 0, lineHeight: 1.5 }}>
                2025 Scheme is selected. The 2025 department-wise and
                semester-wise subject curriculum has not been added to the
                project yet. Please select 2022 Scheme to use the currently
                available subject list and analysis.
              </p>
            </div>
          )}

          <div className="form-grid-upload">
            <div className="form-card">
              <div className="card-header">
                <div className="card-header-left">
                  <Upload size={20} className="card-icon" />
                  <span>Upload Question Paper PDF</span>
                </div>
              </div>
              <label
                className={`upload-zone ${isDragging ? 'drag-active' : ''}`}
                onDragOver={(e) => {
                  e.preventDefault();
                  setIsDragging(true);
                }}
                onDragLeave={() => setIsDragging(false)}
                onDrop={handleDrop}
              >
                <FileText size={24} color="#1d63dc" />
                <p>
                  {selectedFile
                    ? `Selected: ${selectedFile.name}`
                    : 'Drag & drop your VTU PDF here or click to browse'}
                </p>
                <input
                  type="file"
                  accept=".pdf"
                  hidden
                  onChange={handleFileInputChange}
                />
              </label>
            </div>
          </div>

          <div className="action-row">
            <button
              type="button"
              className="btn-primary"
              onClick={handleAnalyzeSubmit}
              disabled={!canAnalyze}
            >
              <BarChart2 size={18} /> Analyze Paper <ArrowRight size={18} />
            </button>

            <button
              type="button"
              className="btn-secondary"
              onClick={handleUseSamplePaper}
            >
              <Sparkles size={16} /> Use Sample VTU PDF
            </button>

            {(department || selectedScheme || semester || subject || selectedFile || reportData) && (
              <button
                type="button"
                className="btn-secondary"
                onClick={handleResetAnalysis}
              >
                <RotateCcw size={16} /> Clear
              </button>
            )}
          </div>
        </main>
      )}

      {/* ================= ANALYSIS RESULTS PAGE ================= */}
      {activeTab === 'results' && reportData && (
        <main className="analyze-container">
          <CloudUpload size={40} strokeWidth={2.2} className="cloud-header-icon" />
          <h1 className="analyze-title">
            Question Paper <span>Results</span>
          </h1>
          <p className="analyze-subtitle">
            View the topic analysis and repeated questions for your selected VTU paper.
          </p>

          <section className="report-card" style={{ marginBottom: '22px' }}>
            <div className="report-header">
              <div>
                <h3>{reportData.subject}</h3>
                <p style={{ fontSize: '0.84rem', color: '#475569', marginTop: '4px' }}>
                  VTU {reportData.scheme} Scheme • {reportData.department} •{' '}
                  {reportData.semester} • Source: {reportData.sourceLabel}
                </p>
              </div>
            </div>

            <div className="action-row" style={{ justifyContent: 'flex-start', marginTop: '18px' }}>
              <button
                type="button"
                className={resultSection === 'analysis' ? 'btn-primary' : 'btn-secondary'}
                onClick={() => setResultSection('analysis')}
              >
                <BarChart2 size={18} /> Analysis
              </button>
              <button
                type="button"
                className={resultSection === 'repeated' ? 'btn-primary' : 'btn-secondary'}
                onClick={() => setResultSection('repeated')}
              >
                <Sparkles size={17} /> Extra Practice Questions
              </button>
            </div>
          </section>

          {resultSection === 'analysis' && (
            <section className="report-card">
              <div className="report-header">
                <div>
                  <h3>{reportData.subject} — Topic & Trend Breakdown</h3>
                  <p style={{ fontSize: '0.84rem', color: '#475569', marginTop: '4px' }}>
                    High-priority syllabus topics based on the available exam-frequency data.
                  </p>
                </div>
                <span className="report-badge">
                  High-Priority Syllabus Weightage ({reportData.topics.length} Topics)
                </span>
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
                  gap: '28px',
                  alignItems: 'center',
                  marginTop: '18px'
                }}
              >
                <div>
                  {reportData.topics.map((item) => (
                    <div key={item.topic} className="topic-row">
                      <div className="topic-meta">
                        <span>{item.topic}</span>
                        <span>{item.weight}% weightage ({item.repeated})</span>
                      </div>
                      <div className="progress-track">
                        <div className="progress-fill" style={{ width: `${item.weight}%` }}></div>
                      </div>
                    </div>
                  ))}
                </div>

                <div
                  style={{
                    background: '#f8fbff',
                    border: '1px solid #dbeafe',
                    borderRadius: '14px',
                    padding: '16px 12px 12px',
                    minWidth: 0
                  }}
                >
                  <h4 style={{ margin: '0 0 8px', color: '#12345a', fontSize: '0.98rem' }}>
                    Topic Weightage Graph
                  </h4>
                  <p style={{ margin: '0 0 8px', color: '#64748b', fontSize: '0.76rem' }}>
                    Exam frequency weightage (%)
                  </p>
                  <svg
                    viewBox="0 0 360 230"
                    role="img"
                    aria-label="Bar graph showing the weightage of each analyzed topic"
                    style={{ display: 'block', width: '100%', height: 'auto', overflow: 'visible' }}
                  >
                    {[0, 25, 50, 75, 100].map((tick) => {
                      const y = 190 - (tick / 100) * 160;
                      return (
                        <g key={tick}>
                          <line x1="38" y1={y} x2="348" y2={y} stroke="#dbe5f1" strokeDasharray="4 4" />
                          <text x="30" y={y + 4} textAnchor="end" fontSize="10" fill="#64748b">{tick}</text>
                        </g>
                      );
                    })}
                    {reportData.topics.map((item, index) => {
                      const barWidth = Math.min(30, 230 / Math.max(reportData.topics.length, 1));
                      const gap = 310 / Math.max(reportData.topics.length, 1);
                      const x = 44 + index * gap + (gap - barWidth) / 2;
                      const barHeight = Math.max(0, (Number(item.weight) / 100) * 160);
                      const y = 190 - barHeight;
                      return (
                        <g key={item.topic}>
                          <rect
                            x={x}
                            y={y}
                            width={barWidth}
                            height={barHeight}
                            rx="5"
                            fill="#2563eb"
                          />
                          <text
                            x={x + barWidth / 2}
                            y={Math.max(18, y - 6)}
                            textAnchor="middle"
                            fontSize="10"
                            fontWeight="600"
                            fill="#1e3a8a"
                          >
                            {item.weight}%
                          </text>
                          <text
                            x={x + barWidth / 2}
                            y="207"
                            textAnchor="middle"
                            fontSize="10"
                            fill="#475569"
                          >
                            T{index + 1}
                          </text>
                        </g>
                      );
                    })}
                    <line x1="38" y1="190" x2="348" y2="190" stroke="#94a3b8" />
                  </svg>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 12px', marginTop: '2px' }}>
                    {reportData.topics.map((item, index) => (
                      <span
                        key={item.topic}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.7rem', color: '#475569' }}
                        title={item.topic}
                      >
                        <span style={{ width: '7px', height: '7px', borderRadius: '2px', background: '#2563eb', flexShrink: 0 }} />
                        T{index + 1}: {item.topic}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </section>
          )}

          {resultSection === 'repeated' && (
            <section className="practice-card">
              <div className="practice-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <HelpCircle size={20} color="#1d63dc" />
                  <h3>Extra Practice Questions</h3>
                </div>
                <span className="report-badge">Based on Past VTU Exam Frequency</span>
              </div>

              <div className="practice-list">
                {reportData.questions.map((qItem, idx) => (
                  <div key={idx} className="practice-item">
                    <div>
                      <div className="practice-q">
                        Q{idx + 1}. {qItem.question}
                      </div>
                      <div className="practice-sub">
                        {qItem.module} • Seen in: {qItem.years}
                      </div>
                    </div>
                    <span className="freq-pill">Asked {qItem.askedCount} times</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          <div className="action-row" style={{ marginTop: '22px' }}>
            <button type="button" className="btn-secondary" onClick={() => goToTab('analyze')}>
              <RotateCcw size={16} /> Analyze Another Paper
            </button>
          </div>
        </main>
      )}

      {activeTab === 'results' && !reportData && (
        <main className="analyze-container">
          <h1 className="analyze-title">No <span>Results Yet</span></h1>
          <p className="analyze-subtitle">Analyze a question paper first to view its results.</p>
          <button type="button" className="btn-primary" onClick={() => goToTab('analyze')}>
            Go to Analyzer <ArrowRight size={18} />
          </button>
        </main>
      )}

      {/* ================= FEATURES VIEW ================= */}
      {activeTab === 'features' && (
        <main className="analyze-container">
          <h1 className="analyze-title">
            Platform <span>Features</span>
          </h1>
          <p className="analyze-subtitle">
            Complete VTU B.E. coverage across CSE, ISE, AI/ML, ECE, EEE,
            Mechanical, and Civil from 1st to 8th semester.
          </p>

          <div className="info-grid">
            <div className="info-card">
              <Building2 size={26} color="#1d63dc" />
              <h3>Branch & Semester Filtering</h3>
              <p>
                Pick any B.E. department and semester (1st–8th) to automatically
                load exact VTU 2022 scheme subject codes and titles.
              </p>
            </div>
            <div className="info-card">
              <BarChart2 size={26} color="#1d63dc" />
              <h3>High-Priority Syllabus Weightage</h3>
              <p>
                Highlights top syllabus modules and repetition percentage so you
                focus on high-scoring topics before CIE and SEE.
              </p>
            </div>
            <div className="info-card">
              <CheckCircle2 size={26} color="#1d63dc" />
              <h3>Extra Practice Questions</h3>
              <p>
                Displays frequently repeated VTU questions with exact repetition
                count and previous exam years right below the analysis.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="btn-primary"
            onClick={() => goToTab('analyze')}
          >
            Go to Paper Analyzer <ArrowRight size={18} />
          </button>
        </main>
      )}

      {/* ================= HOW IT WORKS VIEW ================= */}
      {activeTab === 'how-it-works' && (
        <main className="analyze-container">
          <h1 className="analyze-title">
            How It <span>Works</span>
          </h1>
          <p className="analyze-subtitle">
            Three quick steps from branch & semester selection to focused VTU
            exam revision.
          </p>

          <div className="info-grid">
            <div className="info-card">
              <Building2 size={26} color="#1d63dc" />
              <h3>1. Select B.E. Department & Semester</h3>
              <p>
                Choose your engineering branch and semester (1st to 8th); the
                subject list updates instantly for that semester.
              </p>
            </div>
            <div className="info-card">
              <Upload size={26} color="#1d63dc" />
              <h3>2. Upload or Load Sample VTU PDF</h3>
              <p>
                Drop your question paper PDF or click Use Sample VTU PDF to run
                the topic trend analysis right away.
              </p>
            </div>
            <div className="info-card">
              <Layers size={26} color="#1d63dc" />
              <h3>3. Revise Priority Topics & Questions</h3>
              <p>
                Review the 6-topic weightage bars and extra practice questions
                with past exam frequency counts.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="btn-primary"
            onClick={() => goToTab('analyze')}
          >
            Start Analyzing Now <ArrowRight size={18} />
          </button>
        </main>
      )}

      {/* ================= ABOUT VIEW ================= */}
      {activeTab === 'about' && (
        <main className="analyze-container">
          <h1 className="analyze-title">
            About <span>VTU PYQ Analyzer</span>
          </h1>
          <p className="analyze-subtitle">
            A structured B.E. exam preparation companion built around the VTU
            2022 Choice Based Credit System (CBCS) curriculum.
          </p>

          <div className="info-card" style={{ marginBottom: '24px' }}>
            <h3>All B.E. Branches, 1st to 8th Semester</h3>
            <p>
              VTU PYQ Analyzer organizes syllabus subjects by department and
              semester, helping students identify recurring exam topics and
              likely questions efficiently.
            </p>
          </div>

          <button
            type="button"
            className="btn-primary"
            onClick={() => goToTab('analyze')}
          >
            Open Analyzer <ArrowRight size={18} />
          </button>
        </main>
      )}

      {/* Bottom Official Blue Waves */}
      <svg
        className="bottom-waves"
        viewBox="0 0 1440 220"
        preserveAspectRatio="none"
      >
        <path
          fill="#93c5fd"
          fillOpacity="0.45"
          d="M0,120 C320,210 520,40 920,130 C1180,185 1320,90 1440,70 L1440,220 L0,220 Z"
        />
        <path
          fill="#2563eb"
          fillOpacity="0.85"
          d="M0,165 C280,230 580,110 980,175 C1210,210 1350,130 1440,110 L1440,220 L0,220 Z"
        />
      </svg>
    </div>
  );
}