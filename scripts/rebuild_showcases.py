#!/usr/bin/env python3
"""Refresh the bundled runtime and offline timeline of each static showcase."""

import argparse
import json
from pathlib import Path

from build_timeline import compile_js
from init_deck import split_runtime


SHOWCASES = ("ai-agent-audit", "omnichannel-retail-review", "saas-quickstart")


def showcase_files(root, names=SHOWCASES):
    resources = root / "resources"
    core, composer, player = split_runtime((resources / "runtime-engine.js").read_text(encoding="utf-8"))
    shared = {
        "LICENSE": (root / "LICENSE").read_bytes(),
        "assets/css/stage.css": (resources / "cinema-stage.css").read_bytes(),
        "assets/js/core.js": (core + "\n" + composer).encode("utf-8"),
        "assets/js/player.js": player.encode("utf-8"),
        "assets/js/plots.js": (resources / "plot-kit.js").read_bytes(),
        "assets/js/cosmos.js": (resources / "orbital-stage.js").read_bytes(),
    }
    files = {}
    for name in names:
        deck = root / "examples" / name
        entries = json.loads((deck / "tools/narration.json").read_text(encoding="utf-8"))
        # These public fixtures ship timed captions without packaged recordings.
        captions = {slide: [{**cue, "audio": None} for cue in cues] for slide, cues in entries.items()}
        timeline = compile_js(captions, deck / "assets/audio", "assets/audio", 4.2)
        for relative, payload in shared.items():
            files[deck / relative] = payload
        files[deck / "assets/js/timeline.js"] = timeline.encode("utf-8")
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
