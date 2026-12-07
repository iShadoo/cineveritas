/* CineVeritas backdrop for hand-authored decks and plain plan covers. */
window.OrbitalStage = (function () {
  "use strict";

  const W = 1920;
  const H = 1080;
  const TURN = Math.PI * 2;
  const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
  const ORIGIN = { x: 1445, y: 526 };
  const SCENES = {
    home: { glow: 0.82, dust: 1, tracks: 0.95 },
    dim: { glow: 0.20, dust: 0.27, tracks: 0.16 },
    chapter: { glow: 0.37, dust: 0.53, tracks: 0.40 },
    finale: { glow: 0.54, dust: 0.70, tracks: 0.55 },
  };
  const THEMES = {
    emerald: "#2dd48f",
    cobalt: "#4ba3ff",
    amber: "#f7b249",
    violet: "#a794ff",
    crimson: "#ff6b63",
  };
  const motionPreference = window.matchMedia?.("(prefers-reduced-motion: reduce)");
  const rest = { x: 0, y: 0, zoom: 1, emphasis: 0 };
  const DIM_VIEWS = [
    { x: -38, y: -16, zoom: 0.96, emphasis: 0 },
    { x: 32, y: 20, zoom: 1.04, emphasis: 0 },
    { x: -24, y: 26, zoom: 0.98, emphasis: 0 },
    { x: 44, y: -22, zoom: 1.05, emphasis: 0 },
    { x: -12, y: -30, zoom: 1.02, emphasis: 0 },
    { x: 24, y: 14, zoom: 0.95, emphasis: 0 },
  ];
  const counts = { l1: 0, l2: 0, l3: 0, leaf: 0 };
  const palette = { accent: "45,212,143" };
  let sourceTree;
  let groups = [];
  let host;
  let canvas;
  let ctx;
  let holder;
  let pills = [];
  let pixelScale = 1;
  let mode = "off";
  let seed = 0;
  let focus = -1;
  let pointed = -1;
  let keyFocused = -1;
  let zones = [];
  let camera = rest;
  let tween;
  let boot;
  let frame;
  let listening = false;

  const clamp = (value, low, high) => Math.max(low, Math.min(high, value));
  const mix = (a, b, u) => a + (b - a) * u;
  const accent = (alpha) => "rgba(" + palette.accent + "," + alpha + ")";
  const noMotion = () => Boolean(motionPreference?.matches || window.Animator?.isInstant);
  const ease = (u) => 1 - Math.pow(1 - u, 3);

  function noise(seed) {
    return function () {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }

  const random = noise(90879);
  const stars = Array.from({ length: 205 }, (_, i) => ({
    x: i < 165 ? 855 + random() * 1065 : random() * W,
    y: random() * 1000,
    radius: random() < 0.09 ? 1.25 : 0.45 + random() * 0.5,
    opacity: 0.12 + random() * 0.62,
    phase: random() * TURN,
  }));

  function paintPalette() {
    const stage = host?.closest("#cd-stage");
    const theme = stage?.getAttribute("data-theme") || window.DECK_DATA?.theme;
    const token = window.Animator?.PALETTE?.accent;
    const hex = /^#[\da-f]{6}$/i.test(token) ? token : THEMES[theme] || THEMES.emerald;
    const value = Number.parseInt(hex.slice(1), 16);
    palette.accent = [value >> 16, value >> 8 & 255, value & 255].join(",");
  }

  function anchor(index, total) {
    if (total === 1) return { x: ORIGIN.x + 260, y: ORIGIN.y + 90, phase: 0.32 };
    const phase = -2.47 + TURN * index / total;
    return {
      x: ORIGIN.x + Math.cos(phase) * 335,
      y: ORIGIN.y + Math.sin(phase) * 284 + Math.cos(phase) * 33,
      phase,
    };
  }

  function addLights(bands, n, x, y, radius, phase) {
    for (let i = 0; i < n; i++) {
      const theta = phase + i * GOLDEN_ANGLE;
      const r = Math.sqrt((i + 0.5) / n) * radius;
      const [size, dots] = bands[(i * 17 % 29) < 3 ? 2 : (i * 17 % 29) < 12 ? 1 : 0];
      dots.push(x + Math.cos(theta) * r, y + Math.sin(theta) * r * 0.78, size);
    }
  }

  function nodeWeight(node) {
    if (Number.isSafeInteger(node.weight) && node.weight >= 0) return node.weight;
    return (node.children || []).reduce((total, child) => total + nodeWeight(child), 0);
  }

  function registerNode(source, x, y, depth, phase, weight, cores, lights) {
    if (depth <= 2) counts["l" + (depth + 1)]++;
    if (depth > 0) cores.push({ x, y, depth });
    const children = Array.isArray(source.children) ? source.children : [];
    const weights = children.map(nodeWeight);
    const subtotal = weights.reduce((total, value) => total + value, 0);
    const assigned = Math.min(weight, subtotal);
    let cumulative = 0;
    let placed = 0;
    children.forEach((child, index) => {
      const angle = phase + index * TURN / children.length;
      const distance = depth === 0 ? 39 + children.length * 4 : 15;
      cumulative += weights[index];
      // Child weights distribute the published group total when its subtotals differ.
      const boundary = subtotal === 0 ? 0 : Math.round(assigned * cumulative / subtotal);
      registerNode(child, x + Math.cos(angle) * distance, y + Math.sin(angle) * distance * 0.78,
        depth + 1, angle + 0.43, boundary - placed, cores, lights);
      placed = boundary;
    });
    const direct = weight - assigned;
    const radius = depth === 0 ? 45 : (depth === 1 ? 20 : 9) + Math.min(26, Math.sqrt(direct) / 2);
    addLights(lights, direct, x, y, radius, phase);
  }

  function prepareData() {
    const hierarchy = window.DECK_EXTRA?.hierarchy;
    const data = Array.isArray(hierarchy) ? hierarchy : undefined;
    if (data === sourceTree) return;
    sourceTree = data;
    focus = pointed = keyFocused = -1;
    camera = rest;
    tween = undefined;
    counts.l1 = counts.l2 = counts.l3 = counts.leaf = 0;
    groups = (data || []).map((node, index, all) => {
      const point = anchor(index, all.length);
      const cores = [];
      const bands = [[0.66, []], [0.95, []], [1.35, []]];
      const weight = nodeWeight(node);
      registerNode(node, 0, 0, 0, point.phase, weight, cores, bands);
      counts.leaf += weight;
      const lights = bands.map(([, dots]) => {
        if (!window.Path2D) return { dots };
        const path = new window.Path2D();
        for (let i = 0; i < dots.length; i += 3) path.rect(dots[i], dots[i + 1], dots[i + 2], dots[i + 2]);
        return { path };
      });
      return { node, point, cores, lights, weight };
    });
    buildPills();
  }

  function interactionPause() {
    window.PlayerEngine?.pauseAuto?.();
  }

  function buildPills() {
    if (!holder) return;
    for (const pill of pills) pill.button.remove();
    pills = groups.map(({ node, weight }, index) => {
      const button = document.createElement("button");
      const dot = document.createElement("i");
      const label = document.createElement("b");
      const tooltip = document.createElement("span");
      const heading = document.createElement("em");
      button.type = "button";
      button.className = "cd-pill";
      button.setAttribute("aria-label", node.name);
      button.dataset.orbitGroup = node.name;
      button.style.cssText = "position:absolute;box-sizing:border-box;display:flex;align-items:center;gap:9px;" +
        "transform:translate(-50%,-50%);margin:0;padding:8px 13px;border:1px solid;border-radius:99px;" +
        "color:#eef5ff;background:#0b1523;line-height:1.25;font:600 16px system-ui,sans-serif;white-space:nowrap;" +
        "cursor:pointer;pointer-events:auto;outline-offset:4px;transition:none;";
      dot.setAttribute("aria-hidden", "true");
      dot.style.cssText = "display:block;position:static;flex:0 0 7px;width:7px;height:7px;border-radius:50%;transform:none;";
      label.textContent = node.name;
      tooltip.className = "cd-pill-pop";
      tooltip.id = "cd-orbit-tooltip-" + index;
      tooltip.setAttribute("role", "tooltip");
      tooltip.style.cssText = "position:absolute;left:50%;width:246px;box-sizing:border-box;pointer-events:none;" +
        "border:1px solid rgba(165,187,211,.22);border-radius:8px;padding:10px 13px;" +
        "background:#101b2c;color:#dce7f5;white-space:normal;text-align:left;font:400 14px/1.4 system-ui,sans-serif;" +
        "box-shadow:0 8px 24px rgba(0,0,0,.35);transform:translateX(-50%);transition:none;";
      const leaf = window.DECK_DATA?.cosmos?.leafLabel;
      heading.textContent = node.headline || [weight.toLocaleString(document.documentElement.lang || undefined), leaf].filter(Boolean).join(" ");
      heading.style.cssText = "display:block;margin:0;color:#fff;font-style:normal;font-weight:650;";
      tooltip.append(heading);
      if (node.detail) {
        const detail = document.createElement("span");
        detail.textContent = node.detail;
        detail.style.cssText = "display:block;margin-top:4px;";
        tooltip.append(detail);
      }
      button.setAttribute("aria-describedby", tooltip.id);
      button.append(dot, label, tooltip);
      button.addEventListener("pointerenter", (event) => {
        if (event.pointerType === "touch") return;
        pointed = index;
        redraw();
      });
      button.addEventListener("pointerleave", () => {
        if (pointed === index) pointed = -1;
        redraw();
      });
      button.addEventListener("focus", () => {
        keyFocused = index;
        redraw();
      });
      button.addEventListener("blur", () => {
        if (keyFocused === index) keyFocused = -1;
        redraw();
      });
      button.addEventListener("click", (event) => {
        event.stopPropagation();
        if (mode === "home") focusNode(focus === index ? -1 : index, true);
      });
      button.addEventListener("keydown", (event) => {
        if (event.key !== "Enter" && event.key !== " " && event.code !== "Space") return;
        event.preventDefault();
        event.stopPropagation();
        if (!event.repeat && mode === "home") focusNode(focus === index ? -1 : index, true);
      });
      holder.append(button);
      return { button, dot, tooltip, halfWidth: 50 };
    });
  }

  function placePill(x, y, halfWidth) {
    x = clamp(x, halfWidth + 32, W - halfWidth - 32);
    y = clamp(y, 70, 955);
    for (const { l, r, t, b } of zones) {
      if (x + halfWidth < l || x - halfWidth > r || y + 20 < t || y - 20 > b) continue;
      const places = [[r + halfWidth + 14, y], [l - halfWidth - 14, y], [x, b + 24], [x, t - 24]];
      const best = places.filter(([px, py]) => px >= halfWidth + 32 && px <= W - halfWidth - 32 && py >= 70 && py <= 955)
        .sort(([ax, ay], [bx, by]) => Math.hypot(ax - x, ay - y) - Math.hypot(bx - x, by - y))[0];
      if (!best) return null;
      [x, y] = best;
    }
    return { x, y };
  }

  function updatePills(motion) {
    if (!holder) return;
    const active = mode === "home" && pills.length > 0;
    holder.classList.toggle("is-active", active);
    holder.dataset.orbitFocus = focus < 0 ? "" : groups[focus].node.name;
    const visibleTooltip = pointed >= 0 ? pointed : keyFocused >= 0 ? keyFocused : focus;
    pills.forEach((pill, index) => {
      const { button, dot, tooltip } = pill;
      const selected = focus === index;
      const hot = selected || pointed === index || keyFocused === index;
      button.classList.toggle("is-hot", selected);
      button.setAttribute("aria-pressed", String(selected));
      if (!active) {
        button.style.display = "none";
        return;
      }
      button.style.display = "flex";
      if (!pill.measured) {
        pill.halfWidth = Math.max(35, button.offsetWidth / 2);
        pill.measured = true;
      }
      const point = groups[index].point;
      const view = project(point, motion);
      const x = selected ? view.x : mix(view.x, point.x, motion.emphasis * 0.85);
      const y = (selected ? view.y : mix(view.y, point.y, motion.emphasis * 0.85)) + 29;
      const place = placePill(x, y, pill.halfWidth);
      if (!place) {
        button.style.visibility = "hidden";
        return;
      }
      button.style.visibility = "visible";
      button.style.left = place.x + "px";
      button.style.top = place.y + "px";
      button.style.opacity = focus < 0 || hot ? "1" : "0.66";
      button.style.borderColor = accent(hot ? 0.86 : 0.45);
      button.style.background = hot ? "#142238" : "#0b1523";
      button.style.boxShadow = hot ? "0 0 19px " + accent(0.28) : "0 3px 12px rgba(0,0,0,.32)";
      button.style.zIndex = hot ? "2" : "1";
      dot.style.background = accent(1);
      dot.style.boxShadow = "0 0 8px " + accent(hot ? 0.93 : 0.53);
      const above = place.y > 780;
      const tooltipOffset = clamp(place.x, 146, W - 146) - place.x;
      tooltip.style.left = "calc(50% + " + tooltipOffset + "px)";
      tooltip.style.top = above ? "auto" : "calc(100% + 8px)";
      tooltip.style.bottom = above ? "calc(100% + 8px)" : "auto";
      tooltip.style.display = visibleTooltip === index ? "block" : "none";
      tooltip.style.opacity = visibleTooltip === index ? "1" : "0";
      tooltip.style.visibility = visibleTooltip === index ? "visible" : "hidden";
    });
  }

  function project(point, motion) {
    return {
      x: ORIGIN.x + (point.x - ORIGIN.x) * motion.zoom + motion.x,
      y: ORIGIN.y + (point.y - ORIGIN.y) * motion.zoom + motion.y,
    };
  }

  function glow(x, y, radius, color, edge = "rgba(8,12,22,0)") {
    const gradient = ctx.createRadialGradient(x, y, 0, x, y, radius);
    gradient.addColorStop(0, color);
    gradient.addColorStop(1, edge);
    ctx.fillStyle = gradient;
    ctx.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
  }

  function circle(x, y, radius) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, TURN);
  }

  function softFeatherZones() {
    if (!zones.length) return;
    ctx.save();
    ctx.globalCompositeOperation = "destination-out";
    for (const { l, t, r, b } of zones) {
      const cx = (l + r) * 0.5;
      const cy = (t + b) * 0.5;
      const rx = Math.max(24, (r - l) * 0.5 + 52);
      const ry = Math.max(20, (b - t) * 0.5 + 40);
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(rx, ry);
      const grad = ctx.createRadialGradient(0, 0, 0.28, 0, 0, 1);
      grad.addColorStop(0, "rgba(0,0,0,0.92)");
      grad.addColorStop(0.66, "rgba(0,0,0,0.66)");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, 1, 0, TURN);
      ctx.fill();
      ctx.restore();
    }
    ctx.restore();
  }

  function drawStars(strength, time) {
    for (const star of stars) {
      const flicker = 0.82 + 0.18 * Math.cos(time * 0.8 + star.phase);
      ctx.fillStyle = "rgba(176,205,237," + strength * star.opacity * flicker * (star.x < 860 ? 0.19 : 0.68) + ")";
      ctx.fillRect(star.x, star.y, star.radius, star.radius);
    }
  }

  function drawTracks(strength, time, motion) {
    const center = project(ORIGIN, motion);
    ctx.save();
    ctx.translate(center.x, center.y);
    ctx.rotate(0.17);
    ctx.scale(motion.zoom, motion.zoom);
    for (let index = 0; index < 6; index++) {
      const major = 168 + 50 * index;
      const minor = 107 + 42 * index;
      const gap = index * 0.31;
      ctx.lineWidth = index === 3 ? 1.5 : 0.9;
      ctx.strokeStyle = accent(strength * (index === 3 ? 0.26 : 0.105));
      ctx.beginPath();
      ctx.ellipse(0, 0, major, minor, 0, 0.27 + gap, 6.14 + gap);
      ctx.stroke();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = accent(strength * (index % 2 ? 0.42 : 0.21));
      ctx.beginPath();
      ctx.ellipse(0, 0, major, minor, 0, -1.54 + gap, -0.85 + gap);
      ctx.stroke();
      const spinner = gap * 12 - time * (0.056 + index * 0.006);
      const x = Math.cos(spinner) * major;
      const y = Math.sin(spinner) * minor;
      circle(x, y, index === 3 ? 2.4 : 1.6);
      ctx.fillStyle = accent(strength * 0.79);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawEmblem(strength, motion) {
    const emblem = window.DECK_DATA?.cosmos?.emblem;
    const center = project(ORIGIN, { ...motion, x: motion.x * 0.55, y: motion.y * 0.55 });
    ctx.save();
    ctx.translate(center.x, center.y);
    if (emblem) {
      ctx.transform(1, -0.085, 0.10, 1, 0, 0);
      ctx.font = "800 90px system-ui,sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const width = Math.min(282, ctx.measureText(emblem).width);
      ctx.fillStyle = accent(strength * 0.16);
      for (let depth = 9; depth >= 1; depth--) ctx.fillText(emblem, depth * 0.8, depth, width);
      const face = ctx.createLinearGradient(0, -49, 0, 49);
      face.addColorStop(0, "rgba(231,245,255," + strength * 0.84 + ")");
      face.addColorStop(1, accent(strength * 0.52));
      ctx.fillStyle = face;
      ctx.fillText(emblem, 0, 0, width);
      ctx.strokeStyle = accent(strength * 0.58);
      ctx.lineWidth = 0.65;
      ctx.strokeText(emblem, 0, 0, width);
    } else {
      glow(0, 0, 125, accent(strength * 0.26));
      circle(0, 0, 3.3);
      ctx.fillStyle = accent(strength * 0.90);
      ctx.fill();
      circle(0, 0, 28);
      ctx.strokeStyle = accent(strength * 0.29);
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();
  }

  function paintGroup(group, index, motion, strength) {
    const point = project(group.point, motion);
    const isFocused = focus === index;
    const hot = pointed === index || keyFocused === index;
    const intensity = strength * (hot || isFocused ? 1 : 0.72 * (1 - 0.72 * motion.emphasis));
    ctx.save();
    ctx.translate(point.x, point.y);
    const scale = isFocused ? 1 + 0.50 * motion.emphasis : 1;
    ctx.scale(scale, scale);
    glow(0, 0, 101, accent(intensity * (isFocused || hot ? 0.29 : 0.20)));
    circle(0, 0, 35);
    ctx.strokeStyle = accent(intensity * 0.36);
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.beginPath();
    for (const { x, y, depth } of group.cores) {
      if (depth !== 1) continue;
      ctx.moveTo(0, 0);
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = accent(intensity * 0.36);
    ctx.stroke();
    group.lights.forEach((band, bin) => {
      ctx.fillStyle = accent(intensity * [0.20, 0.36, 0.65][bin]);
      if (band.path) ctx.fill(band.path);
      else {
        const { dots } = band;
        for (let i = 0; i < dots.length; i += 3) ctx.fillRect(dots[i], dots[i + 1], dots[i + 2], dots[i + 2]);
      }
    });
    for (const { x, y, depth } of group.cores) {
      if (depth === 1) {
        circle(x, y, 7);
        ctx.strokeStyle = accent(intensity * 0.71);
        ctx.stroke();
      }
      circle(x, y, depth === 1 ? 2.9 : 2);
      ctx.fillStyle = "rgba(221,242,255," + intensity * 0.95 + ")";
      ctx.fill();
    }
    circle(0, 0, isFocused || hot ? 5.6 : 4.4);
    ctx.fillStyle = accent(intensity * 0.93);
    ctx.fill();
    circle(0, 0, 2);
    ctx.fillStyle = "rgba(235,251,255," + intensity + ")";
    ctx.fill();
    ctx.restore();
  }

  function paint(now, bootProgress) {
    if (!ctx) return;
    ctx.setTransform(pixelScale, 0, 0, pixelScale, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (mode === "off") return;
    const scene = SCENES[mode];
    const time = noMotion() ? 0 : now / 1000;
    const radiant = mode === "home" ? mix(0.2, 1, bootProgress) : 1;
    const activeCam = mode === "dim" ? DIM_VIEWS[Math.abs(seed) % DIM_VIEWS.length] : camera;
    ctx.save();
    glow(ORIGIN.x + 53 + activeCam.x * 0.5, ORIGIN.y - 5 + activeCam.y * 0.5, 610, "rgba(17,34,57," + scene.glow + ")");
    glow(ORIGIN.x + 22 + activeCam.x * 0.5, ORIGIN.y + 12 + activeCam.y * 0.5, 465, accent(scene.glow * radiant * 0.21));
    drawStars(scene.dust, time);
    drawTracks(scene.tracks * radiant * (1 - activeCam.emphasis * 0.50), time, activeCam);
    if (mode === "home") {
      drawEmblem(radiant * (1 - camera.emphasis * 0.84), camera);
      groups.forEach((group, index) => paintGroup(group, index, camera, radiant));
    }
    softFeatherZones();
    ctx.restore();
  }

  function draw(now) {
    frame = undefined;
    if (tween) {
      const u = noMotion() ? 1 : clamp((now - tween.start) / 620, 0, 1);
      camera = Object.fromEntries(Object.keys(rest).map((key) => [key, mix(tween.from[key], tween.to[key], ease(u))]));
      if (u === 1) tween = undefined;
    }
    const progress = boot === undefined || noMotion() ? 1 : clamp((now - boot) / 850, 0, 1);
    if (progress === 1) boot = undefined;
    updatePills(camera);
    paint(now, ease(progress));
    if (ctx && mode === "home" && !noMotion()) frame = window.requestAnimationFrame(draw);
  }

  function redraw() {
    if (frame !== undefined) window.cancelAnimationFrame(frame);
    draw(window.performance.now());
  }

  function onResize(stageScale = 1) {
    if (!canvas) return;
    pixelScale = clamp(stageScale * (window.devicePixelRatio || 1), 0.65, 2);
    canvas.width = Math.round(W * pixelScale);
    canvas.height = Math.round(H * pixelScale);
    redraw();
  }

  function escapeFocus(event) {
    if (event.key !== "Escape" || mode !== "home" || focus < 0) return;
    event.preventDefault();
    event.stopPropagation();
    focusNode(-1, true);
  }

  function mount(stageHost, pillContainer) {
    if (frame !== undefined) window.cancelAnimationFrame(frame);
    if (listening) {
      document.removeEventListener("keydown", escapeFocus, true);
      motionPreference?.removeEventListener?.("change", redraw);
      listening = false;
    }
    for (const pill of pills) pill.button.remove();
    pills = [];
    if (holder) {
      holder.classList.toggle("is-active", false);
      holder.dataset.orbitFocus = "";
    }
    host = stageHost;
    holder = pillContainer;
    canvas = stageHost?.tagName === "CANVAS" ? stageHost : stageHost?.querySelector("#cd-cosmos-bg, canvas");
    if (stageHost && !canvas) {
      canvas = document.createElement("canvas");
      stageHost.append(canvas);
    }
    ctx = canvas?.getContext("2d");
    if (canvas) {
      canvas.setAttribute("aria-hidden", "true");
      canvas.style.cssText += "position:absolute;inset:0;display:block;width:1920px;height:1080px;pointer-events:none;";
    }
    if (holder) {
      holder.style.cssText += "position:absolute;inset:0;pointer-events:none;";
      document.addEventListener("keydown", escapeFocus, true);
      motionPreference?.addEventListener?.("change", redraw);
      listening = true;
    }
    sourceTree = null;
    focus = pointed = keyFocused = -1;
    zones = [];
    camera = rest;
    tween = boot = undefined;
    paintPalette();
    prepareData();
    if (canvas) onResize();
    else redraw();
  }

  function setMode(next, options = {}) {
    if (!Object.prototype.hasOwnProperty.call(SCENES, next) && next !== "off") next = "dim";
    if (next !== mode) {
      focus = pointed = keyFocused = -1;
      camera = rest;
      tween = boot = undefined;
      if (mode === "home") zones = [];
    }
    mode = next;
    seed = Number.isFinite(options?.seedIdx) ? options.seedIdx : 0;
    if (host) host.dataset.cosmosMode = mode;
    if (options?.instant || options?.skip) {
      if (tween) camera = tween.to;
      tween = boot = undefined;
    }
    paintPalette();
    prepareData();
    redraw();
  }

  function playBoot(skip = false) {
    boot = mode === "home" && !skip && !noMotion() ? window.performance.now() : undefined;
    redraw();
  }

  function focusNode(target, byUser = false) {
    prepareData();
    const index = typeof target === "string" ? groups.findIndex(({ node }) => node.name === target) : target;
    if (index !== -1 && (!Number.isInteger(index) || index < 0 || index >= groups.length)) return;
    if (typeof target === "string" && index === -1) return;
    focus = index;
    if (byUser) interactionPause();
    let destination = rest;
    if (focus >= 0) {
      const { point } = groups[focus];
      const zoom = 1.14;
      destination = {
        x: 14 - (point.x - ORIGIN.x) * zoom,
        y: -35 - (point.y - ORIGIN.y) * zoom,
        zoom,
        emphasis: 1,
      };
    }
    if (noMotion() || mode !== "home") {
      camera = destination;
      tween = undefined;
    } else {
      tween = { from: camera, to: destination, start: window.performance.now() };
    }
    redraw();
  }

  function setProtectedZones(rectangles) {
    zones = Array.isArray(rectangles) ? rectangles.filter((rect) => {
      if (!rect) return false;
      const { l, r, t, b } = rect;
      return [l, r, t, b].every(Number.isFinite) && l < r && t < b;
    }) : [];
    redraw();
  }

  return {
    mount, onResize, setMode, playBoot, focusNode, setProtectedZones,
    get counts() {
      prepareData();
      return counts;
    },
  };
})();
