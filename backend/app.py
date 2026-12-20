import json
import logging
import os
import re
from collections import Counter, defaultdict
from difflib import SequenceMatcher
from pathlib import Path
from typing import Optional

from dotenv import load_dotenv
from fastapi import FastAPI, File, Form, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import fitz
from google import genai
from google.genai import types

from chatbot_routes import router as chatbot_router
from db import get_db_connection, init_db
from studio.db_studio import init_studio_db
from studio.router import studio_router

logger = logging.getLogger("vtu_trend_analyzer")

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

MAX_PAPERS = 8

STOPWORDS = {
    "the", "and", "for", "are", "but", "not", "you", "all", "can", "had", "her", "was",
    "one", "our", "out", "day", "get", "has", "him", "his", "how", "man", "new", "now",
    "old", "see", "two", "way", "who", "boy", "did", "its", "let", "put", "say", "she",
    "too", "use", "what", "when", "where", "which", "with", "from", "that", "this", "these",
    "those", "explain", "describe", "discuss", "illustrate", "define", "state", "write",
    "compare", "differentiate", "obtain", "show", "derive", "prove", "list", "give", "find",
    "calculate", "determine", "briefly", "detail", "neat", "diagram", "sketch", "following",
    "using", "into", "between", "their", "they", "have", "been", "were", "will", "would",
    "could", "should", "also", "such", "each", "role", "types", "type", "example", "examples",
    "case", "studies", "study", "model", "models", "system", "systems", "based", "given",
    "data", "function", "functions", "operations", "operation", "suitable", "below", "short",
    "note", "construct", "apply", "design", "develop", "solve", "instance", "problem",
    "problems", "algorithm", "algorithms", "method", "approach", "approaches", "technique",
    "techniques", "mention", "various", "different", "steps", "step", "same", "elements",
    "module", "part", "marks", "unit", "question", "questions", "answer", "paper", "papers",
}

ALLOWED_ACRONYMS = {
    "RPC", "RMI", "DFS", "DNS", "NTP", "NFS", "AFS", "UTC", "URL", "URI",
    "OS", "IP", "TCP", "UDP", "DFA", "NFA", "CFG", "PDA", "UML", "CRC",
    "SRS", "SQL", "2PC", "QOS", "SUN", "ISIS", "FIFO", "HTTP", "ACID",
    "BCNF", "1NF", "2NF", "3NF", "FCFS", "SJF", "CPU", "SDLC", "RPM", "KW",
    "RCC", "CPM", "PERT", "GIS", "BM", "SF", "BCV", "ARM", "MOSFET", "CMOS",
    "BST", "AVL", "SLL", "DLL", "CLL", "BFS", "DFS", "KMP", "OBST", "HBLT", "WBLT",
    "MST", "NP", "HORSPOOL", "KRUSKAL", "DIJKSTRA", "WARSHALL", "HUFFMAN", "STRASSEN",
}

app = FastAPI(title="VTU Trend Analyzer API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(chatbot_router)
app.include_router(studio_router)

UPLOAD_DIR = BASE_DIR / "uploads"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


@app.on_event("startup")
def on_startup():
    init_db()
    init_studio_db()


@app.get("/api/health")
def health_check():
    return {"status": "ok", "database": "sqlite", "max_papers": MAX_PAPERS}


def _ocr_pdf_with_gemini(pdf_bytes: bytes, file_name: str) -> str:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return ""
    try:
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
        client = genai.Client(api_key=api_key)
        parts: list[types.Part] = [
            "Extract all VTU exam questions, module headers, sub-questions, and marks cleanly from these scanned pages. Ignore stamps/watermarks."
        ]
        for page in doc[:6]:
            pix = page.get_pixmap(dpi=150)
            parts.append(types.Part.from_bytes(data=pix.tobytes("png"), mime_type="image/png"))
        doc.close()
        resp = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=parts,
            config=types.GenerateContentConfig(temperature=0.1, max_output_tokens=4096),
        )
        return (resp.text or "").strip()
    except Exception as err:
        logger.warning("Gemini PDF OCR failed for %s: %s", file_name, err)
        return ""


def extract_text_from_pdf(pdf_bytes: bytes, file_name: str) -> str:
    try:
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
    except Exception:
        raise HTTPException(
            status_code=400,
            detail=f"'{file_name}' is corrupted or unreadable. Please upload a valid VTU PDF file.",
        )

    if doc.needs_pass:
        doc.close()
        raise HTTPException(
            status_code=400,
            detail=f"'{file_name}' is password-protected. Please upload an unlocked PDF.",
        )

    pages_text = [(page.get_text("text") or "").strip() for page in doc]
    doc.close()
    combined = "\n".join(t for t in pages_text if t).strip()
    if len(combined) >= 50:
        return combined

    ocr_text = _ocr_pdf_with_gemini(pdf_bytes, file_name)
    return ocr_text or combined


def clean_ocr_text(text: str) -> str:
    replacements = {
        r"\bsoftyare\b": "software",
        r"\bexplqin\b": "explain",
        r"\bdisadva\s*qtages\b": "disadvantages",
        r"\bactivitieS\b": "activities",
        r"\bfiamework\b": "framework",
        r"\bd\"ta\b": "data",
        r"\bdeseribe\b": "describe",
        r"\bexamplanations\b": "explanations",
        r"\bsyncbronizing\b": "synchronizing",
        r"\bdisrribured\b": "distributed",
        r"\bsrate\b": "state",
        r"\breoovery\b": "recovery",
        r"\bdistributsd\b": "distributed",
        r"\bpropefiies\b": "properties",
        r"\btwo\s*-\s*phase\b": "two-phase",
        r"\brequest\s*-\s*reply\b": "request-reply",
        r"\bfipes\b": "types",
        r"\bwitl\.r\b": "with",
        r"\brhe\b": "the",
        r"\bol\b": "of",
        r"\bassays\b": "arrays",
        r"\bassay\b": "array",
        r"\bkruth\b": "knuth morris pratt",
        r"\bprogrqm\b": "program",
        r"\btraversgl\b": "traversal",
        r"\blorests\b": "forests",
        r"\bllashing\b": "hashing",
        r"\bdyramic\b": "dynamic",
        r"\bdeline\b": "define",
        r"\bsellloop\b": "self loop",
        r"\bconnccted\b": "connected",
        r"\breprcscnration\b": "representation",
        r"\balgorittrm\b": "algorithm",
        r"\balgorithn\b": "algorithm",
        r"\balgolithm\b": "algorithm",
        r"\balgor\s+ithm\b": "algorithm",
        r"\bhorse\s*pool'?s?\b": "Horspool's",
        r"\bbigh\s+oh\b": "Big Oh",
        r"\bcomparision\b": "comparison",
        r"\bheapsofl\b": "heapsort",
        r"\blleap\b": "Heap",
        r"\broration\b": "rotation",
        r"\binserion\b": "insertion",
        r"\bsolting\b": "sorting",
        r"\banalyzng\b": "analyzing",
        r"\brecur\s*sive\b": "recursive",
        r"\bback\s+tracking\b": "backtracking",
        r"\blampoff[^\s]*": "Lamport",
        r"\bcentral\s+serve[^\s]*": "Central Server",
    }
    out = text
    for pat, rep in replacements.items():
        out = re.sub(pat, rep, out, flags=re.IGNORECASE)
    return out


def strip_question_noise(line: str) -> str:
    s = re.sub(r"\s+", " ", line).strip()
    s = re.sub(r"^(?:Q\.?\s*|0\.)?\d+[a-c]?[.)\s-]+", "", s, flags=re.IGNORECASE).strip()
    s = re.sub(r"^[a-c][.)\s]+", "", s).strip()
    s = re.split(
        r"\s+(?:Module\s*[-–—:]?\s*[1-5]|Q\.?\s*\d+\b|(?:0?[1-9]|1[0-9]|20)\s+L[1-6]\b|L[1-6]\s+CO[1-6]\b|[1-3]\s+of\s+[2-3]\b|Fig\.?\s*Q?\d)",
        s,
        maxsplit=1,
        flags=re.IGNORECASE,
    )[0].strip()
    s = re.sub(r"\s+(?:0?[1-9]|1[0-9]|20|L[1-6]|CO[1-6]|col|c\(J2|IO|1,3|1,2)\b.*$", "", s, flags=re.IGNORECASE).strip()
    s = re.sub(r"[\s,;:\-]+$", "", s).strip()
    return s


def is_junk_header_line(line: str) -> bool:
    low = line.strip().lower()
    junk_markers = (
        "time: 3 hrs", "max. marks", "note:", "answer any five",
        "choosing one full question", "each module", "each moclule",
        "semester b.e", "b.e./b.tech", "degree examination",
        "bloom's level", "course outcomes", "cbcs scheme",
        "supplementary examination", "make-up exam",
        "chikodi", "library", "kle society", "college of eng",
    )
    if any(m in low for m in junk_markers):
        return True
    return bool(re.fullmatch(r"[\|\s\.\-\–—_=+*#:;()\[\]{}0-9a-zA-Z]{1,4}", line.strip()))


def is_clean_readable_line(line: str) -> bool:
    if is_junk_header_line(line):
        return False
    low = line.strip().lower()
    if re.findall(r"\bkd\b", low) or re.search(r"[\$\^~\\\{\}_@#|]", line):
        return False
    if len(re.findall(r"[^\w\s.,;:?!()'\"\-/+*=<>]", line)) >= 2:
        return False
    words = re.findall(r"[A-Za-z]{2,}", line)
    if len(words) < 4:
        return False
    clean_word_count = sum(
        1 for w in words
        if w.upper() in ALLOWED_ACRONYMS
        or (not re.search(r"[a-z][A-Z]", w) and re.search(r"[aeiou]", w.lower()))
    )
    return (clean_word_count / len(words)) >= 0.85


def extract_candidate_items(text: str) -> list[dict]:
    cleaned_full = clean_ocr_text(text)
    raw_lines = [re.sub(r"\s+", " ", re.sub(r"[|]+", " ", ln)).strip() for ln in cleaned_full.splitlines()]
    current_module = "Module 1"
    merged_items: list[dict] = []
    starter_pattern = re.compile(
        r"^(?:q\.?\s*\d+|or\b|\d+[a-c][.)\s]|[a-c][.)\s]|i+\)\s|explain\b|describe\b|discuss\b|illustrate\b|define\b|state\b|write\b|compare\b|differentiate\b|obtain\b|show\b|derive\b|prove\b|list\b|give\b|find\b|calculate\b|determine\b|what\b|how\b|justify\b|analyse\b|analyze\b|summarize\b|outline\b|in which\b|narrate\b|construct\b|implement\b|develop\b|convert\b|trace\b|traverse\b|represent\b|build\b|simplify\b|design\b|solve\b|apply\b|distinguish\b)",
        flags=re.IGNORECASE,
    )
    for ln in raw_lines:
        if not ln:
            continue
        mod_match = re.search(r"\bmodule\s*[-–—:]?\s*([1-5])\b", ln, flags=re.IGNORECASE)
        if mod_match:
            current_module = f"Module {mod_match.group(1)}"
            continue
        if re.fullmatch(r"\b(?:or|q\.?\s*\d+|[a-c]\.?|\d{1,2}|l[1-6]|co[1-6])\b", ln.strip(), flags=re.IGNORECASE) or is_junk_header_line(ln):
            continue
        starts_new = bool(starter_pattern.match(ln))
        if merged_items and not starts_new and len(merged_items[-1]["text"]) < 175:
            merged_items[-1]["text"] = f"{merged_items[-1]['text']} {ln}".strip()
        else:
            merged_items.append({"module": current_module, "text": ln})

    return [
        {"module": item["module"], "text": trimmed}
        for item in merged_items
        for trimmed in [strip_question_noise(item["text"])]
        if len(trimmed) >= 24 and is_clean_readable_line(trimmed)
    ]


def normalize_tokens(line: str) -> list[str]:
    tokens = [t for t in re.findall(r"[a-z]{3,}", line.lower()) if t not in STOPWORDS]
    return tokens


def get_core_concept_key(line: str) -> str:
    low = line.lower()
    known_patterns = [
        ("logical_clocks", ["logical clock", "lamport"]),
        ("vector_clocks", ["vector clock"]),
        ("clock_skew_drift", ["clock skew", "clock drift", "ntp", "berkeley"]),
        ("global_state", ["global state", "snapshot", "chandy"]),
        ("mutual_exclusion", ["mutual exclusion", "central server"]),
        ("election", ["election", "bully", "ring-based", "ring based"]),
        ("byzantine", ["byzantine"]),
        ("rpc_rmi", ["rpc", "remote procedure", "rmi", "remote method", "request-reply"]),
        ("dfs_nfs", ["distributed file", "dfs", "sun nfs", "andrew file"]),
        ("dns_naming", ["dns", "name service", "name resolution", "navigation"]),
        ("two_pc", ["two-phase", "two phase", "2pc", "commit protocol"]),
        ("transactions", ["flat and nested", "nested transaction", "transaction recovery", "logging", "shadow"]),
        ("replication", ["replication", "concurrency control"]),
        ("transparency", ["transparency", "domains of distributed"]),
    ]
    for key, kws in known_patterns:
        if any(kw in low for kw in kws):
            return key
    toks = normalize_tokens(line)
    return " ".join(sorted(set(toks))[:4])


def are_questions_similar(q1: str, q2: str) -> bool:
    k1, k2 = get_core_concept_key(q1), get_core_concept_key(q2)
    if k1 and k2 and k1 == k2:
        return True
    t1, t2 = set(normalize_tokens(q1)), set(normalize_tokens(q2))
    if not t1 or not t2:
        return False
    if (len(t1 & t2) / max(len(t1 | t2), 1)) >= 0.42:
        return True
    return SequenceMatcher(None, " ".join(sorted(t1)), " ".join(sorted(t2))).ratio() >= 0.68


def analyze_with_gemini(
    papers_payload: list[dict],
    department: str,
    scheme: str,
    semester: str,
    subject: str,
) -> Optional[dict]:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return None

    total_papers = len(papers_payload)
    paper_blocks = [
        f"=== PAPER FILE: {p['file_name']} ===\n{p['raw_text'][:11000]}"
        for p in papers_payload
    ]

    combined_prompt = f"""
You are an expert VTU (Visvesvaraya Technological University) Question Paper Analyzer.
Analyze ALL {total_papers} uploaded VTU question paper PDFs for:
- Department: {department}
- Scheme: {scheme}
- Semester: {semester}
- Subject: {subject}

CRITICAL INSTRUCTIONS:
1. Extract clean, grammatically corrected, complete exam questions from ALL {total_papers} papers. Fix any OCR typos so every question reads like a clean official VTU question.
2. Assign the EXACT syllabus module ("Module 1", "Module 2", "Module 3", "Module 4", or "Module 5") based on the Module headers in the VTU papers (Q.1/Q.2 = Module 1, Q.3/Q.4 = Module 2, Q.5/Q.6 = Module 3, Q.7/Q.8 = Module 4, Q.9/Q.10 = Module 5).
3. Group identical or rephrased questions asking the same core concept across different PDFs into ONE unified entry, listing ALL exact PDF filenames where it appeared in `papers` and setting `repeat_count` = exact number of distinct PDFs in `papers` (between 1 and {total_papers}). Do NOT emit duplicate entries for the same topic.
4. Also summarize 5 to 10 core repeated topics across Module 1 to Module 5 with exact `papers` list and `repeat_count` (1 to {total_papers}).
5. Return ONLY valid JSON matching this exact schema:
{{
  "repeated_topics": [
    {{
      "module": "Module 1",
      "topic": "Clear syllabus topic name",
      "repeat_count": 6,
      "papers": ["file1.pdf", "file2.pdf"]
    }}
  ],
  "repeated_items": [
    {{
      "question": "Clean, complete VTU exam question text",
      "concept": "Core syllabus concept name",
      "module": "Module 1",
      "repeat_count": 5,
      "papers": ["file1.pdf", "file2.pdf"]
    }}
  ]
}}

UPLOADED QUESTION PAPERS:
{chr(10).join(paper_blocks)}
""".strip()

    try:
        client = genai.Client(api_key=api_key)
        response = client.models.generate_content(
            model="gemini-2.5-flash",
            contents=combined_prompt,
            config=types.GenerateContentConfig(
                temperature=0.15,
                max_output_tokens=8192,
                response_mime_type="application/json",
            ),
        )
        raw_json = (response.text or "").strip()
        raw_json = re.sub(r"^```(?:json)?\s*|\s*```$", "", raw_json)
        parsed = json.loads(raw_json)
        valid_files = {p["file_name"] for p in papers_payload}

        clean_topics = []
        for t in parsed.get("repeated_topics", []):
            p_list = [fn for fn in t.get("papers", []) if fn in valid_files]
            if not p_list:
                p_list = list(valid_files)[: max(1, min(total_papers, int(t.get("repeat_count", 1))))]
            mod = str(t.get("module", "Module 1")).strip()
            if not re.match(r"^Module [1-5]$", mod):
                mod = "Module 1"
            topic_name = str(t.get("topic", "")).strip()
            if not topic_name:
                continue
            rep_count = len(p_list)
            clean_topics.append({
                "module": mod,
                "topic": topic_name,
                "repeat_count": rep_count,
                "total_papers_scanned": total_papers,
                "weight": min(100, round((rep_count / max(total_papers, 1)) * 100)),
                "papers": p_list,
            })
        clean_topics.sort(key=lambda x: (-x["repeat_count"], x["module"], x["topic"]))

        clean_items = []
        for q in parsed.get("repeated_items", []):
            q_text = str(q.get("question", "")).strip()
            if len(q_text) < 15:
                continue
            p_list = [fn for fn in q.get("papers", []) if fn in valid_files]
            if not p_list:
                p_list = list(valid_files)[: max(1, min(total_papers, int(q.get("repeat_count", 1))))]
            mod = str(q.get("module", "Module 1")).strip()
            if not re.match(r"^Module [1-5]$", mod):
                mod = "Module 1"
            rep_count = len(p_list)
            clean_items.append({
                "question": q_text,
                "concept": str(q.get("concept", f"{mod} Core Concept")).strip(),
                "module": mod,
                "repeat_count": rep_count,
                "total_papers_scanned": total_papers,
                "papers": p_list,
            })
        clean_items.sort(key=lambda x: (-x["repeat_count"], x["module"], x["question"]))

        if clean_topics and clean_items:
            return {"repeated_topics": clean_topics[:10], "repeated_items": clean_items[:25]}
    except Exception as err:
        logger.warning("Gemini PYQ analysis failed, using local fallback: %s", err)
        return None

    return None


def clean_score(text: str) -> float:
    bad_chars = len(re.findall(r"[^\w\s.,;:?!()'\"\-/+*=<>]", text))
    short_fragments = len(re.findall(r"\b[a-zA-Z]{1}\b", text))
    return (min(len(text), 180) / 180.0) - (bad_chars * 0.4) - (short_fragments * 0.08)


def fallback_local_analysis(active_rows: list, subject: str, total_papers: int) -> dict:
    clusters: list[dict] = []

    for r in active_rows:
        payload = json.loads(r["result_json"])
        p_name = r["file_name"]
        raw_items = payload.get("items") or [{"module": "Module 1", "text": ln} for ln in payload.get("lines", [])]

        for it in raw_items:
            ln = strip_question_noise(it.get("text", ""))
            mod = it.get("module", "Module 1")
            if not ln or len(ln) < 24 or not is_clean_readable_line(ln):
                continue

            matched = next((cl for cl in clusters if are_questions_similar(ln, cl["canonical"])), None)
            if matched:
                if p_name not in matched["papers"]:
                    matched["papers"].append(p_name)
                matched["modules"][mod] += 1
                if clean_score(ln) > clean_score(matched["canonical"]):
                    matched["canonical"] = ln
            else:
                clusters.append({"canonical": ln, "papers": [p_name], "modules": Counter({mod: 1})})

    merged_clusters: list[dict] = []
    for cl in sorted(clusters, key=lambda c: (-len(c["papers"]), -clean_score(c["canonical"]))):
        target = next((mcl for mcl in merged_clusters if are_questions_similar(cl["canonical"], mcl["canonical"])), None)
        if target:
            for p in cl["papers"]:
                if p not in target["papers"]:
                    target["papers"].append(p)
            target["modules"].update(cl["modules"])
            if clean_score(cl["canonical"]) > clean_score(target["canonical"]):
                target["canonical"] = cl["canonical"]
        else:
            merged_clusters.append(cl)

    merged_clusters.sort(key=lambda c: (-len(c["papers"]), c["modules"].most_common(1)[0][0], c["canonical"]))

    module_papers: dict[str, set] = defaultdict(set)
    module_keywords: dict[str, Counter] = defaultdict(Counter)
    repeated_items = []

    for cl in merged_clusters[:25]:
        mod = cl["modules"].most_common(1)[0][0]
        p_list = cl["papers"]
        rep_count = len(p_list)
        module_papers[mod].update(p_list)

        q_toks = [t.title() for t in normalize_tokens(cl["canonical"])[:4]]
        for tok in q_toks:
            module_keywords[mod][tok] += rep_count

        concept_label = " & ".join(dict.fromkeys(q_toks[:3])) if q_toks else f"{mod} Concept"
        repeated_items.append({
            "question": cl["canonical"],
            "concept": f"{mod} — {concept_label}",
            "module": mod,
            "repeat_count": rep_count,
            "total_papers_scanned": total_papers,
            "papers": p_list,
        })

    repeated_topics = []
    for mod in ["Module 1", "Module 2", "Module 3", "Module 4", "Module 5"]:
        p_set = module_papers.get(mod, set())
        if not p_set:
            continue
        rep_count = len(p_set)
        terms = ", ".join(w for w, _ in module_keywords[mod].most_common(4))
        repeated_topics.append({
            "module": mod,
            "topic": f"{mod}: {terms}" if terms else f"{mod} Core Concepts",
            "repeat_count": rep_count,
            "total_papers_scanned": total_papers,
            "weight": min(100, round((rep_count / max(total_papers, 1)) * 100)),
            "papers": sorted(p_set),
        })

    repeated_topics.sort(key=lambda x: (-x["repeat_count"], x["module"]))
    return {"repeated_topics": repeated_topics, "repeated_items": repeated_items}


@app.post("/api/papers/analyze")
async def analyze_paper(
    files: list[UploadFile] = File(...),
    department: str = Form("CSE"),
    scheme: str = Form("2022"),
    semester: str = Form("5th"),
    subject: str = Form("General"),
    user_id: Optional[int] = Form(None),
):
    if not files or len(files) < 1:
        raise HTTPException(status_code=400, detail="Please upload at least 1 PDF question paper.")
    if len(files) > MAX_PAPERS:
        raise HTTPException(status_code=400, detail=f"You can upload a maximum of {MAX_PAPERS} PDF question papers at a time.")
    for f in files:
        if not f.filename or not f.filename.lower().endswith(".pdf"):
            raise HTTPException(status_code=400, detail="Only PDF files are supported. Please upload valid PDF files.")

    uploaded_names = [f.filename for f in files]
    conn = get_db_connection()
    last_paper_id = None
    last_file_name = files[-1].filename
    last_lines = []
    papers_payload = []

    try:
        cur = conn.cursor()
        cur.execute("DELETE FROM analysis_results WHERE paper_id IN (SELECT id FROM question_papers WHERE subject = ?)", (subject,))
        cur.execute("DELETE FROM question_papers WHERE subject = ?", (subject,))

        for f in files:
            pdf_bytes = await f.read()
            if not pdf_bytes:
                raise HTTPException(status_code=400, detail=f"'{f.filename}' is empty (0 bytes). Please upload a valid VTU PDF file.")

            extracted_text = extract_text_from_pdf(pdf_bytes, f.filename)
            if len(extracted_text.strip()) < 30:
                raise HTTPException(
                    status_code=400,
                    detail=f"'{f.filename}' could not be read via text or OCR. Please upload a clearer PDF.",
                )

            cleaned_raw = clean_ocr_text(extracted_text)
            extracted_items = extract_candidate_items(extracted_text)
            lines = [item["text"] for item in extracted_items]
            papers_payload.append({"file_name": f.filename, "raw_text": cleaned_raw})

            (UPLOAD_DIR / f.filename).write_bytes(pdf_bytes)
            cur.execute(
                "INSERT INTO question_papers (user_id, department, scheme, semester, subject, file_name, extracted_chars) VALUES (?, ?, ?, ?, ?, ?, ?)",
                (user_id, department, scheme, semester, subject, f.filename, len(extracted_text)),
            )
            paper_id = cur.lastrowid
            cur.execute(
                "INSERT INTO analysis_results (paper_id, result_json) VALUES (?, ?)",
                (paper_id, json.dumps({
                    "file_name": f.filename, "department": department, "scheme": scheme,
                    "semester": semester, "subject": subject, "items": extracted_items, "lines": lines,
                })),
            )
            last_paper_id = paper_id
            last_file_name = f.filename
            last_lines = lines

        conn.commit()
        cur.execute(
            "SELECT ar.paper_id, qp.file_name, qp.subject, ar.result_json FROM analysis_results ar JOIN question_papers qp ON qp.id = ar.paper_id WHERE qp.subject = ? ORDER BY ar.id ASC",
            (subject,),
        )
        rows = cur.fetchall()
    finally:
        conn.close()

    active_rows = [r for r in rows if r["file_name"] in set(uploaded_names)]
    total_papers = len(active_rows)

    ai_result = analyze_with_gemini(papers_payload, department, scheme, semester, subject)
    if ai_result:
        final_topics, final_items = ai_result["repeated_topics"], ai_result["repeated_items"]
    else:
        fb = fallback_local_analysis(active_rows, subject, total_papers)
        final_topics, final_items = fb["repeated_topics"], fb["repeated_items"]

    return {
        "paper_id": last_paper_id,
        "analysis": {
            "file_name": last_file_name,
            "department": department,
            "scheme": scheme,
            "semester": semester,
            "subject": subject,
            "max_papers_allowed": MAX_PAPERS,
            "total_papers_in_db": total_papers,
            "is_single_paper": total_papers == 1,
            "total_extracted_lines": len(last_lines),
            "repeated_topics": final_topics,
            "repeated_items": final_items,
            "sample_lines": last_lines[:10],
        },
    }
