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
  LogOut,
  IdCard,
  KeyRound,
  ArrowLeft,
  Search,
  Copy,
  Download,
  Printer,
  Filter
} from 'lucide-react';
import './index.css';
import './animations.css';

const API_BASE_URL = '';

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
    // Ignore storage errors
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
    // Ignore storage errors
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

function sanitizePdfText(str) {
  return String(str || '')
    .replace(/[^\x20-\x7E]/g, '-')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapPdfLines(text, maxChars = 84) {
  const words = String(text || '').replace(/\s+/g, ' ').trim().split(' ');
  const lines = [];
  let current = '';
  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + word.length + 1 <= maxChars) {
      current += ` ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function buildRepeatedQuestionsPdfBlob(report) {
  const pagesLines = [];
  let currentLines = [];
  const maxLinesPerPage = 46;

  const pushLine = (line, fontSize = 10, bold = false) => {
    if (currentLines.length >= maxLinesPerPage) {
      pagesLines.push(currentLines);
      currentLines = [];
    }
    currentLines.push({ text: line, fontSize, bold });
  };

  pushLine('VTU PYQ ANALYZER - REPEATED QUESTIONS & CONCEPTS', 14, true);
  pushLine(`Subject    : ${report.subject}`, 10, true);
  pushLine(`Department : ${report.department}`, 10, false);
  pushLine(`Semester   : ${report.semester} (VTU ${report.scheme} Scheme)`, 10, false);
  pushLine(`Source     : ${report.sourceLabel}`, 10, false);
  pushLine('--------------------------------------------------------------------------------', 9, false);
  pushLine('MODULE-WISE REPEATED CONCEPT WEIGHTAGE (MODULE 1 TO 5)', 11, true);
  pushLine('', 8, false);

  report.topics.forEach((t, idx) => {
    pushLine(`${idx + 1}. [${t.module} | ${t.marks}] ${t.weight}% Weightage (${t.repeated})`, 10, true);
    wrapPdfLines(`   Concept: ${t.topic}`, 82).forEach((wl) => pushLine(wl, 9, false));
    pushLine('', 6, false);
  });

  pushLine('--------------------------------------------------------------------------------', 9, false);
  pushLine('HIGH-FREQUENCY REPEATED QUESTIONS & CORE CONCEPTS', 11, true);
  pushLine('', 8, false);

  report.questions.forEach((q, idx) => {
    pushLine(
      `Q${idx + 1}. [${q.module} | ${q.marks}] Asked ${q.askedCount}x | Years: ${q.years}`,
      10,
      true
    );
    wrapPdfLines(`    ${q.question}`, 82).forEach((wl) => pushLine(wl, 9, false));
    if (q.concept) {
      wrapPdfLines(`    Key Concept: ${q.concept}`, 82).forEach((wl) => pushLine(wl, 9, false));
    }
    pushLine('', 6, false);
  });

  if (currentLines.length > 0) {
    pagesLines.push(currentLines);
  }

  const objects = [];
  const totalPages = pagesLines.length;
  const pageObjStart = 5;

  const pageKidsRefs = [];
  for (let p = 0; p < totalPages; p += 1) {
    const pageObjId = pageObjStart + p * 2;
    const contentObjId = pageObjId + 1;
    pageKidsRefs.push(`${pageObjId} 0 R`);

    const streamOps = ['BT'];
    let y = 760;
    for (const item of pagesLines[p]) {
      const fontKey = item.bold ? '/F2' : '/F1';
      const safe = sanitizePdfText(item.text);
      streamOps.push(`${fontKey} ${item.fontSize} Tf`);
      streamOps.push(`45 ${y} Td`);
      streamOps.push(`(${safe}) Tj`);
      streamOps.push(`-45 ${-y} Td`);
      y -= item.fontSize + 5;
    }
    streamOps.push('ET');
    const contentStream = streamOps.join('\n');

    objects[pageObjId] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] ` +
      `/Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentObjId} 0 R >>`;
    objects[contentObjId] =
      `<< /Length ${contentStream.length} >>\nstream\n${contentStream}\nendstream`;
  }

  objects[1] = `<< /Type /Catalog /Pages 2 0 R >>`;
  objects[2] = `<< /Type /Pages /Kids [${pageKidsRefs.join(' ')}] /Count ${totalPages} >>`;
  objects[3] = `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>`;
  objects[4] = `<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>`;

  let pdf = '%PDF-1.4\n';
  const offsets = [0];
  for (let id = 1; id < objects.length; id += 1) {
    offsets[id] = pdf.length;
    pdf += `${id} 0 obj\n${objects[id]}\nendobj\n`;
  }

  const xrefStart = pdf.length;
  pdf += `xref\n0 ${objects.length}\n`;
  pdf += '0000000000 65535 f \n';
  for (let id = 1; id < objects.length; id += 1) {
    pdf += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`;
  }
  pdf += `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`;

  return new Blob([pdf], { type: 'application/pdf' });
}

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
    const literalRegex = /\(([^()\\]{3,160})\)\s*(?:Tj|'|")/g;
    let match;
    while ((match = literalRegex.exec(rawLatin)) !== null) {
      const cleaned = match[1].replace(/[^\x20-\x7E]/g, ' ').replace(/\s+/g, ' ').trim();
      if (cleaned.length >= 3 && /[A-Za-z]{2,}/.test(cleaned)) {
        chunks.push(cleaned);
      }
      if (chunks.length > 500) break;
    }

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
          // Skip non-deflate streams
        }
      }
    }

    const combined = chunks.join(' ').replace(/\s+/g, ' ').trim();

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
        { question: 'Find eigenvalues and corresponding eigenvectors of a 3x3 matrix and reduce to diagonal form.', concept: 'Characteristic equation, algebraic & geometric multiplicity', module: 'Module 1', marks: '8–10 Marks', askedCount: 6, years: '2021, 2022, 2023, 2024, 2025' },
        { question: 'Verify Cayley-Hamilton theorem and use it to compute A^-1 and A^4.', concept: 'Matrix polynomial & inverse via characteristic polynomial', module: 'Module 1', marks: '8 Marks', askedCount: 5, years: '2021, 2023, 2024, 2025' },
        { question: 'Evaluate Jacobian of implicit/composite functions and test functional dependence.', concept: 'Partial derivatives & Jacobian determinant condition', module: 'Module 2', marks: '8 Marks', askedCount: 5, years: '2021, 2023, 2024, 2025' },
        { question: 'Expand f(x, y) using Taylor series in two variables around a given point.', concept: 'Higher-order partial derivatives & series expansion', module: 'Module 2', marks: '6–8 Marks', askedCount: 4, years: '2022, 2023, 2025' },
        { question: 'Solve higher-order linear differential equation with constant coefficients using method of variation of parameters.', concept: 'Complementary function (CF) & particular integral (PI)', module: 'Module 3', marks: '8–10 Marks', askedCount: 5, years: '2021, 2022, 2024, 2025' },
        { question: 'Reduce Cauchy-Euler linear differential equation to constant coefficient form and solve.', concept: 'Substitution x = e^t & operator transformation', module: 'Module 3', marks: '8 Marks', askedCount: 4, years: '2022, 2023, 2024' },
        { question: 'Solve dy/dx using Runge-Kutta 4th order method and Predictor-Corrector formula.', concept: 'Weighted slope stages (k1–k4) & Milne/Adams refinement', module: 'Module 4', marks: '8–10 Marks', askedCount: 5, years: '2022, 2023, 2024, 2025' },
        { question: 'Find real root of f(x) = 0 using Newton-Raphson method correct to 4 decimal places.', concept: 'Iterative tangent formula & convergence criteria', module: 'Module 4', marks: '6–8 Marks', askedCount: 5, years: '2021, 2022, 2023, 2025' },
        { question: 'Fit a Poisson / Normal distribution to given frequency data and test goodness of fit.', concept: 'Mean parameter estimation & expected frequencies', module: 'Module 5', marks: '8 Marks', askedCount: 4, years: '2022, 2023, 2025' },
        { question: 'Explain Bayes theorem with a real-world conditional probability problem.', concept: 'Prior, likelihood & posterior probability update', module: 'Module 5', marks: '6–8 Marks', askedCount: 4, years: '2021, 2024, 2025' }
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
        { question: 'Explain time and space complexity cases (Best, Average, Worst) with recurrence relation solving.', concept: 'Master theorem, substitution & recurrence tree', module: 'Module 1', marks: '6–8 Marks', askedCount: 5, years: '2021, 2022, 2023, 2025' },
        { question: 'Demonstrate pointer arithmetic, dynamic allocation (malloc/calloc/realloc), and pass-by-reference.', concept: 'Heap memory management & pointer dereferencing', module: 'Module 1', marks: '8 Marks', askedCount: 4, years: '2021, 2023, 2024' },
        { question: 'Convert an infix expression to postfix using stack and evaluate the postfix expression step-by-step.', concept: 'Operator precedence, associativity & LIFO stack trace', module: 'Module 2', marks: '8 Marks', askedCount: 6, years: '2021, 2022, 2023, 2024, 2025' },
        { question: 'Implement circular queue or doubly linked list insertion and deletion operations.', concept: 'Modular pointer rewiring & boundary condition handling', module: 'Module 2', marks: '8–10 Marks', askedCount: 5, years: '2021, 2022, 2024, 2025' },
        { question: 'Write an algorithm/program for Binary Search Tree insertion, deletion, and Inorder/Preorder/Postorder traversals.', concept: 'Ordering invariant, 3-case deletion & recursive traversal', module: 'Module 3', marks: '8–10 Marks', askedCount: 6, years: '2021, 2022, 2023, 2024, 2025' },
        { question: 'Explain AVL tree rotations (LL, RR, LR, RL) with balance factor updates on insertion.', concept: 'Height balance invariant & single/double rotations', module: 'Module 3', marks: '8 Marks', askedCount: 5, years: '2022, 2023, 2024, 2025' },
        { question: 'Trace Dijkstra’s shortest path or Kruskal’s MST algorithm on a weighted connected graph.', concept: 'Edge relaxation, greedy selection & cycle detection (DSU)', module: 'Module 4', marks: '8–10 Marks', askedCount: 5, years: '2022, 2023, 2024, 2025' },
        { question: 'Compare BFS and DFS graph traversals with queue vs stack/recursion trace.', concept: 'Level-order exploration vs depth-first backtracking', module: 'Module 4', marks: '6–8 Marks', askedCount: 4, years: '2021, 2023, 2025' },
        { question: 'Solve 0/1 Knapsack or Floyd-Warshall all-pairs shortest path using Dynamic Programming.', concept: 'Optimal substructure & overlapping subproblems table', module: 'Module 5', marks: '8–10 Marks', askedCount: 5, years: '2021, 2022, 2024, 2025' },
        { question: 'Explain collision resolution in hashing using linear probing and separate chaining.', concept: 'Hash function mapping, load factor & clustering', module: 'Module 5', marks: '6–8 Marks', askedCount: 4, years: '2022, 2023, 2025' }
      ]
    };
  } else if (lower.includes('database') || lower.includes('software engineering') || lower.includes('computer networks') || lower.includes('operating systems') || lower.includes('theory of computation')) {
    baseResult = {
      topics: [
        { module: 'Module 1', topic: 'Core Architecture, Automata / ER & OSI Foundations', marks: '14–16 Marks', weight: 87, repeated: '6 of last 7 exams', keywords: ['architecture', 'osi', 'er diagram', 'dfa', 'nfa', 'automata'] },
        { module: 'Module 2', topic: 'Process Scheduling / Regular Expressions & Grammars (CFG)', marks: '16–18 Marks', weight: 89, repeated: '6 of last 7 exams', keywords: ['scheduling', 'regex', 'grammar', 'cfg', 'subnet', 'ip'] },
        { module: 'Module 3', topic: 'Normalization (1NF–BCNF) / Pumping Lemma & PDA', marks: '18–20 Marks', weight: 94, repeated: '7 of last 7 exams', keywords: ['normalization', 'bcnf', 'pumping', 'pda', 'deadlock', 'routing'] },
        { module: 'Module 4', topic: 'Transactions (ACID, 2PL) / Turing Machines & TCP', marks: '16–18 Marks', weight: 86, repeated: '5 of last 7 exams', keywords: ['acid', 'transaction', 'turing', 'paging', 'tcp', 'congestion'] },
        { module: 'Module 5', topic: 'Indexing, Concurrency / Undecidability & Application Layer', marks: '12–16 Marks', weight: 79, repeated: '5 of last 7 exams', keywords: ['undecidable', 'halting', 'testing', 'dns', 'http', 'indexing'] }
      ],
      questions: [
        { question: 'Construct DFA/NFA for given regular language and convert NFA to DFA using subset construction.', concept: 'State transitions, epsilon-closure & deterministic states', module: 'Module 1', marks: '8–10 Marks', askedCount: 6, years: '2021, 2022, 2023, 2024, 2025' },
        { question: 'Explain core architectural layers / ER cardinality & constraints with a neat diagram.', concept: 'Abstraction boundaries, entities, keys & relationships', module: 'Module 1', marks: '8 Marks', askedCount: 5, years: '2021, 2023, 2024, 2025' },
        { question: 'Convert Regular Expression to NFA/CFG or trace CPU/Process scheduling algorithms (FCFS, SJF, RR).', concept: 'Grammar derivations, turnaround & waiting time metrics', module: 'Module 2', marks: '8–10 Marks', askedCount: 6, years: '2021, 2022, 2023, 2024, 2025' },
        { question: 'Simplify Context-Free Grammar (CFG) by eliminating unit productions, null productions & useless symbols.', concept: 'Language equivalence & normal form simplification', module: 'Module 2', marks: '8 Marks', askedCount: 5, years: '2022, 2023, 2024, 2025' },
        { question: 'State and apply Pumping Lemma for regular/context-free languages to prove non-regularity.', concept: 'Contradiction proof, decomposition uvw & pumping index', module: 'Module 3', marks: '8–10 Marks', askedCount: 7, years: '2020, 2021, 2022, 2023, 2024, 2025' },
        { question: 'Design a Pushdown Automaton (PDA) or normalize relations into 1NF, 2NF, 3NF, and BCNF.', concept: 'Stack memory acceptance & functional dependency preservation', module: 'Module 3', marks: '10 Marks', askedCount: 6, years: '2021, 2022, 2023, 2024, 2025' },
        { question: 'Design a Turing Machine for a given language or explain ACID properties & serializability.', concept: 'Read/write tape head transition & conflict equivalence', module: 'Module 4', marks: '8–10 Marks', askedCount: 5, years: '2021, 2022, 2024, 2025' },
        { question: 'Explain deadlock prevention/avoidance (Banker’s algorithm) or TCP congestion control phases.', concept: 'Safe state resource allocation & window growth/backoff', module: 'Module 4', marks: '8 Marks', askedCount: 5, years: '2021, 2023, 2024, 2025' },
        { question: 'Discuss Decidable vs Undecidable languages and the Halting Problem reduction concept.', concept: 'Algorithmic decidability & diagonalization/reduction', module: 'Module 5', marks: '8 Marks', askedCount: 4, years: '2022, 2023, 2025' },
        { question: 'Explain B+ Tree indexing / Black-box vs White-box testing / DNS & HTTP protocols.', concept: 'Balanced search index & protocol request-response flow', module: 'Module 5', marks: '6–8 Marks', askedCount: 4, years: '2021, 2023, 2025' }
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
        { question: `Derive the fundamental governing equation for ${cleanTitle} and state all underlying assumptions clearly.`, concept: 'Mathematical formulation & boundary assumptions', module: 'Module 1', marks: '8–10 Marks', askedCount: 6, years: '2021, 2022, 2023, 2024, 2025' },
        { question: `State key theorems/principles in Module 1 of ${cleanTitle} with a solved conceptual example.`, concept: 'Core theoretical foundation & physical meaning', module: 'Module 1', marks: '6–8 Marks', askedCount: 4, years: '2021, 2023, 2025' },
        { question: `Explain the working principle and neat labeled block/schematic diagram of the primary system in ${cleanTitle}.`, concept: 'Signal/material flow & functional blocks', module: 'Module 2', marks: '8 Marks', askedCount: 5, years: '2021, 2023, 2024, 2025' },
        { question: `Analyze operating modes and state transitions in Module 2 of ${cleanTitle}.`, concept: 'Mode behavior & control/feedback loop', module: 'Module 2', marks: '8 Marks', askedCount: 4, years: '2022, 2024, 2025' },
        { question: `Solve a standard VTU design/evaluation numerical problem from Module 3 of ${cleanTitle}.`, concept: 'Formula selection, unit consistency & step calculation', module: 'Module 3', marks: '8–10 Marks', askedCount: 5, years: '2022, 2023, 2024, 2025' },
        { question: `Derive design parameters and trade-offs for a core component in ${cleanTitle}.`, concept: 'Design constraints & parameter sizing', module: 'Module 3', marks: '8 Marks', askedCount: 4, years: '2021, 2023, 2024' },
        { question: `Plot and explain performance characteristics and efficiency curves in ${cleanTitle}.`, concept: 'Input-output response & loss mechanisms', module: 'Module 4', marks: '8 Marks', askedCount: 5, years: '2021, 2022, 2024, 2025' },
        { question: `Describe standard testing/calibration procedures and error sources in ${cleanTitle}.`, concept: 'Measurement accuracy & test conditions', module: 'Module 4', marks: '6–8 Marks', askedCount: 4, years: '2022, 2023, 2025' },
        { question: `Compare conventional vs modern techniques in ${cleanTitle} with advantages, drawbacks, and real-world applications.`, concept: 'Trade-off analysis & industrial use cases', module: 'Module 5', marks: '6–8 Marks', askedCount: 5, years: '2021, 2022, 2024, 2025' },
        { question: `Discuss emerging trends, scalability challenges, and practical case studies in ${cleanTitle}.`, concept: 'Modern engineering context & limitations', module: 'Module 5', marks: '6–8 Marks', askedCount: 4, years: '2022, 2024, 2025' }
      ]
    };
  }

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

  const extractedQs = (pdfExtraction?.extractedQuestions || []).map((qText, idx) => ({
    question: qText,
    concept: 'Extracted directly from uploaded VTU question paper PDF',
    module: `Module ${(idx % 5) + 1}`,
    marks: '8–10 Marks',
    askedCount: 1,
    years: 'Uploaded PDF Paper',
    fromUploadedPdf: true
  }));

  return {
    topics: adjustedTopics,
    questions: [...extractedQs, ...baseResult.questions],
    hasRealPdfText,
    pageEstimate: pdfExtraction?.pageEstimate || 0
  };
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => getSavedSession());
  const isAuthenticated = Boolean(currentUser);

  const [activeTab, setActiveTab] = useState(() => getSavedTab(Boolean(getSavedSession())));

  const [department, setDepartment] = useState('');
  const [selectedScheme, setSelectedScheme] = useState('');
  const [semester, setSemester] = useState('');
  const [subject, setSubject] = useState('');

  const [selectedFile, setSelectedFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [resultSection, setResultSection] = useState('analysis');

  const [topicModuleFilter, setTopicModuleFilter] = useState('ALL');
  const [questionModuleFilter, setQuestionModuleFilter] = useState('ALL');
  const [questionSearch, setQuestionSearch] = useState('');
  const [copiedQuestionIdx, setCopiedQuestionIdx] = useState(null);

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

  const handleLogin = async (event) => {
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
    setDepartment('');
    setSelectedScheme('');
    setSemester('');
    setSubject('');
    setSelectedFile(null);
    setReportData(null);
  };

  const filteredTopics = useMemo(() => {
    if (!reportData) return [];
    if (topicModuleFilter === 'ALL') return reportData.topics;
    return reportData.topics.filter((t) => t.module === topicModuleFilter);
  }, [reportData, topicModuleFilter]);

  const relatedModuleQuestions = useMemo(() => {
    if (!reportData || topicModuleFilter === 'ALL') return [];
    return reportData.questions.filter((q) => q.module === topicModuleFilter);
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
        (q.concept && q.concept.toLowerCase().includes(term)) ||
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
    const pdfBlob = buildRepeatedQuestionsPdfBlob(reportData);
    const url = URL.createObjectURL(pdfBlob);
    const codePart = reportData.subject.split(' - ')[0].replace(/[^a-zA-Z0-9]+/g, '_');
    const a = document.createElement('a');
    a.href = url;
    a.download = `${codePart}_Repeated_Questions_Concepts.pdf`;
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
        /* ===== PREMIUM SUBTLE MOTION SYSTEM ===== */
        :root {
          --ease-premium: cubic-bezier(0.22, 1, 0.36, 1);
          --ease-spring: cubic-bezier(0.34, 1.36, 0.64, 1);
        }

        @keyframes fadeUpGlide {
          0% {
            opacity: 0;
            transform: translateY(14px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes softScaleIn {
          0% {
            opacity: 0;
            transform: scale(0.97) translateY(8px);
          }
          100% {
            opacity: 1;
            transform: scale(1) translateY(0);
          }
        }

        @keyframes barGrowX {
          0% {
            transform: scaleX(0);
          }
          100% {
            transform: scaleX(1);
          }
        }

        @keyframes svgBarRise {
          0% {
            opacity: 0.35;
            transform: translateY(10px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }

        @keyframes gentleFloat {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-5px);
          }
        }

        .anim-view-enter {
          animation: fadeUpGlide 0.42s var(--ease-premium) both;
        }

        .anim-card-stagger {
          animation: softScaleIn 0.44s var(--ease-premium) both;
        }

        .anim-float-subtle {
          animation: gentleFloat 4.8s ease-in-out infinite;
        }

        .progress-fill {
          transform-origin: left center;
          animation: barGrowX 0.75s var(--ease-premium) both;
          transition: width 0.45s var(--ease-premium);
        }

        .svg-bar-animated {
          transform-box: fill-box;
          transform-origin: bottom center;
          animation: svgBarRise 0.6s var(--ease-premium) both;
          transition: opacity 0.2s ease, filter 0.2s ease;
        }

        .svg-bar-animated:hover {
          filter: brightness(1.08);
        }

        .form-card,
        .info-card,
        .report-card,
        .practice-card {
          transition: transform 0.25s var(--ease-premium), box-shadow 0.25s var(--ease-premium), border-color 0.25s ease;
        }

        .form-card:hover,
        .info-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 14px 30px rgba(29, 99, 220, 0.08);
        }

        .practice-item {
          transition: transform 0.22s var(--ease-premium), background-color 0.2s ease, border-color 0.2s ease;
        }

        .practice-item:hover {
          transform: translateX(3px);
        }

        .btn-primary,
        .btn-secondary,
        .btn-navy {
          transition: transform 0.2s var(--ease-spring), box-shadow 0.22s var(--ease-premium), background-color 0.2s ease, border-color 0.2s ease;
        }

        .btn-primary:hover:not(:disabled),
        .btn-secondary:hover:not(:disabled),
        .btn-navy:hover:not(:disabled) {
          transform: translateY(-1.5px);
        }

        .btn-primary:active:not(:disabled),
        .btn-secondary:active:not(:disabled),
        .btn-navy:active:not(:disabled) {
          transform: translateY(0) scale(0.985);
        }

        @media (prefers-reduced-motion: reduce) {
          .anim-view-enter,
          .anim-card-stagger,
          .anim-float-subtle,
          .progress-fill,
          .svg-bar-animated {
            animation: none !important;
            transition: none !important;
          }
        }

        /* ===== VTU PYQ ANALYZER: VISIBLE PREMIUM ANIMATIONS ===== */
        @keyframes vtuAmbientDrift {
          0%, 100% { transform: translate3d(0, 0, 0) scale(1); }
          50% { transform: translate3d(-24px, 22px, 0) scale(1.08); }
        }
        @keyframes vtuRingFloat {
          0%, 100% { transform: translate(0, 0) scale(1); opacity: .55; }
          50% { transform: translate(-28px, 24px) scale(1.08); opacity: .95; }
        }
        @keyframes vtuGlowPulse {
          0%, 100% { box-shadow: 0 0 0 0 rgba(96,165,250,.12), 0 18px 55px rgba(37,99,235,.13); }
          50% { box-shadow: 0 0 0 13px rgba(96,165,250,.06), 0 24px 70px rgba(37,99,235,.2); }
        }
        @keyframes vtuFieldReveal {
          from { opacity: 0; transform: translateX(18px); }
          to { opacity: 1; transform: translateX(0); }
        }
        @keyframes vtuBarDance {
          0%, 100% { transform: scaleY(.82); filter: brightness(.95); }
          50% { transform: scaleY(1); filter: brightness(1.16); }
        }
        @keyframes vtuShine {
          0% { transform: translateX(-160%) skewX(-18deg); }
          55%, 100% { transform: translateX(220%) skewX(-18deg); }
        }
        @keyframes vtuDotDrift {
          0%, 100% { background-position: 0 0; }
          50% { background-position: 18px 22px; }
        }
        .page-wrapper { position: relative; isolation: isolate; overflow: hidden; }
        .page-wrapper::before {
          content: ""; position: fixed; z-index: -1; pointer-events: none;
          width: 520px; height: 520px; border-radius: 50%; top: 90px; right: -210px;
          background: radial-gradient(circle, rgba(96,165,250,.18), rgba(147,197,253,.07) 48%, transparent 72%);
          filter: blur(8px); animation: vtuAmbientDrift 11s ease-in-out infinite;
        }
        .page-wrapper::after {
          content: ""; position: fixed; z-index: -1; pointer-events: none;
          width: 440px; height: 440px; border-radius: 50%; bottom: -210px; left: -170px;
          background: radial-gradient(circle, rgba(129,140,248,.13), rgba(191,219,254,.05) 52%, transparent 72%);
          filter: blur(10px); animation: vtuAmbientDrift 14s ease-in-out infinite reverse;
        }
        .auth-page {
          animation: fadeUpGlide .8s cubic-bezier(.16,1,.3,1) both, vtuGlowPulse 6s ease-in-out 1s infinite;
          transform-origin: center top;
        }
        .auth-visual { background-size: 180% 180%; animation: vtuGradientFlow 12s ease infinite; }
        @keyframes vtuGradientFlow {
          0%, 100% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
        }
        .auth-visual::before { animation: vtuRingFloat 9s ease-in-out infinite; }
        .auth-visual::after { animation: vtuRingFloat 7s ease-in-out -2s infinite reverse; }
        .auth-brand-mark { animation: gentleFloat 3s ease-in-out infinite, vtuGlowPulse 5s ease-in-out infinite; }
        .auth-form-panel > * { animation: vtuFieldReveal .65s cubic-bezier(.16,1,.3,1) both; }
        .auth-form-panel > *:nth-child(1) { animation-delay: .08s; }
        .auth-form-panel > *:nth-child(2) { animation-delay: .14s; }
        .auth-form-panel > *:nth-child(3) { animation-delay: .20s; }
        .auth-fields .auth-field { animation: vtuFieldReveal .55s cubic-bezier(.16,1,.3,1) both; }
        .auth-fields .auth-field:nth-child(1) { animation-delay: .12s; }
        .auth-fields .auth-field:nth-child(2) { animation-delay: .18s; }
        .auth-fields .auth-field:nth-child(3) { animation-delay: .24s; }
        .auth-fields .auth-field:nth-child(4) { animation-delay: .30s; }
        .auth-fields .auth-field:nth-child(5) { animation-delay: .36s; }
        .auth-fields .auth-field:nth-child(6) { animation-delay: .42s; }
        .auth-submit { position: relative; overflow: hidden; }
        .auth-submit::after, .btn-primary::after {
          content: ""; position: absolute; top: -30%; bottom: -30%; left: 0; width: 38%;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,.28), transparent);
          transform: translateX(-160%) skewX(-18deg); pointer-events: none;
        }
        .auth-submit:hover::after, .btn-primary:hover::after { animation: vtuShine .9s ease; }
        .auth-input { transition: transform .25s ease, border-color .2s, box-shadow .2s, background .2s; }
        .auth-input:focus { transform: translateY(-2px); }
        .hero-container { position: relative; isolation: isolate; }
        .hero-container::before {
          content: ""; position: absolute; z-index: -1; pointer-events: none;
          width: 460px; height: 460px; right: 3%; top: -90px; border-radius: 50%;
          background: radial-gradient(circle, rgba(96,165,250,.16), rgba(191,219,254,.06) 55%, transparent 72%);
          animation: vtuAmbientDrift 9s ease-in-out infinite;
        }
        .hero-title { animation: fadeUpGlide .75s cubic-bezier(.16,1,.3,1) both; }
        .hero-subtitle { animation: fadeUpGlide .8s cubic-bezier(.16,1,.3,1) .12s both; }
        .cta-wrapper { animation: fadeUpGlide .8s cubic-bezier(.16,1,.3,1) .22s both; }
        .laptop-wrapper { animation: gentleFloat 4s ease-in-out infinite, softScaleIn .8s cubic-bezier(.16,1,.3,1) .15s both; }
        .laptop-screen { transition: transform .35s ease, box-shadow .35s ease; }
        .laptop-wrapper:hover .laptop-screen { transform: translateY(-6px) rotateY(-3deg); box-shadow: 0 28px 65px rgba(29,99,220,.22); }
        .bars-container .bar {
          transform-origin: bottom center; animation: vtuBarDance 2.8s ease-in-out infinite;
        }
        .bars-container .bar:nth-child(2) { animation-delay: .2s; }
        .bars-container .bar:nth-child(3) { animation-delay: .4s; }
        .bars-container .bar:nth-child(4) { animation-delay: .6s; }
        .bars-container .bar:nth-child(5) { animation-delay: .8s; }
        .bars-container .bar:nth-child(6) { animation-delay: 1s; }
        .stats-bar { animation: softScaleIn .75s cubic-bezier(.16,1,.3,1) .25s both; }
        .stat-item { transition: transform .25s ease, background .25s ease; }
        .stat-item:hover { transform: translateY(-5px); }
        @media (prefers-reduced-motion: reduce) {
          .page-wrapper::before, .page-wrapper::after, .auth-page, .auth-visual,
          .auth-visual::before, .auth-visual::after, .auth-brand-mark,
          .auth-form-panel > *, .auth-fields .auth-field, .hero-title,
          .hero-subtitle, .cta-wrapper, .laptop-wrapper, .bars-container .bar,
          .stats-bar { animation: none !important; }
        }

        /* ===== PRINT & COMPONENT STYLES ===== */
        .print-full-report {
          display: none;
        }
        @media print {
          .navbar, .bottom-waves, .dots-top-left, .dots-bottom-right, .no-print, .screen-only-report {
            display: none !important;
          }
          .print-full-report {
            display: block !important;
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
            margin-bottom: 16px !important;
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
          transition: transform 0.18s var(--ease-spring), background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease;
        }
        .filter-pill:hover {
          border-color: #2563eb;
          color: #1d63dc;
          transform: translateY(-1px);
        }
        .filter-pill.active {
          background: #1d63dc;
          border-color: #1d63dc;
          color: #ffffff;
          box-shadow: 0 4px 12px rgba(29, 99, 220, 0.22);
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
        .concept-chip {
          display: inline-block;
          margin-top: 6px;
          font-size: 0.76rem;
          color: #1e3a8a;
          background: #eff6ff;
          border-left: 3px solid #2563eb;
          padding: 4px 9px;
          border-radius: 0 6px 6px 0;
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
          transition: transform 0.18s var(--ease-spring), border-color 0.2s ease, color 0.2s ease, background-color 0.2s ease;
        }
        .copy-q-btn:hover {
          border-color: #2563eb;
          color: #1d63dc;
          background: #eff6ff;
          transform: translateY(-1px);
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
          animation: softScaleIn 0.28s var(--ease-premium) both;
        }
      `}</style>

      <div className="vx-bg" aria-hidden="true">
        <span className="vx-blob b1"></span>
        <span className="vx-blob b2"></span>
        <span className="vx-blob b3"></span>
        {[
          ['12%', '18%', '0s'], ['78%', '12%', '.6s'], ['32%', '72%', '1.2s'],
          ['88%', '58%', '1.8s'], ['55%', '35%', '2.4s'], ['6%', '60%', '.9s']
        ].map(([l, t, d], i) => (
          <span key={i} className="vx-spark" style={{ left: l, top: t, animationDelay: d }} />
        ))}
      </div>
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
              animation: softScaleIn 0.25s var(--ease-premium) both;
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

          <main key={`auth-${activeTab}`} className="auth-page anim-view-enter">
            <section className="auth-visual">
              <div>
                <div className="auth-brand-mark anim-float-subtle">
                  <GraduationCap size={34} color="#ffffff" />
                </div>
                <div style={{ color: '#bfdbfe', fontWeight: 700, letterSpacing: '1.8px', fontSize: '.78rem', marginBottom: '14px' }}>
                  VTU PYQ ANALYZER
                </div>
                <h2>Study smarter.<br />Prepare with confidence.</h2>
                <p>
                  Track repeated VTU exam questions, core concepts, and module-wise
                  question frequency across semesters.
                </p>

                <div className="auth-benefits">
                  <div className="auth-benefit">
                    <span className="auth-benefit-icon"><BarChart2 size={16} /></span>
                    Repeated question & concept weightage
                  </div>
                  <div className="auth-benefit">
                    <span className="auth-benefit-icon"><Sparkles size={16} /></span>
                    High-frequency VTU practice questions
                  </div>
                  <div className="auth-benefit">
                    <span className="auth-benefit-icon"><BookOpen size={16} /></span>
                    Department and semester-wise VTU subjects
                  </div>
                </div>
              </div>
              <div className="auth-visual-foot">
                Focused on repeated VTU questions and core concepts.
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
                <span>Your credentials are salted and cryptographically hashed before storage to protect your student account.</span>
              </div>
            </section>
          </main>
        </>
      )}

      {/* ================= PROFILE / MY ACCOUNT VIEW ================= */}
      {activeTab === 'profile' && isAuthenticated && (
        <main key="tab-profile" className="analyze-container anim-view-enter">
          <div
            className="anim-float-subtle"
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
            className="report-card anim-card-stagger"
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
        <div key="tab-home" className="anim-view-enter">
          <main className="hero-container">
            <div>
              <h1 className="hero-title">
                Prepare Smarter with <br />
                <span>VTU Previous-Year</span> <br />
                Question Papers
              </h1>
              <p className="hero-subtitle">
                Department-wise & semester-wise VTU 2022 Scheme repeated
                questions, core concepts, and module-level trends from 1st to
                8th semester.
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

            <div className="laptop-wrapper anim-float-subtle">
              <div className="laptop-screen">
                <div className="chart-box">
                  <div className="chart-title">Repeated Trends</div>
                  <div className="bars-container">
                    <div className="bar" style={{ height: '35%', animationDelay: '0.08s' }}></div>
                    <div className="bar" style={{ height: '48%', animationDelay: '0.16s' }}></div>
                    <div className="bar" style={{ height: '62%', animationDelay: '0.24s' }}></div>
                    <div className="bar" style={{ height: '55%', animationDelay: '0.32s' }}></div>
                    <div className="bar" style={{ height: '80%', animationDelay: '0.40s' }}></div>
                    <div className="bar" style={{ height: '95%', animationDelay: '0.48s' }}></div>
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
                    <span>Repeated Questions</span>
                  </button>
                  <button
                    type="button"
                    className="check-item"
                    onClick={() => goToTab('features')}
                  >
                    <div className="check-icon">
                      <Check size={14} strokeWidth={3} />
                    </div>
                    <span>Core Concepts</span>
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

          <section className="stats-bar anim-card-stagger" style={{ animationDelay: '0.12s' }}>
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
                <h4>Repeated PYQs</h4>
                <p>Concept Focused</p>
              </div>
            </button>
          </section>
        </div>
      )}

      {/* ================= ANALYZE PAPER VIEW ================= */}
      {activeTab === 'analyze' && (
        <main key="tab-analyze" className="analyze-container anim-view-enter">
          <CloudUpload
            size={44}
            strokeWidth={2.2}
            className="cloud-header-icon anim-float-subtle"
          />
          <h1 className="analyze-title">
            Analyze Your <span>Question Paper</span>
          </h1>
          <p className="analyze-subtitle">
            Select your B.E. department, VTU scheme, semester (1st–8th), and
            subject to analyze repeated questions & concepts or upload a PDF.
          </p>

          <div
            className="form-grid-top"
            style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(235px, 1fr))' }}
          >
            <div className="form-card anim-card-stagger" style={{ animationDelay: '0.04s' }}>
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
                <option value="">Select Department</option>
                {DEPARTMENTS.map((dept) => (
                  <option key={dept} value={dept} title={dept}>
                    {dept}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-card anim-card-stagger" style={{ animationDelay: '0.08s' }}>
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
                <option value="2022">2022 Scheme (CBCS)</option>
                <option value="2025" disabled>
                  2025 Scheme (Coming Soon)
                </option>
              </select>
            </div>

            <div className="form-card anim-card-stagger" style={{ animationDelay: '0.12s' }}>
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

            <div className="form-card anim-card-stagger" style={{ animationDelay: '0.16s' }}>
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
                title={subject || 'Select Subject'}
                disabled={availableSubjects.length === 0}
                onChange={(e) => setSubject(e.target.value)}
              >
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
                )}
              </select>
              {subject && (
                <div className="subject-preview-pill" title={subject}>
                  {subject}
                </div>
              )}
            </div>
          </div>

          <div className="form-grid-upload">
            <div className="form-card anim-card-stagger" style={{ animationDelay: '0.2s' }}>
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

          <div className="action-row anim-card-stagger" style={{ animationDelay: '0.24s' }}>
            <button
              type="button"
              className="btn-primary"
              onClick={handleAnalyzeSubmit}
              disabled={!canAnalyze}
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

            {isAnalyzing && <div className="vx-loading-bar" style={{ width: '100%' }} />}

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
        <main key="tab-results" className="analyze-container anim-view-enter">
          <CloudUpload size={40} strokeWidth={2.2} className="cloud-header-icon no-print anim-float-subtle" />
          <h1 className="analyze-title">
            Question Paper <span>Results</span>
          </h1>
          <p className="analyze-subtitle">
            Repeated questions, core concepts, and module-wise weightage for your VTU paper.
          </p>

          <section className="report-card anim-card-stagger" style={{ marginBottom: '22px' }}>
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
                      : 'VTU 2022 Scheme Repeated Questions & Concept Dataset'}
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
                  <Download size={15} /> Download PDF
                </button>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={handlePrintReport}
                  style={{ padding: '8px 14px', fontSize: '0.82rem' }}
                >
                  <Printer size={15} /> Print PDF
                </button>
              </div>
            </div>

            <div className="action-row no-print" style={{ justifyContent: 'flex-start', marginTop: '18px' }}>
              <button
                type="button"
                className={resultSection === 'analysis' ? 'btn-primary' : 'btn-secondary'}
                onClick={() => setResultSection('analysis')}
              >
                <BarChart2 size={18} /> Module-Wise Concept Trends
              </button>
              <button
                type="button"
                className={resultSection === 'repeated' ? 'btn-primary' : 'btn-secondary'}
                onClick={() => setResultSection('repeated')}
              >
                <Sparkles size={17} /> Repeated Questions ({reportData.questions.length})
              </button>
            </div>
          </section>

          {/* SCREEN VIEW */}
          <div className="screen-only-report">
            {resultSection === 'analysis' && (
              <section key={`section-analysis-${topicModuleFilter}`} className="report-card anim-card-stagger">
                <div className="report-header">
                  <div>
                    <h3>{reportData.subject} — Module 1 to 5 Concept Breakdown</h3>
                    <p style={{ fontSize: '0.84rem', color: '#475569', marginTop: '4px' }}>
                      Select a module filter to inspect repeated concepts and related past questions.
                    </p>
                  </div>
                  <span className="report-badge">
                    Showing {filteredTopics.length} of {reportData.topics.length} Modules
                  </span>
                </div>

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
                    {filteredTopics.map((item, idx) => (
                      <div
                        key={item.topic}
                        className="topic-row anim-card-stagger"
                        style={{ animationDelay: `${idx * 0.06}s` }}
                      >
                        <div style={{ marginBottom: '6px' }}>
                          <span className="module-badge">{item.module}</span>
                          <span className="marks-badge">{item.marks}</span>
                        </div>
                        <div className="topic-meta">
                          <span>{item.topic}</span>
                          <span>{item.weight}% weightage ({item.repeated})</span>
                        </div>
                        <div className="progress-track">
                          <div
                            className="progress-fill"
                            style={{ width: `${item.weight}%`, animationDelay: `${0.12 + idx * 0.06}s` }}
                          ></div>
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
                      Repeated question frequency weightage (%) across modules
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
                          <g
                            key={item.topic}
                            className="svg-bar-animated"
                            style={{ animationDelay: `${0.14 + index * 0.07}s` }}
                          >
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

                {topicModuleFilter !== 'ALL' && relatedModuleQuestions.length > 0 && (
                  <div style={{ marginTop: '24px', borderTop: '1px solid #e2e8f0', paddingTop: '18px' }}>
                    <h4 style={{ margin: '0 0 12px', color: '#12345a', fontSize: '0.98rem' }}>
                      Repeated Questions in {topicModuleFilter} ({relatedModuleQuestions.length})
                    </h4>
                    <div className="practice-list">
                      {relatedModuleQuestions.map((qItem, idx) => (
                        <div
                          key={idx}
                          className="practice-item anim-card-stagger"
                          style={{ gap: '14px', animationDelay: `${idx * 0.06}s` }}
                        >
                          <div style={{ flex: 1 }}>
                            <div style={{ marginBottom: '6px' }}>
                              <span className="module-badge">{qItem.module}</span>
                              <span className="marks-badge">{qItem.marks}</span>
                            </div>
                            <div className="practice-q">
                              Q{idx + 1}. {qItem.question}
                            </div>
                            {qItem.concept && (
                              <div className="concept-chip">
                                Core Concept: {qItem.concept}
                              </div>
                            )}
                            <div className="practice-sub" style={{ marginTop: '6px' }}>
                              Seen in: {qItem.years}
                            </div>
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '8px' }}>
                            <span className="freq-pill">Asked {qItem.askedCount} times</span>
                            <button
                              type="button"
                              className="copy-q-btn no-print"
                              onClick={() => handleCopyQuestion(qItem.question, `mod-${idx}`)}
                            >
                              {copiedQuestionIdx === `mod-${idx}` ? (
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
                      ))}
                    </div>
                  </div>
                )}
              </section>
            )}

            {resultSection === 'repeated' && (
              <section key={`section-repeated-${questionModuleFilter}`} className="practice-card anim-card-stagger">
                <div className="practice-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <HelpCircle size={20} color="#1d63dc" />
                    <h3>Repeated Questions & Core Concepts</h3>
                  </div>
                  <span className="report-badge">
                    Showing {filteredQuestions.length} of {reportData.questions.length} Questions
                  </span>
                </div>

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
                      placeholder="Search questions, concepts, or year..."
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
                      <div
                        key={idx}
                        className="practice-item anim-card-stagger"
                        style={{ gap: '14px', animationDelay: `${Math.min(idx * 0.045, 0.35)}s` }}
                      >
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
                          {qItem.concept && (
                            <div className="concept-chip">
                              Core Concept: {qItem.concept}
                            </div>
                          )}
                          <div className="practice-sub" style={{ marginTop: '6px' }}>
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
          </div>

          {/* FULL PRINT VIEW (ALWAYS INCLUDES MODULE 1 TO 5 + ALL REPEATED QUESTIONS) */}
          <div className="print-full-report">
            <section className="report-card">
              <h3>Module 1 to 5 — Repeated Concept Weightage</h3>
              {reportData.topics.map((item) => (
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
            </section>

            <section className="practice-card">
              <h3>All Repeated Questions & Core Concepts</h3>
              <div className="practice-list" style={{ marginTop: '12px' }}>
                {reportData.questions.map((qItem, idx) => (
                  <div key={idx} className="practice-item">
                    <div>
                      <div style={{ marginBottom: '6px' }}>
                        <span className="module-badge">{qItem.module}</span>
                        <span className="marks-badge">{qItem.marks}</span>
                      </div>
                      <div className="practice-q">
                        Q{idx + 1}. {qItem.question}
                      </div>
                      {qItem.concept && (
                        <div className="concept-chip">Core Concept: {qItem.concept}</div>
                      )}
                      <div className="practice-sub" style={{ marginTop: '6px' }}>
                        Asked {qItem.askedCount} times • Seen in: {qItem.years}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <div className="action-row no-print" style={{ marginTop: '22px' }}>
            <button type="button" className="btn-secondary" onClick={() => goToTab('analyze')}>
              <RotateCcw size={16} /> Analyze Another Paper
            </button>
          </div>
        </main>
      )}

      {activeTab === 'results' && !reportData && (
        <main className="analyze-container anim-view-enter">
          <h1 className="analyze-title">No <span>Results Yet</span></h1>
          <p className="analyze-subtitle">Analyze a question paper first to view its results.</p>
          <button type="button" className="btn-primary" onClick={() => goToTab('analyze')}>
            Go to Analyzer <ArrowRight size={18} />
          </button>
        </main>
      )}

      {/* ================= FEATURES VIEW ================= */}
      {activeTab === 'features' && (
        <main key="tab-features" className="analyze-container anim-view-enter">
          <h1 className="analyze-title">
            Platform <span>Features</span>
          </h1>
          <p className="analyze-subtitle">
            Complete VTU B.E. coverage across CSE, ISE, AI/ML, ECE, EEE,
            Mechanical, and Civil from 1st to 8th semester.
          </p>

          <div className="info-grid">
            <div className="info-card anim-card-stagger" style={{ animationDelay: '0.05s' }}>
              <Building2 size={26} color="#1d63dc" />
              <h3>Branch & Semester Filtering</h3>
              <p>
                Pick any B.E. department and semester (1st–8th) to automatically
                load exact VTU 2022 scheme subject codes and titles.
              </p>
            </div>
            <div className="info-card anim-card-stagger" style={{ animationDelay: '0.12s' }}>
              <BarChart2 size={26} color="#1d63dc" />
              <h3>Repeated Questions & Concepts</h3>
              <p>
                Breaks down Modules 1–5 with repeated question frequency, core
                concepts, and keyword extraction from uploaded VTU PDFs.
              </p>
            </div>
            <div className="info-card anim-card-stagger" style={{ animationDelay: '0.19s' }}>
              <CheckCircle2 size={26} color="#1d63dc" />
              <h3>Search, Copy & PDF Export</h3>
              <p>
                Filter repeated VTU questions by module or concept, copy them in
                one click, and download or print a full Module 1–5 PDF report.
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
        <main key="tab-how" className="analyze-container anim-view-enter">
          <h1 className="analyze-title">
            How It <span>Works</span>
          </h1>
          <p className="analyze-subtitle">
            Three quick steps from branch & semester selection to repeated VTU
            questions and core concepts.
          </p>

          <div className="info-grid">
            <div className="info-card anim-card-stagger" style={{ animationDelay: '0.05s' }}>
              <Building2 size={26} color="#1d63dc" />
              <h3>1. Select B.E. Department & Semester</h3>
              <p>
                Choose your engineering branch, 2022 scheme, and semester (1st to
                8th); the subject list updates instantly.
              </p>
            </div>
            <div className="info-card anim-card-stagger" style={{ animationDelay: '0.12s' }}>
              <Upload size={26} color="#1d63dc" />
              <h3>2. Upload VTU PDF or Load Sample</h3>
              <p>
                Drop your question paper PDF to scan its text and match module
                concepts, or run VTU PYQ trend analysis directly.
              </p>
            </div>
            <div className="info-card anim-card-stagger" style={{ animationDelay: '0.19s' }}>
              <Layers size={26} color="#1d63dc" />
              <h3>3. Inspect Concepts & Export PDF</h3>
              <p>
                Filter repeated questions by Module 1–5 or concept, copy key
                questions, and download or print the complete PDF report.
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
        <main key="tab-about" className="analyze-container anim-view-enter">
          <h1 className="analyze-title">
            About <span>VTU PYQ Analyzer</span>
          </h1>
          <p className="analyze-subtitle">
            A structured VTU exam analysis tool focused on repeated questions and
            core concepts across the VTU 2022 CBCS curriculum.
          </p>

          <div className="info-card anim-card-stagger" style={{ marginBottom: '24px' }}>
            <h3>All B.E. Branches, 1st to 8th Semester</h3>
            <p>
              VTU PYQ Analyzer organizes syllabus subjects by department,
              semester, and Module 1–5 weightage, helping students target
              frequently repeated questions and core concepts effectively.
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