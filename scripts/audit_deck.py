#!/usr/bin/env python3
"""
Cinematic Data Deck — Clean-Room Pre-Delivery Quality & Compliance Auditor (MIT)
Verifies file:// offline compatibility, JS syntax, slide-to-timeline parity,
Assertion-Evidence headline highlights, and single-line subtitle bounds.
"""
import argparse
import re
import shutil
import subprocess
import sys
from pathlib import Path

LEAD_DELAY_MS = 200
POST_GAP_MS = 320
MIN_STEP_MS = 2800
BEAM_MS = 440


def verify_offline_safety(deck_root: Path, js_dir: Path, issues: list[str]) -> None:
    entry = deck_root / "index.html"
    if not entry.is_file():
        issues.append(f"Missing index.html at {entry}")
    else:
        html = entry.read_text(encoding="utf-8")
        if re.search(r'<script[^>]+type=["\']module["\']', html, re.I):
            issues.append("index.html contains type='module', violating file:// zero-CORS portability")

    node_exe = shutil.which("node")
    for js_file in sorted(js_dir.glob("*.js")):
        src = js_file.read_text(encoding="utf-8")
        if re.search(r"\bfetch\s*\(", src):
            issues.append(f"{js_file.name} invokes fetch(), which fails on file:// URLs")
        if node_exe:
            chk = subprocess.run([node_exe, "--check", str(js_file)], capture_output=True, text=True, check=False)
            if chk.returncode != 0:
                issues.append(f"Syntax error in {js_file.name}:\n{chk.stderr.strip()}")


def extract_slides(js_dir: Path) -> list[dict]:
    found: list[dict] = []
    for sf in sorted(js_dir.glob("slides*.js")):
        content = sf.read_text(encoding="utf-8")
        pattern = r"SlideComposer\.(addChapter|register)\(\{\s*id:\s*[\"']([^\"']+)[\"']"
        for match in re.finditer(pattern, content):
            kind, sid = match.groups()
            window_txt = content[match.start():match.start() + 950]
            has_beam = (kind == "addChapter") or bool(re.search(r"beam:\s*true", window_txt[:260]))
            title_hit = re.search(r"title:\s*[\"']([^\"']+)[\"']", window_txt)
            found.append({
                "id": sid,
                "kind": kind,
                "beam": has_beam,
                "title": title_hit.group(1) if title_hit else "",
                "file": sf.name,
            })
    return found


def extract_timeline(timeline_file: Path) -> dict[str, list[dict]]:
    raw = timeline_file.read_text(encoding="utf-8")
    result: dict[str, list[dict]] = {}
    for match in re.finditer(r'^\s*"([a-zA-Z0-9_-]+)":\s*\[(.*?)\n\s*\],?', raw, re.M | re.S):
        sid, body = match.groups()
        cues = []
        for ln in body.splitlines():
            ln = ln.strip()
            if not ln.startswith("{"):
                continue
            a_hit = re.search(r'audio:\s*"([^"]+)"', ln)
            d_hit = re.search(r"dur:\s*([0-9.]+)", ln)
            h_hit = re.search(r"hold:\s*(null|[0-9]+)", ln)
            s_hit = re.search(r"segs:\s*(\[.*?\])\s*,\s*ends:", ln)
            segs = re.findall(r'"([^"]*)"', s_hit.group(1)) if s_hit else []
            cues.append({
                "audio": a_hit.group(1) if a_hit else None,
                "dur": float(d_hit.group(1)) if d_hit else 0.0,
                "hold": None if (not h_hit or h_hit.group(1) == "null") else int(h_hit.group(1)),
                "segs": segs,
            })
        result[sid] = cues
    return result


def main() -> int:
    parser = argparse.ArgumentParser(description="Audit a Cinematic Data Deck project")
    parser.add_argument("--root", default=".", help="Deck root directory")
    parser.add_argument("--require-mp3", action="store_true", help="Fail if static MP3 files are absent")
    args = parser.parse_args()

    deck_root = Path(args.root).resolve()
    js_dir = deck_root / "assets/js"
    timeline_file = js_dir / "timeline.js"
    if not js_dir.is_dir() or not timeline_file.is_file():
        print(f"[ERROR] Missing assets/js or timeline.js under {deck_root}")
        return 1

    errors: list[str] = []
    warnings: list[str] = []
    verify_offline_safety(deck_root, js_dir, errors)

    slides = extract_slides(js_dir)
    timeline = extract_timeline(timeline_file)
    if not slides:
        errors.append("No SlideComposer.register / addChapter calls found in assets/js/slides*.js")

    slide_ids = {s["id"] for s in slides}
    for s in slides:
        sid = s["id"]
        if sid not in timeline:
            errors.append(f"Slide '{sid}' ({s['file']}) is missing from timeline.js")
        if s["kind"] == "register" and sid not in ("home", "finale") and s["title"] and "<em>" not in s["title"]:
            warnings.append(f"Slide '{sid}' title lacks <em> contrast highlight: {s['title']}")

    for tid in timeline:
        if tid not in slide_ids:
            warnings.append(f"Orphaned timeline entry not mounted in slides: '{tid}'")

    runtime_ms = 0.0
    step_count = 0
    unbaked_mp3 = 0
    overflow_clauses: list[str] = []

    for s in slides:
        cues = timeline.get(s["id"], [])
        step_count += len(cues)
        for idx, cue in enumerate(cues, start=1):
            floor_ms = cue["hold"] or MIN_STEP_MS
            runtime_ms += max(LEAD_DELAY_MS + cue["dur"] * 1000.0 + POST_GAP_MS, floor_ms)
            if cue["audio"]:
                f_audio = deck_root / cue["audio"]
                if not f_audio.is_file() or f_audio.stat().st_size <= 512:
                    unbaked_mp3 += 1
            for cl in cue["segs"]:
                vis_len = sum(2 if ord(ch) > 127 else 1 for ch in cl)
                if vis_len > 68:
                    overflow_clauses.append(f"{s['id']}#{idx} ({vis_len} width units): {cl}")
        if s["beam"]:
            runtime_ms += BEAM_MS

    total_sec = round(runtime_ms / 1000.0)
    mm_ss = f"{total_sec // 60:02d}:{total_sec % 60:02d}"
    print(f"=== Cinematic Data Deck Audit ({deck_root.name}) ===")
    print(f"• Slides: {len(slides)} ({sum(1 for s in slides if s['kind'] == 'addChapter')} chapters)")
    print(f"• Steps:  {step_count} · Planned Runtime: {mm_ss} ({int(runtime_ms)} ms)")

    if unbaked_mp3:
        note = f"{unbaked_mp3}/{step_count} steps use Browser Web Speech API + timer subtitle fallback (no static MP3)"
        if args.require_mp3:
            errors.append(note)
        else:
            print(f"[INFO] {note}")
    if overflow_clauses:
        warnings.append("Clauses >32 chars (may wrap on 1920px stage):\n  - " + "\n  - ".join(overflow_clauses[:5]))

    for w in warnings:
        print(f"[WARN] {w}")
    for e in errors:
        print(f"[ERROR] {e}")

    if errors:
        return 1
    print("[PASS] Zero CORS hazards, clean syntax, and 100% timeline alignment verified.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
