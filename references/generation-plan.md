# Evidence-Linked Deck Plan (`deck-plan.json` v3 Specification)

Author a UTF-8 `deck-plan.json` file alongside local source tables. `scripts/build_deck.py` (or `cineveritas build`) recomputes every metric via `scripts/deck_evidence.py` (pure Python stdlib, zero external dependencies), validates directional `checks`, timing bounds, and optional `Playbook Pack` contracts (`scripts/deck_playbooks.py`), and outputs a zero-CORS offline HTML package plus `tools/evidence.json`.

---

## 1. Top-Level Plan Structure

| Field | Contract |
| :--- | :--- |
| `meta` | `title`, optional `subtitle`, `lang` (`zh-CN`, `en`, `en-US`), `theme` (`emerald`, `cobalt`, `amber`, `violet`, `crimson`), optional `style` / `purpose` (see [report-styles.md](report-styles.md)), optional `playbook` (`panoramic-searchlight`, `quadrant-governance`, `fpa-variance-bridge`, `cohort-growth-loop`, `incident-risk-postmortem`, `strategy-option-memo`), and optional default `surface` (`"dark"` \| `"paper"`). |
| `brief` | `audience`, `decision`, and `thesis` (may reference `{{metric_id}}` tokens). |
| `sources` | Object keyed by source ID: `{ "path": "relative.csv", "label"?: "...", "locator"?: "...", "records"?: "topJsonKey", "table"?: 1 }`. Supports `.csv`, `.tsv`, `.json`, `.md`. |
| `metrics` | Object keyed by metric ID (`[a-zA-Z][a-zA-Z0-9_-]*`). Row/entity aggregations or derived calculations. |
| `metricTemplates` | Optional batch generator for multi-period or multi-unit metric series (expands into `metrics` before resolution). |
| `galaxy` | Optional 3-level hierarchy cover specification (see [data-galaxy.md](data-galaxy.md)). |
| `customScript` | Optional relative `.js` path for slides using `layout: "custom"` (statically audited for offline safety and inlined into `slides.js`). |
| `slides` | Ordered slide objects with unique `id`, `section`, `title`, optional `surface` (`"dark"` \| `"paper"`), `steps`, and `blocks`. |

---

## 2. Statistical & Governance Evidence Engine (`metrics` & `metricTemplates`)

### 2.1 Row & Entity Aggregations (`ROW_OPS`)
Set `source` and `op` (`sum`, `count`, `mean`, `median`, `min`, `max`, `distinct`, `percentile`, `topShare`, `subsetShare`):
- **Rich `where` filters**: Map field names either to scalar values (`"bot": "false"`) or operator objects supporting `eq`, `ne`, `gt`, `gte`, `lt`, `lte`, `in`, `notIn`, `empty`, `notEmpty`:
  ```json
  "where": { "bot": { "ne": "true" }, "events": { "gte": 10, "lt": 500 }, "tier": { "in": ["Enterprise", "MidMarket"] } }
  ```
- **Percentiles (`op: "percentile"`)**: Provide `"p"` (`0 < p < 100`, e.g., `50`, `90`, `99`) for exact `Decimal` linear interpolation.
- **Pareto & Bus-Factor Concentration (`op: "topShare"`)**: Provide either `"topPct": 10` (with optional `"rounding": "fractional" | "ceil" | "round"`, default `"fractional"`) or `"topN": 1`. Returns percentage `0–100`.
- **Filtered Subset Share (`op: "subsetShare"`)**: Computes `100 * numerator / denominator` directly on `source` using `where` (numerator filter) and optional `baseWhere` (denominator filter, defaults to `{}`). Omit `field` for row-count percentage; provide `field` for numeric-sum percentage (e.g., share of merged MRs produced by Q1 multi-author repositories).
- **Entity-Level Secondary Aggregation & Fixed Cohorts (`groupBy` + `entityOp` + `having`)**:
  Aggregate raw rows per entity (`"groupBy": "author_id"` or `["dept", "author_id"]`) using `"entityOp"` (`sum` default, `count`, `mean`, `median`, `min`, `max`, `distinct`), filter entities via optional `"having"` (`value`, `rowCount`, or `distinct: { "field": "month", "eq": 5 }`), and then apply outer `op` across the surviving entities:
  ```json
  "cohort_p90_commits": {
    "source": "commits_daily",
    "groupBy": "author_id",
    "entityOp": "sum",
    "field": "commits",
    "where": { "is_bot": "false" },
    "having": { "distinct": { "field": "month", "eq": 5 }, "value": { "gte": 10 } },
    "op": "percentile",
    "p": 90,
    "decimals": 0
  }
  ```
- **Graceful Missing Coverage (`allowNull` & `minCount`)**:
  Set `"allowNull": true`, optional `"minCount": 10`, and `"nullText": "指标暂未采集"`. When matching rows/entities are empty or below `minCount`, the metric resolves to `value: null` and renders at the bottom of `rank` boards as dimmed explanatory text rather than a misleading `0`.

### 2.2 Derived & Price-Volume-Mix Metrics (`DERIVED_OPS`)
- Two-argument operations (`difference`, `ratio`, `share`, `changePct`, `product`): `args: [leftMetricId, rightMetricId]`.
- Multi-argument sum (`sumMetrics`): `args: [m1, m2, ...]`.
- **Price-Volume-Mix (PVM) decomposition**:
  - `{"op": "pvmVolume", "args": ["q0", "q1", "p0"]}` → `(q1 - q0) * p0`
  - `{"op": "pvmPrice", "args": ["q1", "p0", "p1"]}` → `(p1 - p0) * q1`
  - Exact identity: `pvmVolume + pvmPrice == q1 * p1 - q0 * p0`.

### 2.3 Series Templates (`metricTemplates`)
Eliminate repetitive JSON definitions across weeks or departments:
```json
"metricTemplates": {
  "wk_mr_{key}": {
    "over": { "w01": "2026-W27", "w02": "2026-W28" },
    "source": "weekly",
    "op": "sum",
    "field": "merged_mr",
    "where": { "week": "{item}" }
  }
}
```

---

## 3. Slide Layouts, Mixed Surfaces, Chrome & Provenance Claims

- **`kind`**: `"cover"` | `"chapter"` | `"content"` (default) | `"closing"`.
- **`surface`**: `"dark"` (cinematic obsidian/forest stage) | `"paper"` (warm editorial `#f5f7f3` canvas with high-contrast cards for dense `quadrant` and `ledger` slides).
- **`layout`**: `"focus"`, `"split"`, `"split-wide"` (`1.68fr : 1fr`), `"grid"`, `"grid-3"`, `"grid-4"`, `"galaxy"`, `"custom"`.
- **`chrome`**: `"card"` | `"none"` | `"subtle"`. Supports `span: "full"` on any block.
- **Claims & Checks**:
  - `"observation"` / `"comparison"`: require source-backed metrics and visible `scope`. `"comparison"` additionally requires `checks: [{"left": "m_nov", "op": ">", "right": "m_jul"}]`.
  - `"hypothesis"` / `"target"`: automatically prefixes slide titles (`待验证 · ` / `目标 · ` or `Hypothesis · ` / `Target · `).

---

## 4. Declarative Visual & Interactive Blocks (`blocks`)

| Block `type` | Contract & Key Capabilities |
| :--- | :--- |
| `quadrant` | `source`, optional `where`, `x: {field, threshold, label, scale?}`, `y: {field, threshold, label, scale?}`, optional `sizeField`, `weightField`, `groupField` + `groups`, and `quadrants: {q1, q2, q3, q4}` (`tag`, `headline?`, `subhead?`, `text`, `actionLabel?`, `action`, `pins?`). Deterministically classifies and plots every entity inside its true quadrant box alongside a `2×2` management prescription grid. |
| `bridge` | `stages: [{badge?, tone?, emphasis?, title, lead?, points?, highlightBox?, footer?}]` (2–5 stages connected by directional SVG arrows; `emphasis: true` highlights the core semantic bridge or target architecture). |
| `options` | `tiers: [{badge, timing?, recommended?, tone?, title, points, deliverableLabel?, deliverable}]` (2–4 stepping-stone decision options). |
| `ledger` | `source`, optional `where`, `columns: [{field, label, align?, badge?, toneField?}]`, optional `filters` (`pills` \| `select`), `searchFields`, `backSlide`, `drillDown: {targetSlide, sourceField, targetField}` (click-row cross-slide filter jump), and `exportCsv: {filename, label?}` (offline UTF-8 BOM `.CSV` download). Automatically strips unwhitelisted CSV columns at compile time. |
| `line` | `categories`, `series`. Optional `curve` (`"monotone"`, `"bezier"`, `"linear"`), `endLabels: true`, `diagonal` (Lorenz equality line). |
| `bar` | `categories`, `series` **or** multi-step `lenses` + `threshold`. |
| `rank` | Single-lens `items` **or** multi-lens `entries` + `lenses` (`ticks`, `baseline`, `allowNull` bottoming). |
| `waterfall` | `items: [{label, sublabel?, value: metricId, kind?: "total" \| "delta"}]`. |
| `particles` | `TypedArray` Canvas (`mode: "funnel"` or `"marimekko"`). |
| `dumbbell` | `items: [{label, low, high, lowTag?, highTag?, badge?}]` with automatic spread ratio badges. |
| `stat-contrast` | `variant`: `"mega"` \| `"shift"` \| `"versus"` \| `"strip"` (all values require `{{metric_id}}` tokens). |
| `table` | `columns`, `rows`, optional `splitColumns: 2`, `barColumn` + `barValues`. |
| `roadmap` | `phases` (2–6 phases), optional `lenses: [{activePhases: int}]`. |
| `ring`, `stack` | `ring` and `100%` row-sum `stack`. |
| `kpis`, `cards`, `actions` | `kpis`, `cards` (supports `badge`, `metric`, `highlight`, `tone`, `footer`, and `links: [{label, targetSlide, primary?}]`), `actions`. |

---

## 5. Timed & Multi-Step Motion Actions (`steps[].actions`)

| Action `type` | Target Blocks | Fields & Behavior |
| :--- | :--- | :--- |
| `reveal` | Any block | Reveals a block at `at` ms instead of step start. |
| `trace` / `zone` / `callout` / `focus-series` | `line` | Progressive curve trace, category window band, point annotation, or curve isolation. |
| `morph` | `bar`, `rank`, `particles`, `roadmap` | `{lens: int, duration?: int}` — in-place coordinate morphing, re-ranking, particle flight, or rail advance. |
| `focus-rows` | `table`, `rank` | `{rows: [int, ...], tone?: color}` — dims normal rows and spotlights anomaly rows. |
| `spotlight` | Any block / `quadrant` / `cards` / `bridge` / `options` | `{focus?: "panel" \| "q1".."q4" \| int \| null, label?: str}` — dims non-focused panels or quadrant cells to `28%` and elevates the active target with a `● 当前讲解重点` / `● Current Focus` badge. |

---

## 6. Unified CLI Verification Commands

```sh
python3 scripts/cineveritas_cli.py playbooks
python3 scripts/cineveritas_cli.py inspect raw_export.csv
python3 scripts/cineveritas_cli.py lint --plan deck-plan.json
python3 scripts/cineveritas_cli.py build --plan deck-plan.json --out ./briefing
python3 scripts/cineveritas_cli.py audit --root ./briefing --require-license
```
