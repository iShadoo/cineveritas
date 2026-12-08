#!/usr/bin/env python3
"""Refresh the bundled runtime and offline timeline of each static showcase."""

import argparse
import json
import re
from pathlib import Path

from build_timeline import compile_js
from init_deck import split_runtime


SHOWCASES = ("ai-agent-audit", "omnichannel-retail-review", "saas-quickstart")
EN_TIMELINE_RE = re.compile(
    r"(?:  function makeCue\([\s\S]*?\n  \}\n\n)?  window\.VOICE_TIMELINE = \{[\s\S]*?\n  \};(?=\n\n  function setupEnglishDom\(\))"
)


def _clean_entries(entries):
    return {
        slide: [{k: v for k, v in cue.items() if k != "audio"} for cue in cues]
        for slide, cues in entries.items()
    }


def _indent_timeline_block(timeline_js):
    lines = timeline_js.strip().splitlines()
    if lines and lines[0].startswith("/*"):
        lines = lines[1:]
    return "\n".join("  " + ln if ln else "" for ln in lines)


def showcase_files(root, names=SHOWCASES):
    resources = root / "resources"
    core, composer, player = split_runtime((resources / "runtime-engine.js").read_text(encoding="utf-8"))
    shared = {
        "LICENSE": (root / "LICENSE").read_bytes(),
        "assets/css/stage.css": (resources / "cinema-stage.css").read_bytes(),
        "assets/js/core.js": (core + "\n" + composer).encode("utf-8"),
        "assets/js/player.js": player.encode("utf-8"),
        "assets/js/plots.js": (resources / "plot-kit.js").read_bytes(),
        "assets/js/cosmos.js": (resources / "data-galaxy.js").read_bytes(),
    }
    files = {}
    for name in names:
        deck = root / "examples" / name
        entries = json.loads((deck / "tools/narration.json").read_text(encoding="utf-8"))
        timeline = compile_js(_clean_entries(entries), deck / "assets/audio", "assets/audio", 4.2)
        for relative, payload in shared.items():
            files[deck / relative] = payload
        files[deck / "assets/js/timeline.js"] = timeline.encode("utf-8")

        en_narration_path = deck / "tools/narration.en.json"
        en_pack_path = deck / "assets/js/en-pack.js"
        if en_narration_path.is_file() and en_pack_path.is_file():
            en_entries = json.loads(en_narration_path.read_text(encoding="utf-8"))
            en_timeline = compile_js(_clean_entries(en_entries), deck / "assets/audio/en", "assets/audio/en", 4.2)
            en_block = _indent_timeline_block(en_timeline)
            raw_pack = en_pack_path.read_text(encoding="utf-8")
            if not EN_TIMELINE_RE.search(raw_pack):
                raise ValueError(f"Could not locate VOICE_TIMELINE block in {en_pack_path}")
            updated_pack = EN_TIMELINE_RE.sub(lambda _: en_block, raw_pack, count=1)
            files[en_pack_path] = updated_pack.encode("utf-8")
    return files


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Verify the checked-in copies without changing them")
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    files = showcase_files(root)
    stale = [path for path, payload in files.items() if not path.is_file() or path.read_bytes() != payload]
    if args.check and stale:
        for path in stale:
            print(f"[ERROR] Stale showcase file: {path.relative_to(root)}")
        return 1
    for path in stale:
        path.write_bytes(files[path])
    print(f"[OK] Verified {len(files)} runtime, license and timeline files across {len(SHOWCASES)} showcases.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
