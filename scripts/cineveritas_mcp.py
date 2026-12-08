#!/usr/bin/env python3
"""
CineVeritas Zero-Dependency MCP Server (Model Context Protocol over stdio, MIT).
Exposes Playbook discovery, CSV/JSON/Markdown table profiling, deck-plan linting,
deterministic offline HTML deck compilation, Zero-CORS auditing, and voiceover
synthesis over standard JSON-RPC 2.0 stdio using only the Python 3.10+ stdlib.
"""
from __future__ import annotations

import argparse
import contextlib
import io
import json
import os
from pathlib import Path
import statistics
import subprocess
import sys
import tempfile
from typing import Any

SCRIPT_DIR = Path(__file__).resolve().parent
if str(SCRIPT_DIR) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIR))

from cineveritas_cli import REPO_ROOT, _check_source_checkout  # noqa: E402

_check_source_checkout()

from build_deck import compile_plan, require, write_deck  # noqa: E402
from deck_evidence import _is_missing, _number, read_source  # noqa: E402
from deck_playbooks import list_playbooks  # noqa: E402
from deck_styles import STYLE_OPTIONS  # noqa: E402
from render_voice import BACKEND_CHOICES, synthesize_deck_voice  # noqa: E402

SERVER_NAME = "cineveritas"
SERVER_VERSION = "3.0.0"
SUPPORTED_PROTOCOLS = ("2025-06-18", "2025-03-26", "2024-11-05")

SERVER_INSTRUCTIONS = (
    "CineVeritas compiles local CSV/TSV/JSON/Markdown data into zero-CORS offline (`file://`) "
    "HTML executive briefings where 100% of metrics are recomputed by Python stdlib. "
    "Workflow: (1) call `list_playbooks` (pass `playbook_id` to read its lens/arc rules) and "
    "read resource `cineveritas://schema/generation-plan` if authoring a new plan; "
    "(2) call `inspect_source` on raw tables; (3) write `deck-plan.json` without mental-mathing "
    "metrics; (4) call `lint_plan`, `build_deck`, and `audit_deck`."
)

RESOURCES: tuple[dict[str, str], ...] = (
    {
        "uri": "cineveritas://skill",
        "name": "CineVeritas Workflow Guide (SKILL.md)",
        "description": "End-to-end progressive-disclosure workflow for authoring zero-hallucination briefings.",
        "mimeType": "text/markdown",
        "relpath": "SKILL.md",
    },
    {
        "uri": "cineveritas://schema/generation-plan",
        "name": "Declarative Deck Plan Schema (generation-plan.md)",
        "description": "Complete JSON schema for sources, deterministic metric operators, checks, blocks, and timed actions.",
        "mimeType": "text/markdown",
        "relpath": "references/generation-plan.md",
    },
    {
        "uri": "cineveritas://schema/visual-components",
        "name": "Visual Primitives Reference (visual-components.md)",
        "description": "Configuration reference for 3D galaxy, waterfall, line, morph bar, rank, 2x2 quadrant, bridge, options, and drill-down ledger.",
        "mimeType": "text/markdown",
        "relpath": "references/visual-components.md",
    },
    {
        "uri": "cineveritas://playbooks/domain-adapters",
        "name": "Industry Domain Adapters (DOMAIN_ADAPTERS.md)",
        "description": "Denominator hygiene and 2x2 axis pairings for Engineering, Retail, SaaS, FinTech, and Supply Chain.",
        "mimeType": "text/markdown",
        "relpath": "playbooks/DOMAIN_ADAPTERS.md",
    },
)

TOOLS: tuple[dict[str, Any], ...] = (
    {
        "name": "list_playbooks",
        "description": (
            "List CineVeritas's 6 built-in executive Playbook Packs, or fetch the full "
            "manifest, analytical lens, and narrative arc of one specific playbook."
        ),
        "inputSchema": {
            "type": "object",
            "properties": {
                "playbook_id": {
                    "type": "string",
                    "description": "Optional Playbook ID (e.g. 'panoramic-searchlight', 'quadrant-governance', 'fpa-variance-bridge') to load its detailed lens.md and arc.md.",
                }
            },
            "additionalProperties": False,
        },
        "annotations": {
            "title": "List or Read Playbook Packs",
            "readOnlyHint": True,
            "destructiveHint": False,
            "idempotentHint": True,
            "openWorldHint": False,
        },
    },
    {
        "name": "inspect_source",
        "description": (
            "Profile a local CSV, TSV, JSON, or Markdown pipe table: returns row count, "
            "field names, non-empty counts, numeric distribution (min, P50, mean, P90, max), and 3 sample rows."
        ),
        "inputSchema": {
            "type": "object",
            "properties": {
                "path": {"type": "string", "description": "Path to the local CSV, TSV, JSON, or Markdown file."},
                "records": {"type": "string", "description": "Optional top-level array key when reading a JSON object."},
                "table": {"type": "integer", "minimum": 1, "default": 1, "description": "1-based Markdown table index."},
            },
            "required": ["path"],
            "additionalProperties": False,
        },
        "annotations": {
            "title": "Inspect Local Data Table",
            "readOnlyHint": True,
            "destructiveHint": False,
            "idempotentHint": True,
            "openWorldHint": False,
        },
    },
    {
        "name": "lint_plan",
        "description": (
            "Validate a deck-plan.json against its local source tables and Playbook contract: "
            "recomputes all metrics, verifies assertions/checks, and checks path safety without writing files."
        ),
        "inputSchema": {
            "type": "object",
            "properties": {
                "plan": {"type": "string", "description": "Path to deck-plan.json."},
                "style": {"type": "string", "enum": list(STYLE_OPTIONS), "description": "Optional presentation style override."},
                "playbook": {"type": "string", "description": "Optional Playbook Pack ID to enforce."},
            },
            "required": ["plan"],
            "additionalProperties": False,
        },
        "annotations": {
            "title": "Lint Declarative Deck Plan",
            "readOnlyHint": True,
            "destructiveHint": False,
            "idempotentHint": True,
            "openWorldHint": False,
        },
    },
    {
        "name": "build_deck",
        "description": (
            "Deterministically compile a deck-plan.json into a standalone, file://-playable offline HTML "
            "briefing package with recomputed metrics and tools/evidence.json."
        ),
        "inputSchema": {
            "type": "object",
            "properties": {
                "plan": {"type": "string", "description": "Path to deck-plan.json."},
                "out": {"type": "string", "description": "Output directory for the compiled HTML deck."},
                "style": {"type": "string", "enum": list(STYLE_OPTIONS), "description": "Optional presentation style override."},
                "playbook": {"type": "string", "description": "Optional Playbook Pack ID to enforce."},
                "speech": {"type": "boolean", "default": False, "description": "Enable zero-file browser Web Speech TTS fallback."},
                "overwrite": {"type": "boolean", "default": False, "description": "Replace an existing output directory atomically."},
            },
            "required": ["plan", "out"],
            "additionalProperties": False,
        },
        "annotations": {
            "title": "Compile Offline HTML Deck",
            "readOnlyHint": False,
            "destructiveHint": False,
            "idempotentHint": True,
            "openWorldHint": False,
        },
    },
    {
        "name": "audit_deck",
        "description": (
            "Audit a compiled deck directory for file:// Zero-CORS offline portability, JS syntax, "
            "MIT license notice, slide-to-timeline parity, and single-line subtitle bounds."
        ),
        "inputSchema": {
            "type": "object",
            "properties": {
                "root": {"type": "string", "description": "Path to the compiled deck root directory."},
                "require_license": {"type": "boolean", "default": True, "description": "Require packaged MIT LICENSE file."},
                "require_mp3": {"type": "boolean", "default": False, "description": "Fail if static MP3 / inline voice-pack audio is absent."},
            },
            "required": ["root"],
            "additionalProperties": False,
        },
        "annotations": {
            "title": "Audit Compiled Deck Package",
            "readOnlyHint": True,
            "destructiveHint": False,
            "idempotentHint": True,
            "openWorldHint": False,
        },
    },
    {
        "name": "render_voice",
        "description": (
            "Synthesize narration audio (assets/audio/*.mp3 or single-bundle inline assets/js/voice-pack.js) "
            "for a compiled deck and synchronize assets/js/timeline.js to exact audio durations."
        ),
        "inputSchema": {
            "type": "object",
            "properties": {
                "root": {"type": "string", "description": "Compiled deck root directory."},
                "backend": {
                    "type": "string",
                    "enum": BACKEND_CHOICES,
                    "default": "auto",
                    "description": "TTS backend: 'auto' (prefers installed edge-tts, else local macOS say), 'macos' (strictly offline), 'edge', or 'openai'.",
                },
                "voice": {"type": "string", "default": "", "description": "Optional voice ID override."},
                "inline": {"type": "boolean", "default": False, "description": "Bundle audio as Base64 Data URIs inside assets/js/voice-pack.js."},
                "overwrite": {"type": "boolean", "default": False, "description": "Re-synthesize existing audio clips."},
            },
            "required": ["root"],
            "additionalProperties": False,
        },
        "annotations": {
            "title": "Synthesize Deck Voiceover",
            "readOnlyHint": False,
            "destructiveHint": False,
            "idempotentHint": True,
            "openWorldHint": True,
        },
    },
)

PROMPTS: tuple[dict[str, Any], ...] = (
    {
        "name": "compile-executive-briefing",
        "description": "Guided workflow to profile local data tables and compile a zero-hallucination offline executive briefing.",
        "arguments": [
            {"name": "data_paths", "description": "Comma-separated paths to local CSV/TSV/JSON/Markdown tables.", "required": True},
            {"name": "audience", "description": "Target executive audience (e.g. Board, CTO, Regional Ops Leads).", "required": True},
            {"name": "decision", "description": "Concrete decision the briefing must support.", "required": True},
            {"name": "playbook", "description": "Optional Playbook ID (e.g. panoramic-searchlight, quadrant-governance).", "required": False},
        ],
    },
)


class MCPConfig:
    def __init__(self, allowed_root: Path | None = None, offline_only: bool = False) -> None:
        self.allowed_root = allowed_root.resolve() if allowed_root else None
        self.offline_only = offline_only

    def resolve_user_path(self, raw: str, *, allow_new: bool = False) -> Path:
        if not isinstance(raw, str) or not raw.strip():
            raise ValueError("Path must be a non-empty string")
        candidate = Path(raw).expanduser()
        if not candidate.is_absolute() and self.allowed_root is not None:
            candidate = self.allowed_root / candidate
        if not allow_new and candidate.is_symlink():
            raise ValueError(f"Symlink paths are not permitted: {raw}")
        resolved = candidate.resolve()
        if self.allowed_root is not None and not resolved.is_relative_to(self.allowed_root):
            raise ValueError(f"Path '{raw}' escapes configured workspace root '{self.allowed_root}'")
        return resolved


def _tool_list_playbooks(args: dict[str, Any], _cfg: MCPConfig) -> dict[str, Any]:
    packs = list_playbooks()
    pb_id = args.get("playbook_id")
    if not pb_id:
        return {"playbooks": packs}
    matched = next((p for p in packs if p["id"] == pb_id), None)
    if not matched:
        valid = ", ".join(p["id"] for p in packs)
        raise ValueError(f"Unknown playbook_id {pb_id!r}. Available playbooks: {valid}")
    pb_dir = REPO_ROOT / "playbooks" / pb_id
    detail = {
        **matched,
        "lensMarkdown": (pb_dir / "lens.md").read_text(encoding="utf-8") if (pb_dir / "lens.md").is_file() else "",
        "arcMarkdown": (pb_dir / "arc.md").read_text(encoding="utf-8") if (pb_dir / "arc.md").is_file() else "",
    }
    return detail


def _tool_inspect_source(args: dict[str, Any], cfg: MCPConfig) -> dict[str, Any]:
    src_path = cfg.resolve_user_path(args["path"])
    if not src_path.is_file():
        raise ValueError(f"Source file not found: {src_path}")
    table_idx = int(args.get("table", 1))
    rows = read_source(src_path, {"records": args.get("records"), "table": table_idx})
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
    return {
        "path": str(src_path),
        "rows": len(rows),
        "fields": fields,
        "nonempty": {field: sum(not _is_missing(row.get(field)) for row in rows) for field in fields},
        "numeric": numeric_summary,
        "sample": rows[:3],
    }


def _tool_lint_plan(args: dict[str, Any], cfg: MCPConfig) -> dict[str, Any]:
    plan_path = cfg.resolve_user_path(args["plan"])
    if not plan_path.is_file():
        raise ValueError(f"Plan file not found: {plan_path}")
    raw = json.loads(plan_path.read_text(encoding="utf-8"))
    if args.get("playbook"):
        raw = {**raw, "meta": {**raw.get("meta", {}), "playbook": args["playbook"]}}
    compiled, proof = compile_plan(raw, plan_path.parent, args.get("style"))
    return {
        "valid": True,
        "slides": len(compiled["slides"]),
        "verifiedMetrics": len(proof["metrics"]),
        "style": compiled["meta"]["style"],
        "playbook": compiled["meta"].get("playbook"),
        "metrics": {k: {"value": v["value"], "text": v["text"]} for k, v in proof["metrics"].items()},
    }


def _tool_build_deck(args: dict[str, Any], cfg: MCPConfig) -> dict[str, Any]:
    plan_path = cfg.resolve_user_path(args["plan"])
    if not plan_path.is_file():
        raise ValueError(f"Plan file not found: {plan_path}")
    out_raw = Path(args["out"]).expanduser()
    if out_raw.is_symlink():
        raise ValueError("Output must be a real directory, not a symlink")
    output = cfg.resolve_user_path(args["out"], allow_new=True)
    overwrite = bool(args.get("overwrite", False))
    if not overwrite:
        require(not output.exists() or (output.is_dir() and not any(output.iterdir())),
                "Output directory must be new or empty (set overwrite=true to replace an existing build)")
    else:
        require(not output.exists() or output.is_dir(), "Output path exists and is not a directory")

    raw = json.loads(plan_path.read_text(encoding="utf-8"))
    patched_meta = {**raw.get("meta", {})}
    if args.get("playbook"):
        patched_meta["playbook"] = args["playbook"]
    if args.get("speech"):
        patched_meta["speech"] = True
    raw = {**raw, "meta": patched_meta}

    compiled, proof = compile_plan(raw, plan_path.parent, args.get("style"))
    output.parent.mkdir(parents=True, exist_ok=True)
    resources = REPO_ROOT / "resources"
    with tempfile.TemporaryDirectory(prefix=".cineveritas-", dir=output.parent) as scratch:
        deliverable = Path(scratch) / "deck"
        write_deck(deliverable, compiled, proof, resources, plan_dir=plan_path.parent)
        if overwrite and output.exists():
            import shutil
            shutil.rmtree(output)
        deliverable.rename(output)

    return {
        "built": True,
        "entryHtml": str(output / "index.html"),
        "evidenceJson": str(output / "tools/evidence.json"),
        "slides": len(compiled["slides"]),
        "verifiedMetrics": len(proof["metrics"]),
        "style": compiled["meta"]["style"],
        "playbook": compiled["meta"].get("playbook"),
    }


def _tool_audit_deck(args: dict[str, Any], cfg: MCPConfig) -> dict[str, Any]:
    deck_root = cfg.resolve_user_path(args["root"])
    cmd = [sys.executable, "-B", str(SCRIPT_DIR / "audit_deck.py"), "--root", str(deck_root)]
    if args.get("require_license", True):
        cmd.append("--require-license")
    if args.get("require_mp3", False):
        cmd.append("--require-mp3")
    proc = subprocess.run(cmd, capture_output=True, text=True, check=False)
    report = (proc.stdout + ("\n" + proc.stderr if proc.stderr else "")).strip()
    if proc.returncode != 0:
        raise RuntimeError(f"Deck audit failed:\n{report}")
    return {"passed": True, "root": str(deck_root), "report": report}


def _tool_render_voice(args: dict[str, Any], cfg: MCPConfig) -> dict[str, Any]:
    deck_root = cfg.resolve_user_path(args["root"])
    backend = str(args.get("backend", "auto"))
    if cfg.offline_only and backend in ("edge", "openai"):
        raise ValueError(f"Backend {backend!r} is disabled because MCP server was started with --offline-only")
    if cfg.offline_only and backend == "auto":
        backend = "macos"
    res = synthesize_deck_voice(
        deck_root,
        backend=backend,
        voice=str(args.get("voice", "")),
        inline=bool(args.get("inline", False)),
        overwrite=bool(args.get("overwrite", False)),
    )
    return {"synthesized": True, **res}


TOOL_HANDLERS = {
    "list_playbooks": _tool_list_playbooks,
    "inspect_source": _tool_inspect_source,
    "lint_plan": _tool_lint_plan,
    "build_deck": _tool_build_deck,
    "audit_deck": _tool_audit_deck,
    "render_voice": _tool_render_voice,
}


def handle_rpc_message(msg: dict[str, Any], cfg: MCPConfig) -> dict[str, Any] | None:
    """Process one JSON-RPC 2.0 request or notification and return response dict (or None for notifications)."""
    if not isinstance(msg, dict) or msg.get("jsonrpc") != "2.0":
        return {"jsonrpc": "2.0", "id": msg.get("id") if isinstance(msg, dict) else None,
                "error": {"code": -32600, "message": "Invalid JSON-RPC 2.0 request"}}

    method = msg.get("method")
    has_id = "id" in msg
    req_id = msg.get("id")
    params = msg.get("params") or {}

    if not has_id:
        # JSON-RPC 2.0 notifications (e.g. notifications/initialized, notifications/cancelled) never emit a response
        return None

    if not isinstance(params, dict):
        return {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32602, "message": "params must be an object"}}

    if method == "initialize":
        requested = str(params.get("protocolVersion") or "")
        negotiated = requested if requested in SUPPORTED_PROTOCOLS else SUPPORTED_PROTOCOLS[0]
        return {
            "jsonrpc": "2.0",
            "id": req_id,
            "result": {
                "protocolVersion": negotiated,
                "capabilities": {
                    "tools": {},
                    "resources": {},
                    "prompts": {},
                },
                "serverInfo": {
                    "name": SERVER_NAME,
                    "version": SERVER_VERSION,
                },
                "instructions": SERVER_INSTRUCTIONS,
            },
        }

    if method == "ping":
        return {"jsonrpc": "2.0", "id": req_id, "result": {}}

    if method == "tools/list":
        return {"jsonrpc": "2.0", "id": req_id, "result": {"tools": list(TOOLS)}}

    if method == "tools/call":
        name = params.get("name")
        tool_args = params.get("arguments") or {}
        if not isinstance(name, str) or name not in TOOL_HANDLERS:
            return {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32602, "message": f"Unknown tool: {name!r}"}}
        if not isinstance(tool_args, dict):
            return {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32602, "message": "Tool arguments must be an object"}}
        log_capture = io.StringIO()
        try:
            with contextlib.redirect_stdout(log_capture):
                payload = TOOL_HANDLERS[name](tool_args, cfg)
            captured = log_capture.getvalue().strip()
            if captured:
                print(captured, file=sys.stderr)
            text_out = json.dumps(payload, ensure_ascii=False, indent=2, allow_nan=False)
            return {
                "jsonrpc": "2.0",
                "id": req_id,
                "result": {
                    "content": [{"type": "text", "text": text_out}],
                    "isError": False,
                },
            }
        except Exception as exc:  # noqa: BLE001 — surface structured tool errors cleanly to MCP client
            captured = log_capture.getvalue().strip()
            if captured:
                print(captured, file=sys.stderr)
            return {
                "jsonrpc": "2.0",
                "id": req_id,
                "result": {
                    "content": [{"type": "text", "text": f"[ERROR] {exc}"}],
                    "isError": True,
                },
            }

    if method == "resources/list":
        items = [{k: v for k, v in r.items() if k != "relpath"} for r in RESOURCES]
        return {"jsonrpc": "2.0", "id": req_id, "result": {"resources": items}}

    if method == "resources/read":
        uri = params.get("uri")
        matched = next((r for r in RESOURCES if r["uri"] == uri), None)
        if not matched:
            return {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32602, "message": f"Unknown resource URI: {uri!r}"}}
        file_path = REPO_ROOT / matched["relpath"]
        content = file_path.read_text(encoding="utf-8")
        return {
            "jsonrpc": "2.0",
            "id": req_id,
            "result": {
                "contents": [
                    {
                        "uri": matched["uri"],
                        "mimeType": matched["mimeType"],
                        "text": content,
                    }
                ]
            },
        }

    if method == "prompts/list":
        return {"jsonrpc": "2.0", "id": req_id, "result": {"prompts": list(PROMPTS)}}

    if method == "prompts/get":
        p_name = params.get("name")
        p_args = params.get("arguments") or {}
        if p_name != "compile-executive-briefing":
            return {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32602, "message": f"Unknown prompt: {p_name!r}"}}
        pb_hint = f" Use playbook '{p_args['playbook']}'." if p_args.get("playbook") else " Route to the best-fit CineVeritas playbook."
        prompt_text = (
            f"Compile a zero-hallucination offline executive briefing with CineVeritas.\n"
            f"- Source data files: {p_args.get('data_paths', '(provide local CSV/JSON paths)')}\n"
            f"- Target audience: {p_args.get('audience', 'Executive leadership')}\n"
            f"- Decision to support: {p_args.get('decision', 'Resource & operational prioritization')}\n\n"
            f"Instructions:{pb_hint} First call `list_playbooks` and `inspect_source` on every table. "
            f"Author a `deck-plan.json` using deterministic metric operators (never mental-math numbers), "
            f"then call `lint_plan`, `build_deck`, and `audit_deck`."
        )
        return {
            "jsonrpc": "2.0",
            "id": req_id,
            "result": {
                "description": PROMPTS[0]["description"],
                "messages": [{"role": "user", "content": {"type": "text", "text": prompt_text}}],
            },
        }

    return {"jsonrpc": "2.0", "id": req_id, "error": {"code": -32601, "message": f"Method not found: {method!r}"}}


def _read_next_message(stream: io.BufferedReader) -> tuple[dict[str, Any] | None, str]:
    """Read either a standard newline-delimited JSON-RPC message or Content-Length framed message."""
    while True:
        line = stream.readline()
        if not line:
            return None, "eof"
        stripped = line.strip()
        if not stripped:
            continue
        if stripped.lower().startswith(b"content-length:"):
            length = int(stripped.split(b":", 1)[1].strip())
            while True:
                hdr = stream.readline()
                if not hdr or hdr in (b"\r\n", b"\n"):
                    break
            body = stream.read(length)
            if not body:
                return None, "eof"
            return json.loads(body.decode("utf-8")), "header"
        return json.loads(stripped.decode("utf-8")), "line"


def _write_message(stream: io.BufferedWriter, payload: dict[str, Any], framing: str) -> None:
    encoded = json.dumps(payload, ensure_ascii=False, separators=(",", ":")).encode("utf-8")
    if framing == "header":
        stream.write(f"Content-Length: {len(encoded)}\r\n\r\n".encode("ascii") + encoded)
    else:
        stream.write(encoded + b"\n")
    stream.flush()


def serve_stdio(cfg: MCPConfig) -> int:
    in_stream = sys.stdin.buffer
    out_stream = sys.stdout.buffer
    while True:
        try:
            msg, framing = _read_next_message(in_stream)
        except (ValueError, UnicodeDecodeError) as exc:
            err = {"jsonrpc": "2.0", "id": None, "error": {"code": -32700, "message": f"Parse error: {exc}"}}
            _write_message(out_stream, err, "line")
            continue
        if msg is None:
            return 0
        if isinstance(msg, list):
            responses = [r for item in msg if (r := handle_rpc_message(item, cfg)) is not None]
            if responses:
                _write_message(out_stream, responses, framing)  # type: ignore[arg-type]
            continue
        response = handle_rpc_message(msg, cfg)
        if response is not None:
            _write_message(out_stream, response, framing)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="cineveritas-mcp",
        description="Run the zero-dependency CineVeritas Model Context Protocol (MCP) server over stdio.",
    )
    env_root = os.environ.get("CINEVERITAS_MCP_ROOT")
    parser.add_argument(
        "--root",
        type=Path,
        default=Path(env_root) if env_root else None,
        help="Optional workspace directory boundary; all file reads/writes are confined inside this directory.",
    )
    parser.add_argument(
        "--offline-only",
        action="store_true",
        help="Disable online TTS backends (edge, openai) so the MCP server never initiates outbound network calls.",
    )
    args = parser.parse_args(argv)
    if args.root is not None and not args.root.expanduser().is_dir():
        print(f"[ERROR] --root directory does not exist: {args.root}", file=sys.stderr)
        return 1
    cfg = MCPConfig(allowed_root=args.root.expanduser() if args.root else None, offline_only=args.offline_only)
    return serve_stdio(cfg)


if __name__ == "__main__":
    raise SystemExit(main())
