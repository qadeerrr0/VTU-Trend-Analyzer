~import json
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

BASE_DIR = Path(__file__).resolve().parent
load_dotenv(BASE_DIR / ".env")

MAX_PAPERS = 8

STOPWORDS = {
    "what", "when", "where", "which", "with", "from", "that", "this", "these", "those",
    "explain", "describe", "discuss", "illustrate", "define", "state", "write", "compare",
    "differentiate", "obtain", "show", "derive", "prove", "list", "give", "find", "calculate",
    "determine", "briefly", "detail", "neat", "diagram", "sketch", "following", "using",
    "into", "between", "their", "they", "have", "been", "were", "will", "would", "could",
    "should", "also", "such", "each", "role", "types", "type", "example", "examples", "case",
    "studies", "study", "model", "models", "system", "systems", "based", "given", "data",
    "function", "functions", "operations", "operation", "suitable", "below", "short", "note",
    "construct", "apply", "design", "develop", "solve", "instance", "problem", "problems",
    "algorithm", "algorithms", "method", "approach", "approaches", "technique", "techniques",
    "discuss", "mention", "various", "different", "steps", "step", "same", "list", "elements"
}

ALLOWED_ACRONYMS = {
    "RPC", "RMI", "DFS", "DNS", "NTP", "NFS", "AFS", "UTC", "URL", "URI",
    "OS", "IP", "TCP", "UDP", "DFA", "NFA", "CFG", "PDA", "UML", "CRC",
    "SRS", "SQL", "2PC", "QOS", "SUN", "ISIS", "FIFO", "HTTP", "ACID",
    "BCNF", "1NF", "2NF", "3NF", "FCFS", "SJF", "CPU", "SDLC", "RPM", "KW",
    "RCC", "CPM", "PERT", "GIS", "BM", "SF", "BCV", "ARM", "MOSFET", "CMOS",
    "BST", "AVL", "SLL", "DLL", "CLL", "BFS", "DFS", "KMP", "OBST", "HBLT", "WBLT",
    "MST", "NP", "HORSPOOL", "KRUSKAL", "DIJKSTRA", "WARSHALL", "HUFFMAN", "STRASSEN"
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

    parts = []
    for page in doc:
        parts.append(page.get_text("text"))
    doc.close()
    return "\n".join(parts).strip()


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
        "time: 3 hrs",
        "max. marks",
        "note:",
        "answer any five",
        "choosing one full question",
        "each module",
        "each moclule",
        "semester b.e",
        "b.e./b.tech",
        "degree examination",
        "bloom's level",
        "course outcomes",
        "cbcs scheme",
        "supplementary examination",
        "make-up exam",
        "chikodi",
        "library",
        "kle society",
        "college of eng",
        "encode the text",
        "decode the",
        "character probability",
        "item weight value",
    )
    if any(m in low for m in junk_markers):
        return True
    if re.fullmatch(r"[\|\s\.\-\–—_=+*#:;()\[\]{}0-9a-zA-Z]{1,4}", line.strip()):
        return True
    return False


def is_clean_readable_line(line: str) -> bool:
    if is_junk_header_line(line):
        return False
    low = line.strip().lower()
    if len(re.findall(r"\bkd\b", low)) >= 1:
        return False
    if re.search(r"[\$\^~\\\{\}_@#|]", line):
        return False
    if len(re.findall(r"[^\w\s.,;:?!()'\"\-/+*=<>]", line)) >= 2:
        return False

    words = re.findall(r"[A-Za-z]{2,}", line)
    if len(words) < 5:
        return False

    clean_word_count = 0
    for w in words:
        up = w.upper()
        if up in ALLOWED_ACRONYMS:
            clean_word_count += 1
            continue
        if re.search(r"[a-z][A-Z]", w):
            continue
        low_w = w.lower()
        if re.search(r"[bcdfghjklmnpqrstvwxyz]{4,}", low_w):
            if not any(ok in low_w for ok in ("chron", "synch", "struct", "strength", "length", "through", "krusk", "warsh")):
                continue
        if re.search(r"[aeiou]", low_w):
            clean_word_count += 1

    return (clean_word_count / len(words)) >= 0.90


def extract_candidate_items(text: str) -> list[dict]:
    cleaned_full = clean_ocr_text(text)
    raw_lines = [
        re.sub(r"\s+", " ", re.sub(r"[|]+", " ", ln)).strip()
        for ln in cleaned_full.splitlines()
    ]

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

        if re.fullmatch(r"\b(?:or|q\.?\s*\d+|[a-c]\.?|\d{1,2}|l[1-6]|co[1-6])\b", ln.strip(), flags=re.IGNORECASE):
            continue

        if is_junk_header_line(ln):
            continue

        starts_new = bool(starter_pattern.match(ln))
        if merged_items and not starts_new and len(merged_items[-1]["text"]) < 175:
            merged_items[-1]["text"] = f"{merged_items[-1]['text']} {ln}".strip()
        else:
            merged_items.append({"module": current_module, "text": ln})

    final_items: list[dict] = []
    for item in merged_items:
        trimmed = strip_question_noise(item["text"])
        if len(trimmed) >= 26 and is_clean_readable_line(trimmed):
            final_items.append({"module": item["module"], "text": trimmed})

    return final_items


def normalize_tokens(line: str) -> list[str]:
    tokens = re.findall(r"[a-z]{3,}", line.lower())
    filtered = [t for t in tokens if t not in STOPWORDS]
    return filtered if filtered else tokens


def get_core_concept_key(line: str) -> str:
    low = line.lower()
    known_patterns = [
        ("avl_tree", ["avl tree", "avl trees"]),
        ("heap_sort", ["heap sort", "heapsort", "bottom-up heap", "bottom up heap", "properties of heap"]),
        ("two_three_tree", ["2-3 tree", "2 3 tree"]),
        ("horspool", ["horspool"]),
        ("dijkstra", ["dijkstra"]),
        ("warshall", ["warshall", "transitive closure"]),
        ("floyd", ["floyd"]),
        ("kruskal", ["kruskal"]),
        ("prim", ["prim's", "prims"]),
        ("huffman", ["huffman"]),
        ("n_queens", ["queen"]),
        ("subset_sum", ["subset-sum", "subset sum", "sum of subset"]),
        ("knapsack_bb", ["branch and bound", "branch-and-bound"]),
        ("knapsack_greedy", ["discrete knapsack", "greedy approximation"]),
        ("backtracking_vs_bb", ["branch and bound", "backtracking"]),
        ("p_np_hard", ["np-complete", "np complete", "np-hard", "np problem"]),
        ("decision_tree", ["decision tree"]),
        ("asymptotic", ["asymptotic", "big oh", "big omega", "big theta"]),
        ("recursive_efficiency", ["recursive algorithm", "tower of hanoi", "factorial"]),
        ("sequential_search", ["sequential search"]),
        ("algo_design_steps", ["fundamentals of algorithmic", "stages of algorithm", "design and analysis process"]),
        ("strassen", ["strassen"]),
        ("quick_sort", ["quick sort", "quicksort"]),
        ("merge_sort", ["merge sort", "mergesort"]),
        ("insertion_sort", ["insertion sort"]),
        ("selection_sort", ["selection sort"]),
        ("counting_sort", ["counting sort"]),
        ("topological_sort", ["topological"]),
        ("divide_vs_decrease", ["decrease & conquer", "decrease and conquer"]),
        ("tree_traversal", ["inorder", "in-order", "preorder", "pre-order", "postorder", "post-order"]),
    ]
    for key, kws in known_patterns:
        if any(kw in low for kw in kws):
            if key == "knapsack_bb" and "knapsack" not in low:
                continue
            if key == "backtracking_vs_bb" and "differentiate" not in low:
                continue
            return key

    toks = normalize_tokens(line)
    return " ".join(sorted(set(toks))[:4])


def are_questions_similar(q1: str, q2: str) -> bool:
    k1 = get_core_concept_key(q1)
    k2 = get_core_concept_key(q2)
    if k1 and k2 and k1 == k2:
        return True

    t1 = set(normalize_tokens(q1))
    t2 = set(normalize_tokens(q2))
    if not t1 or not t2:
        return False
    jaccard = len(t1 & t2) / max(len(t1 | t2), 1)
    if jaccard >= 0.42:
        return True
    seq = SequenceMatcher(None, " ".join(sorted(t1)), " ".join(sorted(t2))).ratio()
    return seq >= 0.68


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
    paper_blocks = []
    for p in papers_payload:
        raw_snippet = p["raw_text"][:11000]
        paper_blocks.append(f"=== PAPER FILE: {p['file_name']} ===\n{raw_snippet}")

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
            rep_count = len(p_list)
            mod = str(t.get("module", "Module 1")).strip()
            if not re.match(r"^Module [1-5]$", mod):
                mod = "Module 1"
            topic_name = str(t.get("topic", "")).strip()
            if not topic_name:
                continue
            clean_topics.append(
                {
                    "module": mod,
                    "topic": topic_name,
                    "repeat_count": rep_count,
                    "total_papers_scanned": total_papers,
                    "weight": min(100, round((rep_count / max(total_papers, 1)) * 100)),
                    "papers": p_list,
                }
            )
        clean_topics.sort(key=lambda x: (-x["repeat_count"], x["module"], x["topic"]))

        clean_items = []
        for q in parsed.get("repeated_items", []):
            q_text = str(q.get("question", "")).strip()
            if len(q_text) < 15:
                continue
            p_list = [fn for fn in q.get("papers", []) if fn in valid_files]
            if not p_list:
                p_list = list(valid_files)[: max(1, min(total_papers, int(q.get("repeat_count", 1))))]
            rep_count = len(p_list)
            mod = str(q.get("module", "Module 1")).strip()
            if not re.match(r"^Module [1-5]$", mod):
                mod = "Module 1"
            concept_name = str(q.get("concept", f"{mod} Core Concept")).strip()
            clean_items.append(
                {
                    "question": q_text,
                    "concept": concept_name,
                    "module": mod,
                    "repeat_count": rep_count,
                    "total_papers_scanned": total_papers,
                    "papers": p_list,
                }
            )
        clean_items.sort(key=lambda x: (-x["repeat_count"], x["module"], x["question"]))

        if clean_topics and clean_items:
            return {
                "repeated_topics": clean_topics[:10],
                "repeated_items": clean_items[:25],
            }
    except Exception:
        return None

    return None


def clean_score(text: str) -> float:
    bad_chars = len(re.findall(r"[^\w\s.,;:?!()'\"\-/+*=<>]", text))
    short_fragments = len(re.findall(r"\b[a-zA-Z]{1}\b", text))
    length_bonus = min(len(text), 180) / 180.0
    return length_bonus - (bad_chars * 0.4) - (short_fragments * 0.08)


def fallback_local_analysis(active_rows: list, subject: str, total_papers: int) -> dict:
    clusters: list[dict] = []

    for r in active_rows:
        payload = json.loads(r["result_json"])
        p_name = r["file_name"]
        raw_items = payload.get("items") or [
            {"module": "Module 1", "text": ln} for ln in payload.get("lines", [])
        ]

        for it in raw_items:
            ln = strip_question_noise(it.get("text", ""))
            mod = it.get("module", "Module 1")
            if not ln or len(ln) < 26 or not is_clean_readable_line(ln):
                continue

            matched_cluster = None
            for cl in clusters:
                if are_questions_similar(ln, cl["canonical"]):
                    matched_cluster = cl
                    break

            if matched_cluster:
                if p_name not in matched_cluster["papers"]:
                    matched_cluster["papers"].append(p_name)
                matched_cluster["modules"][mod] += 1
                if clean_score(ln) > clean_score(matched_cluster["canonical"]):
                    matched_cluster["canonical"] = ln
            else:
                mod_counter = Counter()
                mod_counter[mod] += 1
                clusters.append(
                    {
                        "canonical": ln,
                        "papers": [p_name],
                        "modules": mod_counter,
                    }
                )

    merged_clusters: list[dict] = []
    for cl in sorted(clusters, key=lambda c: (-len(c["papers"]), -clean_score(c["canonical"]))):
        target = None
        for mcl in merged_clusters:
            if are_questions_similar(cl["canonical"], mcl["canonical"]):
                target = mcl
                break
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
        for p in p_list:
            module_papers[mod].add(p)

        q_toks = [t.title() for t in normalize_tokens(cl["canonical"])[:4]]
        for tok in q_toks:
            module_keywords[mod][tok] += rep_count

        concept_label = " & ".join(dict.fromkeys(q_toks[:3])) if q_toks else f"{mod} Concept"
        repeated_items.append(
            {
                "question": cl["canonical"],
                "concept": f"{mod} — {concept_label}",
                "module": mod,
                "repeat_count": rep_count,
                "total_papers_scanned": total_papers,
                "papers": p_list,
            }
        )

    repeated_topics = []
    for mod in ["Module 1", "Module 2", "Module 3", "Module 4", "Module 5"]:
        p_set = module_papers.get(mod, set())
        if not p_set:
            continue
        rep_count = len(p_set)
        terms = ", ".join(w for w, _ in module_keywords[mod].most_common(4))
        repeated_topics.append(
            {
                "module": mod,
                "topic": f"{mod}: {terms}" if terms else f"{mod} Core Concepts",
                "repeat_count": rep_count,
                "total_papers_scanned": total_papers,
                "weight": min(100, round((rep_count / max(total_papers, 1)) * 100)),
                "papers": sorted(p_set),
            }
        )

    repeated_topics.sort(key=lambda x: (-x["repeat_count"], x["module"]))

    return {
        "repeated_topics": repeated_topics,
        "repeated_items": repeated_items,
    }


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
        raise HTTPException(
            status_code=400,
            detail=f"You can upload a maximum of {MAX_PAPERS} PDF question papers at a time.",
        )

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
        cur.execute(
            "DELETE FROM analysis_results WHERE paper_id IN (SELECT id FROM question_papers WHERE subject = ?)",
            (subject,),
        )
        cur.execute("DELETE FROM question_papers WHERE subject = ?", (subject,))

        for f in files:
            pdf_bytes = await f.read()
            if not pdf_bytes:
                raise HTTPException(
                    status_code=400,
                    detail=f"'{f.filename}' is empty (0 bytes). Please upload a valid VTU PDF file.",
                )

            extracted_text = extract_text_from_pdf(pdf_bytes, f.filename)
            if len(extracted_text.strip()) < 50:
                raise HTTPException(
                    status_code=400,
                    detail=(
                        f"'{f.filename}' appears to be a scanned image PDF with no selectable text. "
                        f"Please upload a digital text-based VTU question paper PDF."
                    ),
                )

            cleaned_raw = clean_ocr_text(extracted_text)
            extracted_items = extract_candidate_items(extracted_text)
            lines = [item["text"] for item in extracted_items]

            papers_payload.append(
                {
                    "file_name": f.filename,
                    "raw_text": cleaned_raw,
                }
            )

            saved_path = UPLOAD_DIR / f.filename
            saved_path.write_bytes(pdf_bytes)

            cur.execute(
                """
                INSERT INTO question_papers
                (user_id, department, scheme, semester, subject, file_name, extracted_chars)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    user_id,
                    department,
                    scheme,
                    semester,
                    subject,
                    f.filename,
                    len(extracted_text),
                ),
            )
            paper_id = cur.lastrowid

            cur.execute(
                """
                INSERT INTO analysis_results (paper_id, result_json)
                VALUES (?, ?)
                """,
                (
                    paper_id,
                    json.dumps(
                        {
                            "file_name": f.filename,
                            "department": department,
                            "scheme": scheme,
                            "semester": semester,
                            "subject": subject,
                            "items": extracted_items,
                            "lines": lines,
                        }
                    ),
                ),
            )
            last_paper_id = paper_id
            last_file_name = f.filename
            last_lines = lines

        conn.commit()

        cur.execute(
            """
            SELECT ar.paper_id, qp.file_name, qp.subject, ar.result_json
            FROM analysis_results ar
            JOIN question_papers qp ON qp.id = ar.paper_id
            WHERE qp.subject = ?
            ORDER BY ar.id ASC
            """,
            (subject,),
        )
        rows = cur.fetchall()
    finally:
        conn.close()

    active_rows = [r for r in rows if r["file_name"] in set(uploaded_names)]
    total_papers = len(active_rows)

    ai_result = analyze_with_gemini(
        papers_payload=papers_payload,
        department=department,
        scheme=scheme,
        semester=semester,
        subject=subject,
    )

    if ai_result:
        final_topics = ai_result["repeated_topics"]
        final_items = ai_result["repeated_items"]
    else:
        fb = fallback_local_analysis(active_rows, subject, total_papers)
        final_topics = fb["repeated_topics"]
        final_items = fb["repeated_items"]

    analysis_payload = {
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
    }

    return {"paper_id": last_paper_id, "analysis": analysis_payload}