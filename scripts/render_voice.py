#!/usr/bin/env python3
"""
Cinematic Data Deck — Clean-Room Multi-Backend Voiceover Synthesizer (MIT)
Pre-renders static MP3 files from tools/narration.json using macOS say, Edge-TTS, or OpenAI TTS.
"""
import argparse
import json
import os
import subprocess
import tempfile
import urllib.request
from pathlib import Path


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


def main() -> None:
    parser = argparse.ArgumentParser(description="Batch-synthesize MP3 narration files")
    parser.add_argument("--input", required=True, help="Path to tools/narration.json")
    parser.add_argument("--audio-dir", required=True, help="Output assets/audio directory")
    parser.add_argument("--backend", choices=["macos", "edge", "openai"], default="macos")
    parser.add_argument("--voice", default="", help="Custom voice identifier")
    parser.add_argument("--rate", type=int, default=205, help="Speech rate for macOS say")
    parser.add_argument("--overwrite", action="store_true", help="Re-render existing MP3 files")
    args = parser.parse_args()

    narration = json.loads(Path(args.input).read_text(encoding="utf-8"))
    out_dir = Path(args.audio_dir).resolve()
    out_dir.mkdir(parents=True, exist_ok=True)

    total = sum(len(v) for v in narration.values())
    idx = 0
    for slide_id, steps in narration.items():
        for step_no, item in enumerate(steps, start=1):
            idx += 1
            mp3_path = out_dir / f"{slide_id}-{step_no}.mp3"
            if mp3_path.is_file() and mp3_path.stat().st_size > 1024 and not args.overwrite:
                print(f"[{idx}/{total}] Skipping existing {mp3_path.name}")
                continue
            print(f"[{idx}/{total}] Synthesizing {mp3_path.name} ...")
            if args.backend == "macos":
                render_macos(item["text"], mp3_path, args.voice or "Tingting", args.rate)
            elif args.backend == "edge":
                render_edge(item["text"], mp3_path, args.voice or "zh-CN-YunxiNeural")
            else:
                render_openai(item["text"], mp3_path, args.voice or "onyx")

    print("[OK] Audio synthesis complete. Re-run build_timeline.py to update exact durations.")


if __name__ == "__main__":
    main()
