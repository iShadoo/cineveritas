#!/usr/bin/env python3
"""
Cinematic Data Deck — Clean-Room Multi-Backend Voiceover Synthesizer & Bundler (MIT)
Pre-renders static MP3 files from tools/narration.json using Edge Neural TTS, macOS say,
or OpenAI TTS, normalizes executive terminology for natural human prosody, levels loudness
via ffmpeg when available, refreshes assets/js/timeline.js with exact MP3 durations, and
optionally bundles inline Base64 voiceover (assets/js/voice-pack.js).
"""
from __future__ import annotations

import argparse
import base64
from concurrent.futures import ThreadPoolExecutor
import json
import os
import re
import shutil
import subprocess
import sys
import tempfile
import time
import urllib.request
from pathlib import Path

from build_timeline import compile_js

BACKEND_CHOICES = ["auto", "macos", "edge", "openai"]

EXECUTIVE_TTS_INSTRUCTIONS = (
    "Deliver as a seasoned executive presenting a boardroom audit: calm, measured, "
    "conversational, and authoritative. Pause naturally between clauses, emphasize key "
    "figures cleanly without sounding theatrical or robotic."
)


def _has_cjk(text: str) -> bool:
    return any("\u4e00" <= ch <= "\u9fff" for ch in text)


def _find_bin(name: str) -> str | None:
    hit = shutil.which(name)
    if hit:
        return hit
    candidates = (
        Path(sys.executable).resolve().parent / name,
        Path.home() / ".local/bin" / name,
        Path("/opt/homebrew/bin") / name,
        Path("/usr/local/bin") / name,
    )
    for candidate in candidates:
        if candidate.is_file() and os.access(candidate, os.X_OK):
            return str(candidate)
    return None


def _default_voice(backend: str, text: str) -> str:
    cjk = _has_cjk(text)
    if backend == "edge":
        return "zh-CN-YunyangNeural" if cjk else "en-US-AndrewMultilingualNeural"
    if backend == "macos":
        return "Tingting" if cjk else "Samantha"
    return "onyx"


def normalize_spoken_text(text: str) -> str:
    """Normalize visual deck shorthand into natural human executive phrasing for TTS."""
    s = re.sub(r"<[^>]+>", "", text or "").strip()
    if not s:
        return ""
    if _has_cjk(s):
        s = re.sub(r"(?<![A-Za-z])MR\s*[×xX+]\s*Tokens?(?![A-Za-z])", "M R 与 Token", s)
        s = re.sub(r"(?<![A-Za-z])MR(?![A-Za-z])", " M R ", s)
        s = re.sub(r"(?<![A-Za-z])AB\s*角", " A B 角", s)
        s = re.sub(r"(?<![A-Za-z])SLA(?![A-Za-z])", " S L A ", s)
        s = re.sub(r"([\u4e00-\u9fff])\s*×\s*([\u4e00-\u9fff])", r"\1与\2", s)
        s = re.sub(r"(\d+(?:\.\d+)?)\s*[×xX](?![A-Za-z])", r"\1 倍", s)
        s = re.sub(r"(\d+(?:\.\d+)?)\s*pp(?![A-Za-z])", r"\1 个百分点", s, flags=re.I)
        s = re.sub(
            r"(?<!\d)(20\d{2})\.(0?[1-9]|1[0-2])(?!\d)",
            lambda m: f"{m.group(1)} 年 {int(m.group(2))} 月",
            s,
        )
        s = re.sub(
            r"(?<!\d)(1[0-2]|0?[1-9])/(3[01]|[12]\d|0?[1-9])(?!\d)",
            lambda m: f"{int(m.group(1))} 月 {int(m.group(2))} 日",
            s,
        )
        s = re.sub(r"([\u4e00-\u9fff])\s*/\s*([\u4e00-\u9fff])", r"\1、\2", s)
        s = re.sub(r"([\u4e00-\u9fff])\s*/\s*([\u4e00-\u9fff])", r"\1、\2", s)
        s = s.replace(">=", "不少于").replace("≥", "不少于")
        s = s.replace("<=", "不超过").replace("≤", "不超过")
        s = s.replace("↔", "到").replace("→", "到")
        s = re.sub(r"(?<![A-Za-z])RAG(?![A-Za-z])", " R A G ", s)
        s = re.sub(r"(?<![A-Za-z])PoC(?![A-Za-z])", " P O C ", s)
        s = re.sub(r"(?<![A-Za-z])SFT(?![A-Za-z])", " S F T ", s)
        s = s.replace("办结工单", "闭环工单")
        s = re.sub(r"【([^】]+)】", r"\1，", s)
        s = re.sub(r"[「」]", "", s)
        s = re.sub(r"\s{2,}", " ", s)
        return s.strip()

    s = re.sub(r"\bFY\s*20(\d{2})\b", r"fiscal 20\1", s)
    s = re.sub(r"\bFY\s*'?(\d{2})\b", r"fiscal 20\1", s)
    s = re.sub(r"\$\s*(\d+(?:\.\d+)?)\s*B\b", r"$\1 billion", s)
    s = re.sub(r"\$\s*(\d+(?:\.\d+)?)\s*M\b", r"$\1 million", s)
    s = re.sub(r"\$\s*(\d+(?:\.\d+)?)\s*k\s*/\s*sqm\b", r"$\1 thousand per square meter", s, flags=re.I)
    s = re.sub(r"\$\s*(\d+(?:\.\d+)?)\s*k\b", r"$\1 thousand", s, flags=re.I)
    s = re.sub(
        r"\b(\d+(?:\.\d+)?)\s*B\b(?=\s+(?:tokens|raw|net|monthly|queries|requests|sessions))",
        r"\1 billion",
        s,
        flags=re.I,
    )
    s = re.sub(
        r"\b(\d+(?:\.\d+)?)\s*M\b(?=\s+(?:orders|order|members|sessions|accounts|lines|failed|paying))",
        r"\1 million",
        s,
        flags=re.I,
    )
    s = re.sub(r"\b(8|14|70|72)B\b", r"\1-billion", s)
    s = re.sub(r"(\d+(?:\.\d+)?)\s*[×x](?=\s|[.,;!?)]|$)", r"\1 times", s)
    s = re.sub(r"(\d+(?:\.\d+)?)\s*pp\b", r"\1 percentage points", s, flags=re.I)
    s = re.sub(r"\b24h\b", "24-hour", s)
    s = re.sub(r"\b90d\b", "90-day", s)
    s = re.sub(r"\b60d\b", "60-day", s)
    s = re.sub(r"\b365d\b", "365 days", s)
    s = s.replace(">=", "at least ").replace("≥", "at least ")
    s = s.replace("<=", "at most ").replace("≤", "at most ")
    s = s.replace("→", " to ")
    s = re.sub(r"\s{2,}", " ", s)
    return s.strip()


def resolve_backend(backend: str) -> str:
    """Resolve ``auto`` to the highest-quality installed backend; never auto-select a paid API."""
    if backend != "auto":
        return backend
    if _find_bin("edge-tts"):
        return "edge"
    if shutil.which("say") and _find_bin("ffmpeg"):
        return "macos"
    raise RuntimeError(
        "No voice backend available. Install `pip install edge-tts` (recommended neural prosody), "
        "macOS `say` + `ffmpeg`, or pass `--backend openai` with OPENAI_API_KEY set. "
        "Decks still play without MP3s using subtitles / browser speech fallback."
    )


def _remote_notice(backend: str) -> None:
    if backend == "edge":
        print("[NOTE] edge backend sends narration text to Microsoft's online neural TTS service.", file=sys.stderr)
    elif backend == "openai":
        print("[NOTE] openai backend sends narration text to the configured OpenAI-compatible endpoint.", file=sys.stderr)


def postprocess_mp3(dest: Path) -> None:
    """Normalize broadcast loudness (-18 LUFS) and trim trailing dead air while keeping lead-in attack."""
    ffmpeg_bin = _find_bin("ffmpeg")
    if not ffmpeg_bin or not dest.is_file() or dest.stat().st_size <= 512:
        return
    with tempfile.NamedTemporaryFile(suffix=".mp3", dir=dest.parent, delete=False) as tmp:
        norm_path = Path(tmp.name)
    try:
        af = (
            "areverse,"
            "silenceremove=start_periods=1:start_silence=0.18:start_threshold=-48dB,"
            "areverse,"
            "loudnorm=I=-18:TP=-1.5:LRA=9"
        )
        proc = subprocess.run(
            [
                ffmpeg_bin, "-y", "-loglevel", "error", "-i", str(dest),
                "-af", af, "-ac", "1", "-ar", "24000", "-b:a", "48k", str(norm_path),
            ],
            check=False,
        )
        if proc.returncode == 0 and norm_path.is_file() and norm_path.stat().st_size > 512:
            norm_path.replace(dest)
    finally:
        norm_path.unlink(missing_ok=True)


def render_macos(text: str, dest: Path, voice: str, wpm: int) -> None:
    ffmpeg_bin = _find_bin("ffmpeg") or "ffmpeg"
    with tempfile.NamedTemporaryFile(suffix=".aiff", delete=False) as tmp:
        aiff_path = Path(tmp.name)
    try:
        subprocess.run(["say", "-v", voice, "-r", str(wpm), "-o", str(aiff_path), text], check=True)
        subprocess.run(
            [ffmpeg_bin, "-y", "-loglevel", "error", "-i", str(aiff_path), "-ac", "1", "-ar", "24000", "-b:a", "48k", str(dest)],
            check=True,
        )
        postprocess_mp3(dest)
    finally:
        aiff_path.unlink(missing_ok=True)


def render_edge(text: str, dest: Path, voice: str, edge_rate: str = "+0%") -> None:
    edge_bin = _find_bin("edge-tts") or "edge-tts"
    cmd = [edge_bin, "--no-progress", "--voice", voice, f"--rate={edge_rate}", "--text", text, "--write-media", str(dest)]
    last_err = None
    for attempt in range(3):
        try:
            subprocess.run(cmd, check=True)
            postprocess_mp3(dest)
            return
        except subprocess.CalledProcessError as err:
            last_err = err
            if attempt < 2:
                time.sleep(0.8 * (attempt + 1))
    raise last_err  # type: ignore[misc]


def render_openai(text: str, dest: Path, voice: str) -> None:
    token = os.environ.get("OPENAI_API_KEY")
    endpoint = os.environ.get("OPENAI_BASE_URL", "https://api.openai.com/v1").rstrip("/")
    model = os.environ.get("OPENAI_TTS_MODEL", "gpt-4o-mini-tts")
    if not token:
        raise RuntimeError("Missing OPENAI_API_KEY environment variable")
    payload: dict[str, object] = {"model": model, "voice": voice, "input": text, "response_format": "mp3"}
    if model.startswith("gpt-4o") and "tts" in model:
        payload["instructions"] = EXECUTIVE_TTS_INSTRUCTIONS
    body = json.dumps(payload).encode("utf-8")
    req = urllib.request.Request(
        f"{endpoint}/audio/speech",
        data=body,
        headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=45) as resp:
        dest.write_bytes(resp.read())
    postprocess_mp3(dest)


def synthesize_files(
    narration: dict,
    out_dir: Path,
    backend: str = "auto",
    voice: str = "",
    rate: int = 185,
    edge_rate: str = "+0%",
    overwrite: bool = False,
    workers: int = 4,
    synth_fn=None,
) -> list[tuple[str, int, Path]]:
    if synth_fn is None:
        backend = resolve_backend(backend)
        _remote_notice(backend)
    out_dir.mkdir(parents=True, exist_ok=True)
    total = sum(len(v) for v in narration.values())
    idx = 0
    produced: list[tuple[str, int, Path]] = []
    jobs: list[tuple[int, str, Path, str]] = []
    for slide_id, steps in narration.items():
        for step_no, item in enumerate(steps, start=1):
            idx += 1
            raw_text = str(item.get("spoken") or item.get("text") or "").strip()
            spoken = normalize_spoken_text(raw_text)
            mp3_path = out_dir / f"{slide_id}-{step_no}.mp3"
            produced.append((slide_id, step_no, mp3_path))
            if not spoken:
                continue
            if mp3_path.is_file() and mp3_path.stat().st_size > 512 and not overwrite:
                print(f"[{idx}/{total}] Reusing existing {mp3_path.name}")
                continue
            chosen_voice = voice or _default_voice(backend, spoken)
            jobs.append((idx, spoken, mp3_path, chosen_voice))

    def _run_one(job: tuple[int, str, Path, str]) -> None:
        j_idx, spoken, mp3_path, chosen_voice = job
        print(f"[{j_idx}/{total}] Synthesizing {mp3_path.name} ({backend}:{chosen_voice}) ...")
        if synth_fn is not None:
            synth_fn(spoken, mp3_path, chosen_voice, rate)
        elif backend == "macos":
            render_macos(spoken, mp3_path, chosen_voice, rate)
        elif backend == "edge":
            render_edge(spoken, mp3_path, chosen_voice, edge_rate=edge_rate)
        else:
            render_openai(spoken, mp3_path, chosen_voice)

    use_pool = synth_fn is None and backend in ("edge", "openai") and workers > 1 and len(jobs) > 1
    if use_pool:
        with ThreadPoolExecutor(max_workers=min(workers, len(jobs))) as pool:
            list(pool.map(_run_one, jobs))
    else:
        for job in jobs:
            _run_one(job)
    return produced


def synthesize_deck_voice(
    deck_root: Path,
    backend: str = "auto",
    voice: str = "",
    rate: int = 185,
    edge_rate: str = "+0%",
    cps: float = 4.2,
    overwrite: bool = False,
    inline: bool = False,
    synth_fn=None,
) -> dict:
    root = deck_root.resolve()
    narration_file = root / "tools/narration.json"
    timeline_file = root / "assets/js/timeline.js"
    index_file = root / "index.html"
    audio_dir = root / "assets/audio"
    if not narration_file.is_file() or not timeline_file.parent.is_dir():
        raise ValueError(f"Deck root is missing tools/narration.json or assets/js: {root}")

    narration = json.loads(narration_file.read_text(encoding="utf-8"))
    synthesize_files(
        narration, audio_dir, backend=backend, voice=voice, rate=rate,
        edge_rate=edge_rate, overwrite=overwrite, synth_fn=synth_fn,
    )

    inline_map: dict[str, str] = {}
    for slide_id, steps in narration.items():
        for step_no, item in enumerate(steps, start=1):
            key = f"{slide_id}-{step_no}"
            mp3_path = audio_dir / f"{key}.mp3"
            if mp3_path.is_file() and mp3_path.stat().st_size > 512:
                if inline:
                    b64 = base64.b64encode(mp3_path.read_bytes()).decode("ascii")
                    inline_map[key] = f"data:audio/mpeg;base64,{b64}"
                    item["audio"] = f"voice-pack:{key}"
                else:
                    item["audio"] = f"assets/audio/{key}.mp3"

    timeline_js = compile_js(narration, audio_dir, "assets/audio", cps)
    narration_file.write_text(json.dumps(narration, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    timeline_file.write_text(timeline_js, encoding="utf-8")

    voice_pack_file = root / "assets/js/voice-pack.js"
    tag = '<script src="assets/js/voice-pack.js"></script>'
    marker = '<script src="assets/js/timeline.js"></script>'
    if inline:
        payload = "/* Bundled offline voiceover pack (MIT) */\nwindow.VOICE_PACK = " + json.dumps(inline_map, indent=2) + ";\n"
        voice_pack_file.write_text(payload, encoding="utf-8")
        if index_file.is_file():
            html_txt = index_file.read_text(encoding="utf-8")
            if tag not in html_txt and marker in html_txt:
                index_file.write_text(html_txt.replace(marker, tag + "\n" + marker, 1), encoding="utf-8")
        shutil.rmtree(audio_dir, ignore_errors=True)
    elif voice_pack_file.is_file():
        voice_pack_file.unlink()
        if index_file.is_file():
            html_txt = index_file.read_text(encoding="utf-8")
            if tag in html_txt:
                index_file.write_text(html_txt.replace(tag + "\n", "").replace(tag, ""), encoding="utf-8")

    return {"steps": sum(len(v) for v in narration.values()), "inline": inline, "timeline": str(timeline_file)}


def main() -> None:
    parser = argparse.ArgumentParser(description="Batch-synthesize MP3 narration and refresh deck timeline")
    parser.add_argument("--root", type=Path, help="Compiled deck root directory (auto-updates narration.json & timeline.js)")
    parser.add_argument("--input", type=Path, help="Path to tools/narration.json (standalone mode)")
    parser.add_argument("--audio-dir", type=Path, help="Output assets/audio directory (standalone mode)")
    parser.add_argument("--backend", choices=BACKEND_CHOICES, default="auto",
                        help="auto = edge-tts neural if installed, else macOS say+ffmpeg (openai is never auto-selected)")
    parser.add_argument("--voice", default="", help="Custom voice identifier")
    parser.add_argument("--rate", type=int, default=185, help="Speech rate WPM for macOS say (default: 185)")
    parser.add_argument("--edge-rate", default="+0%", help="Prosody rate offset for edge-tts (default: +0%%)")
    parser.add_argument("--inline", action="store_true", help="Bundle MP3s into assets/js/voice-pack.js as offline data URIs")
    parser.add_argument("--overwrite", action="store_true", help="Re-render existing MP3 files")
    args = parser.parse_args()

    if args.root:
        res = synthesize_deck_voice(
            args.root, backend=args.backend, voice=args.voice, rate=args.rate,
            edge_rate=args.edge_rate, overwrite=args.overwrite, inline=args.inline,
        )
        mode = "inline voice-pack.js" if res["inline"] else "assets/audio/*.mp3"
        print(f"[OK] Synthesized {res['steps']} voiceover steps ({mode}) and updated {res['timeline']}.")
        return

    if not args.input or not args.audio_dir:
        parser.error("Provide either --root <deck_dir> OR both --input and --audio-dir")

    in_path = args.input.resolve()
    out_dir = args.audio_dir.resolve()
    deck_candidate = in_path.parent.parent
    if (deck_candidate / "assets/js/timeline.js").is_file() and out_dir == (deck_candidate / "assets/audio").resolve():
        res = synthesize_deck_voice(
            deck_candidate, backend=args.backend, voice=args.voice, rate=args.rate,
            edge_rate=args.edge_rate, overwrite=args.overwrite, inline=args.inline,
        )
        mode = "inline voice-pack.js" if res["inline"] else "assets/audio/*.mp3"
        print(f"[OK] Synthesized {res['steps']} voiceover steps ({mode}) and automatically updated {res['timeline']}.")
        return

    narration = json.loads(in_path.read_text(encoding="utf-8"))
    synthesize_files(
        narration, out_dir, backend=args.backend, voice=args.voice,
        rate=args.rate, edge_rate=args.edge_rate, overwrite=args.overwrite,
    )
    print("[OK] Audio synthesis complete. Run build_timeline.py to update exact durations.")


if __name__ == "__main__":
    try:
        main()
    except (RuntimeError, OSError, ValueError, subprocess.CalledProcessError) as exc:
        print(f"[ERROR] {exc}", file=sys.stderr)
        raise SystemExit(1)
