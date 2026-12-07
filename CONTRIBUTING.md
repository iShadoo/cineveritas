# Contributing to CineVeritas · 参与贡献指南

Thank you for your interest in contributing to **CineVeritas (真影)**! To preserve our core guarantees—**zero external runtime dependencies, instant offline `file://` playback, and anti-vanity statistical rigor**—please review the rules below before submitting a Pull Request.

感谢你参与 **CineVeritas（真影）** 开源建设！为了守住本项目最核心的护城河——**零外部运行时依赖、`file://` 双击离线直开、反虚荣统计纪律与纯净商业合规**，在提交 PR 前请务必遵守以下准则。

---

## 1. Architectural Red-Lines / 四条架构红线（PR 自动门禁项）

Every Pull Request triggers our automated CI gate ([`.github/workflows/ci.yml`](./.github/workflows/ci.yml)). PRs violating any of the following will be automatically blocked:

1. **Zero-CORS `file://` Guarantee（零跨域离线直开）**
   - **Forbidden**: `<script type="module">`, `import`/`export` syntax in browser scripts, `fetch()` / `XMLHttpRequest` for local files, or any external CDN `<script>` / `<link>` URLs (`http://` or `https://`).
   - All runtime modules and data must mount onto `window` namespaces via standard classic `<script>` tags.
2. **Local Runtime and Third-Party Notices（本地运行与第三方许可）**
   - Use native SVG or Canvas for chart primitives. Branded data galaxies use the bundled Three.js r147 build for WebGL extrusion. Keep the unmodified build and its full MIT notice together. See [runtime provenance and notices](references/runtime-provenance.md).
   - Python helper scripts in `scripts/` must rely strictly on the **Python 3.10+ standard library** for core scaffolding, timeline compilation, and auditing.
3. **Deterministic Generation-Guarded Animations（代际令牌防动画串台）**
   - Never use raw `window.setTimeout` or unguarded `requestAnimationFrame` loops inside slides or chart primitives. Always route animations through `Animator.animate()` and `Animator.after()` so backward stepping (`←`) and instant deep-links (`#s5.2`) remain leak-free.
4. **100% Slide-to-Timeline Parity（幻灯片与字幕步数严格对齐）**
   - Every slide's `holds` array length, returned `mount()` step-function array length, and `tools/narration.json` entry count must match 1:1, with individual spoken clauses kept concise (`≤ 28` Chinese chars or `~14` English words) to prevent single-line subtitle wrapping.

---

## 2. Data & IP Hygiene for Showcase Examples / 案例数据与版权红线

We warmly welcome new domain showcases under `examples/<domain-name>/` (e.g., healthcare ops, FinTech risk control, manufacturing yield, open-source telemetry)! When contributing an example:

- **100% Synthetic or Public-Domain Datasets Only（仅限纯虚构或公开可商用数据）**: Never include real internal company metrics, customer PII, confidential business numbers, or proprietary brand logos. Explicitly state `"Synthetic Benchmark Dataset / 纯虚构合成测试数据集"` in `data.js` `defaultSource`.
- **Zero Copyrighted Media（零受限版权素材）**: Do not commit commercial font files (`.ttf`/`.woff2`), copyrighted images, or unlicensed voiceover recordings.

After editing a shared runtime or showcase narration, regenerate the static examples with `python3 -B scripts/rebuild_showcases.py`. Commit the generated files with their source changes.

---

## 3. Local Verification Before Opening a PR / 提交前本地自检

Run the built-in auditor against any modified or newly added example deck before pushing:

```bash
# 1. Verify Python script syntax
python3 -m py_compile scripts/*.py

# 2. Audit target example deck(s)
python3 scripts/audit_deck.py --root examples/ai-agent-audit
python3 scripts/audit_deck.py --root examples/omnichannel-retail-review
python3 scripts/audit_deck.py --root examples/saas-quickstart
```

Also double-click the deck's `index.html` directly from your file manager (`file://` URL in browser address bar) and test `→`, `←`, `P` (auto-play), and theme switching.

---

## 4. Pull Request Workflow & License Agreement / 贡献流程与开源协议约定

1. **Fork** this repository and create a feature branch from `main` (e.g., `feat/funnel-chart` or `docs/example-fintech`).
2. Keep each PR focused on a single cohesive improvement. If you modify core files under `resources/`, regenerate or sync affected templates if needed.
3. **Inbound = Outbound Licensing (MIT)**: By submitting a Pull Request or patch to this repository, you certify that you have the legal right to submit the contribution (including compliance with your employer's open-source policies, if applicable) and agree that your contribution is licensed under the project's **[MIT License](./LICENSE)**.

提交 Pull Request 即代表你确认：你所提交的代码与文档系本人原创（或拥有合法的开源授权许可，不侵犯任何第三方或雇主的知识产权与商业秘密），并同意将该贡献按照本仓库同等的 **[MIT License](./LICENSE)** 无偿向公众开源。
