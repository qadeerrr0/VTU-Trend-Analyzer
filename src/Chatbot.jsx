import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Send,
  Sparkles,
  RefreshCw,
  BookOpenCheck,
  ListChecks
} from 'lucide-react';

function AnimatedRobotMascot({ size = 50 }) {
  return (
    <svg
      width={size}
      height={size * 1.18}
      viewBox="0 0 84 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className="exam-buddy-robot-svg"
    >
      <path d="M20 34C20 19.5 30 9 42 9C54 9 64 19.5 64 34" stroke="#1d63dc" strokeWidth="5.5" strokeLinecap="round" />
      <rect x="11" y="25" width="9" height="17" rx="4.5" fill="#2563eb" stroke="#0f294a" strokeWidth="2.4" />
      <rect x="64" y="25" width="9" height="17" rx="4.5" fill="#2563eb" stroke="#0f294a" strokeWidth="2.4" />
      <rect x="19" y="17" width="46" height="32" rx="16" fill="#ffffff" stroke="#0f294a" strokeWidth="2.6" />
      <rect x="25" y="23" width="34" height="20" rx="10" fill="#0f294a" />
      <g className="exam-buddy-eyes">
        <ellipse cx="35" cy="31.5" rx="3" ry="3.8" fill="#ffffff" />
        <ellipse cx="49" cy="31.5" rx="3" ry="3.8" fill="#ffffff" />
      </g>
      <path d="M38 37.5C39.6 39.4 44.4 39.4 46 37.5" stroke="#60a5fa" strokeWidth="2.4" strokeLinecap="round" />
      <rect x="34" y="49" width="16" height="4.5" rx="2.2" fill="#2563eb" />
      <path className="exam-buddy-arm-left" d="M24 56C17 59 15 66 18 71" stroke="#0f294a" strokeWidth="3.2" strokeLinecap="round" />
      <path className="exam-buddy-arm-right" d="M60 56C67 59 69 66 66 71" stroke="#0f294a" strokeWidth="3.2" strokeLinecap="round" />
      <rect x="25" y="53.5" width="34" height="25" rx="11" fill="#ffffff" stroke="#0f294a" strokeWidth="2.6" />
      <circle className="exam-buddy-core" cx="42" cy="66" r="5.5" fill="#3b82f6" stroke="#0f294a" strokeWidth="2" />
      <rect x="31" y="78.5" width="7.5" height="10" rx="3" fill="#dbeafe" stroke="#0f294a" strokeWidth="2.2" />
      <rect x="45.5" y="78.5" width="7.5" height="10" rx="3" fill="#dbeafe" stroke="#0f294a" strokeWidth="2.2" />
      <rect x="27" y="87" width="13.5" height="7.5" rx="3.75" fill="#2563eb" stroke="#0f294a" strokeWidth="2.2" />
      <rect x="43.5" y="87" width="13.5" height="7.5" rx="3.75" fill="#2563eb" stroke="#0f294a" strokeWidth="2.2" />
    </svg>
  );
}

export default function Chatbot({ reportData }) {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState([]);
  const bottomRef = useRef(null);

  useEffect(() => {
    if (!reportData) return;
    setMessages([
      {
        role: 'assistant',
        text: `Hi! I'm Exam Buddy for ${reportData.subject}. Ask any question from your ${reportData.questions.length} extracted questions — I'll write a complete, detailed VTU exam-ready answer with diagrams and headings.`
      }
    ]);
  }, [reportData?.subject, reportData?.questions?.length]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading, isOpen]);

  const sendMessage = async (customPrompt = null, action = 'chat') => {
    const query = (customPrompt || input).trim();
    if (!query || loading) return;

    setMessages((prev) => [...prev, { role: 'user', text: query }]);
    if (!customPrompt) setInput('');
    setLoading(true);

    try {
      const res = await fetch('http://127.0.0.1:8000/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          subject: reportData.subject,
          department: reportData.department,
          semester: reportData.semester,
          scheme: reportData.scheme,
          repeated_topics: reportData.topics || [],
          repeated_questions: reportData.questions || [],
          message: query,
          action
        })
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.detail || 'Unable to generate response right now.');
      }

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: data.reply || 'No response generated.' }
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text:
            err.message ||
            'Could not reach Exam Buddy service. Make sure FastAPI is running on port 8000.'
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  if (!reportData) return null;

  return (
    <div className="no-print exam-buddy-container">
      <style>{`
        .exam-buddy-container { position: fixed; right: 22px; bottom: 20px; z-index: 1200; }
        @keyframes buddyRobotFloat { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-4px); } }
        @keyframes buddyRobotBlink { 0%, 44%, 48%, 92%, 96%, 100% { transform: scaleY(1); } 46%, 94% { transform: scaleY(0.12); } }
        @keyframes buddyCoreGlow { 0%, 100% { fill: #3b82f6; } 50% { fill: #93c5fd; } }
        @keyframes buddyWaveRight { 0%, 100% { transform: rotate(0deg); } 50% { transform: rotate(-10deg); } }
        .exam-buddy-robot-svg { animation: buddyRobotFloat 2.8s ease-in-out infinite; filter: drop-shadow(0 6px 10px rgba(15, 41, 74, 0.28)); }
        .exam-buddy-eyes { transform-box: fill-box; transform-origin: center; animation: buddyRobotBlink 4.2s infinite; }
        .exam-buddy-core { animation: buddyCoreGlow 1.8s ease-in-out infinite; }
        .exam-buddy-arm-right { transform-box: fill-box; transform-origin: top left; animation: buddyWaveRight 2.2s ease-in-out infinite; }
        .exam-buddy-launcher {
          position: relative; display: inline-flex; align-items: center;
          padding: 13px 68px 13px 22px; border-radius: 18px;
          border: 1.5px solid #60a5fa; background: linear-gradient(125deg, #0b2559 0%, #1d63dc 100%);
          color: #ffffff; font-size: 1.02rem; font-weight: 800; letter-spacing: 0.3px;
          cursor: pointer; box-shadow: 0 14px 32px rgba(15, 52, 116, 0.36);
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }
        .exam-buddy-launcher:hover { transform: translateY(-2px); box-shadow: 0 18px 38px rgba(29, 99, 220, 0.44); }
        .exam-buddy-window {
          width: min(440px, calc(100vw - 24px)); height: min(580px, 80vh);
          background: #ffffff; border: 1px solid #bfdbfe; border-radius: 22px;
          box-shadow: 0 24px 60px rgba(15, 41, 74, 0.24);
          display: flex; flex-direction: column; overflow: hidden;
        }
        @media (max-width: 640px) {
          .exam-buddy-container { right: 12px; bottom: 12px; }
          .exam-buddy-launcher { padding: 10px 58px 10px 16px; font-size: 0.9rem; border-radius: 15px; }
          .exam-buddy-window { width: calc(100vw - 24px); height: 76vh; border-radius: 18px; }
        }
      `}</style>

      {!isOpen && (
        <button type="button" className="exam-buddy-launcher" onClick={() => setIsOpen(true)} aria-label="Open Exam Buddy">
          <span>Exam Buddy</span>
          <span style={{ position: 'absolute', right: '8px', bottom: '2px', pointerEvents: 'none', display: 'flex', alignItems: 'flex-end' }}>
            <AnimatedRobotMascot size={46} />
          </span>
        </button>
      )}

      {isOpen && (
        <div className="exam-buddy-window">
          <div style={{ background: 'linear-gradient(120deg, #0f3474 0%, #1d63dc 100%)', color: '#ffffff', padding: '10px 14px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <div style={{ width: '40px', height: '40px', borderRadius: '50%', background: '#eff6ff', border: '2px solid #93c5fd', display: 'grid', placeItems: 'center', overflow: 'hidden', flexShrink: 0 }}>
                <AnimatedRobotMascot size={30} />
              </div>
              <div style={{ textAlign: 'left' }}>
                <div style={{ fontWeight: 800, fontSize: '0.98rem', letterSpacing: '0.2px' }}>Exam Buddy</div>
                <div style={{ fontSize: '0.72rem', color: '#dbeafe' }}>{reportData.subject.split(' - ')[0]}</div>
              </div>
            </div>

            <button type="button" onClick={() => setIsOpen(false)} aria-label="Close Exam Buddy" style={{ border: 0, background: 'rgba(255,255,255,0.16)', color: '#ffffff', width: '30px', height: '30px', borderRadius: '8px', display: 'grid', placeItems: 'center', cursor: 'pointer' }}>
              <X size={16} />
            </button>
          </div>

          <div style={{ padding: '8px 10px', background: '#f8fbff', borderBottom: '1px solid #e2e8f0', display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
            <button type="button" className="filter-pill" disabled={loading} onClick={() => sendMessage('Show all alternative ways VTU rephrases the top repeated questions from these papers.', 'rephrase')} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.7rem', padding: '5px 8px' }}>
              <RefreshCw size={12} /> Rephrase Top Qs
            </button>
            <button type="button" className="filter-pill" disabled={loading} onClick={() => sendMessage('Write a full, detailed 10-marks VTU exam answer for the #1 most repeated question with diagram, headings, and bullet points.', 'structure')} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.7rem', padding: '5px 8px' }}>
              <BookOpenCheck size={12} /> Full 10M Answer
            </button>
            <button type="button" className="filter-pill" disabled={loading} onClick={() => sendMessage('Give me a detailed last-night revision guide covering the top 5 repeated questions with key exam points.', 'revision')} style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '0.7rem', padding: '5px 8px' }}>
              <ListChecks size={12} /> Last-Night Revision
            </button>
          </div>

          <div style={{ flex: 1, overflowY: 'auto', padding: '12px', display: 'flex', flexDirection: 'column', gap: '10px', background: '#ffffff', textAlign: 'left' }}>
            {messages.map((m, idx) => (
              <div key={idx} style={{ alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', maxWidth: '90%', padding: '10px 13px', borderRadius: m.role === 'user' ? '14px 14px 4px 14px' : '14px 14px 14px 4px', background: m.role === 'user' ? '#1d63dc' : '#f1f5f9', color: m.role === 'user' ? '#ffffff' : '#0f294a', fontSize: '0.82rem', lineHeight: 1.58, whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                {m.text}
              </div>
            ))}

            {loading && (
              <div style={{ alignSelf: 'flex-start', padding: '9px 13px', borderRadius: '14px', background: '#eff6ff', color: '#1d4ed8', fontSize: '0.8rem', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                <Sparkles size={14} /> Writing detailed VTU answer...
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          <form onSubmit={(e) => { e.preventDefault(); sendMessage(); }} style={{ padding: '9px 10px', borderTop: '1px solid #e2e8f0', display: 'flex', gap: '8px', background: '#f8fafc' }}>
            <input type="text" value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask Exam Buddy any exam question..." style={{ flex: 1, minWidth: 0, border: '1px solid #cbd5e1', borderRadius: '10px', padding: '9px 11px', fontSize: '0.82rem', outline: 'none' }} />
            <button type="submit" className="btn-primary" disabled={loading || !input.trim()} style={{ padding: '8px 13px', borderRadius: '10px', flexShrink: 0 }}>
              <Send size={15} />
            </button>
          </form>
        </div>
      )}
    </div>
  );
}