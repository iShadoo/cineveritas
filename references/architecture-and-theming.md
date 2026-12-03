# Clean-Room Architecture, Theme Tokens & API Reference

> **架构设计、五套主题令牌与组件接口规范**

---

## 1. Viewport Grid & Five Semantic Themes

`#cd-stage` locks a logical `1920 × 1080` canvas and scales proportionally via `Math.min(innerWidth / 1920, innerHeight / 1080)`.

- **Header (`.cd-header`)**: `padding: 68px 96px 0`
- **Main Canvas (`.cd-canvas`)**: `left: 96px; right: 96px; top: 250px; bottom: 94px` (`1728 × 736` safe area; `.cd-canvas.is-compact` lifts `top` to `234px`)
- **Footnote (`.cd-footnote`)**: `left: 96px; right: 260px; bottom: 30px`

Set `data-theme` on `#cd-stage` (or `DECK_DATA.theme`):
- `emerald` (`#2DD48F`), `cobalt` (`#4BA3FF`), `amber` (`#F7B249`), `violet` (`#A794FF`), `crimson` (`#FF6B63`).

---

## 2. Script Load Order (`file://` Zero-CORS)

Load standard scripts in `index.html` in this exact sequence:
1. `assets/js/data.js` → `window.DECK_DATA`
2. `assets/js/data-extra.js` → `window.DECK_EXTRA`
3. `assets/js/timeline.js` → `window.VOICE_TIMELINE`
4. `assets/js/core.js` → `window.Animator`
5. `assets/js/plots.js` → `window.PlotKit`
6. `assets/js/cosmos.js` → `window.OrbitalStage`
7. `assets/js/slides.js` → `window.SlideComposer` & `window.SLIDE_LIST`
8. `assets/js/player.js` → `window.PlayerEngine`

---

## 3. Core Runtime Modules

### `window.Animator`
- `Animator.PALETTE` — synced semantic color dictionary (`accent`, `accentDark`, `blue`, `amber`, `coral`, `violet`, `slate`, `muted`, `ink`, `sub`).
- `Animator.animate({ from, to, duration, delay, curve, onTick, onFinish })` — generation-guarded `requestAnimationFrame` tween; executes synchronously at `to` when `Animator.isInstant` is `true`.
- `Animator.after(ms, fn)` — generation-guarded timer; runs immediately in instant mode.
- `Animator.rollNumber(el, target, { decimals, prefix, suffix, duration, delay })` — tabular numeric counter.
- `Animator.reveal(targets, { delay, stagger, root })` / `Animator.conceal(targets)` — toggles `.is-visible` with `--cd-delay`.
- `Animator.seededRandom(seed)` — deterministic `xorshift32` PRNG (`0..1`).

### `window.SlideComposer`
- `SlideComposer.scaffold(container, { kicker, title, lead, source, split, compact })` → returns `.cd-canvas` element.
- `SlideComposer.revealHeader(container)` → animates header elements & footnote.
- `SlideComposer.card(heading, caption, widthPx)` → creates a `.cd-panel` wrapper with `.bodySlot`.
- `SlideComposer.addChapter({ id, section, num, title, metricsHtml, summary })` → registers a beam-transition chapter divider slide.
- `SlideComposer.register(slideSpec)` → pushes `{ id, section, label, backdrop, beam, className, holds, mount(el) }` onto `window.SLIDE_LIST`.

### `window.PlotKit`
1. `PlotKit.trendLine(cfg)` → `{ el, showGrid, traceSeries, traceAll, showZone, showCallout, focusSeries }`
2. `PlotKit.morphBars(cfg)` → `{ el, update, relabel }`
3. `PlotKit.rankBoard(cfg)` → `{ el, update }`
4. `PlotKit.ringBreakdown(cfg)` → `{ el, reveal }` (uses true SVG `<path>` circular arc geometry)
5. `PlotKit.hundredBar(cfg)` → `{ el, expand }`
6. `PlotKit.rangeSpan(cfg)` → `{ el, expand }`
7. `PlotKit.particleCloud(w, h, count, cfg)` → `{ el, seedLayout, morphTo }`
