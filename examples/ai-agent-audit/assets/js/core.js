/* CineVeritas standalone presentation runtime — MIT */
window.Animator = (function () {
  "use strict";

  const stage = () => document.getElementById("cd-stage");
  const clamp = (value, lower = 0, upper = 1) => Math.min(upper, Math.max(lower, value));
  const lerp = (from, to, progress) => from + (to - from) * progress;
  const easeInCubic = (t) => t ** 3;
  const easeOutCubic = (t) => 1 - (1 - t) ** 3;
  const easeInOutCubic = (t) => t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2;
  const eases = {
    linear: (t) => t,
    inCubic: easeInCubic, outCubic: easeOutCubic, inOutCubic: easeInOutCubic,
    easeInCubic, easeOutCubic, easeInOutCubic,
    outQuart: (t) => 1 - (1 - t) ** 4,
  };
  const themeAccents = {
    emerald: ["#2DD48F", "#147655"], cobalt: ["#4BA3FF", "#245DAB"],
    amber: ["#F7B249", "#A95F1E"], violet: ["#A794FF", "#6951BC"],
    crimson: ["#FF6B63", "#AD3B46"],
  };
  const PALETTE = {
    accent: themeAccents.emerald[0], accentDark: themeAccents.emerald[1],
    blue: "#4BA3FF", amber: "#F7B249", coral: "#FF6B63", violet: "#A794FF",
    slate: "#8091AA", muted: "#9DABBE", dim: "#65778F", ink: "#F4F7FC", sub: "#C2CEE0",
  };
  const paletteKeys = Object.keys(PALETTE);
  const numberValues = new WeakMap();
  const jobs = new Set();
  const motion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  let generation = 0;
  let instant = false;

  function synchronizeTheme() {
    const host = stage();
    const theme = (window.DECK_DATA && window.DECK_DATA.theme) || (host && host.dataset.theme);
    const accent = themeAccents[theme] || themeAccents.emerald;
    PALETTE.accent = accent[0];
    PALETTE.accentDark = accent[1];
    if (!host || !window.getComputedStyle) return;
    const style = window.getComputedStyle(host);
    paletteKeys.forEach((key) => {
      const token = key === "accentDark" ? "accent-dark" : key;
      const value = style.getPropertyValue("--cd-" + token).trim();
      if (value) PALETTE[key] = value;
    });
  }

  function nextGeneration() {
    generation += 1;
    jobs.forEach((cancel) => cancel());
    jobs.clear();
    return generation;
  }

  function after(ms, callback) {
    if (instant || !ms || (motion && motion.matches)) {
      callback();
      return () => {};
    }
    const current = generation;
    const timer = window.setTimeout(() => {
      jobs.delete(cancel);
      if (current === generation) callback();
    }, ms);
    function cancel() {
      window.clearTimeout(timer);
      jobs.delete(cancel);
    }
    jobs.add(cancel);
    return cancel;
  }

  function animate({ from = 0, to = 1, duration = 650, delay = 0, curve, onTick, onFinish }) {
    const current = generation;
    if (instant || (motion && motion.matches) || (!duration && !delay)) {
      if (onTick) onTick(to, 1);
      if (onFinish && current === generation) onFinish();
      return () => {};
    }
    const ease = typeof curve === "function" ? curve : eases[curve] || easeOutCubic;
    const start = window.performance.now() + Math.max(0, delay);
    let frame = window.requestAnimationFrame(update);
    let cancelled = false;
    jobs.add(cancel);
    return cancel;

    function cancel() {
      cancelled = true;
      window.cancelAnimationFrame(frame);
      jobs.delete(cancel);
    }

    function update(now) {
      if (cancelled || current !== generation) return;
      if (now < start) {
        frame = window.requestAnimationFrame(update);
        return;
      }
      const progress = duration > 0 ? clamp((now - start) / duration) : 1;
      if (onTick) onTick(progress === 1 ? to : lerp(from, to, ease(progress)), progress);
      if (cancelled || current !== generation) return;
      if (progress === 1) {
        jobs.delete(cancel);
        if (onFinish) onFinish();
      } else {
        frame = window.requestAnimationFrame(update);
      }
    }
  }

  function make(tag, className, html) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (html != null) node.innerHTML = html;
    return node;
  }

  function makeSvg(tag, attrs = {}) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    Object.entries(attrs).forEach(([name, value]) => {
      if (value != null) node.setAttribute(name, value);
    });
    return node;
  }

  function nodesOf(targets, root) {
    if (!targets) return [];
    if (typeof targets === "string") return Array.from(root.querySelectorAll(targets));
    if (targets.classList) return [targets];
    return Array.from(targets);
  }

  function reveal(targets, { delay = 0, stagger = 0, root = document } = {}) {
    nodesOf(targets, root).forEach((node, index) => {
      node.style.setProperty("--cd-delay", (instant || (motion && motion.matches) ? 0 : delay + index * stagger) + "ms");
      node.classList.add("is-visible");
    });
  }

  function conceal(targets, { root = document } = {}) {
    nodesOf(targets, root).forEach((node) => {
      node.style.setProperty("--cd-delay", "0ms");
      node.classList.remove("is-visible");
    });
  }

  function formatNumber(value, decimals = 0) {
    const digits = Number.isFinite(decimals) ? clamp(Math.trunc(decimals), 0, 20) : 0;
    return Number(value).toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
  }

  function rollNumber(node, target, { from, decimals = 0, prefix = "", suffix = "", duration = 800, delay = 0 } = {}) {
    const previous = numberValues.get(node);
    if (previous) previous.cancel();
    const record = { value: from ?? (previous ? previous.value : 0), cancel: () => {} };
    numberValues.set(node, record);
    record.cancel = animate({ from: record.value, to: target, duration, delay, onTick(value) {
      record.value = value;
      node.textContent = prefix + formatNumber(value, decimals) + suffix;
    } });
    return record.cancel;
  }

  function seededRandom(seed) {
    let state = (Number(seed) >>> 0) || 0x9e3779b9;
    return function () {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      return (state >>> 0) / 0x100000000;
    };
  }

  synchronizeTheme();
  return {
    PALETTE, syncThemeTokens: synchronizeTheme, make, makeSvg, reveal, conceal,
    after, animate, seededRandom, rollNumber, formatNumber, clamp, lerp,
    easeInCubic, easeOutCubic, easeInOutCubic, eases, nextGeneration,
    get isInstant() { return instant; },
    setInstant(value) {
      const previous = instant;
      instant = Boolean(value);
      return previous;
    },
  };
})();

window.SLIDE_LIST = window.SLIDE_LIST || [];
window.SlideComposer = (function () {
  "use strict";

  const { make, reveal } = window.Animator;

  function register(specification) {
    const deck = window.SLIDE_LIST;
    if (!deck.some((entry) => entry.id === specification.id)) deck.push(specification);
    return specification;
  }

  function scaffold(container, { kicker, title, lead, source, split, compact } = {}) {
    const header = make("header", "cd-header");
    if (kicker) header.append(make("div", "cd-kicker cd-enter", kicker));
    if (title) header.append(make("h2", "cd-title cd-enter cd-blur", title));
    if (lead) header.append(make("p", "cd-lead cd-enter", lead));
    const canvas = make("div", "cd-canvas");
    canvas.classList.toggle("is-split", Boolean(split));
    canvas.classList.toggle("is-compact", Boolean(compact));
    container.append(header, canvas);
    const note = source || (window.DECK_DATA && window.DECK_DATA.defaultSource);
    if (note) container.append(make("footer", "cd-footnote cd-enter cd-fade-only", note));
    return canvas;
  }

  function revealHeader(container) {
    reveal(".cd-header .cd-enter, .cd-footnote", { root: container, delay: 80, stagger: 115 });
  }

  function card(heading, caption, widthPx) {
    const panel = make("section", "cd-panel cd-enter");
    if (widthPx != null) panel.style.width = Number.isFinite(widthPx) ? widthPx + "px" : widthPx;
    if (heading) panel.append(make("h3", "cd-panel-heading cd-panel-title", heading));
    if (caption) panel.append(make("p", "cd-panel-caption", caption));
    panel.bodySlot = make("div", "cd-panel-body cd-body");
    panel.append(panel.bodySlot);
    return panel;
  }

  function addChapter({ id, section, num, title, metricsHtml, summary }) {
    return register({
      id, section, label: section, backdrop: "chapter", beam: true, className: "is-chapter", holds: [6500],
      mount(container) {
        const body = make("div", "cd-chapter");
        body.append(make("div", "cd-chapter-num cd-kicker cd-enter", num));
        body.append(make("h2", "cd-chapter-title cd-enter cd-blur", title));
        if (metricsHtml) body.append(make("div", "cd-chapter-metrics cd-enter", metricsHtml));
        if (summary) body.append(make("p", "cd-chapter-lead cd-chapter-summary cd-enter", summary));
        container.append(body);
        return [() => reveal(".cd-enter", { root: body, delay: 100, stagger: 155 })];
      },
    });
  }

  function measureTextRanges(rootEl, selector) {
    const stageEl = document.getElementById("cd-stage");
    if (!stageEl || !rootEl) return [];
    const rect = stageEl.getBoundingClientRect();
    if (!rect.width) return [];
    const scale = 1920 / rect.width;
    return Array.from(rootEl.querySelectorAll(selector)).map((node) => {
      const range = document.createRange();
      range.selectNodeContents(node);
      const box = range.getBoundingClientRect();
      return {
        l: (box.left - rect.left) * scale,
        r: (box.right - rect.left) * scale,
        t: (box.top - rect.top) * scale,
        b: (box.bottom - rect.top) * scale,
      };
    }).filter((b) => b.r > b.l && b.b > b.t);
  }

  return { register, scaffold, revealHeader, card, addChapter, measureTextRanges };
})();
