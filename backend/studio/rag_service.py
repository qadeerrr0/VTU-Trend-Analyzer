import json
import re
from pathlib import Path
from typing import Any, Dict, List, Tuple

import fitz
import numpy as np

from studio.ai_service import create_embeddings
from studio.db_studio import get_studio_db_connection

STUDIO_UPLOAD_DIR = Path(__file__).resolve().parent.parent / "uploads" / "studio"
STUDIO_UPLOAD_DIR.mkdir(parents=True, exist_ok=True)


def extract_pages_from_bytes(file_bytes: bytes, file_name: str) -> List[Tuple[int, str]]:
    ext = Path(file_name).suffix.lower()
    if ext == ".pdf":
        doc = fitz.open(stream=file_bytes, filetype="pdf")
        pages = []
        for idx, page in enumerate(doc, start=1):
            text = (page.get_text("text") or "").strip()
            pages.append((idx, text))
        doc.close()
        return pages
    if ext in (".txt", ".md"):
        text = file_bytes.decode("utf-8", errors="ignore").strip()
        return [(1, text)] if text else []
    raise ValueError("Unsupported file format. Please upload PDF, TXT, or MD files.")


def chunk_page_text(text: str, chunk_size: int = 900, overlap: int = 150) -> List[str]:
    cleaned = re.sub(r"\s+", " ", text).strip()
    if not cleaned:
        return []
    chunks = []
    start = 0
    length = len(cleaned)
    while start < length:
        end = min(length, start + chunk_size)
        piece = cleaned[start:end].strip()
        if len(piece) >= 30:
            chunks.append(piece)
        if end >= length:
            break
        start = max(0, end - overlap)
    return chunks


def index_source_document(
    notebook_id: int,
    user_id: str,
    file_name: str,
    file_bytes: bytes,
) -> Dict[str, Any]:
    safe_name = re.sub(r"[^A-Za-z0-9._ -]", "_", file_name)
    nb_dir = STUDIO_UPLOAD_DIR / f"nb_{notebook_id}"
    nb_dir.mkdir(parents=True, exist_ok=True)
    saved_path = nb_dir / safe_name
    saved_path.write_bytes(file_bytes)

    pages = extract_pages_from_bytes(file_bytes, file_name)
    full_text = "\n\n".join(f"[Page {p}]\n{txt}" for p, txt in pages if txt)

    all_chunks: List[Tuple[int, int, str]] = []
    chunk_idx = 0
    for page_num, page_text in pages:
        for ch in chunk_page_text(page_text):
            all_chunks.append((page_num, chunk_idx, ch))
            chunk_idx += 1

    embeddings: List[List[float]] = []
    embed_warning = ""
    if all_chunks:
        try:
            texts = [c[2] for c in all_chunks]
            for i in range(0, len(texts), 40):
                embeddings.extend(create_embeddings(texts[i : i + 40]))
        except Exception as err:
            embed_warning = str(err)
            embeddings = [[] for _ in all_chunks]

    conn = get_studio_db_connection()
    try:
        cur = conn.cursor()
        status = "ready" if all_chunks else "empty_text"
        cur.execute(
            """
            INSERT INTO notebook_sources
            (notebook_id, user_id, file_name, file_path, file_type, file_size, page_count, extracted_text, status, error_message)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                notebook_id,
                user_id,
                file_name,
                str(saved_path),
                Path(file_name).suffix.lower().lstrip(".") or "pdf",
                len(file_bytes),
                len(pages),
                full_text[:120000],
                status,
                embed_warning,
            ),
        )
        source_id = cur.lastrowid

        for idx, (page_num, c_idx, content) in enumerate(all_chunks):
            emb = embeddings[idx] if idx < len(embeddings) else []
            cur.execute(
                """
                INSERT INTO document_chunks
                (source_id, notebook_id, user_id, page_number, chunk_index, content, embedding_json)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    source_id,
                    notebook_id,
                    user_id,
                    page_num,
                    c_idx,
                    content,
                    json.dumps(emb) if emb else "",
                ),
            )

        conn.execute(
            "UPDATE study_notebooks SET updated_at = CURRENT_TIMESTAMP WHERE id = ? AND user_id = ?",
            (notebook_id, user_id),
        )
        conn.commit()
        row = conn.execute("SELECT * FROM notebook_sources WHERE id = ?", (source_id,)).fetchone()
        return {"source": dict(row), "chunk_count": len(all_chunks), "embed_warning": embed_warning}
    finally:
        conn.close()


def _cosine_sim(a: List[float], b: List[float]) -> float:
    if not a or not b or len(a) != len(b):
        return 0.0
    va = np.array(a, dtype=np.float32)
    vb = np.array(b, dtype=np.float32)
    denom = float(np.linalg.norm(va) * np.linalg.norm(vb))
    if denom == 0.0:
        return 0.0
    return float(np.dot(va, vb) / denom)


def _keyword_score(query: str, text: str) -> float:
    q_tokens = set(re.findall(r"[a-z0-9]{3,}", query.lower()))
    if not q_tokens:
        return 0.0
    t_tokens = set(re.findall(r"[a-z0-9]{3,}", text.lower()))
    if not t_tokens:
        return 0.0
    overlap = len(q_tokens & t_tokens)
    return overlap / len(q_tokens)


def retrieve_relevant_chunks(
    notebook_id: int,
    user_id: str,
    query: str,
    top_k: int = 5,
    source_ids: List[int] | None = None,
) -> List[Dict[str, Any]]:
    conn = get_studio_db_connection()
    try:
        sql = """
            SELECT c.id, c.source_id, c.page_number, c.content, c.embedding_json, s.file_name
            FROM document_chunks c
            JOIN notebook_sources s ON s.id = c.source_id
            WHERE c.notebook_id = ? AND c.user_id = ?
        """
        params: List[Any] = [notebook_id, user_id]
        if source_ids:
            placeholders = ",".join("?" for _ in source_ids)
            sql += f" AND c.source_id IN ({placeholders})"
            params.extend(source_ids)

        rows = conn.execute(sql, params).fetchall()
    finally:
        conn.close()

    if not rows:
        return []

    query_emb: List[float] = []
    try:
        embs = create_embeddings([query])
        if embs:
            query_emb = embs[0]
    except Exception:
        query_emb = []

    scored = []
    for r in rows:
        kw = _keyword_score(query, r["content"])
        sem = 0.0
        if query_emb and r["embedding_json"]:
            try:
                sem = _cosine_sim(query_emb, json.loads(r["embedding_json"]))
            except Exception:
                sem = 0.0
        score = (0.7 * sem + 0.3 * kw) if query_emb and sem > 0 else kw
        scored.append(
            {
                "id": r["id"],
                "source_id": r["source_id"],
                "file_name": r["file_name"],
                "page_number": r["page_number"],
                "content": r["content"],
                "score": score,
            }
        )

    scored.sort(key=lambda x: x["score"], reverse=True)
    return scored[:top_k]


def get_pyq_analyzer_context(subject: str) -> str:
    if not subject:
        return ""
    conn = get_studio_db_connection()
    try:
        rows = conn.execute(
            """
            SELECT qp.file_name, ar.result_json
            FROM analysis_results ar
            JOIN question_papers qp ON qp.id = ar.paper_id
            WHERE LOWER(qp.subject) LIKE ?
            ORDER BY ar.id DESC
            LIMIT 6
            """,
            (f"%{subject.split(' - ')[0].strip().lower()}%",),
        ).fetchall()
    finally:
        conn.close()

    if not rows:
        return ""

    lines = []
    for r in rows:
        try:
            payload = json.loads(r["result_json"])
            sample_qs = payload.get("lines", [])[:8]
            if sample_qs:
                lines.append(f"Paper: {r['file_name']}\n- " + "\n- ".join(sample_qs))
        except Exception:
            continue
    return "\n\n".join(lines)[:4000]