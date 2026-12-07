"""Compile governance, quadrant-classification, bridge, option-tier, and whitelisted ledger blocks."""

from collections import Counter
import math
from pathlib import Path

from deck_evidence import _is_missing, _number, filter_rows, read_source

QUADRANT_KEYS = ("q1", "q2", "q3", "q4")
DEFAULT_QUAD_TONES = {"q1": "accent", "q2": "amber", "q3": "slate", "q4": "blue"}
GOLDEN_ANGLE = math.pi * (3.0 - math.sqrt(5.0))


def _require(condition: bool, message: str) -> None:
    if not condition:
        raise ValueError(message)


def _nonempty(value) -> bool:
    return isinstance(value, str) and bool(value.strip())


def _transform_val(val: float, scale: str) -> float:
    if scale == "log":
        return math.copysign(math.log1p(abs(val)), val)
    if scale == "sqrt":
        return math.copysign(math.sqrt(abs(val)), val)
    return val


def _piecewise_pos(val: float, lo: float, thresh: float, hi: float, split: float,
                   pad_lo: float, pad_mid: float, pad_hi: float, scale: str) -> float:
    t_val = _transform_val(val, scale)
    t_lo = _transform_val(min(lo, thresh), scale)
    t_th = _transform_val(thresh, scale)
    t_hi = _transform_val(max(hi, thresh), scale)
    if val < thresh:
        span = t_th - t_lo
        ratio = 0.45 if span <= 1e-9 else (t_val - t_lo) / span
        return pad_lo + max(0.0, min(1.0, ratio)) * ((split - pad_mid) - pad_lo)
    span = t_hi - t_th
    ratio = 0.55 if span <= 1e-9 else (t_val - t_th) / span
    return (split + pad_mid) + max(0.0, min(1.0, ratio)) * (pad_hi - (split + pad_mid))


def compile_quadrant_block(block: dict, plan: dict, directory: Path, metrics: dict,
                           used: set, block_sources: set, colors: set, metric_or_literal) -> dict:
    source_id = block.get("source")
    _require(isinstance(source_id, str) and source_id in plan["sources"],
             f"quadrant block requires a declared source (got {source_id!r})")
    src_spec = plan["sources"][source_id]
    all_rows = read_source(directory / src_spec["path"], src_spec)
    rows = filter_rows(all_rows, block.get("where", {}), "quadrant.where")
    _require(bool(rows), f"quadrant block on source {source_id!r} matched 0 rows")
    block_sources.add(source_id)

    x_spec, y_spec = block.get("x"), block.get("y")
    _require(isinstance(x_spec, dict) and isinstance(y_spec, dict), "quadrant requires 'x' and 'y' axis specs")
    x_field, y_field = x_spec.get("field"), y_spec.get("field")
    _require(_nonempty(x_field) and any(x_field in r for r in rows), f"quadrant unknown x.field {x_field!r}")
    _require(_nonempty(y_field) and any(y_field in r for r in rows), f"quadrant unknown y.field {y_field!r}")
    _require(_nonempty(x_spec.get("label")) and _nonempty(y_spec.get("label")), "quadrant x and y require nonempty labels")
    x_thresh = float(metric_or_literal(x_spec.get("threshold"), metrics, used))
    y_thresh = float(metric_or_literal(y_spec.get("threshold"), metrics, used))
    x_scale = x_spec.get("scale", "sqrt")
    y_scale = y_spec.get("scale", "sqrt")
    _require(x_scale in {"linear", "sqrt", "log"} and y_scale in {"linear", "sqrt", "log"},
             "quadrant axis scale must be 'linear', 'sqrt', or 'log'")

    size_field = block.get("sizeField")
    if size_field is not None:
        _require(_nonempty(size_field) and any(size_field in r for r in rows), f"quadrant unknown sizeField {size_field!r}")
    weight_field = block.get("weightField")
    if weight_field is not None:
        _require(_nonempty(weight_field) and any(weight_field in r for r in rows), f"quadrant unknown weightField {weight_field!r}")
    group_field = block.get("groupField")
    group_map = {}
    compiled_groups = []
    if group_field is not None:
        _require(_nonempty(group_field) and any(group_field in r for r in rows), f"quadrant unknown groupField {group_field!r}")
        raw_groups = block.get("groups", [])
        _require(isinstance(raw_groups, list) and bool(raw_groups), "quadrant with groupField requires a nonempty 'groups' legend list")
        for g in raw_groups:
            _require(isinstance(g, dict) and _nonempty(g.get("value")) and _nonempty(g.get("label")),
                     "Each quadrant group needs 'value' and 'label'")
            tone = g.get("color", "accent")
            _require(tone in colors, f"Unknown quadrant group color: {tone!r}")
            group_map[g["value"]] = tone
            compiled_groups.append({"value": g["value"], "label": g["label"], "color": tone})

    parsed = []
    for row in rows:
        xv = 0.0 if _is_missing(row.get(x_field)) else float(_number(row.get(x_field)))
        yv = 0.0 if _is_missing(row.get(y_field)) else float(_number(row.get(y_field)))
        sv = 1.0 if (size_field is None or _is_missing(row.get(size_field))) else max(0.0, float(_number(row.get(size_field))))
        wv = 1.0 if (weight_field is None or _is_missing(row.get(weight_field))) else max(0.0, float(_number(row.get(weight_field))))
        qk = ("q1" if xv >= x_thresh else "q2") if yv >= y_thresh else ("q4" if xv >= x_thresh else "q3")
        gv = str(row.get(group_field, "")) if group_field else ""
        parsed.append((xv, yv, sv, wv, qk, gv))

    xs = [p[0] for p in parsed]
    ys = [p[1] for p in parsed]
    ss = [p[2] for p in parsed]
    x_min, x_max = min(xs), max(xs)
    y_min, y_max = min(ys), max(ys)
    s_min, s_max = min(ss), max(ss)
    split_x, split_y = 0.45, 0.49
    default_r = 5.0 if len(parsed) <= 220 else 3.1

    coord_Buckets: Counter = Counter()
    points = []
    q_counts = {k: 0 for k in QUADRANT_KEYS}
    q_weights = {k: 0.0 for k in QUADRANT_KEYS}
    total_weight = sum(p[3] for p in parsed) or 1.0

    for xv, yv, sv, wv, qk, gv in parsed:
        q_counts[qk] += 1
        q_weights[qk] += wv
        nx = _piecewise_pos(xv, x_min, x_thresh, x_max, split_x, 0.055, 0.035, 0.945, x_scale)
        # Note: in normalized plot space ny=0 is bottom and ny=1 is top; frontend flips Y cleanly
        ny = _piecewise_pos(yv, y_min, y_thresh, y_max, 1.0 - split_y, 0.06, 0.04, 0.935, y_scale)
        b_key = (qk, round(nx, 2), round(ny, 2))
        dup_rank = coord_Buckets[b_key]
        coord_Buckets[b_key] += 1
        if dup_rank > 0:
            ang = dup_rank * GOLDEN_ANGLE
            rad = min(0.085, 0.013 * math.sqrt(dup_rank))
            nx += math.cos(ang) * rad
            ny += math.sin(ang) * rad * 0.85
        # Strictly clamp inside the point's true quadrant box
        x_lo, x_hi = (split_x + 0.028, 0.955) if qk in ("q1", "q4") else (0.045, split_x - 0.028)
        y_lo, y_hi = (1.0 - split_y + 0.032, 0.945) if qk in ("q1", "q2") else (0.05, 1.0 - split_y - 0.032)
        nx = max(x_lo, min(x_hi, nx))
        ny = max(y_lo, min(y_hi, ny))

        if size_field is not None and s_max > s_min:
            r_px = 5.4 + 5.6 * math.sqrt((sv - s_min) / (s_max - s_min))
        else:
            r_px = default_r
        tone = group_map.get(gv, DEFAULT_QUAD_TONES[qk]) if group_field else DEFAULT_QUAD_TONES[qk]
        points.append([round(nx, 4), round(ny, 4), round(r_px, 2), qk, tone])

    quad_specs = block.get("quadrants")
    _require(isinstance(quad_specs, dict) and set(quad_specs.keys()) == set(QUADRANT_KEYS),
             "quadrant block requires 'quadrants' object with keys q1, q2, q3, and q4")
    compiled_quads = {}
    total_n = len(parsed)
    for qk in QUADRANT_KEYS:
        cell = quad_specs[qk]
        _require(isinstance(cell, dict) and _nonempty(cell.get("tag")) and _nonempty(cell.get("text")) and _nonempty(cell.get("action")),
                 f"quadrant.{qk} requires nonempty tag, text, and action")
        tone = cell.get("tone", DEFAULT_QUAD_TONES[qk])
        _require(tone in colors, f"Unknown quadrant.{qk} tone: {tone!r}")
        cnt = q_counts[qk]
        share_pct = round(100.0 * cnt / total_n, 1)
        weight_pct = round(100.0 * q_weights[qk] / total_weight, 1) if weight_field else None
        pins = cell.get("pins", [])
        _require(isinstance(pins, list) and len(pins) <= 4 and all(_nonempty(p) for p in pins),
                 f"quadrant.{qk}.pins must be at most 4 nonempty strings")
        compiled_quads[qk] = {
            **cell,
            "tone": tone,
            "count": cnt,
            "sharePct": share_pct,
            **({"weightPct": weight_pct} if weight_pct is not None else {}),
            "headline": cell.get("headline") or f"{cnt:,} ({share_pct}%)",
            "pins": pins,
        }

    return {
        **block,
        "splitX": split_x,
        "splitY": split_y,
        "totalCount": total_n,
        "x": {**x_spec, "threshold": x_thresh},
        "y": {**y_spec, "threshold": y_thresh},
        "groups": compiled_groups,
        "points": points,
        "quadrants": compiled_quads,
    }


def compile_bridge_block(block: dict, colors: set) -> dict:
    stages = block.get("stages")
    _require(isinstance(stages, list) and 2 <= len(stages) <= 5, "bridge block requires 2 to 5 stages")
    compiled = []
    for idx, st in enumerate(stages):
        _require(isinstance(st, dict) and _nonempty(st.get("title")), f"bridge stage {idx + 1} requires a title")
        tone = st.get("tone", "accent" if st.get("emphasis") else "slate")
        _require(tone in colors, f"Unknown bridge stage tone: {tone!r}")
        pts = st.get("points", [])
        _require(isinstance(pts, list) and all(
            _nonempty(p) or (isinstance(p, dict) and _nonempty(p.get("label")) and _nonempty(p.get("text")))
            for p in pts
        ), f"bridge stage {idx + 1} points must be strings or {{label, text}} objects")
        compiled.append({**st, "tone": tone})
    return {**block, "stages": compiled}


def compile_options_block(block: dict, colors: set) -> dict:
    tiers = block.get("tiers")
    _require(isinstance(tiers, list) and 2 <= len(tiers) <= 4, "options block requires 2 to 4 tiers")
    compiled = []
    for idx, tr in enumerate(tiers):
        _require(isinstance(tr, dict) and _nonempty(tr.get("badge")) and _nonempty(tr.get("title"))
                 and _nonempty(tr.get("deliverable")),
                 f"options tier {idx + 1} requires badge, title, and deliverable")
        pts = tr.get("points")
        _require(isinstance(pts, list) and bool(pts) and all(_nonempty(p) for p in pts),
                 f"options tier {idx + 1} requires nonempty points list")
        tone = tr.get("tone", "accent" if tr.get("recommended") else ("blue" if idx == 1 else "slate"))
        _require(tone in colors, f"Unknown options tier tone: {tone!r}")
        compiled.append({**tr, "tone": tone})
    return {**block, "tiers": compiled}


def compile_ledger_block(block: dict, plan: dict, directory: Path, slide_ids: set,
                         block_sources: set, colors: set) -> dict:
    source_id = block.get("source")
    _require(isinstance(source_id, str) and source_id in plan["sources"],
             f"ledger block requires a declared source (got {source_id!r})")
    src_spec = plan["sources"][source_id]
    all_rows = read_source(directory / src_spec["path"], src_spec)
    rows = filter_rows(all_rows, block.get("where", {}), "ledger.where")
    _require(bool(rows), f"ledger block on source {source_id!r} matched 0 rows")
    block_sources.add(source_id)

    columns = block.get("columns")
    _require(isinstance(columns, list) and bool(columns), "ledger block requires a nonempty 'columns' list")
    whitelist: set[str] = set()
    compiled_cols = []
    for col in columns:
        _require(isinstance(col, dict) and _nonempty(col.get("field")) and _nonempty(col.get("label")),
                 "Each ledger column requires 'field' and 'label'")
        field = col["field"]
        _require(any(field in r for r in rows), f"ledger unknown column field {field!r}")
        align = col.get("align", "left")
        _require(align in {"left", "right"}, "ledger column align must be 'left' or 'right'")
        whitelist.add(field)
        c_out = {"field": field, "label": col["label"], "align": align}
        if col.get("badge"):
            c_out["badge"] = True
        if "toneField" in col:
            tf = col["toneField"]
            _require(_nonempty(tf) and any(tf in r for r in rows), f"ledger unknown toneField {tf!r}")
            whitelist.add(tf)
            c_out["toneField"] = tf
        compiled_cols.append(c_out)

    compiled_filters = []
    for flt in block.get("filters", []):
        _require(isinstance(flt, dict) and _nonempty(flt.get("field")) and _nonempty(flt.get("label")),
                 "Each ledger filter requires 'field' and 'label'")
        f_field = flt["field"]
        _require(any(f_field in r for r in rows), f"ledger unknown filter field {f_field!r}")
        kind = flt.get("kind", "select")
        _require(kind in {"pills", "select"}, "ledger filter kind must be 'pills' or 'select'")
        whitelist.add(f_field)
        if "options" in flt:
            opts = flt["options"]
            _require(isinstance(opts, list) and bool(opts)
                     and all(isinstance(o, dict) and _nonempty(o.get("value")) and _nonempty(o.get("label")) for o in opts),
                     f"ledger filter {f_field!r} options must provide value and label")
        else:
            counts = Counter(str(r.get(f_field, "")).strip() for r in rows if not _is_missing(r.get(f_field)))
            opts = [{"value": val, "label": f"{val} ({cnt})"} for val, cnt in counts.most_common()]
        compiled_filters.append({
            "field": f_field,
            "label": flt["label"],
            "kind": kind,
            "allLabel": flt.get("allLabel") or f"{flt['label']} ({len(rows)})",
            "options": opts,
        })

    search_fields = block.get("searchFields", [])
    _require(isinstance(search_fields, list) and all(_nonempty(sf) and any(sf in r for r in rows) for sf in search_fields),
             "ledger searchFields must reference existing columns")
    whitelist.update(search_fields)

    drill = block.get("drillDown")
    if drill is not None:
        _require(isinstance(drill, dict)
                 and _nonempty(drill.get("targetSlide")) and drill["targetSlide"] in slide_ids
                 and _nonempty(drill.get("sourceField")) and any(drill["sourceField"] in r for r in rows)
                 and _nonempty(drill.get("targetField")),
                 "ledger drillDown requires valid targetSlide, sourceField, and targetField")
        whitelist.add(drill["sourceField"])

    back = block.get("backSlide")
    if back is not None:
        _require(isinstance(back, dict) and _nonempty(back.get("targetSlide"))
                 and back["targetSlide"] in slide_ids and _nonempty(back.get("label")),
                 "ledger backSlide requires valid targetSlide and label")

    export_csv = block.get("exportCsv")
    if export_csv is not None:
        _require(isinstance(export_csv, dict) and _nonempty(export_csv.get("filename"))
                 and export_csv["filename"].endswith(".csv"),
                 "ledger exportCsv requires a .csv filename")

    # Physically strip all non-whitelisted columns from serialized rows
    ordered_fields = sorted(whitelist)
    sanitized_rows = [
        {k: ("" if r.get(k) is None else str(r.get(k))) for k in ordered_fields}
        for r in rows
    ]

    return {
        **block,
        "columns": compiled_cols,
        "filters": compiled_filters,
        "searchFields": search_fields,
        "rows": sanitized_rows,
        "totalRows": len(sanitized_rows),
    }
