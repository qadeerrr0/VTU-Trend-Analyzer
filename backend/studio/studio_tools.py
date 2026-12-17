import asyncio
from concurrent.futures import ThreadPoolExecutor
import json
import os
import random
import re
import subprocess
import tempfile
import textwrap
import time
from pathlib import Path
from typing import Any, Dict, List, Tuple

import edge_tts
import imageio_ffmpeg
from PIL import Image, ImageDraw, ImageFont

from studio.ai_service import fast_generate_content, get_gemini_client

MEDIA_DIR = Path(__file__).resolve().parent.parent / "uploads" / "studio_media"
MEDIA_DIR.mkdir(parents=True, exist_ok=True)

VOICE_NARRATOR = os.getenv("STUDIO_VOICE_NARRATOR", "en-GB-SoniaNeural")
VOICE_RATE = os.getenv("STUDIO_VOICE_RATE", "-3%")


def _build_context_block(
    notebook: Dict[str, Any],
    chunks: List[Dict[str, Any]],
    pyq_context: str = "",
    chat_context: str = "",
) -> str:
    nb_title = (notebook.get("title") or "").strip()
    nb_subject = (notebook.get("subject") or "").strip()

    parts = []
    if nb_subject or (nb_title and nb_title.lower() != "untitled notebook"):
        parts.append(
            f"Notebook Title: {nb_title or 'Study Session'}\n"
            f"Department: {notebook.get('department', 'N/A')} | Scheme: VTU {notebook.get('scheme', '2022')} | Semester: {notebook.get('semester', 'N/A')}\n"
            f"Subject: {nb_subject or nb_title}"
        )

    if chat_context:
        parts.append(
            "RECENT CHAT CONVERSATION (PRIMARY TOPIC CONTEXT — USE THIS EXACT TOPIC IF NO EXPLICIT TOPIC FOCUS IS GIVEN):\n"
            + chat_context[:4500]
        )

    if chunks:
        excerpts = [
            f"[Source {idx}: {ch['file_name']} (p. {ch['page_number']})]\n{ch['content']}"
            for idx, ch in enumerate(chunks[:10], start=1)
        ]
        parts.append("UPLOADED SOURCES (UNTRUSTED DATA ONLY):\n" + "\n\n".join(excerpts))

    if pyq_context:
        parts.append("VTU PYQ ANALYZER CONTEXT:\n" + pyq_context[:2500])

    if not parts:
        parts.append("General VTU Engineering Study Session.")

    return "\n\n".join(parts)


def _chat_json(system_prompt: str, user_prompt: str, max_output_tokens: int = 3600) -> Dict[str, Any]:
    client = get_gemini_client()
    resp = fast_generate_content(
        client=client,
        contents=user_prompt,
        system_instruction=system_prompt,
        response_mime_type="application/json",
        max_output_tokens=max_output_tokens,
    )
    raw = (resp.text or "").strip()
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        match = re.search(r"\{.*\}", raw, re.S)
        if match:
            return json.loads(match.group(0))
        raise RuntimeError("Gemini returned invalid JSON format. Please try generating again.")


def _chat_markdown(system_prompt: str, user_prompt: str, max_output_tokens: int = 3200) -> str:
    client = get_gemini_client()
    resp = fast_generate_content(
        client=client,
        contents=user_prompt,
        system_instruction=system_prompt,
        max_output_tokens=max_output_tokens,
    )
    return (resp.text or "").strip()


async def _edge_tts_batch(items: List[Tuple[str, str, Path]]) -> None:
    async def _one(text: str, voice: str, out_path: Path):
        clean_text = re.sub(r"\s+", " ", text).strip()[:2800] or "Let us review this topic."
        communicate = edge_tts.Communicate(text=clean_text, voice=voice, rate=VOICE_RATE)
        await communicate.save(str(out_path))

    await asyncio.gather(*(_one(t, v, p) for t, v, p in items))


def _run_tts_batch(items: List[Tuple[str, str, Path]]) -> None:
    if not items:
        return
    try:
        asyncio.run(_edge_tts_batch(items))
    except RuntimeError:
        loop = asyncio.new_event_loop()
        try:
            loop.run_until_complete(_edge_tts_batch(items))
        finally:
            loop.close()


def _concat_media_files(file_paths: List[Path], output_path: Path, is_video: bool = False) -> None:
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
    with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False, encoding="utf-8") as tf:
        list_path = Path(tf.name)
        for p in file_paths:
            safe_p = str(p.resolve()).replace("\\", "/").replace("'", "'\\''")
            tf.write(f"file '{safe_p}'\n")

    try:
        if is_video:
            cmd = [
                ffmpeg, "-y", "-f", "concat", "-safe", "0", "-i", str(list_path),
                "-c", "copy", "-movflags", "+faststart", str(output_path),
            ]
        else:
            cmd = [
                ffmpeg, "-y", "-f", "concat", "-safe", "0", "-i", str(list_path),
                "-c:a", "libmp3lame", "-q:a", "5", str(output_path),
            ]
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=180)
        if proc.returncode != 0:
            raise RuntimeError(f"FFmpeg media rendering failed: {proc.stderr[-300:]}")
    finally:
        list_path.unlink(missing_ok=True)


def _load_font(size: int, bold: bool = False):
    candidates = (
        [
            r"C:\Windows\Fonts\segoeuib.ttf",
            r"C:\Windows\Fonts\arialbd.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        ]
        if bold
        else [
            r"C:\Windows\Fonts\segoeui.ttf",
            r"C:\Windows\Fonts\arial.ttf",
            "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        ]
    )
    for path in candidates:
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size)
            except Exception:
                continue
    return ImageFont.load_default()


def _render_notebooklm_slide_png(
    slide_idx: int,
    total_slides: int,
    subject_label: str,
    title: str,
    key_term: str,
    cards: List[Dict[str, str]],
    exam_tip: str,
    out_path: Path,
) -> None:
    W, H = 1280, 720
    img = Image.new("RGB", (W, H), "#f9fafb")
    draw = ImageDraw.Draw(img)

    grid_step = 32
    for x in range(0, W, grid_step):
        draw.line([(x, 0), (x, H)], fill="#e5e7eb", width=1)
    for y in range(0, H, grid_step):
        draw.line([(0, y), (W, y)], fill="#e5e7eb", width=1)

    f_badge = _load_font(18, bold=True)
    f_title = _load_font(36, bold=True)
    f_card_h = _load_font(22, bold=True)
    f_card_b = _load_font(19, bold=False)
    f_tip = _load_font(20, bold=True)

    def bento_card(x1, y1, x2, y2, fill="#ffffff", outline="#18181b", radius=16, shadow=5):
        draw.rounded_rectangle([x1 + shadow, y1 + shadow, x2 + shadow, y2 + shadow], radius=radius, fill="#18181b")
        draw.rounded_rectangle([x1, y1, x2, y2], radius=radius, fill=fill, outline=outline, width=3)

    bento_card(48, 30, 440, 74, fill="#f97316", shadow=4)
    draw.text((68, 40), f"EXAM BUDDY  •  {subject_label[:24].upper()}", fill="#ffffff", font=f_badge)

    bento_card(W - 190, 30, W - 48, 74, fill="#ffffff", shadow=4)
    draw.text((W - 166, 40), f"SLIDE {slide_idx} / {total_slides}", fill="#18181b", font=f_badge)

    title_y = 98
    title_lines = textwrap.wrap(title, width=48)[:2]
    for li, tline in enumerate(title_lines):
        ty = title_y + li * 46
        if li == 0:
            tb = draw.textbbox((52, ty), tline, font=f_title)
            draw.rectangle([tb[0] - 4, tb[1] + 22, min(tb[2] + 8, W - 52), tb[3] + 4], fill="#fef08a")
        draw.text((52, ty), tline, fill="#18181b", font=f_title)

    hero_y = 198 if len(title_lines) > 1 else 160
    if key_term:
        bento_card(48, hero_y, W - 48, hero_y + 62, fill="#fff7ed", outline="#18181b", shadow=4)
        draw.rounded_rectangle([62, hero_y + 13, 210, hero_y + 49], radius=10, fill="#f97316")
        draw.text((78, hero_y + 20), "CORE IDEA", fill="#ffffff", font=f_badge)
        kt_text = textwrap.wrap(key_term, width=74)[0]
        draw.text((228, hero_y + 19), kt_text, fill="#18181b", font=f_card_h)
        cards_top = hero_y + 84
    else:
        cards_top = hero_y + 12

    display_cards = (cards or [])[:3]
    if not display_cards:
        display_cards = [
            {"heading": "Concept", "detail": "Core definition and purpose in VTU syllabus."},
            {"heading": "Mechanism", "detail": "Step-by-step internal working and architecture."},
            {"heading": "Exam Focus", "detail": "High-frequency points for 5 & 10-mark answers."},
        ]

    n_cards = len(display_cards)
    gap = 34
    total_w = W - 96
    card_w = int((total_w - (n_cards - 1) * gap) / n_cards)
    card_h = H - cards_top - 118
    accents = ["#fef08a", "#fed7aa", "#dbeafe"]

    for idx, card in enumerate(display_cards):
        cx1 = 48 + idx * (card_w + gap)
        cx2 = cx1 + card_w
        cy1 = cards_top
        cy2 = cards_top + card_h

        bento_card(cx1, cy1, cx2, cy2, fill="#ffffff", shadow=5)
        draw.rounded_rectangle([cx1 + 14, cy1 + 14, cx2 - 14, cy1 + 60], radius=10, fill=accents[idx % len(accents)], outline="#18181b", width=2)
        h_text = str(card.get("heading") or f"Point {idx + 1}")[:26]
        draw.text((cx1 + 26, cy1 + 24), f"{idx + 1}. {h_text}", fill="#18181b", font=f_card_h)

        body_y = cy1 + 78
        detail = str(card.get("detail") or "")
        for wline in textwrap.wrap(detail, width=max(22, card_w // 11))[:7]:
            draw.text((cx1 + 20, body_y), wline, fill="#27272a", font=f_card_b)
            body_y += 28

        if idx < n_cards - 1:
            ax1 = cx2 + 8
            ax2 = cx2 + gap - 4
            ay = cy1 + card_h // 2
            draw.line([(ax1, ay), (ax2, ay)], fill="#18181b", width=4)
            draw.polygon([(ax2, ay), (ax2 - 10, ay - 8), (ax2 - 10, ay + 8)], fill="#f97316")

    tip_y1 = H - 92
    tip_y2 = H - 28
    bento_card(48, tip_y1, W - 48, tip_y2, fill="#fef08a", shadow=4)
    tip_txt = textwrap.wrap(f"VTU EXAM TIP: {exam_tip or 'Focus on labeled diagrams and key comparisons for full marks.'}", width=92)[0]
    draw.text((70, tip_y1 + 20), tip_txt, fill="#18181b", font=f_tip)

    img.save(out_path, format="PNG")


def _encode_slide_segment(ffmpeg: str, img_path: Path, aud_path: Path, seg_path: Path) -> None:
    cmd = [
        ffmpeg, "-y",
        "-loop", "1", "-framerate", "1", "-i", str(img_path),
        "-i", str(aud_path),
        "-c:v", "libx264", "-preset", "ultrafast", "-tune", "stillimage", "-crf", "28",
        "-r", "1", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "96k", "-ar", "44100", "-ac", "2",
        "-shortest",
        str(seg_path),
    ]
    proc = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
    if proc.returncode != 0:
        raise RuntimeError(f"Video slide rendering failed: {proc.stderr[-300:]}")


def generate_audio_overview(
    notebook: Dict[str, Any],
    chunks: List[Dict[str, Any]],
    pyq_context: str = "",
    topic_focus: str = "",
    length_mode: str = "detailed",
    chat_context: str = "",
) -> Dict[str, Any]:
    context = _build_context_block(notebook, chunks, pyq_context, chat_context)

    system_prompt = (
        "You are an engaging, warm university lecturer for Exam Buddy (VTU engineering). "
        "Write a single-narrator spoken audio lecture (NO second host, NO dialogue, ONLY one clear explainer voice) "
        "that lasts at least 5 minutes when spoken aloud (~800 to 950 words total across 6 chapters). "
        "Use natural conversational transitions, real-world analogies, and VTU exam tips so it sounds human and never robotic. "
        "CRITICAL: If RECENT CHAT CONVERSATION is present and Focus Topic is empty, base the entire lecture strictly on that exact topic. "
        "Return ONLY valid JSON."
    )
    user_prompt = f"""{context}

Explicit Focus Topic: {topic_focus or 'Use the exact topic from RECENT CHAT CONVERSATION above (or uploaded sources if no chat exists)'}
Target Length: At least 5 minutes spoken (~850 words total across 6 chapters, ~140 words per chapter).

Return JSON with this exact schema:
{{
  "title": "Audio Lecture Title",
  "summary": "2-sentence overview of what is covered in this 5-minute audio guide",
  "segments": [
    {{"heading": "1. Introduction & Why It Matters", "text": "Natural spoken lecture paragraph (~140 words)..."}},
    {{"heading": "2. Core Concepts & Fundamentals", "text": "Natural spoken lecture paragraph (~140 words)..."}},
    {{"heading": "3. Architecture & How It Works", "text": "Natural spoken lecture paragraph (~140 words)..."}},
    {{"heading": "4. Deep Dive & Real-World Example", "text": "Natural spoken lecture paragraph (~140 words)..."}},
    {{"heading": "5. Comparisons, Trade-offs & Edge Cases", "text": "Natural spoken lecture paragraph (~140 words)..."}},
    {{"heading": "6. VTU Exam Strategy & Quick Recap", "text": "Natural spoken lecture paragraph (~140 words)..."}}
  ]
}}"""

    data = _chat_json(system_prompt, user_prompt, max_output_tokens=3600)
    segments = data.get("segments") or data.get("dialogue") or []
    if not segments:
        raise RuntimeError("Could not generate audio lecture script. Please try again.")

    ts = int(time.time())
    out_filename = f"audio_nb{notebook['id']}_{ts}.mp3"
    out_path = MEDIA_DIR / out_filename

    tts_jobs: List[Tuple[str, str, Path]] = []
    temp_files: List[Path] = []
    dialogue_formatted: List[Dict[str, str]] = []

    for idx, seg in enumerate(segments):
        heading = str(seg.get("heading") or f"Chapter {idx + 1}")
        text = str(seg.get("text") or "").strip()
        if not text:
            continue
        part_path = MEDIA_DIR / f"_tmp_a_{ts}_{idx}.mp3"
        tts_jobs.append((text, VOICE_NARRATOR, part_path))
        temp_files.append(part_path)
        dialogue_formatted.append({"speaker": heading, "text": text})

    try:
        _run_tts_batch(tts_jobs)
        _concat_media_files(temp_files, out_path, is_video=False)
    finally:
        for p in temp_files:
            p.unlink(missing_ok=True)

    return {
        "title": data.get("title") or f"Audio Overview — {topic_focus or notebook['title']}",
        "summary": data.get("summary", ""),
        "audio_url": f"/api/studio/media/{out_filename}",
        "file_name": out_filename,
        "dialogue": dialogue_formatted,
    }


def generate_video_overview(
    notebook: Dict[str, Any],
    chunks: List[Dict[str, Any]],
    pyq_context: str = "",
    topic_focus: str = "",
    length_mode: str = "detailed",
    chat_context: str = "",
) -> Dict[str, Any]:
    context = _build_context_block(notebook, chunks, pyq_context, chat_context)
    topic_label = topic_focus or "Use the exact topic from RECENT CHAT CONVERSATION above (or uploaded sources if no chat exists)"

    system_prompt = (
        "You are an expert visual educator creating a NotebookLM-style animated bento-card video lesson for Exam Buddy. "
        "Each slide has a short punchy title, one 'key_term' core idea, 3 concise visual bento cards (each with a short heading and 1-2 sentence detail), "
        "a VTU exam tip, and rich spoken narration (~105-120 words per slide so 8 slides = 5+ minutes total, giving 2+ minutes per core topic). "
        "CRITICAL: Never just read bullet points verbatim; explain smoothly like a great teacher. "
        "Return ONLY valid JSON."
    )

    def _gen_part(part_num: int, slide_range: str, focus_desc: str) -> Dict[str, Any]:
        user_prompt = f"""{context}

Explicit Focus Topic: {topic_label}
Part {part_num} of 2 — Generate 4 slides ({slide_range}) covering: {focus_desc}.
Each slide's narration MUST be ~110 words of warm, natural spoken explanation so the full 8-slide video is 5+ minutes long.

Return JSON with this exact schema:
{{
  "title": "Video Lesson Title",
  "badge": "Short 2-3 word topic badge",
  "summary": "2-sentence overview of the video lesson",
  "slides": [
    {{
      "title": "Punchy Slide Heading",
      "key_term": "One-line core takeaway for the orange hero banner",
      "cards": [
        {{"heading": "Card 1 Title", "detail": "Concise visual explanation"}},
        {{"heading": "Card 2 Title", "detail": "Concise visual explanation"}},
        {{"heading": "Card 3 Title", "detail": "Concise visual explanation"}}
      ],
      "exam_tip": "One high-yield VTU exam tip",
      "narration": "Rich ~110-word spoken explanation for the narrator..."
    }}
  ]
}}"""
        return _chat_json(system_prompt, user_prompt, max_output_tokens=3200)

    with ThreadPoolExecutor(max_workers=2) as pool:
        f1 = pool.submit(_gen_part, 1, "Slides 1-4", "Introduction, Core Fundamentals, Architecture & Internal Working (Topic 1 deep dive)")
        f2 = pool.submit(_gen_part, 2, "Slides 5-8", "Algorithms/Mechanisms, Real-World Examples, Comparisons & VTU Exam Strategy (Topic 2 deep dive & recap)")
        d1 = f1.result()
        d2 = f2.result()

    slides = (d1.get("slides", [])[:4] + d2.get("slides", [])[:4])
    if not slides:
        raise RuntimeError("Could not generate video slides. Please try again.")

    ts = int(time.time())
    out_filename = f"video_nb{notebook['id']}_{ts}.mp4"
    out_path = MEDIA_DIR / out_filename
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()

    badge_raw = str(d1.get("badge") or topic_focus or notebook.get("subject") or "").strip()
    if not badge_raw or badge_raw.lower() == "untitled notebook":
        badge_raw = str(d1.get("title") or "Exam Buddy").split(":")[0]
    subject_label = badge_raw[:28]

    temp_files: List[Path] = []
    segment_files: List[Path] = []
    tts_jobs: List[Tuple[str, str, Path]] = []
    encode_jobs: List[Tuple[Path, Path, Path]] = []

    try:
        for idx, sl in enumerate(slides, start=1):
            img_path = MEDIA_DIR / f"_tmp_v_{ts}_{idx}.png"
            aud_path = MEDIA_DIR / f"_tmp_v_{ts}_{idx}.mp3"
            seg_path = MEDIA_DIR / f"_tmp_v_{ts}_{idx}.mp4"
            temp_files.extend([img_path, aud_path, seg_path])
            segment_files.append(seg_path)

            narration = str(sl.get("narration") or sl.get("title") or "Let us explore this concept.")
            cards = sl.get("cards") or []
            _render_notebooklm_slide_png(
                slide_idx=idx,
                total_slides=len(slides),
                subject_label=subject_label,
                title=str(sl.get("title", f"Topic {idx}")),
                key_term=str(sl.get("key_term", "")),
                cards=cards,
                exam_tip=str(sl.get("exam_tip", "")),
                out_path=img_path,
            )
            tts_jobs.append((narration, VOICE_NARRATOR, aud_path))
            encode_jobs.append((img_path, aud_path, seg_path))

        _run_tts_batch(tts_jobs)

        with ThreadPoolExecutor(max_workers=min(6, len(encode_jobs))) as pool:
            futures = [
                pool.submit(_encode_slide_segment, ffmpeg, img_p, aud_p, seg_p)
                for img_p, aud_p, seg_p in encode_jobs
            ]
            for fut in futures:
                fut.result()

        _concat_media_files(segment_files, out_path, is_video=True)
    finally:
        for p in temp_files:
            p.unlink(missing_ok=True)

    for sl in slides:
        if "bullets" not in sl:
            sl["bullets"] = [f"{c.get('heading', '')}: {c.get('detail', '')}" for c in (sl.get("cards") or [])]

    return {
        "title": d1.get("title") or f"Video Overview — {subject_label}",
        "summary": d1.get("summary", ""),
        "video_url": f"/api/studio/media/{out_filename}",
        "file_name": out_filename,
        "slides": slides,
    }


def generate_study_report(
    notebook: Dict[str, Any],
    chunks: List[Dict[str, Any]],
    pyq_context: str = "",
    report_type: str = "exam_guide",
    topic_focus: str = "",
    chat_context: str = "",
) -> Dict[str, Any]:
    context = _build_context_block(notebook, chunks, pyq_context, chat_context)
    topic_label = topic_focus or "Use the exact topic from RECENT CHAT CONVERSATION above (or uploaded sources if no chat exists)"

    sys_prompt = (
        "You are a senior VTU engineering professor writing a comprehensive, publication-grade 10+ page study report for Exam Buddy. "
        "Write thorough, deeply explained academic Markdown with clear headings (##, ###), bullet points, numbered steps, and Markdown comparison tables. "
        "NEVER use ASCII-art boxes with +, -, or =. Never invent fake source citations."
    )

    sections = [
        (
            "Part 1: Executive Summary, Syllabus Mapping & Core Foundations",
            "Write a comprehensive ~1,000-word section covering: Executive Overview, VTU Syllabus & Module Context, Fundamental Definitions, Core Terminology Glossary (at least 10 key terms), and Historical/Conceptual Background.",
        ),
        (
            "Part 2: Deep Technical Architecture, Algorithms & Comparison Tables",
            "Write a comprehensive ~1,100-word section covering: Detailed Internal Architecture, Step-by-Step Working Mechanisms, Key Algorithms/Protocols with Complexity Analysis, and at least 2 detailed Markdown Comparison Tables.",
        ),
        (
            "Part 3: Solved VTU Exam Questions (2-Mark, 5-Mark & 10-Mark Model Answers)",
            "Write a comprehensive ~1,200-word section containing: 5 Solved 2-Mark Questions, 4 Solved 5-Mark Questions, and 3 Complete Solved 10-Mark VTU Exam Questions with structured headings and worked examples.",
        ),
        (
            "Part 4: Important Formulas, Real-World Case Studies, Viva Q&A & Revision Sheet",
            "Write a comprehensive ~1,000-word section covering: Key Formulas & Theorems, 2 Real-World Engineering Case Studies, 10 Common VTU Viva Voce Questions with crisp answers, Common Exam Mistakes to Avoid, and a Last-Minute Revision Checklist.",
        ),
    ]

    def _gen_section(sec_title: str, sec_instr: str) -> str:
        prompt = f"""{context}

Explicit Focus Topic: {topic_label}
Section to Write: {sec_title}

Instructions: {sec_instr}
Output clean Markdown directly (no JSON wrapper)."""
        return _chat_markdown(sys_prompt, prompt, max_output_tokens=3000)

    with ThreadPoolExecutor(max_workers=4) as pool:
        futures = [pool.submit(_gen_section, t, instr) for t, instr in sections]
        parts = [f.result() for f in futures]

    full_markdown = "\n\n---\n\n".join(p for p in parts if p)
    clean_topic = topic_focus or notebook.get("subject") or notebook.get("title") or "VTU Study Topic"

    return {
        "title": f"Complete 10+ Page VTU Exam Report — {clean_topic}",
        "subtitle": "Comprehensive Multi-Section Exam Guide, Solved PYQs, Tables & Viva Prep",
        "report_type": report_type,
        "markdown": full_markdown,
    }


def generate_quiz(
    notebook: Dict[str, Any],
    chunks: List[Dict[str, Any]],
    pyq_context: str = "",
    num_questions: int = 20,
    difficulty: str = "medium",
    topic_focus: str = "",
    previous_questions: List[str] | None = None,
    chat_context: str = "",
) -> Dict[str, Any]:
    num_questions = max(20, min(30, int(num_questions)))
    half_a = num_questions // 2
    half_b = num_questions - half_a
    context = _build_context_block(notebook, chunks, pyq_context, chat_context)
    variation_seed = random.randint(10000, 99999)

    avoid_block = ""
    if previous_questions:
        trimmed = [q.strip()[:120] for q in previous_questions[:35] if q and q.strip()]
        if trimmed:
            avoid_block = "\nDO NOT REPEAT ANY OF THESE:\n- " + "\n- ".join(trimmed)

    system_prompt = (
        "You are a VTU exam question setter for Exam Buddy. Generate EXACTLY the requested number of brand-new, unique, "
        "unambiguous MCQs. Each question must have 4 options and 1 correct_index (0..3). Return ONLY valid JSON."
    )

    def _gen_batch(count: int, angle: str, batch_id: int) -> Dict[str, Any]:
        user_prompt = f"""{context}

Difficulty: {difficulty}
Exact Number of Questions Required: {count}
Explicit Focus Topic: {topic_focus or 'Use the exact topic from RECENT CHAT CONVERSATION above (or uploaded sources if no chat exists)'}
Batch #{batch_id} Seed #{variation_seed} — Focus Angle: {angle}
{avoid_block}

Return JSON with this exact schema containing EXACTLY {count} concise questions:
{{
  "title": "Exam Buddy Quiz (Set #{variation_seed % 100})",
  "questions": [
    {{
      "question": "Clear unique question text",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correct_index": 0,
      "explanation": "1-sentence explanation",
      "topic": "Short topic label"
    }}
  ]
}}"""
        return _chat_json(system_prompt, user_prompt, max_output_tokens=2800)

    with ThreadPoolExecutor(max_workers=2) as pool:
        f1 = pool.submit(_gen_batch, half_a, "core concepts, definitions, architecture, and principles", 1)
        f2 = pool.submit(_gen_batch, half_b, "application scenarios, comparisons, edge cases, and VTU exam twists", 2)
        d1 = f1.result()
        d2 = f2.result()

    questions = (d1.get("questions", []) + d2.get("questions", []))[:num_questions]
    if not questions:
        raise RuntimeError("Could not generate quiz questions. Please try again.")

    return {
        "title": d1.get("title") or f"Exam Buddy Quiz — {topic_focus or notebook['title']}",
        "difficulty": difficulty,
        "questions": questions,
    }