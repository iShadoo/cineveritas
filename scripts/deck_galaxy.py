"""Compile verified hierarchy counts and a local vector logo for a galaxy cover."""

import csv
import re
import xml.etree.ElementTree as ET
from pathlib import Path

from deck_evidence import _number, read_source


SVG = "{http://www.w3.org/2000/svg}"
COLOR = re.compile(r"#[0-9A-Fa-f]{6}\Z")
PATH = re.compile(r"[MmLlHhVvCcSsQqTtAaZz0-9+.,\sEe-]+\Z")
MAX_SAFE_COUNT = 2**53 - 1


def text(value):
    return isinstance(value, str) and bool(value.strip())


def brand_data(spec, directory):
    if spec is None:
        return None
    if not isinstance(spec, dict) or not text(spec.get("path")) or not text(spec.get("label")):
        raise ValueError("galaxy.brand needs a local SVG path and an accessible label")
    color = spec.get("color", "#2DD48F")
    if not isinstance(color, str) or not COLOR.fullmatch(color):
        raise ValueError("galaxy.brand.color must be a six-digit hex color")
    path = Path(spec["path"])
    if path.is_absolute() or path.suffix.lower() != ".svg":
        raise ValueError("galaxy.brand.path must be a relative SVG file")
    if not (directory / path).resolve().is_relative_to(Path(directory).resolve()):
        raise ValueError("galaxy.brand.path must stay inside the plan directory")
    source = (directory / path).read_text(encoding="utf-8-sig")
    if re.search(r"<!\s*(DOCTYPE|ENTITY)\b", source, re.I):
        raise ValueError("galaxy SVG must contain local vector geometry only")
    try:
        root = ET.fromstring(source)
    except ET.ParseError as error:
        raise ValueError(f"Cannot read galaxy SVG: {error}") from error
    if root.tag not in ("svg", SVG + "svg"):
        raise ValueError("galaxy brand file must have an SVG root")

    paths = []
    for node in root.iter():
        tag = node.tag.removeprefix(SVG)
        if tag in ("title", "desc", "metadata"):
            continue
        if tag not in ("svg", "g", "path") or (tag == "svg" and node is not root):
            raise ValueError(f"Unsupported galaxy SVG element {tag!r}; export flattened closed paths")
        if any(key.split("}")[-1] in {"transform", "href", "clip-path", "mask", "filter"} for key in node.attrib):
            raise ValueError("galaxy SVG paths must be flattened without transforms, references or clipping")
        if tag != "path":
            continue
        geometry = node.get("d", "").strip()
        contours = re.split(r"(?=[Mm])", geometry)[1:]
        if (not PATH.fullmatch(geometry) or geometry[:1] != "M" or not contours
                or any(not re.fullmatch(r"M[^MmZz]+[Zz]\s*", part) for part in contours)):
            raise ValueError("Each brand contour must start with absolute M and close with Z")
        paths.append(geometry)
    if not paths:
        raise ValueError("galaxy brand file needs at least one closed SVG path")
    return {"label": spec["label"].strip(), "color": color, "paths": paths}


def path_keys(row, fields):
    result = []
    gap = False
    for field in fields:
        value = row[field]
        if value is None or (isinstance(value, str) and not value.strip()):
            gap = True
            continue
        if gap:
            raise ValueError(f"galaxy row has a value in {field!r} after a missing parent")
        if not isinstance(value, str):
            raise ValueError(f"galaxy level {field!r} needs text labels")
        result.append(value.strip())
    return tuple(result)


def path_counts(rows, fields, count_field, entity_field):
    counts = {}
    distinct = {}
    for row_index, row in enumerate(rows, 1):
        value_field = count_field or entity_field
        missing = [name for name in (*fields, value_field) if name not in row]
        if missing:
            raise ValueError(f"galaxy row {row_index} has missing fields: {', '.join(missing)}")
        keys = path_keys(row, fields)
        if count_field:
            count = _number(row[count_field])
            if count < 0 or count != count.to_integral_value() or count > MAX_SAFE_COUNT:
                raise ValueError(f"galaxy row {row_index} needs a nonnegative integer count")
            if count == 0:
                continue
        else:
            value = row[entity_field]
            if not (text(value) or type(value) is int):
                raise ValueError(f"galaxy row {row_index} needs a nonempty text or integer entity ID")
            identity = str(value).strip()
            if identity in distinct:
                if distinct[identity] != keys:
                    raise ValueError(f"galaxy row {row_index} assigns one entity to multiple paths; settle its primary attribution")
                continue
            distinct[identity] = keys
            count = 1
        counts[keys] = counts.get(keys, 0) + int(count)
    return counts


def build_tree(counts, depth):
    root = {}
    levels = [0] * depth
    for keys, count in counts.items():
        branches = root
        for level, name in enumerate(keys):
            if name not in branches:
                branches[name] = {"name": name, "count": 0, "own": 0, "children": {}}
                levels[level] += 1
            node = branches[name]
            node["count"] += count
            if level == len(keys) - 1:
                node["own"] += count
            branches = node["children"]

    def serialize(branches):
        return [{**node, "children": serialize(node["children"])}
                for node in sorted(branches.values(), key=lambda n: (-n["count"], n["name"]))]

    return serialize(root), levels


def compile_galaxy(spec, sources, metrics, directory):
    if not isinstance(spec, dict):
        raise ValueError("galaxy must be an object")
    source_id = spec.get("source")
    if not isinstance(source_id, str) or source_id not in sources:
        raise ValueError("galaxy.source must reference a declared source")
    levels = spec.get("levels")
    if (not isinstance(levels, list) or not 1 <= len(levels) <= 3
            or any(not isinstance(level, dict) or not all(text(level.get(k)) for k in ("field", "label")) for level in levels)):
        raise ValueError("galaxy.levels needs one to three field and label pairs")
    fields = [level["field"] for level in levels]
    if len(set(fields)) != len(fields) or not text(spec.get("entityLabel")):
        raise ValueError("galaxy needs distinct level fields and an entityLabel")
    count_field, entity_field = spec.get("countField"), spec.get("entityField")
    fields_present = [value for value in (count_field, entity_field) if value is not None]
    if len(fields_present) != 1 or not text(fields_present[0]) or fields_present[0] in fields:
        raise ValueError("galaxy requires exactly one countField or entityField separate from levels")

    source = sources[source_id]
    source_path = Path(str(source.get("path", "")))
    if source_path.is_absolute() or not (directory / source_path).resolve().is_relative_to(Path(directory).resolve()):
        raise ValueError(f"galaxy source {source_id!r} path must stay inside the plan directory")
    try:
        rows = read_source(directory / source_path, source)
    except csv.Error as error:
        raise ValueError(f"Cannot read galaxy source {source_id!r}: {error}") from error
    counts = path_counts(rows, fields, count_field, entity_field)
    total = sum(counts.values())
    unassigned = counts.get((), 0)
    tree, node_counts = build_tree(counts, len(levels))
    if not tree or total > MAX_SAFE_COUNT:
        raise ValueError("galaxy requires a populated hierarchy within the exact integer range")
    metric = spec.get("totalMetric")
    if metric is not None and (not isinstance(metric, str) or metric not in metrics or metrics[metric]["value"] != total):
        raise ValueError(f"galaxy total ({total}) does not match metric {metric!r}")

    brand = brand_data(spec.get("brand"), directory)
    visual = {"labels": [level["label"].strip() for level in levels], "entityLabel": spec["entityLabel"].strip(),
              "nodeCounts": node_counts,
              "total": total, "unassigned": unassigned, "brand": brand}
    evidence = {"source": source_id, "levels": levels, "nodeCounts": node_counts, "entityLabel": visual["entityLabel"],
                "total": total, "assigned": total - unassigned, "unassigned": unassigned}
    if metric is not None:
        evidence["totalMetric"] = metric
    evidence["countField" if count_field else "entityField"] = count_field or entity_field
    return {"data": visual, "tree": tree}, evidence
