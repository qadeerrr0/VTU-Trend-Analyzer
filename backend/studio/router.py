import json
from pathlib import Path
from typing import List, Optional

from fastapi import APIRouter, File, Header, HTTPException, UploadFile
from fastapi.responses import FileResponse, StreamingResponse
from pydantic import BaseModel, Field

from studio.ai_service import (
    build_citations,
    generate_grounded_chat_reply,
    process_diagrams_and_clean_ascii,
    stream_grounded_chat_reply,
)
from studio.db_studio import get_studio_db_connection
from studio.rag_service import (
    get_pyq_analyzer_context,
    index_source_document,
    retrieve_relevant_chunks,
)
from studio.studio_tools import (
    MEDIA_DIR,
    generate_audio_overview,
    generate_quiz,
    generate_study_report,
    generate_video_overview,
    normalize_language,
    normalize_voice_gender,
    translate_studio_output,
)

studio_router = APIRouter(prefix="/api/studio", tags=["Exam Buddy"])


def require_user_id(x_user_id: Optional[str]) -> str:
    if not x_user_id or not x_user_id.strip():
        raise HTTPException(status_code=401, detail="Missing student session header (X-User-Id).")
    return x_user_id.strip()


def get_owned_notebook(conn, notebook_id: int, user_id: str):
    nb = conn.execute(
        "SELECT * FROM study_notebooks WHERE id = ? AND user_id = ?",
        (notebook_id, user_id),
    ).fetchone()
    if not nb:
        raise HTTPException(status_code=404, detail="Notebook not found.")
    return dict(nb)


def _save_studio_output(notebook_id: int, user_id: str, material_type: str, title: str, payload: dict) -> dict:
    conn = get_studio_db_connection()
    try:
        cur = conn.cursor()
        cur.execute(
            """
            INSERT INTO study_materials (notebook_id, user_id, material_type, title, content_json)
            VALUES (?, ?, ?, ?, ?)
            """,
            (notebook_id, user_id, material_type, title, json.dumps(payload, ensure_ascii=False)),
        )
        out_id = cur.lastrowid
        conn.commit()
        row = conn.execute("SELECT * FROM study_materials WHERE id = ?", (out_id,)).fetchone()
        item = dict(row)
        item["content"] = json.loads(item.pop("content_json"))
        return item
    finally:
        conn.close()


class NotebookCreate(BaseModel):
    title: str = Field(..., min_length=2, max_length=160)
    department: str = ""
    scheme: str = "2022"
    semester: str = ""
    subject: str = ""
    description: str = ""


class NotebookUpdate(BaseModel):
    title: Optional[str] = Field(None, min_length=2, max_length=160)
    department: Optional[str] = None
    scheme: Optional[str] = None
    semester: Optional[str] = None
    subject: Optional[str] = None
    description: Optional[str] = None


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=4000)
    conversation_id: Optional[int] = None
    answer_mode: str = "standard"
    source_ids: Optional[List[int]] = None


class StudioGenerateRequest(BaseModel):
    topic_focus: str = ""
    length_mode: str = "detailed"
    report_type: str = "exam_guide"
    num_questions: int = 20
    difficulty: str = "medium"
    language: str = "en"
    voice_gender: str = "female"
    animation_style: str = "cartoon"
    source_ids: Optional[List[int]] = None
    conversation_id: Optional[int] = None


class StudioTranslateRequest(BaseModel):
    target_language: str = Field(..., min_length=2, max_length=32)
    voice_gender: Optional[str] = None


# ================= DASHBOARD & NOTEBOOKS =================

@studio_router.get("/dashboard")
def get_studio_dashboard(x_user_id: Optional[str] = Header(None)):
    user_id = require_user_id(x_user_id)
    conn = get_studio_db_connection()
    try:
        notebooks = conn.execute(
            """
            SELECT n.*,
                   (SELECT COUNT(*) FROM notebook_sources s WHERE s.notebook_id = n.id AND s.user_id = n.user_id) AS source_count
            FROM study_notebooks n
            WHERE n.user_id = ?
            ORDER BY n.updated_at DESC, n.id DESC
            """,
            (user_id,),
        ).fetchall()
        return {"notebooks": [dict(r) for r in notebooks]}
    finally:
        conn.close()


@studio_router.post("/notebooks")
def create_notebook(payload: NotebookCreate, x_user_id: Optional[str] = Header(None)):
    user_id = require_user_id(x_user_id)
    conn = get_studio_db_connection()
    try:
        cur = conn.cursor()
        cur.execute(
            """
            INSERT INTO study_notebooks (user_id, title, department, scheme, semester, subject, description)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
                user_id,
                payload.title.strip(),
                payload.department.strip(),
                payload.scheme.strip() or "2022",
                payload.semester.strip(),
                payload.subject.strip(),
                payload.description.strip(),
            ),
        )
        notebook_id = cur.lastrowid
        conn.commit()
        row = conn.execute(
            "SELECT *, 0 AS source_count FROM study_notebooks WHERE id = ?",
            (notebook_id,),
        ).fetchone()
        return {"notebook": dict(row)}
    finally:
        conn.close()


@studio_router.patch("/notebooks/{notebook_id}")
def update_notebook(notebook_id: int, payload: NotebookUpdate, x_user_id: Optional[str] = Header(None)):
    user_id = require_user_id(x_user_id)
    conn = get_studio_db_connection()
    try:
        existing = get_owned_notebook(conn, notebook_id, user_id)
        conn.execute(
            """
            UPDATE study_notebooks
            SET title = ?, department = ?, scheme = ?, semester = ?, subject = ?, description = ?,
                updated_at = CURRENT_TIMESTAMP
            WHERE id = ? AND user_id = ?
            """,
            (
                payload.title.strip() if payload.title is not None else existing["title"],
                payload.department.strip() if payload.department is not None else existing["department"],
                payload.scheme.strip() if payload.scheme is not None else existing["scheme"],
                payload.semester.strip() if payload.semester is not None else existing["semester"],
                payload.subject.strip() if payload.subject is not None else existing["subject"],
                payload.description.strip() if payload.description is not None else existing["description"],
                notebook_id,
                user_id,
            ),
        )
        conn.commit()
        row = conn.execute("SELECT * FROM study_notebooks WHERE id = ?", (notebook_id,)).fetchone()
        return {"notebook": dict(row)}
    finally:
        conn.close()


@studio_router.delete("/notebooks/{notebook_id}")
def delete_notebook(notebook_id: int, x_user_id: Optional[str] = Header(None)):
    user_id = require_user_id(x_user_id)
    conn = get_studio_db_connection()
    try:
        get_owned_notebook(conn, notebook_id, user_id)
        conn.execute("DELETE FROM study_notebooks WHERE id = ? AND user_id = ?", (notebook_id, user_id))
        conn.commit()
        return {"deleted": True, "id": notebook_id}
    finally:
        conn.close()


# ================= SOURCES =================

@studio_router.get("/notebooks/{notebook_id}/sources")
def list_sources(notebook_id: int, x_user_id: Optional[str] = Header(None)):
    user_id = require_user_id(x_user_id)
    conn = get_studio_db_connection()
    try:
        get_owned_notebook(conn, notebook_id, user_id)
        rows = conn.execute(
            """
            SELECT id, notebook_id, file_name, file_type, file_size, page_count, status, created_at
            FROM notebook_sources
            WHERE notebook_id = ? AND user_id = ?
            ORDER BY id DESC
            """,
            (notebook_id, user_id),
        ).fetchall()
        return {"sources": [dict(r) for r in rows]}
    finally:
        conn.close()


@studio_router.post("/notebooks/{notebook_id}/sources/upload")
async def upload_sources(
    notebook_id: int,
    files: List[UploadFile] = File(...),
    x_user_id: Optional[str] = Header(None),
):
    user_id = require_user_id(x_user_id)
    conn = get_studio_db_connection()
    try:
        get_owned_notebook(conn, notebook_id, user_id)
    finally:
        conn.close()

    uploaded = []
    for f in files:
        if not f.filename:
            continue
        ext = Path(f.filename).suffix.lower()
        if ext not in (".pdf", ".txt", ".md"):
            raise HTTPException(status_code=400, detail=f"Unsupported file '{f.filename}'. Upload PDF, TXT, or MD.")
        raw = await f.read()
        if len(raw) > 25 * 1024 * 1024:
            raise HTTPException(status_code=400, detail=f"'{f.filename}' exceeds 25MB limit.")
        res = index_source_document(notebook_id, user_id, f.filename, raw)
        uploaded.append(res["source"])
    return {"sources": uploaded}


@studio_router.delete("/notebooks/{notebook_id}/sources/{source_id}")
def delete_source(notebook_id: int, source_id: int, x_user_id: Optional[str] = Header(None)):
    user_id = require_user_id(x_user_id)
    conn = get_studio_db_connection()
    try:
        get_owned_notebook(conn, notebook_id, user_id)
        conn.execute(
            "DELETE FROM notebook_sources WHERE id = ? AND notebook_id = ? AND user_id = ?",
            (source_id, notebook_id, user_id),
        )
        conn.commit()
        return {"deleted": True, "id": source_id}
    finally:
        conn.close()


# ================= EXAM BUDDY CHAT =================

@studio_router.get("/notebooks/{notebook_id}/conversations")
def list_conversations(notebook_id: int, x_user_id: Optional[str] = Header(None)):
    user_id = require_user_id(x_user_id)
    conn = get_studio_db_connection()
    try:
        get_owned_notebook(conn, notebook_id, user_id)
        rows = conn.execute(
            "SELECT id, notebook_id, title, updated_at FROM chat_conversations WHERE notebook_id = ? AND user_id = ? ORDER BY updated_at DESC, id DESC",
            (notebook_id, user_id),
        ).fetchall()
        return {"conversations": [dict(r) for r in rows]}
    finally:
        conn.close()


@studio_router.get("/conversations/{conversation_id}/messages")
def get_conversation_messages(conversation_id: int, x_user_id: Optional[str] = Header(None)):
    user_id = require_user_id(x_user_id)
    conn = get_studio_db_connection()
    try:
        conv = conn.execute("SELECT * FROM chat_conversations WHERE id = ? AND user_id = ?", (conversation_id, user_id)).fetchone()
        if not conv:
            raise HTTPException(status_code=404, detail="Conversation not found.")
        rows = conn.execute(
            "SELECT id, role, content, citations_json, is_saved, created_at FROM chat_messages WHERE conversation_id = ? AND user_id = ? ORDER BY id ASC",
            (conversation_id, user_id),
        ).fetchall()
        messages = []
        for r in rows:
            item = dict(r)
            try:
                item["citations"] = json.loads(item.pop("citations_json") or "[]")
            except Exception:
                item["citations"] = []
            messages.append(item)
        return {"conversation": dict(conv), "messages": messages}
    finally:
        conn.close()


@studio_router.post("/notebooks/{notebook_id}/chat/stream")
def stream_chat_with_notebook(notebook_id: int, payload: ChatRequest, x_user_id: Optional[str] = Header(None)):
    user_id = require_user_id(x_user_id)
    conn = get_studio_db_connection()
    try:
        notebook = get_owned_notebook(conn, notebook_id, user_id)
        conv_id = payload.conversation_id
        if conv_id:
            conv = conn.execute(
                "SELECT id FROM chat_conversations WHERE id = ? AND notebook_id = ? AND user_id = ?",
                (conv_id, notebook_id, user_id),
            ).fetchone()
            if not conv:
                raise HTTPException(status_code=404, detail="Conversation not found.")
        else:
            title = payload.message.strip()[:52] + ("..." if len(payload.message.strip()) > 52 else "")
            cur = conn.cursor()
            cur.execute("INSERT INTO chat_conversations (notebook_id, user_id, title) VALUES (?, ?, ?)", (notebook_id, user_id, title))
            conv_id = cur.lastrowid

        prev_rows = conn.execute(
            "SELECT role, content FROM chat_messages WHERE conversation_id = ? AND user_id = ? ORDER BY id ASC",
            (conv_id, user_id),
        ).fetchall()
        history = [dict(r) for r in prev_rows]

        conn.execute(
            "INSERT INTO chat_messages (conversation_id, notebook_id, user_id, role, content) VALUES (?, ?, ?, 'user', ?)",
            (conv_id, notebook_id, user_id, payload.message.strip()),
        )
        conn.commit()
    finally:
        conn.close()

    chunks = retrieve_relevant_chunks(notebook_id, user_id, payload.message.strip(), top_k=5, source_ids=payload.source_ids)
    pyq_ctx = get_pyq_analyzer_context(notebook.get("subject", "")) if notebook.get("subject", "").strip() else ""
    citations = build_citations(chunks)

    def event_generator():
        yield f"data: {json.dumps({'type': 'meta', 'conversation_id': conv_id, 'citations': citations})}\n\n"
        full_parts: List[str] = []
        try:
            for piece in stream_grounded_chat_reply(
                notebook=notebook,
                question=payload.message.strip(),
                retrieved_chunks=chunks,
                history=history,
                answer_mode=payload.answer_mode,
                pyq_context=pyq_ctx,
            ):
                full_parts.append(piece)
                yield f"data: {json.dumps({'type': 'delta', 'text': piece})}\n\n"

            final_text = process_diagrams_and_clean_ascii("".join(full_parts).strip())
            c2 = get_studio_db_connection()
            try:
                cur = c2.cursor()
                cur.execute(
                    "INSERT INTO chat_messages (conversation_id, notebook_id, user_id, role, content, citations_json) VALUES (?, ?, ?, 'assistant', ?, ?)",
                    (conv_id, notebook_id, user_id, final_text, json.dumps(citations, ensure_ascii=False)),
                )
                msg_id = cur.lastrowid
                c2.execute("UPDATE chat_conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = ?", (conv_id,))
                c2.commit()
            finally:
                c2.close()

            yield f"data: {json.dumps({'type': 'done', 'message': {'id': msg_id, 'role': 'assistant', 'content': final_text, 'citations': citations, 'is_saved': 0}})}\n\n"
        except Exception as err:
            yield f"data: {json.dumps({'type': 'error', 'detail': str(err)})}\n\n"

    return StreamingResponse(
        event_generator(),
        media_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"},
    )


@studio_router.post("/notebooks/{notebook_id}/chat")
def chat_with_notebook(notebook_id: int, payload: ChatRequest, x_user_id: Optional[str] = Header(None)):
    user_id = require_user_id(x_user_id)
    conn = get_studio_db_connection()
    try:
        notebook = get_owned_notebook(conn, notebook_id, user_id)
        conv_id = payload.conversation_id
        if conv_id:
            conv = conn.execute(
                "SELECT id FROM chat_conversations WHERE id = ? AND notebook_id = ? AND user_id = ?",
                (conv_id, notebook_id, user_id),
            ).fetchone()
            if not conv:
                raise HTTPException(status_code=404, detail="Conversation not found.")
        else:
            title = payload.message.strip()[:52] + ("..." if len(payload.message.strip()) > 52 else "")
            cur = conn.cursor()
            cur.execute("INSERT INTO chat_conversations (notebook_id, user_id, title) VALUES (?, ?, ?)", (notebook_id, user_id, title))
            conv_id = cur.lastrowid

        prev_rows = conn.execute(
            "SELECT role, content FROM chat_messages WHERE conversation_id = ? AND user_id = ? ORDER BY id ASC",
            (conv_id, user_id),
        ).fetchall()
        history = [dict(r) for r in prev_rows]

        conn.execute(
            "INSERT INTO chat_messages (conversation_id, notebook_id, user_id, role, content) VALUES (?, ?, ?, 'user', ?)",
            (conv_id, notebook_id, user_id, payload.message.strip()),
        )
        conn.commit()
    finally:
        conn.close()

    chunks = retrieve_relevant_chunks(notebook_id, user_id, payload.message.strip(), top_k=5, source_ids=payload.source_ids)
    pyq_ctx = get_pyq_analyzer_context(notebook.get("subject", "")) if notebook.get("subject", "").strip() else ""

    try:
        ai_res = generate_grounded_chat_reply(
            notebook=notebook,
            question=payload.message.strip(),
            retrieved_chunks=chunks,
            history=history,
            answer_mode=payload.answer_mode,
            pyq_context=pyq_ctx,
        )
    except Exception as err:
        raise HTTPException(status_code=503, detail=str(err))

    conn = get_studio_db_connection()
    try:
        cur = conn.cursor()
        cur.execute(
            "INSERT INTO chat_messages (conversation_id, notebook_id, user_id, role, content, citations_json) VALUES (?, ?, ?, 'assistant', ?, ?)",
            (conv_id, notebook_id, user_id, ai_res["content"], json.dumps(ai_res["citations"], ensure_ascii=False)),
        )
        msg_id = cur.lastrowid
        conn.execute("UPDATE chat_conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = ?", (conv_id,))
        conn.commit()
    finally:
        conn.close()

    return {
        "conversation_id": conv_id,
        "message": {
            "id": msg_id,
            "role": "assistant",
            "content": ai_res["content"],
            "citations": ai_res["citations"],
            "is_saved": 0,
        },
    }


# ================= STUDIO TOOLS & TRANSLATION =================

@studio_router.get("/notebooks/{notebook_id}/outputs")
def list_studio_outputs(notebook_id: int, x_user_id: Optional[str] = Header(None)):
    user_id = require_user_id(x_user_id)
    conn = get_studio_db_connection()
    try:
        get_owned_notebook(conn, notebook_id, user_id)
        rows = conn.execute(
            """
            SELECT id, notebook_id, material_type, title, content_json, created_at
            FROM study_materials
            WHERE notebook_id = ? AND user_id = ? AND material_type IN ('audio', 'video', 'report', 'quiz')
            ORDER BY id DESC
            """,
            (notebook_id, user_id),
        ).fetchall()
        items = []
        for r in rows:
            item = dict(r)
            try:
                item["content"] = json.loads(item.pop("content_json") or "{}")
            except Exception:
                item["content"] = {}
            items.append(item)
        return {"outputs": items}
    finally:
        conn.close()


@studio_router.delete("/outputs/{output_id}")
def delete_studio_output(output_id: int, x_user_id: Optional[str] = Header(None)):
    user_id = require_user_id(x_user_id)
    conn = get_studio_db_connection()
    try:
        row = conn.execute(
            "SELECT id, content_json FROM study_materials WHERE id = ? AND user_id = ?",
            (output_id, user_id),
        ).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Studio output not found.")
        conn.execute("DELETE FROM study_materials WHERE id = ? AND user_id = ?", (output_id, user_id))
        conn.commit()
        return {"deleted": True, "id": output_id}
    finally:
        conn.close()


@studio_router.post("/outputs/{output_id}/translate")
def translate_existing_output(
    output_id: int,
    payload: StudioTranslateRequest,
    x_user_id: Optional[str] = Header(None),
):
    user_id = require_user_id(x_user_id)
    conn = get_studio_db_connection()
    try:
        row = conn.execute(
            "SELECT * FROM study_materials WHERE id = ? AND user_id = ?",
            (output_id, user_id),
        ).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="Studio output not found.")
        row_dict = dict(row)
        notebook = get_owned_notebook(conn, row_dict["notebook_id"], user_id)
    finally:
        conn.close()

    try:
        original_content = json.loads(row_dict.get("content_json") or "{}")
    except Exception:
        original_content = {}

    material_type = row_dict.get("material_type", "")
    if material_type not in ("audio", "video", "report", "quiz"):
        raise HTTPException(status_code=400, detail=f"Cannot translate material type '{material_type}'.")

    target_lang = normalize_language(payload.target_language)
    voice_gender = normalize_voice_gender(payload.voice_gender or original_content.get("voice_gender") or "female")

    try:
        new_title, new_content = translate_studio_output(
            notebook=notebook,
            material_type=material_type,
            original_content=original_content,
            target_language=target_lang,
            voice_gender=voice_gender,
        )
    except Exception as err:
        raise HTTPException(status_code=503, detail=str(err))

    saved = _save_studio_output(row_dict["notebook_id"], user_id, material_type, new_title, new_content)
    return {"output": saved}


def _get_recent_chat_context(conn, notebook_id: int, user_id: str, conversation_id: Optional[int]) -> str:
    target_conv_id = conversation_id
    if not target_conv_id:
        latest = conn.execute(
            "SELECT id FROM chat_conversations WHERE notebook_id = ? AND user_id = ? ORDER BY updated_at DESC, id DESC LIMIT 1",
            (notebook_id, user_id),
        ).fetchone()
        if latest:
            target_conv_id = latest["id"]
    if not target_conv_id:
        return ""

    rows = conn.execute(
        """
        SELECT role, content
        FROM chat_messages
        WHERE conversation_id = ? AND user_id = ?
        ORDER BY id DESC
        LIMIT 6
        """,
        (target_conv_id, user_id),
    ).fetchall()
    if not rows:
        return ""

    ordered = list(reversed(rows))
    lines = []
    for r in ordered:
        speaker = "Student" if r["role"] == "user" else "Exam Buddy"
        lines.append(f"{speaker}: {str(r['content'])[:900]}")
    return "\n\n".join(lines)


def _prepare_studio_inputs(
    notebook_id: int,
    user_id: str,
    topic_focus: str,
    source_ids: Optional[List[int]],
    conversation_id: Optional[int] = None,
):
    conn = get_studio_db_connection()
    try:
        notebook = get_owned_notebook(conn, notebook_id, user_id)
        chat_ctx = _get_recent_chat_context(conn, notebook_id, user_id, conversation_id)
    finally:
        conn.close()

    query = topic_focus.strip() or notebook.get("subject") or chat_ctx[:180] or notebook.get("title") or "important exam concepts"
    chunks = retrieve_relevant_chunks(notebook_id, user_id, query, top_k=8, source_ids=source_ids)
    pyq_ctx = get_pyq_analyzer_context(notebook.get("subject", "")) if notebook.get("subject", "").strip() else ""
    return notebook, chunks, pyq_ctx, chat_ctx


def _get_previous_quiz_questions(notebook_id: int, user_id: str) -> List[str]:
    conn = get_studio_db_connection()
    try:
        rows = conn.execute(
            """
            SELECT content_json
            FROM study_materials
            WHERE notebook_id = ? AND user_id = ? AND material_type = 'quiz'
            ORDER BY id DESC
            LIMIT 5
            """,
            (notebook_id, user_id),
        ).fetchall()
    finally:
        conn.close()

    prev_qs: List[str] = []
    for r in rows:
        try:
            payload = json.loads(r["content_json"] or "{}")
            for q in payload.get("questions", []):
                if isinstance(q, dict) and q.get("question"):
                    prev_qs.append(str(q["question"]))
        except Exception:
            continue
    return prev_qs


@studio_router.post("/notebooks/{notebook_id}/studio/audio")
def create_audio_overview(notebook_id: int, payload: StudioGenerateRequest, x_user_id: Optional[str] = Header(None)):
    user_id = require_user_id(x_user_id)
    notebook, chunks, pyq_ctx, chat_ctx = _prepare_studio_inputs(
        notebook_id, user_id, payload.topic_focus, payload.source_ids, payload.conversation_id
    )
    try:
        result = generate_audio_overview(
            notebook=notebook,
            chunks=chunks,
            pyq_context=pyq_ctx,
            topic_focus=payload.topic_focus,
            length_mode=payload.length_mode,
            chat_context=chat_ctx,
            language=normalize_language(payload.language),
            voice_gender=normalize_voice_gender(payload.voice_gender),
        )
    except Exception as err:
        raise HTTPException(status_code=503, detail=str(err))
    saved = _save_studio_output(notebook_id, user_id, "audio", result["title"], result)
    return {"output": saved}


@studio_router.post("/notebooks/{notebook_id}/studio/video")
def create_video_overview(notebook_id: int, payload: StudioGenerateRequest, x_user_id: Optional[str] = Header(None)):
    user_id = require_user_id(x_user_id)
    notebook, chunks, pyq_ctx, chat_ctx = _prepare_studio_inputs(
        notebook_id, user_id, payload.topic_focus, payload.source_ids, payload.conversation_id
    )
    try:
        result = generate_video_overview(
            notebook=notebook,
            chunks=chunks,
            pyq_context=pyq_ctx,
            topic_focus=payload.topic_focus,
            length_mode=payload.length_mode,
            chat_context=chat_ctx,
            language=normalize_language(payload.language),
            voice_gender=normalize_voice_gender(payload.voice_gender),
            animation_style=payload.animation_style or "cartoon",
        )
    except Exception as err:
        raise HTTPException(status_code=503, detail=str(err))
    saved = _save_studio_output(notebook_id, user_id, "video", result["title"], result)
    return {"output": saved}


@studio_router.post("/notebooks/{notebook_id}/studio/report")
def create_report(notebook_id: int, payload: StudioGenerateRequest, x_user_id: Optional[str] = Header(None)):
    user_id = require_user_id(x_user_id)
    notebook, chunks, pyq_ctx, chat_ctx = _prepare_studio_inputs(
        notebook_id, user_id, payload.topic_focus, payload.source_ids, payload.conversation_id
    )
    try:
        result = generate_study_report(
            notebook=notebook,
            chunks=chunks,
            pyq_context=pyq_ctx,
            report_type=payload.report_type,
            topic_focus=payload.topic_focus,
            chat_context=chat_ctx,
            language=normalize_language(payload.language),
        )
    except Exception as err:
        raise HTTPException(status_code=503, detail=str(err))
    saved = _save_studio_output(notebook_id, user_id, "report", result["title"], result)
    return {"output": saved}


@studio_router.post("/notebooks/{notebook_id}/studio/quiz")
def create_quiz(notebook_id: int, payload: StudioGenerateRequest, x_user_id: Optional[str] = Header(None)):
    user_id = require_user_id(x_user_id)
    notebook, chunks, pyq_ctx, chat_ctx = _prepare_studio_inputs(
        notebook_id, user_id, payload.topic_focus, payload.source_ids, payload.conversation_id
    )
    prev_qs = _get_previous_quiz_questions(notebook_id, user_id)
    try:
        result = generate_quiz(
            notebook=notebook,
            chunks=chunks,
            pyq_context=pyq_ctx,
            num_questions=max(20, payload.num_questions),
            difficulty=payload.difficulty,
            topic_focus=payload.topic_focus,
            previous_questions=prev_qs,
            chat_context=chat_ctx,
            language=normalize_language(payload.language),
        )
    except Exception as err:
        raise HTTPException(status_code=503, detail=str(err))
    saved = _save_studio_output(notebook_id, user_id, "quiz", result["title"], result)
    return {"output": saved}


@studio_router.get("/media/{filename}")
def serve_studio_media(filename: str):
    safe_name = Path(filename).name
    file_path = MEDIA_DIR / safe_name
    if not file_path.exists():
        raise HTTPException(status_code=404, detail="Media file not found.")
    ext = file_path.suffix.lower()
    if ext == ".mp4":
        media_type = "video/mp4"
    elif ext == ".png":
        media_type = "image/png"
    else:
        media_type = "audio/mpeg"
    return FileResponse(path=file_path, media_type=media_type, filename=safe_name)
