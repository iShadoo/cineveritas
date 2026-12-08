#!/usr/bin/env python3
"""Compile an evidence-backed CineVeritas plan into a local HTML deck."""

import argparse
import html
import json
import math
import operator
import re
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

from build_timeline import compile_js
from deck_evidence import expand_metric_templates, resolve_metrics
from deck_galaxy import compile_galaxy
from deck_governance import (
    QUADRANT_KEYS,
    compile_bridge_block,
    compile_ledger_block,
    compile_options_block,
    compile_quadrant_block,
)
from deck_playbooks import SURFACES, validate_plan_against_playbook
from deck_styles import STYLE_OPTIONS, resolve_style
from init_deck import split_runtime


ID = re.compile(r"[a-zA-Z][a-zA-Z0-9_-]*\Z")
TOKEN = re.compile(r"\{\{([a-zA-Z][a-zA-Z0-9_-]*)\}\}")
THEMES = {"emerald", "cobalt", "amber", "violet", "crimson"}
KINDS = {"cover", "chapter", "content", "closing"}
LAYOUTS = {"focus", "split", "split-wide", "grid", "grid-3", "grid-4", "galaxy", "custom"}
CHROMES = {"card", "none", "subtle"}
SERIES_CHARTS = {"line", "bar", "stack"}
ITEM_CHARTS = {"rank", "ring", "waterfall"}
COLORS = {"accent", "accentDark", "blue", "amber", "coral", "violet", "slate", "muted", "ink", "sub"}
CHECKS = {"<": operator.lt, "<=": operator.le, "==": math.isclose, ">=": operator.ge, ">": operator.gt}
FORBIDDEN_CUSTOM_JS = re.compile(r"\bfetch\s*\(|\bXMLHttpRequest\b|\bimport\s*\(|^\s*import\s+|https?://", re.M)
ACTION_FIELDS = {
    "reveal": (set(), set()),
    "trace": ({"series"}, {"duration"}),
    "callout": ({"series", "index", "text"}, set()),
    "zone": ({"start", "end"}, {"label"}),
    "focus-series": ({"series"}, set()),
    "morph": ({"lens"}, {"duration"}),
    "focus-rows": ({"rows"}, {"tone"}),
    "spotlight": (set(), {"focus", "label"}),
}
TRACE_DURATION = 1100


def require(condition, message):
    if not condition:
        raise ValueError(message)


def nonempty_text(value):
    return isinstance(value, str) and bool(value.strip())


def text_list(value):
    return isinstance(value, list) and bool(value) and all(nonempty_text(item) for item in value)


def metric_number(key, metrics, used, allow_null=False):
    require(isinstance(key, str) and key in metrics, f"Unknown chart or check metric: {key!r}")
    used.add(key)
    value = metrics[key]["value"]
    require(allow_null or value is not None, f"Metric {key!r} resolved to null where a finite number is required")
    return value


def metric_or_literal(value, metrics, used):
    if isinstance(value, str):
        return metric_number(value, metrics, used)
    require(type(value) in (int, float) and not isinstance(value, bool) and math.isfinite(value),
            f"Expected metric ID or finite number, got {value!r}")
    return value


def resolve_text(value, metrics, used):
    if isinstance(value, str):
        def replace(match):
            key = match.group(1)
            metric_number(key, metrics, used)
            return metrics[key]["text"]

        result = TOKEN.sub(replace, value)
        require("{{" not in result and "}}" not in result, f"Invalid metric token in {value!r}")
        return result
    if isinstance(value, list):
        return [resolve_text(item, metrics, used) for item in value]
    if isinstance(value, dict):
        return {key: resolve_text(item, metrics, used) for key, item in value.items()}
    return value


def validate_color(item):
    if "color" in item:
        require(item["color"] in COLORS, f"Unknown semantic color: {item['color']!r}")


def _compile_reference_line(ref, metrics, used, label="reference"):
    require(isinstance(ref, dict) and "value" in ref, f"{label} requires an object with 'value'")
    validate_color(ref)
    val = metric_or_literal(ref["value"], metrics, used)
    require("label" not in ref or nonempty_text(ref["label"]), f"{label}.label must be nonempty text")
    return {**ref, "value": val}


def _compile_series_list(series, categories, block_type, max_val, metrics, used):
    require(isinstance(series, list) and series, "A series chart needs at least one series")
    compiled = []
    for entry in series:
        require(isinstance(entry, dict) and nonempty_text(entry.get("name")), "Each series needs a name")
        validate_color(entry)
        keys = entry.get("values")
        require(isinstance(keys, list) and len(keys) == len(categories), "Series values must match category count")
        values = [metric_number(key, metrics, used) for key in keys]
        require(block_type == "line" or all(value >= 0 for value in values), f"{block_type} requires nonnegative values")
        require(max_val is None or max(values) <= max_val, "Chart max would clip an observed value")
        compiled.append({**entry, "values": values})
    return compiled


def compile_block(block, step_count, metrics, used, plan=None, directory=None, slide_ids=None, block_sources=None):
    require(isinstance(block, dict), "Each block must be an object")
    block_type = block.get("type")
    step = block.get("step", 1)
    require(type(step) is int and 1 <= step <= step_count, "Block step must point to an existing step")
    if "chrome" in block:
        require(block["chrome"] in CHROMES, f"Unknown block chrome: {block['chrome']!r}")
    if "max" in block:
        maximum = block["max"]
        require(type(maximum) in (int, float) and math.isfinite(maximum) and maximum > 0, "Chart max must be positive")
    if "decimals" in block:
        require(type(block["decimals"]) is int and 0 <= block["decimals"] <= 6, "Chart decimals must be 0–6")

    if block_type == "quadrant":
        return compile_quadrant_block(block, plan, directory, metrics, used, block_sources, COLORS, metric_or_literal)
    if block_type == "bridge":
        return compile_bridge_block(block, COLORS)
    if block_type == "options":
        return compile_options_block(block, COLORS)
    if block_type == "ledger":
        return compile_ledger_block(block, plan, directory, slide_ids, block_sources, COLORS)

    if block_type in SERIES_CHARTS:
        categories = block.get("categories")
        require(text_list(categories), "A series chart needs nonempty category labels")
        out = {**block}
        if block_type == "line":
            if "curve" in block:
                require(block["curve"] in {"linear", "bezier", "monotone"}, f"Unknown line curve: {block['curve']!r}")
            if "endLabels" in block:
                require(type(block["endLabels"]) is bool, "line endLabels must be a boolean")
            if "diagonal" in block:
                diag = block["diagonal"]
                require(type(diag) is bool or (isinstance(diag, dict) and ("label" not in diag or nonempty_text(diag["label"]))),
                        "line diagonal must be a boolean or {label?, color?}")
                if isinstance(diag, dict):
                    validate_color(diag)
        if block_type == "bar" and "lenses" in block:
            lenses = block["lenses"]
            require(isinstance(lenses, list) and len(lenses) >= 2, "bar lenses must have at least 2 entries")
            compiled_lenses = []
            for lens in lenses:
                require(isinstance(lens, dict) and nonempty_text(lens.get("label")), "Each bar lens needs a label")
                l_max = lens.get("max", block.get("max"))
                if l_max is not None:
                    require(type(l_max) in (int, float) and math.isfinite(l_max) and l_max > 0, "Lens max must be positive")
                l_series = _compile_series_list(lens.get("series"), categories, "bar", l_max, metrics, used)
                l_out = {**lens, "series": l_series}
                if "threshold" in lens:
                    l_out["threshold"] = _compile_reference_line(lens["threshold"], metrics, used, "threshold")
                compiled_lenses.append(l_out)
            out["lenses"] = compiled_lenses
            out["series"] = compiled_lenses[0]["series"]
            if "threshold" in compiled_lenses[0] and "threshold" not in out:
                out["threshold"] = compiled_lenses[0]["threshold"]
            return out

        compiled = _compile_series_list(block.get("series"), categories, block_type, block.get("max"), metrics, used)
        if block_type == "stack":
            require(all(math.isclose(sum(values), 100, abs_tol=0.05) for values in zip(*(e["values"] for e in compiled))),
                    "Each composition row must sum to 100%")
        out["series"] = compiled
        if block_type == "bar" and "threshold" in block:
            out["threshold"] = _compile_reference_line(block["threshold"], metrics, used, "threshold")
        return out

    if block_type == "table":
        columns, rows = block.get("columns"), block.get("rows")
        require(text_list(columns) and isinstance(rows, list) and rows, "A table needs columns and rows")
        require(all(isinstance(row, list) and len(row) == len(columns) and all(isinstance(cell, str) for cell in row)
                    for row in rows), "Table rows must provide one text cell per column")
        out = {**block}
        if "splitColumns" in block:
            require(block["splitColumns"] in (1, 2), "table splitColumns must be 1 or 2")
        if "barColumn" in block or "barValues" in block:
            col = block.get("barColumn")
            vals = block.get("barValues")
            require(type(col) is int and 0 <= col < len(columns), "table barColumn is out of range")
            require(isinstance(vals, list) and len(vals) == len(rows), "table barValues must match row count")
            out["barValues"] = [metric_number(k, metrics, used) for k in vals]
        return out

    if block_type == "particles":
        mode = block.get("mode", "funnel")
        require(mode in {"funnel", "marimekko"}, f"Unknown particles mode: {mode!r}")
        total = metric_number(block.get("total"), metrics, used)
        require(type(total) is int and total >= 1, "particles total metric must be a positive integer")
        out = {**block, "mode": mode, "total": total}
        if mode == "funnel":
            stages = block.get("stages")
            require(isinstance(stages, list) and len(stages) >= 2, "particles funnel needs at least 2 stages")
            compiled_stages = []
            prev = total
            for st in stages:
                require(isinstance(st, dict) and nonempty_text(st.get("label")), "Each funnel stage needs a label")
                validate_color(st)
                cnt = metric_number(st.get("count"), metrics, used)
                require(0 <= cnt <= prev, "Funnel stage counts must be nonnegative and nonincreasing")
                prev = cnt
                st_out = {**st, "count": cnt}
                if "share" in st:
                    st_out["share"] = metric_number(st["share"], metrics, used)
                compiled_stages.append(st_out)
            out["stages"] = compiled_stages
        else:
            tiers = block.get("tiers")
            require(isinstance(tiers, list) and len(tiers) >= 2, "particles marimekko needs at least 2 tiers")
            compiled_tiers = []
            for tr in tiers:
                require(isinstance(tr, dict) and nonempty_text(tr.get("label")), "Each marimekko tier needs a label")
                validate_color(tr)
                cnt = metric_number(tr.get("count"), metrics, used)
                shr = metric_number(tr.get("share"), metrics, used)
                require(cnt >= 0 and shr >= 0, "marimekko tier count and share must be nonnegative")
                compiled_tiers.append({**tr, "count": cnt, "share": shr})
            out["tiers"] = compiled_tiers
        return out

    if block_type == "dumbbell":
        items = block.get("items")
        require(isinstance(items, list) and items, "dumbbell needs at least one item")
        compiled_items = []
        for item in items:
            require(isinstance(item, dict) and nonempty_text(item.get("label")), "Each dumbbell item needs a label")
            low = metric_number(item.get("low"), metrics, used)
            high = metric_number(item.get("high"), metrics, used)
            require(high >= low, f"dumbbell item {item['label']!r} has high < low")
            if "max" in block:
                require(high <= block["max"], "Chart max would clip an observed value")
            compiled_items.append({**item, "low": low, "high": high})
        return {**block, "items": compiled_items}

    if block_type == "stat-contrast":
        variant = block.get("variant")
        require(variant in {"mega", "shift", "versus", "strip"}, f"Unknown stat-contrast variant: {variant!r}")
        if variant == "mega":
            require(nonempty_text(block.get("label")) and nonempty_text(block.get("value")) and TOKEN.search(block["value"]),
                    "stat-contrast mega requires label and a metric-backed value")
            for sub in block.get("substats", []):
                require(isinstance(sub, dict) and nonempty_text(sub.get("label")) and nonempty_text(sub.get("value"))
                        and TOKEN.search(sub["value"]), "mega substats must provide label and metric-backed value")
        elif variant == "shift":
            items = block.get("items")
            require(isinstance(items, list) and items, "stat-contrast shift requires items")
            for item in items:
                require(isinstance(item, dict) and nonempty_text(item.get("label"))
                        and nonempty_text(item.get("from")) and TOKEN.search(item["from"])
                        and nonempty_text(item.get("to")) and TOKEN.search(item["to"]),
                        "shift items require label and metric-backed from/to")
                if "tone" in item:
                    require(item["tone"] in COLORS, f"Unknown semantic color: {item['tone']!r}")
        elif variant == "versus":
            for side in ("left", "right"):
                entry = block.get(side)
                require(isinstance(entry, dict) and nonempty_text(entry.get("label"))
                        and nonempty_text(entry.get("value")) and TOKEN.search(entry["value"]),
                        f"stat-contrast versus requires {side}.label and metric-backed {side}.value")
                if "tone" in entry:
                    require(entry["tone"] in COLORS, f"Unknown semantic color: {entry['tone']!r}")
        else:
            items = block.get("items")
            require(isinstance(items, list) and 2 <= len(items) <= 4, "stat-contrast strip requires 2 to 4 items")
            for item in items:
                require(isinstance(item, dict) and nonempty_text(item.get("label"))
                        and nonempty_text(item.get("value")) and TOKEN.search(item["value"]),
                        "strip items require label and metric-backed value")
                if "tone" in item:
                    require(item["tone"] in COLORS, f"Unknown semantic color: {item['tone']!r}")
        return block

    if block_type == "roadmap":
        phases = block.get("phases")
        require(isinstance(phases, list) and 2 <= len(phases) <= 6, "roadmap requires 2 to 6 phases")
        for ph in phases:
            require(isinstance(ph, dict) and nonempty_text(ph.get("title")) and nonempty_text(ph.get("text")),
                    "Each roadmap phase needs title and text")
        if "lenses" in block:
            lenses = block["lenses"]
            require(isinstance(lenses, list) and len(lenses) >= 2
                    and all(isinstance(x, dict) and type(x.get("activePhases")) is int
                            and 1 <= x["activePhases"] <= len(phases) for x in lenses),
                    "roadmap lenses must specify activePhases within phase count")
        return block

    if block_type == "rank" and "lenses" in block:
        entries = block.get("entries")
        lenses = block.get("lenses")
        require(isinstance(entries, list) and entries and all(isinstance(e, dict) and nonempty_text(e.get("label")) for e in entries),
                "Multi-lens rank requires nonempty entries with label")
        require(isinstance(lenses, list) and len(lenses) >= 2, "rank lenses must have at least 2 entries")
        compiled_lenses = []
        for lens in lenses:
            require(isinstance(lens, dict) and nonempty_text(lens.get("label")), "Each rank lens needs a label")
            v_keys = lens.get("values")
            require(isinstance(v_keys, list) and len(v_keys) == len(entries), "Rank lens values must match entry count")
            vals, na_texts = [], []
            l_max = lens.get("max", block.get("max"))
            for key in v_keys:
                v = metric_number(key, metrics, used, allow_null=True)
                require(v is None or v >= 0, "rank requires nonnegative values")
                require(v is None or l_max is None or v <= l_max, "Chart max would clip an observed value")
                vals.append(v)
                na_texts.append(metrics[key]["text"] if v is None else "")
            l_out = {**lens, "values": vals, "naTexts": na_texts}
            if "ticks" in lens:
                t_keys = lens["ticks"]
                require(isinstance(t_keys, list) and len(t_keys) == len(entries), "Rank lens ticks must match entry count")
                l_out["ticks"] = [None if k is None else metric_number(k, metrics, used, allow_null=True) for k in t_keys]
            if "baseline" in lens:
                l_out["baseline"] = _compile_reference_line(lens["baseline"], metrics, used, "baseline")
            compiled_lenses.append(l_out)
        first = compiled_lenses[0]
        items = [{"label": e["label"], **({"note": e["note"]} if "note" in e else {}),
                  "value": first["values"][idx], "naText": first["naTexts"][idx]}
                 for idx, e in enumerate(entries)]
        return {**block, "items": items, "lenses": compiled_lenses}

    fields = {"kpis": ("label", "value"), "cards": ("title", "text"),
              "actions": ("title", "owner", "due", "acceptance"),
              "rank": ("label", "value"), "ring": ("label", "value"), "waterfall": ("label", "value")}
    require(block_type in fields, f"Unknown block type: {block_type!r}")
    items = block.get("items")
    require(isinstance(items, list) and items, f"{block_type} needs at least one item")
    require(all(isinstance(item, dict) and all(nonempty_text(item.get(key)) for key in fields[block_type])
                for item in items), f"{block_type} items must provide nonempty {', '.join(fields[block_type])}")
    if block_type == "kpis":
        require(all(TOKEN.search(item["value"]) for item in items), "KPI values must reference verified metrics")
    if block_type == "cards":
        for item in items:
            if "tone" in item:
                require(item["tone"] in COLORS, f"Unknown card tone: {item['tone']!r}")
            if "footer" in item:
                require(nonempty_text(item["footer"]), "card footer must be nonempty text")
            for link in item.get("links", []):
                require(isinstance(link, dict) and nonempty_text(link.get("label"))
                        and nonempty_text(link.get("targetSlide")) and (slide_ids is None or link["targetSlide"] in slide_ids),
                        "card links require valid label and targetSlide")
    if block_type not in ITEM_CHARTS:
        return block
    compiled = []
    allow_null_rank = block_type == "rank" and bool(block.get("allowNull", True))
    for item in items:
        validate_color(item)
        value = metric_number(item["value"], metrics, used, allow_null=allow_null_rank)
        require(block_type == "waterfall" or value is None or value >= 0, f"{block_type} requires nonnegative values")
        require("max" not in block or value is None or value <= block["max"], "Chart max would clip an observed value")
        require(block_type != "waterfall" or item.get("kind", "delta") in {"total", "delta"},
                "Waterfall kind must be total or delta")
        entry_out = {**item, "value": value}
        if value is None:
            entry_out["naText"] = metrics[item["value"]]["text"]
        if block_type == "rank" and "tick" in item and item["tick"] is not None:
            entry_out["tick"] = metric_number(item["tick"], metrics, used, allow_null=True)
        compiled.append(entry_out)
    out = {**block, "items": compiled}
    if block_type == "rank" and "baseline" in block:
        out["baseline"] = _compile_reference_line(block["baseline"], metrics, used, "baseline")
    return out


def _lens_bound(block):
    if block["type"] == "particles":
        return len(block["stages"]) if block.get("mode", "funnel") == "funnel" else 2
    lenses = block.get("lenses")
    require(isinstance(lenses, list) and len(lenses) >= 2, f"morph on {block['type']} requires a 'lenses' array")
    return len(lenses)


def compile_motion(steps, blocks):
    by_id = {}
    for block in blocks:
        if "id" in block:
            name = block["id"]
            require(isinstance(name, str) and ID.fullmatch(name) and name not in by_id,
                    f"Invalid or duplicate block ID: {name!r}")
            by_id[name] = block

    for step in steps:
        if "actions" in step or "captions" in step:
            require("hold" in step, "Timed actions and captions need an explicit hold")
        if "actions" in step:
            require(isinstance(step["actions"], list) and step["actions"], "Step actions must be a nonempty array")
    directed = {action["target"] for step in steps for action in step.get("actions", [])
                if isinstance(action, dict) and action.get("type") == "trace" and isinstance(action.get("target"), str)}
    result = []
    traced = set()

    for step_index, step in enumerate(steps, 1):
        compiled = {**step}
        last = -1
        actions = []
        for action in step.get("actions", []):
            require(isinstance(action, dict) and isinstance(action.get("type"), str) and action["type"] in ACTION_FIELDS,
                    "Unknown timed action type")
            kind, target, at = action["type"], action.get("target"), action.get("at")
            required, optional = ACTION_FIELDS[kind]
            keys = {"type", "target", "at"} | required
            require(keys <= action.keys() and action.keys() <= keys | optional, f"Invalid fields for {kind} action")
            require(isinstance(target, str) and target in by_id, f"Unknown timed action target: {target!r}")
            block = by_id[target]
            require(block.get("step", 1) <= step_index, f"Timed action targets {target!r} before its block step")
            require(type(at) is int and 0 <= at < step["hold"] and at >= last,
                    "Action times must be sorted milliseconds within the step hold")
            last = at
            if kind in {"trace", "callout", "zone", "focus-series"}:
                require(block["type"] == "line", f"{kind} requires a line chart")
            elif kind == "morph":
                require(block["type"] in {"bar", "rank", "particles", "roadmap"},
                        f"morph requires bar, rank, particles, or roadmap block; got {block['type']!r}")
                lens_idx = action["lens"]
                require(type(lens_idx) is int and 0 <= lens_idx < _lens_bound(block), "morph lens index is out of range")
                if "duration" in action:
                    require(type(action["duration"]) is int and action["duration"] > 0 and at + action["duration"] <= step["hold"],
                            "Morph duration must finish within the step hold")
            elif kind == "focus-rows":
                require(block["type"] in {"table", "rank"}, f"focus-rows requires a table or rank block; got {block['type']!r}")
                row_total = len(block["rows"]) if block["type"] == "table" else len(block["items"])
                rows_sel = action["rows"]
                require(isinstance(rows_sel, list) and all(type(r) is int and 0 <= r < row_total for r in rows_sel),
                        "focus-rows indices must be valid integer row positions")
                if "tone" in action:
                    require(action["tone"] in COLORS, f"Unknown semantic color: {action['tone']!r}")
            elif kind == "spotlight":
                focus = action.get("focus", "panel")
                if "label" in action:
                    require(nonempty_text(action["label"]), "spotlight label must be nonempty text")
                if focus is not None and focus != "panel":
                    if block["type"] == "quadrant":
                        require(focus in QUADRANT_KEYS, f"quadrant spotlight focus must be one of {QUADRANT_KEYS}")
                    elif block["type"] in {"cards", "kpis", "actions", "bridge", "options"}:
                        seq = (block["stages"] if block["type"] == "bridge"
                               else block["tiers"] if block["type"] == "options"
                               else block["items"])
                        require(type(focus) is int and 0 <= focus < len(seq),
                                f"spotlight focus index {focus!r} out of range for {block['type']}")
                    else:
                        require(False, f"sub-item spotlight focus is not supported on {block['type']!r}")
            if "series" in action:
                index = action["series"]
                require((kind == "focus-series" and index is None) or
                        (type(index) is int and 0 <= index < len(block["series"])), "Action series index is out of range")
            if kind == "trace":
                duration = action.get("duration", TRACE_DURATION)
                require(type(duration) is int and duration > 0 and at + duration <= step["hold"],
                        "Trace duration must finish within the step hold")
                action = {**action, "duration": duration}
                traced.add((target, action["series"]))
            if kind == "callout":
                index = action["index"]
                require(type(index) is int and 0 <= index < len(block["categories"]), "Callout point index is out of range")
                require(nonempty_text(action["text"]), "Callout needs text")
                require(target not in directed or (target, action["series"]) in traced,
                        "Callout must follow the trace of its series")
            if kind == "zone":
                start, end = action["start"], action["end"]
                require(type(start) is int and type(end) is int and 0 <= start <= end < len(block["categories"]),
                        "Zone indexes must be ordered and within the category range")
                require("label" not in action or nonempty_text(action["label"]), "Zone label must be text")
            actions.append(action)
        if actions:
            compiled["actions"] = actions
        if "captions" in step:
            captions = step["captions"]
            require(isinstance(captions, list) and captions, "Timed captions must be a nonempty array")
            last = -1
            for caption in captions:
                require(isinstance(caption, dict) and caption.keys() == {"at", "text"} and nonempty_text(caption["text"]),
                        "Timed captions need an at time and text")
                at = caption["at"]
                require(type(at) is int and last < at < step["hold"] and (last >= 0 or at == 0),
                        "Caption times must start at 0 and strictly increase within the step hold")
                last = at
        result.append(compiled)
    return result


def compile_slide(slide, plan, metrics, directory=None, slide_ids=None):
    sid = slide["id"]
    require(nonempty_text(slide.get("title")) and nonempty_text(slide.get("section")), "Slide needs a title and section")
    layout = slide.get("layout", "focus")
    require(slide.get("kind", "content") in KINDS and layout in LAYOUTS, "Unknown slide kind/layout")
    if "chrome" in slide:
        require(slide["chrome"] in CHROMES, f"Unknown slide chrome: {slide['chrome']!r}")
    if "surface" in slide:
        require(slide["surface"] in SURFACES, f"Unknown slide surface: {slide['surface']!r}")
    claim = slide.get("claim")
    require(claim in (None, "observation", "comparison", "hypothesis", "target"), "Unknown claim type")
    steps = slide.get("steps")
    require(isinstance(steps, list) and steps, "Each slide needs at least one step")
    for step in steps:
        require(isinstance(step, dict) and nonempty_text(step.get("text")), "Each step needs spoken or caption text")
        if "spoken" in step:
            require(nonempty_text(step["spoken"]), "step.spoken must be nonempty text")
        if "hold" in step:
            require(type(step["hold"]) is int and step["hold"] > 0, "hold must be positive milliseconds")
    blocks = slide.get("blocks", [])
    require(isinstance(blocks, list), "blocks must be an array")

    used = set()
    block_sources = set()
    custom_metrics = None
    if layout == "custom":
        stage_name = slide.get("customStage")
        require(isinstance(stage_name, str) and ID.fullmatch(stage_name), "custom layout requires a valid customStage ID")
        require("customScript" in plan, "custom layout requires a top-level customScript path")
        declared = slide.get("metricIds", [])
        require(isinstance(declared, list) and all(isinstance(k, str) for k in declared),
                "custom slide metricIds must be an array of metric IDs")
        custom_metrics = {}
        for key in declared:
            metric_number(key, metrics, used, allow_null=True)
            custom_metrics[key] = {"value": metrics[key]["value"], "text": metrics[key]["text"]}

    compiled_blocks = [
        compile_block(block, len(steps), metrics, used, plan=plan, directory=directory,
                      slide_ids=slide_ids, block_sources=block_sources)
        for block in blocks
    ]
    compiled_steps = compile_motion(steps, compiled_blocks)
    narrated = resolve_text({**slide, "blocks": compiled_blocks, "steps": compiled_steps}, metrics, used)
    if custom_metrics is not None:
        narrated["customMetrics"] = custom_metrics
    checks = slide.get("checks", [])
    require(isinstance(checks, list), "checks must be an array")
    for check in checks:
        require(isinstance(check, dict) and check.get("op") in CHECKS, "Unknown comparison check")
        left = metric_number(check.get("left"), metrics, used)
        right = metric_number(check.get("right"), metrics, used)
        require(CHECKS[check["op"]](left, right), f"Comparison failed: {check['left']} ({left}) {check['op']} {check['right']} ({right})")
    refs = slide.get("references", [])
    require(isinstance(refs, list) and all(isinstance(ref, str) and ref in plan["sources"] for ref in refs), "Unknown slide source reference")
    source_ids = set(refs) | block_sources | {source for key in used for source in metrics[key]["sources"]}
    if claim in ("observation", "comparison"):
        require(source_ids and nonempty_text(narrated.get("scope")), "Observed claims need sources and a visible scope")
    if claim == "comparison":
        require(len(used) >= 2 and checks, "Comparisons need two or more metrics and an explicit check")

    english = plan["meta"].get("lang", "zh-CN").startswith("en")
    prefixes = {"hypothesis": "Hypothesis · " if english else "待验证 · ", "target": "Target · " if english else "目标 · "}
    if claim in prefixes:
        narrated["title"] = prefixes[claim] + narrated["title"]
    cited = []
    for source_id in sorted(source_ids):
        source = plan["sources"][source_id]
        label = source.get("label", Path(source["path"]).name)
        cited.append(" · ".join(part for part in (label, source.get("locator")) if part))
    narrated["source"] = " ｜ ".join(filter(None, [narrated.get("scope"), *cited]))
    return narrated, {"id": sid, "claim": claim, "metricIds": sorted(used), "sourceIds": sorted(source_ids),
                      "scope": narrated.get("scope"), "checks": checks, "steps": len(steps)}


def _load_custom_script(raw_path, directory):
    require(isinstance(raw_path, str) and raw_path.endswith(".js") and not Path(raw_path).is_absolute(),
            "customScript must be a relative .js file path")
    resolved = (directory / raw_path).resolve()
    require(resolved.is_relative_to(directory.resolve()) and not (directory / raw_path).is_symlink() and resolved.is_file(),
            f"customScript {raw_path!r} must be a local non-symlinked file inside the plan directory")
    code = resolved.read_text(encoding="utf-8")
    require(not FORBIDDEN_CUSTOM_JS.search(code),
            "customScript may not invoke fetch, XMLHttpRequest, ES module imports, or external URLs")
    node_exe = shutil.which("node")
    if node_exe:
        chk = subprocess.run([node_exe, "--check", str(resolved)], capture_output=True, text=True, check=False)
        require(chk.returncode == 0, f"Syntax error in customScript {raw_path!r}: {chk.stderr.strip()}")
    return code


def compile_plan(plan, directory, style_override=None, playbooks_dir=None):
    require(isinstance(plan, dict), "Plan must be a JSON object")
    meta, brief, slides = plan.get("meta"), plan.get("brief"), plan.get("slides")
    require(isinstance(meta, dict) and nonempty_text(meta.get("title")), "meta.title is required")
    require(meta.get("lang", "zh-CN") in ("zh-CN", "en", "en-US"), "Unsupported language")
    require(meta.get("theme", "emerald") in THEMES, "Unknown stage theme")
    if "surface" in meta:
        require(meta["surface"] in SURFACES, f"Unknown meta.surface: {meta['surface']!r}")
    if "speech" in meta:
        require(isinstance(meta["speech"], bool), "meta.speech must be a boolean")
    require(isinstance(brief, dict) and all(nonempty_text(brief.get(key)) for key in ("audience", "decision", "thesis")),
            "brief must specify audience, decision and thesis")
    style, style_source = resolve_style(meta, brief, style_override)
    require(isinstance(slides, list) and slides, "At least one slide is required")
    require(isinstance(plan.get("sources"), dict) and isinstance(plan.get("metrics"), dict), "sources and metrics must be objects")
    for key, source in plan["sources"].items():
        require(isinstance(source, dict) and nonempty_text(source.get("path")), f"Source {key} needs a relative file path")
        require(not Path(source["path"]).is_absolute(), f"Source {key} requires a path relative to the plan")
        require((directory / source["path"]).is_file(), f"Source file for {key} does not exist")
        require(all(nonempty_text(source[field]) for field in ("label", "locator") if field in source),
                f"Source {key} has an invalid label or locator")
    custom_js = _load_custom_script(plan["customScript"], directory) if "customScript" in plan else None
    expanded_specs = expand_metric_templates(plan)
    metrics = resolve_metrics(plan, directory)
    galaxy = galaxy_evidence = None
    if "galaxy" in plan:
        galaxy, galaxy_evidence = compile_galaxy(plan["galaxy"], plan["sources"], metrics, directory)
    slide_ids = set()
    for slide in slides:
        require(isinstance(slide, dict), "Each slide must be an object")
        sid = slide.get("id")
        require(isinstance(sid, str) and ID.fullmatch(sid) and sid not in slide_ids, f"Invalid or duplicate slide ID: {sid!r}")
        slide_ids.add(sid)
    playbook_meta = None
    if "playbook" in meta and meta["playbook"] is not None:
        playbook_meta = validate_plan_against_playbook(plan, slides, meta["playbook"], root=playbooks_dir)
    cover_count = 0
    rendered, evidence = [], []
    for slide in slides:
        sid = slide["id"]
        try:
            if slide.get("layout") == "galaxy":
                require(galaxy and slide.get("kind") == "cover", "Galaxy layout needs a cover slide and a galaxy plan")
                cover_count += 1
                refs = slide.get("references", [])
                require(isinstance(refs, list), "references must be an array")
                slide = {**slide, "references": [*refs, galaxy_evidence["source"]]}
            compiled, entry = compile_slide(slide, plan, metrics, directory=directory, slide_ids=slide_ids)
            allowed_focus = {node["name"] for node in galaxy["tree"]} if galaxy and slide.get("layout") == "galaxy" else set()
            for step in compiled["steps"]:
                if "focus" in step:
                    name = step["focus"]
                    require(allowed_focus and (name is None or isinstance(name, str) and name in allowed_focus),
                            f"Galaxy focus must be null or the name of a top-level node; got {name!r}")
        except ValueError as exc:
            raise ValueError(f"Slide {sid}: {exc}") from exc
        rendered.append(compiled)
        evidence.append(entry)
    proof = {"brief": resolve_text(brief, metrics, set()), "sources": plan["sources"],
             "metrics": {key: {**expanded_specs[key], **value} for key, value in metrics.items()}, "slides": evidence}
    if playbook_meta is not None:
        proof["playbook"] = playbook_meta
    compiled = {"meta": {**meta, "style": style, "styleSource": style_source}, "slides": rendered}
    if custom_js is not None:
        compiled["customJs"] = custom_js
    if galaxy:
        require(cover_count == 1, "A galaxy plan needs exactly one cover with layout 'galaxy'")
        compiled["galaxy"] = galaxy
        proof["galaxy"] = galaxy_evidence
    return compiled, proof


def dump(value):
    return json.dumps(value, ensure_ascii=False, allow_nan=False, indent=2)


def prepare_narration(step, speech=False, audio_rel=None):
    cue = {**step, "audio": audio_rel, "speech": bool(speech)}
    if "actions" in step or "captions" in step:
        cue["dur"] = step["hold"] / 1000
    if "captions" in step:
        cue["segs"] = [caption["text"] for caption in step["captions"]]
        cue["captionStarts"] = [caption["at"] for caption in step["captions"]]
    return cue


def _copy_prebaked_audio(plan_dir, root, slides):
    audio_map = {}
    if plan_dir is None:
        return audio_map
    src_audio_dir = plan_dir / "assets/audio"
    if src_audio_dir.is_symlink() or not src_audio_dir.is_dir():
        return audio_map
    base_resolved = src_audio_dir.resolve()
    dst_audio_dir = root / "assets/audio"
    for slide in slides:
        sid = slide["id"]
        for step_no in range(1, len(slide["steps"]) + 1):
            fname = f"{sid}-{step_no}.mp3"
            candidate = src_audio_dir / fname
            if candidate.is_symlink() or not candidate.is_file():
                continue
            resolved = candidate.resolve()
            if not resolved.is_relative_to(base_resolved) or resolved.stat().st_size <= 512:
                continue
            dst_audio_dir.mkdir(parents=True, exist_ok=True)
            shutil.copyfile(resolved, dst_audio_dir / fname)
            audio_map[(sid, step_no)] = f"assets/audio/{fname}"
    return audio_map


def write_deck(root, compiled, proof, resources, plan_dir=None):
    js, css, tools = root / "assets/js", root / "assets/css", root / "tools"
    for directory in (js, css, tools):
        directory.mkdir(parents=True)
    shutil.copyfile(resources.parent / "LICENSE", root / "LICENSE")
    meta = compiled["meta"]
    galaxy = compiled.get("galaxy")
    language = meta.get("lang", "zh-CN")
    theme = meta.get("theme", "emerald")
    style = meta["style"]
    draw_galaxy = galaxy is not None and style == "cinematic"
    english = language.startswith("en")
    html_source = (resources / "template.html").read_text(encoding="utf-8")
    html_source = html_source.replace('lang="zh-CN"', f'lang="{language}"')
    html_source = html_source.replace('data-theme="emerald"', f'data-theme="{theme}" data-style="{style}"')
    html_source = html_source.replace("<title>Executive Data Deck</title>", f"<title>{html.escape(meta['title'])}</title>")
    if draw_galaxy and galaxy["data"]["brand"]:
        marker = '<script src="assets/js/cosmos.js"></script>'
        logo_scripts = '<script src="assets/js/vendor/three.min.js"></script>\n<script src="assets/js/galaxy-logo.js"></script>'
        html_source = html_source.replace(marker, logo_scripts + "\n" + marker)
        vendor = js / "vendor"
        vendor.mkdir()
        for name in ("three.min.js", "three-LICENSE.txt"):
            shutil.copyfile(resources / "vendor" / name, vendor / name)
        shutil.copyfile(resources / "galaxy-logo.js", js / "galaxy-logo.js")
    if english:
        for zh, en in (("下一步", "Next"), ("上一步", "Previous"), ("自动播放", "Auto-play"),
                       ("静音", "Mute"), ("字幕", "Captions"), ("全屏", "Fullscreen"), ("纯净画面", "Clean view")):
            html_source = html_source.replace(zh, en)
    (root / "index.html").write_text(html_source, encoding="utf-8")

    core, composer, player = split_runtime((resources / "runtime-engine.js").read_text(encoding="utf-8"))
    (js / "core.js").write_text(core, encoding="utf-8")
    custom_prefix = ("window.CV_CUSTOM_STAGES = window.CV_CUSTOM_STAGES || {};\n" + compiled["customJs"] + "\n") if "customJs" in compiled else ""
    (js / "slides.js").write_text(composer + custom_prefix + (resources / "plan-slides.js").read_text(encoding="utf-8"), encoding="utf-8")
    (js / "player.js").write_text(player, encoding="utf-8")
    shutil.copyfile(resources / "plot-kit.js", js / "plots.js")
    shutil.copyfile(resources / ("data-galaxy.js" if draw_galaxy else "orbital-stage.js"), js / "cosmos.js")
    shutil.copyfile(resources / "cinema-stage.css", css / "stage.css")
    custom_css = "\n".join((resources / name).read_text(encoding="utf-8") for name in ("plan-layout.css", "report-styles.css"))
    (css / "custom.css").write_text(custom_css, encoding="utf-8")
    data = {"cineveritasLicense": "MIT", "theme": theme, "style": style,
            "meta": {"title": meta["title"], "subtitle": meta.get("subtitle", ""),
                                     "badge": "", "kicker": "EXECUTIVE BRIEFING" if english else "数据汇报"},
            "cosmos": {"emblem": "", "l1Label": "", "l2Label": "", "leafLabel": ""}}
    if galaxy:
        data["galaxy"] = galaxy["data"] if draw_galaxy else {**galaxy["data"], "brand": None}
    display_plan = {"meta": meta, "slides": compiled["slides"]}
    (js / "data.js").write_text("window.DECK_DATA = " + dump(data) + ";\nwindow.DECK_PLAN = " + dump(display_plan) + ";\n", encoding="utf-8")
    hierarchy = galaxy["tree"] if galaxy else []
    (js / "data-extra.js").write_text("window.DECK_EXTRA = " + dump({"hierarchy": hierarchy}) + ";\n", encoding="utf-8")
    speech_enabled = bool(meta.get("speech", False))
    audio_map = _copy_prebaked_audio(plan_dir, root, compiled["slides"])
    narration = {
        slide["id"]: [
            prepare_narration(step, speech=speech_enabled, audio_rel=audio_map.get((slide["id"], idx)))
            for idx, step in enumerate(slide["steps"], start=1)
        ]
        for slide in compiled["slides"]
    }
    (tools / "narration.json").write_text(dump(narration) + "\n", encoding="utf-8")
    (tools / "evidence.json").write_text(dump(proof) + "\n", encoding="utf-8")
    (js / "timeline.js").write_text(compile_js(narration, root / "assets/audio", "assets/audio", 4.2), encoding="utf-8")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--plan", required=True, type=Path, help="JSON plan; source paths are relative to this file")
    parser.add_argument("--out", required=True, type=Path, help="New or empty directory for the generated deck")
    parser.add_argument("--style", choices=STYLE_OPTIONS, help="Override the plan style or choose auto to infer it")
    parser.add_argument("--overwrite", action="store_true", help="Atomically replace an existing output directory")
    args = parser.parse_args()
    try:
        plan_path = args.plan.resolve()
        require(not args.out.is_symlink(), "Output must be a real directory, not a symlink")
        output = args.out.resolve()
        if not args.overwrite:
            require(not output.exists() or (output.is_dir() and not any(output.iterdir())),
                    "Output must be new or empty (pass --overwrite to replace an existing build)")
        else:
            require(not output.exists() or output.is_dir(), "Output path exists and is not a directory")
        compiled, proof = compile_plan(json.loads(plan_path.read_text(encoding="utf-8")), plan_path.parent, args.style)
        output.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(prefix=".cineveritas-", dir=output.parent) as scratch:
            deliverable = Path(scratch) / "deck"
            write_deck(deliverable, compiled, proof, Path(__file__).resolve().parents[1] / "resources", plan_dir=plan_path.parent)
            if args.overwrite and output.exists():
                shutil.rmtree(output)
            deliverable.rename(output)
    except (OSError, ValueError) as exc:
        print(f"[ERROR] {exc}", file=sys.stderr)
        return 1
    print(f"[OK] Built {len(compiled['slides'])} slides in {compiled['meta']['style']} style "
          f"with {len(proof['metrics'])} verified metrics: {output / 'index.html'}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
