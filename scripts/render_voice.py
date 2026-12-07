#!/usr/bin/env python3
"""
Cinematic Data Deck — Clean-Room Multi-Backend Voiceover Synthesizer & Bundler (MIT)
Pre-renders static MP3 files from tools/narration.json using macOS say, Edge-TTS, or OpenAI TTS,
automatically refreshes assets/js/timeline.js with exact MP3 durations, and optionally bundles
inline Base64 voiceover (assets/js/voice-pack.js) for single-bundle offline distribution.
"""
from __future__ import annotations

import argparse
import base64
import json
import os
import shutil
import subprocess
import sys
import tempfile
import urllib.request
from pathlib import Path

from build_timeline import compile_js


def _has_cjk(text: str) -> bool:
    return any("\u4e00" <= ch <= "\u9fff" for ch in text)


def _default_voice(backend: str, text: str) -> str:
    cjk = _has_cjk(text)
    if backend == "macos":
        return "Tingting" if cjk else "Samantha"
    if backend == "edge":
        return "zh-CN-YunxiNeural" if cjk else "en-US-AndrewMultilingualNeural"
    return "onyx"


BACKEND_CHOICES = ["auto", "macos", "edge", "openai"]


def resolve_backend(backend: str) -> str:
    """Resolve ``auto`` to a locally available backend; never auto-select a paid/remote API."""
    if backend != "auto":
        return backend
    if shutil.which("say") and shutil.which("ffmpeg"):
        return "macos"
    if shutil.which("edge-tts"):
        return "edge"
    raise RuntimeError(
        "No voice backend available. Install one of: macOS `say` + `ffmpeg`, "
        "`pip install edge-tts`, or pass `--backend openai` with OPENAI_API_KEY set. "
        "Decks still play without MP3s using subtitles / browser speech fallback."
    )


def _remote_notice(backend: str) -> None:
    if backend == "edge":
        print("[NOTE] edge backend sends narration text to Microsoft's online TTS service.", file=sys.stderr)
    elif backend == "openai":
        print("[NOTE] openai backend sends narration text to the configured OpenAI-compatible endpoint.", file=sys.stderr)


def render_macos(text: str, dest: Path, voice: str, wpm: int) -> None:
    with tempfile.NamedTemporaryFile(suffix=".aiff", delete=False) as tmp:
        aiff_path = Path(tmp.name)
    try:
        subprocess.run(["say", "-v", voice, "-r", str(wpm), "-o", str(aiff_path), text], check=True)
        subprocess.run(
            ["ffmpeg", "-y", "-loglevel", "error", "-i", str(aiff_path), "-ac", "1", "-ar", "24000", "-b:a", "64k", str(dest)],
            check=True,
        )
    finally:
        aiff_path.unlink(missing_ok=True)


def render_edge(text: str, dest: Path, voice: str) -> None:
    subprocess.run(["edge-tts", "--voice", voice, "--rate=+6%", "--text", text, "--write-media", str(dest)], check=True)


def render_openai(text: str, dest: Path, voice: str) -> None:
    token = os.environ.get("OPENAI_API_KEY")
    endpoint = os.environ.get("OPENAI_BASE_URL", "https://api.openai.com/v1").rstrip("/")
    model = os.environ.get("OPENAI_TTS_MODEL", "tts-1")
    if not token:
        raise RuntimeError("Missing OPENAI_API_KEY environment variable")
    body = json.dumps({"model": model, "voice": voice, "input": text, "response_format": "mp3"}).encode("utf-8")
    req = urllib.request.Request(
        f"{endpoint}/audio/speech",
        data=body,
        headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json"},
        method="POST",
    )
    with urllib.request.urlopen(req, timeout=45) as resp:
        dest.write_bytes(resp.read())


def synthesize_files(
    narration: dict,
    out_dir: Path,
    backend: str = "macos",
    voice: str = "",
    rate: int = 205,
    overwrite: bool = False,
    synth_fn=None,
) -> list[tuple[str, int, Path]]:
    if synth_fn is None:
        backend = resolve_backend(backend)
        _remote_notice(backend)
    out_dir.mkdir(parents=True, exist_ok=True)
    total = sum(len(v) for v in narration.values())
    idx = 0
    produced: list[tuple[str, int, Path]] = []
    for slide_id, steps in narration.items():
        for step_no, item in enumerate(steps, start=1):
            idx += 1
            text = str(item.get("text", "")).strip()
            mp3_path = out_dir / f"{slide_id}-{step_no}.mp3"
            produced.append((slide_id, step_no, mp3_path))
            if not text:
                continue
            if mp3_path.is_file() and mp3_path.stat().st_size > 512 and not overwrite:
                print(f"[{idx}/{total}] Reusing existing {mp3_path.name}")
                continue
            chosen_voice = voice or _default_voice(backend, text)
            print(f"[{idx}/{total}] Synthesizing {mp3_path.name} ({backend}:{chosen_voice}) ...")
            if synth_fn is not None:
                synth_fn(text, mp3_path, chosen_voice, rate)
            elif backend == "macos":
                render_macos(text, mp3_path, chosen_voice, rate)
            elif backend == "edge":
                render_edge(text, mp3_path, chosen_voice)
            else:
                render_openai(text, mp3_path, chosen_voice)
    return produced


def synthesize_deck_voice(
    deck_root: Path,
    backend: str = "macos",
    voice: str = "",
    rate: int = 205,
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
    synthesize_files(narration, audio_dir, backend=backend, voice=voice, rate=rate, overwrite=overwrite, synth_fn=synth_fn)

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
                        help="auto = macOS say+ffmpeg if present, else edge-tts if installed")
    parser.add_argument("--voice", default="", help="Custom voice identifier")
    parser.add_argument("--rate", type=int, default=205, help="Speech rate for macOS say")
    parser.add_argument("--inline", action="store_true", help="Bundle MP3s into assets/js/voice-pack.js as offline data URIs")
    parser.add_argument("--overwrite", action="store_true", help="Re-render existing MP3 files")
    args = parser.parse_args()

    if args.root:
        res = synthesize_deck_voice(
            args.root, backend=args.backend, voice=args.voice, rate=args.rate,
            overwrite=args.overwrite, inline=args.inline,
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
            overwrite=args.overwrite, inline=args.inline,
        )
        mode = "inline voice-pack.js" if res["inline"] else "assets/audio/*.mp3"
        print(f"[OK] Synthesized {res['steps']} voiceover steps ({mode}) and automatically updated {res['timeline']}.")
        return

    narration = json.loads(in_path.read_text(encoding="utf-8"))
    synthesize_files(narration, out_dir, backend=args.backend, voice=args.voice, rate=args.rate, overwrite=args.overwrite)
    print("[OK] Audio synthesis complete. Run build_timeline.py to update exact durations.")


if __name__ == "__main__":
    try:
        main()
    except (RuntimeError, OSError, ValueError, subprocess.CalledProcessError) as exc:
        print(f"[ERROR] {exc}", file=sys.stderr)
        raise SystemExit(1)
