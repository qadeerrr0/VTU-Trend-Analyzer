import React, { useState, useMemo, useEffect } from 'react';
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
  Filter,
  Sun,
  Moon
} from 'lucide-react';
import './index.css';
import './animations.css';
import StudyStudio from './studio/StudyStudio';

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
const RESTORABLE_TABS = ['home', 'analyze', 'studio', 'features', 'how-it-works', 'about', 'profile'];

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

export default function App() {
  const [currentUser, setCurrentUser] = useState(() => getSavedSession());
  const isAuthenticated = Boolean(currentUser);

  const [activeTab, setActiveTab] = useState(() => getSavedTab(Boolean(getSavedSession())));
  const [tabHistory, setTabHistory] = useState(() => {
    try {
      const saved = sessionStorage.getItem('vtu_pyq_tab_history');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('vtu_nlm_theme') === 'dark');

  useEffect(() => {
    document.body.style.backgroundColor = darkMode ? '#0b1220' : '#eff6ff';
    document.body.style.color = darkMode ? '#f1f5f9' : '#0f294a';
  }, [darkMode]);

  useEffect(() => {
    try {
      sessionStorage.setItem('vtu_pyq_tab_history', JSON.stringify(tabHistory));
    } catch {
      // Ignore storage errors
    }
  }, [tabHistory]);

  const toggleTheme = () => {
    setDarkMode((prev) => {
      const next = !prev;
      localStorage.setItem('vtu_nlm_theme', next ? 'dark' : 'light');
      return next;
    });
  };

  const [department, setDepartment] = useState('');
  const [selectedScheme, setSelectedScheme] = useState('');
  const [semester, setSemester] = useState('');
  const [subject, setSubject] = useState('');
  const [backendLoading, setBackendLoading] = useState(false);
  const [backendError, setBackendError] = useState('');

  const [selectedFile, setSelectedFile] = useState(null);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [isDragging, setIsDragging] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [reportData, setReportData] = useState(null);
  const [resultSection, setResultSection] = useState('repeated');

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
    if (mode !== activeTab) {
      setTabHistory((prev) => [...prev.slice(-24), activeTab]);
    }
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
    setTabHistory([]);
    setCurrentUser(null);
    setActiveTab('login');
    setAuthMessage('You have been logged out safely.');
    setAuthError('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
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
    setSelectedFiles([]);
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
    if (tabName !== activeTab) {
      setTabHistory((prev) => [...prev.slice(-24), activeTab]);
    }
    setActiveTab(tabName);
    if (isAuthenticated && RESTORABLE_TABS.includes(tabName)) {
      saveActiveTab(tabName);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleGoBack = () => {
    if (tabHistory.length === 0) return;
    const prevTab = tabHistory[tabHistory.length - 1];
    const nextHistory = tabHistory.slice(0, -1);
    setTabHistory(nextHistory);

    const publicTabs = ['login', 'register', 'forgot-password'];
    if (!isAuthenticated && !publicTabs.includes(prevTab)) {
      setActiveTab('login');
      return;
    }
    setActiveTab(prevTab);
    if (isAuthenticated && RESTORABLE_TABS.includes(prevTab)) {
      saveActiveTab(prevTab);
    }
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const handleFileSelection = (fileList) => {
    if (!fileList) return;
    const incoming = Array.from(fileList).filter((f) =>
      f.name.toLowerCase().endsWith('.pdf')
    );
    if (incoming.length === 0) {
      setBackendError('Sirf PDF files select karo.');
      return;
    }
    setBackendError('');
    setSelectedFiles((prev) => {
      const merged = [...prev, ...incoming].slice(0, 8);
      if (prev.length + incoming.length > 8) {
        setBackendError('You can select up to 8 PDF files at a time; the first 8 files were kept.');
      }
      setSelectedFile(merged[0] || null);
      return merged;
    });
  };

  const handleFileInputChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      handleFileSelection(e.target.files);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      handleFileSelection(e.dataTransfer.files);
    }
  };

  const handleUseSamplePaper = () => {};

  const canAnalyze = Boolean(
    department &&
      selectedScheme === '2022' &&
      semester &&
      subject &&
      availableSubjects.length > 0 &&
      selectedFiles.length >= 1 &&
      selectedFiles.length <= 8 &&
      !isAnalyzing
  );

  const handleAnalyzeSubmit = async () => {
    if (!canAnalyze) return;
    setIsAnalyzing(true);
    setBackendLoading(true);
    setBackendError('');

    try {
      const formData = new FormData();
      selectedFiles.forEach((f) => {
        formData.append('files', f);
      });
      formData.append('department', department);
      formData.append('scheme', selectedScheme);
      formData.append('semester', semester);
      formData.append('subject', subject);

      const res = await fetch('http://127.0.0.1:8000/api/papers/analyze', {
        method: 'POST',
        body: formData,
      });

      const data = await res.json();
      if (!res.ok) {
        const msg =
          typeof data.detail === 'string'
            ? data.detail
            : Array.isArray(data.detail)
            ? data.detail.map((d) => d.msg).join(', ')
            : 'Backend se error aaya.';
        throw new Error(msg);
      }

      const scannedCount = data.analysis?.total_papers_in_db || selectedFiles.length;
      const maxAllowed = data.analysis?.max_papers_allowed || 8;

      const backendTopics = (data.analysis?.repeated_topics || []).map((t, idx) => ({
        module: `Topic ${idx + 1}`,
        topic: t.topic,
        marks: `${t.repeat_count}/${scannedCount} Papers`,
        weight: t.weight,
        repeated: `Repeated in ${t.repeat_count} of ${scannedCount} paper(s)`,
      }));

      const backendQuestions = (data.analysis?.repeated_items || []).map((item, idx) => ({
        question: item.question,
        concept: `Repeated in ${item.repeat_count} of ${item.total_papers_scanned} scanned paper(s)`,
        module: `Module ${(idx % 5) + 1}`,
        marks: `${item.repeat_count}x`,
        askedCount: item.repeat_count,
        years: (item.papers || []).join(', '),
        fromUploadedPdf: true,
      }));

      setReportData({
        scheme: selectedScheme,
        department,
        semester,
        subject,
        sourceLabel: `${selectedFiles.length} PDF(s) scanned (${scannedCount}/${maxAllowed} limit)`,
        isUploadedPdf: true,
        hasRealPdfText: true,
        pageEstimate: scannedCount,
        mismatchWarning: data.analysis?.mismatch_warning || '',
        topics: backendTopics,
        questions: backendQuestions,
      });

      setTopicModuleFilter('ALL');
      setQuestionModuleFilter('ALL');
      setQuestionSearch('');
      setCopiedQuestionIdx(null);
      setResultSection('repeated');
      goToTab('results');
    } catch (err) {
      setBackendError(
        err.message || 'Backend connect nahi ho pa raha. Check karo port 8000 chal raha hai ya nahi.'
      );
    } finally {
      setBackendLoading(false);
      setIsAnalyzing(false);
    }
  };

  const handleResetAnalysis = () => {
    setDepartment('');
    setSelectedScheme('');
    setSemester('');
    setSubject('');
    setSelectedFile(null);
    setSelectedFiles([]);
    setBackendError('');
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
    <div className={`page-wrapper ${darkMode ? 'app-dark-mode' : ''} ${activeTab === 'studio' ? 'studio-locked-page' : ''} ${activeTab === 'studio' && darkMode ? 'studio-dark-nav' : ''}`}>
      <style>{`
        .navbar {
          gap: 16px;
        }
        .navbar .brand,
        .navbar .nav-btn,
        .navbar .btn-primary,
        .navbar .btn-navy,
        .navbar .btn-secondary,
        .theme-toggle-btn {
          white-space: nowrap;
          flex-shrink: 0;
        }
        .navbar .nav-links {
          gap: 20px;
          flex-wrap: nowrap;
        }
        .theme-toggle-btn {
          height: 40px;
          padding: 0 14px;
          border-radius: 50px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          font-size: 0.86rem;
          font-weight: 600;
          border: 1.5px solid #93c5fd;
          background: #ffffff;
          color: #0f294a;
          cursor: pointer;
          transition: background 0.18s ease, border-color 0.18s ease, transform 0.16s ease, color 0.18s ease;
        }
        .theme-toggle-btn:hover {
          background: #eff6ff;
          border-color: #1d63dc;
          color: #1d63dc;
          transform: translateY(-1px);
        }
        .nav-back-btn {
          height: 36px;
          padding: 0 12px;
          border-radius: 999px;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-size: 0.84rem;
          font-weight: 650;
          border: 1.5px solid #cbd5e1;
          background: #ffffff;
          color: #0f294a;
          cursor: pointer;
          white-space: nowrap;
          flex-shrink: 0;
          transition: background 0.16s ease, border-color 0.16s ease, color 0.16s ease, transform 0.15s ease;
        }
        .nav-back-btn:hover:not(:disabled) {
          background: #eff6ff;
          border-color: #1d63dc;
          color: #1d63dc;
          transform: translateX(-2px);
        }
        .nav-back-btn:disabled {
          opacity: 0.4;
          cursor: not-allowed;
        }
        .page-wrapper.app-dark-mode .nav-back-btn,
        .page-wrapper.studio-dark-nav .nav-back-btn {
          background: #1e293b;
          border-color: #334155;
          color: #e2e8f0;
        }
        .page-wrapper.app-dark-mode .nav-back-btn:hover:not(:disabled),
        .page-wrapper.studio-dark-nav .nav-back-btn:hover:not(:disabled) {
          background: #273449;
          border-color: #60a5fa;
          color: #93c5fd;
        }

        /* ===== Global Dark Mode Across All Pages ===== */
        .page-wrapper.app-dark-mode {
          background: linear-gradient(135deg, #0b1220 0%, #0f172a 55%, #111c33 100%) !important;
          color: #f1f5f9 !important;
        }
        .page-wrapper.app-dark-mode .brand,
        .page-wrapper.app-dark-mode .nav-btn,
        .page-wrapper.app-dark-mode .hero-title,
        .page-wrapper.app-dark-mode .analyze-title,
        .page-wrapper.app-dark-mode .card-header,
        .page-wrapper.app-dark-mode .info-card h3,
        .page-wrapper.app-dark-mode .stat-text h4,
        .page-wrapper.app-dark-mode .report-header h3,
        .page-wrapper.app-dark-mode .practice-header h3,
        .page-wrapper.app-dark-mode .practice-q,
        .page-wrapper.app-dark-mode .topic-meta,
        .page-wrapper.app-dark-mode .chart-title,
        .page-wrapper.app-dark-mode .upload-zone p {
          color: #f1f5f9 !important;
        }
        .page-wrapper.app-dark-mode .hero-title span,
        .page-wrapper.app-dark-mode .analyze-title span,
        .page-wrapper.app-dark-mode .nav-btn.active,
        .page-wrapper.app-dark-mode .nav-btn:hover {
          color: #60a5fa !important;
        }
        .page-wrapper.app-dark-mode .nav-btn.active {
          border-bottom-color: #60a5fa !important;
        }
        .page-wrapper.app-dark-mode .hero-subtitle,
        .page-wrapper.app-dark-mode .analyze-subtitle,
        .page-wrapper.app-dark-mode .info-card p,
        .page-wrapper.app-dark-mode .stat-text p,
        .page-wrapper.app-dark-mode .practice-sub {
          color: #94a3b8 !important;
        }
        .page-wrapper.app-dark-mode .theme-toggle-btn {
          background: #1e293b;
          border-color: #334155;
          color: #facc15;
        }
        .page-wrapper.app-dark-mode .theme-toggle-btn:hover {
          background: #273449;
          border-color: #60a5fa;
          color: #fde047;
        }
        .page-wrapper.app-dark-mode .btn-navy {
          background: #1e293b;
          border: 1px solid #334155;
          color: #f8fafc;
        }
        .page-wrapper.app-dark-mode .btn-navy:hover {
          background: #273449;
        }
        .page-wrapper.app-dark-mode .btn-secondary {
          background: #1e293b;
          border-color: #334155;
          color: #93c5fd;
        }
        .page-wrapper.app-dark-mode .btn-secondary:hover {
          background: #273449;
          border-color: #60a5fa;
        }
        .page-wrapper.app-dark-mode .stats-bar,
        .page-wrapper.app-dark-mode .form-card,
        .page-wrapper.app-dark-mode .info-card,
        .page-wrapper.app-dark-mode .report-card,
        .page-wrapper.app-dark-mode .practice-card,
        .page-wrapper.app-dark-mode .laptop-screen {
          background: #111c30 !important;
          border-color: #243656 !important;
          box-shadow: 0 12px 30px rgba(0, 0, 0, 0.35) !important;
        }
        .page-wrapper.app-dark-mode .chart-box,
        .page-wrapper.app-dark-mode .check-item,
        .page-wrapper.app-dark-mode .upload-zone,
        .page-wrapper.app-dark-mode .practice-item,
        .page-wrapper.app-dark-mode .custom-select,
        .page-wrapper.app-dark-mode .filter-pill,
        .page-wrapper.app-dark-mode .copy-q-btn {
          background: #182640 !important;
          border-color: #2c4166 !important;
          color: #e2e8f0 !important;
        }
        .page-wrapper.app-dark-mode .custom-select option {
          background: #111c30;
          color: #f1f5f9;
        }
        .page-wrapper.app-dark-mode .stat-item:hover,
        .page-wrapper.app-dark-mode .check-item:hover {
          background: #1e293b !important;
        }
        .page-wrapper.app-dark-mode .stat-divider {
          background: #243656 !important;
        }
        .page-wrapper.app-dark-mode .report-header {
          border-bottom-color: #243656 !important;
        }
        .page-wrapper.app-dark-mode .report-badge,
        .page-wrapper.app-dark-mode .module-badge,
        .page-wrapper.app-dark-mode .freq-pill,
        .page-wrapper.app-dark-mode .concept-chip,
        .page-wrapper.app-dark-mode .subject-preview-pill {
          background: rgba(59, 130, 246, 0.18) !important;
          border-color: rgba(96, 165, 250, 0.35) !important;
          color: #93c5fd !important;
        }
        .page-wrapper.app-dark-mode .marks-badge {
          background: #1e293b !important;
          color: #cbd5e1 !important;
        }
        .page-wrapper.app-dark-mode .progress-track {
          background: #1e293b !important;
        }
        .page-wrapper.app-dark-mode .filter-pill.active {
          background: #2563eb !important;
          border-color: #2563eb !important;
          color: #ffffff !important;
        }
        .page-wrapper.app-dark-mode .bottom-waves path:first-child {
          fill: #1e3a8a;
          fill-opacity: 0.35;
        }
        .page-wrapper.app-dark-mode .bottom-waves path:last-child {
          fill: #1d4ed8;
          fill-opacity: 0.45;
        }
        .page-wrapper.app-dark-mode .dots-top-left,
        .page-wrapper.app-dark-mode .dots-bottom-right {
          opacity: 0.25;
        }
        :root {
          --ease-premium: cubic-bezier(0.22, 1, 0.36, 1);
          --ease-spring: cubic-bezier(0.34, 1.36, 0.64, 1);
        }

        @keyframes fadeUpGlide {
          0% { opacity: 0; transform: translateY(10px); }
          100% { opacity: 1; transform: translateY(0); }
        }

        @keyframes softScaleIn {
          0% { opacity: 0; transform: scale(0.98) translateY(6px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }

        @keyframes barGrowX {
          0% { transform: scaleX(0); }
          100% { transform: scaleX(1); }
        }
@keyframes alertSlideShake {
          0% { opacity: 0; transform: translateY(-8px) scale(0.985); }
          60% { opacity: 1; transform: translateY(2px) scale(1); }
          80% { transform: translateX(-4px); }
          100% { opacity: 1; transform: translateX(0); }
        }

        .vtu-alert-box {
          display: flex;
          align-items: flex-start;
          gap: 12px;
          max-width: 740px;
          margin: 16px auto 0;
          padding: 14px 18px;
          border-radius: 14px;
          background: linear-gradient(135deg, #fff5f5 0%, #fef2f2 100%);
          border: 1px solid #fecaca;
          border-left: 4px solid #dc2626;
          color: #991b1b;
          font-size: 0.88rem;
          font-weight: 500;
          line-height: 1.55;
          text-align: left;
          box-shadow: 0 10px 24px rgba(220, 38, 38, 0.08);
          animation: alertSlideShake 0.36s var(--ease-premium) both;
        }
        .anim-view-enter {
          animation: fadeUpGlide 0.28s var(--ease-premium) both;
        }

        .anim-card-stagger {
          animation: softScaleIn 0.3s var(--ease-premium) both;
        }

        .progress-fill {
          transform-origin: left center;
          animation: barGrowX 0.55s var(--ease-premium) both;
          transition: width 0.35s var(--ease-premium);
        }

        .form-card,
        .info-card,
        .report-card,
        .practice-card {
          transition: transform 0.2s var(--ease-premium), box-shadow 0.2s var(--ease-premium);
        }

        .form-card:hover,
        .info-card:hover {
          transform: translateY(-2px);
          box-shadow: 0 12px 24px rgba(29, 99, 220, 0.07);
        }

        .btn-primary,
        .btn-secondary,
        .btn-navy {
          transition: transform 0.16s var(--ease-spring), box-shadow 0.2s var(--ease-premium), background-color 0.2s ease;
        }

        .btn-primary:hover:not(:disabled),
        .btn-secondary:hover:not(:disabled),
        .btn-navy:hover:not(:disabled) {
          transform: translateY(-1px);
        }

        .print-full-report { display: none; }
        @media print {
          .navbar, .bottom-waves, .dots-top-left, .dots-bottom-right, .no-print, .screen-only-report {
            display: none !important;
          }
          .print-full-report { display: block !important; }
          .page-wrapper { background: #ffffff !important; padding: 0 !important; }
          .analyze-container { max-width: 100% !important; margin: 0 !important; padding: 12px !important; }
          .report-card, .practice-card {
            box-shadow: none !important;
            border: 1px solid #cbd5e1 !important;
            break-inside: avoid;
            margin-bottom: 16px !important;
          }
        }
        .filter-pill-row { display: flex; flex-wrap: wrap; gap: 8px; margin: 14px 0 18px; }
        .filter-pill {
          border: 1px solid #cbd5e1; background: #f8fafc; color: #334155;
          font-size: 0.78rem; font-weight: 600; padding: 6px 12px;
          border-radius: 999px; cursor: pointer; transition: all 0.18s ease;
        }
        .filter-pill:hover { border-color: #2563eb; color: #1d63dc; }
        .filter-pill.active {
          background: #1d63dc; border-color: #1d63dc; color: #ffffff;
        }
        .module-badge {
          display: inline-flex; align-items: center; gap: 5px;
          background: #eff6ff; color: #1d4ed8; border: 1px solid #bfdbfe;
          font-size: 0.72rem; font-weight: 700; padding: 2px 8px;
          border-radius: 6px; margin-right: 8px;
        }
        .marks-badge {
          display: inline-flex; align-items: center;
          background: #f1f5f9; color: #475569; font-size: 0.71rem;
          font-weight: 600; padding: 2px 7px; border-radius: 6px;
        }
        .concept-chip {
          display: inline-block; margin-top: 6px; font-size: 0.76rem;
          color: #1e3a8a; background: #eff6ff; border-left: 3px solid #2563eb;
          padding: 4px 9px; border-radius: 0 6px 6px 0;
        }
        .copy-q-btn {
          display: inline-flex; align-items: center; gap: 5px;
          border: 1px solid #cbd5e1; background: #ffffff; color: #334155;
          font-size: 0.75rem; font-weight: 600; padding: 5px 10px;
          border-radius: 8px; cursor: pointer; transition: all 0.18s ease;
        }
        .copy-q-btn:hover { border-color: #2563eb; color: #1d63dc; background: #eff6ff; }
        .subject-preview-pill {
          margin-top: 8px; padding: 6px 10px; border-radius: 8px;
          background: #eff6ff; border: 1px solid #dbeafe; color: #1e3a8a;
          font-size: 0.76rem; font-weight: 600; line-height: 1.4; word-break: break-word;
        }
      `}</style>

      <div className="dots-top-left"></div>
      <div className="dots-bottom-right"></div>

      {/* ================= NAVBAR ================= */}
      <header className="navbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexShrink: 0 }}>
          <button
            type="button"
            className="nav-back-btn"
            onClick={handleGoBack}
            disabled={tabHistory.length === 0}
            title={tabHistory.length > 0 ? 'Go back to previous page' : 'No previous page'}
            aria-label="Go back to previous page"
          >
            <ArrowLeft size={16} /> Back
          </button>

          <div
            className="brand"
            onClick={() => isAuthenticated && goToTab('home')}
            style={{ cursor: isAuthenticated ? 'pointer' : 'default' }}
          >
            <GraduationCap
              size={30}
              color={darkMode ? '#60a5fa' : '#0f294a'}
              strokeWidth={2.2}
            />
            <span>VTU PYQ Analyzer</span>
          </div>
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
              className={`nav-btn ${activeTab === 'studio' ? 'active' : ''}`}
              onClick={() => goToTab('studio')}
            >
              Exam Buddy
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
          style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}
        >
          {isAuthenticated && activeTab === 'home' && (
            <button
              type="button"
              className="btn-primary"
              onClick={() => goToTab('analyze')}
            >
              Start Analyzing <ArrowRight size={17} />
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

          <button
            type="button"
            className="theme-toggle-btn"
            onClick={toggleTheme}
            title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          >
            {darkMode ? (
              <>
                <Sun size={16} /> Light
              </>
            ) : (
              <>
                <Moon size={16} /> Dark
              </>
            )}
          </button>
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
            .auth-benefits { display: grid; gap: 14px; margin-top: 30px; }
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
            .auth-label-row label { margin-bottom: 0; }
            .auth-inline-link {
              border: 0; background: transparent; color: #1d63dc;
              font-size: .8rem; font-weight: 650; cursor: pointer; padding: 0;
            }
            .auth-inline-link:hover { text-decoration: underline; }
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
          `}</style>

          <main key={`auth-${activeTab}`} className="auth-page anim-view-enter">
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

            <div className="laptop-wrapper">
              <div className="laptop-screen">
                <div className="chart-box">
                  <div className="chart-title">Repeated Trends</div>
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

          <section className="stats-bar anim-card-stagger">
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
            className="cloud-header-icon"
          />
          <h1 className="analyze-title">
            Analyze Your <span>Question Paper</span>
          </h1>
          <p className="analyze-subtitle">
            Select your B.E. department, VTU scheme, semester (1st–8th), and
            subject to analyze repeated questions & concepts across 1 to 8 PDFs.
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
                <option value="2022">2022 Scheme (CBCS)</option>
                <option value="2025" disabled>
                  2025 Scheme (Coming Soon)
                </option>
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
            <div className="form-card">
              <div className="card-header">
                <div className="card-header-left">
                  <Upload size={20} className="card-icon" />
                  <span>Upload 1 to 8 Question Paper PDFs</span>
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
                  {selectedFiles.length > 0
                    ? `Selected (${selectedFiles.length}/8): ${selectedFiles.map((f) => f.name).join(', ')}`
                    : 'Drag & drop 1 to 8 VTU PDFs here or click to browse'}
                </p>
                <input
                  type="file"
                  accept=".pdf"
                  multiple
                  hidden
                  onChange={handleFileInputChange}
                />
              </label>
            </div>
          </div>

         {backendError && (
            <div className="vtu-alert-box" role="alert">
              <span
                style={{
                  width: '22px',
                  height: '22px',
                  borderRadius: '50%',
                  background: '#dc2626',
                  color: '#ffffff',
                  fontSize: '0.78rem',
                  fontWeight: 700,
                  display: 'grid',
                  placeItems: 'center',
                  flexShrink: 0,
                  marginTop: '1px'
                }}
              >
                !
              </span>
              <div>
                <div style={{ fontWeight: 700, color: '#7f1d1d', marginBottom: '2px' }}>
                  Validation Error
                </div>
                <div>{backendError}</div>
              </div>
            </div>
          )}

          <div className="action-row">
            <button
              type="button"
              className="btn-primary"
              onClick={handleAnalyzeSubmit}
              disabled={!canAnalyze}
            >
              <BarChart2 size={18} />{' '}
              {isAnalyzing || backendLoading ? 'Analyzing...' : 'Analyze Paper'}{' '}
              <ArrowRight size={18} />
            </button>

            <button
              type="button"
              className="btn-secondary"
              onClick={handleUseSamplePaper}
            >
              <Sparkles size={16} /> Use Sample VTU PDF
            </button>

            {(department || selectedScheme || semester || subject || selectedFiles.length > 0 || reportData) && (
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
          <CloudUpload size={40} strokeWidth={2.2} className="cloud-header-icon no-print" />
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
              </div>
{reportData.mismatchWarning && (
              <div className="auth-message error" role="alert" style={{ marginTop: '14px' }}>
                {reportData.mismatchWarning}
              </div>
            )}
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
{reportData.mismatchWarning && (
              <div className="auth-message error" role="alert" style={{ marginTop: '14px' }}>
                {reportData.mismatchWarning}
              </div>
            )}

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
                    <h3>{reportData.subject} — Module / Topic Concept Breakdown</h3>
                    <p style={{ fontSize: '0.84rem', color: '#475569', marginTop: '4px' }}>
                      Select a filter to inspect repeated concepts and related past questions.
                    </p>
                  </div>
                  <span className="report-badge">
                    Showing {filteredTopics.length} of {reportData.topics.length} Items
                  </span>
                </div>

                <div className="filter-pill-row no-print">
                  {['ALL', ...reportData.topics.map((t) => t.module)].map((mod) => (
                    <button
                      key={mod}
                      type="button"
                      className={`filter-pill ${topicModuleFilter === mod ? 'active' : ''}`}
                      onClick={() => setTopicModuleFilter(mod)}
                    >
                      {mod === 'ALL' ? 'All Repeated Topics' : mod}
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
                          <div
                            className="progress-fill"
                            style={{ width: `${item.weight}%` }}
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
                      Module / Topic Weightage Graph
                    </h4>
                    <p style={{ margin: '0 0 8px', color: '#64748b', fontSize: '0.76rem' }}>
                      Repeated question frequency weightage (%) across items
                    </p>
                    <svg
                      viewBox="0 0 360 230"
                      role="img"
                      aria-label="Bar graph showing the weightage of each analyzed module or topic"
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
                        const shortMod = item.module.replace('Module ', 'M').replace('Topic ', 'T');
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
                          {item.module.replace('Module ', 'M').replace('Topic ', 'T')}: {item.topic}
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
                        <div key={idx} className="practice-item" style={{ gap: '14px' }}>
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
                      placeholder="Search questions, concepts, or paper..."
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
                            Asked {qItem.askedCount}x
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

          {/* FULL PRINT VIEW */}
          <div className="print-full-report">
            <section className="report-card">
              <h3>Module / Topic Concept Weightage</h3>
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
                        Asked {qItem.askedCount}x • Seen in: {qItem.years}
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

      {/* ================= EXAM BUDDY VIEW ================= */}
      {activeTab === 'studio' && isAuthenticated && (
        <StudyStudio
          currentUser={currentUser}
          vtuCurriculum={VTU_CURRICULUM}
          latestReport={reportData}
          darkMode={darkMode}
        />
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
              <h3>Repeated Questions & Concepts</h3>
              <p>
                Compares 1 to 8 uploaded VTU PDFs to find repeated questions,
                core concepts, and topic weightage.
              </p>
            </div>
            <div className="info-card">
              <CheckCircle2 size={26} color="#1d63dc" />
              <h3>Search, Copy & PDF Export</h3>
              <p>
                Filter repeated VTU questions by module or keyword, copy in
                one click, and download or print a full PDF report.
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
              <h3>2. Upload 1 to 8 VTU PDFs</h3>
              <p>
                Select 1 to 8 PDF question papers and click Analyze Paper to
                extract and compare questions.
              </p>
            </div>
            <div className="info-card">
              <Layers size={26} color="#1d63dc" />
              <h3>3. Inspect Repeated Questions & Export</h3>
              <p>
                Filter questions, copy them easily, and download or print the
                complete PDF report.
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

          <div className="info-card" style={{ marginBottom: '24px' }}>
            <h3>All B.E. Branches, 1st to 8th Semester</h3>
            <p>
              VTU PYQ Analyzer organizes syllabus subjects by department,
              semester, and repeated question trends, helping students prepare
              smartly for VTU exams.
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