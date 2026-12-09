# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

## [3.0.1] - 2026-12-10

### Added
- **Anti-Degradation Compile & Audit Quality Gates** (`scripts/deck_playbooks.py`, `scripts/audit_deck.py`):
  - Enforces a visual density floor on full decks (≥6 slides must include ≥2 distinct chart primitives across ≥35% of body slides) to prevent wall-of-text card/table degeneration.
  - Enforces an executive cover centerpiece rule (forbids raw `table` as the sole cover block).
  - Enforces multi-step pacing (`>=1.5` average steps/slide) for progressive reveals and panel spotlighting.
  - Detects and blocks unauthorized post-build DOM tampering in `index.html` (e.g., auto-clicking `.cd-launch-manual` or injecting `.brief-note`).
- **Unstructured / PDF / Annual Review Ingestion Protocol** in `SKILL.md` so prose reports are normalized into structured CSV/JSON evidence tables before compilation.
- Minimal zero-dependency `Dockerfile` and `.dockerignore` for Glama MCP introspection, plus Glama MCP Directory & Inspector links in `README.md` / `README.zh-CN.md`.
- 5 new regression tests (`tests/test_anti_degradation_gates.py`, 42 unit tests total).

### Fixed
- `resources/report-styles.css`: preserved explicit `surface: "dark"` bookend covers/closings inside light report styles, fixed spotlight badge text contrast (`#ffffff`) and dimmed sibling readability (`opacity: 0.52`), and raised `.cd-footnote` clearance (`bottom: 64px`) so footnotes never collide with the bottom timeline bar.
- `playbooks/strategy-option-memo/manifest.json`: upgraded `recommendedStyle` to `"cinematic"` and required true chart primitives instead of plain `table` blocks.

## [3.0.0] - Beta

### Added
- Declarative `deck-plan.json` compiler (`scripts/build_deck.py`) with source-recomputed metrics and `tools/evidence.json` proof ledger.
- Unified `cineveritas` CLI: `playbooks`, `inspect`, `lint`, `build`, `voice`, `audit`, `create-playbook`.
- Six Playbook Packs (`panoramic-searchlight`, `quadrant-governance`, `fpa-variance-bridge`, `cohort-growth-loop`, `incident-risk-postmortem`, `strategy-option-memo`) and domain adapters.
- Interactive `ledger` blocks with drill-down, filters and offline CSV export; non-referenced columns are stripped at compile time.
- 3D data galaxy (bundled Three.js r147), six report styles, dark/paper surfaces.
- Zero-dependency Python stdlib `stdio` MCP server (`scripts/cineveritas_mcp.py` / `cineveritas-mcp`) with workspace `--root` confinement and `--offline-only` lock.
- Studio-grade neural voiceover pipeline (`auto` / `edge` / `macos` / `openai`), executive terminology normalization, `-18 LUFS` loudness leveling, inline `voice-pack.js` bundler, and packaged bilingual neural audio across all 5 live showcases.
- Unit tests (37 tests), headless Chrome zero-network playback gate, and allowlisted GitHub Pages staging.
- `SECURITY.md`, `CODE_OF_CONDUCT.md`, issue templates, `.gitattributes`.

### Changed
- Voice backend now defaults to `auto` (local `say` or installed `edge-tts`; remote OpenAI is never auto-selected).
- Development status set to Beta; marketing claims toned down.
- `quadrant-governance` sample data renamed to clearly fictional identifiers.

### Security
- Data source and brand SVG paths must stay inside the plan directory (no `..` escapes or outbound symlinks).
- Ledger CSV export neutralizes spreadsheet formula injection.

### Known limitations
- Runtime assets are read from the source checkout: install with `pip install -e .` or run `python3 scripts/cineveritas_cli.py`. Plain wheel installs are not supported yet.

## [1.0.0]

- Initial open-source release: cinematic runtime, scaffolder, timeline builder, deck auditor and three showcase decks.
