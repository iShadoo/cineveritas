# CineVeritas · 真影

> **Cinema-grade HTML stage for unvarnished data truth.**  
> **面向 AI 编程智能体的纪录片级、反虚荣指标、零依赖离线直开（`file://`）高管数据审计汇报技能**

[![CI Quality Gate](https://github.com/iShadoo/cineveritas/actions/workflows/ci.yml/badge.svg)](https://github.com/iShadoo/cineveritas/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/License-MIT-a794ff.svg)](./LICENSE)
[![Live Demo](https://img.shields.io/badge/Live_Showcase-GitHub_Pages-e879f9.svg)](https://ishadoo.github.io/cineveritas/)
[![Zero Dependencies](https://img.shields.io/badge/Dependencies-Zero-2dd48f.svg)](#core-capabilities--核心能力)
[![Offline Ready](https://img.shields.io/badge/Protocol-file%3A%2F%2F_Offline_Ready-f7b249.svg)](#live-showcases--双擎旗舰演示)
[![Agent Skill](https://img.shields.io/badge/SKILL.md-Claude_Code_%7C_Antigravity_%7C_Cursor-4ba3ff.svg)](#installation--一键安装)

---

## What is CineVeritas? / 什么是「真影」？

Inspired by *Cinéma Vérité* (documentary realism), **CineVeritas** equips AI coding agents (**Claude Code, Google Antigravity, Cursor, Codex**) to transform messy spreadsheets, SQL dumps, or business review docs into **1920×1080 dark-cinema interactive HTML decks** that executives can double-click to play offline—complete with **step-by-step morphing SVG/Canvas charts, sentence-synced voiceover narration, single-line subtitles, and instant keyboard Q&A replay**.

Unlike generic "AI slide beautifiers" that dress up vanity metrics or require a local Node/Vite server, **CineVeritas** enforces **auditor-grade statistical discipline**:
- **Assertion-Evidence Headlines**: Every slide title states a falsifiable quantitative conclusion rather than a topic label;
- **Anti-Vanity Guardrails**: Skewed means are paired with medians (P50) & tail percentiles (P90/P99); headline growth is reconciled against fixed cohorts and Pareto concentration;
- **True `file://` Portability**: Zero ES modules, zero `fetch()`, zero external CDNs. Send a `.zip` over chat—recipients unzip and double-click `index.html` offline.

---

## Live Showcases / 双擎旗舰演示（跨行业能力验证）

Open [`index.html`](./index.html) (or enable GitHub Pages) to browse the interactive showcase gallery, or double-click any of the three bundled synthetic benchmarks directly:

| Showcase | Domain & Theme | Scale | Key Visual & Analytical Highlights |
| :--- | :--- | :--- | :--- |
| **[01 · AI Agent & Token Economics Audit](./examples/ai-agent-audit/index.html)**<br>*智穹智能 2026 企业级 Agent 生产与推理经济学审计* | **AI Infra / LLM Ops**<br>`violet` (`#A794FF`) | **18 Slides · 45 Steps**<br>*(~8m 43s)* | 42.8B raw token bloat waterfall (`→ 23.5%` net useful), P50 vs `26.4s` P99 tail latency, 3,600-particle 5-stage session funnel, 4-tier semantic router gross margin reversal (`-24% → +74%`), 12-cluster 4-metric live rank shuffle |
| **[02 · Omnichannel Retail & Profit Review](./examples/omnichannel-retail-review/index.html)**<br>*星澜零售 2026 全渠道经营复盘与净毛利归因* | **Commerce / CFO Review**<br>`emerald` (`#2DD48F`) | **18 Slides · 45 Steps**<br>*(~9m 11s)* | GMV return/subsidy decontamination waterfall, headline vs same-store cohort divergence, Black-Card member retention, category diverging margin bars, 12-region dynamic leaderboard |
| **[03 · SaaS ARR Minimal Quickstart](./examples/saas-quickstart/index.html)**<br>*NovaCloud 2026 SaaS 极简入门模板* | **B2B SaaS Starter**<br>`cobalt` (`#4BA3FF`) | **7 Slides · 16 Steps**<br>*(~3m 00s)* | ~150 lines of clean `slides.js` demonstrating orbital constellations, spline trends, particle funnel, and reorderable rankings—ideal for learning the API in 3 minutes |

> **Synthetic Data Disclaimer / 虚构数据声明**: All company names (*AetherAI / 智穹智能*, *StellarRetail / 星澜零售*, *NovaCloud*) and metrics in `examples/` are **100% synthetic benchmarks** created solely to showcase the engine. Any resemblance to real entities is purely coincidental.

---

## Installation / 一键安装

Compatible with any agent supporting the open `SKILL.md` specification:

```bash
# Option A: Universal Agent Skills CLI (Claude Code / Cursor / Codex / Antigravity)
npx skills add iShadoo/cineveritas

# Option B: Direct Git Clone — Claude Code (Global)
git clone https://github.com/iShadoo/cineveritas.git \
  ~/.claude/skills/cineveritas

# Option C: Direct Git Clone — Google Antigravity (Global)
git clone https://github.com/iShadoo/cineveritas.git \
  ~/.gemini/antigravity/skills/cineveritas

# Option D: Workspace-scoped Installation
mkdir -p .agents/skills
git clone https://github.com/iShadoo/cineveritas.git \
  .agents/skills/cineveritas
```

### Prompting Your Agent / 触发提示词示例

Once installed, feed your raw CSV, HTML report, Markdown notes, or database export to your agent:

> *"Use `cineveritas` to turn `@q4-financial-metrics.csv` into an 18-slide offline executive audit deck using the `amber` theme. Reconcile gross GMV vs net revenue first, compare mean vs P90 fulfillment times, and include spoken narration."*
>
> *“请调用 `cineveritas` 技能，将这份业务周报与底表转化为可离线双击播放的高管复盘汇报（使用 `violet` 主题），先做数据口径脱水对账，再拆解存量队列与故障归因，并生成配套旁白时间轴。”*

---

## Core Capabilities / 核心能力

| Module | Highlights |
| :--- | :--- |
| **5 Semantic Dark Themes** | Built-in `violet` (AI/Tech), `emerald` (Growth/Retail), `cobalt` (Enterprise/Finance), `amber` (Cost/Supply Chain), and `crimson` (Risk/Security) via `data-theme`. |
| **7 Native Chart Primitives (`PlotKit`)** | Slope-clamped Hermite spline lines, stateful morphing grouped columns, animated reorder leaderboards, true SVG `<path>` polar rings, 100% composition bars, P50–P99 dumbbell spans, and 60fps typed-array Canvas particle clouds. |
| **2.5D Orbital Backdrop (`OrbitalStage`)** | Renders multi-tier organization/product constellations with extruded center emblems, interactive cluster zoom, text-collision avoidance, and automatic 24fps background throttling on content slides. |
| **Generation-Safe Replay (`Animator`)** | Monotonic generation tokens cancel stale timers on rapid navigation; backward stepping (`←`) and deep links (`#s10.4`) reconstruct exact mid-slide states synchronously in `O(1)` frame. |
| **3-Tier Voiceover & Subtitles** | Automatically cascades from pre-baked `.mp3` files → Browser native `Web Speech API` offline synthesis → Syllable-weighted single-line subtitle timer. |

---

## CLI Toolchain / 零依赖 Python 脚本管线

All helper scripts in `scripts/` use the **Python 3.9+ standard library only** (zero `pip install` required for core build & audit):

```bash
# 1. Scaffold a new standalone presentation directory
python3 scripts/init_deck.py \
  --out ./my-audit-deck \
  --title "2026 Enterprise AI Economics Audit" \
  --badge "FY26" \
  --emblem "AI26" \
  --theme violet

# 2. Compile spoken narration into a syllable-weighted subtitle timeline
python3 scripts/build_timeline.py \
  --input ./my-audit-deck/tools/narration.json \
  --output ./my-audit-deck/assets/js/timeline.js \
  --audio-dir ./my-audit-deck/assets/audio

# 3. (Optional) Pre-bake static MP3 narration (macOS 'say' / edge-tts / OpenAI TTS)
python3 scripts/render_voice.py \
  --input ./my-audit-deck/tools/narration.json \
  --audio-dir ./my-audit-deck/assets/audio \
  --backend macos

# 4. Run automated offline CORS, JS syntax & timeline parity audit
python3 scripts/audit_deck.py --root ./my-audit-deck
```

---

## Playback Controls / 演示快捷键

- `→` / `Space` / `Enter` — Advance next animation step or slide（下一步 / 下一页）
- `←` / `Backspace` — Instant deterministic rewind to previous step（瞬时回退上一步）
- `P` — Toggle documentary auto-play & voiceover（自动播讲 / 暂停答疑）
- `M` — Mute / Unmute voiceover（静音切换）
- `C` — Show / Hide single-line subtitles（底部字幕开关）
- `F` — Toggle fullscreen stage（全屏放映）
- `H` — Toggle clean HUD-free mode for screen recording（纯净录屏画面）

---

## Repository Layout / 仓库结构

```text
cineveritas/
├── SKILL.md                                # Agent skill specification & 6 iron rules
├── index.html                              # Interactive showcase gallery (GitHub Pages ready)
├── LICENSE                                 # MIT License
├── CONTRIBUTING.md                         # Architecture & IP red-lines for contributors
├── README.md                               # Bilingual documentation
├── .github/
│   ├── CODEOWNERS                          # Maintainer review ownership (@iShadoo)
│   ├── PULL_REQUEST_TEMPLATE.md            # Contributor self-audit checklist
│   └── workflows/
│       ├── ci.yml                          # Automated PR Zero-CORS & VM smoke gate
│       └── deploy-pages.yml                # Automatic GitHub Pages deployment
├── references/
│   ├── narrative-playbook.md               # 6-act arc & anti-vanity statistical guide
│   └── architecture-and-theming.md         # Viewport grid, theme tokens & PlotKit API
├── resources/
│   ├── template.html                       # 1920x1080 zero-CORS HTML stage shell
│   ├── cinema-stage.css                    # 5 themes + typography + layout system
│   ├── runtime-engine.js                   # Animator + SlideComposer + PlayerEngine
│   ├── plot-kit.js                         # 7 SVG/Canvas visualization primitives
│   └── orbital-stage.js                    # 2.5D orbital constellation canvas
├── scripts/
│   ├── init_deck.py                        # Standalone deck scaffolder
│   ├── build_timeline.py                   # Clause-level subtitle timing compiler
│   ├── render_voice.py                     # Optional multi-backend MP3 synthesizer
│   └── audit_deck.py                       # Zero-CORS, syntax & parity verifier
└── examples/
    ├── ai-agent-audit/                     # Flagship #1: 18-slide AI & Token Economics Audit
    ├── omnichannel-retail-review/          # Flagship #2: 18-slide Retail & Margin Review
    └── saas-quickstart/                    # Starter #3: 7-slide minimal developer template
```

---

## Contributing / 参与贡献

Contributions, bug fixes, and new synthetic industry showcases (`examples/`) are welcome! Every PR is verified by our automated Zero-CORS & headless execution gate. Please read **[CONTRIBUTING.md](./CONTRIBUTING.md)** before opening a Pull Request.

---

## License / 开源协议

Released under the [MIT License](./LICENSE). Free for personal, academic, and commercial use.
