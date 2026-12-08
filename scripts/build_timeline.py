#!/usr/bin/env python3
"""
Cinematic Data Deck — Clean-Room Subtitle & Voiceover Timeline Builder (MIT)
Splits spoken scripts into single-line clauses, computes syllable-weighted proportional
endings, and probes exact MP3 durations when pre-rendered audio exists.
"""
from __future__ import annotations

import argparse
import json
import re
import subprocess
from pathlib import Path

TOKEN_PATTERN = re.compile(r"(\d[\d,]*(?:\.\d+)?%?)|([A-Za-z]+)")
PRONOUNCEABLE_ACRONYMS = {"SAAS", "RAG", "RAM", "ROM", "LAN", "WAN", "PIN", "SIM", "LORA", "CUDA"}
VOWEL_GROUPS = re.compile(r"[aeiouy]+", re.I)


def estimate_number_syllables(digits: str) -> int:
    trimmed = digits.lstrip("0") or "0"
    val = int(trimmed)
    if len(trimmed) == 4 and 1980 <= val <= 2099:
        return 4
    if val < 10:
        return 1
    if val < 100:
        return 2 + (1 if val % 10 else 0)
    nz = sum(1 for ch in trimmed if ch != "0")
    inner_zero = 1 if "0" in trimmed.rstrip("0") else 0
    return max(2, nz * 2 - 1 + inner_zero)


def estimate_word_syllables(word: str) -> float:
    upper = word.upper()
    if word.isupper() and len(word) <= 5 and upper not in PRONOUNCEABLE_ACRONYMS:
        return sum(2.6 if ch == "W" else 1.05 for ch in upper)
    lower = word.lower()
    groups = VOWEL_GROUPS.findall(lower)
    count = len(groups)
    if len(lower) > 3 and lower.endswith("e") and not lower.endswith(("le", "ee", "ie", "ye", "oe")) and count > 1:
        count -= 1
    elif len(lower) > 3 and lower.endswith("le") and lower[-3] not in "aeiouy":
        count = max(count, 2)
    if len(lower) > 4 and lower.endswith("ed") and lower[-3] not in "td" and count > 1:
        count -= 1
    return float(max(1, count))


def clause_weight(clause: str) -> float:
    s = clause.strip()
    score = 0.0
    cursor = 0
    for match in TOKEN_PATTERN.finditer(s):
        lead = s[cursor:match.start()]
        score += sum(1.0 for ch in lead if "\u4e00" <= ch <= "\u9fff")
        cursor = match.end()
        num_part, word_part = match.groups()
        if num_part:
            raw = num_part.replace(",", "")
            if raw.endswith("%"):
                score += 2.2
                raw = raw[:-1]
            if "." in raw:
                whole, frac = raw.split(".", 1)
                score += estimate_number_syllables(whole) + 1.0 + len(frac)
            else:
                score += estimate_number_syllables(raw)
        elif word_part:
            score += estimate_word_syllables(word_part)
    tail = s[cursor:]
    score += sum(1.0 for ch in tail if "\u4e00" <= ch <= "\u9fff")
    score += 0.5 * sum(1 for ch in s if ch in "，、：；,;—–")
    score += 0.75 * sum(1 for ch in s if ch in "。！？.!?")
    return max(1.0, score)


def display_units(s: str) -> int:
    return sum(2 if ord(ch) > 127 else 1 for ch in s)


def wrap_long_clause(clause: str, limit_units: int) -> list[str]:
    tokens = re.findall(r"\d[\d,]*(?:\.\d+)?%?|[A-Za-z]+(?:[-'][A-Za-z]+)*|\s+|.", clause)
    chunks = []
    current = ""
    for token in tokens:
        if current.strip() and display_units(current + token) > limit_units:
            chunks.append(current.strip())
            current = ""
        current += token
    if current.strip():
        chunks.append(current.strip())
    return chunks


def segment_clauses(text: str, limit_units: int = 68) -> list[str]:
    has_cjk = any("\u4e00" <= ch <= "\u9fff" for ch in text)
    joiner = "，" if has_cjk else ", "
    sentences = [p.strip() for p in re.split(r"(?:[。！？；!?;]+|\.(?=\s|$))", text.strip()) if p.strip()]
    out: list[str] = []
    for sent in sentences:
        if display_units(sent) <= limit_units:
            out.append(sent)
            continue
        raw_parts = [c.strip() for c in re.split(r"[，：]|——|(?<!\d)[,:]|[,:](?!\d)", sent) if c.strip()]
        parts: list[str] = []
        for rp in raw_parts:
            if not has_cjk and display_units(rp) > 68:
                sub = [x.strip() for x in re.split(r"\s+(?=(?:while|whereas|yet|with|across|before|into)\b)", rp) if x.strip()]
                parts.extend(sub)
            else:
                parts.append(rp)
        acc = ""
        for part in parts:
            merged = f"{acc}{joiner}{part}" if acc else part
            if display_units(merged) <= limit_units or not acc:
                acc = merged
            else:
                out.append(acc)
                acc = part
        if acc:
            out.append(acc)
    return [chunk for clause in out for chunk in wrap_long_clause(clause, limit_units)] or [text.strip()]


_MPEG_BITRATES_V1_L3 = (0, 32, 40, 48, 56, 64, 80, 96, 112, 128, 160, 192, 224, 256, 320)
_MPEG_BITRATES_V2_L3 = (0, 8, 16, 24, 32, 40, 48, 56, 64, 80, 96, 112, 128, 144, 160)
_MPEG_SRATES = {
    3: (44100, 48000, 32000),  # MPEG-1
    2: (22050, 24000, 16000),  # MPEG-2
    0: (11025, 12000, 8000),   # MPEG-2.5
}


def _parse_mp3_duration(data: bytes) -> float | None:
    n = len(data)
    pos = 0
    if n >= 10 and data[:3] == b"ID3":
        tag_size = ((data[6] & 0x7F) << 21) | ((data[7] & 0x7F) << 14) | ((data[8] & 0x7F) << 7) | (data[9] & 0x7F)
        pos = 10 + tag_size + (10 if (data[5] & 0x10) else 0)
    total_sec = 0.0
    frames = 0
    while pos + 4 <= n:
        if data[pos] != 0xFF or (data[pos + 1] & 0xE0) != 0xE0:
            if frames > 0 and data[pos:pos + 3] == b"TAG":
                break
            nxt = data.find(b"\xff", pos + 1)
            if nxt < 0:
                break
            pos = nxt
            continue
        b1, b2 = data[pos + 1], data[pos + 2]
        ver = (b1 >> 3) & 0x03
        layer = (b1 >> 1) & 0x03
        br_idx = (b2 >> 4) & 0x0F
        sr_idx = (b2 >> 2) & 0x03
        pad = (b2 >> 1) & 0x01
        if ver == 1 or layer != 1 or br_idx in (0, 15) or sr_idx == 3:
            pos += 1
            continue
        srate = _MPEG_SRATES[ver][sr_idx]
        kbps = _MPEG_BITRATES_V1_L3[br_idx] if ver == 3 else _MPEG_BITRATES_V2_L3[br_idx]
        spf = 1152 if ver == 3 else 576
        frame_len = ((spf // 8) * kbps * 1000) // srate + pad
        if frame_len < 24 or pos + frame_len > n:
            if pos + frame_len == n or frames >= 4:
                if pos + frame_len <= n:
                    total_sec += spf / srate
                    frames += 1
                break
            pos += 1
            continue
        # Skip Xing/Info VBR metadata header frame so it isn't counted as audio
        side_off = (36 if ((data[pos + 3] >> 6) & 0x03) != 3 else 21) if ver == 3 else (21 if ((data[pos + 3] >> 6) & 0x03) != 3 else 13)
        marker = data[pos + side_off:pos + side_off + 4]
        if frames == 0 and marker in (b"Xing", b"Info"):
            pos += frame_len
            continue
        total_sec += spf / srate
        frames += 1
        pos += frame_len
    return round(total_sec, 2) if frames >= 3 and total_sec > 0.1 else None


def read_audio_seconds(mp3_file: Path) -> float | None:
    if not mp3_file.is_file() or mp3_file.stat().st_size <= 512:
        return None
    try:
        parsed = _parse_mp3_duration(mp3_file.read_bytes())
        if parsed is not None:
            return parsed
    except OSError:
        return None
    commands = (
        ["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "default=noprint_wrappers=1:nokey=1", str(mp3_file)],
        ["afinfo", str(mp3_file)],
    )
    for cmd in commands:
        try:
            proc = subprocess.run(cmd, capture_output=True, text=True, timeout=3, check=False)
            if proc.returncode == 0 and proc.stdout:
                hit = re.search(r"estimated duration:\s*([0-9.]+)", proc.stdout)
                if hit:
                    return round(float(hit.group(1)), 2)
                stripped = proc.stdout.strip()
                if re.match(r"^[0-9.]+$", stripped):
                    return round(float(stripped), 2)
        except (FileNotFoundError, subprocess.TimeoutExpired):
            continue
    return round(mp3_file.stat().st_size * 8 / 48000.0, 2)


def compile_js(narration: dict, audio_dir: Path, rel_prefix: str, rate_cps: float) -> str:
    buf = [
        "/* Auto-generated by build_timeline.py — do not edit manually */",
        "window.VOICE_TIMELINE = {",
    ]
    for slide_id, items in narration.items():
        buf.append(f'  "{slide_id}": [')
        for step_no, entry in enumerate(items, start=1):
            cue = entry.get("cue", "")
            full_text = entry.get("text", "").strip()
            clauses = entry.get("segs") or segment_clauses(full_text)
            weights = [clause_weight(c) for c in clauses]
            weight_sum = sum(weights) or 1.0
            running = 0.0
            stops = []
            for idx, w in enumerate(weights):
                running += w
                stops.append(1.0 if idx == len(weights) - 1 else round(running / weight_sum, 3))
            default_mp3 = audio_dir / f"{slide_id}-{step_no}.mp3"
            if "audio" in entry:
                rel_audio = entry["audio"]
            elif default_mp3.is_file() and default_mp3.stat().st_size > 512:
                rel_audio = f"{rel_prefix.rstrip('/')}/{slide_id}-{step_no}.mp3"
            else:
                rel_audio = None
            is_inline = isinstance(rel_audio, str) and rel_audio.startswith("voice-pack:")
            audio_file_name = f"{rel_audio.split(':', 1)[1]}.mp3" if is_inline else (Path(rel_audio).name if rel_audio else "")
            audio_seconds = read_audio_seconds(audio_dir / audio_file_name) if audio_file_name else None
            seconds = audio_seconds or entry.get("dur") or round(weight_sum / rate_cps + len(clauses) * 0.28, 2)
            min_hold = entry.get("hold")
            speech = ", speech: false" if entry.get("speech") is False else ""
            spoken_raw = str(entry.get("spoken") or "").strip()
            spoken = f", spoken: {json.dumps(spoken_raw, ensure_ascii=False)}" if spoken_raw and spoken_raw != full_text else ""
            caption_starts = entry.get("captionStarts")
            timing = ""
            if caption_starts is not None:
                if audio_seconds and caption_starts and max(caption_starts) >= seconds * 1000:
                    seconds = round((max(caption_starts) + 400) / 1000, 2)
                if (not isinstance(caption_starts, list) or len(caption_starts) != len(clauses) or
                    not caption_starts or caption_starts[0] != 0 or
                    any(type(t) is not int or not 0 <= t < seconds * 1000 for t in caption_starts) or
                    any(a >= b for a, b in zip(caption_starts, caption_starts[1:]))):
                    raise ValueError(f"Invalid authored caption timings: {slide_id}.{step_no}")
                stops = [round(t / (seconds * 1000), 6) for t in caption_starts[1:]] + [1.0]
                timing = f", captionStarts: {json.dumps(caption_starts)}"
            buf.append(
                f"    {{ cue: {json.dumps(cue, ensure_ascii=False)}, "
                f"text: {json.dumps(full_text, ensure_ascii=False)}, "
                f"segs: {json.dumps(clauses, ensure_ascii=False)}, "
                f"ends: {json.dumps(stops)}, "
                f"audio: {json.dumps(rel_audio, ensure_ascii=False)}, "
                f"dur: {seconds}, hold: {'null' if min_hold is None else int(min_hold)}{speech}{timing}{spoken} }},"
            )
        buf.append("  ],")
    buf.append("};")
    return "\n".join(buf) + "\n"


def main() -> None:
    parser = argparse.ArgumentParser(description="Compile narration.json into timeline.js")
    parser.add_argument("--input", required=True, help="Path to narration.json")
    parser.add_argument("--output", default="assets/js/timeline.js", help="Output timeline.js path")
    parser.add_argument("--audio-dir", default="assets/audio", help="Directory holding optional MP3 files")
    parser.add_argument("--audio-prefix", default="assets/audio", help="Relative audio path prefix in JS")
    parser.add_argument("--cps", type=float, default=4.2, help="Estimated spoken syllables per second")
    args = parser.parse_args()

    payload = json.loads(Path(args.input).read_text(encoding="utf-8"))
    js_code = compile_js(payload, Path(args.audio_dir), args.audio_prefix, args.cps)
    out_file = Path(args.output)
    out_file.parent.mkdir(parents=True, exist_ok=True)
    out_file.write_text(js_code, encoding="utf-8")
    step_count = sum(len(v) for v in payload.values())
    print(f"[OK] Wrote {out_file}: {len(payload)} slides, {step_count} narrated steps.")


if __name__ == "__main__":
    main()
