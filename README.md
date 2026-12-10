# CineVeritas

<p align="left">
  <b>English</b> &nbsp;|&nbsp; <a href="./README.zh-CN.md">简体中文</a>
</p>

> **Agent-First Declarative Briefing Compiler (Skill + CLI + MCP Triple-Mode Engine).**  
> Turn messy CSV / TSV / JSON / Markdown business tables into **offline-playable (`file://` double-click) executive briefings whose every number is deterministically recomputed from source**—complete with 3D hierarchy galaxies, 2×2 quadrant governance prescriptions, studio-grade neural voiceover, and embedded drill-down CSV verification consoles. Built for **Claude Code, Claude Desktop, Google Antigravity, Cursor, Codex & MCP Clients**.

[![CI Quality Gate](https://github.com/iShadoo/cineveritas/actions/workflows/ci.yml/badge.svg)](https://github.com/iShadoo/cineveritas/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-a794ff.svg)](./LICENSE)
[![Live Showcase](https://img.shields.io/badge/Live_Showcase-GitHub_Pages-e879f9.svg)](https://ishadoo.github.io/cineveritas/?lang=en)
[![Local Runtime](https://img.shields.io/badge/Runtime-Zero_Dependencies-2dd48f.svg)](#core-architecture)
[![Offline Ready](https://img.shields.io/badge/Protocol-file%3A%2F%2F_Offline_Ready-f7b249.svg)](#3-minute-quickstart)
[![Neural Voiceover](https://img.shields.io/badge/Voiceover-Studio_Neural_Audio-f472b6.svg)](#path-3-optional-offline-mp3-voiceover--custom-team-playbooks)
[![MCP Server](https://img.shields.io/badge/MCP_Server-Zero_Dep_stdio-38bdf8.svg)](#alternative-connect-as-a-local-mcp-server-claude-desktop--cherry-studio--cline--windsurf)
[![Agent Skill](https://img.shields.io/badge/SKILL.md-Skill_%2B_CLI_%2B_MCP-4ba3ff.svg)](#4-core-user-scenarios-find-your-workflow)

<p align="center">
  <a href="https://ishadoo.github.io/cineveritas/?lang=en">
    <img src="./assets/previews/hero-bento-en.jpg" alt="CineVeritas v3 All-Dark Cinema Bento Showcase: 3D Data Galaxy, 2x2 Quadrant Governance, Hatch Waterfall & Drill-Down CSV Ledger" width="100%" />
  </a>
</p>
<p align="center">
  <b>👉 <a href="https://ishadoo.github.io/cineveritas/?lang=en">Open Live Showcase Gallery (with Neural Voiceover)</a></b> &nbsp;·&nbsp;
  <a href="https://ishadoo.github.io/cineveritas/examples/ai-agent-audit/?lang=en">▶ AI Token Audit (EN)</a> &nbsp;·&nbsp;
  <a href="https://ishadoo.github.io/cineveritas/examples/omnichannel-retail-review/?lang=en">▶ Omnichannel Retail (EN)</a> &nbsp;·&nbsp;
  <a href="https://ishadoo.github.io/cineveritas/examples/saas-quickstart/">▶ SaaS Quickstart (EN)</a> &nbsp;·&nbsp;
  <a href="https://ishadoo.github.io/cineveritas/examples/quadrant-governance/">▶ 2×2 Quadrant Ledger</a>
</p>

---

## 30-Second Quickstart (TL;DR)

```bash
# 1. Install globally for Claude Code, Codex, Cursor, Antigravity & more
npx skills add iShadoo/cineveritas -g
```

2. Drop your `.csv` / `.tsv` / `.json` / `.md` (or annual review PDF) into a folder and tell your AI agent:
   > *"Use `cineveritas` to compile `./data.csv` into an offline executive briefing in `./output-deck`, recompute every number from source, and run the quality audit."*
3. **Double-click `./output-deck/index.html`** in any browser—zero server, zero internet, zero CORS errors.

---

## Why CineVeritas?

Most AI-generated slide decks fall into two traps: **bland bullet-point slides dressed up with vanity totals** (which collapse the moment an executive asks for row-level proof), or **fragile React/Vite web apps** that fail with CORS errors the moment someone double-clicks `index.html` offline.

| Capability | **CineVeritas (真影)** | Cloud AI Slides (Gamma, etc.) | Dev Slides (Slidev / Marp) | Raw LLM-Written HTML |
| :--- | :---: | :---: | :---: | :---: |
| **True `file://` Double-Click Offline** (Zero Server / Zero CDN) | ✅ Native | ❌ Cloud-locked | ⚠️ Build step / server | ⚠️ Often breaks CORS |
| **Deterministic Source Metric Recomputation** (Zero Math Hallucination) | ✅ Python stdlib + `evidence.json` | ❌ LLM mental math | ❌ Manual | ❌ LLM mental math |
| **Live Row-Level Drill-Down & `.CSV` Export Ledger** | ✅ Built-in + Column Whitelist | ❌ Static slides | ❌ Manual code | ❌ Rare / fragile |
| **Zero-Dependency Runtime (Skill + CLI + MCP)** | ✅ Python 3.10+ stdlib only | ❌ SaaS | ❌ Node.js + npm tree | ⚠️ Ad-hoc |

Inspired by *Cinéma Vérité* (documentary realism), **CineVeritas** pairs an **AI narrative director (`SKILL.md` + `playbooks/`)** with a **zero-dependency deterministic Python compiler (`cineveritas` CLI)**:

- **No LLM Mental Math (Evidence as Code)**: The LLM never mental-maths a metric. Medians (P50/P90), Lorenz concentration, Price-Volume-Mix (PVM) bridges, and 2×2 quadrant classifications are recomputed directly from raw tables by the Python stdlib compiler and logged in `tools/evidence.json`.
- **True `file://` Offline Portability**: Zero ES modules, zero `fetch()`, zero external CDNs. Zip the output folder, send it via Slack/Teams/Email, and double-click `index.html` offline anywhere.
- **Executive Narrative + Live Verification Console in One File**: Beyond step-choreographed storytelling, briefings can embed an offline **Interactive Ledger**—filter by org/region, click a summary row to jump & filter individual records on the next slide, and export `.CSV` verification sheets on the spot (with unreferenced sensitive columns physically stripped at compile time).

<p align="center">
  <img src="./assets/previews/live-walkthrough.gif" alt="CineVeritas 10s Live Walkthrough: 3D Constellation Zoom -> Hatch Waterfall -> Dark-Glass 2x2 Quadrant Spotlight -> Cross-Slide Row Drill-Down to 32 Employees" width="92%" />
  <br/>
  <sub>▲ 10s offline runtime capture: 3D constellation zoom → gross-to-net waterfall → dark-glass 2×2 spotlight shift → row-click drill-down filtering 32 team members</sub>
</p>

---

## 4 Core User Scenarios (Find Your Workflow)

Whether you are a non-coding business lead preparing for tomorrow's review or a data engineer automating monthly packs, pick the workflow that fits you:

| Scenario | Who It's For | Problem Solved | How You Use It |
| :--- | :--- | :--- | :--- |
| **1 · Ad-Hoc Executive Diagnostic & Alignment**<br/>*(Zero-Code · AI Skill Chat)* | Business Leads, PMOs, Data Analysts, Eng/Ops Managers | You have raw CSV exports and an executive meeting tomorrow—you need rigorous insights, zero arithmetic errors, and instant row-level answers during Q&A. | Install the Skill → drop your CSVs into Claude Code / Antigravity / Cursor with one natural-language prompt → get an offline-playable `index.html` briefing with live drill-down. |
| **2 · Recurring Weekly / Monthly / Quarterly Packs**<br/>*(Zero-Token · 1-Second CLI Rebuild)* | FP&A Analysts, BI Engineers, Ops Review Owners | Re-prompting an LLM every month burns tokens and mutates layout consistency, while manual copy-paste risks broken formulas. | Let AI author `deck-plan.json` once. Each new period, swap in the updated `.csv` and run `cineveritas build` (in terminal or CI/CD) for **zero-LLM, 1-second deterministic refresh**. |
| **3 · Air-Gapped Reviews & Cross-Team Dispatch**<br/>*(Zero-Server · `.zip` & Double-Click)* | Enterprise/Gov Intranets, Boardrooms, Field Ops | Internal BI dashboards require VPN/permissions; static PDFs don't let regional leads filter their own anomalies or export action lists. | Zip the compiled folder and send it. Recipients double-click `index.html` offline, review the narrative, filter their own unit in the appendix ledger, and click **Export `.CSV`**. |
| **4 · Codifying Team & Industry Methodology**<br/>*(Pluggable · Custom Playbook Packs)* | Consulting Teams, Corporate PMOs, Open-Source Contributors | Your team has a proven diagnostic rubric (e.g., store fleet triage, clinical DRG review, vendor quality audit) that generic AI prompts miss. | Run `cineveritas create-playbook <id>` to scaffold a Playbook Pack (`lens.md` + `arc.md` + `manifest.json`) so every AI session follows your exact analytical standard. |

---

## 6 Built-In Playbook Archetypes (What Will My Deck Look Like?)

CineVeritas ships with **6 horizontal Playbook Packs (`playbooks/`) × 6 presentation styles × 5 theme palettes**. Your AI agent routes automatically based on audience and decision, or you can name any playbook explicitly in your prompt:

| Business Question & Meeting Goal | Playbook ID | Default Visual Aesthetic & Signature Primitives | Example Prompt Cue |
| :--- | :--- | :--- | :--- |
| **Organization / Network Baseline Audit**<br/>*(AI gateways, EV networks, clearing rails)* | `panoramic-searchlight` | **Dark-Cinema Searchlight (`cinematic`)**: 3D tilted hierarchy galaxy cover + 4-stage gross-to-net waterfall + Pareto particle cloud + Lorenz concentration curve | *"Use `panoramic-searchlight` to audit our regional charging station throughput"* |
| **Entity Classification & Dispatch Governance**<br/>*(Orgs, retail stores, vendors + live Q&A audit)* | `quadrant-governance` | **Dark Bookends + Crisp Editorial Paper**: Semantic architecture bridge + `2×2` scatter/bubble prescription quadrants + audio-synced spotlight + **cross-slide drill-down & `.CSV` export ledger** | *"Use `quadrant-governance` in `cobalt` theme on `units.csv` and `staff.csv`"* |
| **Budget Variance & Unit Economics Review**<br/>*(Board / CFO P&L accountability)* | `fpa-variance-bridge` | **Warm Serif Board Briefing (`board`)**: Budget-vs-actual Price-Volume-Mix (PVM) waterfall bridge + unit economics threshold + loss-making tail triage | *"Use `fpa-variance-bridge` to decompose Q4 budget vs. actual gross margin"* |
| **Product Growth, Funnel & Retention Review**<br/>*(SaaS NDR, commerce repeat purchase)* | `cohort-growth-loop` | **Cinematic or Editorial Story (`cinematic` / `data-story`)**: North-Star decomposition + activation-to-paid funnel + fixed-cohort retention curves + experiment lift | *"Use `cohort-growth-loop` to review our last 6 monthly acquisition cohorts"* |
| **Blameless Incident & Risk Postmortem**<br/>*(SRE reliability, fraud/security breach)* | `incident-risk-postmortem` | **High-Density Slate Workbench (`operations`)**: Blast-radius KPIs + minute-by-minute detection-to-mitigation timeline + Swiss-cheese defense bridge + owned P0/P1 remediations | *"Use `incident-risk-postmortem` to compile our payment gateway outage review"* |
| **Strategic Investment & Option Appraisal**<br/>*(CapEx committee, build-vs-buy ARB)* | `strategy-option-memo` | **Dark Bookends + Editorial Paper (`cinematic`)**: Empirical bottleneck proof + status-quo cost of inaction + A/B/C option TCO/ROI trade-off matrix + gated roadmap | *"Use `strategy-option-memo` to compare Option A/B/C for our cloud migration"* |

> 💡 See **[Domain Adapters (`playbooks/DOMAIN_ADAPTERS.md`)](./playbooks/DOMAIN_ADAPTERS.md)** for vertical metric hygiene & axis pairings across Engineering Effectiveness, Retail Store Fleet, B2B SaaS, FinTech Risk/Clearing, and Supply Chain.

---

## 3-Minute Quickstart

### Path 1: Zero-Code Conversational Generation (Recommended for Most Users)

#### Step 1: Install the Skill into Your AI Coding Agent (Once, 10 Seconds)

```bash
# Universal Agent Skills CLI (Claude Code / Cursor / Codex / Antigravity)
npx skills add iShadoo/cineveritas

# Or clone directly into your agent's skills folder:
git clone https://github.com/iShadoo/cineveritas.git ~/.claude/skills/cineveritas              # Claude Code
git clone https://github.com/iShadoo/cineveritas.git ~/.cursor/skills/cineveritas              # Cursor
git clone https://github.com/iShadoo/cineveritas.git ~/.gemini/antigravity/skills/cineveritas  # Google Antigravity
git clone https://github.com/iShadoo/cineveritas.git ~/.codex/skills/cineveritas               # OpenAI Codex
git clone https://github.com/iShadoo/cineveritas.git .agents/skills/cineveritas                # Workspace-local only
```

#### Alternative: Connect as a Local MCP Server (Claude Desktop / Cherry Studio / Cline / Windsurf)

Using a desktop chat client instead of a terminal agent? CineVeritas ships a **zero-dependency Python stdlib `stdio` MCP server** (`scripts/cineveritas_mcp.py`) exposing 6 tools (`list_playbooks`, `inspect_source`, `lint_plan`, `build_deck`, `audit_deck`, `render_voice`) plus schema resources:

```json
{
  "mcpServers": {
    "cineveritas": {
      "command": "python3",
      "args": [
        "/ABSOLUTE/PATH/TO/cineveritas/scripts/cineveritas_mcp.py",
        "--root",
        "/ABSOLUTE/PATH/TO/YOUR_DATA_WORKSPACE"
      ]
    }
  }
}
```
> *Security & testing tip*: `--root` confines all table reads and deck writes strictly inside your data workspace; add `"--offline-only"` to disable online TTS backends in air-gapped environments. You can also explore compatible servers in the [Glama MCP Server Directory](https://glama.ai/mcp/servers) ([`iShadoo/cineveritas`](https://glama.ai/mcp/servers/iShadoo/cineveritas)) or interactively debug tool calls with the [Glama MCP Inspector](https://glama.ai/mcp/inspector).

#### Step 2: Drop Your Data Tables & Send One Prompt

Place your `.csv` / `.tsv` / `.json` / `.md` tables in your working folder and ask in English, Chinese, or any language:

- **Prompt A · Auto-Routed Executive Briefing**:
  > *"Read `./data/stores_q4.csv` and `./data/regions.csv`, and build an offline executive decision deck for our Operating Committee on year-end store expansion vs. closures. Strip newly opened stores (<90 days) before comparing unit economics."*

- **Prompt B · Explicit 2×2 Quadrant Governance + Drill-Down CSV Ledger**:
  > *"Use `cineveritas` with the `quadrant-governance` playbook (`cobalt` theme) on `./data/units.csv` and `./data/employees.csv`. Classify teams and individuals into 2×2 action quadrants, and append interactive verification ledgers where clicking a team row jumps to and filters its members with `.CSV` export."*

- **Prompt C · Explicit Dark-Cinema 3D Galaxy Searchlight**:
  > *"Use `cineveritas` with the `panoramic-searchlight` playbook (`amber` theme) on `./data/clearing_corridors.csv`. Include a 3-tier hierarchy 3D galaxy cover, gross-to-net volume waterfall, mean vs. P90 settlement latency, and Lorenz concentration."*

#### Step 3: Double-Click to Present & Verify Live

Once compiled and audited, the agent delivers a self-contained folder:

```text
my-executive-briefing/
├── index.html              # 👈 Double-click in any browser! Plays fullscreen offline (zero network calls)
├── LICENSE                 # Bundled offline distribution notice
├── assets/                 # Offline runtime, column-whitelisted data payload & optional MP3 voiceover
└── tools/
    ├── evidence.json       # 📊 Audit proof ledger: exact source file, filter & recomputed value per metric
    └── narration.json      # 🎙️ Slide-by-slide spoken script & clause-synced subtitle timing
```

**Live Presentation Controls**:
- Press `→` / `Space` to advance steps (spotlight badges `● Current Focus` automatically highlight active regions alongside single-line subtitles);
- Press `←` for instant deterministic rewind during Q&A; `P` (or click the bottom **`▶ Manual`** pill) for auto-play, `M` (or **`🔊`**) to mute, `C` (or **`CC`**) for captions, `F` for fullscreen, `H` for clean HUD-free recording;
- On interactive `ledger` slides, click filter pills, type in the search box, click any drillable summary row to jump & filter detail records, or click **Export `.CSV`** to hand out verification sheets immediately.

---

### Path 2: Zero-Token CLI Compilation & Scheduled CI/CD Rebuilds

The compiler runs purely on the **Python 3.10+ standard library** (zero external runtime dependencies). Run `python3 scripts/cineveritas_cli.py` directly with zero installation, or register the `cineveritas` CLI in editable mode:

```bash
# Optional: register `cineveritas` globally in editable mode (PEP 668 friendly; or run `python3 scripts/cineveritas_cli.py` directly)
uv tool install --editable .    # or: pipx install -e .  /  inside a venv: pip install -e .

# 1. List all 6 installed Playbook Packs and their structural contracts
cineveritas playbooks

# 2. Profile a raw CSV/TSV/JSON/Markdown table (row count, null rates, P50/P90 percentiles)
cineveritas inspect examples/quadrant-governance/employees.csv

# 3. Validate metric recomputations, comparison assertions (`checks`), and playbook contract
cineveritas lint --plan examples/quadrant-governance/deck-plan.json

# 4. Compile into a standalone `file://` offline HTML deck (--overwrite atomically replaces existing output)
cineveritas build \
  --plan examples/quadrant-governance/deck-plan.json \
  --out ./preview/quadrant-governance \
  --overwrite

# 5. Run zero-CORS, external-URL, license, and timeline parity audit
cineveritas audit --root ./preview/quadrant-governance --require-license
```

> **Pro Tip for Recurring Reports**: Swap in next month's `.csv` and re-run steps 4–5 (`--overwrite` swaps atomically so a failed check never corrupts the previous deck) in GitHub Actions / GitLab CI / Cron. Every chart, quadrant coordinate, subtitle, and ledger row updates in **<1 second with zero LLM tokens**—and if new data violates any `checks` assertion, the build fails fast before bad numbers reach leadership.

---

### Path 3: Optional Offline MP3 Voiceover & Custom Team Playbooks

#### 1. Add Voiceover Narration (3-Tier Fallback & Single-Bundle Inline Pack)
Every deck ships with clickable HUD pills (**`▶ Auto-play / ⏸ Pause`, `🔊 / 🔇 Mute`, and `CC Subtitles`**) and a 3-tier offline audio engine:
- **Mode A (Zero-File Default)**: Syllable-weighted single-line captions (pass `--speech` to `cineveritas build` to enable browser local Web Speech TTS);
- **Mode B (Static `.mp3` Pack)**: Synthesize `.mp3` files and automatically re-sync `timeline.js` to exact audio durations in one command;
- **Mode C (Inline Voice Pack `--inline`)**: Embed all audio as offline Base64 Data URIs inside `assets/js/voice-pack.js` so zero loose `.mp3` files can get lost in transit:

```bash
# Backends: `auto` (default) prefers installed `edge-tts` for natural neural prosody, else macOS `say` + `ffmpeg`;
# `edge` (online, Microsoft) requires `pip install edge-tts`; `openai` (online) requires `OPENAI_API_KEY`
# One-step offline MP3 synthesis + automatic timeline duration sync (auto-selects CJK / English voice)
cineveritas voice --root ./preview/quadrant-governance

# Or bundle into an all-in-one inline voice pack (zero loose .mp3 files)
cineveritas voice --root ./preview/quadrant-governance --backend edge --inline
```

#### 2. Scaffold a Custom Team / Industry Playbook Pack (Optional)

```bash
cineveritas create-playbook clinical-drg-audit --title "Hospital Department DRG Governance"
```
This creates `playbooks/clinical-drg-audit/` with `manifest.json`, `lens.md`, `arc.md`, and a ready-to-compile `exemplar/deck-plan.json`.

---

## Live Interactive Showcases

Click any preview below to launch the live interactive stage in your browser via GitHub Pages (no installation required):

<table>
  <tr>
    <td width="50%" valign="top">
      <a href="https://ishadoo.github.io/cineveritas/examples/ai-agent-audit/?lang=en">
        <img src="./assets/previews/ai-analytics-en.jpg" alt="AI Agent & Token Economics Audit (English UI)" width="100%" />
      </a>
      <h4>01 · Kintavrel AI 2026 Agent Production &amp; Token Economics Audit</h4>
      <p><b>Archetype:</b> <code>panoramic-searchlight</code> · <code>violet</code> · <b>18 Slides / 45 Steps</b><br/>
      Decontaminates 42.8B raw gateway tokens down to 23.5% net closed-ticket output, exposes 26.4s P99 latency tails, and models 4-tier semantic router margin reversal (-24% → +74%).</p>
      <p>
        <a href="https://ishadoo.github.io/cineveritas/examples/ai-agent-audit/?lang=en"><b>▶ Launch Live Deck (English)</b></a> &nbsp;|&nbsp;
        <a href="./examples/ai-agent-audit">Browse Source</a>
      </p>
    </td>
    <td width="50%" valign="top">
      <a href="https://ishadoo.github.io/cineveritas/examples/omnichannel-retail-review/?lang=en">
        <img src="./assets/previews/retail-showcase-en.jpg" alt="Omnichannel Retail & Margin Review (English UI)" width="100%" />
      </a>
      <h4>02 · Arelquay Retail 2026 Omnichannel Revenue &amp; Margin Review</h4>
      <p><b>Archetype:</b> <code>panoramic-searchlight</code> · <code>emerald</code> · <b>18 Slides / 45 Steps</b><br/>
      Cross-industry CFO audit showcase: strips return &amp; subsidy bloat from $6.84B GMV, isolates 490 same-store cohorts, Black-Card retention, and 12-region leaderboards.</p>
      <p>
        <a href="https://ishadoo.github.io/cineveritas/examples/omnichannel-retail-review/?lang=en"><b>▶ Launch Live Deck (English)</b></a> &nbsp;|&nbsp;
        <a href="./examples/omnichannel-retail-review">Browse Source</a>
      </p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <a href="https://ishadoo.github.io/cineveritas/examples/saas-quickstart/">
        <img src="./assets/previews/saas-showcase.jpg" alt="Sevrinoxel Cloud English SaaS Audit" width="100%" />
      </a>
      <h4>03 · Sevrinoxel Cloud FY26 Enterprise ARR &amp; Cohort Starter</h4>
      <p><b>Theme:</b> <code>cobalt</code> · <b>7 Slides / 16 Steps</b> (Minimal Hand-Authored Starter)<br/>
      Clean ~150-line English starter: reconciles $79.2M ending ARR against stalling H2 legacy cohorts, 2,400-account particle funnel, and 8-territory NDR rank shuffles.</p>
      <p>
        <a href="https://ishadoo.github.io/cineveritas/examples/saas-quickstart/"><b>▶ Launch Live Deck (English)</b></a> &nbsp;|&nbsp;
        <a href="./examples/saas-quickstart">Browse Source</a>
      </p>
    </td>
    <td width="50%" valign="top">
      <a href="https://ishadoo.github.io/cineveritas/examples/quadrant-governance/">
        <img src="./assets/previews/quadrant-showcase.jpg" alt="NebulaTech 2x2 Quadrant Governance & Drill-Down CSV Ledger" width="100%" />
      </a>
      <h4>04 · NebulaTech AI-Native Quadrant Governance &amp; Verification Ledger</h4>
      <p><b>Archetype:</b> <code>quadrant-governance</code> · Dark Bookends + Editorial Paper · <b>13 Slides / 28 Steps</b><br/>
      Demonstrates dual-source 4-tier decontamination waterfalls, <code>Org ↔ Workstream ↔ Repo</code> semantic bridges, People/Repo/Unit <code>2×2</code> scatter &amp; bubble prescription matrices, A/B/C stepping-stone options, and **18-unit → 400-employee drill-down CSV export ledgers**.</p>
      <p>
        <code>cineveritas build --plan examples/quadrant-governance/deck-plan.json --out ./preview/qg --overwrite</code><br/>
        <a href="./examples/quadrant-governance">Browse Declarative Plan &amp; Synthetic CSVs</a> &nbsp;|&nbsp;
        <a href="https://ishadoo.github.io/cineveritas/examples/quadrant-governance/"><b>▶ Launch Live Deck</b></a>
      </p>
    </td>
  </tr>
</table>

> 🌌 Also live: **[Lanheng Logistics 3D Fulfillment Galaxy](https://ishadoo.github.io/cineveritas/examples/galaxy-logistics/)** — compiled from [`examples/galaxy-logistics`](./examples/galaxy-logistics) (every particle is one synthetic parcel).

> **Synthetic Data Disclaimer**: All entities (*Sevrinoxel Cloud*, *Kintavrel AI*, *Arelquay Retail*, *NebulaTech*) and records in `examples/` are **fully synthetic benchmarks** generated solely to demonstrate the CineVeritas compiler. Any resemblance to real organizations, people, or brands is coincidental.

---

## Core Architecture

| Layer | Highlights |
| :--- | :--- |
| **6 Modular Playbook Packs (`playbooks/` + `deck_playbooks.py`)** | Decouples analytical lenses (`lens.md`), narrative arcs (`arc.md`), and compile-time structural contracts (`manifest.json`)—enforcing slide bounds, required primitives, allowed surfaces, and comparison checks before rendering. |
| **Deterministic Evidence Compiler (`deck_evidence.py`)** | Pure Python stdlib recomputation of `percentile` (P50/P90), `topShare` (Lorenz / Bus-Factor concentration), `subsetShare` (filtered subset % of `baseWhere`), `pvmVolume` / `pvmPrice` variance bridges, `groupBy` + `having` fixed cohorts, `allowNull` coverage thresholds, `metricTemplates`, and compile-time `checks` / `expect` assertions. |
| **Governance & Decision Primitives (`deck_governance.py` + `plan-slides.js`)** | Threshold-anchored `2×2` `quadrant` scatter/bubble + prescription grids, multi-stage `bridge` semantic architecture diagrams, A/B/C stepping-stone `options` tiers, mixed `surface: "dark" \| "paper"` editorial bookends, audio-synced `spotlight` focus badges, and column-whitelisted `ledger` consoles with cross-slide row drill-down & offline UTF-8 BOM `.CSV` export. |
| **Executive Charts & 3D Data Galaxy (`PlotKit` + `data-galaxy.js`)** | Fritsch–Carlson monotone splines with collision-free `endLabels` & `diagonal` equality lines, top-slicing coral-hatched `waterfall`, multi-lens in-place `morph` columns & rank boards, `particles` (`funnel` & `marimekko`), `stat-contrast`, `dumbbell`, and 3D tilted orbital hierarchies (`force-relaxed phyllotaxis` + Three.js SVG brand extrusion; see [Data Galaxy Guide](references/data-galaxy.md) & [Logistics Demo](examples/galaxy-logistics)). |
| **Hand-Authored Escape Hatch (`init_deck.py` + `audit_deck.py`)** | Alongside declarative `deck-plan.json` compilation, developers can scaffold bespoke JS stages via `scripts/init_deck.py --lang en` (or `zh-CN`) while sharing the exact same `audit_deck.py` zero-CORS & headless browser gate. |

---

## Repository Structure

<details>
<summary><b>Click to expand full repository directory layout</b></summary>

```text
cineveritas/
├── SKILL.md                                # Agent skill router, playbook matrix & anti-degradation red lines
├── pyproject.toml                          # Zero-dependency Python package (`cineveritas` CLI + `cineveritas-mcp`)
├── Dockerfile                              # Minimal zero-dependency MCP container for Glama introspection
├── index.html                              # Bilingual showcase hub (GitHub Pages ready)
├── README.md                               # English documentation
├── README.zh-CN.md                         # Simplified Chinese documentation
├── CONTRIBUTING.md                         # Architecture & clean-room IP red-lines for contributors
├── LICENSE                                 # MIT License
├── playbooks/                              # Modular Playbook Packs (lens.md + arc.md + manifest.json)
│   ├── panoramic-searchlight/              #   01. Dark-cinema panoramic baseline & concentration audit
│   ├── quadrant-governance/                #   02. Dark-bookend + paper 2×2 governance & CSV ledger
│   ├── fpa-variance-bridge/                #   03. Board FP&A PVM variance & unit economics review
│   ├── cohort-growth-loop/                 #   04. Product growth funnel & fixed-cohort retention review
│   ├── incident-risk-postmortem/           #   05. Blameless SRE / risk defense postmortem
│   ├── strategy-option-memo/               #   06. Consulting A/B/C option appraisal & TCO/ROI memo
│   └── DOMAIN_ADAPTERS.md                  #   Vertical industry metric dictionaries & axis pairings
├── scripts/
│   ├── cineveritas_cli.py                  # Unified CLI (playbooks / inspect / lint / build / voice / audit / create-playbook)
│   ├── cineveritas_mcp.py                  # Zero-dependency stdio JSON-RPC 2.0 MCP server
│   ├── build_deck.py                       # Declarative deck-plan.json compiler & cross-slide link verifier
│   ├── deck_evidence.py                    # Pure-stdlib tabular profiler & second-order metric engine
│   ├── deck_governance.py                  # 2×2 quadrant, bridge, options & whitelisted ledger compiler
│   ├── deck_playbooks.py                   # Playbook registry, anti-degradation contract validator & scaffolder
│   ├── deck_galaxy.py                      # Verifiable 3D hierarchy galaxy compiler
│   ├── deck_styles.py                      # 6 presentation style profiles & audience auto-router
│   ├── init_deck.py                        # Hand-authored standalone deck scaffolder
│   ├── build_timeline.py                   # Clause-level subtitle & audio timing compiler
│   ├── render_voice.py                     # Multi-backend voice synthesizer & inline voice-pack bundler
│   ├── audit_deck.py                       # Zero-CORS, syntax, anti-tamper, license & timeline parity verifier
│   └── stage_pages.py                      # Allowlisted GitHub Pages bundle builder
├── resources/                              # Self-contained 1920×1080 offline stage (CSS, PlotKit, 3D Galaxy)
├── references/                             # Complete deck-plan.json schema, component catalog & style docs
├── tests/                                  # 42 unit tests + headless Chrome zero-network playback gates
└── examples/                               # Fully synthetic benchmarks (quadrant-governance, galaxy-logistics, etc.)
```

</details>

---

## Playback Shortcuts

- `→` / `Space` / `Enter` — Next animation step or slide
- `←` / `Backspace` — Instant deterministic rewind to previous step
- `P` — Play / Pause documentary auto-narration
- `M` — Mute / Unmute voiceover
- `C` — Show / Hide single-line subtitles
- `F` — Toggle fullscreen stage
- `H` — Toggle clean HUD-free mode for screen recording

---

## Data Handling, Privacy & Limitations

CineVeritas runs locally and never uploads your tables. The compiled deck, however, **is a copy of the data you put into it**—treat it like the source spreadsheet:

- **Ledger rows ship inside the deck.** Every `ledger` block embeds its rows in `assets/js/data.js`, and `exportCsv` lets any viewer download them. Only fields referenced by the block (`columns`, `toneField`, `filters`, `searchFields`, `drillDown`) are kept; everything else is stripped at compile time. Review `assets/js/data.js` and `tools/evidence.json` before sharing a deck outside its intended audience.
- **People-level analytics.** The `quadrant-governance` playbook can classify individuals. Before using real employee data, confirm you have a lawful basis and internal approval (e.g. GDPR / PIPL / works-council rules), prefer team- or repo-level granularity, and never use token or commit counts as a sole performance signal.
- **Voiceover backends.** `--backend auto` prefers an installed `edge-tts` for natural neural prosody and falls back to local macOS `say` + `ffmpeg` (never auto-selecting `openai`). Because `edge` sends narration text to Microsoft's online TTS service and `openai` sends it to your configured endpoint, pass `--backend macos` (or `--speech` browser fallback) for strictly offline confidential narration.
- **`customScript` hooks** in `deck-plan.json` embed arbitrary JavaScript into the deck. Only build plans you trust.
- **"Recomputed" ≠ "correct".** The compiler guarantees that displayed numbers match the source tables and declared formulas; it cannot detect wrong source data, wrong denominators, or misleading narrative. Keep a human reviewer in the loop.

Found a security issue? See [SECURITY.md](./SECURITY.md).

---

## Contributing & Pages Preview

Contributions, bug fixes, new industry `Playbook` packs, and synthetic domain showcases (`examples/`) are welcome! Every PR runs through our automated unit test, Zero-CORS, and headless Chrome execution gate. Please read **[CONTRIBUTING.md](./CONTRIBUTING.md)** before opening a Pull Request.

To build a local preview of the allowlisted GitHub Pages site:

```bash
python3 scripts/stage_pages.py --out ./public-preview
```

---

## License

The CineVeritas code is released under the **[MIT License](./LICENSE)**. All compiled decks and bundled showcases include `LICENSE` at the package root; branded 3D galaxy packages also include unmodified Three.js r147 and its MIT notice. Keep applicable notices with the player when distributing a deck—see [runtime provenance and notices](references/runtime-provenance.md).
