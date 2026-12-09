#!/usr/bin/env python3
"""
Cinematic Data Deck — Clean-Room Pre-Delivery Quality & Compliance Auditor (MIT)
Verifies file:// offline compatibility, JS syntax, slide-to-timeline parity,
Assertion-Evidence headline highlights, and single-line subtitle bounds.
"""
from __future__ import annotations

import argparse
import json
import re
import shutil
import subprocess
import sys
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import unquote, urlsplit

LEAD_DELAY_MS = 200
POST_GAP_MS = 320
MIN_STEP_MS = 2800
BEAM_MS = 440


class EntryAssets(HTMLParser):
    def __init__(self):
        super().__init__()
        self.references = []
        self.module = False

    def handle_starttag(self, tag, attributes):
        attrs = dict(attributes)
        if tag == "script":
            self.module |= (attrs.get("type") or "").strip().lower() == "module"
        if tag == "link" and "stylesheet" in (attrs.get("rel") or "").lower().split():
            self.references.append((tag, attrs.get("href")))
        elif tag in ("script", "img", "audio", "video", "source") and attrs.get("src"):
            self.references.append((tag, attrs["src"]))


def verify_offline_safety(deck_root: Path, js_dir: Path, issues: list[str]) -> bool:
    declares_cineveritas_mit = False
    entry = deck_root / "index.html"
    if not entry.is_file():
        issues.append(f"Missing index.html at {entry}")
    else:
        entry_html = entry.read_text(encoding="utf-8")
        assets = EntryAssets()
        assets.feed(entry_html)
        if assets.module:
            issues.append("index.html contains type='module', violating file:// zero-CORS portability")
        if re.search(r"\.cd-launch-manual\b[\s\S]{0,160}\.click\s*\(", entry_html) or "brief-note" in entry_html:
            issues.append(
                "index.html contains unauthorized post-build DOM tampering "
                "(e.g., auto-clicking launch gate or injecting .brief-note); deliver authentic compiled output"
            )
        scripts = []
        for tag, target in assets.references:
            if not target:
                issues.append(f"Missing {tag} asset path in index.html")
                continue
            url = urlsplit(target)
            if url.scheme == "data" and tag in {"img", "audio", "video", "source"}:
                continue
            if url.scheme or url.netloc or url.path.startswith("/"):
                issues.append(f"Non-portable asset URL in index.html: {target}")
                continue
            asset = (deck_root / unquote(url.path)).resolve()
            if not asset.is_relative_to(deck_root) or not asset.is_file():
                issues.append(f"Missing or out-of-package asset in index.html: {target}")
                continue
            if tag == "script" and asset.is_relative_to(js_dir):
                scripts.append(asset.relative_to(js_dir).as_posix())
        script_order = ["data.js", "data-extra.js", "timeline.js", "core.js", "plots.js", "cosmos.js", "slides.js", "player.js"]
        required = set(script_order)
        if [name for name in scripts if name in required] != script_order:
            issues.append("Missing, duplicated or out-of-order core scripts in index.html")
        data_file = js_dir / "data.js"
        if data_file.is_file():
            data = data_file.read_text(encoding="utf-8")
            marker = re.search(r"^window\.DECK_DATA =\s*\{", data, re.M)
            if marker:
                try:
                    metadata, _ = json.JSONDecoder().raw_decode(data[marker.end() - 1:])
                except ValueError:
                    metadata = None  # Legacy author-written script rather than JSON.
                declares_cineveritas_mit = bool(metadata and metadata.get("cineveritasLicense") == "MIT")
                if metadata and (metadata.get("galaxy") or {}).get("brand"):
                    logo_scripts = ["vendor/three.min.js", "galaxy-logo.js", "cosmos.js"]
                    if [name for name in scripts if name in logo_scripts] != logo_scripts:
                        issues.append("Missing or out-of-order local 3D galaxy scripts")
        if "vendor/three.min.js" in scripts or "galaxy-logo.js" in scripts:
            notice = js_dir / "vendor/three-LICENSE.txt"
            expected = Path(__file__).resolve().parents[1] / "resources/vendor/three-LICENSE.txt"
            if notice.is_symlink() or not notice.is_file():
                issues.append("Missing license for bundled Three.js")
            elif notice.read_bytes() != expected.read_bytes():
                issues.append("Bundled Three.js license differs from the repository's full notice")

    node_exe = shutil.which("node")
    if not node_exe:
        print("[INFO] JavaScript syntax check skipped (Node.js unavailable)")
    for js_file in sorted(js_dir.glob("*.js")):
        src = js_file.read_text(encoding="utf-8")
        if re.search(r"\bfetch\s*\(", src):
            issues.append(f"{js_file.name} invokes fetch(), which fails on file:// URLs")
        if node_exe:
            chk = subprocess.run([node_exe, "--check", str(js_file)], capture_output=True, text=True, check=False)
            if chk.returncode != 0:
                issues.append(f"Syntax error in {js_file.name}:\n{chk.stderr.strip()}")
    return declares_cineveritas_mit


def license_issue(deck_root: Path) -> str | None:
    notice = deck_root / "LICENSE"
    if notice.is_symlink() or not notice.is_file():
        return "Missing packaged root LICENSE with the CineVeritas MIT notice"
    try:
        actual = " ".join(notice.read_text(encoding="utf-8").split())
    except (OSError, UnicodeError):
        return "Unreadable root LICENSE with the CineVeritas MIT notice"
    expected = " ".join((Path(__file__).resolve().parents[1] / "LICENSE").read_text(encoding="utf-8").split())
    if f" {expected} " not in f" {actual} ":
        return "Root LICENSE is missing the complete CineVeritas MIT notice"
    return None


def extract_slides(js_dir: Path) -> list[dict]:
    data = (js_dir / "data.js").read_text(encoding="utf-8") if (js_dir / "data.js").is_file() else ""
    marker = "window.DECK_PLAN = "
    if marker in data:
        payload, _ = json.JSONDecoder().raw_decode(data.split(marker, 1)[1].lstrip())
        return [{"id": s["id"], "kind": "addChapter" if s.get("kind") == "chapter" else "plan",
                 "beam": s.get("kind") == "chapter", "file": "data.js", "expected": len(s["steps"])}
                for s in payload["slides"]]

    found: list[dict] = []
    for sf in sorted(js_dir.glob("slides*.js")):
        content = sf.read_text(encoding="utf-8")
        pattern = r"SlideComposer\.(addChapter|register)\(\{\s*id:\s*[\"']([^\"']+)[\"']"
        for match in re.finditer(pattern, content):
            kind, sid = match.groups()
            window_txt = content[match.start():match.start() + 950]
            has_beam = (kind == "addChapter") or bool(re.search(r"beam:\s*true", window_txt[:260]))
            title_hit = re.search(r"title:\s*[\"']([^\"']+)[\"']", window_txt)
            holds = re.search(r"\bholds\s*:\s*\[(\s*\d+(?:\s*,\s*\d+)*\s*,?\s*)\]", window_txt[:500])
            found.append({
                "id": sid,
                "kind": kind,
                "beam": has_beam,
                "title": title_hit.group(1) if title_hit else "",
                "file": sf.name,
                "expected": 1 if kind == "addChapter" else len(re.findall(r"\d+", holds.group(1))) if holds else None,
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
            segs = json.loads(s_hit.group(1)) if s_hit else []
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
    parser.add_argument("--require-license", action="store_true", help="Require the full CineVeritas MIT notice even in older decks")
    args = parser.parse_args()

    deck_root = Path(args.root).resolve()
    js_dir = deck_root / "assets/js"
    timeline_file = js_dir / "timeline.js"
    if not js_dir.is_dir() or not timeline_file.is_file():
        print(f"[ERROR] Missing assets/js or timeline.js under {deck_root}")
        return 1

    errors: list[str] = []
    warnings: list[str] = []
    declares_cineveritas_mit = verify_offline_safety(deck_root, js_dir, errors)
    notice_issue = license_issue(deck_root)
    if notice_issue:
        (errors if declares_cineveritas_mit or args.require_license else warnings).append(notice_issue)

    try:
        slides = extract_slides(js_dir)
        timeline = extract_timeline(timeline_file)
    except (ValueError, TypeError, KeyError) as exc:
        print(f"[ERROR] Invalid scene or timeline metadata: {exc}")
        return 1
    if not slides:
        errors.append("No generated deck plan or legacy slide registrations found")

    slide_ids = {s["id"] for s in slides}
    if len(slide_ids) != len(slides):
        errors.append("Duplicate slide IDs")
    for s in slides:
        sid = s["id"]
        if sid not in timeline:
            errors.append(f"Slide '{sid}' ({s['file']}) is missing from timeline.js")
        elif s["expected"] is not None and len(timeline[sid]) != s["expected"]:
            errors.append(f"Slide '{sid}' expects {s['expected']} steps, timeline has {len(timeline[sid])}")
        if s["kind"] == "register" and sid not in ("home", "finale") and s["title"] and "<em>" not in s["title"]:
            warnings.append(f"Slide '{sid}' title lacks <em> contrast highlight: {s['title']}")

    for tid in timeline:
        if tid not in slide_ids:
            errors.append(f"Orphaned timeline entry not mounted in slides: '{tid}'")

    runtime_ms = 0.0
    step_count = 0
    unbaked_mp3 = 0
    overflow_clauses: list[str] = []

    voice_pack_keys: set[str] = set()
    voice_pack_file = js_dir / "voice-pack.js"
    if voice_pack_file.is_file():
        vp_raw = voice_pack_file.read_text(encoding="utf-8")
        vp_hit = re.search(r"window\.VOICE_PACK\s*=\s*\{", vp_raw)
        if vp_hit:
            try:
                vp_obj, _ = json.JSONDecoder().raw_decode(vp_raw[vp_hit.end() - 1:])
                voice_pack_keys = {k for k, v in vp_obj.items() if isinstance(v, str) and v.startswith("data:audio/") and len(v) > 128}
            except ValueError:
                errors.append("Malformed JSON payload in assets/js/voice-pack.js")

    for s in slides:
        cues = timeline.get(s["id"], [])
        step_count += len(cues)
        for idx, cue in enumerate(cues, start=1):
            floor_ms = cue["hold"] or MIN_STEP_MS
            runtime_ms += max(LEAD_DELAY_MS + cue["dur"] * 1000.0 + POST_GAP_MS, floor_ms)
            audio_ref = cue["audio"]
            has_audio = False
            if isinstance(audio_ref, str) and audio_ref.startswith("voice-pack:"):
                vp_key = audio_ref.split(":", 1)[1]
                if vp_key in voice_pack_keys:
                    has_audio = True
                else:
                    errors.append(f"Missing inline voice-pack key: {audio_ref}")
            elif audio_ref:
                f_audio = deck_root / audio_ref
                if not f_audio.resolve().is_relative_to(deck_root):
                    errors.append(f"Out-of-package audio: {audio_ref}")
                elif f_audio.is_file() and f_audio.stat().st_size > 512:
                    has_audio = True
            if not has_audio:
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
        note = f"{unbaked_mp3}/{step_count} steps have no packaged MP3 (use the configured subtitle/voice fallback)"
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
    print("[PASS] Static asset and timeline checks passed. Verify actual slide playback in the browser.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
