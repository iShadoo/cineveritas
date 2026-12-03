/* Cinematic Data Deck — Clean-Room Deterministic Runtime (Animator + SlideComposer + PlayerEngine)
 * License: MIT */
window.Animator = (function () {
  "use strict";
  let generation = 0;
  let instantFlag = false;

  const PALETTE = {
    accent: "#2DD48F",
    accentDark: "#0F7D4F",
    blue: "#5EAEFD",
    amber: "#F7B249",
    coral: "#FF6B63",
    violet: "#A794FF",
    slate: "#6B7886",
    dim: "#39434E",
    ink: "#EDF2F7",
    sub: "#8F9CA9",
    muted: "#5C6875",
  };

  const CURVES = {
    linear: (u) => u,
    cubicOut: (u) => 1 - Math.pow(1 - u, 3),
    quintOut: (u) => 1 - Math.pow(1 - u, 5),
    cubicInOut: (u) => (u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2),
    expoOut: (u) => (u >= 1 ? 1 : 1 - Math.pow(2, -10 * u)),
  };

  function syncThemeTokens() {
    const stageEl = typeof document !== "undefined" ? document.getElementById("cd-stage") : null;
    if (stageEl && window.DECK_DATA && window.DECK_DATA.theme) {
      stageEl.setAttribute("data-theme", window.DECK_DATA.theme);
    }
    if (stageEl && typeof getComputedStyle === "function") {
      const style = getComputedStyle(stageEl);
      const acc = (style.getPropertyValue("--cd-accent") || "").trim();
      const accDark = (style.getPropertyValue("--cd-accent-dark") || "").trim();
      const blue = (style.getPropertyValue("--cd-blue") || "").trim();
      if (acc) PALETTE.accent = acc;
      if (accDark) PALETTE.accentDark = accDark;
      if (blue) PALETTE.blue = blue;
    }
  }

  function animate(spec) {
    const startVal = spec.from == null ? 0 : spec.from;
    const endVal = spec.to == null ? 1 : spec.to;
    const duration = spec.duration == null ? 1000 : spec.duration;
    const curve = spec.curve || CURVES.cubicOut;
    if (instantFlag || duration <= 0) {
      spec.onTick(endVal, 1);
      if (spec.onFinish) spec.onFinish();
      return;
    }
    const token = generation;
    const tStart = performance.now() + (spec.delay || 0);
    function stepFrame(now) {
      if (token !== generation) return;
      const raw = (now - tStart) / duration;
      if (raw < 0) {
        requestAnimationFrame(stepFrame);
        return;
      }
      if (raw >= 1) {
        spec.onTick(endVal, 1);
        if (spec.onFinish) spec.onFinish();
        return;
      }
      const eased = curve(raw);
      spec.onTick(startVal + (endVal - startVal) * eased, eased);
      requestAnimationFrame(stepFrame);
    }
    requestAnimationFrame(stepFrame);
  }

  function after(delayMs, callback) {
    if (instantFlag || delayMs <= 0) {
      callback();
      return;
    }
    const token = generation;
    window.setTimeout(() => {
      if (token === generation) callback();
    }, delayMs);
  }

  function formatNumber(val, decimals) {
    const d = decimals || 0;
    return Number(val).toLocaleString("en-US", { minimumFractionDigits: d, maximumFractionDigits: d });
  }

  function rollNumber(targetEl, finalVal, opts) {
    if (!targetEl) return;
    const cfg = opts || {};
    const dec = cfg.decimals || 0;
    const prefix = cfg.prefix || "";
    const suffix = cfg.suffix || "";
    const formatter = cfg.formatter || ((x) => formatNumber(x, dec));
    animate({
      from: cfg.from || 0,
      to: finalVal,
      duration: cfg.duration || 1350,
      delay: cfg.delay || 0,
      curve: cfg.curve || CURVES.expoOut,
      onTick: function (cur) {
        targetEl.textContent = prefix + formatter(cur) + suffix;
      },
    });
  }

  function make(tag, cls, html) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (html != null) node.innerHTML = html;
    return node;
  }

  function makeSvg(tag, attrs) {
    const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
    if (attrs) {
      Object.keys(attrs).forEach(function (k) {
        node.setAttribute(k, attrs[k]);
      });
    }
    return node;
  }

  function resolveNodes(input, scope) {
    if (input == null) return [];
    if (typeof input === "string") return Array.prototype.slice.call((scope || document).querySelectorAll(input));
    return input instanceof Element ? [input] : Array.prototype.slice.call(input);
  }

  function reveal(target, opts) {
    const cfg = opts || {};
    const baseDelay = cfg.delay || 0;
    const stepDelay = cfg.stagger || 0;
    resolveNodes(target, cfg.root).forEach(function (node, idx) {
      node.style.setProperty("--cd-delay", baseDelay + idx * stepDelay + "ms");
      node.classList.add("is-visible");
    });
  }

  function conceal(target, opts) {
    const cfg = opts || {};
    resolveNodes(target, cfg.root).forEach(function (node) {
      node.style.setProperty("--cd-delay", (cfg.delay || 0) + "ms");
      node.classList.remove("is-visible");
    });
  }

  /* Deterministic xorshift32 PRNG */
  function seededRandom(seed) {
    let state = (seed >>> 0) || 2463534242;
    return function () {
      state ^= state << 13;
      state ^= state >>> 17;
      state ^= state << 5;
      return (state >>> 0) / 4294967296;
    };
  }

  function ceilScale(maxVal) {
    if (maxVal <= 0) return 1;
    const exp = Math.pow(10, Math.floor(Math.log10(maxVal)));
    const norm = maxVal / exp;
    const niceSteps = [1, 1.2, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10];
    for (let i = 0; i < niceSteps.length; i++) {
      if (norm <= niceSteps[i] + 1e-9) return niceSteps[i] * exp;
    }
    return 10 * exp;
  }

  return {
    PALETTE,
    CURVES,
    animate,
    after,
    formatNumber,
    rollNumber,
    make,
    makeSvg,
    reveal,
    conceal,
    seededRandom,
    ceilScale,
    syncThemeTokens,
    bumpGen: function () { generation += 1; },
    setInstant: function (flag) { instantFlag = !!flag; },
    get isInstant() { return instantFlag; },
    clamp: function (v, lo, hi) { return Math.max(lo, Math.min(hi, v)); },
  };
})();
