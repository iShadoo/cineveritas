#!/usr/bin/env python3
"""Profile local tabular input and resolve a deck plan's evidence from raw rows."""

import argparse
import csv
import json
import math
import re
import statistics
from decimal import Decimal, InvalidOperation
from pathlib import Path

NUMBER = re.compile(r"[+-]?(?:[0-9]+|[0-9]{1,3}(?:,[0-9]{3})+)(?:\.[0-9]+)?(?:[eE][+-]?[0-9]+)?")
FENCE = re.compile(r"^\s{0,3}(\x60{3,}|~{3,})")
SEPARATOR = re.compile(r":?-{1,}:?")
DERIVED_OPS = {"difference", "ratio", "share", "changePct", "product", "sumMetrics", "pvmVolume", "pvmPrice"}
ROW_OPS = {"sum", "count", "mean", "median", "min", "max", "distinct", "percentile", "topShare", "subsetShare"}
ENTITY_OPS = {"sum", "count", "mean", "median", "min", "max", "distinct"}
FILTER_OPS = {"eq", "ne", "gt", "gte", "lt", "lte", "in", "notIn", "empty", "notEmpty"}
TEMPLATE_ID = re.compile(r"[a-zA-Z][a-zA-Z0-9_-]*\Z")


def _validate_headers(headers: list, location: str) -> None:
    if not headers or any(not name for name in headers) or len(set(headers)) != len(headers):
        raise ValueError(f"{location} requires nonempty, unique column names")


def _read_delimited(path: Path, delimiter: str) -> list[dict]:
    with path.open(encoding="utf-8-sig", newline="") as stream:
        reader = csv.reader(stream, delimiter=delimiter, strict=True)
        headers = [name.strip() for name in next((row for row in reader if row), [])]
        _validate_headers(headers, path.name)
        rows = []
        for cells in reader:
            if not cells:
                continue
            if len(cells) != len(headers):
                raise ValueError(f"{path.name}:{reader.line_num} has {len(cells)} cells, expected {len(headers)}")
            rows.append(dict(zip(headers, cells)))
        return rows


def _reject_json_constant(value: str) -> None:
    raise ValueError(f"invalid JSON number {value}")


def _read_json(path: Path, records) -> list[dict]:
    data = json.loads(path.read_text(encoding="utf-8-sig"), parse_constant=_reject_json_constant)
    if records is not None:
        if not isinstance(records, str) or not isinstance(data, dict) or records not in data:
            raise ValueError(f"{path.name} has no top-level property {records!r}")
        data = data[records]
    if not isinstance(data, list) or any(not isinstance(row, dict) for row in data):
        raise ValueError(f"{path.name} must provide an array of objects; use records to select a top-level property")
    return data


def _markdown_cells(line: str) -> list[str]:
    cells = re.split(r"(?<!\\)\|", line.strip())
    if len(cells) < 2:
        return []
    if not cells[0]:
        cells.pop(0)
    if cells and not cells[-1]:
        cells.pop()
    return [cell.strip().replace(r"\|", "|") for cell in cells]


def _read_markdown(path: Path, table: int) -> list[dict]:
    if type(table) is not int or table < 1:
        raise ValueError("table must be a positive 1-based integer")
    lines = path.read_text(encoding="utf-8-sig").splitlines()
    fence = None
    current_table = 0
    for index, line in enumerate(lines[:-1]):
        marker = FENCE.match(line)
        if marker:
            if fence is None:
                fence = marker.group(1)
            elif marker.group(1)[0] == fence[0] and len(marker.group(1)) >= len(fence):
                fence = None
            continue
        if fence or line.startswith(("    ", "\t")):
            continue
        header = _markdown_cells(line)
        separator = _markdown_cells(lines[index + 1])
        if not header or len(header) != len(separator) or any(not SEPARATOR.fullmatch(cell) for cell in separator):
            continue
        current_table += 1
        if current_table != table:
            continue
        _validate_headers(header, f"{path.name} table {table}")
        rows = []
        for row_index, row in enumerate(lines[index + 2 :], index + 3):
            cells = _markdown_cells(row)
            if not cells:
                break
            if len(cells) != len(header):
                raise ValueError(f"{path.name}:{row_index} has {len(cells)} cells, expected {len(header)}")
            rows.append(dict(zip(header, cells)))
        return rows
    raise ValueError(f"{path.name} has no Markdown pipe table {table}")


def read_source(path: Path, spec: dict) -> list[dict]:
    """Read structured local data without inferring units or treating prose as rows."""
    suffix = path.suffix.lower()
    if suffix in {".csv", ".tsv"}:
        return _read_delimited(path, "," if suffix == ".csv" else "\t")
    if suffix == ".json":
        return _read_json(path, spec.get("records"))
    if suffix in {".md", ".markdown"}:
        return _read_markdown(path, spec.get("table", 1))
    raise ValueError(f"{path.name}: unsupported source format; use CSV, TSV, JSON, or a Markdown pipe table")


def _is_missing(value) -> bool:
    return value is None or isinstance(value, str) and not value.strip()


def _number(value) -> Decimal:
    if type(value) in {int, float} or isinstance(value, Decimal):
        token = str(value)
    elif isinstance(value, str) and NUMBER.fullmatch(value.strip()):
        token = value.strip().replace(",", "")
    else:
        raise ValueError(f"expected a finite number, got {value!r}")
    try:
        number = Decimal(token)
        if not number.is_finite() or not math.isfinite(float(number)):
            raise ValueError(f"expected a finite number, got {value!r}")
        return number
    except (InvalidOperation, OverflowError) as error:
        raise ValueError(f"expected a finite number, got {value!r}") from error


def _is_scalar(target) -> bool:
    return type(target) in {str, int, float, bool, type(None)}


def _matches_scalar(value, target) -> bool:
    if type(target) in {int, float} or isinstance(target, Decimal):
        if _is_missing(value):
            return False
        try:
            return _number(value) == _number(target)
        except ValueError:
            return False
    return value == target and type(value) is type(target)


def _validate_condition(target, label: str = "where") -> None:
    if _is_scalar(target):
        return
    if not isinstance(target, dict) or not target or any(op not in FILTER_OPS for op in target):
        raise ValueError(f"{label} must map fields to scalar values or filter operators {sorted(FILTER_OPS)}")
    for op, expected in target.items():
        if op in {"empty", "notEmpty"}:
            if type(expected) is not bool:
                raise ValueError(f"{label} operator {op!r} requires a boolean")
        elif op in {"in", "notIn"}:
            if not isinstance(expected, list) or not expected or any(not _is_scalar(item) for item in expected):
                raise ValueError(f"{label} operator {op!r} requires a nonempty array of scalar values")
        elif op in {"gt", "gte", "lt", "lte"}:
            if type(expected) is bool:
                raise ValueError(f"{label} operator {op!r} requires a finite number")
            _number(expected)
        elif not _is_scalar(expected):
            raise ValueError(f"{label} operator {op!r} requires a scalar value")


def _matches(value, target) -> bool:
    if _is_scalar(target):
        return _matches_scalar(value, target)
    for op, expected in target.items():
        if op == "empty":
            ok = _is_missing(value) is expected
        elif op == "notEmpty":
            ok = (not _is_missing(value)) is expected
        elif op == "eq":
            ok = _matches_scalar(value, expected)
        elif op == "ne":
            ok = not _matches_scalar(value, expected)
        elif op == "in":
            ok = any(_matches_scalar(value, item) for item in expected)
        elif op == "notIn":
            ok = not any(_matches_scalar(value, item) for item in expected)
        else:
            if _is_missing(value) or type(value) is bool:
                return False
            try:
                num = _number(value)
            except ValueError:
                return False
            bound = _number(expected)
            ok = (
                num > bound if op == "gt" else
                num >= bound if op == "gte" else
                num < bound if op == "lt" else
                num <= bound
            )
        if not ok:
            return False
    return True


def _percentile(values: list[Decimal], spec: dict) -> Decimal:
    p = spec.get("p")
    if type(p) not in {int, float} or not math.isfinite(p) or not (0 < p < 100):
        raise ValueError("percentile requires finite numeric 'p' with 0 < p < 100")
    ordered = sorted(values)
    if len(ordered) == 1:
        return ordered[0]
    pos = (Decimal(str(p)) / Decimal(100)) * Decimal(len(ordered) - 1)
    lo = int(pos // 1)
    hi = min(lo + 1, len(ordered) - 1)
    frac = pos - Decimal(lo)
    return ordered[lo] + (ordered[hi] - ordered[lo]) * frac


def _top_share(values: list[Decimal], spec: dict) -> Decimal:
    if any(val < 0 for val in values):
        raise ValueError("topShare requires nonnegative values")
    total = sum(values, Decimal(0))
    if total <= 0:
        raise ValueError("topShare requires a positive total")
    has_pct = "topPct" in spec
    has_n = "topN" in spec
    if has_pct == has_n:
        raise ValueError("topShare requires exactly one of 'topPct' or 'topN'")
    ordered = sorted(values, reverse=True)
    if has_n:
        top_n = spec["topN"]
        if type(top_n) is not int or top_n < 1:
            raise ValueError("topN must be a positive integer")
        head = sum(ordered[: min(top_n, len(ordered))], Decimal(0))
        return Decimal(100) * head / total
    pct = spec["topPct"]
    if type(pct) not in {int, float} or not math.isfinite(pct) or not (0 < pct <= 100):
        raise ValueError("topPct must be a finite number with 0 < topPct <= 100")
    rounding = spec.get("rounding", "fractional")
    if rounding not in {"fractional", "ceil", "round"}:
        raise ValueError("topShare rounding must be 'fractional', 'ceil', or 'round'")
    exact = Decimal(len(ordered)) * (Decimal(str(pct)) / Decimal(100))
    if rounding == "ceil":
        k = max(1, min(len(ordered), math.ceil(float(exact))))
        head = sum(ordered[:k], Decimal(0))
    elif rounding == "round":
        k = max(1, min(len(ordered), round(float(exact))))
        head = sum(ordered[:k], Decimal(0))
    else:
        full = int(exact // 1)
        frac = exact - Decimal(full)
        head = sum(ordered[:full], Decimal(0))
        if full < len(ordered) and frac > 0:
            head += ordered[full] * frac
    return Decimal(100) * head / total


def _distinct_count(rows: list[dict], field: str) -> Decimal:
    if any(_is_missing(row.get(field)) for row in rows):
        raise ValueError(f"field {field!r} has missing values among matching rows")
    if any(type(row[field]) not in {str, int, float, bool} for row in rows):
        raise ValueError(f"distinct requires scalar values in field {field!r}")
    return Decimal(len({(type(row[field]), row[field]) for row in rows}))


def _reduce_numbers(values: list[Decimal], op: str, spec: dict) -> Decimal:
    if op == "sum":
        return sum(values, Decimal(0))
    if op == "mean":
        return statistics.mean(values)
    if op == "median":
        return statistics.median(values)
    if op == "percentile":
        return _percentile(values, spec)
    if op == "topShare":
        return _top_share(values, spec)
    return min(values) if op == "min" else max(values)


def _group_entities(selected: list[dict], all_rows: list[dict], spec: dict) -> list[Decimal]:
    raw_group = spec["groupBy"]
    keys = [raw_group] if isinstance(raw_group, str) else raw_group
    if not isinstance(keys, list) or not keys or any(not isinstance(k, str) or not k for k in keys):
        raise ValueError("groupBy must be a field name or nonempty array of field names")
    for key in keys:
        if all_rows and not any(key in row for row in all_rows):
            raise ValueError(f"unknown groupBy field {key!r}")
    default_entity_op = "count" if "field" not in spec and spec.get("op") == "count" and "value" not in spec.get("having", {}) else "sum"
    entity_op = spec.get("entityOp", default_entity_op)
    if not isinstance(entity_op, str) or entity_op not in ENTITY_OPS:
        raise ValueError(f"entityOp must be one of {sorted(ENTITY_OPS)}")

    having = spec.get("having", {})
    if not isinstance(having, dict) or any(k not in {"value", "rowCount", "distinct"} for k in having):
        raise ValueError("having supports only 'value', 'rowCount', and 'distinct'")
    if "value" in having:
        _validate_condition(having["value"], "having.value")
    if "rowCount" in having:
        _validate_condition(having["rowCount"], "having.rowCount")
    distinct_rule = having.get("distinct")
    if distinct_rule is not None:
        if not isinstance(distinct_rule, dict) or not isinstance(distinct_rule.get("field"), str):
            raise ValueError("having.distinct requires an object with 'field' and filter condition")
        d_field = distinct_rule["field"]
        if all_rows and not any(d_field in row for row in all_rows):
            raise ValueError(f"unknown having.distinct field {d_field!r}")
        d_cond = {k: v for k, v in distinct_rule.items() if k != "field"}
        _validate_condition(d_cond, "having.distinct")

    need_field = not (entity_op == "count" and "field" not in spec)
    field = spec.get("field")
    if need_field:
        if not isinstance(field, str) or (all_rows and not any(field in row for row in all_rows)):
            raise ValueError(f"missing or unknown field {field!r}")

    buckets: dict[tuple, list[dict]] = {}
    for row in selected:
        key_tuple = []
        for key in keys:
            val = row.get(key)
            if _is_missing(val) or type(val) not in {str, int, float, bool}:
                raise ValueError(f"groupBy field {key!r} has missing or non-scalar value among matching rows")
            key_tuple.append((type(val), val))
        buckets.setdefault(tuple(key_tuple), []).append(row)

    entity_values: list[Decimal] = []
    for g_rows in buckets.values():
        if not need_field:
            val = Decimal(len(g_rows))
        elif entity_op == "count":
            val = Decimal(sum(not _is_missing(r.get(field)) for r in g_rows))
        elif entity_op == "distinct":
            val = _distinct_count(g_rows, field)
        else:
            try:
                nums = [_number(r.get(field)) for r in g_rows]
            except ValueError as error:
                raise ValueError(f"field {field!r} among grouped rows: {error}") from error
            val = _reduce_numbers(nums, entity_op, spec)

        if "value" in having and not _matches(val, having["value"]):
            continue
        if "rowCount" in having and not _matches(len(g_rows), having["rowCount"]):
            continue
        if distinct_rule is not None:
            d_count = int(_distinct_count(g_rows, distinct_rule["field"]))
            d_cond = {k: v for k, v in distinct_rule.items() if k != "field"}
            if not _matches(d_count, d_cond):
                continue
        entity_values.append(val)
    return entity_values


def filter_rows(rows: list[dict], where: dict, label: str = "where") -> list[dict]:
    if not isinstance(where, dict):
        raise ValueError(f"{label} must map field names to scalar values or filter operators")
    for field_name, target in where.items():
        _validate_condition(target, f"{label}.{field_name}")
        if rows and not any(field_name in row for row in rows):
            raise ValueError(f"unknown filter field {field_name!r}")
    return [row for row in rows if all(field_name in row and _matches(row[field_name], target) for field_name, target in where.items())]


def _subset_share(rows: list[dict], spec: dict, allow_null: bool, min_count: int | None) -> Decimal | None:
    where = spec.get("where", {})
    base_where = spec.get("baseWhere", {})
    numerator_rows = filter_rows(rows, where, "where")
    denominator_rows = filter_rows(rows, base_where, "baseWhere")
    if min_count is not None and len(denominator_rows) < min_count:
        if allow_null:
            return None
        raise ValueError(f"baseWhere matched row count {len(denominator_rows)} is below minCount {min_count}")
    if "field" not in spec:
        denom = Decimal(len(denominator_rows))
        if denom == 0:
            if allow_null:
                return None
            raise ValueError("subsetShare denominator count is zero")
        return Decimal(100) * Decimal(len(numerator_rows)) / denom
    field = spec.get("field")
    if not isinstance(field, str) or (rows and not any(field in row for row in rows)):
        raise ValueError(f"missing or unknown field {field!r}")
    denom_vals = [_number(row.get(field)) for row in denominator_rows]
    num_vals = [_number(row.get(field)) for row in numerator_rows]
    denom_sum = sum(denom_vals, Decimal(0))
    if denom_sum == 0:
        if allow_null:
            return None
        raise ValueError("subsetShare denominator sum is zero")
    return Decimal(100) * sum(num_vals, Decimal(0)) / denom_sum


def _aggregate(rows: list[dict], spec: dict) -> Decimal | None:
    op = spec["op"]
    allow_null = spec.get("allowNull", False)
    if type(allow_null) is not bool:
        raise ValueError("allowNull must be a boolean")
    min_count = spec.get("minCount")
    if min_count is not None and (type(min_count) is not int or min_count < 1):
        raise ValueError("minCount must be a positive integer")

    if op == "subsetShare":
        return _subset_share(rows, spec, allow_null, min_count)

    selected = filter_rows(rows, spec.get("where", {}), "where")

    if "groupBy" in spec:
        entity_values = _group_entities(selected, rows, spec)
        if min_count is not None and len(entity_values) < min_count:
            if allow_null:
                return None
            raise ValueError(f"matched entity count {len(entity_values)} is below minCount {min_count}")
        if op == "count":
            return Decimal(len(entity_values))
        if op == "distinct":
            return Decimal(len(set(entity_values)))
        if not entity_values:
            if allow_null:
                return None
            raise ValueError("no grouped entities match the filter; review groupBy, where, and having")
        return _reduce_numbers(entity_values, op, spec)

    if min_count is not None and len(selected) < min_count:
        if allow_null:
            return None
        raise ValueError(f"matched row count {len(selected)} is below minCount {min_count}")
    if op == "count" and "field" not in spec:
        return Decimal(len(selected))
    if not selected:
        if op == "count":
            return Decimal(0)
        if allow_null:
            return None
        raise ValueError("no source rows match the filter; review the field names and values")
    field = spec.get("field")
    if not isinstance(field, str) or not any(field in row for row in selected):
        raise ValueError(f"missing or unknown field {field!r}")
    if op == "count":
        valid_count = sum(not _is_missing(row.get(field)) for row in selected)
        if min_count is not None and valid_count < min_count:
            if allow_null:
                return None
            raise ValueError(f"nonempty count {valid_count} is below minCount {min_count}")
        return Decimal(valid_count)
    if op == "distinct":
        return _distinct_count(selected, field)
    try:
        values = [_number(row.get(field)) for row in selected]
    except ValueError as error:
        raise ValueError(f"field {field!r} among matching rows: {error}") from error
    return _reduce_numbers(values, op, spec)


def _calculation(op: str, left: Decimal | None, right: Decimal | None, allow_null: bool = False) -> Decimal | None:
    if left is None or right is None:
        if allow_null:
            return None
        raise ValueError(f"cannot compute {op} from a null metric")
    if op == "difference":
        return left - right
    if right == 0:
        if allow_null:
            return None
        raise ValueError("denominator is zero")
    ratio = left / right
    if op == "share":
        return 100 * ratio
    if op == "changePct":
        return 100 * (ratio - 1)
    return ratio


def _multi_calculation(op: str, nums: list[Decimal | None], allow_null: bool = False) -> Decimal | None:
    if any(val is None for val in nums):
        if allow_null:
            return None
        raise ValueError(f"cannot compute {op} from a null metric")
    clean = [val for val in nums if val is not None]
    if op == "sumMetrics":
        return sum(clean, Decimal(0))
    if op == "product":
        return clean[0] * clean[1]
    if op == "pvmVolume":
        q0, q1, p0 = clean
        return (q1 - q0) * p0
    if op == "pvmPrice":
        q1, p0, p1 = clean
        return (p1 - p0) * q1
    return _calculation(op, clean[0], clean[1], allow_null)


def _substitute_template(value, key: str, item):
    if isinstance(value, str):
        if value == "{item}":
            return item
        if value == "{key}":
            return key
        return value.replace("{key}", key).replace("{item}", str(item))
    if isinstance(value, list):
        return [_substitute_template(entry, key, item) for entry in value]
    if isinstance(value, dict):
        return {k: _substitute_template(entry, key, item) for k, entry in value.items()}
    return value


def expand_metric_templates(plan: dict) -> dict:
    """Expand optional metricTemplates into deterministic metric definitions."""
    base = plan.get("metrics", {})
    if not isinstance(base, dict):
        raise ValueError("sources and metrics must be objects keyed by ID")
    templates = plan.get("metricTemplates")
    if templates is None:
        return base
    if not isinstance(templates, dict):
        raise ValueError("metricTemplates must be an object keyed by ID pattern")
    merged = dict(base)
    for pattern, template in templates.items():
        if not isinstance(pattern, str) or "{key}" not in pattern or not isinstance(template, dict):
            raise ValueError(f"metricTemplate {pattern!r} must include '{{key}}' and map to an object")
        over = template.get("over")
        if isinstance(over, list) and over and all(type(x) in {str, int} and not isinstance(x, bool) for x in over):
            pairs = [(str(x), x) for x in over]
        elif isinstance(over, dict) and over and all(isinstance(k, str) and _is_scalar(v) for k, v in over.items()):
            pairs = list(over.items())
        else:
            raise ValueError(f"metricTemplate {pattern!r} requires a nonempty 'over' array or object")
        body = {k: v for k, v in template.items() if k != "over"}
        for key, item in pairs:
            metric_id = pattern.replace("{key}", key)
            if not TEMPLATE_ID.fullmatch(metric_id):
                raise ValueError(f"expanded metric ID {metric_id!r} is invalid")
            if metric_id in merged:
                raise ValueError(f"expanded metric ID {metric_id!r} collides with an existing metric")
            merged[metric_id] = _substitute_template(body, key, item)
    return merged


def resolve_metrics(plan: dict, plan_dir: Path) -> dict:
    """Recompute each metric from its specified rows or other verified metrics."""
    source_specs = plan.get("sources", {})
    if not isinstance(source_specs, dict):
        raise ValueError("sources and metrics must be objects keyed by ID")
    metric_specs = expand_metric_templates(plan)

    source_rows: dict = {}
    values: dict = {}
    records: dict = {}
    pending: list = []

    def load_source(source_id):
        if not isinstance(source_id, str) or not isinstance(source_specs.get(source_id), dict):
            raise ValueError(f"unknown source {source_id!r}")
        if source_id not in source_rows:
            source = source_specs[source_id]
            raw_path = source.get("path")
            if not isinstance(raw_path, str) or not raw_path or Path(raw_path).is_absolute():
                raise ValueError(f"source {source_id!r} requires a local path relative to the plan")
            if not (plan_dir / raw_path).resolve().is_relative_to(Path(plan_dir).resolve()):
                raise ValueError(f"source {source_id!r} path must stay inside the plan directory (no '..' escapes or outbound symlinks)")
            try:
                source_rows[source_id] = read_source(plan_dir / raw_path, source)
            except (OSError, UnicodeError, csv.Error, ValueError) as error:
                raise ValueError(f"source {source_id!r}: {error}") from error
        return source_rows[source_id]

    def resolve(metric_id):
        if not isinstance(metric_id, str) or not isinstance(metric_specs.get(metric_id), dict):
            raise ValueError(f"unknown metric {metric_id!r}")
        if metric_id in records:
            return values[metric_id]
        if metric_id in pending:
            raise ValueError("metric dependency cycle: " + " -> ".join(pending + [metric_id]))
        pending.append(metric_id)
        spec = metric_specs[metric_id]
        op = spec.get("op")
        allow_null = spec.get("allowNull", False)
        if type(allow_null) is not bool:
            pending.pop()
            raise ValueError(f"metric {metric_id!r}: allowNull must be a boolean")
        try:
            if isinstance(op, str) and op == "share" and "source" in spec and "args" not in spec:
                source = spec.get("source")
                number = _aggregate(load_source(source), {**spec, "op": "subsetShare"})
                sources = [source]
            elif isinstance(op, str) and op in DERIVED_OPS:
                args = spec.get("args")
                if op in {"pvmVolume", "pvmPrice"}:
                    if not isinstance(args, list) or len(args) != 3:
                        raise ValueError(f"{op} requires args: [3 metric IDs]")
                elif op == "sumMetrics":
                    if not isinstance(args, list) or len(args) < 2:
                        raise ValueError("sumMetrics requires args with at least 2 metric IDs")
                elif not isinstance(args, list) or len(args) != 2:
                    raise ValueError("derived metrics require args: [left metric ID, right metric ID]")
                number = _multi_calculation(op, [resolve(arg) for arg in args], allow_null)
                sources = list(dict.fromkeys(source for arg in args for source in records[arg]["sources"]))
            elif isinstance(op, str) and op in ROW_OPS:
                source = spec.get("source")
                number = _aggregate(load_source(source), spec)
                sources = [source]
            else:
                raise ValueError(f"unknown calculation {op!r}")
            decimals = spec.get("decimals", 0)
            unit = spec.get("unit", "")
            if type(decimals) is not int or not 0 <= decimals <= 12 or not isinstance(unit, str):
                raise ValueError("decimals must be an integer from 0 to 12 and unit must be a string")
            if number is None:
                null_text = spec.get("nullText", "—")
                if not isinstance(null_text, str) or not null_text.strip():
                    raise ValueError("nullText must be a nonempty string")
                if "expect" in spec and spec["expect"] is not None:
                    raise ValueError(f"expected {spec['expect']!r}, measured null")
                records[metric_id] = {
                    "value": None,
                    "text": null_text,
                    "sources": sources,
                }
                values[metric_id] = None
                return None
            number = _number(number)
            precision = f".{decimals}f"
            rounded = Decimal(format(number, precision))
            if "expect" in spec:
                if spec["expect"] is None:
                    raise ValueError(f"expected null, measured {number}")
                if Decimal(format(_number(spec["expect"]), precision)) != rounded:
                    raise ValueError(f"expected {spec['expect']!r}, measured {number} (display precision: {decimals})")
            records[metric_id] = {
                "value": int(number) if number == number.to_integral_value() else float(number),
                "text": format(rounded.copy_abs() if rounded == 0 else rounded, "," + precision) + unit,
                "sources": sources,
            }
            values[metric_id] = number
            return number
        except (ValueError, ArithmeticError) as error:
            raise ValueError(f"metric {metric_id!r}: {error}") from error
        finally:
            pending.pop()

    for metric_id in metric_specs:
        resolve(metric_id)
    return records


def main() -> int:
    parser = argparse.ArgumentParser(description="Profile a local data source for a CineVeritas report plan")
    parser.add_argument("path", type=Path)
    parser.add_argument("--records", help="Top-level JSON property containing rows")
    parser.add_argument("--table", type=int, default=1, help="Markdown table number, starting at 1")
    args = parser.parse_args()
    try:
        rows = read_source(args.path, vars(args))
        fields = dict.fromkeys(field for row in rows for field in row)
        profile = {
            "rows": len(rows),
            "fields": list(fields),
            "nonempty": {field: sum(not _is_missing(row.get(field)) for row in rows) for field in fields},
            "sample": rows[:3],
        }
        print(json.dumps(profile, ensure_ascii=False, indent=2, allow_nan=False))
    except (OSError, UnicodeError, csv.Error, ValueError) as error:
        parser.exit(1, f"{error}\n")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
