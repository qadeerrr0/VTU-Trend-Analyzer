import hashlib
import json
import logging
import os
import re
import textwrap
import time
from pathlib import Path
from typing import Any, Dict, Generator, List, Tuple

import httpx
from dotenv import load_dotenv
from google import genai
from google.genai import types
from PIL import Image, ImageDraw, ImageFont

_ENV_PATH = Path(__file__).resolve().parent.parent / ".env"
load_dotenv(_ENV_PATH, override=True)

logger = logging.getLogger("vtu_exam_buddy_ai")

EMBED_MODEL = os.getenv("GEMINI_EMBED_MODEL", "local").strip()

# Local Ollama fallback (activates when USE_OLLAMA=true or no real Gemini key is set)
OLLAMA_URL = "http://localhost:11434/v1/chat/completions"
OLLAMA_MODEL = "qwen2.5:1.5b"

MEDIA_DIR = Path(__file__).resolve().parent.parent / "uploads" / "studio_media"
MEDIA_DIR.mkdir(parents=True, exist_ok=True)

_CACHED_CLIENT: genai.Client | None = None
_CACHED_API_KEY: str = ""
_RESPONSE_CACHE: Dict[str, tuple[float, str]] = {}
_CACHE_TTL_SECONDS = 3600
_ERROR_PREFIXES = (
    "### Gemini API Error",
    "### Gemini API Key Missing",
    "### Local AI Not Running",
)


def _load_fresh_env() -> None:
    load_dotenv(_ENV_PATH, override=True)


def _is_error_text(text: str) -> bool:
    return text.lstrip().startswith(_ERROR_PREFIXES)


def _cache_key(question: str, answer_mode: str, has_sources: bool) -> str:
    norm = re.sub(r"\s+", " ", question.strip().lower())
    raw = f"{answer_mode}|{int(has_sources)}|{norm}"
    return hashlib.md5(raw.encode("utf-8")).hexdigest()


def _get_cached_reply(key: str) -> str | None:
    item = _RESPONSE_CACHE.get(key)
    if not item:
        return None
    ts, text = item
    if time.time() - ts > _CACHE_TTL_SECONDS or _is_error_text(text):
        _RESPONSE_CACHE.pop(key, None)
        return None
    return text


def _set_cached_reply(key: str, text: str) -> None:
    if not text or _is_error_text(text):
        return
    if len(_RESPONSE_CACHE) > 250:
        _RESPONSE_CACHE.pop(next(iter(_RESPONSE_CACHE)), None)
    _RESPONSE_CACHE[key] = (time.time(), text)


def _resolve_api_key() -> str:
    _load_fresh_env()
    return (
        os.getenv("GEMINI_API_KEY", "").strip()
        or os.getenv("GOOGLE_API_KEY", "").strip()
    )


def _has_real_gemini_key(key: str) -> bool:
    return bool(key) and key.lower() not in ("key", "local", "your_api_key_here")


def _use_ollama_first() -> bool:
    _load_fresh_env()
    if os.getenv("USE_OLLAMA", "").strip().lower() in ("1", "true", "yes"):
        return True
    return not _has_real_gemini_key(_resolve_api_key())


def _gemini_models() -> List[str]:
    _load_fresh_env()
    custom = os.getenv("GEMINI_MODEL", "").strip()
    items = ([custom] if custom else []) + ["gemini-3.5-flash-lite", "gemini-3.8-flash"]
    return list(dict.fromkeys(items))


def _is_key_error(err: Exception) -> bool:
    msg = str(err).lower()
    return any(
        tok in msg
        for tok in (
            "api_key_invalid",
            "api key not valid",
            "invalid api key",
            "permission_denied",
            "unauthenticated",
            "401",
            "403",
        )
    )


def get_gemini_client() -> genai.Client:
    global _CACHED_CLIENT, _CACHED_API_KEY
    key = _resolve_api_key()
    if _CACHED_CLIENT is not None and _CACHED_API_KEY == key:
        return _CACHED_CLIENT
    _CACHED_CLIENT = genai.Client(
        api_key=key or "local",
        http_options=types.HttpOptions(
           timeout=180000,
            retry_options=types.HttpRetryOptions(
                initial_delay=1.0,
                attempts=3,
                http_status_codes=[408, 429, 500, 502, 503, 504],
            ),
        ),
    )
    _CACHED_API_KEY = key
    return _CACHED_CLIENT


def _max_tokens_for_mode(answer_mode: str) -> int:
    return {
        "2-mark": 200,
        "standard": 380,
        "step-by-step": 550,
        "5-mark": 700,
        "10-mark": 1300,
    }.get(answer_mode, 380)


class _SimpleResp:
    def __init__(self, text: str):
        self.text = text


def _ollama_generate(
    system_instruction: str,
    user_text: str,
    max_output_tokens: int = 1000,
    json_mode: bool = False,
) -> str:
    sys_msg = system_instruction
    if json_mode:
        sys_msg += "\nIMPORTANT: Return ONLY valid JSON. No markdown, no extra text."

    payload: Dict[str, Any] = {
        "model": OLLAMA_MODEL,
        "messages": [
            {"role": "system", "content": sys_msg},
            {"role": "user", "content": user_text},
        ],
        "temperature": 0.25,
        "max_tokens": max_output_tokens,
    }
    if json_mode:
        payload["response_format"] = {"type": "json_object"}

    with httpx.Client(timeout=240.0) as client:
        r = client.post(
            OLLAMA_URL,
            headers={"Authorization": "Bearer ollama", "Content-Type": "application/json"},
            json=payload,
        )
        r.raise_for_status()
        data = r.json()
        return data["choices"][0]["message"]["content"]


def _ollama_stream(
    messages: List[Dict[str, str]],
    max_output_tokens: int = 600,
) -> Generator[str, None, None]:
    payload = {
        "model": OLLAMA_MODEL,
        "messages": messages,
        "temperature": 0.25,
        "max_tokens": max_output_tokens,
        "stream": True,
    }
    with httpx.Client(timeout=240.0) as client:
        with client.stream(
            "POST",
            OLLAMA_URL,
            headers={"Authorization": "Bearer ollama", "Content-Type": "application/json"},
            json=payload,
        ) as r:
            r.raise_for_status()
            for line in r.iter_lines():
                if not line or not line.startswith("data: "):
                    continue
                data_str = line[6:].strip()
                if data_str == "[DONE]":
                    break
                try:
                    chunk = json.loads(data_str)
                    delta = chunk["choices"][0]["delta"].get("content")
                    if delta:
                        yield delta
                except Exception:
                    continue


def fast_generate_content(
    client: genai.Client,
    contents: Any,
    system_instruction: str,
    response_mime_type: str | None = None,
    max_output_tokens: int | None = None,
):
    """Used by Studio tools (Video, Audio, Report, Quiz) — Gemini direct when key is set."""
    if _use_ollama_first():
        try:
            user_text = "\n".join(str(c) for c in contents) if isinstance(contents, list) else str(contents)
            json_mode = response_mime_type == "application/json"
            text = _ollama_generate(
                system_instruction=system_instruction,
                user_text=user_text[:6000],
                max_output_tokens=max_output_tokens or 1200,
                json_mode=json_mode,
            )
            return _SimpleResp(text)
        except Exception as err:
            logger.warning("Local Ollama failed: %s", err)
            if not _has_real_gemini_key(_resolve_api_key()):
                raise RuntimeError(
                    "Local Ollama is not running and no valid GEMINI_API_KEY is set in backend/.env."
                ) from err

    key = _resolve_api_key()
    if not _has_real_gemini_key(key):
        raise RuntimeError(
            "GEMINI_API_KEY is missing or still set to a placeholder in backend/.env."
        )

    active_client = get_gemini_client()
    cfg_kwargs: Dict[str, Any] = {
        "system_instruction": system_instruction,
        "temperature": 0.25,
    }
    if response_mime_type:
        cfg_kwargs["response_mime_type"] = response_mime_type
    if max_output_tokens:
        cfg_kwargs["max_output_tokens"] = max(int(max_output_tokens), 4096)

    last_err: Exception | None = None
    for model_name in _gemini_models():
        try:
            return active_client.models.generate_content(
                model=model_name,
                contents=contents,
                config=types.GenerateContentConfig(**cfg_kwargs),
            )
        except Exception as err:
            last_err = err
            logger.warning("Gemini Studio call failed on %s: %s", model_name, err)
            if _is_key_error(err):
                break
    raise last_err if last_err else RuntimeError("Gemini generation failed.")


def create_embeddings(texts: List[str]) -> List[List[float]]:
    return [[] for _ in texts]



def _load_font(size: int, bold: bool = False):
    candidates = (
        [r"C:\Windows\Fonts\segoeuib.ttf", r"C:\Windows\Fonts\arialbd.ttf"]
        if bold
        else [r"C:\Windows\Fonts\segoeui.ttf", r"C:\Windows\Fonts\arial.ttf"]
    )
    for path in candidates:
        if os.path.exists(path):
            try:
                return ImageFont.truetype(path, size)
            except Exception:
                continue
    return ImageFont.load_default()


def _render_diagram_image(spec: Dict[str, Any]) -> str:
    title = str(spec.get("title") or "Concept Diagram").strip()[:70]
    root = str(spec.get("root") or title).strip()[:45]
    raw_nodes = spec.get("nodes") or spec.get("steps") or spec.get("branches") or []
    nodes = []
    for item in raw_nodes[:6]:
        if isinstance(item, dict):
            lbl = str(item.get("label") or item.get("title") or "").strip()[:32]
            sub = str(item.get("sub") or item.get("detail") or "").strip()[:56]
            if lbl:
                nodes.append((lbl, sub))
        elif isinstance(item, str) and item.strip():
            nodes.append((item.strip()[:32], ""))
    if not nodes:
        nodes = [
            ("Core Concept", "Key Principles"),
            ("Architecture", "Main Components"),
            ("Applications", "Real-World Use"),
        ]

    W, H = 1040, 540
    img = Image.new("RGB", (W, H), "#0f172a")
    draw = ImageDraw.Draw(img)
    draw.rounded_rectangle([16, 16, W - 16, H - 16], radius=22, fill="#111c30", outline="#273449", width=2)
    draw.rectangle([16, 16, W - 16, 23], fill="#3b82f6")
    f_title = _load_font(25, True)
    f_root = _load_font(21, True)
    f_node = _load_font(18, True)
    f_sub = _load_font(14, False)
    draw.text((44, 38), title, fill="#f8fafc", font=f_title)
    draw.line([(44, 80), (W - 44, 80)], fill="#243247", width=2)

    palette = ["#2563eb", "#0891b2", "#7c3aed", "#059669", "#d97706"]
    n = len(nodes)
    root_w, root_h = 380, 58
    rx1, ry1 = (W - root_w) // 2, 108
    draw.rounded_rectangle([rx1, ry1, rx1 + root_w, ry1 + root_h], radius=14, fill="#1d4ed8", outline="#60a5fa", width=2)
    bbox = draw.textbbox((0, 0), root, font=f_root)
    draw.text((rx1 + (root_w - (bbox[2] - bbox[0])) // 2, ry1 + 16), root, fill="#ffffff", font=f_root)
    mid_y = ry1 + root_h + 36
    draw.line([(W // 2, ry1 + root_h), (W // 2, mid_y)], fill="#60a5fa", width=3)
    cols, gap = n, 18
    box_w = min(210, int((W - 88 - (cols - 1) * gap) / max(cols, 1)))
    box_h = 195
    start_x = (W - (cols * box_w + (cols - 1) * gap)) // 2
    child_y = mid_y + 34
    if cols > 1:
        draw.line(
            [(start_x + box_w // 2, mid_y), (start_x + (cols - 1) * (box_w + gap) + box_w // 2, mid_y)],
            fill="#60a5fa",
            width=3,
        )
    for idx, (lbl, sub) in enumerate(nodes):
        x = start_x + idx * (box_w + gap)
        cx = x + box_w // 2
        accent = palette[idx % len(palette)]
        draw.line([(cx, mid_y), (cx, child_y)], fill="#60a5fa", width=3)
        draw.rounded_rectangle([x, child_y, x + box_w, child_y + box_h], radius=14, fill="#182640", outline=accent, width=2)
        ty = child_y + 26
        for line in textwrap.wrap(lbl, width=max(12, box_w // 11))[:3]:
            draw.text((x + 14, ty), line, fill="#f8fafc", font=f_node)
            ty += 24
        if sub:
            ty += 6
            for line in textwrap.wrap(sub, width=max(16, box_w // 9))[:4]:
                draw.text((x + 14, ty), line, fill="#cbd5e1", font=f_sub)
                ty += 19

    filename = f"diagram_{int(time.time() * 1000)}.png"
    img.save(MEDIA_DIR / filename, format="PNG")
    return f"/api/studio/media/{filename}"


def process_diagrams_and_clean_ascii(text: str) -> str:
    def _replace_diagram(match):
        try:
            spec = json.loads(match.group(1).strip())
            return f"\n![{spec.get('title', 'Diagram')}]({_render_diagram_image(spec)})\n"
        except Exception:
            return ""

    out = re.sub(r"\[DIAGRAM_JSON\]\s*(.*?)\s*\[/DIAGRAM_JSON\]", _replace_diagram, text, flags=re.S)
    return "\n".join(ln for ln in out.splitlines() if not ln.strip().startswith("+---")).strip()


def _build_chat_messages(
    notebook: Dict[str, Any],
    question: str,
    retrieved_chunks: List[Dict[str, Any]],
    history: List[Dict[str, str]],
    answer_mode: str = "standard",
    pyq_context: str = "",
) -> List[Dict[str, str]]:
    mode_instructions = {
        "standard": "Crisp VTU answer (100-140 words): 1-line definition, 4 bullets, 1 example.",
        "2-mark": "VTU 2-Mark answer (50-80 words): exact definition, 2-3 bullets, 1 short example.",
        "5-mark": "VTU 5-Mark answer (240-320 words): Definition, 5 key points/working, Example, Advantages.",
        "10-mark": "VTU 10-Mark answer (500-650 words): Introduction, Architecture/Types, Step-by-Step Working, Example or Markdown Table, Advantages/Disadvantages, Applications & Conclusion.",
        "step-by-step": "Clear numbered steps + 1 worked example.",
    }
    style_rule = mode_instructions.get(answer_mode, mode_instructions["standard"])

    sources_block = ""
    if retrieved_chunks:
        excerpts = [
            f"[Source {idx}: {ch['file_name']}, p.{ch['page_number']}] {ch['content'][:450]}"
            for idx, ch in enumerate(retrieved_chunks[:2], start=1)
        ]
        sources_block = "\nSOURCES:\n" + "\n".join(excerpts)

    pyq_block = f"\nPYQ:\n{pyq_context[:350]}" if pyq_context else ""

    system_prompt = (
        f"You are Exam Buddy, a VTU Engineering Exam Assistant (all branches, 1st-8th sem, 2021/2022 CBCS). "
        f"Use simple English, bold keywords, Markdown headings (###), bullets, and Markdown tables. No ASCII boxes. "
        f"Format: {style_rule}{pyq_block}{sources_block}"
    )

    msgs: List[Dict[str, str]] = [{"role": "system", "content": system_prompt}]
    for msg in history[-2:]:
        if msg["role"] in ("user", "assistant"):
            msgs.append({"role": msg["role"], "content": msg["content"][:350]})
    msgs.append({"role": "user", "content": question})
    return msgs


def build_citations(retrieved_chunks: List[Dict[str, Any]]) -> List[Dict[str, Any]]:
    return [
        {
            "index": idx,
            "source_id": ch["source_id"],
            "file_name": ch["file_name"],
            "page_number": ch["page_number"],
            "score": round(float(ch.get("score", 0.0)), 3),
            "snippet": ch["content"][:220],
        }
        for idx, ch in enumerate(retrieved_chunks, start=1)
    ]


def _split_messages(msgs: List[Dict[str, str]]) -> Tuple[str, str]:
    system_parts: List[str] = []
    convo_parts: List[str] = []
    non_system_count = sum(
        1 for m in msgs if m.get("role", "user").lower() != "system" and m.get("content")
    )
    for m in msgs:
        role = m.get("role", "user").lower()
        content = str(m.get("content", "")).strip()
        if not content:
            continue
        if role == "system":
            system_parts.append(content)
        elif non_system_count == 1 and role == "user":
            convo_parts.append(content)
        else:
            convo_parts.append(f"{role.upper()}: {content}")
    return "\n\n".join(system_parts), "\n\n".join(convo_parts)


def _vtu_get_gemini_client():
    key = _resolve_api_key()
    if not _has_real_gemini_key(key):
        return None, (
            "### Gemini API Key Missing\n\n"
            "`backend/.env` mein `GEMINI_API_KEY=key` ki jagah apni asli Gemini key daal kar Ctrl+S se Save karo."
        )
    return (get_gemini_client(), _gemini_models()), None


def _vtu_ai_stream(msgs: List[Dict[str, str]], max_output_tokens: int | None = None):
    data, err = _vtu_get_gemini_client()
    if err:
        yield err
        return
    client, models = data
    system_prompt, prompt = _split_messages(msgs)
    cfg_kwargs: Dict[str, Any] = {"temperature": 0.25}
    if system_prompt:
        cfg_kwargs["system_instruction"] = system_prompt

    last_err: Exception | None = None
    for m in models:
        emitted = False
        try:
            for ch in client.models.generate_content_stream(
                model=m,
                contents=prompt,
                config=types.GenerateContentConfig(**cfg_kwargs),
            ):
                txt = getattr(ch, "text", None)
                if txt:
                    emitted = True
                    yield txt
            return
        except Exception as e:
            last_err = e
            logger.warning("Gemini stream failed on %s: %s", m, e)
            if emitted or _is_key_error(e):
                break
    if last_err:
        yield f"### Gemini API Error\n\n{last_err}"


def _vtu_ai_generate_msgs(msgs: List[Dict[str, str]], max_output_tokens: int | None = None) -> str:
    data, err = _vtu_get_gemini_client()
    if err:
        return err
    client, models = data
    system_prompt, prompt = _split_messages(msgs)
    cfg_kwargs: Dict[str, Any] = {"temperature": 0.25}
    if system_prompt:
        cfg_kwargs["system_instruction"] = system_prompt

    last_err: Exception | None = None
    for m in models:
        try:
            resp = client.models.generate_content(
                model=m,
                contents=prompt,
                config=types.GenerateContentConfig(**cfg_kwargs),
            )
            return resp.text or ""
        except Exception as e:
            last_err = e
            logger.warning("Gemini generate failed on %s: %s", m, e)
            if _is_key_error(e):
                break
    return f"### Gemini API Error\n\n{last_err}"


def _vtu_ai_generate(system_prompt: str, question: str, max_output_tokens: int | None = None) -> str:
    return _vtu_ai_generate_msgs(
        [
            {"role": "system", "content": system_prompt},
            {"role": "user", "content": question},
        ],
        max_output_tokens=max_output_tokens,
    )


def stream_grounded_chat_reply(
    notebook: Dict[str, Any],
    question: str,
    retrieved_chunks: List[Dict[str, Any]],
    history: List[Dict[str, str]],
    answer_mode: str = "standard",
    pyq_context: str = "",
) -> Generator[str, None, None]:
    ckey = _cache_key(question, answer_mode, bool(retrieved_chunks))
    cached = _get_cached_reply(ckey)
    if cached:
        for idx in range(0, len(cached), 48):
            yield cached[idx : idx + 48]
        return

    msgs = _build_chat_messages(notebook, question, retrieved_chunks, history, answer_mode, pyq_context)
    max_tokens = _max_tokens_for_mode(answer_mode)
    collected: List[str] = []

    if _use_ollama_first():
        try:
            for piece in _ollama_stream(msgs, max_output_tokens=max_tokens):
                collected.append(piece)
                yield piece
            final_joined = "".join(collected).strip()
            _set_cached_reply(ckey, final_joined)
            return
        except Exception as err:
            logger.warning("Ollama stream error: %s", err)
            if collected:
                return
            if not _has_real_gemini_key(_resolve_api_key()):
                yield (
                    "### Local AI Not Running\n"
                    "Make sure Ollama is open in the taskbar (or run `ollama serve` in CMD), "
                    "or add a valid `GEMINI_API_KEY` in `backend/.env`, then click **Regenerate**."
                )
                return

    for piece in _vtu_ai_stream(msgs, max_output_tokens=max_tokens):
        collected.append(piece)
        yield piece
    final_joined = "".join(collected).strip()
    _set_cached_reply(ckey, final_joined)


def generate_grounded_chat_reply(
    notebook: Dict[str, Any],
    question: str,
    retrieved_chunks: List[Dict[str, Any]],
    history: List[Dict[str, str]],
    answer_mode: str = "standard",
    pyq_context: str = "",
) -> Dict[str, Any]:
    ckey = _cache_key(question, answer_mode, bool(retrieved_chunks))
    cached = _get_cached_reply(ckey)
    if cached:
        return {"content": cached, "citations": build_citations(retrieved_chunks)}

    msgs = _build_chat_messages(notebook, question, retrieved_chunks, history, answer_mode, pyq_context)
    max_tokens = _max_tokens_for_mode(answer_mode)
    text = ""

    if _use_ollama_first():
        try:
            text = _ollama_generate(msgs[0]["content"], question, max_output_tokens=max_tokens)
        except Exception as err:
            logger.warning("Ollama generate error: %s", err)
            if not _has_real_gemini_key(_resolve_api_key()):
                return {
                    "content": (
                        "### Local AI Not Running\n"
                        "Make sure Ollama is open in the taskbar (or run `ollama serve` in CMD), "
                        "or add a valid `GEMINI_API_KEY` in `backend/.env`, then click **Regenerate**."
                    ),
                    "citations": build_citations(retrieved_chunks),
                }

    if not text:
        text = _vtu_ai_generate_msgs(msgs, max_output_tokens=max_tokens)

    reply_text = process_diagrams_and_clean_ascii(text)
    _set_cached_reply(ckey, reply_text)
    return {"content": reply_text, "citations": build_citations(retrieved_chunks)}

