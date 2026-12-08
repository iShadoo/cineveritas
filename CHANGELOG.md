# Changelog

All notable changes to this project are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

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
