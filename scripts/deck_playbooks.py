"""Discover, validate, and scaffold CineVeritas Playbook Packs."""

import json
import re
from pathlib import Path

from deck_styles import STYLES

PLAYBOOK_ID = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*\Z")
SURFACES = {"dark", "paper"}
REPO_ROOT = Path(__file__).resolve().parents[1]


def playbooks_root(root: Path | None = None) -> Path:
    return (root or (REPO_ROOT / "playbooks")).resolve()


def _require(condition: bool, message: str) -> None:
    if not condition:
        raise ValueError(message)


def validate_manifest(manifest: dict, expected_id: str | None = None) -> dict:
    _require(isinstance(manifest, dict), "Playbook manifest must be a JSON object")
    pid = manifest.get("id")
    _require(isinstance(pid, str) and bool(PLAYBOOK_ID.fullmatch(pid)), f"Invalid playbook id: {pid!r}")
    if expected_id is not None:
        _require(pid == expected_id, f"Playbook manifest id {pid!r} must match directory {expected_id!r}")
    for key in ("title", "titleZh", "archetype", "summary"):
        _require(isinstance(manifest.get(key), str) and bool(manifest[key].strip()), f"Playbook {pid}: missing {key!r}")
    _require(manifest.get("recommendedStyle") in STYLES,
             f"Playbook {pid}: recommendedStyle must be one of {STYLES}")
    surfaces = manifest.get("surfaces")
    _require(isinstance(surfaces, list) and bool(surfaces) and all(s in SURFACES for s in surfaces),
             f"Playbook {pid}: surfaces must be a nonempty subset of {sorted(SURFACES)}")
    slide_range = manifest.get("slideRange")
    _require(isinstance(slide_range, list) and len(slide_range) == 2
             and all(type(n) is int and n >= 1 for n in slide_range) and slide_range[0] <= slide_range[1],
             f"Playbook {pid}: slideRange must be [minSlides, maxSlides]")
    req_blocks = manifest.get("requiredBlocks", [])
    _require(isinstance(req_blocks, list) and all(
        (isinstance(b, str) and b) or (isinstance(b, list) and b and all(isinstance(x, str) and x for x in b))
        for b in req_blocks
    ), f"Playbook {pid}: requiredBlocks must list block types or any-of arrays")
    ops = manifest.get("recommendedOperators", [])
    _require(isinstance(ops, list) and all(isinstance(o, str) and o for o in ops),
             f"Playbook {pid}: recommendedOperators must be a list of strings")
    beats = manifest.get("beats", [])
    _require(isinstance(beats, list) and len(beats) >= 3
             and all(isinstance(bt, dict) and all(isinstance(bt.get(k), str) and bt[k].strip() for k in ("act", "name", "goal"))
                     for bt in beats),
             f"Playbook {pid}: beats must list at least 3 acts with act, name, and goal")
    return manifest


def load_playbook(playbook_id: str, root: Path | None = None) -> dict:
    _require(isinstance(playbook_id, str) and bool(PLAYBOOK_ID.fullmatch(playbook_id)),
             f"Invalid playbook identifier: {playbook_id!r}")
    base = playbooks_root(root)
    pack_dir = (base / playbook_id).resolve()
    _require(pack_dir.is_relative_to(base) and pack_dir.is_dir(), f"Unknown playbook: {playbook_id!r}")
    manifest_path = pack_dir / "manifest.json"
    lens_path = pack_dir / "lens.md"
    arc_path = pack_dir / "arc.md"
    _require(manifest_path.is_file(), f"Playbook {playbook_id!r} is missing manifest.json")
    _require(lens_path.is_file(), f"Playbook {playbook_id!r} is missing lens.md")
    _require(arc_path.is_file(), f"Playbook {playbook_id!r} is missing arc.md")
    manifest = validate_manifest(json.loads(manifest_path.read_text(encoding="utf-8")), expected_id=playbook_id)
    return {
        **manifest,
        "path": str(pack_dir),
        "hasExemplar": (pack_dir / "exemplar/deck-plan.json").is_file(),
    }


def list_playbooks(root: Path | None = None) -> list[dict]:
    base = playbooks_root(root)
    if not base.is_dir():
        return []
    packs = []
    for child in sorted(base.iterdir()):
        if child.is_dir() and (child / "manifest.json").is_file():
            packs.append(load_playbook(child.name, base))
    return packs


def validate_plan_against_playbook(plan: dict, compiled_slides: list[dict], playbook_id: str,
                                   root: Path | None = None) -> dict:
    """Verify that a compiled deck satisfies its declared Playbook Pack contract."""
    pack = load_playbook(playbook_id, root)
    meta = plan.get("meta", {})
    allow_compact = bool(meta.get("allowCompactPlaybook", False))
    lo, hi = pack["slideRange"]
    count = len(compiled_slides)
    if not allow_compact:
        _require(lo <= count <= hi,
                 f"Playbook {playbook_id!r} expects {lo}–{hi} slides (got {count}); "
                 f"set meta.allowCompactPlaybook=true only for miniature test fixtures")

    present_blocks = {
        block.get("type")
        for slide in compiled_slides
        for block in slide.get("blocks", [])
        if isinstance(block, dict)
    }
    for rule in pack.get("requiredBlocks", []):
        if isinstance(rule, str):
            _require(rule in present_blocks,
                     f"Playbook {playbook_id!r} requires at least one {rule!r} block")
        else:
            _require(any(opt in present_blocks for opt in rule),
                     f"Playbook {playbook_id!r} requires at least one block among {rule!r}")

    allowed_surfaces = set(pack["surfaces"])
    default_surface = meta.get("surface")
    if default_surface is not None:
        _require(default_surface in SURFACES, f"Unknown meta.surface: {default_surface!r}")
    for slide in compiled_slides:
        eff = slide.get("surface") or default_surface
        if eff is not None:
            _require(eff in allowed_surfaces,
                     f"Slide {slide['id']!r} surface {eff!r} is not permitted by playbook {playbook_id!r} ({sorted(allowed_surfaces)})")

    if pack.get("requireComparisonCheck", True) and not allow_compact:
        has_check = any(bool(slide.get("checks")) for slide in plan.get("slides", []))
        _require(has_check, f"Playbook {playbook_id!r} requires at least one slide with explicit comparison checks")

    if not allow_compact and count >= 6:
        chart_blocks = {
            "bar", "line", "waterfall", "rank", "ring", "dumbbell",
            "particles", "quadrant", "stat-contrast", "galaxy", "bridge",
        }
        for slide in compiled_slides:
            if slide.get("kind") == "cover":
                cover_types = [
                    b.get("type") for b in slide.get("blocks", []) if isinstance(b, dict)
                ]
                _require(
                    cover_types != ["table"],
                    f"Cover slide {slide['id']!r} must not use a raw 'table' as its sole centerpiece; "
                    f"use 'kpi', 'galaxy', 'stat-contrast', or concise positioning 'cards'",
                )

        body_slides = [
            s for s in compiled_slides
            if s.get("kind") not in {"cover", "chapter", "closing"}
        ]
        used_chart_types = {
            b.get("type")
            for s in compiled_slides
            for b in s.get("blocks", [])
            if isinstance(b, dict) and b.get("type") in chart_blocks
        }
        chart_body_count = sum(
            1 for s in body_slides
            if any(isinstance(b, dict) and b.get("type") in chart_blocks for b in s.get("blocks", []))
        )
        min_chart_slides = max(2, int((len(body_slides) * 0.35) + 0.9999))
        _require(
            len(used_chart_types) >= 2 and chart_body_count >= min_chart_slides,
            f"Playbook {playbook_id!r} anti-wall-of-text gate failed: found {len(used_chart_types)} chart type(s) "
            f"across {chart_body_count}/{len(body_slides)} body slides (need >=2 distinct chart types and "
            f">={min_chart_slides} chart-backed body slides; do not degenerate into text-only cards/tables)",
        )

        total_steps = sum(max(1, len(s.get("steps", []))) for s in compiled_slides)
        avg_steps = total_steps / max(1, count)
        _require(
            avg_steps >= 1.5,
            f"Playbook {playbook_id!r} pacing gate failed: average {avg_steps:.2f} steps/slide "
            f"({total_steps} steps across {count} slides; need >=1.5 steps/slide with progressive reveals/spotlight)",
        )

    return {
        "id": pack["id"],
        "title": pack["title"],
        "titleZh": pack["titleZh"],
        "archetype": pack["archetype"],
        "recommendedStyle": pack["recommendedStyle"],
        "surfaces": pack["surfaces"],
    }


def scaffold_playbook(playbook_id: str, out_dir: Path | None = None, title: str | None = None,
                      root: Path | None = None) -> Path:
    _require(isinstance(playbook_id, str) and bool(PLAYBOOK_ID.fullmatch(playbook_id)),
             f"Playbook ID must be lowercase kebab-case (got {playbook_id!r})")
    target = (out_dir or (playbooks_root(root) / playbook_id)).resolve()
    _require(not target.exists(), f"Target playbook directory already exists: {target}")
    (target / "exemplar").mkdir(parents=True)
    human_title = title or " ".join(part.capitalize() for part in playbook_id.split("-"))
    manifest = {
        "id": playbook_id,
        "title": human_title,
        "titleZh": human_title,
        "archetype": "custom-governance",
        "summary": f"Declarative analytical lens, narrative arc, and visual contract for {human_title}.",
        "recommendedStyle": "consulting",
        "surfaces": ["dark", "paper"],
        "slideRange": [5, 16],
        "requiredBlocks": [["bar", "line", "rank", "quadrant"]],
        "recommendedOperators": ["where", "share", "percentile"],
        "requireComparisonCheck": True,
        "beats": [
            {"act": "01", "name": "Context & Denominator Hygiene", "goal": "Establish clean baselines and scope boundaries."},
            {"act": "02", "name": "Orthogonal Evidence & Diagnosis", "goal": "Cross-verify primary drivers without one-dimensional bias."},
            {"act": "03", "name": "Actionable Decisions & Next Steps", "goal": "Translate findings into owned options and verification ledgers."},
        ],
    }
    (target / "manifest.json").write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    (target / "lens.md").write_text(
        f"# Analytical Lens · {human_title}\n\n"
        "## 1. Mandatory Denominator & Noise Checks\n"
        "- Separate active core entities from dormant archives, test sandboxes, and external mirrors.\n\n"
        "## 2. Orthogonal Metric Pairs\n"
        "- Pair scale metrics (`sum` / `mean`) with distribution or quality counterparts (`percentile`, `share`, `topShare`).\n\n"
        "## 3. Redlines & Exemptions\n"
        "- Isolate non-standard operating contexts before flagging low-activity outliers.\n",
        encoding="utf-8",
    )
    (target / "arc.md").write_text(
        f"# Narrative Arc · {human_title}\n\n"
        "## Act 1 — Scope & Baseline Inoculation\n"
        "- State what is measured, what was excluded, and why official gross dashboards differ.\n\n"
        "## Act 2 — Multi-Dimensional Evidence\n"
        "- Use assertion-led titles with explicit `checks` and highlight contrasts.\n\n"
        "## Act 3 — Decision Options & Verification\n"
        "- Close with concrete stepping-stone options and accountable owners.\n",
        encoding="utf-8",
    )
    sample_csv = "unit,volume,quality_pct\nCore-A,420,88.5\nCore-B,310,79.2\nTail-C,95,41.0\n"
    (target / "exemplar/metrics.csv").write_text(sample_csv, encoding="utf-8")
    exemplar_plan = {
        "meta": {
            "title": f"{human_title} Sample Brief",
            "subtitle": "Minimal verified exemplar for playbook validation",
            "lang": "en",
            "theme": "emerald",
            "style": "consulting",
            "playbook": playbook_id,
            "allowCompactPlaybook": True,
        },
        "brief": {
            "audience": "Executive review committee",
            "decision": "Approve tier-based resource allocation",
            "thesis": "Core-A leads both volume and quality maturity across active units",
        },
        "sources": {
            "units": {"path": "metrics.csv", "label": "Unit telemetry", "locator": "3 sample units"},
        },
        "metrics": {
            "vol_a": {"source": "units", "op": "mean", "field": "volume", "where": {"unit": "Core-A"}},
            "vol_b": {"source": "units", "op": "mean", "field": "volume", "where": {"unit": "Core-B"}},
            "vol_c": {"source": "units", "op": "mean", "field": "volume", "where": {"unit": "Tail-C"}},
        },
        "slides": [
            {
                "id": "overview",
                "section": "01 · Diagnosis",
                "layout": "focus",
                "surface": "paper",
                "title": "Core-A delivers 4.4x the volume of Tail-C",
                "highlight": "4.4x the volume",
                "claim": "comparison",
                "scope": "Active unit sample",
                "checks": [{"left": "vol_a", "op": ">", "right": "vol_c"}],
                "steps": [{"text": "Core-A leads total verified volume at {{vol_a}}.", "hold": 4500}],
                "blocks": [
                    {
                        "type": "rank",
                        "items": [
                            {"label": "Core-A", "value": "vol_a", "color": "accent"},
                            {"label": "Core-B", "value": "vol_b", "color": "blue"},
                            {"label": "Tail-C", "value": "vol_c", "color": "slate"},
                        ],
                    }
                ],
            }
        ],
    }
    (target / "exemplar/deck-plan.json").write_text(
        json.dumps(exemplar_plan, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
    )
    return target
