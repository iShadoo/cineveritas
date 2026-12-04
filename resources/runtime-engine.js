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

window.SLIDE_LIST = window.SLIDE_LIST || [];
window.SlideComposer = (function () {
  "use strict";

  function scaffold(container, spec) {
    const fallbackSrc = (window.DECK_DATA && window.DECK_DATA.defaultSource) || "";
    const canvasCls = "cd-canvas" + (spec.split ? " is-split" : "") + (spec.compact ? " is-compact" : "");
    container.innerHTML =
      '<header class="cd-header">' +
      (spec.kicker ? '<div class="cd-kicker cd-enter">' + spec.kicker + "</div>" : "") +
      '<h2 class="cd-title cd-enter cd-blur">' + spec.title + "</h2>" +
      (spec.lead ? '<p class="cd-lead cd-enter">' + spec.lead + "</p>" : "") +
      '</header><div class="' + canvasCls + '"></div>' +
      '<footer class="cd-footnote cd-enter cd-fade-only">' + (spec.source || fallbackSrc) + "</footer>";
    return container.querySelector(".cd-canvas");
  }

  function revealHeader(container) {
    Animator.reveal(container.querySelectorAll(".cd-header .cd-enter"), { stagger: 120 });
    Animator.reveal(container.querySelectorAll(".cd-footnote"), { delay: 620 });
  }

  function card(heading, caption, widthPx) {
    const box = Animator.make(
      "div",
      "cd-panel cd-enter",
      '<h3 class="cd-panel-heading">' + heading + '</h3><div class="cd-panel-slot"></div>' +
      (caption ? '<p class="cd-panel-caption">' + caption + "</p>" : "")
    );
    if (widthPx) box.style.width = widthPx + "px";
    box.bodySlot = box.querySelector(".cd-panel-slot");
    return box;
  }

  function addChapter(spec) {
    window.SLIDE_LIST.push({
      id: spec.id,
      section: spec.section,
      label: "",
      backdrop: "chapter",
      beam: true,
      className: "is-chapter",
      holds: [5200],
      mount: function (container) {
        container.innerHTML =
          '<div class="cd-chap-num cd-enter cd-from-left">' + spec.num + "</div>" +
          '<i class="cd-chap-bar"></i>' +
          '<h2 class="cd-chap-heading cd-enter cd-blur">' + spec.title + "</h2>" +
          '<div class="cd-chap-metrics cd-enter">' + spec.metricsHtml + "</div>" +
          '<p class="cd-chap-summary cd-enter">' + spec.summary + "</p>";
        return [
          function () {
            Animator.reveal(container.querySelectorAll(".cd-chap-num"), { delay: 300 });
            Animator.after(300, function () { container.querySelector(".cd-chap-bar").classList.add("is-visible"); });
            Animator.reveal(container.querySelectorAll(".cd-chap-heading"), { delay: 540 });
            Animator.reveal(container.querySelectorAll(".cd-chap-metrics"), { delay: 1020 });
            Animator.reveal(container.querySelectorAll(".cd-chap-summary"), { delay: 1400 });
          },
        ];
      },
    });
  }

  function register(slideSpec) {
    window.SLIDE_LIST.push(slideSpec);
  }

  return { scaffold, revealHeader, card, addChapter, register };
})();

window.PlayerEngine = (function () {
  "use strict";
  const SLIDES = window.SLIDE_LIST || [];
  const byId = (id) => document.getElementById(id);

  let stageEl, slideHost, beamEl, captionEl, timelineEl, secLabelEl, playStateEl, counterEl, hotkeysEl, gateEl;
  let slideIdx = -1, stepIdx = -1, activeSlide = null, transitioning = false;
  let autoMode = false, muted = false, captionsEnabled = true, hasStarted = false;
  let stepTimer = null, captionTicker = null, activeMedia = null, totalDurationMs = 0;
  const preloadedAudio = {}, stepOffsets = [];
  const LEAD_DELAY = 200, POST_GAP = 320, MIN_STEP_MS = 2800, FALLBACK_STEP_MS = 6500;

  function computeStepDuration(cueObj, defaultHold) {
    if (cueObj && (cueObj.audio || cueObj.dur)) {
      return Math.max(LEAD_DELAY + (cueObj.dur || 5) * 1000 + POST_GAP, cueObj.hold || MIN_STEP_MS);
    }
    return (cueObj && cueObj.hold) || defaultHold || FALLBACK_STEP_MS;
  }

  function buildScheduleMap() {
    let cursor = 0;
    SLIDES.forEach(function (sl, i) {
      const cues = (window.VOICE_TIMELINE || {})[sl.id] || [];
      const holds = sl.holds || [];
      const len = Math.max(cues.length, holds.length, 1);
      stepOffsets[i] = [];
      for (let k = 0; k < len; k++) {
        stepOffsets[i].push(cursor);
        cursor += computeStepDuration(cues[k], holds[k]);
      }
      if (sl.beam) cursor += 440;
    });
    totalDurationMs = cursor;
  }

  function formatClock(ms) {
    const sec = Math.max(0, Math.round(ms / 1000));
    return String(Math.floor(sec / 60)).padStart(2, "0") + ":" + String(sec % 60).padStart(2, "0");
  }

  function updateCaption(txt) {
    if (captionEl.textContent !== txt) captionEl.textContent = txt;
    captionEl.classList.toggle("is-visible", !!txt && captionsEnabled);
  }

  function fitViewport() {
    const scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    window.__cdScale = scale;
    stageEl.style.transform = "translate(-50%, -50%) scale(" + scale + ")";
    if (window.OrbitalStage && OrbitalStage.onResize) OrbitalStage.onResize(scale);
  }

  function getCue(sIdx, kIdx) {
    const list = (window.VOICE_TIMELINE || {})[SLIDES[sIdx].id];
    return (list && list[kIdx]) || null;
  }

  function isEnglishDoc() {
    return /^en/i.test((document.documentElement && document.documentElement.lang) || "");
  }

  function selectPreferredVoice() {
    if (!window.speechSynthesis || !speechSynthesis.getVoices) return null;
    const voices = speechSynthesis.getVoices() || [];
    if (isEnglishDoc()) {
      return (
        voices.find((v) => /Samantha|Daniel|Ava|Guy|Aria|Google US English/i.test(v.name)) ||
        voices.find((v) => /^en[-_]?US/i.test(v.lang)) ||
        voices.find((v) => /^en/i.test(v.lang)) ||
        null
      );
    }
    return (
      voices.find((v) => /Tingting|Yunxi|Xiaoxiao/i.test(v.name)) ||
      voices.find((v) => /^zh[-_]?CN/i.test(v.lang)) ||
      voices.find((v) => /^zh/i.test(v.lang)) ||
      null
    );
  }

  function haltMedia() {
    clearInterval(captionTicker);
    if (activeMedia && !activeMedia.isVirtual) {
      activeMedia.onended = null;
      activeMedia.onerror = null;
      activeMedia.pause();
    }
    activeMedia = null;
    if (window.speechSynthesis) {
      try { speechSynthesis.cancel(); } catch (err) {}
    }
  }

  function jumpTo(targetIdx, opts) {
    const cfg = opts || {};
    const bounded = Animator.clamp(targetIdx, 0, SLIDES.length - 1);
    clearTimeout(stepTimer);
    haltMedia();
    const spec = SLIDES[bounded];
    if (!cfg.instant && spec.beam && activeSlide) {
      transitioning = true;
      beamEl.classList.remove("is-sweeping");
      void beamEl.offsetWidth;
      beamEl.classList.add("is-sweeping");
      setTimeout(function () { mountSlide(bounded, cfg); }, 430);
      setTimeout(function () { transitioning = false; beamEl.classList.remove("is-sweeping"); }, 960);
    } else {
      mountSlide(bounded, cfg);
    }
  }

  function mountSlide(targetIdx, cfg) {
    Animator.bumpGen();
    const prevNode = activeSlide && activeSlide.el;
    const spec = SLIDES[targetIdx];
    const instant = !!cfg.instant;
    if (prevNode) {
      if (instant || spec.beam) prevNode.remove();
      else {
        prevNode.classList.add("is-leaving");
        setTimeout(function () { prevNode.remove(); }, 650);
      }
    }
    if (instant) {
      Animator.setInstant(true);
      stageEl.classList.add("is-instant");
    }
    const el = Animator.make("section", "cd-slide cd-s-" + spec.id + (spec.className ? " " + spec.className : ""));
    slideHost.appendChild(el);
    stageEl.setAttribute("data-slide", spec.id);
    if (window.OrbitalStage && OrbitalStage.setMode) {
      OrbitalStage.setMode(spec.backdrop || "dim", { seedIdx: targetIdx });
    }
    const stepFns = spec.mount(el) || [function () {}];
    activeSlide = { el: el, steps: stepFns, spec: spec };
    slideIdx = targetIdx;
    stepIdx = -1;
    const targetStep = cfg.step == null ? 0 : cfg.step === "last" ? stepFns.length - 1 : Animator.clamp(cfg.step, 0, stepFns.length - 1);
    for (let k = 0; k <= targetStep; k++) {
      stepIdx = k;
      stepFns[k]();
    }
    if (instant) {
      Animator.setInstant(false);
      void stageEl.offsetWidth;
      requestAnimationFrame(function () {
        requestAnimationFrame(function () { stageEl.classList.remove("is-instant"); });
      });
    }
    syncAfterStep();
  }

  function executeStep(k) {
    clearTimeout(stepTimer);
    haltMedia();
    stepIdx = k;
    activeSlide.steps[k]();
    syncAfterStep();
  }

  function syncAfterStep() {
    updateCaption("");
    refreshChrome();
    try {
      history.replaceState(null, "", "#s" + (slideIdx + 1) + (stepIdx > 0 ? "." + (stepIdx + 1) : ""));
    } catch (err) {}
    scheduleNarration(getCue(slideIdx, stepIdx));
  }

  function isFinalStep() {
    return slideIdx === SLIDES.length - 1 && stepIdx >= activeSlide.steps.length - 1;
  }

  function scheduleNarration(cue) {
    clearTimeout(stepTimer);
    clearInterval(captionTicker);
    if (!autoMode) {
      updateCaption("");
      return;
    }
    const atFinal = isFinalStep();
    const enteredAt = performance.now();
    const baseOffset = (stepOffsets[slideIdx] || [])[stepIdx] || 0;

    function finishStep(extraWait) {
      clearInterval(captionTicker);
      updateCaption("");
      if (!autoMode) return;
      if (atFinal) {
        stepTimer = setTimeout(function () {
          toggleAuto(false);
          playStateEl.textContent = isEnglishDoc() ? "End of Briefing" : "演示结束";
        }, 1100);
        return;
      }
      const remainingMin = ((cue && cue.hold) || MIN_STEP_MS) - (performance.now() - enteredAt);
      stepTimer = setTimeout(advance, Math.max(extraWait, remainingMin));
    }

    if (!cue) {
      stepTimer = setTimeout(function () { finishStep(0); }, (activeSlide.spec.holds || [])[stepIdx] || FALLBACK_STEP_MS);
      return;
    }

    const estSec = cue.dur || 6;
    let speechStart = 0;
    let usingFallback = false;
    const media = cue.audio ? (preloadedAudio[cue.audio] || new Audio(cue.audio)) : null;
    if (media && cue.audio) delete preloadedAudio[cue.audio];
    activeMedia = media || { isVirtual: true };
    const sessionRef = activeMedia;

    function runBrowserOrTimerFallback() {
      if (usingFallback || activeMedia !== sessionRef) return;
      usingFallback = true;
      speechStart = speechStart || performance.now();
      let spokeWebSpeech = false;
      if (!muted && window.speechSynthesis && cue.text) {
        try {
          speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(cue.text);
          utter.lang = isEnglishDoc() ? "en-US" : "zh-CN";
          utter.rate = isEnglishDoc() ? 1.02 : 1.06;
          const voice = selectPreferredVoice();
          if (voice) utter.voice = voice;
          utter.onend = function () {
            if (activeMedia === sessionRef) { clearTimeout(stepTimer); finishStep(POST_GAP); }
          };
          utter.onerror = function () {
            if (activeMedia === sessionRef) {
              clearTimeout(stepTimer);
              stepTimer = setTimeout(function () { finishStep(POST_GAP); }, Math.max(500, estSec * 1000 - (performance.now() - speechStart)));
            }
          };
          speechSynthesis.speak(utter);
          spokeWebSpeech = true;
        } catch (err) {
          spokeWebSpeech = false;
        }
      }
      stepTimer = setTimeout(function () {
        if (activeMedia === sessionRef) finishStep(POST_GAP);
      }, (spokeWebSpeech ? estSec + 4.5 : estSec) * 1000);
    }

    if (media) {
      media.muted = muted;
      media.onended = function () { if (activeMedia === sessionRef && !usingFallback) finishStep(POST_GAP); };
      media.onerror = runBrowserOrTimerFallback;
      stepTimer = setTimeout(function () {
        speechStart = performance.now();
        try { media.currentTime = 0; } catch (err) {}
        const playPromise = media.play();
        if (playPromise && playPromise.catch) {
          playPromise.catch(function (err) {
            if (err && err.name === "NotAllowedError") { toggleAuto(false); openLaunchGate(); }
            else runBrowserOrTimerFallback();
          });
        }
      }, LEAD_DELAY);
    } else {
      stepTimer = setTimeout(runBrowserOrTimerFallback, LEAD_DELAY);
    }

    captionTicker = setInterval(function () {
      if (!speechStart) return;
      const ratio = (!media || usingFallback)
        ? (performance.now() - speechStart) / (estSec * 1000)
        : media.currentTime / (media.duration || estSec);
      const stops = cue.ends || [1];
      const clauses = cue.segs || [cue.text];
      let idx = 0;
      while (idx < stops.length - 1 && ratio > stops[idx]) idx += 1;
      updateCaption(ratio >= 0 && ratio < 1.05 ? clauses[idx] : "");
      playStateEl.textContent = isEnglishDoc()
        ? "Auto-Play" + (muted ? " (Muted)" : "") + " · " +
          formatClock(baseOffset + performance.now() - enteredAt) + " / " + formatClock(totalDurationMs) + " · P Pause"
        : "自动演播" + (muted ? " (静音)" : "") + " · " +
          formatClock(baseOffset + performance.now() - enteredAt) + " / " + formatClock(totalDurationMs) + " · P 暂停";
    }, 100);

    let nextS = slideIdx, nextK = stepIdx + 1;
    if (nextK >= activeSlide.steps.length) { nextS = slideIdx + 1; nextK = 0; }
    const upcoming = nextS < SLIDES.length ? getCue(nextS, nextK) : null;
    if (upcoming && upcoming.audio && !preloadedAudio[upcoming.audio]) {
      const preAudio = new Audio();
      preAudio.preload = "auto";
      preAudio.src = upcoming.audio;
      preloadedAudio[upcoming.audio] = preAudio;
    }
  }

  function advance() {
    if (transitioning || !activeSlide) return;
    if (stepIdx < activeSlide.steps.length - 1) executeStep(stepIdx + 1);
    else if (slideIdx < SLIDES.length - 1) jumpTo(slideIdx + 1);
    else toggleAuto(false);
  }

  function rewind() {
    if (transitioning || !activeSlide) return;
    if (stepIdx > 0) jumpTo(slideIdx, { instant: true, step: stepIdx - 1 });
    else if (slideIdx > 0) jumpTo(slideIdx - 1, { instant: true, step: "last" });
  }

  function toggleAuto(enable) {
    autoMode = !!enable;
    if (isEnglishDoc()) {
      playStateEl.textContent = autoMode ? "Auto-Play · P Pause" : hasStarted ? "Paused · P Resume" : "";
    } else {
      playStateEl.textContent = autoMode ? "自动演播 · P 暂停" : hasStarted ? "已暂停 · P 继续" : "";
    }
    if (autoMode) scheduleNarration(getCue(slideIdx, stepIdx));
    else { clearTimeout(stepTimer); haltMedia(); updateCaption(""); }
  }

  function openLaunchGate() {
    if (!gateEl) {
      const en = isEnglishDoc();
      const meta = (window.DECK_DATA && window.DECK_DATA.meta) || {
        title: "Executive Data Deck",
        badge: "v1.0",
        subtitle: "Documentary-grade data storytelling",
      };
      gateEl = Animator.make(
        "div",
        "",
        '<div class="cd-gate-card">' +
          '<div class="cd-gate-kicker">' + (meta.kicker || (en ? "DOCUMENTARY DATA BRIEFING · OFFLINE NARRATION" : "DOCUMENTARY DATA BRIEFING · 离线配音与字幕")) + "</div>" +
          "<h1>" + meta.title + '<small class="cd-num">' + meta.badge + "</small></h1>" +
          "<p>" + meta.subtitle + "</p>" +
          '<button id="cd-gate-start" type="button"><i></i>' + (en ? "Play Briefing" : "开始播放") + "</button>" +
          (en
            ? '<div class="cd-gate-meta">Runtime <b class="cd-num">' + formatClock(totalDurationMs) + "</b> · " + SLIDES.length + " Slides · Interactive Q&A Ready</div>" +
              '<div class="cd-gate-keys"><kbd>P</kbd> Play/Pause <kbd>M</kbd> Mute <kbd>C</kbd> Captions <kbd>F</kbd> Fullscreen <kbd>←</kbd><kbd>→</kbd> Step</div>'
            : '<div class="cd-gate-meta">全程约 <b class="cd-num">' + formatClock(totalDurationMs) + "</b> · 共 " + SLIDES.length + " 页 · 支持随时按键答疑</div>" +
              '<div class="cd-gate-keys"><kbd>P</kbd> 暂停/继续 <kbd>M</kbd> 静音 <kbd>C</kbd> 字幕 <kbd>F</kbd> 全屏 <kbd>←</kbd><kbd>→</kbd> 步进</div>') +
        "</div>"
      );
      gateEl.id = "cd-launch-gate";
      stageEl.appendChild(gateEl);
      gateEl.querySelector("#cd-gate-start").addEventListener("click", startShow);
    }
    gateEl.classList.add("is-open");
  }

  function startShow() {
    if (window.speechSynthesis && speechSynthesis.getVoices) speechSynthesis.getVoices();
    if (gateEl) gateEl.classList.remove("is-open");
    hasStarted = true;
    hotkeysEl.classList.remove("is-visible");
    jumpTo(0);
    toggleAuto(true);
  }

  function buildTimelineBar() {
    const sections = [];
    SLIDES.forEach(function (sl, idx) {
      const tail = sections[sections.length - 1];
      if (tail && tail.name === sl.section) tail.end = idx;
      else sections.push({ name: sl.section, start: idx, end: idx });
    });
    timelineEl.innerHTML = "";
    sections.forEach(function (sec) {
      const seg = Animator.make("div", "cd-seg", "<i></i><span>" + sec.name + "</span>");
      seg.style.flex = sec.end - sec.start + 1;
      seg.addEventListener("click", function () { jumpTo(sec.start); });
      seg._sec = sec;
      timelineEl.appendChild(seg);
    });
  }

  function refreshChrome() {
    const stepFrac = activeSlide.steps.length ? (stepIdx + 1) / activeSlide.steps.length : 1;
    Array.from(timelineEl.children).forEach(function (seg) {
      const s = seg._sec, span = s.end - s.start + 1;
      const prog = slideIdx > s.end ? 1 : slideIdx < s.start ? 0 : (slideIdx - s.start + stepFrac) / span;
      seg.firstChild.style.width = prog * 100 + "%";
      seg.classList.toggle("is-active", slideIdx >= s.start && slideIdx <= s.end);
    });
    secLabelEl.textContent = activeSlide.spec.section + (activeSlide.spec.label ? " · " + activeSlide.spec.label : "");
    counterEl.textContent = String(slideIdx + 1).padStart(2, "0") + " / " + String(SLIDES.length).padStart(2, "0");
  }

  function onKeyDown(ev) {
    if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
    const k = ev.key;
    if (gateEl && gateEl.classList.contains("is-open")) {
      if (k === " " || k === "Enter") { ev.preventDefault(); startShow(); }
      else if (k === "Escape") gateEl.classList.remove("is-open");
      return;
    }
    if (k === "c" || k === "C") { captionsEnabled = !captionsEnabled; captionEl.classList.toggle("is-visible", captionsEnabled && !!captionEl.textContent); return; }
    if (k === "m" || k === "M") {
      muted = !muted;
      if (activeMedia && !activeMedia.isVirtual) activeMedia.muted = muted;
      if (muted && window.speechSynthesis) { try { speechSynthesis.cancel(); } catch (err) {} }
      return;
    }
    if (k === "ArrowRight" || k === " " || k === "PageDown" || k === "Enter" || k === "ArrowDown") { ev.preventDefault(); advance(); }
    else if (k === "ArrowLeft" || k === "PageUp" || k === "Backspace" || k === "ArrowUp") { ev.preventDefault(); rewind(); }
    else if (k === "Home") jumpTo(0, { instant: true });
    else if (k === "End") jumpTo(SLIDES.length - 1, { instant: true, step: "last" });
    else if (k === "p" || k === "P") toggleAuto(!autoMode);
    else if (k === "f" || k === "F") {
      if (document.fullscreenElement) document.exitFullscreen();
      else document.documentElement.requestFullscreen().catch(function () {});
    }
    else if (k === "h" || k === "H") stageEl.classList.toggle("cd-clean");
    else if (k === "?" || k === "/") hotkeysEl.classList.toggle("is-visible");
    else if (k === "Escape" && autoMode) toggleAuto(false);
  }

  function boot() {
    stageEl = byId("cd-stage");
    slideHost = byId("cd-slides");
    beamEl = byId("cd-beam");
    captionEl = byId("cd-caption");
    timelineEl = byId("cd-timeline");
    secLabelEl = byId("cd-sec-label");
    playStateEl = byId("cd-play-state");
    counterEl = byId("cd-counter");
    hotkeysEl = byId("cd-hotkeys");

    Animator.syncThemeTokens();
    if (window.DECK_DATA && window.DECK_DATA.meta && window.DECK_DATA.meta.title) {
      document.title = window.DECK_DATA.meta.title;
    }
    if (window.speechSynthesis && speechSynthesis.getVoices) speechSynthesis.getVoices();
    if (window.OrbitalStage && OrbitalStage.mount && byId("cd-cosmos")) {
      OrbitalStage.mount(byId("cd-cosmos"), byId("cd-node-pills"));
    }
    fitViewport();
    window.addEventListener("resize", fitViewport);
    window.addEventListener("keydown", onKeyDown);
    byId("cd-btn-prev").addEventListener("click", rewind);
    byId("cd-btn-next").addEventListener("click", advance);
    buildTimelineBar();
    buildScheduleMap();

    const params = new URLSearchParams(location.search);
    if (params.get("clean") === "1") stageEl.classList.add("cd-clean");
    const hashMatch = /^#s?(\d+)(?:\.(\d+))?$/.exec(location.hash || "");
    if (hashMatch) {
      jumpTo(Number(hashMatch[1]) - 1, { instant: true, step: hashMatch[2] ? Number(hashMatch[2]) - 1 : 0 });
    } else {
      jumpTo(0);
    }
    if (hashMatch || params.get("manual") === "1") {
      hotkeysEl.classList.add("is-visible");
      setTimeout(function () { hotkeysEl.classList.remove("is-visible"); }, 8000);
    } else {
      openLaunchGate();
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot);
  else boot();

  return {
    jumpTo,
    advance,
    rewind,
    startShow,
    pauseAuto: function () { if (autoMode) toggleAuto(false); },
  };
})();
