import asyncio
from concurrent.futures import ThreadPoolExecutor
import json
import logging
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

logger = logging.getLogger("vtu_exam_buddy_studio")

MEDIA_DIR = Path(__file__).resolve().parent.parent / "uploads" / "studio_media"
MEDIA_DIR.mkdir(parents=True, exist_ok=True)

# Natural Indian Neural voices (warmer & much less robotic than en-GB-SoniaNeural)
VOICE_PROFILES: Dict[str, Dict[str, Dict[str, Any]]] = {
    "en": {
        "female": {
            "voice": os.getenv("STUDIO_VOICE_EN_FEMALE", "en-IN-NeerjaExpressiveNeural"),
            "fallback": "en-IN-NeerjaNeural",
            "rate": os.getenv("STUDIO_VOICE_RATE", "-4%"),
            "pitch": "-1Hz",
            "label": "Neerja (Indian English, Warm Female)",
        },
        "male": {
            "voice": os.getenv("STUDIO_VOICE_EN_MALE", "en-IN-PrabhatNeural"),
            "fallback": "en-IN-NeerjaNeural",
            "rate": "-3%",
            "pitch": "-2Hz",
            "label": "Prabhat (Indian English, Calm Male)",
        },
    },
    "hi": {
        "female": {
            "voice": os.getenv("STUDIO_VOICE_HI_FEMALE", "hi-IN-SwaraNeural"),
            "fallback": "hi-IN-MadhurNeural",
            "rate": "-5%",
            "pitch": "-1Hz",
            "label": "Swara (Hindi, Warm Female)",
        },
        "male": {
            "voice": os.getenv("STUDIO_VOICE_HI_MALE", "hi-IN-MadhurNeural"),
            "fallback": "hi-IN-SwaraNeural",
            "rate": "-4%",
            "pitch": "-2Hz",
            "label": "Madhur (Hindi, Calm Male)",
        },
    },
    "kn": {
        "female": {
            "voice": os.getenv("STUDIO_VOICE_KN_FEMALE", "kn-IN-SapnaNeural"),
            "fallback": "kn-IN-GaganNeural",
            "rate": "-5%",
            "pitch": "-1Hz",
            "label": "Sapna (Kannada, Warm Female)",
        },
        "male": {
            "voice": os.getenv("STUDIO_VOICE_KN_MALE", "kn-IN-GaganNeural"),
            "fallback": "kn-IN-SapnaNeural",
            "rate": "-4%",
            "pitch": "-2Hz",
            "label": "Gagan (Kannada, Calm Male)",
        },
    },
}

VOICE_NARRATOR = VOICE_PROFILES["en"]["female"]["voice"]
VOICE_RATE = VOICE_PROFILES["en"]["female"]["rate"]

LANGUAGE_NAMES = {
    "en": "English",
    "hi": "Hindi",
    "kn": "Kannada",
}


def normalize_language(language: str | None) -> str:
    val = str(language or "en").strip().lower()
    if val in ("kn", "kan", "kannada", "ಕನ್ನಡ"):
        return "kn"
    if val in ("hi", "hin", "hindi", "हिन्दी", "हिंदी"):
        return "hi"
    return "en"


def normalize_voice_gender(voice_gender: str | None) -> str:
    val = str(voice_gender or "female").strip().lower()
    if val in ("male", "m", "prabhat", "madhur", "gagan"):
        return "male"
    return "female"


def _get_voice_profile(language: str = "en", voice_gender: str = "female") -> Dict[str, Any]:
    return VOICE_PROFILES[normalize_language(language)][normalize_voice_gender(voice_gender)]


def _language_script_rule(language: str) -> str:
    lang = normalize_language(language)
    if lang == "kn":
        return (
            "Write spoken narration/dialogue in pure, natural, everyday spoken Kannada (Kannada script, like a friendly college senior in Karnataka explaining calmly — NOT stiff newsreader or overly bookish Kannada). "
            "Use short, clear sentences with natural pauses. Write common technical abbreviations and English tech terms smoothly in Kannada script (for example, ಸಿಪಿಯು, ರ್ಯಾಮ್, ಎಸ್‌ಕ್ಯೂಎಲ್, ನೆಟ್‌ವರ್ಕ್, ಆಲ್ಗೊರಿದಮ್) so the Kannada voice pronounces every sentence cleanly without breaking accent."
        )
    if lang == "hi":
        return (
            "Write spoken narration/dialogue in natural, warm spoken Hindi (Devanagari script, friendly Hinglish-teacher vibe, not heavy bookish Hindi). "
            "Keep standard engineering terms like TCP/IP, OSI, HTTP, SQL, RAM, CPU, normalization, routing in plain English so pronunciation stays natural."
        )
    return (
        "Write spoken narration/dialogue in warm, natural Indian English — like a friendly senior engineering student or favorite college lecturer explaining calmly before a VTU exam. "
        "Use short sentences (10-18 words), everyday contractions (let's, it's, don't, you'll), gentle pauses with commas and periods, and real-life analogies. "
        "Never use dramatic AI cliches like 'Welcome to an extraordinary journey', 'In the ever-evolving landscape', 'delve into', or over-excited exclamation marks."
    )


def _humanize_spoken_text(text: str, language: str = "en") -> str:
    """Clean markdown, symbols, and awkward abbreviations so TTS sounds calm and human."""
    s = str(text or "")
    s = re.sub(r"```.*?```", " ", s, flags=re.S)
    s = re.sub(r"`([^`]+)`", r"\1", s)
    s = re.sub(r"\[([^\]]+)\]\([^\)]+\)", r"\1", s)
    s = re.sub(r"https?://\S+", "", s)
    s = re.sub(r"[*_#~>|]+", " ", s)
    s = s.replace("•", ". ").replace("→", ", which leads to " if language == "en" else ", ")
    s = s.replace("—", ", ").replace("–", ", ")

    if normalize_language(language) == "en":
        replacements = [
            (r"\be\.g\.\s*", "for example, "),
            (r"\bi\.e\.\s*", "that is, "),
            (r"\bvs\.?\s+", "versus "),
            (r"\bw\.r\.t\.?\s+", "with respect to "),
            (r"\betc\.", "and so on."),
            (r"\s*&\s*", " and "),
        ]
        for pat, rep in replacements:
            s = re.sub(pat, rep, s, flags=re.I)

    s = re.sub(r"!{1,}", ".", s)
    s = re.sub(r"\s*;\s*", ". ", s)
    s = re.sub(r"\.{2,}", ".", s)
    s = re.sub(r"\s+([,.?])", r"\1", s)
    s = re.sub(r"\s+", " ", s).strip()
    return s[:3000]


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


def _strip_json_fences(raw: str) -> str:
    cleaned = str(raw or "").strip()
    cleaned = re.sub(r"^```(?:json)?\s*", "", cleaned, flags=re.I)
    cleaned = re.sub(r"\s*```$", "", cleaned)
    return cleaned.strip()


def _try_parse_json(raw: str) -> Dict[str, Any] | None:
    text = _strip_json_fences(raw).lstrip("\ufeff").replace("\u00a0", " ")
    candidates = [text]
    match = re.search(r"\{.*\}", text, re.S)
    if match:
        candidates.append(match.group(0))

    expanded: List[str] = []
    for c in candidates:
        expanded.append(c)
        expanded.append(re.sub(r",(\s*[}\]])", r"\1", c))

    for cand in expanded:
        try:
            parsed = json.loads(cand, strict=False)
            if isinstance(parsed, dict):
                return parsed
        except json.JSONDecodeError:
            continue
    return None


def _chat_json(system_prompt: str, user_prompt: str, max_output_tokens: int = 3600) -> Dict[str, Any]:
    client = get_gemini_client()
    strict_sys = (
        system_prompt
        + "\nSTRICT JSON RULE: Return ONLY valid RFC 8259 JSON with double-quoted keys, "
        "no trailing commas, and properly escaped quotes inside strings."
    )

    for attempt in range(2):
        resp = fast_generate_content(
            client=client,
            contents=user_prompt,
            system_instruction=strict_sys,
            response_mime_type="application/json",
            max_output_tokens=max_output_tokens,
        )
        raw = (resp.text or "").strip()
        parsed = _try_parse_json(raw)
        if parsed is not None:
            return parsed

        logger.warning("Attempt %d returned invalid JSON (len=%d), trying repair.", attempt + 1, len(raw))
        if raw:
            repair_resp = fast_generate_content(
                client=client,
                contents=raw,
                system_instruction=(
                    "Fix the syntax errors in this JSON (trailing commas, unescaped quotes, "
                    "missing commas, or stray text) and return ONLY valid JSON preserving all content."
                ),
                response_mime_type="application/json",
                max_output_tokens=max(max_output_tokens, 8192),
            )
            repaired = _try_parse_json(repair_resp.text or "")
            if repaired is not None:
                return repaired

    raise RuntimeError("AI returned invalid JSON format. Please click Generate again.")


def _chat_markdown(system_prompt: str, user_prompt: str, max_output_tokens: int = 3200) -> str:
    client = get_gemini_client()
    resp = fast_generate_content(
        client=client,
        contents=user_prompt,
        system_instruction=system_prompt,
        max_output_tokens=max_output_tokens,
    )
    return (resp.text or "").strip()


def _read_env_key(var_name: str) -> str:
    try:
        from dotenv import load_dotenv
        load_dotenv(Path(__file__).resolve().parent.parent / ".env", override=False)
    except Exception:
        pass
    val = os.getenv(var_name, "").strip()
    if val.lower() in ("", "key", "local", "your_api_key_here"):
        return ""
    return val


def _audio_bytes_to_mp3(audio_bytes: bytes, out_path: Path, assume_pcm_if_raw: bool = False) -> None:
    import wave

    is_wav = audio_bytes[:4] == b"RIFF"
    is_mp3 = audio_bytes[:3] == b"ID3" or (
        len(audio_bytes) > 1 and audio_bytes[0] == 0xFF and (audio_bytes[1] & 0xE0) == 0xE0
    )

    if is_mp3:
        suffix = ".tmp.mp3"
    elif is_wav or assume_pcm_if_raw:
        suffix = ".tmp.wav"
    else:
        suffix = ".tmp.audio"

    tmp_in = out_path.with_suffix(suffix)
    try:
        if assume_pcm_if_raw and not is_wav and not is_mp3:
            with wave.open(str(tmp_in), "wb") as wf:
                wf.setnchannels(1)
                wf.setsampwidth(2)
                wf.setframerate(24000)
                wf.writeframes(audio_bytes)
        else:
            tmp_in.write_bytes(audio_bytes)

        ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
        cmd = [
            ffmpeg, "-y", "-i", str(tmp_in),
            "-c:a", "libmp3lame", "-q:a", "5", "-ar", "44100", "-ac", "1",
            str(out_path),
        ]
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=60)
        if proc.returncode != 0:
            raise RuntimeError(f"FFmpeg TTS conversion failed: {proc.stderr[-200:]}")
    finally:
        tmp_in.unlink(missing_ok=True)


async def _sarvam_tts_kn_to_mp3(text: str, gender: str, out_path: Path) -> bool:
    import base64
    import httpx

    api_key = _read_env_key("SARVAM_API_KEY")
    if not api_key:
        return False

    speaker = "shubh" if gender == "male" else "roopa"
    payload = {
        "text": text[:2400],
        "language_code": "kn-IN",
        "model": "bulbul:v3",
        "speaker": speaker,
        "output_audio_codec": "mp3",
    }
    try:
        async with httpx.AsyncClient(timeout=90.0) as client:
            resp = await client.post(
                "https://api.sarvam.ai/text-to-speech",
                headers={"api-subscription-key": api_key, "Content-Type": "application/json"},
                json=payload,
            )
            if resp.status_code != 200:
                logger.warning("Sarvam Kannada TTS failed (%s): %s", resp.status_code, resp.text[:250])
                return False
            data = resp.json()
            audios = data.get("audios") or []
            if not audios:
                return False
            raw = base64.b64decode(audios[0])
            _audio_bytes_to_mp3(raw, out_path, assume_pcm_if_raw=False)
            return out_path.exists() and out_path.stat().st_size > 200
    except Exception as err:
        logger.warning("Sarvam Kannada TTS error: %s", err)
        return False


async def _gemini_tts_kn_to_mp3(text: str, gender: str, out_path: Path) -> bool:
    import base64
    import httpx

    api_key = _read_env_key("GEMINI_API_KEY") or _read_env_key("GOOGLE_API_KEY")
    if not api_key:
        return False

    voice_name = "Achird" if gender == "male" else "Kore"
    models = ["gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts"]

    payload_with_style = {
        "contents": [
            {
                "role": "user",
                "parts": [
                    {
                        "text": text[:2800],
                        "speechMetadata": {
                            "style": "warm, calm, clear, natural conversational college tutor"
                        },
                    }
                ],
            }
        ],
        "generationConfig": {
            "responseModalities": ["AUDIO"],
            "speechConfig": {
                "voiceConfig": {
                    "prebuiltVoiceConfig": {"voiceName": voice_name}
                }
            },
        },
    }
    payload_plain = {
        "contents": [{"role": "user", "parts": [{"text": text[:2800]}]}],
        "generationConfig": payload_with_style["generationConfig"],
    }

    async with httpx.AsyncClient(timeout=120.0) as client:
        for model_name in models:
            url = f"https://generativelanguage.googleapis.com/v1beta/models/{model_name}:generateContent"
            for payload in (payload_with_style, payload_plain):
                try:
                    resp = await client.post(
                        url,
                        headers={"x-goog-api-key": api_key, "Content-Type": "application/json"},
                        json=payload,
                    )
                    if resp.status_code in (429, 503):
                        logger.warning("Gemini TTS %s returned %s, retrying briefly...", model_name, resp.status_code)
                        await asyncio.sleep(2.0)
                        resp = await client.post(
                            url,
                            headers={"x-goog-api-key": api_key, "Content-Type": "application/json"},
                            json=payload,
                        )
                    if resp.status_code != 200:
                        logger.warning("Gemini TTS %s failed (%s): %s", model_name, resp.status_code, resp.text[:250])
                        continue

                    data = resp.json()
                    parts = ((data.get("candidates") or [{}])[0].get("content") or {}).get("parts") or []
                    b64_audio = ""
                    for p in parts:
                        inline = p.get("inlineData") or p.get("inline_data") or {}
                        if inline.get("data"):
                            b64_audio = inline["data"]
                            break
                    if not b64_audio:
                        continue

                    raw_bytes = base64.b64decode(b64_audio)
                    _audio_bytes_to_mp3(raw_bytes, out_path, assume_pcm_if_raw=True)
                    if out_path.exists() and out_path.stat().st_size > 200:
                        return True
                except Exception as err:
                    logger.warning("Gemini TTS %s error: %s", model_name, err)
    return False


async def _edge_tts_one(
    sem: asyncio.Semaphore,
    text: str,
    profile: Dict[str, Any],
    language: str,
    out_path: Path,
) -> None:
    lang = normalize_language(language)
    clean_text = _humanize_spoken_text(text, lang) or "Let's quickly go through this topic."

    async with sem:
        if lang == "kn":
            gender = "male" if "Gagan" in str(profile.get("voice", "")) else "female"
            if await _sarvam_tts_kn_to_mp3(clean_text, gender, out_path):
                return
            if await _gemini_tts_kn_to_mp3(clean_text, gender, out_path):
                return
            logger.warning("Falling back to edge-tts for Kannada.")
            await asyncio.sleep(0.2)
            attempts = [
                (profile["voice"], "+0%", "+0Hz"),
                (profile["fallback"], "+0%", "+0Hz"),
            ]
        else:
            attempts = [
                (profile["voice"], profile["rate"], profile["pitch"]),
                (profile["voice"], "+0%", "+0Hz"),
                (profile["fallback"], "+0%", "+0Hz"),
            ]

        last_err: Exception | None = None
        for voice, rate, pitch in attempts:
            try:
                communicate = edge_tts.Communicate(
                    text=clean_text,
                    voice=voice,
                    rate=rate,
                    pitch=pitch,
                )
                await communicate.save(str(out_path))
                if out_path.exists() and out_path.stat().st_size > 200:
                    return
            except Exception as err:
                last_err = err
                logger.warning("edge-tts attempt failed (%s, %s, %s): %s", voice, rate, pitch, err)
                await asyncio.sleep(0.5)
    raise RuntimeError(
        f"Voice synthesis failed (check internet connection). Details: {last_err}"
    )


async def _edge_tts_batch(items: List[Tuple[str, Dict[str, Any], str, Path]]) -> None:
    has_kannada = any(normalize_language(lang) == "kn" for _, _, lang, _ in items)
    if has_kannada:
        sem = asyncio.Semaphore(1)
        for t, prof, lang, p in items:
            await _edge_tts_one(sem, t, prof, lang, p)
            await asyncio.sleep(0.4)
        return
    sem = asyncio.Semaphore(3)
    await asyncio.gather(*(_edge_tts_one(sem, t, prof, lang, p) for t, prof, lang, p in items))


def _run_tts_batch(items: List[Tuple[str, Dict[str, Any], str, Path]]) -> None:
    if not items:
        return
    try:
        asyncio.get_running_loop()
    except RuntimeError:
        asyncio.run(_edge_tts_batch(items))
    else:
        with ThreadPoolExecutor(max_workers=1) as pool:
            pool.submit(asyncio.run, _edge_tts_batch(items)).result()


def _get_media_duration(ffmpeg: str, media_path: Path) -> float:
    proc = subprocess.run(
        [ffmpeg, "-i", str(media_path)],
        capture_output=True,
        text=True,
        timeout=30,
    )
    match = re.search(r"Duration:\s*(\d+):(\d+):(\d+(?:\.\d+)?)", proc.stderr or "")
    if not match:
        return 10.0
    hours, mins, secs = int(match.group(1)), int(match.group(2)), float(match.group(3))
    return max(0.8, hours * 3600 + mins * 60 + secs)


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
                "-c:a", "libmp3lame", "-q:a", "5", "-ar", "44100", "-ac", "1", str(output_path),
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


def _safe_canvas_ascii(text: str, fallback: str = "") -> str:
    """Keep Pillow slide cards crisp English so Windows Pillow never shows missing Indic glyphs."""
    s = str(text or "").strip()
    ascii_only = re.sub(r"[^\x20-\x7E]", "", s).strip()
    return ascii_only if ascii_only else fallback


def _draw_sparkle(draw: ImageDraw.ImageDraw, cx: int, cy: int, r: int, color: str) -> None:
    draw.polygon(
        [
            (cx, cy - r), (cx + max(2, r // 3), cy - max(2, r // 3)),
            (cx + r, cy), (cx + max(2, r // 3), cy + max(2, r // 3)),
            (cx, cy + r), (cx - max(2, r // 3), cy + max(2, r // 3)),
            (cx - r, cy), (cx - max(2, r // 3), cy - max(2, r // 3)),
        ],
        fill=color,
    )


def _draw_cartoon_teacher(draw: ImageDraw.ImageDraw, pose: str = "rest", accent: str = "#f97316") -> None:
    """Friendly 2D cartoon tutor mascot on the right stage (x=960..1240, y=160..594)."""
    cx, cy_head = 1104, 286
    ink = "#1e293b"
    skin = "#f8cfa8"
    skin_shade = "#eab486"
    hair = "#1f2937"
    shirt = "#3b82f6"
    shirt_dark = "#2563eb"
    is_talk = pose == "talk"
    is_blink = pose == "blink"

    draw.ellipse([972, 198, 1236, 462], fill="#dbeafe", outline="#93c5fd", width=3)
    draw.rounded_rectangle([976, 456, 1232, 594], radius=24, fill="#fff7ed", outline=ink, width=3)

    if is_talk:
        _draw_sparkle(draw, 996, 224, 13, "#f59e0b")
        _draw_sparkle(draw, 1212, 232, 9, "#3b82f6")
    else:
        _draw_sparkle(draw, 1004, 240, 9, "#f59e0b")
        _draw_sparkle(draw, 1208, 214, 12, "#3b82f6")

    # Jacket body + collar + tie
    draw.rounded_rectangle([1014, 392, 1194, 594], radius=48, fill=shirt, outline=ink, width=4)
    draw.polygon([(1076, 392), (1132, 392), (1104, 452)], fill="#ffffff", outline=ink)
    draw.line([(1076, 392), (1104, 452), (1132, 392)], fill=ink, width=3)
    draw.polygon([(1097, 430), (1111, 430), (1116, 492), (1104, 508), (1092, 492)], fill=accent, outline=ink)
    draw.rounded_rectangle([1136, 474, 1172, 504], radius=6, fill=shirt_dark, outline=ink, width=2)
    draw.line([(1142, 462), (1146, 476)], fill="#fef08a", width=4)

    # Pointing arm (thick ink behind shirt fill for clean cartoon outline) + pointer stick
    hand_x = 994 if is_talk else 1008
    hand_y = 408 if is_talk else 434
    tip_x = 944 if is_talk else 956
    tip_y = 330 if is_talk else 366
    draw.line([(1028, 434), (hand_x, hand_y)], fill=ink, width=38)
    draw.line([(1028, 434), (hand_x, hand_y)], fill=shirt, width=30)
    draw.line([(hand_x, hand_y), (tip_x, tip_y)], fill=ink, width=12)
    draw.line([(hand_x, hand_y), (tip_x, tip_y)], fill="#92400e", width=7)
    draw.ellipse([tip_x - 7, tip_y - 7, tip_x + 7, tip_y + 7], fill=accent, outline=ink, width=2)
    draw.ellipse([hand_x - 16, hand_y - 16, hand_x + 16, hand_y + 16], fill=skin, outline=ink, width=3)

    # Neck, ears, hair, head
    draw.rounded_rectangle([1084, 344, 1124, 404], radius=14, fill=skin_shade, outline=ink, width=3)
    draw.ellipse([cx - 78, cy_head - 12, cx - 52, cy_head + 22], fill=skin, outline=ink, width=3)
    draw.ellipse([cx + 52, cy_head - 12, cx + 78, cy_head + 22], fill=skin, outline=ink, width=3)
    draw.ellipse([cx - 72, cy_head - 86, cx + 72, cy_head + 18], fill=hair, outline=ink, width=3)
    draw.ellipse([cx - 64, cy_head - 66, cx + 64, cy_head + 68], fill=skin, outline=ink, width=4)
    draw.pieslice([cx - 68, cy_head - 82, cx + 68, cy_head + 22], start=188, end=354, fill=hair, outline=ink, width=3)
    draw.polygon(
        [
            (cx - 58, cy_head - 28), (cx - 18, cy_head - 52), (cx + 12, cy_head - 32),
            (cx + 46, cy_head - 50), (cx + 62, cy_head - 22), (cx + 52, cy_head - 62),
            (cx - 48, cy_head - 62),
        ],
        fill=hair,
    )

    # Cheeks, eyebrows, glasses
    draw.ellipse([cx - 49, cy_head + 10, cx - 28, cy_head + 24], fill="#fda4af")
    draw.ellipse([cx + 28, cy_head + 10, cx + 49, cy_head + 24], fill="#fda4af")
    brow_shift = -4 if is_talk else 0
    draw.arc([cx - 40, cy_head - 28 + brow_shift, cx - 10, cy_head - 10 + brow_shift], start=195, end=345, fill=hair, width=4)
    draw.arc([cx + 10, cy_head - 28 + brow_shift, cx + 40, cy_head - 10 + brow_shift], start=195, end=345, fill=hair, width=4)
    draw.ellipse([cx - 46, cy_head - 14, cx - 6, cy_head + 20], fill="#f0f9ff", outline=ink, width=3)
    draw.ellipse([cx + 6, cy_head - 14, cx + 46, cy_head + 20], fill="#f0f9ff", outline=ink, width=3)
    draw.line([(cx - 6, cy_head + 2), (cx + 6, cy_head + 2)], fill=ink, width=3)

    if is_blink:
        draw.arc([cx - 35, cy_head + 1, cx - 17, cy_head + 12], start=190, end=350, fill=ink, width=3)
        draw.arc([cx + 17, cy_head + 1, cx + 35, cy_head + 12], start=190, end=350, fill=ink, width=3)
    else:
        draw.ellipse([cx - 32, cy_head - 4, cx - 18, cy_head + 12], fill=ink)
        draw.ellipse([cx + 18, cy_head - 4, cx + 32, cy_head + 12], fill=ink)
        draw.ellipse([cx - 28, cy_head - 2, cx - 23, cy_head + 3], fill="#ffffff")
        draw.ellipse([cx + 22, cy_head - 2, cx + 27, cy_head + 3], fill="#ffffff")

    draw.arc([cx - 7, cy_head + 12, cx + 7, cy_head + 26], start=10, end=170, fill=ink, width=3)

    if is_talk:
        draw.ellipse([cx - 16, cy_head + 28, cx + 16, cy_head + 51], fill="#7f1d1d", outline=ink, width=3)
        draw.pieslice([cx - 11, cy_head + 36, cx + 11, cy_head + 54], start=180, end=360, fill="#fb7185")
        draw.rectangle([cx - 10, cy_head + 30, cx + 10, cy_head + 34], fill="#ffffff")
    else:
        draw.arc([cx - 18, cy_head + 24, cx + 18, cy_head + 46], start=15, end=165, fill=ink, width=4)

    draw.rounded_rectangle([1012, 534, 1196, 574], radius=18, fill="#18181b")
    f_tag = _load_font(16, bold=True)
    draw.text((1036, 544), "EXAM BUDDY TUTOR", fill="#fef08a", font=f_tag)


def _render_cartoon_slide_png(
    slide_idx: int,
    total_slides: int,
    subject_label: str,
    title: str,
    key_term: str,
    cards: List[Dict[str, str]],
    exam_tip: str,
    language_code: str,
    pose: str,
    out_path: Path,
) -> None:
    W, H = 1280, 720
    img = Image.new("RGB", (W, H), "#fffdf7")
    draw = ImageDraw.Draw(img)

    for x in range(0, W, 32):
        draw.line([(x, 0), (x, H)], fill="#f1ece1", width=1)
    for y in range(0, H, 32):
        draw.line([(0, y), (W, y)], fill="#f1ece1", width=1)

    f_badge = _load_font(17, bold=True)
    f_title = _load_font(33, bold=True)
    f_card_h = _load_font(20, bold=True)
    f_card_b = _load_font(17, bold=False)
    f_tip = _load_font(19, bold=True)

    def cartoon_box(x1, y1, x2, y2, fill="#ffffff", outline="#18181b", radius=16, shadow=5):
        draw.rounded_rectangle([x1 + shadow, y1 + shadow, x2 + shadow, y2 + shadow], radius=radius, fill="#18181b")
        draw.rounded_rectangle([x1, y1, x2, y2], radius=radius, fill=fill, outline=outline, width=3)

    safe_subject = _safe_canvas_ascii(subject_label, "EXAM BUDDY").upper()[:22]
    safe_title = _safe_canvas_ascii(title, f"Concept {slide_idx}")
    safe_key = _safe_canvas_ascii(key_term, "Understand the core concept with a real-life example.")
    safe_tip = _safe_canvas_ascii(exam_tip, "Draw a neat labeled diagram and write key points clearly.")

    cartoon_box(40, 24, 468, 66, fill="#f97316", shadow=4)
    draw.text((58, 34), f"EXAM BUDDY  |  {safe_subject}", fill="#ffffff", font=f_badge)

    lang_tag = {"en": "ENGLISH", "hi": "HINDI VOICE", "kn": "KANNADA VOICE"}.get(language_code, "ENGLISH")
    cartoon_box(W - 310, 24, W - 40, 66, fill="#ffffff", shadow=4)
    draw.text((W - 290, 34), f"SLIDE {slide_idx}/{total_slides}  |  {lang_tag}", fill="#18181b", font=f_badge)

    title_lines = textwrap.wrap(safe_title, width=42)[:2]
    for li, tline in enumerate(title_lines):
        ty = 84 + li * 40
        if li == 0:
            tb = draw.textbbox((44, ty), tline, font=f_title)
            draw.rectangle([tb[0] - 4, tb[1] + 20, min(tb[2] + 8, 945), tb[3] + 4], fill="#fef08a")
        draw.text((44, ty), tline, fill="#18181b", font=f_title)

    hero_y = 176
    cartoon_box(40, hero_y, 934, hero_y + 66, fill="#fff7ed", shadow=4)
    draw.polygon([(932, hero_y + 24), (966, hero_y + 42), (932, hero_y + 48)], fill="#fff7ed", outline="#18181b")
    draw.line([(934, hero_y + 25), (966, hero_y + 42), (934, hero_y + 48)], fill="#18181b", width=3)
    draw.rounded_rectangle([54, hero_y + 14, 186, hero_y + 52], radius=10, fill="#3b82f6")
    draw.text((68, hero_y + 23), "CORE IDEA", fill="#ffffff", font=f_badge)
    kt_text = (textwrap.wrap(safe_key, width=60) or ["Core idea"])[0]
    draw.text((202, hero_y + 21), kt_text, fill="#18181b", font=f_card_h)

    display_cards = (cards or [])[:3]
    if not display_cards:
        display_cards = [
            {"heading": "Concept", "detail": "Core idea explained simply."},
            {"heading": "How It Works", "detail": "Step-by-step working mechanism."},
            {"heading": "Exam Focus", "detail": "High-yield points for VTU marks."},
        ]

    n_cards = len(display_cards)
    gap = 22
    total_w = 894
    card_w = int((total_w - (n_cards - 1) * gap) / n_cards)
    cards_top = 266
    card_h = 328
    accents = ["#fef08a", "#fed7aa", "#bbf7d0"]

    for idx, card in enumerate(display_cards):
        cx1 = 40 + idx * (card_w + gap)
        cx2 = cx1 + card_w
        cy1 = cards_top
        cy2 = cards_top + card_h

        cartoon_box(cx1, cy1, cx2, cy2, fill="#ffffff", shadow=5)
        draw.rounded_rectangle(
            [cx1 + 12, cy1 + 12, cx2 - 12, cy1 + 58],
            radius=10,
            fill=accents[idx % len(accents)],
            outline="#18181b",
            width=2,
        )
        h_text = _safe_canvas_ascii(card.get("heading"), f"Point {idx + 1}")[:21]
        draw.text((cx1 + 22, cy1 + 24), f"{idx + 1}. {h_text}", fill="#18181b", font=f_card_h)

        body_y = cy1 + 78
        detail = _safe_canvas_ascii(card.get("detail"), "Key exam concept.")
        for wline in textwrap.wrap(detail, width=max(18, card_w // 10))[:8]:
            draw.text((cx1 + 18, body_y), wline, fill="#27272a", font=f_card_b)
            body_y += 26

        if idx < n_cards - 1:
            ax1 = cx2 + 4
            ax2 = cx2 + gap - 4
            ay = cy1 + card_h // 2
            draw.line([(ax1, ay), (ax2, ay)], fill="#18181b", width=3)
            draw.polygon([(ax2, ay), (ax2 - 8, ay - 6), (ax2 - 8, ay + 6)], fill="#f97316")

    _draw_cartoon_teacher(draw, pose=pose, accent="#f97316")

    cartoon_box(40, 618, W - 40, 682, fill="#fef08a", shadow=4)
    tip_txt = (textwrap.wrap(f"VTU EXAM TIP: {safe_tip}", width=96) or ["VTU EXAM TIP: Focus on key points and diagrams."])[0]
    draw.text((62, 639), tip_txt, fill="#18181b", font=f_tip)

    img.save(out_path, format="PNG")


def _encode_cartoon_segment(
    ffmpeg: str,
    pose_paths: Dict[str, Path],
    aud_path: Path,
    seg_path: Path,
    duration_sec: float,
) -> None:
    """Encode lip-sync/blink/gesture animated cartoon MP4 segment, with static fallback."""
    step = 0.34
    steps = max(4, int((duration_sec + 1.2) / step))
    sequence = ["talk", "rest", "talk", "talk", "rest", "talk", "rest", "blink", "talk", "rest"]

    with tempfile.NamedTemporaryFile("w", suffix=".txt", delete=False, encoding="utf-8") as tf:
        list_path = Path(tf.name)
        last_img = pose_paths["rest"]
        for i in range(steps):
            img_p = pose_paths[sequence[i % len(sequence)]]
            safe_p = str(img_p.resolve()).replace("\\", "/").replace("'", "'\\''")
            tf.write(f"file '{safe_p}'\n")
            tf.write(f"duration {step:.2f}\n")
            last_img = img_p
        safe_last = str(last_img.resolve()).replace("\\", "/").replace("'", "'\\''")
        tf.write(f"file '{safe_last}'\n")

    try:
        cmd = [
            ffmpeg, "-y",
            "-f", "concat", "-safe", "0", "-i", str(list_path),
            "-i", str(aud_path),
            "-c:v", "libx264", "-preset", "ultrafast", "-tune", "animation", "-crf", "28",
            "-vf", "fps=6,format=yuv420p",
            "-c:a", "aac", "-b:a", "96k", "-ar", "44100", "-ac", "2",
            "-shortest", "-movflags", "+faststart",
            str(seg_path),
        ]
        proc = subprocess.run(cmd, capture_output=True, text=True, timeout=150)
        if proc.returncode == 0:
            return
        logger.warning("Animated cartoon segment failed, using static fallback: %s", proc.stderr[-250:])
    finally:
        list_path.unlink(missing_ok=True)

    fallback_cmd = [
        ffmpeg, "-y",
        "-loop", "1", "-framerate", "1", "-i", str(pose_paths["talk"]),
        "-i", str(aud_path),
        "-c:v", "libx264", "-preset", "ultrafast", "-tune", "stillimage", "-crf", "28",
        "-r", "6", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "96k", "-ar", "44100", "-ac", "2",
        "-shortest", "-movflags", "+faststart",
        str(seg_path),
    ]
    proc2 = subprocess.run(fallback_cmd, capture_output=True, text=True, timeout=120)
    if proc2.returncode != 0:
        raise RuntimeError(f"Video slide rendering failed: {proc2.stderr[-300:]}")

def generate_audio_overview(
    notebook: Dict[str, Any],
    chunks: List[Dict[str, Any]],
    pyq_context: str = "",
    topic_focus: str = "",
    length_mode: str = "detailed",
    chat_context: str = "",
    language: str = "en",
    voice_gender: str = "female",
) -> Dict[str, Any]:
    lang = normalize_language(language)
    gender = normalize_voice_gender(voice_gender)
    profile = _get_voice_profile(lang, gender)
    context = _build_context_block(notebook, chunks, pyq_context, chat_context)

    system_prompt = (
        "You are a warm, relatable Indian engineering tutor for Exam Buddy (VTU). "
        "Write a single-narrator spoken audio lesson (NO second host, NO stage directions, NO markdown symbols) "
        "lasting ~4 to 5 minutes aloud (~680 to 840 words total across 6 chapters). "
        f"{_language_script_rule(lang)} "
        "CRITICAL: If RECENT CHAT CONVERSATION is present and Focus Topic is empty, base the entire lesson strictly on that topic. "
        "Return ONLY valid JSON."
    )
    user_prompt = f"""{context}

Explicit Focus Topic: {topic_focus or 'Use the exact topic from RECENT CHAT CONVERSATION above (or uploaded sources if no chat exists)'}
Language: {LANGUAGE_NAMES[lang]}
Target Length: ~750 words total across 6 chapters (~125 words per chapter), natural relaxed teaching pace.

Return JSON with this exact schema:
{{
  "title": "Audio Lecture Title",
  "summary": "2-sentence friendly overview in {LANGUAGE_NAMES[lang]}",
  "segments": [
    {{"heading": "1. Introduction & Why It Matters", "text": "Warm natural spoken paragraph..."}},
    {{"heading": "2. Core Concepts Made Simple", "text": "Warm natural spoken paragraph..."}},
    {{"heading": "3. How It Actually Works", "text": "Warm natural spoken paragraph..."}},
    {{"heading": "4. Real-Life Analogy & Example", "text": "Warm natural spoken paragraph..."}},
    {{"heading": "5. Comparisons & Common Doubts", "text": "Warm natural spoken paragraph..."}},
    {{"heading": "6. VTU Exam Tips & Quick Recap", "text": "Warm natural spoken paragraph..."}}
  ]
}}"""

    data = _chat_json(system_prompt, user_prompt, max_output_tokens=3600)
    segments = data.get("segments") or data.get("dialogue") or []
    if not segments:
        raise RuntimeError("Could not generate audio lecture script. Please try again.")

    ts = int(time.time())
    out_filename = f"audio_nb{notebook['id']}_{lang}_{ts}.mp3"
    out_path = MEDIA_DIR / out_filename

    tts_jobs: List[Tuple[str, Dict[str, Any], str, Path]] = []
    temp_files: List[Path] = []
    dialogue_formatted: List[Dict[str, str]] = []

    for idx, seg in enumerate(segments):
        heading = str(seg.get("heading") or f"Chapter {idx + 1}")
        text = str(seg.get("text") or "").strip()
        if not text:
            continue
        part_path = MEDIA_DIR / f"_tmp_a_{ts}_{idx}.mp3"
        tts_jobs.append((text, profile, lang, part_path))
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
        "language": lang,
        "language_name": LANGUAGE_NAMES[lang],
        "voice_gender": gender,
        "voice_name": profile["label"],
        "dialogue": dialogue_formatted,
    }


def _render_and_pack_video_slides(
    notebook_id: int,
    slides: List[Dict[str, Any]],
    subject_label: str,
    lang: str,
    gender: str,
    profile: Dict[str, Any],
) -> Tuple[str, List[Dict[str, Any]]]:
    ts = int(time.time())
    out_filename = f"video_nb{notebook_id}_{lang}_{ts}.mp4"
    out_path = MEDIA_DIR / out_filename
    ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()

    temp_files: List[Path] = []
    segment_files: List[Path] = []
    tts_jobs: List[Tuple[str, Dict[str, Any], str, Path]] = []
    slide_artifacts: List[Tuple[Path, Path, Path]] = []

    try:
        for idx, sl in enumerate(slides, start=1):
            aud_path = MEDIA_DIR / f"_tmp_v_{ts}_{idx}.mp3"
            seg_path = MEDIA_DIR / f"_tmp_v_{ts}_{idx}.mp4"
            img_path = MEDIA_DIR / f"_tmp_v_{ts}_{idx}_slide.png"
            temp_files.extend([aud_path, seg_path, img_path])
            segment_files.append(seg_path)

            narration = str(sl.get("narration") or sl.get("title") or "Let's learn this concept.")
            _render_cartoon_slide_png(
                slide_idx=idx,
                total_slides=len(slides),
                subject_label=subject_label,
                title=str(sl.get("title", f"Topic {idx}")),
                key_term=str(sl.get("key_term", "")),
                cards=sl.get("cards") or [],
                exam_tip=str(sl.get("exam_tip", "")),
                language_code=lang,
                pose="talk",
                out_path=img_path,
            )
            tts_jobs.append((narration, profile, lang, aud_path))
            slide_artifacts.append((img_path, aud_path, seg_path))

        _run_tts_batch(tts_jobs)
        durations: List[float] = [_get_media_duration(ffmpeg, aud_p) for _, aud_p, _ in slide_artifacts]

        def _encode_fast(img_p: Path, aud_p: Path, seg_p: Path) -> None:
            cmd = [
                ffmpeg, "-y",
                "-loop", "1", "-framerate", "1", "-i", str(img_p),
                "-i", str(aud_p),
                "-c:v", "libx264", "-preset", "ultrafast", "-tune", "stillimage", "-crf", "30",
                "-r", "2", "-pix_fmt", "yuv420p",
                "-c:a", "aac", "-b:a", "96k", "-ar", "44100", "-ac", "2",
                "-shortest", "-movflags", "+faststart",
                str(seg_p),
            ]
            proc = subprocess.run(cmd, capture_output=True, text=True, timeout=90)
            if proc.returncode != 0:
                raise RuntimeError(f"Video slide rendering failed: {proc.stderr[-250:]}")

        with ThreadPoolExecutor(max_workers=min(4, len(slide_artifacts))) as pool:
            futs = [pool.submit(_encode_fast, img_p, aud_p, seg_p) for img_p, aud_p, seg_p in slide_artifacts]
            for fut in futs:
                fut.result()

        _concat_media_files(segment_files, out_path, is_video=True)
    finally:
        for p in temp_files:
            p.unlink(missing_ok=True)

    cursor = 0.0
    enriched_slides: List[Dict[str, Any]] = []
    for sl, dur in zip(slides, durations):
        item = dict(sl)
        item["duration_sec"] = round(dur, 2)
        item["start_sec"] = round(cursor, 2)
        item["end_sec"] = round(cursor + dur, 2)
        cursor += dur
        if "bullets" not in item:
            item["bullets"] = [
                f"{c.get('heading', '')}: {c.get('detail', '')}"
                for c in (item.get("cards") or [])
            ]
        enriched_slides.append(item)

    return out_filename, enriched_slides


def generate_video_overview(
    notebook: Dict[str, Any],
    chunks: List[Dict[str, Any]],
    pyq_context: str = "",
    topic_focus: str = "",
    length_mode: str = "detailed",
    chat_context: str = "",
    language: str = "en",
    voice_gender: str = "female",
    animation_style: str = "cartoon",
) -> Dict[str, Any]:
    lang = normalize_language(language)
    gender = normalize_voice_gender(voice_gender)
    profile = _get_voice_profile(lang, gender)
    context = _build_context_block(notebook, chunks, pyq_context, chat_context)
    topic_label = topic_focus or "Use the exact topic from RECENT CHAT CONVERSATION above (or uploaded sources if no chat exists)"

    card_lang_rule = (
        "IMPORTANT: Keep `title`, `badge`, `key_term`, `cards` (`heading` & `detail`), and `exam_tip` in crisp, short ENGLISH (so the slide graphics render cleanly without broken fonts). "
        f"Write `narration` and `summary` in natural spoken {LANGUAGE_NAMES[lang]}."
        if lang != "en"
        else "Keep slide text crisp and visual."
    )

    system_prompt = (
        "You are an engaging visual cartoon-explainer teacher for Exam Buddy (VTU engineering). "
        "Create slides with short punchy headings, one 'key_term' core idea, 3 concise visual cards, a VTU exam tip, "
        "and natural human-like spoken narration (~95-115 words per slide). "
        f"{_language_script_rule(lang)} {card_lang_rule} "
        "CRITICAL: Never read bullet points word-for-word; explain smoothly like a friendly mentor using analogies. "
        "Return ONLY valid JSON."
    )

    def _gen_part(part_num: int, slide_range: str, focus_desc: str) -> Dict[str, Any]:
        user_prompt = f"""{context}

Explicit Focus Topic: {topic_label}
Voice Language: {LANGUAGE_NAMES[lang]}
Part {part_num} of 2 — Generate 4 slides ({slide_range}) covering: {focus_desc}.
Each slide's `narration` MUST be ~100 words of warm, calm, natural spoken explanation in {LANGUAGE_NAMES[lang]}.

Return JSON with this exact schema:
{{
  "title": "Video Lesson Title",
  "badge": "Short 2-3 word English topic badge",
  "summary": "2-sentence overview in {LANGUAGE_NAMES[lang]}",
  "slides": [
    {{
      "title": "Short English Slide Heading",
      "key_term": "One-line core English takeaway",
      "cards": [
        {{"heading": "Card 1 Title", "detail": "Concise English visual point"}},
        {{"heading": "Card 2 Title", "detail": "Concise English visual point"}},
        {{"heading": "Card 3 Title", "detail": "Concise English visual point"}}
      ],
      "exam_tip": "One short English VTU exam tip",
      "narration": "Warm ~100-word natural spoken explanation in {LANGUAGE_NAMES[lang]}..."
    }}
  ]
}}"""
        return _chat_json(system_prompt, user_prompt, max_output_tokens=3200)

    with ThreadPoolExecutor(max_workers=2) as pool:
        f1 = pool.submit(_gen_part, 1, "Slides 1-4", "Introduction, Core Fundamentals, Architecture & Internal Working")
        f2 = pool.submit(_gen_part, 2, "Slides 5-8", "Mechanisms, Real-Life Examples, Comparisons & VTU Exam Strategy")
        d1 = f1.result()
        d2 = f2.result()

    slides = (d1.get("slides", [])[:4] + d2.get("slides", [])[:4])
    if not slides:
        raise RuntimeError("Could not generate video slides. Please try again.")

    badge_raw = str(d1.get("badge") or topic_focus or notebook.get("subject") or "").strip()
    if not badge_raw or badge_raw.lower() == "untitled notebook":
        badge_raw = str(d1.get("title") or "Exam Buddy").split(":")[0]
    subject_label = _safe_canvas_ascii(badge_raw, "Exam Buddy")[:28]

    out_filename, enriched_slides = _render_and_pack_video_slides(
        notebook_id=int(notebook["id"]),
        slides=slides,
        subject_label=subject_label,
        lang=lang,
        gender=gender,
        profile=profile,
    )

    return {
        "title": d1.get("title") or f"Cartoon Video — {subject_label}",
        "summary": d1.get("summary", ""),
        "video_url": f"/api/studio/media/{out_filename}",
        "file_name": out_filename,
        "language": lang,
        "language_name": LANGUAGE_NAMES[lang],
        "voice_gender": gender,
        "voice_name": profile["label"],
        "animation_style": animation_style or "cartoon",
        "subject_label": subject_label,
        "slides": enriched_slides,
    }


def translate_studio_output(
    notebook: Dict[str, Any],
    material_type: str,
    original_content: Dict[str, Any],
    target_language: str,
    voice_gender: str = "female",
) -> Tuple[str, Dict[str, Any]]:
    """Translate an existing Studio output (audio, video, report, quiz) into English / Hindi / Kannada."""
    lang = normalize_language(target_language)
    gender = normalize_voice_gender(voice_gender)
    profile = _get_voice_profile(lang, gender)
    target_name = LANGUAGE_NAMES[lang]

    def _translate_plain(text: str, kind: str = "spoken narration") -> str:
        txt = (text or "").strip()
        if not txt:
            return ""
        sys_plain = (
            f"Translate the following {kind} into natural {target_name}. "
            f"{_language_script_rule(lang)} "
            "Return ONLY the translated text. No JSON, no quotes, no headings, no extra commentary."
        )
        return _chat_markdown(sys_plain, txt, max_output_tokens=2048).strip()

    if material_type == "audio":
        src_dialogue = original_content.get("dialogue") or []
        if not src_dialogue:
            raise RuntimeError(f"Could not translate audio script to {target_name}.")

        new_summary = _translate_plain(original_content.get("summary", ""), kind="2-sentence summary")
        with ThreadPoolExecutor(max_workers=3) as pool:
            translated_texts = list(
                pool.map(lambda d: _translate_plain(d.get("text", ""), kind="spoken audio paragraph"), src_dialogue)
            )

        ts = int(time.time())
        out_filename = f"audio_nb{notebook['id']}_{lang}_{ts}.mp3"
        out_path = MEDIA_DIR / out_filename
        tts_jobs: List[Tuple[str, Dict[str, Any], str, Path]] = []
        temp_files: List[Path] = []
        new_dialogue: List[Dict[str, str]] = []

        for idx, (orig_d, new_txt) in enumerate(zip(src_dialogue, translated_texts)):
            heading = str(orig_d.get("speaker") or f"Chapter {idx + 1}")
            text = (new_txt or orig_d.get("text") or "").strip()
            if not text:
                continue
            part_path = MEDIA_DIR / f"_tmp_ta_{ts}_{idx}.mp3"
            tts_jobs.append((text, profile, lang, part_path))
            temp_files.append(part_path)
            new_dialogue.append({"speaker": heading, "text": text})

        try:
            _run_tts_batch(tts_jobs)
            _concat_media_files(temp_files, out_path, is_video=False)
        finally:
            for p in temp_files:
                p.unlink(missing_ok=True)

        base_title = re.sub(r"\s*\((English|Hindi|Kannada)\)\s*$", "", str(original_content.get("title") or "Audio Overview"))
        new_title = f"{base_title} ({target_name})"
        return new_title, {
            **original_content,
            "title": new_title,
            "summary": new_summary or original_content.get("summary", ""),
            "audio_url": f"/api/studio/media/{out_filename}",
            "file_name": out_filename,
            "language": lang,
            "language_name": target_name,
            "voice_gender": gender,
            "voice_name": profile["label"],
            "dialogue": new_dialogue,
        }

    if material_type == "video":
        orig_slides = original_content.get("slides") or []
        new_summary = _translate_plain(original_content.get("summary", ""), kind="2-sentence summary")
        with ThreadPoolExecutor(max_workers=3) as pool:
            translated_narrations = list(
                pool.map(
                    lambda sl: _translate_plain(
                        sl.get("narration") or " ".join(sl.get("bullets") or []),
                        kind="spoken narration",
                    ),
                    orig_slides,
                )
            )

        translated = {"summary": new_summary or original_content.get("summary", "")}
        new_slides: List[Dict[str, Any]] = []
        for sl, new_nar in zip(orig_slides, translated_narrations):
            updated = dict(sl)
            if new_nar:
                updated["narration"] = new_nar
            new_slides.append(updated)

        subject_label = _safe_canvas_ascii(
            original_content.get("subject_label") or original_content.get("title") or "Exam Buddy",
            "Exam Buddy",
        )[:28]
        out_filename, enriched_slides = _render_and_pack_video_slides(
            notebook_id=int(notebook["id"]),
            slides=new_slides,
            subject_label=subject_label,
            lang=lang,
            gender=gender,
            profile=profile,
        )
        base_title = re.sub(r"\s*\((English|Hindi|Kannada)\)\s*$", "", str(original_content.get("title") or "Cartoon Video"))
        new_title = f"{base_title} ({target_name})"
        return new_title, {
            **original_content,
            "title": new_title,
            "summary": translated.get("summary", original_content.get("summary", "")),
            "video_url": f"/api/studio/media/{out_filename}",
            "file_name": out_filename,
            "language": lang,
            "language_name": target_name,
            "voice_gender": gender,
            "voice_name": profile["label"],
            "animation_style": original_content.get("animation_style", "cartoon"),
            "slides": enriched_slides,
        }

    if material_type == "report":
        md = str(original_content.get("markdown") or "")
        sys_p = (
            f"Translate this Markdown study report cleanly into {target_name}, preserving all Markdown headings, tables, and bullets. "
            "Keep technical engineering terms in English alongside explanations."
        )
        new_md = _chat_markdown(sys_p, md[:14000], max_output_tokens=4096)
        base_title = re.sub(r"\s*\((English|Hindi|Kannada)\)\s*$", "", str(original_content.get("title") or "Study Report"))
        new_title = f"{base_title} ({target_name})"
        return new_title, {
            **original_content,
            "title": new_title,
            "language": lang,
            "language_name": target_name,
            "markdown": new_md,
        }

    if material_type == "quiz":
        qs = original_content.get("questions") or []
        sys_p = (
            f"Translate these MCQs (`question`, `options`, `explanation`) naturally into {target_name}. "
            "Keep technical terms clear and DO NOT change `correct_index`. Return ONLY valid JSON."
        )
        translated = _chat_json(sys_p, json.dumps({"questions": qs}, ensure_ascii=False), max_output_tokens=8192)
        new_qs = translated.get("questions") or qs
        base_title = re.sub(r"\s*\((English|Hindi|Kannada)\)\s*$", "", str(original_content.get("title") or "Exam Buddy Quiz"))
        new_title = f"{base_title} ({target_name})"
        return new_title, {
            **original_content,
            "title": new_title,
            "language": lang,
            "language_name": target_name,
            "questions": new_qs,
        }

    raise RuntimeError(f"Unsupported material type for translation: {material_type}")


def generate_study_report(
    notebook: Dict[str, Any],
    chunks: List[Dict[str, Any]],
    pyq_context: str = "",
    report_type: str = "exam_guide",
    topic_focus: str = "",
    chat_context: str = "",
    language: str = "en",
) -> Dict[str, Any]:
    lang = normalize_language(language)
    context = _build_context_block(notebook, chunks, pyq_context, chat_context)
    topic_label = topic_focus or "Use the exact topic from RECENT CHAT CONVERSATION above (or uploaded sources if no chat exists)"

    sys_prompt = (
        "You are a senior VTU engineering professor writing a comprehensive, publication-grade 10+ page study report for Exam Buddy. "
        "Write thorough, deeply explained academic Markdown with clear headings (##, ###), bullet points, numbered steps, and Markdown comparison tables. "
        f"Language: {LANGUAGE_NAMES[lang]}. Keep technical engineering terms in English for VTU exam scoring. "
        "NEVER use ASCII-art boxes with +, -, or =. Never invent fake source citations."
    )

    sections = [
        (
            "Part 1: Executive Summary, Syllabus Mapping & Core Foundations",
            "Write a comprehensive ~900-word section covering: Executive Overview, VTU Syllabus & Module Context, Fundamental Definitions, Core Terminology Glossary (10 key terms), and Background.",
        ),
        (
            "Part 2: Deep Technical Architecture, Algorithms & Comparison Tables",
            "Write a comprehensive ~1,000-word section covering: Detailed Internal Architecture, Step-by-Step Working Mechanisms, Key Algorithms/Protocols, and 2 detailed Markdown Comparison Tables.",
        ),
        (
            "Part 3: Solved VTU Exam Questions (2-Mark, 5-Mark & 10-Mark Model Answers)",
            "Write a comprehensive ~1,100-word section containing: 5 Solved 2-Mark Questions, 4 Solved 5-Mark Questions, and 3 Complete Solved 10-Mark VTU Exam Questions.",
        ),
        (
            "Part 4: Important Formulas, Real-World Case Studies, Viva Q&A & Revision Sheet",
            "Write a comprehensive ~900-word section covering: Key Formulas & Theorems, 2 Real-World Engineering Case Studies, 10 Common VTU Viva Questions with crisp answers, and a Last-Minute Revision Checklist.",
        ),
    ]

    def _gen_section(sec_title: str, sec_instr: str) -> str:
        prompt = f"""{context}

Explicit Focus Topic: {topic_label}
Language: {LANGUAGE_NAMES[lang]}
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
        "title": f"Complete VTU Exam Report — {clean_topic} ({LANGUAGE_NAMES[lang]})",
        "subtitle": "Comprehensive Multi-Section Exam Guide, Solved PYQs, Tables & Viva Prep",
        "report_type": report_type,
        "language": lang,
        "language_name": LANGUAGE_NAMES[lang],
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
    language: str = "en",
) -> Dict[str, Any]:
    lang = normalize_language(language)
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
        f"unambiguous MCQs in {LANGUAGE_NAMES[lang]} (keep technical terms in English). "
        "Each question must have 4 options and 1 correct_index (0..3). Return ONLY valid JSON."
    )

    def _gen_batch(count: int, angle: str, batch_id: int) -> Dict[str, Any]:
        user_prompt = f"""{context}

Difficulty: {difficulty}
Language: {LANGUAGE_NAMES[lang]}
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
        "language": lang,
        "language_name": LANGUAGE_NAMES[lang],
        "questions": questions,
    }
