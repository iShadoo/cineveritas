## Summary / 变更简述

<!-- Briefly describe what problem this PR solves or what feature/showcase it adds. / 简要说明本次 PR 解决的问题或新增的特性/行业案例。 -->

## Type of Change / 变更类型

- [ ] Core Engine / Chart Primitive (`resources/`)
- [ ] CLI Toolchain (`scripts/`)
- [ ] Skill Instructions & Playbooks (`SKILL.md` / `references/`)
- [ ] New or Updated Showcase Deck (`examples/`)
- [ ] Documentation / CI (`README.md` / `.github/`)

## Compliance & Quality Checklist / 合规与质量自检清单

- [ ] **Offline `file://` Verified**: Opened `index.html` directly via `file://` in a browser with zero console/CORS errors (no `fetch()`, no ES modules, no external CDN scripts/stylesheets).
- [ ] **Local Runtime and Notices**: The core uses native browser APIs and the Python standard library. Any branded galaxy carries the bundled Three.js license with the local build.
- [ ] **Audit Passed**: Ran `python3 scripts/audit_deck.py --root <deck-dir>` locally with `[PASS]` and zero warnings.
- [ ] **Data & IP Cleanliness**: Any dataset or brand name added under `examples/` is 100% synthetic or public-domain (explicitly noted as synthetic in `defaultSource`), containing zero confidential corporate data or copyrighted assets.
- [ ] **MIT License Agreement**: I confirm this contribution is my original work (or properly authorized) and I license it under the repository's [MIT License](./LICENSE).
