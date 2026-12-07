#!/usr/bin/env python3
"""Stage the reviewed CineVeritas showcase files for GitHub Pages."""

import argparse
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile


PUBLIC_FILES = (
    "index.html",
    "LICENSE",
    "assets/previews/ai-analytics-en.jpg",
    "assets/previews/ai-analytics.jpg",
    "assets/previews/retail-showcase-en.jpg",
    "assets/previews/retail-showcase.jpg",
    "assets/previews/saas-showcase.jpg",
)
DECK_FILES = (
    "index.html",
    "assets/css/stage.css",
    "assets/css/custom.css",
    "assets/js/data.js",
    "assets/js/data-extra.js",
    "assets/js/timeline.js",
    "assets/js/core.js",
    "assets/js/plots.js",
    "assets/js/cosmos.js",
    "assets/js/slides.js",
    "assets/js/player.js",
)
STATIC_DEMOS = {
    "examples/ai-agent-audit": ("assets/js/en-pack.js",),
    "examples/omnichannel-retail-review": ("assets/js/en-pack.js",),
    "examples/saas-quickstart": (),
}
LOGISTICS_DEMO = "examples/galaxy-logistics"
LOGISTICS_SOURCES = {"weekly": "parcels.csv", "daily": "daily-parcels.csv"}
LOGISTICS_FILES = DECK_FILES + (
    "LICENSE",
    "assets/js/galaxy-logo.js",
    "assets/js/vendor/three.min.js",
    "assets/js/vendor/three-LICENSE.txt",
)


def approved_file(root, relative):
    path = root
    for part in Path(relative).parts:
        path /= part
        if path.is_symlink():
            raise ValueError(f"Approved Pages file must not use a symlink: {relative}")
    if not path.is_file():
        raise ValueError(f"Missing approved Pages file: {relative}")
    return path


def build_logistics(root, output):
    plan = approved_file(root, f"{LOGISTICS_DEMO}/deck-plan.json")
    for name in LOGISTICS_SOURCES.values():
        approved_file(root, f"{LOGISTICS_DEMO}/{name}")
    approved_file(root, f"{LOGISTICS_DEMO}/logo.svg")
    spec = json.loads(plan.read_text(encoding="utf-8"))
    try:
        source_paths = {name: source["path"] for name, source in spec["sources"].items()}
        brand_path = spec["galaxy"]["brand"]["path"]
    except (KeyError, AttributeError, TypeError) as exc:
        raise ValueError("The Pages logistics plan must use the approved CSV and SVG") from exc
    if source_paths != LOGISTICS_SOURCES or brand_path != "logo.svg":
        raise ValueError("The Pages logistics plan must use the approved CSV and SVG")

    builder = approved_file(root, "scripts/build_deck.py")
    subprocess.run([sys.executable, "-B", str(builder), "--plan", str(plan), "--out", str(output)], check=True)


def stage_pages(root, output):
    if output.is_symlink() or (output.exists() and (not output.is_dir() or any(output.iterdir()))):
        raise ValueError("Pages output must be a new or empty real directory")

    manifest = {path: approved_file(root, path) for path in PUBLIC_FILES}
    for demo, extra_files in STATIC_DEMOS.items():
        for name in DECK_FILES + extra_files:
            path = f"{demo}/{name}"
            manifest[path] = approved_file(root, path)
        name = f"{demo}/LICENSE"
        manifest[name] = approved_file(root, name)
        if manifest[name].read_bytes() != manifest["LICENSE"].read_bytes():
            raise ValueError(f"Invalid MIT notice in Pages showcase: {demo}")

    output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix=".cineveritas-pages-", dir=output.parent) as scratch:
        work = Path(scratch).resolve()
        generated = work / "logistics"
        build_logistics(root, generated)
        for name in LOGISTICS_FILES:
            manifest[f"{LOGISTICS_DEMO}/{name}"] = approved_file(generated, name)
        if manifest[f"{LOGISTICS_DEMO}/LICENSE"].read_bytes() != manifest["LICENSE"].read_bytes():
            raise ValueError("The generated logistics LICENSE must match the repository LICENSE")

        site = work / "site"
        for relative, source in manifest.items():
            target = site / relative
            target.parent.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(source, target)
        if output.exists():
            output.rmdir()
        site.rename(output)
    return len(manifest)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--out", type=Path, default=Path("_site"), help="New or empty Pages artifact directory")
    args = parser.parse_args()
    try:
        count = stage_pages(Path(__file__).resolve().parents[1], args.out.absolute())
    except (OSError, ValueError, subprocess.CalledProcessError) as exc:
        print(f"[ERROR] {exc}", file=sys.stderr)
        return 1
    print(f"[OK] Staged {count} approved files in {args.out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
