#!/usr/bin/env python3
"""Unified CineVeritas CLI: playbooks, source profiling, contract linting, building, voiceover, and auditing."""
from __future__ import annotations

import argparse
import json
from pathlib import Path
import shutil
import statistics
import subprocess
import sys
import tempfile

SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

REPO_ROOT = SCRIPT_DIR.parent


def _check_source_checkout() -> None:
    """CineVeritas reads resources/ and playbooks/ from a source checkout.

    A regular (non-editable) wheel install only ships the Python modules, so fail
    early with an actionable message instead of a confusing FileNotFoundError.
    """
    if sys.version_info < (3, 10):
        raise SystemExit(f"[ERROR] CineVeritas requires Python 3.10+ (found {sys.version.split()[0]}).")
    missing = [name for name in ("resources", "playbooks") if not (REPO_ROOT / name).is_dir()]
    if missing:
        raise SystemExit(
            "[ERROR] CineVeritas runtime assets not found (" + ", ".join(missing) + ").\n"
            "        Run from a cloned repository: `python3 scripts/cineveritas_cli.py ...`,\n"
            "        or install in editable mode from the clone: `pip install -e .`"
        )


_check_source_checkout()

from build_deck import compile_plan, require, write_deck
from deck_evidence import _is_missing, _number, read_source
from deck_playbooks import list_playbooks, scaffold_playbook
from deck_styles import STYLE_OPTIONS
from render_voice import synthesize_deck_voice


def _cmd_playbooks(args: argparse.Namespace) -> int:
    packs = list_playbooks(args.playbooks_dir)
    if args.json:
        print(json.dumps(packs, ensure_ascii=False, indent=2))
        return 0
    if not packs:
        print("No playbooks found.")
        return 0
    print(f"=== CineVeritas Playbook Registry ({len(packs)} packs) ===")
    for p in packs:
        surfaces = "/".join(p["surfaces"])
        lo, hi = p["slideRange"]
        print(f"• {p['id']} [{p['recommendedStyle']} · {surfaces} · {lo}–{hi} slides]")
        print(f"  {p['titleZh']} ({p['title']})")
        print(f"  {p['summary']}")
    return 0


def _cmd_inspect(args: argparse.Namespace) -> int:
    rows = read_source(args.path, {"records": args.records, "table": args.table})
    fields = list(dict.fromkeys(field for row in rows for field in row))
    numeric_summary = {}
    for field in fields:
        nums = []
        ok = True
        for row in rows:
            val = row.get(field)
            if _is_missing(val):
                continue
            try:
                nums.append(float(_number(val)))
            except ValueError:
                ok = False
                break
        if ok and nums:
            ordered = sorted(nums)
            p50 = statistics.median(ordered)
            p90_idx = min(len(ordered) - 1, int(round(0.9 * (len(ordered) - 1))))
            numeric_summary[field] = {
                "min": round(ordered[0], 4),
                "p50": round(p50, 4),
                "mean": round(statistics.mean(ordered), 4),
                "p90": round(ordered[p90_idx], 4),
                "max": round(ordered[-1], 4),
            }
    profile = {
        "rows": len(rows),
        "fields": fields,
        "nonempty": {field: sum(not _is_missing(row.get(field)) for row in rows) for field in fields},
        "numeric": numeric_summary,
        "sample": rows[:3],
    }
    print(json.dumps(profile, ensure_ascii=False, indent=2, allow_nan=False))
    return 0


def _cmd_lint(args: argparse.Namespace) -> int:
    plan_path = args.plan.resolve()
    raw = json.loads(plan_path.read_text(encoding="utf-8"))
    speech = getattr(args, "speech", False)
    if args.playbook or speech:
        patched_meta = {**raw.get("meta", {})}
        if args.playbook:
            patched_meta["playbook"] = args.playbook
        if speech:
            patched_meta["speech"] = True
        raw = {**raw, "meta": patched_meta}
    compiled, proof = compile_plan(raw, plan_path.parent, args.style, playbooks_dir=args.playbooks_dir)
    pb = compiled["meta"].get("playbook")
    pb_note = f" · playbook={pb}" if pb else ""
    print(f"[OK] Plan valid: {len(compiled['slides'])} slides, {len(proof['metrics'])} verified metrics, "
          f"style={compiled['meta']['style']}{pb_note}")
    return 0


def _cmd_build(args: argparse.Namespace) -> int:
    plan_path = args.plan.resolve()
    require(not args.out.is_symlink(), "Output must be a real directory, not a symlink")
    output = args.out.resolve()
    if not args.overwrite:
        require(not output.exists() or (output.is_dir() and not any(output.iterdir())),
                "Output must be new or empty (pass --overwrite to replace an existing build)")
    else:
        require(not output.exists() or output.is_dir(), "Output path exists and is not a directory")
    raw = json.loads(plan_path.read_text(encoding="utf-8"))
    speech = getattr(args, "speech", False)
    if args.playbook or speech:
        patched_meta = {**raw.get("meta", {})}
        if args.playbook:
            patched_meta["playbook"] = args.playbook
        if speech:
            patched_meta["speech"] = True
        raw = {**raw, "meta": patched_meta}
    compiled, proof = compile_plan(raw, plan_path.parent, args.style, playbooks_dir=args.playbooks_dir)
    output.parent.mkdir(parents=True, exist_ok=True)
    resources = SCRIPT_DIR.parent / "resources"
    with tempfile.TemporaryDirectory(prefix=".cineveritas-", dir=output.parent) as scratch:
        deliverable = Path(scratch) / "deck"
        write_deck(deliverable, compiled, proof, resources, plan_dir=plan_path.parent)
        if args.overwrite and output.exists():
            shutil.rmtree(output)
        deliverable.rename(output)
    pb = compiled["meta"].get("playbook")
    pb_note = f" ({pb})" if pb else ""
    print(f"[OK] Built {len(compiled['slides'])} slides in {compiled['meta']['style']} style{pb_note} "
          f"with {len(proof['metrics'])} verified metrics: {output / 'index.html'}")
    return 0


def _cmd_audit(args: argparse.Namespace) -> int:
    cmd = [sys.executable, "-B", str(SCRIPT_DIR / "audit_deck.py"), "--root", str(args.root)]
    if args.require_license:
        cmd.append("--require-license")
    if args.require_mp3:
        cmd.append("--require-mp3")
    completed = subprocess.run(cmd, check=False)
    return completed.returncode


def _cmd_voice(args: argparse.Namespace) -> int:
    res = synthesize_deck_voice(
        args.root,
        backend=args.backend,
        voice=args.voice,
        rate=args.rate,
        edge_rate=args.edge_rate,
        overwrite=args.overwrite,
        inline=args.inline,
    )
    mode = "inline voice-pack.js" if res["inline"] else "assets/audio/*.mp3"
    print(f"[OK] Synthesized {res['steps']} voiceover steps ({mode}) and updated {res['timeline']}.")
    return 0


def _cmd_create_playbook(args: argparse.Namespace) -> int:
    created = scaffold_playbook(args.id, args.out, title=args.title, root=args.playbooks_dir)
    print(f"[OK] Scaffolded Playbook Pack: {created}")
    return 0


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(prog="cineveritas", description=__doc__)
    parser.add_argument("--playbooks-dir", type=Path, help="Optional custom playbooks root directory")
    sub = parser.add_subparsers(dest="command", required=True)

    p_list = sub.add_parser("playbooks", help="List available Playbook Packs")
    p_list.add_argument("--json", action="store_true", help="Emit JSON output")
    p_list.set_defaults(func=_cmd_playbooks)

    p_insp = sub.add_parser("inspect", help="Profile a CSV, TSV, JSON, or Markdown data table")
    p_insp.add_argument("path", type=Path)
    p_insp.add_argument("--records", help="Top-level JSON array key")
    p_insp.add_argument("--table", type=int, default=1, help="1-based Markdown pipe table index")
    p_insp.set_defaults(func=_cmd_inspect)

    p_lint = sub.add_parser("lint", help="Validate deck-plan.json evidence and playbook contract")
    p_lint.add_argument("--plan", required=True, type=Path)
    p_lint.add_argument("--style", choices=STYLE_OPTIONS)
    p_lint.add_argument("--playbook", help="Validate against a specific Playbook Pack ID")
    p_lint.add_argument("--speech", action="store_true", help="Enable zero-file browser Web Speech TTS fallback")
    p_lint.set_defaults(func=_cmd_lint)

    p_build = sub.add_parser("build", help="Compile a deck-plan.json into an offline HTML deck")
    p_build.add_argument("--plan", required=True, type=Path)
    p_build.add_argument("--out", required=True, type=Path)
    p_build.add_argument("--style", choices=STYLE_OPTIONS)
    p_build.add_argument("--playbook", help="Enforce a specific Playbook Pack contract")
    p_build.add_argument("--speech", action="store_true", help="Enable zero-file browser Web Speech TTS fallback")
    p_build.add_argument("--overwrite", action="store_true", help="Atomically replace an existing output directory")
    p_build.set_defaults(func=_cmd_build)

    p_voice = sub.add_parser("voice", help="Synthesize offline MP3 or inline voice-pack narration for a compiled deck")
    p_voice.add_argument("--root", required=True, type=Path, help="Compiled deck root directory")
    p_voice.add_argument("--backend", choices=["auto", "macos", "edge", "openai"], default="auto",
                         help="auto = edge-tts neural if installed, else macOS say+ffmpeg (openai is never auto-selected)")
    p_voice.add_argument("--voice", default="", help="Optional voice ID (auto-selects CJK/EN executive voice if omitted)")
    p_voice.add_argument("--rate", type=int, default=185, help="Speech rate WPM for macOS say (default: 185)")
    p_voice.add_argument("--edge-rate", default="+0%", help="Prosody rate offset for edge-tts (default: +0%%)")
    p_voice.add_argument("--inline", action="store_true", help="Embed audio into assets/js/voice-pack.js as offline data URIs")
    p_voice.add_argument("--overwrite", action="store_true", help="Re-synthesize existing audio files")
    p_voice.set_defaults(func=_cmd_voice)

    p_audit = sub.add_parser("audit", help="Run offline zero-CORS, license, and timeline audit")
    p_audit.add_argument("--root", required=True, type=Path)
    p_audit.add_argument("--require-license", action="store_true")
    p_audit.add_argument("--require-mp3", action="store_true")
    p_audit.set_defaults(func=_cmd_audit)

    p_new = sub.add_parser("create-playbook", help="Scaffold a new Playbook Pack for community contribution")
    p_new.add_argument("id", help="Lowercase kebab-case playbook ID")
    p_new.add_argument("--out", type=Path, help="Optional target directory")
    p_new.add_argument("--title", help="Human-readable playbook title")
    p_new.set_defaults(func=_cmd_create_playbook)

    args = parser.parse_args(argv)
    try:
        return args.func(args)
    except (OSError, ValueError, RuntimeError, subprocess.CalledProcessError) as exc:
        print(f"[ERROR] {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    raise SystemExit(main())
