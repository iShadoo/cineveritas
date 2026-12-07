# Visual Component, Chrome & Layout Selection Matrix

Keep the audience's gaze anchored on one decisive structural comparison per step. Avoid wrapping every chart inside heavy bordered boxes—match `layout` and `chrome` to the analytical task.

---

## 1. Choosing Layout & Chrome (`layout` × `chrome`)

| Layout & Chrome | Column Geometry | Best Used For |
| :--- | :--- | :--- |
| `galaxy` (`cover`) | Left hero (`690px`) + 2.5D orbital right field | Opening organizational/product topology (up to 3 levels) with camera zoom teaching |
| `split-wide` + `chrome: "none"` | `1.68fr : 1fr` (`1030px` chart + `560px` callout) | **Signature documentary slide**: Monotone trend / waterfall / multi-row rankBoard on the left + `stat-contrast` (`shift`, `versus`, `mega`) on the right |
| `split` + `chrome: "none"` / `"subtle"` | `1.35fr : 1fr` (`920px` + `665px`) | Paired analytical evidence: Raw vs. Indexed curves, Lorenz curve + percentile table, L1 vs. L2 `dumbbell` spread |
| `focus` + `chrome: "none"` | `1fr` (`1640px` full stage) | Full-bleed `particles` funnel, 6-lens `bar` morph across L1 units, `splitColumns: 2` Top-20 `table` with `focus-rows`, or `roadmap` |
| `grid-3` + `chrome: "card"` | `3` equal columns (`524px` each) | `3×2` explicit calibers & blind-spot cards (`is-highlight`), `3×2` small-multiple histograms, `3×3` nine counter-intuitive facts |
| `grid-4` + `chrome: "card"` | `4` equal columns (`388px` each) | 4-pillar governance architecture or phase breakdown |

---

## 2. Analytical Task → Component & Motion Mapping

| Analytical Question | Primary Component | Essential Anti-Vanity Pairing & Motion |
| :--- | :--- | :--- |
| **Establish raw scale & data hygiene** | `stat-contrast` (`mega`) + `waterfall` | Show discarded incomplete sources first; drop negative `delta` cuts with coral diagonal hatching and 2-line `sublabel` scope notes before lighting the net `total` bar |
| **Separate process migration from real velocity** | `line` (`curve: "monotone"`, `endLabels: true`) + `stat-contrast` (`shift`) | Step 1: trace headline curve; Step 2: add `zone` + `callout` on platform cutover and contrast before/after gate rates (`72% → 28%`) |
| **Compare cohort lift honestly** | `bar` (`lenses` × 2) + `stat-contrast` (`versus`) | Lock a fixed active cohort (`having.distinct`); Step 1 shows baseline differences first, Step 2 `morph`s in post-period bars + `+46% vs +12%` with *"correlation != causation"* `caveat` |
| **Expose extreme sparsity (`<2%` core)** | `particles` (`mode: "funnel"`) | Light all `N` entities in a diagonal wave, `morph` down stage by stage, and fly surviving core dots into a center golden-angle spiral |
| **Expose head-to-tail inequality** | `line` (`diagonal: true`) **or** `particles` (`mode: "marimekko"`) | Pair Lorenz curve against 45° equality line; or `morph` `N` uniform headcount dots into output-share column widths + bottom `strip` |
| **Audit top performers for solo/bot anomalies** | `table` (`splitColumns: 2`, `barColumn`) | Step 1 shows the objective Top-20 list with inline volume bars; Step 2 runs `focus-rows` (`tone: "coral"`) to spotlight high single-owner Bus-Factor rows |
| **Compare units across 4–6 competing KPIs** | `bar` or `rank` with `lenses` + `morph` | Keep one container with `.cd-lens-tabs`; overlay median white `ticks` on mean bars and set `allowNull: true` so uninstrumented units sit cleanly at the bottom |
| **Show intra-department variance** | `dumbbell` (`showRatio: true`) | Reveal min-to-max team spans (`×4.6`) while noting functional role mix (e.g., support/ops vs. core engineering) in `caption` |
| **Close with accountable governance** | `roadmap` (`phases` + `lenses`) | Light the top progress rail step by step toward `v0.2` team-lead sign-off and concrete `deliverable` artifacts |

---

## 3. Color & Typography Discipline

- Reserve `accent` for verified net outcomes, core cohorts, and primary positive shifts; `blue` for baseline/total volume; `amber` for caveats, thresholds, and field-verification notices; `coral` strictly for noise cuts, solo-silo risks, and veto breaches; `slate` for reference/inactive context.
- Keep `.cd-caption` strictly single-line (`<= 32` CJK chars / `<= 64` ASCII chars per segment). When placing a bottom `strip` block on a slide, the stage automatically adjusts spacing so subtitles never collide with data.

## v3 Governance, Decision & Interactive Ledger Blocks

- **`quadrant` (2×2 Scatter/Bubble + Management Prescription Grid)**:
  - Binds directly to a `source` + optional `where`, `x` (`{field, threshold, label, scale?: "linear"|"sqrt"|"log"}`), `y` (`{field, threshold, label, scale?}`), optional `sizeField`, optional `weightField`, optional `groupField` + `groups`, and `quadrants` (`q1`, `q2`, `q3`, `q4` with `tag`, `headline?`, `subhead?`, `text`, `actionLabel?`, `action`, `pins?`).
  - Every row is deterministically classified and clamped inside its true quadrant box at compile time.
- **`bridge` (Multi-Stage Evolution & Entity-Resolution Architecture Bridge)**:
  - Renders 2–5 horizontal stages connected by directional SVG arrows (`stages: [{badge?, tone?, emphasis?, title, lead?, points?, highlightBox?, footer?}]`). Set `emphasis: true` on the critical middle bridge or target state.
- **`options` (A/B/C Stepping-Stone Decision Tiers)**:
  - Renders 2–4 modular execution packages (`tiers: [{badge, timing?, recommended?, tone?, title, points, deliverableLabel?, deliverable}]`).
- **`ledger` (Offline Drill-Down & `.CSV` Export Verification Console)**:
  - Binds to `source` + optional `where`, `columns` (`[{field, label, align?, badge?, toneField?}]`), `filters` (`[{field, label, kind: "pills"|"select", options?}]`), `searchFields`, `backSlide` (`{targetSlide, label}`), `drillDown` (`{targetSlide, sourceField, targetField}` for cross-slide row click filtering), and `exportCsv` (`{filename, label?}`).
  - **Privacy guarantee**: Any CSV column not listed in `columns`, `filters`, `searchFields`, or `drillDown` is stripped at compile time and never serialized into `data.js`.
- **Enhanced `cards` & `spotlight` Timed Action**:
  - `cards` items additionally accept `tone` (`accent`, `amber`, `blue`, `coral`, `slate`), `footer` (bottom takeaway strip), and `links` (`[{label, targetSlide, primary?}]`).
  - Timed action `{"type": "spotlight", "target": "<block-id>", "at": 0, "focus": "panel" | "q1".."q4" | 0..N | null}` dims non-focused panels or quadrant cells to `28%` and raises the active region with a focus badge (`● 当前讲解重点` / `● Current Focus`).

