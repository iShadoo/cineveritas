---
name: cineveritas
description: >-
  CineVeritas (真影) — Build zero-dependency, offline-playable (file://) dark-cinema executive data storytelling decks with step-choreographed SVG/Canvas visualizations, orbital constellations, anti-vanity statistical guardrails, and sentence-synced voiceover narration.
  Use when transforming business metrics, financial reviews, product funnels, AI/token audits, supply-chain tables, or operational reports into interactive executive HTML presentations.
---

# CineVeritas · 真影

> *Cinema-grade HTML stage for unvarnished data truth.*

**CineVeritas** transforms raw business datasets, audit tables, or analytical reports into **zero-dependency, double-click runnable (`file://`) 1920×1080 executive presentations** that fuse documentary-style narrated playback with instant manual Q&A drill-downs.

---

## Six Non-Negotiable Rules

1. **Zero-CORS Offline Portability**: Never use `<script type="module">`, bundlers, external CDNs, or `fetch()` for local JSON. Mount all data and modules onto `window` (`DECK_DATA`, `DECK_EXTRA`, `VOICE_TIMELINE`, `Animator`, `PlotKit`, `OrbitalStage`, `SlideComposer`, `PlayerEngine`) via standard `<script>` tags so `index.html` opens directly from disk.
2. **Defense-First Six-Act Arc**: Never lead with unverified growth charts. Follow the six-act progression: **Spatial Anchor → Data Scope & Reconciliation Red-Lines → Macro Trend vs. Fixed-Cohort Reality → Funnel & Concentration Penetration → Multi-Metric Leaderboard & Executive FAQ → Counter-Intuitive Takeaways + Verifiable Roadmap**. Read [narrative-playbook.md](./references/narrative-playbook.md) before designing slides.
3. **Assertion-Evidence Headlines**: Forbid topic labels like *"Regional Sales Analysis"*. Every content slide `.cd-title` must state a falsifiable conclusion backed by numbers, wrapping the core contrast phrase in `<em>...</em>` (e.g., `Gateway tokens surged 540%, yet <em>net closed tickets in fixed cohorts</em> grew only 38%`).
4. **Anti-Vanity Statistical Rigor**:
   - Pair skewed averages with **medians (P50) or tail percentiles (P90/P99)**;
   - Pair headline growth with **fixed-cohort baselines** and **Pareto concentration**;
   - Reconcile subjective self-reports against objective system traces;
   - Include a `.cd-footnote` source/denominator note on every content slide.
5. **Generation-Safe Deterministic Replay**: Bind all tweens and delayed callbacks to `Animator`'s generation counter (`Animator.bumpGen()`) to prevent cross-slide timer leaks. Implement backward stepping and deep links (`#s5.2`) exclusively through instant state replay (`Animator.setInstant(true)`). Read [architecture-and-theming.md](./references/architecture-and-theming.md) for full API details.
6. **Complete Runnable Delivery**: Never leave `// TODO` comments, stubbed charts, or hardcoded sample company names. Configure brand emblems, hierarchy labels, and color palettes cleanly via `DECK_DATA`.

---

## Five-Step Build Workflow

### Step 1: Scaffold the Deck & Pick a Theme
Initialize a fresh output folder (never overwrite unrelated workspace files) using [init_deck.py](./scripts/init_deck.py):
```bash
python3 <skill-dir>/scripts/init_deck.py \
  --out ./executive-deck \
  --title "2026 Annual Business Review" \
  --badge "FY26" \
  --emblem "FY26" \
  --theme violet
```
Available built-in themes (`data-theme` on `#cd-stage`):
- `emerald` — Omnichannel Commerce, Growth & General Executive Reviews
- `cobalt` — Finance, Enterprise Cloud & B2B Infrastructure
- `amber` — Monetization, Supply Chain & Unit Economics Audits
- `violet` — AI Systems, Token Economics, R&D & Frontier Tech
- `crimson` — Security, Risk Control & Compliance Red-Line Audits

### Step 2: Structure Two-Layer Offline Data
Populate `assets/js/data.js` (`window.DECK_DATA`) and `assets/js/data-extra.js` (`window.DECK_EXTRA`):
- `DECK_DATA`: `theme`, `meta` (`title`, `badge`, `subtitle`, `kicker`), `cosmos` (`emblem`, `l1Label`, `l2Label`, `l3Label`, `leafLabel`), `defaultSource`, and curated slide series, reconciliation waterfalls, red-line cards, FAQ items, and roadmap milestones.
- `DECK_EXTRA`: `hierarchy` (optional N-level tree driving `OrbitalStage` clusters) and multi-metric leaderboard matrices.

### Step 3: Choreograph Multi-Step Scenes with `PlotKit`
Design `15–28` assertion slides plus `3–5` chapter dividers (`SlideComposer.addChapter()`), each returning `[step0, step1, ...]` (`2–6` steps per slide). You can inspect full production implementations in:
- [examples/ai-agent-audit/assets/js/slides.js](./examples/ai-agent-audit/assets/js/slides.js) — 18-slide AI & Token Economics flagship audit
- [examples/omnichannel-retail-review/assets/js/slides.js](./examples/omnichannel-retail-review/assets/js/slides.js) — 18-slide Retail & Gross Margin flagship review
- [examples/saas-quickstart/assets/js/slides.js](./examples/saas-quickstart/assets/js/slides.js) — 7-slide minimal starter

### Step 4: Author Spoken Script & Build Subtitle Timeline
1. Write natural spoken commentary in `tools/narration.json` (`{ "<slideId>": [{ "cue": "...", "text": "..." }] }`), keeping individual clauses under 28 Chinese characters (or ~14 English words) so bottom single-line subtitles never wrap.
2. Build `assets/js/timeline.js` via [build_timeline.py](./scripts/build_timeline.py):
   ```bash
   python3 <skill-dir>/scripts/build_timeline.py \
     --input ./executive-deck/tools/narration.json \
     --output ./executive-deck/assets/js/timeline.js \
     --audio-dir ./executive-deck/assets/audio
   ```
3. *(Optional)* Pre-bake static `.mp3` files via [render_voice.py](./scripts/render_voice.py) (`--backend macos | edge | openai`) and re-run `build_timeline.py`. When `.mp3` files are absent, `PlayerEngine` automatically speaks via Browser Web Speech API and advances sentence subtitles smoothly.

### Step 5: Run Pre-Delivery Automated Audit
Always run [audit_deck.py](./scripts/audit_deck.py) before handing off:
```bash
python3 <skill-dir>/scripts/audit_deck.py --root ./executive-deck
```
Verify zero syntax errors, zero `fetch()` / ES module violations, 100% slide-to-timeline step parity, and zero subtitle overflow warnings.
