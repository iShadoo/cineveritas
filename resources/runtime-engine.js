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

window.PlayerEngine = (function () {
  "use strict";

  const { make, clamp } = window.Animator;
  const query = new URLSearchParams(window.location.search);
  const reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)");
  const byId = (name) => document.getElementById("cd-" + name);
  const stage = byId("stage");
  const slides = byId("slides");
  const caption = byId("caption");
  const timeline = byId("timeline");
  const beam = byId("beam");
  const previousButton = byId("btn-prev");
  const nextButton = byId("btn-next");
  const defaultHold = 6500;
  const clock = () => window.performance.now();
  const orbit = (method, ...args) => {
    const orbital = window.OrbitalStage;
    if (orbital && typeof orbital[method] === "function") orbital[method](...args);
  };
  let deck = [];
  let chapters = [];
  let preloaded = { href: "", audio: null };
  let visible = null;
  let destination = null;
  let transition = null;
  let leaving = null;
  let launch = null;
  let cueRun = null;
  let auto = false;
  let muted = query.get("mute") === "1";
  let captions = query.get("captions") !== "0";
  let clean = query.get("clean") === "1";
  let language = "zh-CN";
  let english = false;

  function stepCount(index) {
    const frame = deck[index];
    return frame ? (frame.stepCount || Math.max(1, (frame.spec.holds || []).length, frame.cues.length)) : 1;
  }

  function locationFrame() {
    const match = /^#s?([1-9]\d*)(?:\.([1-9]\d*))?$/i.exec(window.location.hash);
    return match ? { slide: Number(match[1]) - 1, step: Number(match[2] || 1) - 1 } : null;
  }

  function saveLocation(slide, step) {
    const hash = "#s" + (slide + 1) + (step ? "." + (step + 1) : "");
    if (window.location.hash === hash) return;
    try {
      window.history.replaceState(window.history.state, "", hash);
    } catch (_) {
      window.location.hash = hash;
    }
  }

  function immediate(callback) {
    const previous = window.Animator.setInstant(true);
    stage.classList.add("is-instant");
    try {
      callback();
      // Apply all replayed states before re-enabling CSS transitions.
      stage.getBoundingClientRect();
    } finally {
      stage.classList.toggle("is-instant", previous);
      window.Animator.setInstant(previous);
    }
  }

  function labelText(value) {
    const label = make("span", "", value || "");
    return label.textContent || "";
  }

  function plannedStepMs(slideIdx, stepIdx) {
    const frame = deck[slideIdx];
    if (!frame) return defaultHold;
    const cue = frame.cues[stepIdx] || {};
    const specified = cue.hold ?? (frame.spec.holds || [])[stepIdx] ?? defaultHold;
    const hold = Number.isFinite(specified) && specified >= 0 ? specified : defaultHold;
    const dur = Number.isFinite(cue.dur) && cue.dur > 0 ? cue.dur * 1000 + 340 : 0;
    return Math.max(hold, dur);
  }

  function formatClock(ms) {
    const sec = Math.max(0, Math.round(ms / 1000));
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return (m < 10 ? "0" + m : String(m)) + ":" + (s < 10 ? "0" + s : String(s));
  }

  function buildTimeline() {
    if (!timeline) return;
    timeline.setAttribute("aria-label", english ? "Chapters and slides" : "章节与进度");
    chapters = [];
    deck.forEach(({ spec }, index) => {
      const secName = labelText(spec.section || spec.label || spec.id);
      const prev = chapters[chapters.length - 1];
      if (prev && spec.section && prev.rawSection === spec.section) {
        prev.endSlide = index;
        prev.slides.push(index);
      } else {
        chapters.push({
          rawSection: spec.section || null,
          section: secName,
          startSlide: index,
          endSlide: index,
          slides: [index],
        });
      }
    });
    chapters.forEach((chap, cIdx) => {
      const button = make("button", "cd-seg cd-tick");
      const count = chap.slides.length;
      const rangeNote = count > 1
        ? " · " + (chap.startSlide + 1) + "–" + (chap.endSlide + 1)
        : "";
      const tipText = chap.section + rangeNote;
      const text = make("span");
      const progress = make("i");
      text.textContent = tipText;
      button.type = "button";
      button.title = tipText;
      button.setAttribute("aria-label", (cIdx + 1) + " · " + tipText);
      button.append(progress, text);
      button.addEventListener("click", () => {
        if (visible && visible.slide >= chap.startSlide && visible.slide <= chap.endSlide && count > 1) {
          const nextInChap = visible.slide < chap.endSlide ? visible.slide + 1 : chap.startSlide;
          jumpTo(nextInChap, 0);
        } else {
          jumpTo(chap.startSlide, 0);
        }
      });
      timeline.append(button);
      chap.button = button;
      chap.progress = progress;
    });
  }

  function updateHud() {
    if (!visible) return;
    const { slide, step } = visible;
    const { spec } = deck[slide];
    const label = byId("sec-label");
    const counter = byId("counter");
    const status = byId("play-state");
    if (label) label.textContent = spec.section || spec.label || "";
    if (counter) {
      let elapsedMs = 0;
      let totalMs = 0;
      for (let s = 0; s < deck.length; s++) {
        const sc = stepCount(s);
        for (let k = 0; k < sc; k++) {
          const d = plannedStepMs(s, k);
          totalMs += d;
          if (s < slide || (s === slide && k < step)) elapsedMs += d;
        }
      }
      counter.textContent = (slide + 1) + " / " + deck.length + " · " + (step + 1) + " / " + stepCount(slide) +
        " · " + formatClock(elapsedMs) + " / " + formatClock(totalMs);
    }
    if (status) {
      const mode = auto
        ? (english ? "⏸ Auto-play" : "⏸ 自动播放")
        : (english ? "▶ Manual" : "▶ 手动播放");
      status.textContent = mode;
      status.setAttribute("aria-pressed", String(auto));
      status.title = english ? "Toggle auto-play narration (P)" : "开启 / 暂停自动播讲 (P)";
    }
    const muteBtn = byId("btn-mute");
    if (muteBtn) {
      muteBtn.textContent = muted ? "🔇" : "🔊";
      muteBtn.classList.toggle("is-off", muted);
      muteBtn.setAttribute("aria-pressed", String(muted));
      muteBtn.title = english ? (muted ? "Unmute audio (M)" : "Mute audio (M)") : (muted ? "取消静音 (M)" : "静音 (M)");
      muteBtn.setAttribute("aria-label", muteBtn.title);
    }
    const ccBtn = byId("btn-cc");
    if (ccBtn) {
      ccBtn.classList.toggle("is-off", !captions);
      ccBtn.setAttribute("aria-pressed", String(captions));
      ccBtn.title = english ? "Toggle subtitles (C)" : "显示 / 隐藏字幕 (C)";
      ccBtn.setAttribute("aria-label", ccBtn.title);
    }
    stage.dataset.auto = String(auto);
    stage.dataset.muted = String(muted);
    stage.dataset.captions = String(captions);
    stage.classList.toggle("cd-clean", clean);
    if (previousButton) previousButton.disabled = slide === 0 && step === 0;
    if (nextButton) nextButton.disabled = slide === deck.length - 1 && step === stepCount(slide) - 1;
    chapters.forEach((chap) => {
      const totalSteps = chap.slides.reduce((acc, sIdx) => acc + stepCount(sIdx), 0);
      chap.button.style.flexGrow = String(Math.max(1, totalSteps));
      const inChap = slide >= chap.startSlide && slide <= chap.endSlide;
      const pastChap = slide > chap.endSlide;
      chap.button.classList.toggle("is-current", inChap);
      chap.button.classList.toggle("is-active", inChap);
      chap.button.classList.toggle("is-past", pastChap);
      if (inChap) chap.button.setAttribute("aria-current", "step");
      else chap.button.removeAttribute("aria-current");
      let pct = 0;
      if (pastChap) {
        pct = 100;
      } else if (inChap) {
        let doneSteps = step + 1;
        for (const sIdx of chap.slides) {
          if (sIdx < slide) doneSteps += stepCount(sIdx);
        }
        pct = (doneSteps / Math.max(1, totalSteps)) * 100;
      }
      chap.progress.style.width = pct + "%";
    });
  }

  function captionIndex(context, elapsed) {
    if (context.starts) {
      const next = context.starts.findIndex((start) => start > elapsed);
      return next < 0 ? context.segments.length - 1 : next - 1;
    }
    const fraction = context.duration ? elapsed / context.duration : 0;
    return context.ends.findIndex((end) => end > fraction);
  }

  function subtitles(context, elapsed) {
    if (!caption) return;
    let text = "";
    if (context) {
      const group = captionIndex(context, elapsed);
      const index = group < 0 && !context.starts ? context.segments.length - 1 : group;
      text = context.segments[index] || "";
    }
    if (caption.textContent !== text) {
      caption.textContent = text;
      let visLen = 0;
      for (let i = 0; i < text.length; i++) visLen += text.charCodeAt(i) > 127 ? 2 : 1;
      caption.classList.toggle("is-long", visLen > 54);
    }
    const shown = captions && Boolean(text);
    caption.classList.toggle("is-visible", shown);
    caption.setAttribute("aria-hidden", String(!shown));
  }

  function elapsedTime(context) {
    return context.elapsed + (context.running ? clock() - context.started : 0);
  }

  function captionTime(context) {
    const channel = context.channel;
    if (channel && channel.audio) {
      return channel.playing && channel.audio.currentTime > 0 ? channel.audio.currentTime * 1000 : elapsedTime(context);
    }
    return elapsedTime(context);
  }

  function advanceVisuals(context, elapsed) {
    const activeCue = cueRun;
    while (cueRun === activeCue && context.nextVisual < context.visuals.length) {
      const action = context.visuals[context.nextVisual];
      if (action.at > elapsed) break;
      context.nextVisual += 1;
      action.run();
    }
  }

  function renderCue(context, elapsed) {
    subtitles(context, elapsed);
    advanceVisuals(context, elapsed);
  }

  function cueEnd(context) {
    const last = context.visuals[context.visuals.length - 1];
    const voicePad = context.voiceDone ? 340 : 0;
    return Math.max(context.hold, context.duration + voicePad, last ? last.at : 0);
  }

  function resolveLocalAudioHref(rawAudio) {
    if (!rawAudio) return null;
    const relative = String(rawAudio).trim();
    if (relative.startsWith("voice-pack:")) {
      const key = relative.slice(11);
      const uri = window.VOICE_PACK && window.VOICE_PACK[key];
      return typeof uri === "string" && /^data:audio\/[a-z0-9.+-]+;base64,[A-Za-z0-9+/=]+$/i.test(uri) ? uri : null;
    }
    try {
      const packageRoot = new URL("./", window.location.href);
      const source = new URL(relative, packageRoot);
      if (!relative || /^[\\/]|^[a-z][a-z\d+.-]*:/i.test(relative) || !source.href.startsWith(packageRoot.href)) {
        return null;
      }
      return source.href;
    } catch (_) {
      return null;
    }
  }

  function preloadNextAudio(slide, step) {
    if (muted || typeof window.Audio !== "function") return;
    let nextSlide = slide;
    let nextStep = step + 1;
    if (nextStep >= stepCount(slide)) {
      nextSlide = slide + 1;
      nextStep = 0;
    }
    const nextCue = deck[nextSlide]?.cues?.[nextStep];
    const href = resolveLocalAudioHref(nextCue?.audio);
    if (!href || preloaded.href === href) return;
    try {
      const buf = new window.Audio();
      buf.preload = "auto";
      buf.src = href;
      preloaded = { href, audio: buf };
    } catch (_) {
      preloaded = { href: "", audio: null };
    }
  }

  function sameChannel(context, channel) {
    return cueRun === context && context.running && context.channel === channel;
  }

  function releaseChannel(context) {
    const channel = context.channel;
    context.channel = null;
    if (!channel) return;
    window.clearTimeout(channel.timeout);
    if (channel.audio) {
      channel.audio.pause();
      channel.audio.removeAttribute("src");
    } else if (channel.utterance) {
      window.speechSynthesis.cancel();
    }
  }

  function finishVoice(context, channel, elapsed) {
    if (!sameChannel(context, channel)) return;
    const played = captionTime(context);
    context.elapsed = Math.max(played, elapsed || 0);
    context.started = clock();
    context.voiceDone = true;
    releaseChannel(context);
  }

  const NOVELTY_VOICE_RE = /\b(Albert|Bad News|Bahh|Bells|Boing|Bubbles|Cellos|Deranged|Fred|Good News|Hysterical|Jester|Junior|Organ|Pipe Organ|Princess|Ralph|Superstar|Trinoids|Whisper|Wobble|Zarvox|espeak)\b/i;

  function pickSpeechVoice(synthesis, speechLang) {
    const voices = synthesis.getVoices();
    if (!voices || !voices.length) return null;
    const target = String(speechLang || "zh-CN").toLowerCase().replace("_", "-");
    const base = target.split("-")[0];
    let best = null;
    let bestScore = -1;
    for (const voice of voices) {
      const vLang = String(voice.lang || "").toLowerCase().replace("_", "-");
      const vBase = vLang.split("-")[0];
      if (vBase !== base) continue;
      const name = String(voice.name || "");
      if (NOVELTY_VOICE_RE.test(name)) continue;
      let score = vLang === target ? 35 : (base === "en" && (vLang === "en-us" || vLang === "en-gb") ? 28 : (base === "zh" && vLang.startsWith("zh-cn") ? 32 : 15));
      if (/\b(Natural|Neural|Multilingual)\b/i.test(name) || /Online.*Natural/i.test(name)) score += 130;
      else if (/\b(Premium|Enhanced|Siri)\b/i.test(name)) score += 95;
      else if (/\bGoogle\b/i.test(name)) score += 75;
      if (/\b(Yunyang|Yunxi|Xiaoxiao|Andrew|Ava|Brian|Aria|Emma|Christopher|Ryan|Sonia)\b/i.test(name)) score += 45;
      else if (/\b(Samantha|Daniel|Alex|Karen|Moira|Tessa|Tingting|Ting-Ting|Meijia|Sin-ji)\b/i.test(name)) score += 38;
      if (voice.default) score += 8;
      if (score > bestScore) {
        bestScore = score;
        best = voice;
      }
    }
    return best;
  }

  function normalizeSpeechText(text, isEn) {
    let s = String(text || "").replace(/<[^>]+>/g, "").trim();
    if (!s) return "";
    if (!isEn) {
      return s
        .replace(/(?<![A-Za-z])MR\s*[×xX+]\s*Tokens?(?![A-Za-z])/g, "M R 与 Token")
        .replace(/(?<![A-Za-z])MR(?![A-Za-z])/g, " M R ")
        .replace(/(?<![A-Za-z])AB\s*角/g, " A B 角")
        .replace(/(?<![A-Za-z])SLA(?![A-Za-z])/g, " S L A ")
        .replace(/([\u4e00-\u9fff])\s*×\s*([\u4e00-\u9fff])/g, "$1与$2")
        .replace(/(\d+(?:\.\d+)?)\s*[×xX](?![A-Za-z])/g, "$1 倍")
        .replace(/(?<![A-Za-z])RAG(?![A-Za-z])/g, " R A G ")
        .replace(/(?<![A-Za-z])PoC(?![A-Za-z])/g, " P O C ")
        .replace(/办结工单/g, "闭环工单")
        .replace(/[「」]/g, "");
    }
    return s
      .replace(/\bFY\s*20(\d{2})\b/g, "fiscal 20$1")
      .replace(/\bFY\s*'?(\d{2})\b/g, "fiscal 20$1")
      .replace(/\$\s*(\d+(?:\.\d+)?)\s*B\b/g, "$$$1 billion")
      .replace(/\$\s*(\d+(?:\.\d+)?)\s*M\b/g, "$$$1 million")
      .replace(/(\d+(?:\.\d+)?)\s*[×x](?=\s|[.,;!?)]|$)/g, "$1 times")
      .replace(/(\d+(?:\.\d+)?)\s*pp\b/gi, "$1 percentage points");
  }

  function speak(context) {
    const synthesis = window.speechSynthesis;
    const { source } = context;
    if (muted || query.get("speech") === "0" || source.speech === false || !(source.spoken || source.text) || !synthesis ||
        !window.SpeechSynthesisUtterance || typeof synthesis.getVoices !== "function") return;
    const speechLang = source.lang || language;
    const isEn = /^en(?:-|$)/i.test(speechLang);
    const available = synthesis.getVoices();
    if (!available || !available.length) {
      if (!context.waitingVoices && typeof synthesis.addEventListener === "function") {
        context.waitingVoices = true;
        const onVoices = () => {
          synthesis.removeEventListener("voiceschanged", onVoices);
          context.waitingVoices = false;
          if (cueRun === context && context.running && !context.channel && !context.voiceDone && !muted) speak(context);
        };
        synthesis.addEventListener("voiceschanged", onVoices);
        window.setTimeout(() => synthesis.removeEventListener("voiceschanged", onVoices), 800);
      }
      return;
    }
    const match = pickSpeechVoice(synthesis, speechLang);
    if (!match) return;
    const current = captionIndex(context, context.elapsed);
    if (!context.starts && current < 0 && context.elapsed > 0) return;
    const rawSpoken = current > 0 ? context.segments.slice(current).join(isEn ? " " : "，") : (source.spoken || source.text);
    const spokenText = normalizeSpeechText(rawSpoken, isEn);
    if (!spokenText) return;
    const utterance = new window.SpeechSynthesisUtterance(spokenText);
    utterance.lang = speechLang;
    utterance.voice = match;
    utterance.rate = 1.0;
    utterance.pitch = 1.0;
    const channel = { utterance };
    context.channel = channel;
    const finish = () => finishVoice(context, channel);
    utterance.onend = finish;
    utterance.onerror = finish;
    channel.timeout = window.setTimeout(finish, Math.max(5500, (context.duration - context.elapsed) * 2 + 2500));
    try {
      if (synthesis.speaking || synthesis.pending) synthesis.cancel();
      synthesis.speak(utterance);
    } catch (_) {
      finish();
    }
  }

  function openAudio(context) {
    const href = resolveLocalAudioHref(context.source.audio);
    if (!href) {
      speak(context);
      return;
    }
    let audio;
    try {
      if (preloaded.href === href && preloaded.audio) {
        audio = preloaded.audio;
        preloaded = { href: "", audio: null };
      } else {
        audio = new window.Audio(href);
      }
    } catch (_) {
      speak(context);
      return;
    }
    const channel = { audio, playing: false, position: -1, updated: clock() };
    context.channel = channel;
    audio.preload = "auto";
    audio.muted = muted;
    function fallback() {
      if (!sameChannel(context, channel)) return;
      const elapsed = captionTime(context);
      releaseChannel(context);
      context.elapsed = elapsed;
      context.started = clock();
      speak(context);
    }
    function setDuration() {
      if (sameChannel(context, channel) && Number.isFinite(audio.duration) && audio.duration > 0) {
        context.duration = audio.duration * 1000;
      }
    }
    if (Number.isFinite(audio.duration) && audio.duration > 0) {
      setDuration();
      if (context.elapsed) audio.currentTime = Math.min(audio.duration, context.elapsed / 1000);
    }
    audio.addEventListener("loadedmetadata", () => {
      if (!sameChannel(context, channel)) return;
      setDuration();
      if (context.elapsed) audio.currentTime = Math.min(audio.duration || Infinity, context.elapsed / 1000);
    });
    audio.addEventListener("playing", () => {
      if (!sameChannel(context, channel)) return;
      window.clearTimeout(channel.timeout);
      channel.playing = true;
      channel.updated = clock();
      setDuration();
    });
    audio.addEventListener("ended", () => finishVoice(context, channel, context.duration));
    audio.addEventListener("error", fallback);
    channel.fallback = fallback;
    channel.timeout = window.setTimeout(fallback, 1200);
    try {
      const play = audio.play();
      if (play && typeof play.catch === "function") play.catch(fallback);
    } catch (_) {
      fallback();
    }
  }

  function stopCue(keepPosition) {
    const context = cueRun;
    if (!context) return;
    context.elapsed = captionTime(context);
    context.running = false;
    window.clearTimeout(context.tick);
    releaseChannel(context);
    if (keepPosition) renderCue(context, context.elapsed);
    else cueRun = null;
  }

  function playCue(narrate = true) {
    const context = cueRun;
    if (!context) return;
    if (context.running) {
      if (!narrate || context.narrating) return;
      stopCue(true);
      if (cueRun !== context) return;
    }
    context.narrating = narrate;
    context.running = true;
    context.started = clock();
    if (narrate && !context.voiceDone && context.elapsed < context.duration) {
      if (context.source.audio && typeof window.Audio === "function") openAudio(context);
      else speak(context);
    }
    context.tick = window.setTimeout(tick, 0);

    function tick() {
      if (cueRun !== context || !context.running) return;
      const channel = context.channel;
      if (channel && channel.audio && channel.playing) {
        if (channel.position !== channel.audio.currentTime) {
          channel.position = channel.audio.currentTime;
          channel.updated = clock();
        } else if (clock() - channel.updated > (channel.position > 0 ? 2500 : 650)) {
          channel.fallback();
        }
      }
      const elapsed = captionTime(context);
      renderCue(context, elapsed);
      if (cueRun !== context || !context.running) return;
      if (!context.channel && elapsed >= cueEnd(context)) {
        stopCue(true);
        if (auto && !advance()) pauseAuto();
      } else {
        context.tick = window.setTimeout(tick, 45);
      }
    }
  }

  function prepareCue(slide, step, { narrate, instant, visuals = [] }) {
    const frame = deck[slide];
    const source = frame.cues[step] || {};
    const segments = source.segs && source.segs.length ? source.segs : source.text ? [source.text] : [];
    const ends = source.ends && source.ends.length === segments.length ? source.ends : segments.map((_, i) => (i + 1) / segments.length);
    const starts = Array.isArray(source.captionStarts) && segments.length && source.captionStarts.length === segments.length ? source.captionStarts : null;
    const specifiedHold = source.hold ?? (frame.spec.holds || [])[step] ?? defaultHold;
    const hold = Number.isFinite(specifiedHold) && specifiedHold >= 0 ? specifiedHold : defaultHold;
    const duration = Number.isFinite(source.dur) && source.dur > 0 ? source.dur * 1000 : hold;
    const context = { source, segments, ends, starts, duration, hold, visuals, nextVisual: 0,
      elapsed: 0, running: false, voiceDone: false, channel: null };
    cueRun = context;
    renderCue(context, 0);
    if (cueRun !== context) return;
    if (narrate || auto) {
      playCue();
      preloadNextAudio(slide, step);
    } else if (!instant && (visuals.length || starts)) playCue(false);
  }

  function removeLeaving() {
    if (!leaving) return;
    window.clearTimeout(leaving.timer);
    leaving.element.remove();
    leaving = null;
  }

  function cancelTransition() {
    if (!transition) return;
    transition.timers.forEach((timer) => window.clearTimeout(timer));
    transition = null;
    if (beam) {
      beam.classList.remove("is-sweeping", "is-arriving");
      delete beam.dataset.phase;
    }
  }

  function runStep(action) {
    const visuals = action();
    if (!Array.isArray(visuals)) return [];
    if (!window.Animator.isInstant) return visuals;
    visuals.forEach((visual) => visual.run());
    return [];
  }

  function mountFrame(position, options) {
    if (destination !== position) return;
    const { slide } = position;
    const frame = deck[slide];
    const { spec } = frame;
    const instant = options.instant || (reduceMotion && reduceMotion.matches);
    const sequential = visible && visible.slide === slide && visible.step + 1 === position.step && !instant && !options.force;
    const previousCue = cueRun;
    stopCue(false);
    if (sequential && previousCue && previousCue.elapsed < cueEnd(previousCue)) {
      const running = previousCue.visuals.slice(0, previousCue.nextVisual).filter((action) => action.settle);
      if (running.length || previousCue.nextVisual < previousCue.visuals.length) {
        immediate(() => {
          running.forEach((action) => action.settle());
          advanceVisuals(previousCue, Infinity);
        });
      }
    }
    let visuals;
    const render = () => {
      if (sequential) {
        visible.step = position.step;
      } else {
        window.Animator.nextGeneration();
        removeLeaving();
        const old = visible && visible.element;
        if (old) {
          if (instant || options.beam || (visible && visible.slide === slide)) old.remove();
          else {
            old.classList.add("is-leaving");
            old.classList.remove("is-active", "is-current");
            old.setAttribute("aria-hidden", "true");
            old.inert = true;
            leaving = { element: old, timer: window.setTimeout(removeLeaving, 280) };
          }
        }
        const element = make("section", "cd-slide is-current is-active" + (spec.className ? " " + spec.className : ""));
        element.dataset.slide = spec.id;
        element.setAttribute("aria-label", labelText(spec.label || spec.section || spec.id));
        stage.dataset.slide = spec.id;
        stage.dataset.slideIndex = String(slide);
        stage.dataset.step = String(position.step + 1);
        stage.dataset.backdrop = spec.backdrop || "dim";
        slides.append(element);
        orbit("setProtectedZones", []);
        orbit("setMode", spec.backdrop || "dim", { seedIdx: slide });
        const run = typeof spec.mount === "function" ? spec.mount(element) : [];
        const actions = Array.isArray(run) && run.length ? run : [() => {}];
        frame.stepCount = actions.length;
        position.step = clamp(position.step, 0, actions.length - 1);
        visible = { slide, step: position.step, element, actions };
        if (position.step > 0) {
          const replay = () => actions.slice(0, position.step).forEach(runStep);
          if (instant) replay();
          else immediate(replay);
        }
      }
      stage.dataset.step = String(position.step + 1);
      visible.element.dataset.step = String(position.step + 1);
      // Commit the mounted elements' initial styles before a first reveal.
      if (!instant && !sequential) visible.element.getBoundingClientRect();
      visuals = runStep(visible.actions[position.step]);
    };
    if (instant) immediate(render);
    else render();
    updateHud();
    if (options.save !== false) saveLocation(slide, position.step);
    prepareCue(slide, position.step, { narrate: options.narrate, instant, visuals });
  }

  function navigate(slide, step, options = {}) {
    if (!deck.length || !Number.isSafeInteger(slide) || !Number.isSafeInteger(step)) return false;
    slide = clamp(slide, 0, deck.length - 1);
    step = clamp(step, 0, deck[slide].stepCount ? stepCount(slide) - 1 : Number.MAX_SAFE_INTEGER);
    if (!options.force && destination && slide === destination.slide && step === destination.step) return false;
    cancelTransition();
    const position = { slide, step };
    destination = position;
    const spec = deck[slide].spec;
    const useBeam = beam && visible && slide !== visible.slide && spec.beam && options.beam !== false &&
      !options.instant && !(reduceMotion && reduceMotion.matches);
    if (!useBeam) {
      mountFrame(position, options);
      return true;
    }
    stopCue(false);
    beam.dataset.phase = "out";
    // Restart the sweep when a presenter changes direction during a transition.
    beam.getBoundingClientRect();
    beam.classList.add("is-sweeping");
    const pending = { timers: [] };
    transition = pending;
    pending.timers.push(window.setTimeout(() => {
      if (transition !== pending) return;
      beam.dataset.phase = "in";
      beam.classList.add("is-arriving");
      mountFrame(position, { ...options, beam: true });
    }, 300));
    pending.timers.push(window.setTimeout(() => {
      if (transition === pending) cancelTransition();
    }, 720));
    return true;
  }

  function advance() {
    if (!destination) return false;
    closeLaunch();
    const { slide, step } = destination;
    if (step + 1 < stepCount(slide)) return navigate(slide, step + 1, { narrate: true });
    if (slide + 1 < deck.length) return navigate(slide + 1, 0, { narrate: true });
    return false;
  }

  function rewind() {
    if (!destination) return false;
    closeLaunch();
    const { slide, step } = destination;
    if (step > 0) return navigate(slide, step - 1, { instant: true, narrate: true });
    if (slide > 0) return navigate(slide - 1, Number.MAX_SAFE_INTEGER, { instant: true, narrate: true });
    return false;
  }

  function jumpTo(slide, step = 0, options = {}) {
    if (typeof slide === "string") {
      slide = deck.findIndex(({ spec }) => spec.id === slide);
      if (slide < 0) return false;
    }
    if (typeof step === "object" && step) {
      options = step;
      step = options.step ?? 0;
    }
    if (!Number.isSafeInteger(slide) || !Number.isSafeInteger(step)) return false;
    if (typeof options === "boolean") options = { instant: options };
    closeLaunch();
    if (!options.keepAuto) auto = false;
    return navigate(slide, step, { instant: true, force: true, ...options });
  }

  function closeLaunch() {
    if (!launch) return false;
    const active = launch.contains(document.activeElement);
    launch.remove();
    launch = null;
    delete stage.dataset.launch;
    if (active) stage.focus({ preventScroll: true });
    return true;
  }

  function startShow() {
    if (!destination || auto) return false;
    const fromLaunch = closeLaunch();
    auto = true;
    updateHud();
    if (fromLaunch) {
      navigate(destination.slide, destination.step, { force: true, beam: false });
    } else if (cueRun) {
      if (!cueRun.running && cueRun.elapsed >= cueEnd(cueRun)) {
        prepareCue(destination.slide, destination.step, { narrate: true });
      } else {
        playCue();
      }
    }
    return true;
  }

  function pauseAuto() {
    if (!auto) return false;
    auto = false;
    if (transition && destination && visible && destination.slide !== visible.slide) {
      cancelTransition();
      mountFrame(destination, { instant: true });
    }
    stopCue(true);
    updateHud();
    return true;
  }

  function toggleMute() {
    muted = !muted;
    const channel = cueRun && cueRun.channel;
    if (channel && channel.audio) {
      channel.audio.muted = muted;
    } else if (channel && channel.utterance && muted) {
      releaseChannel(cueRun);
    } else if (!muted && cueRun && cueRun.running && cueRun.narrating && !cueRun.voiceDone && !cueRun.channel) {
      if (cueRun.source.audio && typeof window.Audio === "function") openAudio(cueRun);
      else speak(cueRun);
    }
    updateHud();
  }

  function toggleCaptions() {
    captions = !captions;
    subtitles(cueRun, cueRun ? captionTime(cueRun) : 0);
    updateHud();
  }

  function toggleFullscreen() {
    const host = document.documentElement;
    const operation = document.fullscreenElement ? document.exitFullscreen && document.exitFullscreen() :
      host.requestFullscreen && host.requestFullscreen();
    if (operation && typeof operation.catch === "function") operation.catch(() => {});
  }

  function resize() {
    const scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    stage.style.setProperty("--cd-scale", scale);
    orbit("onResize", scale);
  }

  function showLaunch() {
    launch = make("div", "is-open");
    launch.id = "cd-launch-gate";
    launch.setAttribute("role", "dialog");
    launch.setAttribute("aria-modal", "true");
    launch.setAttribute("aria-labelledby", "cd-gate-title");
    const card = make("div", "cd-gate-card cd-launch-card");
    const kicker = make("p", "cd-gate-kicker");
    const title = make("h1", "cd-launch-title");
    const meta = make("p", "cd-gate-meta");
    const actions = make("div", "cd-launch-actions");
    const start = make("button", "cd-launch-start");
    const manual = make("button", "cd-launch-manual");
    const keys = make("p", "cd-gate-keys");
    const data = (window.DECK_DATA && window.DECK_DATA.meta) || {};
    title.id = "cd-gate-title";
    title.textContent = data.title || document.title;
    kicker.textContent = data.kicker || (english ? "Presentation" : "汇报演示");
    meta.textContent = data.subtitle || "";
    start.id = "cd-gate-start";
    start.type = "button";
    start.textContent = english ? "Play with narration" : "开始播放";
    manual.type = "button";
    manual.textContent = english ? "Browse manually" : "手动浏览";
    keys.textContent = english ? "P Pause or resume · M Mute · C Captions" : "P 暂停或继续 · M 静音 · C 字幕";
    start.addEventListener("click", startShow);
    manual.addEventListener("click", () => jumpTo(0, 0));
    launch.addEventListener("keydown", (event) => {
      if (event.key !== "Tab") return;
      const target = event.shiftKey ? start : manual;
      if (document.activeElement !== target) return;
      event.preventDefault();
      (event.shiftKey ? manual : start).focus();
    });
    actions.append(start, manual);
    card.append(kicker, title, meta, actions, keys);
    launch.append(card);
    stage.dataset.launch = "true";
    stage.append(launch);
    start.focus({ preventScroll: true });
  }

  function controls() {
    if (previousButton) previousButton.addEventListener("click", rewind);
    if (nextButton) nextButton.addEventListener("click", advance);
    const statusHost = byId("status");
    const playState = byId("play-state");
    if (playState) {
      playState.setAttribute("role", "button");
      playState.tabIndex = 0;
      playState.addEventListener("click", () => { auto ? pauseAuto() : startShow(); });
      playState.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          ev.stopPropagation();
          auto ? pauseAuto() : startShow();
        }
      });
    }
    if (statusHost && !byId("btn-mute")) {
      const muteBtn = make("button", "cd-hud-pill", muted ? "🔇" : "🔊");
      muteBtn.id = "cd-btn-mute";
      muteBtn.type = "button";
      muteBtn.addEventListener("click", toggleMute);
      const ccBtn = make("button", "cd-hud-pill", "CC");
      ccBtn.id = "cd-btn-cc";
      ccBtn.type = "button";
      ccBtn.addEventListener("click", toggleCaptions);
      if (playState && playState.nextSibling) {
        statusHost.insertBefore(ccBtn, playState.nextSibling);
        statusHost.insertBefore(muteBtn, ccBtn);
      } else {
        statusHost.append(muteBtn, ccBtn);
      }
    }
    window.addEventListener("resize", resize);
    window.addEventListener("hashchange", () => {
      const frame = locationFrame();
      if (frame && (!destination || frame.slide !== destination.slide || frame.step !== destination.step || launch)) {
        jumpTo(frame.slide, frame.step);
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.defaultPrevented || event.isComposing || event.altKey || event.ctrlKey || event.metaKey) return;
      const target = event.target;
      if (target && (target.isContentEditable || /^(INPUT|SELECT|TEXTAREA)$/.test(target.tagName))) return;
      const key = event.key.toLowerCase();
      const activation = key === "enter" || key === " ";
      if (activation && target && target.closest && target.closest("button, a[href]")) return;
      if (launch && activation) startShow();
      else if (launch && key === "escape") jumpTo(0, 0);
      else if (activation || ["arrowright", "arrowdown", "pagedown"].includes(key)) advance();
      else if (["arrowleft", "arrowup", "pageup", "backspace"].includes(key)) rewind();
      else if (key === "p" && !event.repeat) auto ? pauseAuto() : startShow();
      else if (key === "m" && !event.repeat) toggleMute();
      else if (key === "c" && !event.repeat) toggleCaptions();
      else if (key === "f" && !event.repeat) toggleFullscreen();
      else if (key === "h" && !event.repeat) { clean = !clean; updateHud(); }
      else if (key === "?" && !event.repeat && byId("hotkeys")) byId("hotkeys").classList.toggle("is-visible");
      else return;
      event.preventDefault();
    });

    let touch = null;
    stage.addEventListener("touchstart", (event) => {
      const point = event.touches[0];
      const button = event.target.closest && event.target.closest("button, a, input, select, textarea, [role=button]");
      touch = point && event.touches.length === 1 && !button ? { x: point.clientX, y: point.clientY } : null;
    }, { passive: true });
    stage.addEventListener("touchcancel", () => { touch = null; }, { passive: true });
    stage.addEventListener("touchend", (event) => {
      const start = touch;
      touch = null;
      if (!start || launch) return;
      const point = event.changedTouches[0];
      if (!point) return;
      const dx = point.clientX - start.x;
      const dy = point.clientY - start.y;
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.25) return;
      if (dx < 0) advance();
      else rewind();
    }, { passive: true });
  }

  function initialize() {
    if (!stage || !slides) return;
    const seen = new Set();
    const voices = window.VOICE_TIMELINE || {};
    (window.SLIDE_LIST || []).forEach((spec) => {
      if (seen.has(spec.id)) return;
      seen.add(spec.id);
      deck.push({ spec, cues: Array.isArray(voices[spec.id]) ? voices[spec.id] : [] });
    });
    if (!deck.length) return;
    language = window.__CD_LANG_EN ? "en" : document.documentElement.lang || "zh-CN";
    english = /^en(?:-|$)/i.test(language);
    const data = window.DECK_DATA || {};
    if (data.theme) stage.dataset.theme = data.theme;
    window.Animator.syncThemeTokens();
    stage.tabIndex = -1;
    if (previousButton) previousButton.setAttribute("aria-label", english ? "Previous step" : "上一步");
    if (nextButton) nextButton.setAttribute("aria-label", english ? "Next step" : "下一步");
    orbit("mount", byId("cosmos"), byId("node-pills"));
    resize();
    buildTimeline();
    controls();
    const direct = locationFrame();
    const showGate = !direct && query.get("manual") !== "1";
    navigate(direct ? direct.slide : 0, direct ? direct.step : 0, { instant: true, save: !showGate });
    if (showGate) showLaunch();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initialize, { once: true });
  else initialize();

  return { jumpTo, advance, rewind, startShow, pauseAuto, toggleMute, toggleCaptions };
})();
