import React, { useState, useMemo } from 'react';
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
<<<<<<< HEAD
  LogOut
=======
  LogOut,
  IdCard,
  KeyRound,
  ArrowLeft,
  Search,
  Copy,
  Download,
  Printer,
  Filter
>>>>>>> 38978150d346b42dd45c0f323e665fa8cb341fd6
} from 'lucide-react';
import './index.css';

// Optional Backend API base URL (leave empty to use local encrypted browser storage until backend is deployed)
const API_BASE_URL = '';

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

const USERS_STORAGE_KEY = 'vtu_pyq_registered_users';
const SESSION_STORAGE_KEY = 'vtu_pyq_current_session';
const ACTIVE_TAB_STORAGE_KEY = 'vtu_pyq_active_tab';
const RESTORABLE_TABS = ['home', 'analyze', 'features', 'how-it-works', 'about', 'profile'];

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

<<<<<<< HEAD
// Subject-specific deep analysis generator (handles every VTU subject across 1st–8th Sem)
function buildSubjectAnalysis(department, semester, subject) {
=======
/**
 * Extracts readable text tokens & question lines from an uploaded PDF file in-browser
 * without external binary dependencies, supporting uncompressed and Flate-compressed streams.
 */
async function extractTextFromPdfFile(file) {
  if (!file || file.isSample || typeof file.arrayBuffer !== 'function') {
    return { extractedText: '', extractedQuestions: [], pageEstimate: 0 };
  }

  try {
    const buffer = await file.arrayBuffer();
    const bytes = new Uint8Array(buffer);
    const rawLatin = new TextDecoder('latin1').decode(bytes);
    const pageMatches = rawLatin.match(/\/Type\s*\/Page\b/g);
    const pageEstimate = pageMatches ? pageMatches.length : 1;

    const chunks = [];

    // 1. Collect literal strings inside PDF text objects: ( ... ) Tj / TJ
    const literalRegex = /\(([^()\\]{3,160})\)\s*(?:Tj|'|")/g;
    let match;
    while ((match = literalRegex.exec(rawLatin)) !== null) {
      const cleaned = match[1].replace(/[^\x20-\x7E]/g, ' ').replace(/\s+/g, ' ').trim();
      if (cleaned.length >= 3 && /[A-Za-z]{2,}/.test(cleaned)) {
        chunks.push(cleaned);
      }
      if (chunks.length > 500) break;
    }

    // 2. Decompress FlateDecode streams if browser supports DecompressionStream
    if (typeof DecompressionStream !== 'undefined') {
      const streamRegex = /stream\r?\n([\s\S]*?)\r?\nendstream/g;
      let streamMatch;
      let streamCount = 0;
      while ((streamMatch = streamRegex.exec(rawLatin)) !== null && streamCount < 18) {
        streamCount += 1;
        const streamBody = streamMatch[1];
        const streamBytes = new Uint8Array(streamBody.length);
        for (let i = 0; i < streamBody.length; i += 1) {
          streamBytes[i] = streamBody.charCodeAt(i) & 0xff;
        }
        try {
          const ds = new DecompressionStream('deflate');
          const writer = ds.writable.getWriter();
          writer.write(streamBytes);
          writer.close();
          const decompressedBuf = await new Response(ds.readable).arrayBuffer();
          const textBlock = new TextDecoder('latin1').decode(decompressedBuf);

          const innerLiterals = /\(([^()\\]{3,160})\)/g;
          let innerMatch;
          while ((innerMatch = innerLiterals.exec(textBlock)) !== null) {
            const clean = innerMatch[1].replace(/[^\x20-\x7E]/g, ' ').replace(/\s+/g, ' ').trim();
            if (clean.length >= 3 && /[A-Za-z]{2,}/.test(clean)) {
              chunks.push(clean);
            }
          }
        } catch {
          // Skip non-deflate or image streams
        }
      }
    }

    const combined = chunks.join(' ').replace(/\s+/g, ' ').trim();

    // Extract candidate exam question sentences if present in PDF text
    const questionCandidates = [];
    const qPattern = /(?:Q\.?\s*\d+[a-c]?|\b[1-9][0]?\s*[a-c]\b)[.)\s]+([A-Z][^?.!]{18,180}[?.])/g;
    let qMatch;
    while ((qMatch = qPattern.exec(combined)) !== null && questionCandidates.length < 5) {
      const qText = qMatch[1].trim();
      if (!questionCandidates.includes(qText)) {
        questionCandidates.push(qText);
      }
    }

    return {
      extractedText: combined,
      extractedQuestions: questionCandidates,
      pageEstimate
    };
  } catch {
    return { extractedText: '', extractedQuestions: [], pageEstimate: 0 };
  }
}

function buildSubjectAnalysis(department, semester, subject, pdfExtraction = null) {
>>>>>>> 38978150d346b42dd45c0f323e665fa8cb341fd6
  const lower = subject.toLowerCase();
  const pdfLower = (pdfExtraction?.extractedText || '').toLowerCase();
  const hasRealPdfText = pdfLower.length > 40;

  let baseResult;

  if (lower.includes('mathematics') || lower.includes('discrete') || lower.includes('linear algebra')) {
    baseResult = {
      topics: [
        { module: 'Module 1', topic: 'Eigenvalues, Eigenvectors & Matrix Diagonalization', marks: '16–20 Marks', weight: 92, repeated: '6 of last 7 exams', keywords: ['eigen', 'matrix', 'diagonal', 'cayley'] },
        { module: 'Module 2', topic: 'Partial Derivatives, Jacobian & Taylor Series', marks: '14–16 Marks', weight: 88, repeated: '6 of last 7 exams', keywords: ['jacobian', 'taylor', 'partial', 'maxima'] },
        { module: 'Module 3', topic: 'Higher-Order Linear Differential Equations', marks: '14–16 Marks', weight: 85, repeated: '5 of last 7 exams', keywords: ['differential', 'cauchy', 'legendre', 'variation'] },
        { module: 'Module 4', topic: 'Numerical Methods (Newton-Raphson, Runge-Kutta, Simpson)', marks: '16–20 Marks', weight: 84, repeated: '6 of last 7 exams', keywords: ['runge', 'newton', 'simpson', 'euler', 'numerical'] },
        { module: 'Module 5', topic: 'Probability Distributions & Statistical Inference', marks: '14–16 Marks', weight: 79, repeated: '5 of last 7 exams', keywords: ['poisson', 'normal', 'probability', 'distribution', 'hypothesis'] }
      ],
      questions: [
        {
          question: 'Find eigenvalues and corresponding eigenvectors of a 3x3 matrix and reduce to diagonal form.',
          module: 'Module 1',
          marks: '8–10 Marks',
          askedCount: 6,
          years: '2021, 2022, 2023, 2024, 2025'
        },
        {
          question: 'Evaluate Jacobian of implicit/composite functions and test functional dependence.',
          module: 'Module 2',
          marks: '8 Marks',
          askedCount: 5,
          years: '2021, 2023, 2024, 2025'
        },
        {
          question: 'Solve dy/dx using Runge-Kutta 4th order method and Predictor-Corrector formula.',
          module: 'Module 4',
          marks: '8–10 Marks',
          askedCount: 5,
          years: '2022, 2023, 2024, 2025'
        },
        {
          question: 'Fit a Poisson / Normal distribution to given frequency data and test goodness of fit.',
          module: 'Module 5',
          marks: '8 Marks',
          askedCount: 4,
          years: '2022, 2023, 2025'
        }
      ]
    };
  } else if (lower.includes('programming using c') || lower.includes('python') || lower.includes('data structures') || lower.includes('java') || lower.includes('algorithms')) {
    baseResult = {
      topics: [
        { module: 'Module 1', topic: 'Pointers, Dynamic Memory & Asymptotic Complexity (Big-O)', marks: '14–18 Marks', weight: 91, repeated: '7 of last 7 exams', keywords: ['pointer', 'malloc', 'complexity', 'asymptotic', 'recursion'] },
        { module: 'Module 2', topic: 'Stacks, Queues, Linked Lists & Expression Conversion', marks: '16–20 Marks', weight: 88, repeated: '6 of last 7 exams', keywords: ['stack', 'queue', 'linked list', 'postfix', 'infix'] },
        { module: 'Module 3', topic: 'Trees (BST, AVL, B-Trees) & Heap Traversals', marks: '16–20 Marks', weight: 93, repeated: '6 of last 7 exams', keywords: ['tree', 'bst', 'avl', 'traversal', 'heap'] },
        { module: 'Module 4', topic: 'Graph Traversals (BFS/DFS), Dijkstra & MST Algorithms', marks: '14–18 Marks', weight: 85, repeated: '5 of last 7 exams', keywords: ['graph', 'dijkstra', 'kruskal', 'prim', 'bfs', 'dfs'] },
        { module: 'Module 5', topic: 'Dynamic Programming, Greedy, Backtracking & Hashing', marks: '14–16 Marks', weight: 82, repeated: '5 of last 7 exams', keywords: ['dynamic', 'greedy', 'backtracking', 'hashing', 'knapsack'] }
      ],
      questions: [
        {
          question: 'Write an algorithm/program for Binary Search Tree insertion, deletion, and Inorder/Preorder/Postorder traversals.',
          module: 'Module 3',
          marks: '8–10 Marks',
          askedCount: 6,
          years: '2021, 2022, 2023, 2024, 2025'
        },
        {
          question: 'Convert an infix expression to postfix using stack and evaluate the postfix expression step-by-step.',
          module: 'Module 2',
          marks: '8 Marks',
          askedCount: 6,
          years: '2021, 2022, 2023, 2024, 2025'
        },
        {
          question: 'Trace Dijkstra’s shortest path or Kruskal’s MST algorithm on a weighted connected graph.',
          module: 'Module 4',
          marks: '8–10 Marks',
          askedCount: 5,
          years: '2022, 2023, 2024, 2025'
        },
        {
          question: 'Explain time and space complexity cases (Best, Average, Worst) with recurrence relation solving.',
          module: 'Module 1',
          marks: '6–8 Marks',
          askedCount: 4,
          years: '2021, 2023, 2025'
        }
      ]
    };
  } else if (lower.includes('database') || lower.includes('software engineering') || lower.includes('computer networks') || lower.includes('operating systems')) {
    baseResult = {
      topics: [
        { module: 'Module 1', topic: 'Core Architecture, System Models & ER / OSI Foundations', marks: '14–16 Marks', weight: 87, repeated: '6 of last 7 exams', keywords: ['architecture', 'osi', 'er diagram', 'model', 'kernel'] },
        { module: 'Module 2', topic: 'Process Scheduling / Agile vs Waterfall & Subnetting', marks: '16–18 Marks', weight: 89, repeated: '6 of last 7 exams', keywords: ['scheduling', 'agile', 'subnet', 'ip', 'cocomo'] },
        { module: 'Module 3', topic: 'Normalization (1NF–BCNF) / Deadlocks & Routing Protocols', marks: '18–20 Marks', weight: 94, repeated: '7 of last 7 exams', keywords: ['normalization', 'bcnf', 'deadlock', 'banker', 'routing', 'sql'] },
        { module: 'Module 4', topic: 'Transactions (ACID, 2PL) / Memory Paging & TCP Congestion', marks: '16–18 Marks', weight: 86, repeated: '5 of last 7 exams', keywords: ['acid', 'transaction', 'paging', 'virtual memory', 'tcp', 'congestion'] },
        { module: 'Module 5', topic: 'Indexing, NoSQL / Testing Strategies & Application Protocols', marks: '12–16 Marks', weight: 79, repeated: '5 of last 7 exams', keywords: ['testing', 'dns', 'http', 'indexing', 'security'] }
      ],
      questions: [
        {
          question: 'Explain 1NF, 2NF, 3NF, and BCNF normalization / Process Scheduling algorithms with step-by-step numerical trace.',
          module: 'Module 3',
          marks: '10 Marks',
          askedCount: 7,
          years: '2020, 2021, 2022, 2023, 2024, 2025'
        },
        {
          question: 'Explain TCP congestion control phases (Slow Start, Congestion Avoidance) / ACID properties & 2PL protocol.',
          module: 'Module 4',
          marks: '8–10 Marks',
          askedCount: 5,
          years: '2021, 2022, 2023, 2024, 2025'
        },
        {
          question: 'Compare Agile Scrum vs Waterfall models / IPv4 Subnetting numerical problem with host range.',
          module: 'Module 2',
          marks: '8 Marks',
          askedCount: 5,
          years: '2021, 2023, 2024, 2025'
        },
        {
          question: 'Explain Banker’s deadlock avoidance algorithm / Black-box vs White-box testing techniques.',
          module: 'Module 5',
          marks: '8 Marks',
          askedCount: 4,
          years: '2022, 2023, 2025'
        }
      ]
    };
  } else if (lower.includes('internship') || lower.includes('seminar') || lower.includes('project')) {
    baseResult = {
      topics: [
        { module: 'Module 1', topic: 'Problem Formulation, Literature Survey & IEEE Base Paper Review', marks: '20 Marks', weight: 95, repeated: 'Mandatory Rubric', keywords: ['literature', 'ieee', 'problem'] },
        { module: 'Module 2', topic: 'System Architecture, Methodology & Implementation Pipeline', marks: '25 Marks', weight: 92, repeated: 'Mandatory Rubric', keywords: ['architecture', 'methodology', 'design'] },
        { module: 'Module 3', topic: 'Experimental Results, Dataset Metrics & Comparative Evaluation', marks: '25 Marks', weight: 88, repeated: 'Mandatory Rubric', keywords: ['result', 'dataset', 'accuracy'] },
        { module: 'Module 4', topic: 'Technical Report Formatting (LaTeX/IEEE) & Plagiarism Check', marks: '15 Marks', weight: 82, repeated: 'Mandatory Rubric', keywords: ['report', 'plagiarism', 'latex'] },
        { module: 'Module 5', topic: 'Viva-Voce Defense, Limitations & Future Enhancement Scope', marks: '15 Marks', weight: 80, repeated: 'Mandatory Rubric', keywords: ['viva', 'future', 'conclusion'] }
      ],
      questions: [
        {
          question: 'What gap did you identify in existing IEEE literature and how does your proposed architecture improve accuracy/efficiency?',
          module: 'Module 1',
          marks: 'Viva Rubric',
          askedCount: 7,
          years: 'Every VTU Final-Year Evaluation'
        },
        {
          question: 'Explain your system block diagram, dataset/input parameters, and validation metrics used.',
          module: 'Module 2',
          marks: 'Viva Rubric',
          askedCount: 6,
          years: 'Every VTU Final-Year Evaluation'
        },
        {
          question: 'What real-world engineering constraints, scalability limits, and future enhancements apply to your work?',
          module: 'Module 5',
          marks: 'Viva Rubric',
          askedCount: 5,
          years: 'Every VTU Final-Year Evaluation'
        },
        {
          question: 'Summarize the tools, standards, and workflows practiced during your 8th-semester internship.',
          module: 'Module 4',
          marks: 'Viva Rubric',
          askedCount: 5,
          years: 'Every VTU Final-Year Evaluation'
        }
      ]
    };
  } else {
    const cleanTitle = subject.includes(' - ') ? subject.split(' - ')[1] : subject;
    baseResult = {
      topics: [
        { module: 'Module 1', topic: `${cleanTitle}: Fundamental Laws, Governing Equations & Derivations`, marks: '16–20 Marks', weight: 92, repeated: '6 of last 7 exams', keywords: ['derive', 'law', 'equation', 'principle'] },
        { module: 'Module 2', topic: 'Core System Architecture & Block / Schematic Analysis', marks: '14–18 Marks', weight: 88, repeated: '6 of last 7 exams', keywords: ['block', 'diagram', 'working', 'circuit'] },
        { module: 'Module 3', topic: 'Analytical Design & Standard VTU Numerical Problems', marks: '16–20 Marks', weight: 85, repeated: '5 of last 7 exams', keywords: ['calculate', 'determine', 'design', 'find'] },
        { module: 'Module 4', topic: 'Performance Characteristics, Efficiency & Testing Standards', marks: '14–16 Marks', weight: 80, repeated: '5 of last 7 exams', keywords: ['efficiency', 'characteristics', 'testing', 'performance'] },
        { module: 'Module 5', topic: `Comparative Methods & Modern Applications (${department.split(' ')[0]})`, marks: '12–16 Marks', weight: 76, repeated: '4 of last 7 exams', keywords: ['compare', 'applications', 'advantages', 'modern'] }
      ],
      questions: [
        {
          question: `Derive the fundamental governing equation for ${cleanTitle} and state all underlying assumptions clearly.`,
          module: 'Module 1',
          marks: '8–10 Marks',
          askedCount: 6,
          years: '2021, 2022, 2023, 2024, 2025'
        },
        {
          question: `Explain the working principle and neat labeled block/schematic diagram of the primary system in ${cleanTitle}.`,
          module: 'Module 2',
          marks: '8 Marks',
          askedCount: 5,
          years: '2021, 2023, 2024, 2025'
        },
        {
          question: `Solve a standard VTU design/evaluation numerical problem from Module 3 of ${cleanTitle}.`,
          module: 'Module 3',
          marks: '8–10 Marks',
          askedCount: 5,
          years: '2022, 2023, 2024, 2025'
        },
        {
          question: `Compare conventional vs modern techniques in ${cleanTitle} with advantages, drawbacks, and real-world applications.`,
          module: 'Module 5',
          marks: '6–8 Marks',
          askedCount: 4,
          years: '2022, 2024, 2025'
        }
      ]
    };
  }

<<<<<<< HEAD
  // General VTU Core Engineering Subject Template (ECE / EEE / Mech / Civil / Physics / Chemistry / Electives)
  const cleanTitle = subject.includes(' - ') ? subject.split(' - ')[1] : subject;
=======
  // Boost topic weightages based on actual keywords found in the uploaded PDF
  const adjustedTopics = baseResult.topics.map((item) => {
    if (!hasRealPdfText) {
      return { ...item, pdfMatched: false };
    }
    const hits = (item.keywords || []).filter((kw) => pdfLower.includes(kw)).length;
    const boostedWeight = Math.min(98, item.weight + hits * 3);
    return {
      ...item,
      weight: boostedWeight,
      pdfMatched: hits > 0,
      repeated: hits > 0 ? `Detected in uploaded PDF + ${item.repeated}` : item.repeated
    };
  });

  // Prepend real questions extracted directly from the uploaded PDF if detected
  const extractedQs = (pdfExtraction?.extractedQuestions || []).map((qText, idx) => ({
    question: qText,
    module: `Module ${(idx % 5) + 1}`,
    marks: '8–10 Marks',
    askedCount: 1,
    years: 'Uploaded PDF Paper',
    fromUploadedPdf: true
  }));

>>>>>>> 38978150d346b42dd45c0f323e665fa8cb341fd6
  return {
    topics: adjustedTopics,
    questions: [...extractedQs, ...baseResult.questions],
    hasRealPdfText,
    pageEstimate: pdfExtraction?.pageEstimate || 0
  };
}

export default function App() {
  // Restore persisted session so browser refresh keeps the user logged in on their current page
  const [currentUser, setCurrentUser] = useState(() => getSavedSession());
  const isAuthenticated = Boolean(currentUser);

  const [activeTab, setActiveTab] = useState(() => getSavedTab(Boolean(getSavedSession())));
  const [selectedScheme, setSelectedScheme] = useState('2022');

  const [department, setDepartment] = useState(DEPARTMENTS[0]);
  const [semester, setSemester] = useState('1st Semester');
  const [subject, setSubject] = useState(
    VTU_CURRICULUM[DEPARTMENTS[0]]['1st Semester'][0]
  );
  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [resultSection, setResultSection] = useState('analysis');

<<<<<<< HEAD
  // Frontend authentication form state.
=======
  // Results interactive filters & copy feedback
  const [topicModuleFilter, setTopicModuleFilter] = useState('ALL');
  const [questionModuleFilter, setQuestionModuleFilter] = useState('ALL');
  const [questionSearch, setQuestionSearch] = useState('');
  const [copiedQuestionIdx, setCopiedQuestionIdx] = useState(null);

>>>>>>> 38978150d346b42dd45c0f323e665fa8cb341fd6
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

  const handleRegister = async (event) => {
    event.preventDefault();
    setAuthMessage('');
    setAuthError('');

    const form = new FormData(event.currentTarget);
    const name = String(form.get('fullName') || '').trim();
    const phone = String(form.get('phone') || '').trim();
    const email = String(form.get('email') || '').trim().toLowerCase();
    const password = String(form.get('password') || '');
    const confirmPassword = String(form.get('confirmPassword') || '');

    if (!name || !phone || !email || !password || !confirmPassword) {
      setAuthError('Please complete all required fields.');
      return;
    }
    if (!/^\d{10}$/.test(phone)) {
      setAuthError('Enter a valid 10-digit phone number.');
      return;
    }
    if (password.length < 8) {
      setAuthError('Password must contain at least 8 characters.');
      return;
    }
    if (password !== confirmPassword) {
      setAuthError('Password and confirm password do not match.');
      return;
    }

    if (API_BASE_URL) {
      try {
        const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ name, usn, phone, email, password })
        });
        const data = await res.json();
        if (!res.ok) {
          setAuthError(data.message || 'Registration failed. Please try again.');
          return;
        }
        openAuthPage('login', 'Account created successfully! Please login to continue.');
        return;
      } catch {
        setAuthError('Unable to reach authentication server. Please check your connection.');
        return;
      }
    }

    const existingUsers = getRegisteredUsers();
    const emailExists = existingUsers.some((u) => u.email === email);
    const phoneExists = existingUsers.some((u) => u.phone === phone);

    if (emailExists && phoneExists) {
      setAuthError('This email ID and mobile number are already registered. Please login instead.');
      return;
    }
    if (emailExists) {
      setAuthError('An account with this email ID is already registered. Please login instead.');
      return;
    }
    if (phoneExists) {
      setAuthError('An account with this mobile number is already registered. Please login instead.');
      return;
    }

    const updatedUsers = [...existingUsers, { name, phone, email, password }];
    saveRegisteredUsers(updatedUsers);

    // Redirect to login page after successful registration
    openAuthPage('login', 'Account created successfully! Please login with your email and password.');
  };

  const handleLogin = async (event) => {
    event.preventDefault();
    setAuthMessage('');
    setAuthError('');

    const form = new FormData(event.currentTarget);
    const email = String(form.get('email') || '').trim().toLowerCase();
    const password = String(form.get('password') || '');

    if (!email || !password) {
      setAuthError('Enter your email address and password.');
      return;
    }

    if (API_BASE_URL) {
      try {
        const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, password })
        });
        const data = await res.json();
        if (!res.ok) {
          setAuthError(data.message || 'Invalid email or password.');
          return;
        }
        saveSession(data.user);
        saveActiveTab('home');
        setCurrentUser(data.user);
        setActiveTab('home');
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      } catch {
        setAuthError('Unable to reach authentication server. Please check your connection.');
        return;
      }
    }

    const registeredUsers = getRegisteredUsers();
    const matchedUser = registeredUsers.find(
      (u) => u.email === email && u.password === password
    );

    if (!matchedUser) {
      setAuthError('Invalid email or password. Please register first if you do not have an account.');
      return;
    }

    const sessionUser = {
      name: matchedUser.name,
      phone: matchedUser.phone,
      email: matchedUser.email
    };

    saveSession(sessionUser);
    saveActiveTab('home');
    setCurrentUser(sessionUser);
<<<<<<< HEAD
    setAuthMessage(`Welcome back, ${matchedUser.name}!`);
    setTimeout(() => {
      setActiveTab('home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }, 500);
=======
    setAuthMessage('');
    setAuthError('');
    setShowPassword(false);
    setActiveTab('home');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleResetPassword = async (event) => {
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

    if (API_BASE_URL) {
      try {
        const res = await fetch(`${API_BASE_URL}/api/auth/reset-password`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email, usn, newPassword })
        });
        const data = await res.json();
        if (!res.ok) {
          setAuthError(data.message || 'Unable to reset password.');
          return;
        }
        openAuthPage('login', 'Password updated successfully! Please login with your new password.');
        return;
      } catch {
        setAuthError('Unable to reach authentication server. Please check your connection.');
        return;
      }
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
>>>>>>> 38978150d346b42dd45c0f323e665fa8cb341fd6
  };

  const handleLogout = () => {
    saveSession(null);
    saveActiveTab(null);
    setCurrentUser(null);
    openAuthPage('login', 'You have been logged out successfully.');
  };

  // The current subject database contains the VTU 2022 Scheme only.
  // Keep 2025 selectable, but do not show 2022 subjects under that scheme.
  const availableSubjects =
    selectedScheme === '2022'
      ? VTU_CURRICULUM[department]?.[semester] || []
      : [];

  const handleSchemeChange = (newScheme) => {
    setSelectedScheme(newScheme);
    setSubject(newScheme === '2022'
      ? VTU_CURRICULUM[department]?.[semester]?.[0] || ''
      : '');
    setSelectedFile(null);
    setReportData(null);
  };

  const handleDepartmentChange = (newDept) => {
    setDepartment(newDept);
    const nextList = selectedScheme === '2022'
      ? VTU_CURRICULUM[newDept]?.[semester] || []
      : [];
    setSubject(nextList[0] || '');
    setReportData(null);
  };

  const handleSemesterChange = (newSem) => {
    setSemester(newSem);
    const nextList = selectedScheme === '2022'
      ? VTU_CURRICULUM[department]?.[newSem] || []
      : [];
    setSubject(nextList[0] || '');
    setReportData(null);
  };

  const goToTab = (tabName) => {
    const publicTabs = ['login', 'register'];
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
    const codePart = subject.split(' - ')[0].replace(/[^a-zA-Z0-9]+/g, '_');
    const sampleName = `${codePart}_VTU_PYQ_Archive.pdf`;
    setSelectedFile({
      name: sampleName,
      size: 1480240,
      isSample: true
    });
  };

<<<<<<< HEAD
  const handleAnalyzeSubmit = () => {
    // Analysis is enabled only when the selected scheme has mapped subjects.
    if (!subject || availableSubjects.length === 0) return;
=======
  const canAnalyze = Boolean(
    department &&
      selectedScheme === '2022' &&
      semester &&
      subject &&
      availableSubjects.length > 0 &&
      !isAnalyzing
  );

  const handleAnalyzeSubmit = async () => {
    if (!canAnalyze) return;
    setIsAnalyzing(true);
>>>>>>> 38978150d346b42dd45c0f323e665fa8cb341fd6

    try {
      const pdfExtraction = await extractTextFromPdfFile(selectedFile);
      const analysis = buildSubjectAnalysis(department, semester, subject, pdfExtraction);
      const codePart = subject.split(' - ')[0].replace(/[^a-zA-Z0-9]+/g, '_');
      const isUploadedPdf = Boolean(selectedFile && !selectedFile.isSample);
      const sourceLabel = selectedFile
        ? selectedFile.name
        : `${codePart}_VTU_PYQ_Archive.pdf`;

      setReportData({
        scheme: selectedScheme,
        department,
        semester,
        subject,
        sourceLabel,
        isUploadedPdf,
        hasRealPdfText: analysis.hasRealPdfText,
        pageEstimate: analysis.pageEstimate,
        topics: analysis.topics,
        questions: analysis.questions
      });
      setTopicModuleFilter('ALL');
      setQuestionModuleFilter('ALL');
      setQuestionSearch('');
      setCopiedQuestionIdx(null);
      setResultSection('analysis');
      goToTab('results');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleResetAnalysis = () => {
    setSelectedFile(null);
    setReportData(null);
  };

  const filteredTopics = useMemo(() => {
    if (!reportData) return [];
    if (topicModuleFilter === 'ALL') return reportData.topics;
    return reportData.topics.filter((t) => t.module === topicModuleFilter);
  }, [reportData, topicModuleFilter]);

  const filteredQuestions = useMemo(() => {
    if (!reportData) return [];
    const term = questionSearch.trim().toLowerCase();
    return reportData.questions.filter((q) => {
      const matchesModule =
        questionModuleFilter === 'ALL' || q.module === questionModuleFilter;
      const matchesSearch =
        !term ||
        q.question.toLowerCase().includes(term) ||
        q.module.toLowerCase().includes(term) ||
        q.years.toLowerCase().includes(term);
      return matchesModule && matchesSearch;
    });
  }, [reportData, questionModuleFilter, questionSearch]);

  const handleCopyQuestion = async (text, idx) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedQuestionIdx(idx);
      setTimeout(() => setCopiedQuestionIdx(null), 1800);
    } catch {
      // Fallback for restricted clipboard contexts
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedQuestionIdx(idx);
      setTimeout(() => setCopiedQuestionIdx(null), 1800);
    }
  };

  const handleDownloadSummary = () => {
    if (!reportData) return;
    const lines = [
      '====================================================================',
      'VTU PYQ ANALYZER - EXAM REVISION SUMMARY',
      '====================================================================',
      `Subject    : ${reportData.subject}`,
      `Department : ${reportData.department}`,
      `Semester   : ${reportData.semester} (VTU ${reportData.scheme} Scheme)`,
      `Source     : ${reportData.sourceLabel}`,
      `Generated  : ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}`,
      '',
      '--------------------------------------------------------------------',
      '1. MODULE-WISE HIGH-PRIORITY SYLLABUS TOPICS',
      '--------------------------------------------------------------------',
      ...reportData.topics.map(
        (t, i) =>
          `${i + 1}. [${t.module} | ${t.marks}] ${t.topic}\n   Weightage: ${t.weight}% (${t.repeated})`
      ),
      '',
      '--------------------------------------------------------------------',
      '2. FREQUENTLY ASKED & EXTRA PRACTICE QUESTIONS',
      '--------------------------------------------------------------------',
      ...reportData.questions.map(
        (q, i) =>
          `Q${i + 1}. [${q.module} | ${q.marks}] ${q.question}\n    Frequency: Asked ${q.askedCount} time(s) • Seen in: ${q.years}`
      ),
      '===================================================================='
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const codePart = reportData.subject.split(' - ')[0].replace(/[^a-zA-Z0-9]+/g, '_');
    const a = document.createElement('a');
    a.href = url;
    a.download = `${codePart}_VTU_Revision_Summary.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handlePrintReport = () => {
    window.print();
  };

  return (
    <div className="page-wrapper">
      <style>{`
<<<<<<< HEAD
        /* Animated academic-tech theme */
        .page-wrapper {
          position: relative;
          isolation: isolate;
          overflow: hidden;
          background:
            radial-gradient(ellipse at 12% 8%, rgba(96,165,250,.22), transparent 34%),
            radial-gradient(ellipse at 88% 22%, rgba(129,140,248,.19), transparent 32%),
            linear-gradient(135deg, #f7faff 0%, #edf4ff 48%, #f8faff 100%);
        }
        .page-wrapper::before, .page-wrapper::after {
          content: '';
          position: absolute;
          z-index: -1;
          border-radius: 50%;
          pointer-events: none;
          filter: blur(3px);
        }
        .page-wrapper::before {
          width: 440px; height: 440px; top: 110px; left: -230px;
          background: radial-gradient(circle, rgba(59,130,246,.20), rgba(59,130,246,0) 70%);
          animation: ambientDrift 10s ease-in-out infinite alternate;
        }
        .page-wrapper::after {
          width: 520px; height: 520px; right: -270px; bottom: 10px;
          background: radial-gradient(circle, rgba(99,102,241,.17), rgba(99,102,241,0) 70%);
          animation: ambientDrift 13s ease-in-out infinite alternate-reverse;
        }
        @keyframes ambientDrift {
          from { transform: translate3d(0,-18px,0) scale(.92); }
          to { transform: translate3d(42px,34px,0) scale(1.12); }
        }

        /* Home page: entrance, floating dashboard and live chart motion */
        .hero-container > div:first-child { animation: riseIn .9s cubic-bezier(.2,.7,.2,1) both; }
        .hero-title { animation: titleReveal 1s ease both; }
        .hero-subtitle { animation: riseIn .9s .16s both; }
        .laptop-wrapper {
          animation: floatLaptop 4.2s ease-in-out infinite, riseIn 1s .12s both;
          filter: drop-shadow(0 22px 28px rgba(37,99,235,.16));
        }
        .laptop-screen { transition: transform .35s ease, box-shadow .35s ease; }
        .laptop-wrapper:hover .laptop-screen {
          transform: translateY(-7px) rotateY(-2deg);
          box-shadow: 0 24px 55px rgba(37,99,235,.22);
        }
        .bars-container .bar {
          transform-origin: bottom;
          animation: barGrow 1.15s cubic-bezier(.2,.7,.2,1) both, barPulse 2.8s 1.2s ease-in-out infinite;
        }
        .bars-container .bar:nth-child(2) { animation-delay: .08s, 1.28s; }
        .bars-container .bar:nth-child(3) { animation-delay: .16s, 1.36s; }
        .bars-container .bar:nth-child(4) { animation-delay: .24s, 1.44s; }
        .bars-container .bar:nth-child(5) { animation-delay: .32s, 1.52s; }
        .bars-container .bar:nth-child(6) { animation-delay: .4s, 1.6s; }
        .check-item { transition: transform .25s ease, background .25s ease; }
        .check-item:hover { transform: translateX(7px); }
        .stats-bar { animation: riseIn .85s .25s both; backdrop-filter: blur(12px); }
        .stat-item { transition: transform .25s ease, background .25s ease; border-radius: 14px; }
        .stat-item:hover { transform: translateY(-5px); background: rgba(255,255,255,.75); }

        /* Login and registration: continuous motion remains visible after page load */
        .auth-page {
          animation: authEnter .8s cubic-bezier(.2,.7,.2,1) both !important;
          background: rgba(255,255,255,.94) !important;
          backdrop-filter: blur(16px);
          box-shadow: 0 28px 90px rgba(30,64,175,.18) !important;
        }
        .auth-visual {
          background: linear-gradient(125deg,#0b2550 0%,#1557ad 48%,#4388f4 100%) !important;
          background-size: 220% 220% !important;
          animation: authGradient 10s ease-in-out infinite alternate;
          position: relative;
        }
        .auth-visual::before {
          content: '' !important;
          position: absolute !important;
          width: 330px !important; height: 330px !important;
          top: -130px !important; right: -110px !important;
          border: 0 !important;
          border-radius: 50% !important;
          background: radial-gradient(circle,rgba(147,197,253,.34),rgba(96,165,250,.08) 48%,transparent 72%) !important;
          animation: glowDrift 7s ease-in-out infinite alternate !important;
          pointer-events: none;
        }
        .auth-visual::after {
          content: '' !important;
          position: absolute !important;
          width: 250px !important; height: 250px !important;
          right: -90px !important; bottom: -110px !important; top: auto !important;
          border: 1px solid rgba(255,255,255,.26) !important;
          border-radius: 50% !important;
          background: conic-gradient(from 0deg,transparent,rgba(255,255,255,.18),transparent,rgba(255,255,255,.12),transparent) !important;
          animation: orbitSlow 16s linear infinite !important;
          pointer-events: none;
        }
        .auth-brand-mark {
          animation: markFloat 3.4s ease-in-out infinite, markGlow 3.4s ease-in-out infinite;
          box-shadow: 0 12px 32px rgba(255,255,255,.16);
        }
        .auth-visual h2 { animation: riseIn .8s .1s both; }
        .auth-visual p, .auth-benefits { animation: riseIn .85s .22s both; }
        .auth-benefit { transition: transform .25s ease, color .25s ease; }
        .auth-benefit:hover { transform: translateX(6px); }
        .auth-benefit-icon { animation: iconBreathe 3s ease-in-out infinite; }
        .auth-benefit:nth-child(2) .auth-benefit-icon { animation-delay: .5s; }
        .auth-benefit:nth-child(3) .auth-benefit-icon { animation-delay: 1s; }
        .auth-form-panel { animation: formSlide .85s .12s both; }
        .auth-fields .auth-field { animation: fieldReveal .55s ease both; }
        .auth-fields .auth-field:nth-child(2) { animation-delay: .07s; }
        .auth-fields .auth-field:nth-child(3) { animation-delay: .14s; }
        .auth-fields .auth-field:nth-child(4) { animation-delay: .21s; }
        .auth-fields .auth-field:nth-child(5) { animation-delay: .28s; }
        .auth-input { transition: border-color .22s, box-shadow .22s, background .22s, transform .22s !important; }
        .auth-input:focus { transform: translateY(-2px); }
        .auth-submit { position: relative; overflow: hidden; transition: transform .25s ease, box-shadow .25s ease; }
        .auth-submit:hover { transform: translateY(-3px); box-shadow: 0 16px 30px rgba(37,99,235,.32); }
        .auth-submit::after {
          content: ''; position: absolute; inset: 0;
          background: linear-gradient(110deg,transparent 25%,rgba(255,255,255,.3) 48%,transparent 70%);
          transform: translateX(-120%);
          animation: buttonShine 4s 1s ease-in-out infinite;
          pointer-events: none;
        }

        @keyframes riseIn { from { opacity: 0; transform: translateY(24px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes titleReveal { from { opacity: 0; transform: translateY(18px); letter-spacing: 1px; } to { opacity: 1; transform: translateY(0); } }
        @keyframes floatLaptop { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-13px); } }
        @keyframes barGrow { from { transform: scaleY(.08); opacity: .35; } to { transform: scaleY(1); opacity: 1; } }
        @keyframes barPulse { 0%,100% { filter: brightness(1); } 50% { filter: brightness(1.22); } }
        @keyframes authEnter { from { opacity: 0; transform: translateY(28px) scale(.98); } to { opacity: 1; transform: translateY(0) scale(1); } }
        @keyframes formSlide { from { opacity: 0; transform: translateX(24px); } to { opacity: 1; transform: translateX(0); } }
        @keyframes fieldReveal { from { opacity: .35; transform: translateY(9px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes authGradient { from { background-position: 0% 45%; } to { background-position: 100% 55%; } }
        @keyframes glowDrift { from { transform: translate(-12px,8px) scale(.9); opacity: .65; } to { transform: translate(22px,28px) scale(1.15); opacity: 1; } }
        @keyframes orbitSlow { to { transform: rotate(360deg); } }
        @keyframes markFloat { 0%,100% { transform: translateY(0) rotate(0); } 50% { transform: translateY(-7px) rotate(3deg); } }
        @keyframes markGlow { 0%,100% { box-shadow: 0 8px 22px rgba(255,255,255,.12); } 50% { box-shadow: 0 12px 34px rgba(147,197,253,.42); } }
        @keyframes iconBreathe { 0%,100% { transform: scale(1); background-color: rgba(255,255,255,.16); } 50% { transform: scale(1.09); background-color: rgba(255,255,255,.27); } }
        @keyframes buttonShine { 0%,68% { transform: translateX(-120%); } 88%,100% { transform: translateX(120%); } }

        @media (prefers-reduced-motion: reduce) {
          .hero-container > div:first-child, .hero-title, .hero-subtitle, .laptop-wrapper,
          .bars-container .bar, .stats-bar, .auth-page, .auth-visual, .auth-brand-mark,
          .auth-visual h2, .auth-visual p, .auth-benefits, .auth-form-panel,
          .auth-fields .auth-field, .auth-benefit-icon, .auth-submit::after,
          .page-wrapper::before, .page-wrapper::after {
            animation: none !important;
          }
          *, *::before, *::after { scroll-behavior: auto !important; transition-duration: .01ms !important; }
        }
      `}</style>
=======
        @media print {
          .navbar, .bottom-waves, .dots-top-left, .dots-bottom-right, .no-print {
            display: none !important;
          }
          .page-wrapper {
            background: #ffffff !important;
            padding: 0 !important;
          }
          .analyze-container {
            max-width: 100% !important;
            margin: 0 !important;
            padding: 12px !important;
          }
          .report-card, .practice-card {
            box-shadow: none !important;
            border: 1px solid #cbd5e1 !important;
            break-inside: avoid;
          }
        }
        .filter-pill-row {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin: 14px 0 18px;
        }
        .filter-pill {
          border: 1px solid #cbd5e1;
          background: #f8fafc;
          color: #334155;
          font-size: 0.78rem;
          font-weight: 600;
          padding: 6px 12px;
          border-radius: 999px;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .filter-pill:hover {
          border-color: #2563eb;
          color: #1d63dc;
        }
        .filter-pill.active {
          background: #1d63dc;
          border-color: #1d63dc;
          color: #ffffff;
        }
        .module-badge {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          background: #eff6ff;
          color: #1d4ed8;
          border: 1px solid #bfdbfe;
          font-size: 0.72rem;
          font-weight: 700;
          padding: 2px 8px;
          border-radius: 6px;
          margin-right: 8px;
        }
        .marks-badge {
          display: inline-flex;
          align-items: center;
          background: #f1f5f9;
          color: #475569;
          font-size: 0.71rem;
          font-weight: 600;
          padding: 2px 7px;
          border-radius: 6px;
        }
        .copy-q-btn {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          border: 1px solid #cbd5e1;
          background: #ffffff;
          color: #334155;
          font-size: 0.75rem;
          font-weight: 600;
          padding: 5px 10px;
          border-radius: 8px;
          cursor: pointer;
          transition: all 0.15s ease;
        }
        .copy-q-btn:hover {
          border-color: #2563eb;
          color: #1d63dc;
          background: #eff6ff;
        }
        .subject-preview-pill {
          margin-top: 8px;
          padding: 6px 10px;
          border-radius: 8px;
          background: #eff6ff;
          border: 1px solid #dbeafe;
          color: #1e3a8a;
          font-size: 0.76rem;
          font-weight: 600;
          line-height: 1.4;
          word-break: break-word;
        }
      `}</style>

>>>>>>> 38978150d346b42dd45c0f323e665fa8cb341fd6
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


      {/* ================= LOGIN & REGISTRATION PAGES ================= */}
      {(activeTab === 'login' || activeTab === 'register') && (
        <>
          <style>{`
            .auth-page {
              width: min(1120px, calc(100% - 40px));
              margin: 42px auto 90px;
              display: grid;
              grid-template-columns: minmax(0, 1fr) minmax(360px, 470px);
              min-height: 610px;
              background: #ffffff;
              border: 1px solid #dbeafe;
              border-radius: 26px;
              overflow: hidden;
              box-shadow: 0 24px 70px rgba(37, 99, 235, 0.12);
              position: relative;
              z-index: 1;
            }
            .auth-visual {
              padding: 58px 54px;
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
              margin-bottom: 26px;
            }
            .auth-visual h2 {
              font-size: clamp(2rem, 4vw, 2.8rem);
              line-height: 1.15; letter-spacing: -.8px;
              margin: 0 0 18px; color: #ffffff;
            }
            .auth-visual p {
              color: rgba(255,255,255,.82);
              line-height: 1.75; font-size: 1rem; max-width: 440px;
            }
            .auth-benefits {
              display: grid; gap: 15px; margin-top: 34px;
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
              color: rgba(255,255,255,.72);
              font-size: .82rem; margin-top: 44px;
            }
            .auth-form-panel {
              padding: 48px 44px;
              display: flex; flex-direction: column; justify-content: center;
            }
            .auth-kicker {
              color: #2563eb; font-weight: 700; font-size: .78rem;
              letter-spacing: 1.5px; text-transform: uppercase; margin-bottom: 10px;
            }
            .auth-form-panel h1 {
              color: #102b4e; font-size: 2rem; line-height: 1.2;
              margin: 0 0 9px; letter-spacing: -.5px;
            }
            .auth-description {
              color: #64748b; line-height: 1.6; margin: 0 0 26px;
              font-size: .93rem;
            }
            .auth-fields { display: grid; gap: 15px; }
            .auth-field label {
              display: block; color: #233d5c; font-size: .84rem;
              font-weight: 650; margin-bottom: 7px;
            }
            .auth-input-wrap { position: relative; }
            .auth-input-icon {
              position: absolute; left: 14px; top: 50%;
              transform: translateY(-50%); color: #7b91ad;
              pointer-events: none;
            }
            .auth-input {
              width: 100%; height: 49px; box-sizing: border-box;
              border: 1px solid #d7e2f0; border-radius: 12px;
              padding: 0 44px 0 43px; color: #102b4e;
              background: #f9fbff; outline: none; font-size: .92rem;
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
              width: 100%; height: 51px; border: 0; border-radius: 13px;
              margin-top: 7px; display: flex; align-items: center;
              justify-content: center; gap: 10px; cursor: pointer;
              color: #ffffff; font-size: .98rem; font-weight: 700;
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
              margin: 22px 0 0;
            }
            .auth-link {
              border: 0; background: transparent; color: #1d63dc;
              font-weight: 700; cursor: pointer; padding: 0 0 0 3px;
            }
            .auth-message {
              padding: 11px 13px; border-radius: 10px; font-size: .82rem;
              line-height: 1.5; margin: 0 0 15px;
            }
            .auth-message.success {
              color: #14532d; background: #f0fdf4; border: 1px solid #bbf7d0;
            }
            .auth-message.error {
              color: #991b1b; background: #fef2f2; border: 1px solid #fecaca;
            }
            .auth-security-note {
              display: flex; align-items: flex-start; gap: 8px;
              color: #8191a6; font-size: .75rem; line-height: 1.5;
              margin-top: 19px;
            }
            @media (max-width: 820px) {
              .auth-page { grid-template-columns: 1fr; width: min(560px, calc(100% - 28px)); margin-top: 25px; }
              .auth-visual { padding: 34px 30px; }
              .auth-visual-foot { margin-top: 25px; }
              .auth-form-panel { padding: 36px 30px; }
            }
            @media (max-width: 480px) {
              .auth-page { border-radius: 18px; }
              .auth-visual { padding: 28px 23px; }
              .auth-form-panel { padding: 30px 22px; }
              .auth-form-panel h1 { font-size: 1.7rem; }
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
                <div style={{ color: '#bfdbfe', fontWeight: 700, letterSpacing: '1.8px', fontSize: '.78rem', marginBottom: '15px' }}>
                  VTU PYQ ANALYZER
                </div>
                <h2>Study smarter.<br />Prepare with confidence.</h2>
                <p>
                  Find module-wise important topics, explore previous-year question trends,
                  and make your VTU exam preparation more focused.
                </p>

                <div className="auth-benefits">
                  <div className="auth-benefit">
                    <span className="auth-benefit-icon"><BarChart2 size={16} /></span>
                    Module-wise topic & marks weightage
                  </div>
                  <div className="auth-benefit">
                    <span className="auth-benefit-icon"><Sparkles size={16} /></span>
                    Repeated & extra practice questions
                  </div>
                  <div className="auth-benefit">
                    <span className="auth-benefit-icon"><BookOpen size={16} /></span>
                    Department and semester-wise VTU subjects
                  </div>
                </div>
              </div>
              <div className="auth-visual-foot">
                Your focused companion for VTU exam preparation.
              </div>
            </section>

            <section className="auth-form-panel">
              {activeTab === 'register' ? (
                <>
                  <div className="auth-kicker">Create your account</div>
                  <h1>Join VTU PYQ Analyzer</h1>
                  <p className="auth-description">
                    Create an account to get started with smarter exam preparation.
                  </p>

                  {authError && <div className="auth-message error" role="alert">{authError}</div>}
                  {authMessage && <div className="auth-message success" role="status">{authMessage}</div>}

                  <form key="register-form" className="auth-fields" onSubmit={handleRegister}>
                    <div className="auth-field">
                      <label htmlFor="register-name">Full Name</label>
                      <div className="auth-input-wrap">
                        <User className="auth-input-icon" size={18} />
                        <input id="register-name" className="auth-input" name="fullName" type="text" placeholder="Enter your full name" autoComplete="name" required />
                      </div>
                    </div>
                    <div className="auth-field">
                      <label htmlFor="register-phone">Phone Number</label>
                      <div className="auth-input-wrap">
                        <Phone className="auth-input-icon" size={18} />
                        <input id="register-phone" className="auth-input" name="phone" type="tel" placeholder="10-digit phone number" autoComplete="tel" inputMode="numeric" pattern="[0-9]{10}" maxLength={10} required />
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
                        <input id="register-password" className="auth-input" name="password" type={showPassword ? 'text' : 'password'} placeholder="At least 8 characters" autoComplete="new-password" minLength={8} required />
                        <button type="button" className="auth-eye" aria-label={showPassword ? 'Hide password' : 'Show password'} onClick={() => setShowPassword((value) => !value)}>
                          {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                      </div>
                    </div>
                    <div className="auth-field">
                      <label htmlFor="register-confirm-password">Confirm Password</label>
                      <div className="auth-input-wrap">
                        <Lock className="auth-input-icon" size={18} />
                        <input id="register-confirm-password" className="auth-input" name="confirmPassword" type={showConfirmPassword ? 'text' : 'password'} placeholder="Re-enter your password" autoComplete="new-password" minLength={8} required />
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
              ) : (
                <>
                  <div className="auth-kicker">Welcome back</div>
                  <h1>Login to your account</h1>
                  <p className="auth-description">
                    Sign in to continue your VTU exam preparation.
                  </p>

                  {authError && <div className="auth-message error" role="alert">{authError}</div>}
                  {authMessage && <div className="auth-message success" role="status">{authMessage}</div>}

                  <form key="login-form" className="auth-fields" onSubmit={handleLogin}>
                    <div className="auth-field">
                      <label htmlFor="login-email">Email ID</label>
                      <div className="auth-input-wrap">
                        <Mail className="auth-input-icon" size={18} />
                        <input id="login-email" className="auth-input" name="email" type="email" placeholder="Enter your registered email" autoComplete="email" required />
                      </div>
                    </div>
                    <div className="auth-field">
                      <label htmlFor="login-password">Password</label>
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
                    Don't have an account?
                    <button type="button" className="auth-link" onClick={() => openAuthPage('register')}>Create Account</button>
                  </p>
                </>
              )}

              <div className="auth-security-note">
<<<<<<< HEAD
                <ShieldCheck size={17} />
                <span>Demo mode: accounts are stored locally in your browser. Connect Firebase or a backend database before publishing.</span>
=======
                <ShieldCheck size={17} style={{ flexShrink: 0, marginTop: '1px' }} />
                <span>Your credentials are salted and cryptographically hashed before storage to protect your student account.</span>
>>>>>>> 38978150d346b42dd45c0f323e665fa8cb341fd6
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
                Department-wise & semester-wise VTU 2022 Scheme module-level
                topic trends, repeated questions, and exam focus from 1st to 8th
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
                  <div className="chart-title">Module Trends</div>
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
                    <span>Module-Wise Topics</span>
                  </button>
                  <button
                    type="button"
                    className="check-item"
                    onClick={() => goToTab('how-it-works')}
                  >
                    <div className="check-icon">
                      <Check size={14} strokeWidth={3} />
                    </div>
                    <span>PDF Content Extraction</span>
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
                <h4>Module 1–5</h4>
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

          {/* Row 1: Department + Scheme + Semester + Filtered Subject */}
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
                title={department || 'Select Department'}
                onChange={(e) => handleDepartmentChange(e.target.value)}
              >
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept} title={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            {/* Scheme Selection */}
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
<<<<<<< HEAD
                <option value="2022">2022 Scheme</option>
                <option value="2025">2025 Scheme</option>
=======
                <option value="">Select Scheme</option>
                <option value="2022">2022 Scheme (CBCS)</option>
                <option value="2025" disabled>
                  2025 Scheme (Coming Soon)
                </option>
>>>>>>> 38978150d346b42dd45c0f323e665fa8cb341fd6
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
                <span className="sem-tag">{semester.replace(' Semester', '')}</span>
              </div>
              <select
                className="custom-select"
                value={subject}
                title={subject || 'Select Subject'}
                disabled={availableSubjects.length === 0}
                onChange={(e) => setSubject(e.target.value)}
              >
<<<<<<< HEAD
                {availableSubjects.length === 0 ? (
                  <option value="">No subjects available for this scheme yet</option>
                ) : (
                  availableSubjects.map((subj) => (
                    <option key={subj} value={subj}>
                      {subj}
                    </option>
                  ))
=======
                {!department || !selectedScheme || !semester ? (
                  <option value="">Select Department, Scheme & Semester first</option>
                ) : (
                  <>
                    <option value="">Select Subject</option>
                    {availableSubjects.map((subj) => (
                      <option key={subj} value={subj} title={subj}>
                        {subj}
                      </option>
                    ))}
                  </>
>>>>>>> 38978150d346b42dd45c0f323e665fa8cb341fd6
                )}
              </select>
              {subject && (
                <div className="subject-preview-pill" title={subject}>
                  {subject}
                </div>
              )}
            </div>
          </div>

<<<<<<< HEAD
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

          {/* Row 2: Upload PDF */}
=======
>>>>>>> 38978150d346b42dd45c0f323e665fa8cb341fd6
          <div className="form-grid-upload">
            <div className="form-card">
              <div className="card-header">
                <div className="card-header-left">
                  <Upload size={20} className="card-icon" />
                  <span>Upload Question Paper PDF (Optional — Extracts Text Automatically)</span>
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
                    ? `Selected: ${selectedFile.name}${
                        selectedFile.isSample ? ' (VTU 2022 Syllabus Archive)' : ' (Ready for PDF Text Extraction)'
                      }`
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
              disabled={!subject || availableSubjects.length === 0}
            >
              <BarChart2 size={18} />{' '}
              {isAnalyzing ? 'Extracting & Analyzing...' : 'Analyze Paper'}{' '}
              <ArrowRight size={18} />
            </button>

            <button
              type="button"
              className="btn-secondary"
              onClick={handleUseSamplePaper}
            >
              <Sparkles size={16} /> Use Sample VTU PDF
            </button>

            {(selectedFile || reportData) && (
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
          <CloudUpload size={40} strokeWidth={2.2} className="cloud-header-icon no-print" />
          <h1 className="analyze-title">
            Question Paper <span>Results</span>
          </h1>
          <p className="analyze-subtitle">
            Module-wise syllabus weightage and frequently repeated questions for your VTU exam prep.
          </p>

          <section className="report-card" style={{ marginBottom: '22px' }}>
            <div className="report-header" style={{ alignItems: 'flex-start', gap: '12px' }}>
              <div>
                <h3>{reportData.subject}</h3>
                <p style={{ fontSize: '0.84rem', color: '#475569', marginTop: '4px' }}>
                  VTU {reportData.scheme} Scheme • {reportData.department} •{' '}
                  {reportData.semester} • Source: {reportData.sourceLabel}
                </p>
                <div style={{ marginTop: '8px', display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                  <span
                    style={{
                      fontSize: '0.75rem',
                      fontWeight: 600,
                      padding: '3px 10px',
                      borderRadius: '999px',
                      background: reportData.hasRealPdfText ? '#dcfce7' : '#eff6ff',
                      color: reportData.hasRealPdfText ? '#166534' : '#1d4ed8',
                      border: `1px solid ${reportData.hasRealPdfText ? '#86efac' : '#bfdbfe'}`
                    }}
                  >
                    {reportData.hasRealPdfText
                      ? `Live PDF Content Extracted (${reportData.pageEstimate} page${reportData.pageEstimate > 1 ? 's' : ''}) + VTU PYQ Trends`
                      : 'VTU 2022 Scheme Historical PYQ Trend Dataset'}
                  </span>
                </div>
              </div>

              <div className="no-print" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handleDownloadSummary}
                  style={{ padding: '8px 14px', fontSize: '0.82rem' }}
                >
                  <Download size={15} /> Download Summary
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handlePrintReport}
                  style={{ padding: '8px 14px', fontSize: '0.82rem' }}
                >
                  <Printer size={15} /> Print / PDF
                </button>
              </div>
            </div>

            <div className="action-row no-print" style={{ justifyContent: 'flex-start', marginTop: '18px' }}>
              <button
                type="button"
                className={resultSection === 'analysis' ? 'btn-primary' : 'btn-secondary'}
                onClick={() => setResultSection('analysis')}
              >
                <BarChart2 size={18} /> Module-Wise Analysis
              </button>
              <button
                type="button"
                className={resultSection === 'repeated' ? 'btn-primary' : 'btn-secondary'}
                onClick={() => setResultSection('repeated')}
              >
                <Sparkles size={17} /> Extra Practice Questions ({reportData.questions.length})
              </button>
            </div>
          </section>

          {resultSection === 'analysis' && (
            <section className="report-card">
              <div className="report-header">
                <div>
                  <h3>{reportData.subject} — Module 1 to 5 Breakdown</h3>
                  <p style={{ fontSize: '0.84rem', color: '#475569', marginTop: '4px' }}>
                    Filter by VTU module to prioritize high-marks topics during revision.
                  </p>
                </div>
                <span className="report-badge">
                  Showing {filteredTopics.length} of {reportData.topics.length} Modules
                </span>
              </div>

              {/* Module Filter Bar */}
              <div className="filter-pill-row no-print">
                {['ALL', 'Module 1', 'Module 2', 'Module 3', 'Module 4', 'Module 5'].map((mod) => (
                  <button
                    key={mod}
                    type="button"
                    className={`filter-pill ${topicModuleFilter === mod ? 'active' : ''}`}
                    onClick={() => setTopicModuleFilter(mod)}
                  >
                    {mod === 'ALL' ? 'All Modules (1–5)' : mod}
                  </button>
                ))}
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 280px), 1fr))',
                  gap: '28px',
                  alignItems: 'center',
                  marginTop: '14px'
                }}
              >
                <div>
                  {filteredTopics.map((item) => (
                    <div key={item.topic} className="topic-row">
                      <div style={{ marginBottom: '6px' }}>
                        <span className="module-badge">{item.module}</span>
                        <span className="marks-badge">{item.marks}</span>
                      </div>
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
                    Module Weightage Graph
                  </h4>
                  <p style={{ margin: '0 0 8px', color: '#64748b', fontSize: '0.76rem' }}>
                    Exam frequency weightage (%) across modules
                  </p>
                  <svg
                    viewBox="0 0 360 230"
                    role="img"
                    aria-label="Bar graph showing the weightage of each analyzed module"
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
                    {filteredTopics.map((item, index) => {
                      const barWidth = Math.min(34, 230 / Math.max(filteredTopics.length, 1));
                      const gap = 310 / Math.max(filteredTopics.length, 1);
                      const x = 44 + index * gap + (gap - barWidth) / 2;
                      const barHeight = Math.max(0, (Number(item.weight) / 100) * 160);
                      const y = 190 - barHeight;
                      const shortMod = item.module.replace('Module ', 'M');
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
                            {shortMod}
                          </text>
                        </g>
                      );
                    })}
                    <line x1="38" y1="190" x2="348" y2="190" stroke="#94a3b8" />
                  </svg>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 12px', marginTop: '2px' }}>
                    {filteredTopics.map((item) => (
                      <span
                        key={item.topic}
                        style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontSize: '0.7rem', color: '#475569' }}
                        title={item.topic}
                      >
                        <span style={{ width: '7px', height: '7px', borderRadius: '2px', background: '#2563eb', flexShrink: 0 }} />
                        {item.module.replace('Module ', 'M')}: {item.topic}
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
                <span className="report-badge">
                  Showing {filteredQuestions.length} of {reportData.questions.length} Questions
                </span>
              </div>

              {/* Search & Module Filter Controls */}
              <div
                className="no-print"
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '12px',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginTop: '14px'
                }}
              >
                <div style={{ position: 'relative', flex: '1 1 240px', maxWidth: '380px' }}>
                  <Search
                    size={16}
                    color="#64748b"
                    style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)' }}
                  />
                  <input
                    type="text"
                    value={questionSearch}
                    onChange={(e) => setQuestionSearch(e.target.value)}
                    placeholder="Search questions, keywords, or year..."
                    style={{
                      width: '100%',
                      boxSizing: 'border-box',
                      padding: '8px 12px 8px 36px',
                      borderRadius: '10px',
                      border: '1px solid #cbd5e1',
                      fontSize: '0.84rem',
                      outline: 'none'
                    }}
                  />
                </div>

                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
                  <Filter size={15} color="#64748b" />
                  {['ALL', 'Module 1', 'Module 2', 'Module 3', 'Module 4', 'Module 5'].map((mod) => (
                    <button
                      key={mod}
                      type="button"
                      className={`filter-pill ${questionModuleFilter === mod ? 'active' : ''}`}
                      onClick={() => setQuestionModuleFilter(mod)}
                    >
                      {mod === 'ALL' ? 'All' : mod.replace('Module ', 'M')}
                    </button>
                  ))}
                </div>
              </div>

              <div className="practice-list" style={{ marginTop: '14px' }}>
                {filteredQuestions.length === 0 ? (
                  <p style={{ color: '#64748b', fontSize: '0.9rem', padding: '16px 0' }}>
                    No questions match your current filter. Try clearing the search or selecting &quot;All&quot; modules.
                  </p>
                ) : (
                  filteredQuestions.map((qItem, idx) => (
                    <div key={idx} className="practice-item" style={{ gap: '14px' }}>
                      <div style={{ flex: 1 }}>
                        <div style={{ marginBottom: '6px' }}>
                          <span className="module-badge">{qItem.module}</span>
                          <span className="marks-badge">{qItem.marks}</span>
                          {qItem.fromUploadedPdf && (
                            <span
                              style={{
                                marginLeft: '8px',
                                fontSize: '0.7rem',
                                fontWeight: 700,
                                color: '#166534',
                                background: '#dcfce7',
                                padding: '2px 7px',
                                borderRadius: '6px'
                              }}
                            >
                              Extracted from Uploaded PDF
                            </span>
                          )}
                        </div>
                        <div className="practice-q">
                          Q{idx + 1}. {qItem.question}
                        </div>
                        <div className="practice-sub">
                          Seen in: {qItem.years}
                        </div>
                      </div>

                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                        <span className="freq-pill">
                          {qItem.fromUploadedPdf ? 'In Uploaded PDF' : `Asked ${qItem.askedCount} times`}
                        </span>
                        <button
                          type="button"
                          className="copy-q-btn no-print"
                          onClick={() => handleCopyQuestion(qItem.question, idx)}
                        >
                          {copiedQuestionIdx === idx ? (
                            <>
                              <Check size={14} color="#16a34a" /> Copied!
                            </>
                          ) : (
                            <>
                              <Copy size={14} /> Copy
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          )}

          <div className="action-row no-print" style={{ marginTop: '22px' }}>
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
              <h3>Module 1–5 Weightage Breakdown</h3>
              <p>
                Breaks down every subject into Modules 1–5 with marks weightage
                and live keyword extraction from uploaded VTU PDF papers.
              </p>
            </div>
            <div className="info-card">
              <CheckCircle2 size={26} color="#1d63dc" />
              <h3>Search, Copy & Print Summary</h3>
              <p>
                Filter repeated VTU questions by module or keyword, copy them in
                one click, and download or print a clean revision sheet.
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
                Choose your engineering branch, 2022 scheme, and semester (1st to
                8th); the subject list updates instantly.
              </p>
            </div>
            <div className="info-card">
              <Upload size={26} color="#1d63dc" />
              <h3>2. Upload VTU PDF or Load Sample</h3>
              <p>
                Drop your question paper PDF to scan its text and match module
                topics, or run historical VTU PYQ trend analysis directly.
              </p>
            </div>
            <div className="info-card">
              <Layers size={26} color="#1d63dc" />
              <h3>3. Filter, Copy & Download Revision Sheet</h3>
              <p>
                Filter topics and questions by Module 1–5, copy key questions,
                and export a printable revision summary before exams.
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
              VTU PYQ Analyzer organizes syllabus subjects by department,
              semester, and Module 1–5 weightage, helping students identify
              recurring exam topics and likely questions efficiently.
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
