
import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Plus, PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen,
  Upload, FileText, Trash2, ArrowUp, ArrowLeft, Copy, Check, RefreshCw, Sparkles,
  AudioLines, Video, FileSpreadsheet, HelpCircle, X, Download, Printer,
  BookOpen, Loader2, CheckCircle2, AlertCircle
} from 'lucide-react';
import './StudyStudio.css';

const API_HOST = 'http://127.0.0.1:8000';
const STUDIO_API = `${API_HOST}/api/studio`;

const ANSWER_MODES = [
  { id: 'standard', label: 'Standard' },
  { id: '2-mark', label: '2-Mark' },
  { id: '5-mark', label: '5-Mark' },
  { id: '10-mark', label: '10-Mark' },
  { id: 'step-by-step', label: 'Step-by-Step' }
];

async function readResponse(res, fallbackMessage = 'Request failed.') {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.detail || data.message || fallbackMessage);
  }
  return data;
}

function sanitizePdfText(str) {
  return String(str || '')
    .replace(/[^\x20-\x7E]/g, '-')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapPdfLines(text, maxChars = 86) {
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

function downloadSimplePdf(fileName, title, textLines) {
  const pages = [];
  let current = [];
  const maxPerPage = 46;

  const push = (text, size = 10, bold = false) => {
    if (current.length >= maxPerPage) {
      pages.push(current);
      current = [];
    }
    current.push({ text, size, bold });
  };

  push(title, 14, true);
  push('------------------------------------------------------------------------------------', 9, false);
  push('', 6, false);

  textLines.forEach((raw) => {
    const original = String(raw || '');
    const clean = original.replace(/\*\*/g, '').replace(/^#{1,4}\s+/, '');

    if (!clean.trim()) {
      push('', 6, false);
      return;
    }

    const isHeading =
      /^#{1,4}\s+/.test(original) ||
      /^Q\d+\./.test(clean);

    wrapPdfLines(clean, 84).forEach((line) => {
      push(line, isHeading ? 10 : 9, isHeading);
    });
  });

  if (current.length) pages.push(current);

  const objects = [];
  const pageKids = [];

  for (let p = 0; p < pages.length; p += 1) {
    const pageId = 5 + p * 2;
    const contentId = pageId + 1;

    pageKids.push(`${pageId} 0 R`);

    const ops = ['BT'];
    let y = 760;

    for (const item of pages[p]) {
      ops.push(`${item.bold ? '/F2' : '/F1'} ${item.size} Tf`);
      ops.push(`45 ${y} Td`);
      ops.push(`(${sanitizePdfText(item.text)}) Tj`);
      ops.push(`-45 ${-y} Td`);
      y -= item.size + 5;
    }

    ops.push('ET');

    const stream = ops.join('\n');

    objects[pageId] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`;

    objects[contentId] =
      `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`;
  }

  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>';
  objects[2] =
    `<< /Type /Pages /Kids [${pageKids.join(' ')}] /Count ${pages.length} >>`;
  objects[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>';
  objects[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>';

  let pdf = '%PDF-1.4\n';
  const offsets = [0];

  for (let id = 1; id < objects.length; id += 1) {
    offsets[id] = pdf.length;
    pdf += `${id} 0 obj\n${objects[id]}\nendobj\n`;
  }

  const xref = pdf.length;

  pdf += `xref\n0 ${objects.length}\n0000000000 65535 f \n`;

  for (let id = 1; id < objects.length; id += 1) {
    pdf += `${String(offsets[id]).padStart(10, '0')} 00000 n \n`;
  }

  pdf +=
    `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`;

  const blob = new Blob([pdf], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');

  a.href = url;
  a.download = `${String(fileName || 'document').replace(/[^a-zA-Z0-9]+/g, '_')}.pdf`;
  document.body.appendChild(a);
  a.click();
  a.remove();

  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function renderInlineBold(text) {
  const cleaned = String(text || '').replace(/\$([^$\n]+)\$/g, '$1');
  const parts = cleaned.split(/(\*\*[^*]+\*\*|\*[^*\n]+\*)/g);

  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }

    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return <em key={i}>{part.slice(1, -1)}</em>;
    }

    return part;
  });
}

function parseTableRow(line) {
  let s = line.trim();

  if (s.startsWith('|')) s = s.slice(1);
  if (s.endsWith('|')) s = s.slice(0, -1);

  return s.split('|').map((cell) => cell.trim());
}

function isTableSeparator(line) {
  const t = line.trim();
  return t.includes('|') && /^\|?[\s:|-]+\|?$/.test(t) && t.includes('-');
}

function FormattedMessage({ text }) {
  const lines = String(text || '').split('\n');
  const elements = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();

    if (!line) {
      elements.push(<div key={`sp-${i}`} style={{ height: '6px' }} />);
      i += 1;
      continue;
    }

    if (/^```/.test(line)) {
      i += 1;
      continue;
    }

    if (/^[-*_]{3,}$/.test(line)) {
      elements.push(<hr key={`hr-${i}`} className="nlm-md-hr" />);
      i += 1;
      continue;
    }

    if (
      line.includes('|') &&
      i + 1 < lines.length &&
      isTableSeparator(lines[i + 1])
    ) {
      const headers = parseTableRow(line);
      const rows = [];

      i += 2;

      while (i < lines.length && lines[i].trim().includes('|')) {
        const rowLine = lines[i].trim();

        if (!isTableSeparator(rowLine)) {
          rows.push(parseTableRow(rowLine));
        }

        i += 1;
      }

      elements.push(
        <div key={`tbl-${i}`} className="nlm-table-wrap">
          <table className="nlm-table">
            <thead>
              <tr>
                {headers.map((h, hi) => (
                  <th key={hi}>{renderInlineBold(h)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, ri) => (
                <tr key={ri}>
                  {headers.map((_, ci) => (
                    <td key={ci}>{renderInlineBold(r[ci] || '')}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );

      continue;
    }

    const imgMatch = line.match(/^!\[(.*?)\]\((.*?)\)$/);

    if (imgMatch) {
      const alt = imgMatch[1] || 'Reference Diagram';
      const rawUrl = imgMatch[2];
      const fullUrl = rawUrl.startsWith('http')
        ? rawUrl
        : `${API_HOST}${rawUrl.startsWith('/') ? '' : '/'}${rawUrl}`;

      elements.push(
        <div key={`img-${i}`} className="nlm-diagram-card">
          <img src={fullUrl} alt={alt} />
          <div className="nlm-diagram-foot">
            <span>{alt}</span>
            <a className="nlm-chip" href={fullUrl} download>
              <Download size={12} /> Download Diagram
            </a>
          </div>
        </div>
      );

      i += 1;
      continue;
    }

    if (/^#{1,4}\s+/.test(line)) {
      elements.push(
        <div key={`h-${i}`} className="nlm-md-h">
          {renderInlineBold(line.replace(/^#{1,4}\s+/, ''))}
        </div>
      );

      i += 1;
      continue;
    }

    if (/^[-*•]\s+/.test(line)) {
      elements.push(
        <div key={`li-${i}`} className="nlm-md-li">
          • {renderInlineBold(line.replace(/^[-*•]\s+/, ''))}
        </div>
      );

      i += 1;
      continue;
    }

    elements.push(
      <p key={`p-${i}`} className="nlm-md-p">
        {renderInlineBold(line)}
      </p>
    );

    i += 1;
  }

  return <div>{elements}</div>;
}

export default function StudyStudio({
  currentUser,
  vtuCurriculum,
  darkMode = true
}) {
  const [leftCollapsed, setLeftCollapsed] = useState(false);
  const [rightCollapsed, setRightCollapsed] = useState(false);

  const [notebooks, setNotebooks] = useState([]);
  const [activeNb, setActiveNb] = useState(null);
  const [sources, setSources] = useState([]);
  const [selectedSourceIds, setSelectedSourceIds] = useState([]);

  const [conversations, setConversations] = useState([]);
  const [activeConvId, setActiveConvId] = useState(null);
  const [messages, setMessages] = useState([]);
  const [chatInput, setChatInput] = useState('');
  const [answerMode, setAnswerMode] = useState('standard');
  const [sendingChat, setSendingChat] = useState(false);
  const [chatElapsed, setChatElapsed] = useState(0);
  const [copiedId, setCopiedId] = useState(null);

  const [outputs, setOutputs] = useState([]);
  const [generatingTool, setGeneratingTool] = useState('');
  const [toolElapsed, setToolElapsed] = useState(0);
  const [activeOutputPage, setActiveOutputPage] = useState(null);
  const [topicFocus, setTopicFocus] = useState('');

  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizError, setQuizError] = useState('');
  const [quizUnanswered, setQuizUnanswered] = useState([]);

  const [createOpen, setCreateOpen] = useState(false);
  const [formTitle, setFormTitle] = useState('');
  const [formDept, setFormDept] = useState('');
  const [formSemester, setFormSemester] = useState('');
  const [formSubject, setFormSubject] = useState('');

  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const chatScrollRef = useRef(null);

  const userId = currentUser?.id || currentUser?.email || 'guest';

  const departments = Object.keys(vtuCurriculum || {});

  const semesters = [
    '1st Semester',
    '2nd Semester',
    '3rd Semester',
    '4th Semester',
    '5th Semester',
    '6th Semester',
    '7th Semester',
    '8th Semester'
  ];

  const subjects =
    formDept && formSemester
      ? vtuCurriculum?.[formDept]?.[formSemester] || []
      : [];

  useEffect(() => {
    if (!sendingChat) {
      setChatElapsed(0);
      return undefined;
    }

    const timer = setInterval(() => {
      setChatElapsed((s) => s + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [sendingChat]);

  useEffect(() => {
    if (!generatingTool) {
      setToolElapsed(0);
      return undefined;
    }

    const timer = setInterval(() => {
      setToolElapsed((s) => s + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, [generatingTool]);

  const fetchDashboard = useCallback(async (selectId = null) => {
    try {
      const res = await fetch(`${STUDIO_API}/dashboard`, {
        headers: { 'X-User-Id': String(userId) }
      });

      const data = await readResponse(res, 'Failed to load Studio.');
      const nbs = data.notebooks || [];

      setNotebooks(nbs);

      if (selectId) {
        const found = nbs.find((n) => String(n.id) === String(selectId));
        if (found) setActiveNb(found);
      } else if (nbs.length > 0) {
        setActiveNb((current) => {
          if (current && nbs.some((n) => String(n.id) === String(current.id))) {
            return nbs.find((n) => String(n.id) === String(current.id));
          }
          return nbs[0];
        });
      } else {
        setActiveNb(null);
      }
    } catch (err) {
      setError(err.message || 'Failed to load Studio.');
    }
  }, [userId]);

  const loadNotebookData = useCallback(async (nb) => {
    if (!nb) {
      setSources([]);
      setSelectedSourceIds([]);
      setOutputs([]);
      setConversations([]);
      setActiveConvId(null);
      setMessages([]);
      return;
    }

    try {
      const headers = { 'X-User-Id': String(userId) };

      const [srcRes, convRes, outRes] = await Promise.all([
        fetch(`${STUDIO_API}/notebooks/${nb.id}/sources`, { headers }),
        fetch(`${STUDIO_API}/notebooks/${nb.id}/conversations`, { headers }),
        fetch(`${STUDIO_API}/notebooks/${nb.id}/outputs`, { headers })
      ]);

      const [srcData, convData, outData] = await Promise.all([
        readResponse(srcRes, 'Failed to load sources.'),
        readResponse(convRes, 'Failed to load conversations.'),
        readResponse(outRes, 'Failed to load outputs.')
      ]);

      const srcList = srcData.sources || [];

      setSources(srcList);
      setSelectedSourceIds(srcList.map((s) => s.id));
      setOutputs(outData.outputs || []);

      const convs = convData.conversations || [];

      setConversations(convs);

      if (convs.length > 0) {
        const firstConversation = convs[0];

        setActiveConvId(firstConversation.id);

        const msgRes = await fetch(
          `${STUDIO_API}/conversations/${firstConversation.id}/messages`,
          { headers }
        );

        const msgData = await readResponse(msgRes, 'Failed to load messages.');
        setMessages(msgData.messages || []);
      } else {
        setActiveConvId(null);
        setMessages([]);
      }
    } catch (err) {
      setError(err.message || 'Failed to load notebook data.');
    }
  }, [userId]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  useEffect(() => {
    loadNotebookData(activeNb);
  }, [activeNb, loadNotebookData]);

  useEffect(() => {
    const el = chatScrollRef.current;

    if (el) {
      el.scrollTo({
        top: el.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages, sendingChat]);

  const ensureActiveNotebook = async () => {
    if (activeNb) return activeNb;

    const res = await fetch(`${STUDIO_API}/notebooks`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-User-Id': String(userId)
      },
      body: JSON.stringify({
        title: 'Untitled notebook',
        department: '',
        scheme: '2022',
        semester: '',
        subject: ''
      })
    });

    const data = await readResponse(res, 'Could not initialize workspace.');
    const created = data.notebook;

    if (!created) {
      throw new Error('The server did not return the created notebook.');
    }

    setNotebooks((prev) => [created, ...prev]);
    setActiveNb(created);

    return created;
  };

  const handleCreateNotebook = async (e) => {
    e.preventDefault();

    if (!formTitle.trim()) return;

    setError('');

    try {
      const res = await fetch(`${STUDIO_API}/notebooks`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-User-Id': String(userId)
        },
        body: JSON.stringify({
          title: formTitle.trim(),
          department: formDept,
          scheme: '2022',
          semester: formSemester,
          subject: formSubject
        })
      });

      const data = await readResponse(res, 'Could not create notebook.');

      setCreateOpen(false);
      setFormTitle('');
      setFormDept('');
      setFormSemester('');
      setFormSubject('');

      await fetchDashboard(data.notebook?.id);
    } catch (err) {
      setError(err.message || 'Could not create notebook.');
    }
  };

  const handleDeleteNotebook = async () => {
    if (!activeNb) return;

    if (!window.confirm(`Delete notebook "${activeNb.title}"?`)) return;

    try {
      const res = await fetch(`${STUDIO_API}/notebooks/${activeNb.id}`, {
        method: 'DELETE',
        headers: { 'X-User-Id': String(userId) }
      });

      await readResponse(res, 'Could not delete notebook.');

      setActiveNb(null);
      setActiveOutputPage(null);
      await fetchDashboard();
    } catch (err) {
      setError(err.message || 'Could not delete notebook.');
    }
  };

  const handleUploadSources = async (e) => {
    if (!e.target.files?.length) return;

    const files = Array.from(e.target.files);

    setUploading(true);
    setError('');

    try {
      const nb = await ensureActiveNotebook();
      const fd = new FormData();

      files.forEach((f) => fd.append('files', f));

      const res = await fetch(
        `${STUDIO_API}/notebooks/${nb.id}/sources/upload`,
        {
          method: 'POST',
          headers: { 'X-User-Id': String(userId) },
          body: fd
        }
      );

      await readResponse(res, 'Upload failed.');
      await loadNotebookData(nb);
    } catch (err) {
      setError(err.message || 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleDeleteSource = async (sourceId) => {
    if (!activeNb) return;

    try {
      const res = await fetch(
        `${STUDIO_API}/notebooks/${activeNb.id}/sources/${sourceId}`,
        {
          method: 'DELETE',
          headers: { 'X-User-Id': String(userId) }
        }
      );

      await readResponse(res, 'Could not delete source.');
      await loadNotebookData(activeNb);
    } catch (err) {
      setError(err.message || 'Could not delete source.');
    }
  };

  const toggleSourceCheck = (id) => {
    setSelectedSourceIds((prev) =>
      prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id]
    );
  };

  const sendChatMessage = async (customText = null) => {
    const text = (customText ?? chatInput).trim();

    if (!text || sendingChat) return;

    setError('');
    setSendingChat(true);

    if (customText === null) {
      setChatInput('');
    }

    const userMsgId = `tmp-u-${Date.now()}`;
    const streamMsgId = `tmp-a-${Date.now() + 1}`;

    setMessages((prev) => [
      ...prev,
      {
        id: userMsgId,
        role: 'user',
        content: text,
        citations: []
      },
      {
        id: streamMsgId,
        role: 'assistant',
        content: '',
        citations: [],
        streaming: true
      }
    ]);

    try {
      const nb = await ensureActiveNotebook();

      const res = await fetch(
        `${STUDIO_API}/notebooks/${nb.id}/chat/stream`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-User-Id': String(userId)
          },
          body: JSON.stringify({
            message: text,
            conversation_id: activeConvId,
            answer_mode: answerMode,
            source_ids: selectedSourceIds.length
              ? selectedSourceIds
              : null
          })
        }
      );

      if (!res.ok || !res.body) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.detail || 'Chat stream failed.');
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder('utf-8');
      let buffer = '';

      const processEvent = (eventText) => {
        const line = eventText
          .split('\n')
          .find((item) => item.trim().startsWith('data:'));

        if (!line) return;

        let payload;

        try {
          payload = JSON.parse(line.trim().slice(5).trim());
        } catch {
          return;
        }

        if (payload.type === 'meta') {
          if (payload.conversation_id) {
            setActiveConvId(payload.conversation_id);
          }

          setMessages((prev) =>
            prev.map((m) =>
              m.id === streamMsgId
                ? { ...m, citations: payload.citations || [] }
                : m
            )
          );
        } else if (payload.type === 'delta') {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === streamMsgId
                ? {
                    ...m,
                    content: (m.content || '') + (payload.text || '')
                  }
                : m
            )
          );
        } else if (payload.type === 'done' && payload.message) {
          setMessages((prev) =>
            prev.map((m) =>
              m.id === streamMsgId
                ? { ...payload.message, streaming: false }
                : m
            )
          );
        } else if (payload.type === 'error') {
          throw new Error(payload.detail || 'Streaming error.');
        }
      };

      while (true) {
        const { value, done } = await reader.read();

        if (done) break;

        buffer += decoder.decode(value, { stream: true });

        const events = buffer.split('\n\n');
        buffer = events.pop() || '';

        for (const eventText of events) {
          processEvent(eventText);
        }
      }

      buffer += decoder.decode();

      if (buffer.trim()) {
        processEvent(buffer);
      }

      setMessages((prev) =>
        prev.map((m) =>
          m.id === streamMsgId
            ? { ...m, streaming: false }
            : m
        )
      );
    } catch (err) {
      setError(err.message || 'Chat request failed.');

      setMessages((prev) =>
        prev.filter((m) => m.id !== streamMsgId || m.content)
      );
    } finally {
      setSendingChat(false);
    }
  };

  const openOutputPage = (output) => {
    setActiveOutputPage(output);
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizError('');
    setQuizUnanswered([]);
  };

  const runStudioTool = async (toolType) => {
    if (generatingTool) return;

    setGeneratingTool(toolType);
    setError('');

    try {
      const nb = await ensureActiveNotebook();

      const res = await fetch(
        `${STUDIO_API}/notebooks/${nb.id}/studio/${toolType}`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'X-User-Id': String(userId)
          },
          body: JSON.stringify({
            topic_focus: topicFocus.trim(),
            length_mode: 'detailed',
            report_type: 'exam_guide',
            num_questions: 20,
            difficulty: 'medium',
            source_ids: selectedSourceIds.length
              ? selectedSourceIds
              : null,
            conversation_id: activeConvId
          })
        }
      );

      const data = await readResponse(
        res,
        `Failed to generate ${toolType}.`
      );

      if (!data.output) {
        throw new Error('The server did not return the generated output.');
      }

      setOutputs((prev) => [data.output, ...prev]);
      openOutputPage(data.output);
    } catch (err) {
      setError(err.message || `Failed to generate ${toolType}.`);
    } finally {
      setGeneratingTool('');
    }
  };

  const handleSubmitQuiz = (qs) => {
    const missing = [];

    qs.forEach((_, idx) => {
      if (quizAnswers[idx] === undefined) {
        missing.push(idx);
      }
    });

    if (missing.length > 0) {
      setQuizUnanswered(missing);

      const qLabels = missing.map((i) => `Q${i + 1}`);

      const preview =
        qLabels.length > 8
          ? `${qLabels.slice(0, 8).join(', ')} and ${qLabels.length - 8} more`
          : qLabels.join(', ');

      setQuizError(
        `Please answer all ${qs.length} questions before submitting. Unanswered (${missing.length}): ${preview}`
      );

      const firstEl = document.getElementById(
        `nlm-quiz-q-${missing[0]}`
      );

      if (firstEl) {
        firstEl.scrollIntoView({
          behavior: 'smooth',
          block: 'center'
        });
      }

      return;
    }

    setQuizError('');
    setQuizUnanswered([]);
    setQuizSubmitted(true);
  };

  const handleDeleteOutput = async (id, e) => {
    if (e) e.stopPropagation();

    try {
      const res = await fetch(`${STUDIO_API}/outputs/${id}`, {
        method: 'DELETE',
        headers: { 'X-User-Id': String(userId) }
      });

      await readResponse(res, 'Could not delete output.');

      setOutputs((prev) => prev.filter((o) => o.id !== id));

      if (activeOutputPage?.id === id) {
        setActiveOutputPage(null);
      }
    } catch (err) {
      setError(err.message || 'Could not delete output.');
    }
  };

  const handleCopy = async (text, id) => {
    try {
      await navigator.clipboard.writeText(String(text || ''));
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1500);
    } catch {
      setError('Could not copy text. Check browser clipboard permissions.');
    }
  };

  const downloadTextFile = (title, content, ext = 'txt') => {
    const blob = new Blob([content], {
      type: 'text/plain;charset=utf-8'
    });

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');

    a.href = url;
    a.download =
      `${String(title || 'document').replace(/[^a-zA-Z0-9]+/g, '_')}.${ext}`;

    document.body.appendChild(a);
    a.click();
    a.remove();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDownloadQuizPdf = (output) => {
    const qs = output.content.questions || [];
    const lines = [];

    qs.forEach((q, idx) => {
      lines.push(`Q${idx + 1}. ${q.question}`);

      (q.options || []).forEach((opt, oi) => {
        lines.push(`   ${String.fromCharCode(65 + oi)}. ${opt}`);
      });

      lines.push('');
    });

    lines.push('=== ANSWER KEY & EXPLANATIONS ===');
    lines.push('');

    qs.forEach((q, idx) => {
      const letter = String.fromCharCode(65 + (q.correct_index ?? 0));
      lines.push(`Q${idx + 1}: ${letter} - ${q.explanation || ''}`);
    });

    downloadSimplePdf(
      output.title,
      `${output.title} (${qs.length} MCQs)`,
      lines
    );
  };

  const handleDownloadReportPdf = (output) => {
    const mdLines = String(output.content.markdown || '').split('\n');

    downloadSimplePdf(
      output.title,
      output.title,
      mdLines
    );
  };

  const handleDownloadTranscript = (output) => {
    const text = (output.content.dialogue || [])
      .map((line) => `${line.speaker}: ${line.text}`)
      .join('\n\n');

    downloadTextFile(
      `${output.title}_Transcript`,
      text,
      'txt'
    );
  };

  const gridClass =
    `nlm-grid ${leftCollapsed ? 'left-collapsed' : ''} ${rightCollapsed ? 'right-collapsed' : ''}`;

  const displayTitle = activeNb?.title || 'Untitled notebook';

  return (
    <div className={`nlm-shell ${darkMode ? '' : 'nlm-light'}`}>
      {activeOutputPage ? (
        <div className="nlm-fullpage">
          <div className="nlm-fullpage-header">
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              minWidth: 0
            }}>
              <button
                type="button"
                className="nlm-pill-btn"
                onClick={() => setActiveOutputPage(null)}
              >
                <ArrowLeft size={15} /> Back to Studio
              </button>

              <div style={{ minWidth: 0 }}>
                <div style={{
                  fontWeight: 750,
                  fontSize: '1.02rem',
                  overflow: 'hidden',
                  textOverflow: 'ellipsis',
                  whiteSpace: 'nowrap'
                }}>
                  {activeOutputPage.title}
                </div>

                <div style={{
                  fontSize: '0.75rem',
                  color: 'var(--nlm-muted)',
                  textTransform: 'capitalize'
                }}>
                  Exam Buddy • {activeOutputPage.material_type}
                </div>
              </div>
            </div>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              flexWrap: 'wrap'
            }}>
              {activeOutputPage.material_type === 'audio' && (
                <>
                  <a
                    className="nlm-pill-btn primary"
                    href={`${API_HOST}${activeOutputPage.content.audio_url}`}
                    download
                  >
                    <Download size={14} /> Download MP3
                  </a>

                  <button
                    type="button"
                    className="nlm-pill-btn"
                    onClick={() => handleDownloadTranscript(activeOutputPage)}
                  >
                    <Download size={14} /> Transcript (.txt)
                  </button>
                </>
              )}

              {activeOutputPage.material_type === 'video' && (
                <a
                  className="nlm-pill-btn primary"
                  href={`${API_HOST}${activeOutputPage.content.video_url}`}
                  download
                >
                  <Download size={14} /> Download MP4 Video
                </a>
              )}

              {activeOutputPage.material_type === 'report' && (
                <>
                  <button
                    type="button"
                    className="nlm-pill-btn primary"
                    onClick={() => handleDownloadReportPdf(activeOutputPage)}
                  >
                    <Download size={14} /> Download PDF
                  </button>

                  <button
                    type="button"
                    className="nlm-pill-btn"
                    onClick={() => downloadTextFile(
                      activeOutputPage.title,
                      activeOutputPage.content.markdown || '',
                      'md'
                    )}
                  >
                    <Download size={14} /> Download .md
                  </button>

                  <button
                    type="button"
                    className="nlm-pill-btn"
                    onClick={() => handleCopy(
                      activeOutputPage.content.markdown || '',
                      'rep'
                    )}
                  >
                    {copiedId === 'rep'
                      ? <><Check size={14} /> Copied</>
                      : <><Copy size={14} /> Copy</>}
                  </button>
                </>
              )}

              {activeOutputPage.material_type === 'quiz' && (
                <>
                  <button
                    type="button"
                    className="nlm-pill-btn primary"
                    onClick={() => handleDownloadQuizPdf(activeOutputPage)}
                  >
                    <Download size={14} /> Download Quiz PDF
                  </button>

                  <button
                    type="button"
                    className="nlm-pill-btn"
                    disabled={Boolean(generatingTool)}
                    onClick={() => runStudioTool('quiz')}
                  >
                    {generatingTool === 'quiz' ? (
                      <>
                        <Loader2 className="nlm-spin" size={14} />
                        Generating ({toolElapsed}s)...
                      </>
                    ) : (
                      <>
                        <RefreshCw size={14} /> Generate 20 New MCQs
                      </>
                    )}
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="nlm-fullpage-body">
            <div className="nlm-fullpage-inner">
              {error && (
                <div className="nlm-alert" style={{ margin: 0 }}>
                  <span style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}>
                    <AlertCircle size={16} /> {error}
                  </span>

                  <button
                    type="button"
                    className="nlm-icon-btn"
                    style={{ width: 26, height: 26 }}
                    onClick={() => setError('')}
                  >
                    <X size={14} />
                  </button>
                </div>
              )}

              {activeOutputPage.material_type === 'audio' && (
                <>
                  <div className="nlm-fullpage-card">
                    <h2 style={{
                      margin: '0 0 8px',
                      fontSize: '1.25rem'
                    }}>
                      {activeOutputPage.title}
                    </h2>

                    {activeOutputPage.content.summary && (
                      <p style={{
                        margin: '0 0 18px',
                        color: 'var(--nlm-muted)',
                        fontSize: '0.92rem'
                      }}>
                        {activeOutputPage.content.summary}
                      </p>
                    )}

                    <audio
                      controls
                      style={{ width: '100%' }}
                      src={`${API_HOST}${activeOutputPage.content.audio_url}`}
                    />
                  </div>

                  <div className="nlm-fullpage-card">
                    <h3 style={{
                      margin: '0 0 14px',
                      fontSize: '1rem'
                    }}>
                      Audio Lecture Transcript
                    </h3>

                    <div style={{ display: 'grid', gap: '12px' }}>
                      {(activeOutputPage.content.dialogue || []).map((line, i) => (
                        <div
                          key={i}
                          style={{ fontSize: '0.9rem', lineHeight: 1.6 }}
                        >
                          <strong style={{ color: 'var(--nlm-accent)' }}>
                            {line.speaker}:{' '}
                          </strong>
                          {line.text}
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {activeOutputPage.material_type === 'video' && (
                <>
                  <div className="nlm-fullpage-card">
                    <h2 style={{
                      margin: '0 0 8px',
                      fontSize: '1.25rem'
                    }}>
                      {activeOutputPage.title}
                    </h2>

                    {activeOutputPage.content.summary && (
                      <p style={{
                        margin: '0 0 16px',
                        color: 'var(--nlm-muted)',
                        fontSize: '0.92rem'
                      }}>
                        {activeOutputPage.content.summary}
                      </p>
                    )}

                    <video
                      controls
                      style={{
                        width: '100%',
                        borderRadius: '14px',
                        background: '#000'
                      }}
                      src={`${API_HOST}${activeOutputPage.content.video_url}`}
                    />
                  </div>

                  {activeOutputPage.content.slides?.length > 0 && (
                    <div className="nlm-fullpage-card">
                      <h3 style={{
                        margin: '0 0 14px',
                        fontSize: '1rem'
                      }}>
                        Slide-by-Slide Notes
                      </h3>

                      <div style={{ display: 'grid', gap: '12px' }}>
                        {activeOutputPage.content.slides.map((sl, idx) => (
                          <div
                            key={idx}
                            style={{
                              padding: '14px',
                              borderRadius: '12px',
                              background: 'var(--nlm-card)',
                              border: '1px solid var(--nlm-border)'
                            }}
                          >
                            <div style={{
                              fontWeight: 700,
                              marginBottom: '6px'
                            }}>
                              Slide {idx + 1}: {sl.title}
                            </div>

                            {(sl.bullets || []).map((b, bi) => (
                              <div
                                key={bi}
                                style={{
                                  fontSize: '0.86rem',
                                  color: 'var(--nlm-muted)',
                                  marginLeft: '10px'
                                }}
                              >
                                • {b}
                              </div>
                            ))}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </>
              )}

              {activeOutputPage.material_type === 'report' && (
                <div className="nlm-fullpage-card">
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '10px',
                    marginBottom: '16px',
                    paddingBottom: '14px',
                    borderBottom: '1px solid var(--nlm-border)'
                  }}>
                    <div>
                      <h2 style={{
                        margin: 0,
                        fontSize: '1.3rem'
                      }}>
                        {activeOutputPage.title}
                      </h2>

                      {activeOutputPage.content.subtitle && (
                        <p style={{
                          margin: '4px 0 0',
                          color: 'var(--nlm-muted)',
                          fontSize: '0.88rem'
                        }}>
                          {activeOutputPage.content.subtitle}
                        </p>
                      )}
                    </div>

                    <button
                      type="button"
                      className="nlm-pill-btn"
                      onClick={() => window.print()}
                    >
                      <Printer size={14} /> Print
                    </button>
                  </div>

                  <div style={{
                    fontSize: '0.94rem',
                    lineHeight: 1.7
                  }}>
                    <FormattedMessage
                      text={activeOutputPage.content.markdown || ''}
                    />
                  </div>
                </div>
              )}

              {activeOutputPage.material_type === 'quiz' && (() => {
                const qs = activeOutputPage.content.questions || [];
                const answeredCount = Object.keys(quizAnswers).length;

                const score = qs.reduce(
                  (acc, q, i) =>
                    acc + (quizAnswers[i] === q.correct_index ? 1 : 0),
                  0
                );

                const weakTopics = [
                  ...new Set(
                    qs
                      .filter((q, i) => quizAnswers[i] !== q.correct_index)
                      .map((q) => q.topic)
                      .filter(Boolean)
                  )
                ];

                return (
                  <>
                    <div
                      className="nlm-fullpage-card"
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '12px'
                      }}
                    >
                      <div>
                        <h2 style={{
                          margin: '0 0 4px',
                          fontSize: '1.25rem'
                        }}>
                          {activeOutputPage.title}
                        </h2>

                        <div style={{
                          fontSize: '0.84rem',
                          color: 'var(--nlm-muted)'
                        }}>
                          {qs.length} Unique Questions • Answered {answeredCount} / {qs.length}
                        </div>
                      </div>

                      {quizSubmitted && (
                        <div style={{
                          padding: '10px 16px',
                          borderRadius: '12px',
                          background: 'var(--nlm-accent-bg)',
                          border: '1px solid var(--nlm-accent)',
                          fontWeight: 700,
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}>
                          <CheckCircle2 size={18} />
                          Score: {score} / {qs.length} (
                          {Math.round((score / Math.max(qs.length, 1)) * 100)}%)
                        </div>
                      )}
                    </div>

                    {quizSubmitted && weakTopics.length > 0 && (
                      <div
                        className="nlm-fullpage-card"
                        style={{
                          padding: '14px 20px',
                          fontSize: '0.88rem'
                        }}
                      >
                        <strong>Recommended Topics to Revise:</strong>{' '}
                        {weakTopics.join(', ')}
                      </div>
                    )}

                    {quizError && (
                      <div className="nlm-quiz-error-banner" role="alert">
                        <span style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}>
                          <AlertCircle size={17} /> {quizError}
                        </span>

                        <button
                          type="button"
                          className="nlm-icon-btn"
                          style={{ width: 26, height: 26 }}
                          onClick={() => setQuizError('')}
                        >
                          <X size={14} />
                        </button>
                      </div>
                    )}

                    {qs.map((q, qi) => {
                      const isMissing =
                        !quizSubmitted && quizUnanswered.includes(qi);

                      return (
                        <div
                          key={qi}
                          id={`nlm-quiz-q-${qi}`}
                          className={`nlm-fullpage-card ${isMissing ? 'nlm-quiz-unanswered' : ''}`}
                        >
                          <div style={{
                            fontWeight: 700,
                            marginBottom: '12px',
                            fontSize: '0.96rem',
                            lineHeight: 1.5
                          }}>
                            Q{qi + 1}. {q.question}

                            {isMissing && (
                              <span className="nlm-unanswered-badge">
                                Answer required
                              </span>
                            )}
                          </div>

                          <div style={{
                            display: 'grid',
                            gap: '8px'
                          }}>
                            {(q.options || []).map((opt, oi) => {
                              let cls = 'nlm-quiz-opt';

                              if (quizSubmitted) {
                                if (oi === q.correct_index) {
                                  cls += ' correct';
                                } else if (quizAnswers[qi] === oi) {
                                  cls += ' wrong';
                                }
                              } else if (quizAnswers[qi] === oi) {
                                cls += ' selected';
                              }

                              return (
                                <button
                                  key={oi}
                                  type="button"
                                  className={cls}
                                  disabled={quizSubmitted}
                                  onClick={() => {
                                    setQuizAnswers((prev) => ({
                                      ...prev,
                                      [qi]: oi
                                    }));

                                    setQuizUnanswered((prev) =>
                                      prev.filter((x) => x !== qi)
                                    );
                                  }}
                                >
                                  {String.fromCharCode(65 + oi)}. {opt}
                                </button>
                              );
                            })}
                          </div>

                          {quizSubmitted && q.explanation && (
                            <div style={{
                              marginTop: '12px',
                              padding: '10px 12px',
                              borderRadius: '10px',
                              background: 'var(--nlm-bg)',
                              fontSize: '0.84rem',
                              color: 'var(--nlm-muted)'
                            }}>
                              <strong style={{
                                color: 'var(--nlm-text)'
                              }}>
                                Explanation:
                              </strong>{' '}
                              {q.explanation}
                            </div>
                          )}
                        </div>
                      );
                    })}

                    <div style={{
                      display: 'flex',
                      justifyContent: 'flex-end',
                      gap: '10px',
                      paddingBottom: '20px'
                    }}>
                      {!quizSubmitted ? (
                        <button
                          type="button"
                          className="nlm-pill-btn primary"
                          style={{
                            padding: '10px 22px',
                            fontSize: '0.9rem'
                          }}
                          onClick={() => handleSubmitQuiz(qs)}
                        >
                          Submit Quiz & Check Score
                        </button>
                      ) : (
                        <button
                          type="button"
                          className="nlm-pill-btn primary"
                          style={{
                            padding: '10px 22px',
                            fontSize: '0.9rem'
                          }}
                          onClick={() => {
                            setQuizAnswers({});
                            setQuizSubmitted(false);
                            setQuizError('');
                            setQuizUnanswered([]);
                          }}
                        >
                          Retake Quiz
                        </button>
                      )}
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      ) : (
        <>
          <header className="nlm-topbar">
            <div className="nlm-topbar-left">
              <BookOpen color="#3b82f6" size={20} />

              {notebooks.length > 0 ? (
                <select
                  className="nlm-nb-select"
                  value={activeNb?.id || ''}
                  onChange={(e) => {
                    const nb = notebooks.find(
                      (n) => String(n.id) === e.target.value
                    );

                    if (nb) setActiveNb(nb);
                  }}
                >
                  {notebooks.map((nb) => (
                    <option key={nb.id} value={nb.id}>
                      {nb.title}
                    </option>
                  ))}
                </select>
              ) : (
                <span style={{
                  fontWeight: 700,
                  fontSize: '1rem'
                }}>
                  {displayTitle}
                </span>
              )}

              {activeNb && (
                <button
                  type="button"
                  className="nlm-icon-btn"
                  title="Delete notebook"
                  onClick={handleDeleteNotebook}
                >
                  <Trash2 size={15} />
                </button>
              )}
            </div>

            <div className="nlm-topbar-right">
              <button
                type="button"
                className="nlm-pill-btn"
                onClick={() => {
                  setFormTitle('');
                  setFormDept('');
                  setFormSemester('');
                  setFormSubject('');
                  setCreateOpen(true);
                }}
              >
                <Plus size={15} /> Create notebook
              </button>
            </div>
          </header>

          {error && (
            <div className="nlm-alert" role="alert">
              <span style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}>
                <AlertCircle size={16} /> {error}
              </span>

              <button
                type="button"
                className="nlm-icon-btn"
                style={{ width: 26, height: 26 }}
                onClick={() => setError('')}
              >
                <X size={14} />
              </button>
            </div>
          )}

          <div className={gridClass}>
            <aside className="nlm-panel">
              <div className="nlm-panel-head">
                {!leftCollapsed && <span>Sources</span>}

                <button
                  type="button"
                  className="nlm-icon-btn"
                  onClick={() => setLeftCollapsed((c) => !c)}
                >
                  {leftCollapsed
                    ? <PanelLeftOpen size={16} />
                    : <PanelLeftClose size={16} />}
                </button>
              </div>

              {!leftCollapsed && (
                <div className="nlm-panel-body">
                  <label className="nlm-source-btn">
                    {uploading
                      ? <Loader2 className="nlm-spin" size={15} />
                      : <Upload size={15} />}

                    <span>
                      {uploading ? 'Indexing PDF...' : '+ Add sources'}
                    </span>

                    <input
                      type="file"
                      accept=".pdf,.txt,.md"
                      multiple
                      hidden
                      onChange={handleUploadSources}
                      disabled={uploading}
                    />
                  </label>

                  {sources.length === 0 ? (
                    <div className="nlm-empty-box">
                      <FileText
                        size={28}
                        style={{
                          marginBottom: 8,
                          opacity: 0.5
                        }}
                      />

                      <div style={{
                        fontWeight: 650,
                        color: 'var(--nlm-text)',
                        marginBottom: '4px'
                      }}>
                        Saved sources will appear here
                      </div>

                      Upload PDF, TXT, or MD files to ground answers with page citations, or start chatting right away.
                    </div>
                  ) : (
                    <div style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px'
                    }}>
                      {sources.map((s) => (
                        <div key={s.id} className="nlm-source-row">
                          <input
                            type="checkbox"
                            checked={selectedSourceIds.includes(s.id)}
                            onChange={() => toggleSourceCheck(s.id)}
                          />

                          <div style={{
                            flex: 1,
                            minWidth: 0
                          }}>
                            <div style={{
                              fontWeight: 600,
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap'
                            }}>
                              {s.file_name}
                            </div>

                            <div style={{
                              fontSize: '0.7rem',
                              color: 'var(--nlm-muted)'
                            }}>
                              {s.page_count} page(s)
                            </div>
                          </div>

                          <button
                            type="button"
                            className="nlm-icon-btn"
                            style={{ width: 26, height: 26 }}
                            onClick={() => handleDeleteSource(s.id)}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </aside>

            <section className="nlm-panel">
              <div className="nlm-panel-head">
                <span>Chat</span>

                <div style={{
                  display: 'flex',
                  gap: '6px',
                  alignItems: 'center'
                }}>
                  {conversations.length > 1 && (
                    <select
                      className="nlm-select"
                      style={{
                        width: 'auto',
                        padding: '4px 8px',
                        fontSize: '0.76rem'
                      }}
                      value={activeConvId || ''}
                      onChange={async (e) => {
                        const cid = Number(e.target.value);

                        setActiveConvId(cid);

                        try {
                          const r = await fetch(
                            `${STUDIO_API}/conversations/${cid}/messages`,
                            {
                              headers: {
                                'X-User-Id': String(userId)
                              }
                            }
                          );

                          const d = await readResponse(
                            r,
                            'Failed to load conversation.'
                          );

                          setMessages(d.messages || []);
                        } catch (err) {
                          setError(err.message);
                        }
                      }}
                    >
                      {conversations.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.title}
                        </option>
                      ))}
                    </select>
                  )}

                  <button
                    type="button"
                    className="nlm-chip"
                    onClick={() => {
                      setActiveConvId(null);
                      setMessages([]);
                    }}
                  >
                    + New chat
                  </button>
                </div>
              </div>

              <div className="nlm-chat-scroll" ref={chatScrollRef}>
                {messages.length === 0 ? (
                  <div
                    className="nlm-empty-box"
                    style={{
                      maxWidth: '460px',
                      margin: 'auto'
                    }}
                  >
                    <Sparkles
                      size={28}
                      color="#3b82f6"
                      style={{ marginBottom: 10 }}
                    />

                    <h3 style={{
                      margin: '0 0 8px',
                      color: 'var(--nlm-text)'
                    }}>
                      {displayTitle}
                    </h3>

                    <p style={{ margin: '0 0 16px' }}>
                      Ask any VTU question directly, upload PDFs for page citations, or generate 2, 5, and 10-mark exam answers with visual diagrams.
                    </p>

                    <div style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: '8px',
                      justifyContent: 'center'
                    }}>
                      {[
                        'Explain the core concepts in simple language',
                        'Give me a 10-mark answer with a visual diagram',
                        'Summarize the key exam topics from my sources'
                      ].map((q) => (
                        <button
                          key={q}
                          type="button"
                          className="nlm-chip"
                          onClick={() => sendChatMessage(q)}
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  messages.map((m, idx) => (
                    <div
                      key={m.id || idx}
                      className={`nlm-msg ${m.role}`}
                    >
                      {m.role === 'assistant'
                        ? <FormattedMessage text={m.content} />
                        : <div>{m.content}</div>}

                      {m.role === 'assistant' && m.citations?.length > 0 && (
                        <div className="nlm-citations">
                          {m.citations.map((c) => (
                            <span
                              key={`${c.source_id}-${c.page_number}-${c.index}`}
                              className="nlm-citation"
                            >
                              [{c.index}] {c.file_name} (p. {c.page_number})
                            </span>
                          ))}
                        </div>
                      )}

                      {m.role === 'assistant' && (
                        <div className="nlm-msg-tools">
                          <button
                            type="button"
                            className="nlm-chip"
                            onClick={() => handleCopy(m.content, m.id)}
                          >
                            {copiedId === m.id
                              ? <><Check size={12} /> Copied</>
                              : <><Copy size={12} /> Copy</>}
                          </button>

                          {idx === messages.length - 1 && idx > 0 && (
                            <button
                              type="button"
                              className="nlm-chip"
                              onClick={() => sendChatMessage(messages[idx - 1].content)}
                            >
                              <RefreshCw size={12} /> Regenerate
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  ))
                )}

                {sendingChat && (
                  <div className="nlm-thinking-card">
                    <Loader2
                      className="nlm-spin"
                      color="#3b82f6"
                      size={16}
                    />

                    <span>Generating answer</span>

                    <span className="nlm-dots">
                      <span />
                      <span />
                      <span />
                    </span>

                    <span style={{
                      fontSize: '0.75rem',
                      color: 'var(--nlm-muted)'
                    }}>
                      {chatElapsed}s
                    </span>
                  </div>
                )}
              </div>

              <div className="nlm-composer-wrap">
                <div className="nlm-mode-row">
                  {ANSWER_MODES.map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      className={`nlm-chip ${answerMode === mode.id ? 'active' : ''}`}
                      onClick={() => setAnswerMode(mode.id)}
                    >
                      {mode.label}
                    </button>
                  ))}
                </div>

                <div className="nlm-composer">
                  <input
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        sendChatMessage();
                      }
                    }}
                    placeholder="Ask a question or create something..."
                  />

                  <span style={{
                    fontSize: '0.75rem',
                    color: 'var(--nlm-muted)',
                    whiteSpace: 'nowrap'
                  }}>
                    {selectedSourceIds.length} sources
                  </span>

                  <button
                    type="button"
                    className="nlm-send-circle"
                    disabled={sendingChat || !chatInput.trim()}
                    onClick={() => sendChatMessage()}
                  >
                    {sendingChat
                      ? <Loader2 className="nlm-spin" size={16} />
                      : <ArrowUp size={17} />}
                  </button>
                </div>
              </div>
            </section>

            <aside className="nlm-panel">
              <div className="nlm-panel-head">
                {!rightCollapsed && <span>Studio</span>}

                <button
                  type="button"
                  className="nlm-icon-btn"
                  onClick={() => setRightCollapsed((c) => !c)}
                >
                  {rightCollapsed
                    ? <PanelRightOpen size={16} />
                    : <PanelRightClose size={16} />}
                </button>
              </div>

              {!rightCollapsed && (
                <div className="nlm-panel-body">
                  <input
                    className="nlm-input"
                    style={{
                      fontSize: '0.8rem',
                      padding: '8px 11px'
                    }}
                    value={topicFocus}
                    onChange={(e) => setTopicFocus(e.target.value)}
                    placeholder="Topic focus (e.g. Normalization, Module 2)..."
                  />

                  <div className="nlm-studio-grid">
                    <button
                      type="button"
                      className="nlm-studio-card"
                      disabled={Boolean(generatingTool)}
                      onClick={() => runStudioTool('audio')}
                    >
                      {generatingTool === 'audio'
                        ? <Loader2 className="nlm-spin" color="#818cf8" size={18} />
                        : <AudioLines color="#818cf8" size={18} />}

                      <span>Audio Overview</span>
                    </button>

                    <button
                      type="button"
                      className="nlm-studio-card"
                      disabled={Boolean(generatingTool)}
                      onClick={() => runStudioTool('video')}
                    >
                      {generatingTool === 'video'
                        ? <Loader2 className="nlm-spin" color="#34d399" size={18} />
                        : <Video color="#34d399" size={18} />}

                      <span>Video Overview</span>
                    </button>

                    <button
                      type="button"
                      className="nlm-studio-card"
                      disabled={Boolean(generatingTool)}
                      onClick={() => runStudioTool('report')}
                    >
                      {generatingTool === 'report'
                        ? <Loader2 className="nlm-spin" color="#f472b6" size={18} />
                        : <FileSpreadsheet color="#f472b6" size={18} />}

                      <span>Reports</span>
                    </button>

                    <button
                      type="button"
                      className="nlm-studio-card"
                      disabled={Boolean(generatingTool)}
                      onClick={() => runStudioTool('quiz')}
                    >
                      {generatingTool === 'quiz'
                        ? <Loader2 className="nlm-spin" color="#38bdf8" size={18} />
                        : <HelpCircle color="#38bdf8" size={18} />}

                      <span>Quiz (20 MCQs)</span>
                    </button>
                  </div>

                  {generatingTool && (
                    <div className="nlm-progress-box">
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px'
                      }}>
                        <span style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '7px',
                          fontWeight: 600
                        }}>
                          <Loader2 className="nlm-spin" size={15} />

                          Generating {
                            generatingTool === 'audio'
                              ? 'Audio (MP3)'
                              : generatingTool === 'video'
                                ? 'Video (MP4)'
                                : generatingTool === 'report'
                                  ? 'Study Report'
                                  : '20 Fresh MCQs'
                          }...
                        </span>

                        <span>{toolElapsed}s</span>
                      </div>

                      <div className="nlm-progress-track">
                        <div className="nlm-progress-bar" />
                      </div>
                    </div>
                  )}

                  <div style={{
                    borderTop: '1px solid var(--nlm-border)',
                    paddingTop: '10px',
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px'
                  }}>
                    {outputs.length === 0 ? (
                      <div className="nlm-empty-box">
                        <Sparkles
                          size={24}
                          style={{
                            marginBottom: 8,
                            opacity: 0.5
                          }}
                        />

                        <div style={{
                          fontWeight: 650,
                          color: 'var(--nlm-text)',
                          marginBottom: '4px'
                        }}>
                          Studio output will be saved here.
                        </div>

                        Click Audio Overview, Video Overview, Reports, or Quiz above. Each opens in its own full page with Download options.
                      </div>
                    ) : (
                      outputs.map((o) => (
                        <div
                          key={o.id}
                          className="nlm-output-item"
                          onClick={() => openOutputPage(o)}
                        >
                          <div style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '10px',
                            minWidth: 0
                          }}>
                            {o.material_type === 'audio' && (
                              <AudioLines color="#818cf8" size={17} />
                            )}

                            {o.material_type === 'video' && (
                              <Video color="#34d399" size={17} />
                            )}

                            {o.material_type === 'report' && (
                              <FileSpreadsheet color="#f472b6" size={17} />
                            )}

                            {o.material_type === 'quiz' && (
                              <HelpCircle color="#38bdf8" size={17} />
                            )}

                            <div style={{ minWidth: 0 }}>
                              <div style={{
                                fontSize: '0.82rem',
                                fontWeight: 650,
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap'
                              }}>
                                {o.title}
                              </div>

                              <div style={{
                                fontSize: '0.7rem',
                                color: 'var(--nlm-muted)',
                                textTransform: 'capitalize'
                              }}>
                                {o.material_type} • Click to open page
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            className="nlm-icon-btn"
                            style={{
                              width: 26,
                              height: 26
                            }}
                            onClick={(e) => handleDeleteOutput(o.id, e)}
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </aside>
          </div>
        </>
      )}

      {createOpen && (
        <div
          className="nlm-backdrop"
          onClick={() => setCreateOpen(false)}
        >
          <div
            className="nlm-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '16px'
            }}>
              <h3 style={{ margin: 0 }}>
                Create New Notebook
              </h3>

              <button
                type="button"
                className="nlm-icon-btn"
                onClick={() => setCreateOpen(false)}
              >
                <X size={16} />
              </button>
            </div>

            <form
              onSubmit={handleCreateNotebook}
              style={{
                display: 'grid',
                gap: '12px'
              }}
            >
              <input
                className="nlm-input"
                value={formTitle}
                onChange={(e) => setFormTitle(e.target.value)}
                placeholder="Notebook Title (e.g. BCS502 - Computer Networks)"
                required
              />

              <select
                className="nlm-select"
                value={formDept}
                onChange={(e) => {
                  setFormDept(e.target.value);
                  setFormSubject('');
                }}
              >
                <option value="">Select Department (Optional)</option>

                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>

              <select
                className="nlm-select"
                value={formSemester}
                onChange={(e) => {
                  setFormSemester(e.target.value);
                  setFormSubject('');
                }}
              >
                <option value="">Select Semester (Optional)</option>

                {semesters.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>

              {subjects.length > 0 && (
                <select
                  className="nlm-select"
                  value={formSubject}
                  onChange={(e) => {
                    setFormSubject(e.target.value);

                    if (!formTitle.trim()) {
                      setFormTitle(e.target.value);
                    }
                  }}
                >
                  <option value="">Select VTU Subject</option>

                  {subjects.map((sub) => (
                    <option key={sub} value={sub}>
                      {sub}
                    </option>
                  ))}
                </select>
              )}

              <div style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '8px',
                marginTop: '8px'
              }}>
                <button
                  type="button"
                  className="nlm-pill-btn"
                  onClick={() => setCreateOpen(false)}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="nlm-pill-btn primary"
                >
                  Create Notebook
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
