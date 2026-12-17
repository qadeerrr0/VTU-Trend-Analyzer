import json
import os
import re
import urllib.error
import urllib.request
from typing import Any

from fastapi import APIRouter
from pydantic import BaseModel

router = APIRouter()


class ChatRequest(BaseModel):
    subject: str
    department: str = ""
    semester: str = ""
    scheme: str = "2022"
    repeated_topics: list[dict[str, Any]] = []
    repeated_questions: list[dict[str, Any]] = []
    message: str
    action: str = "chat"


def call_gemini_if_configured(prompt: str) -> str | None:
    api_key = os.getenv("GEMINI_API_KEY", "").strip()
    if not api_key:
        return None

    url = (
        "https://generativelanguage.googleapis.com/v1beta/models/"
        f"gemini-2.5-flash:generateContent?key={api_key}"
    )
    payload = {
        "contents": [{"parts": [{"text": prompt}]}],
        "generationConfig": {
            "temperature": 0.35,
            "maxOutputTokens": 2600,
        },
    }
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=25) as resp:
            body = json.loads(resp.read().decode("utf-8"))
            candidates = body.get("candidates", [])
            if candidates:
                parts = candidates[0].get("content", {}).get("parts", [])
                if parts and parts[0].get("text"):
                    return parts[0]["text"].strip()
    except (urllib.error.URLError, TimeoutError, KeyError, ValueError):
        return None
    return None


def find_matching_question(msg_low: str, questions: list[dict[str, Any]]) -> dict[str, Any] | None:
    msg_words = {w for w in re.findall(r"[a-z]{4,}", msg_low)}
    if not msg_words:
        return None

    best_q = None
    best_score = 0
    for q in questions:
        hay = f"{q.get('question', '')} {q.get('concept', '')}".lower()
        q_words = {w for w in re.findall(r"[a-z]{4,}", hay)}
        score = len(msg_words & q_words)
        if score > best_score:
            best_score = score
            best_q = q
    return best_q if best_score >= 1 else None


def build_offline_vtu_response(req: ChatRequest) -> str:
    questions = req.repeated_questions or []
    topics = req.repeated_topics or []
    msg_low = (req.message or "").lower()
    matched_q = find_matching_question(msg_low, questions)
    target_q = matched_q or (questions[0] if questions else None)

    if req.action == "rephrase" or "rephrase" in msg_low or "other ways" in msg_low:
        base_qs = [matched_q] if matched_q else questions[:3]
        lines = [f"Common VTU Exam Phrasings for {req.subject}:\n"]
        for idx, q in enumerate(base_qs, start=1):
            if not q:
                continue
            concept = q.get("concept") or q.get("question", "")[:60]
            lines.append(
                f"{idx}. Core Concept: {concept}\n"
                f"   • Direct Form (8–10M): \"Explain {concept} in detail with a neat labeled diagram.\"\n"
                f"   • Analytical Form (6–8M): \"Compare and analyze key components of {concept} with suitable examples.\"\n"
                f"   • Short Note Form (5M): \"Write a technical short note on {concept}.\""
            )
        return "\n\n".join(lines)

    if req.action == "revision" or "revision" in msg_low or "top" in msg_low:
        lines = [f"Last-Night Quick Revision Priority ({req.subject}):\n"]
        for idx, q in enumerate(questions[:5], start=1):
            lines.append(
                f"{idx}. [{q.get('module', 'Module 1')} • Asked {q.get('askedCount', q.get('repeat_count', 1))}x] "
                f"{q.get('question')}\n"
                f"   → Focus Topic: {q.get('concept', 'Core Syllabus Concept')}"
            )
        if topics:
            lines.append(f"\nHighest-Weightage Unit: {topics[0].get('topic')} ({topics[0].get('weight')}%)")
        return "\n\n".join(lines)

    if target_q:
        concept = target_q.get("concept", "Core Syllabus Concept")
        return (
            f"VTU 10-Marks Full Exam Answer ({target_q.get('module', 'Module 1')}):\n"
            f"Question: {target_q.get('question')}\n\n"
            f"1. Introduction & Definition (2 Marks):\n"
            f"   • {concept} is a foundational mechanism in {req.subject} designed to ensure reliability, scalability, and structured system execution.\n"
            f"   • In VTU examinations, begin by defining the core terminology clearly and stating its primary objective.\n\n"
            f"2. Neat Block / Architecture Diagram (2 Marks):\n"
            f"   [Client / Request Layer] ---> [Middleware / Protocol Engine] ---> [Server / Storage Layer]\n"
            f"   (Draw this block diagram neatly with labeled arrows and components in your answer booklet.)\n\n"
            f"3. Detailed Working & Step-by-Step Mechanism (4 Marks):\n"
            f"   • Step 1 (Initialization): The requesting entity prepares parameters and invokes the service interface.\n"
            f"   • Step 2 (Transmission & Marshalling): Data/messages are serialized into a standard protocol packet and routed across nodes.\n"
            f"   • Step 3 (Processing & Synchronization): The target node validates state, executes the operation, and maintains consistency.\n"
            f"   • Step 4 (Acknowledgment & Recovery): Status/result is returned; timeouts and retries handle partial failures.\n\n"
            f"4. Advantages, Limitations & Conclusion (2 Marks):\n"
            f"   • Advantages: Modular design, fault tolerance, resource sharing, and clean separation of concerns.\n"
            f"   • Limitations: Network latency overhead and synchronization complexity under high concurrency.\n"
            f"   • Conclusion: Thus, {concept} forms an essential building block in modern {req.subject} architectures."
        )

    return f"No extracted questions were found for {req.subject}. Please upload valid text-based VTU PDFs first."


@router.post("/api/chat")
async def exam_buddy_chat(payload: ChatRequest):
    q_summary = "\n".join(
        f"- [{q.get('module', 'Module 1')}] (Asked {q.get('askedCount', q.get('repeat_count', 1))}x) "
        f"{q.get('question')} | Concept: {q.get('concept', '')}"
        for q in payload.repeated_questions[:12]
    )

    system_prompt = (
        f"You are VTU AI Exam Buddy helping an engineering student write full-marks answers for VTU {payload.scheme} Scheme "
        f"subject '{payload.subject}' ({payload.department}, {payload.semester}).\n\n"
        "IMPORTANT VTU EXAM ANSWER RULES:\n"
        "1. VTU evaluators expect long, comprehensive, well-structured answers suitable for 8 to 10 marks (around 500 to 800 words).\n"
        "2. Never give short 4-5 line summaries. Expand every sub-part of the student's question thoroughly.\n"
        "3. Structure every answer clearly using numbered VTU sections:\n"
        "   - 1. Introduction & Clear Definition\n"
        "   - 2. Neat ASCII Block / Architecture Diagram (so the student can easily copy it into their exam booklet)\n"
        "   - 3. Detailed Explanation / Component-by-Component Working (with clear subheadings and bullet points)\n"
        "   - 4. Practical / Real-World Example\n"
        "   - 5. Advantages, Disadvantages / Trade-offs & Conclusion\n"
        "4. Use clean plain text with clear headings and bullet points (avoid heavy markdown clutter).\n\n"
        "Context from scanned VTU papers:\n"
        f"{q_summary}\n\n"
        f"Student Question / Request: {payload.message}"
    )

    ai_reply = call_gemini_if_configured(system_prompt)
    if ai_reply:
        return {"reply": ai_reply, "mode": "ai"}

    return {"reply": build_offline_vtu_response(payload), "mode": "vtu_study_engine"}