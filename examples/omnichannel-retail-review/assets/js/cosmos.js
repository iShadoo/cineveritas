/* Cinematic Data Deck — Clean-Room Configurable Orbital Cosmos Backdrop (OrbitalStage)
 * License: MIT
 * Pure 2D Canvas multi-plane perspective orbital system with 2.5D extruded center emblem,
 * polar angular-sector node layout, focus camera zoom, and automatic 24fps background throttling. */
window.OrbitalStage = (function () {
  "use strict";
  const STAGE_W = 1920, STAGE_H = 1080, TWO_PI = Math.PI * 2, GOLDEN_ANGLE = 2.39996323;
  const BASE_RADIUS = Math.min(STAGE_W * 0.34, STAGE_H * 0.88);
  const RING_RADII = [0.35, 0.58, 0.78, 0.96, 1.16, 1.36];
  const CLUSTER_COLORS = ["#2DD48F", "#5EAEFD", "#A794FF", "#F7B249", "#5CE1D6", "#FF85A1", "#C5E06B", "#F3EFE6"];
  const LABEL_FONT = '"HarmonyOS Sans SC","MiSans","PingFang SC",sans-serif';

  const PRESETS = {
    home: { cx: 0.655, cy: 0.54, scale: 1.08, pitch: 1.14, fadeLeft: 1, emblem: 1, pills: 1, spin: 1, alpha: 1, blurPx: 0 },
    chapter: { cx: 0.70, cy: 0.50, scale: 2.05, pitch: 1.24, fadeLeft: 1, emblem: 1, pills: 0, spin: 1.9, alpha: 0.6, blurPx: 0 },
    finale: { cx: 0.50, cy: 0.42, scale: 1.0, pitch: 1.20, fadeLeft: 0, emblem: 1, pills: 0, spin: 1.4, alpha: 0.88, blurPx: 0 },
    dim: { cx: 0.50, cy: 0.50, scale: 1.48, pitch: 1.10, fadeLeft: 0, emblem: 0, pills: 0, spin: 0.6, alpha: 0.16, blurPx: 4 },
    off: { cx: 0.50, cy: 0.50, scale: 1.48, pitch: 1.10, fadeLeft: 0, emblem: 0, pills: 0, spin: 0, alpha: 0, blurPx: 0 },
  };
  const DIM_ANCHORS = [
    [0.50, 0.50, 1.48], [0.62, 0.46, 1.82], [0.38, 0.54, 1.82],
    [0.50, 0.60, 1.34], [0.60, 0.56, 2.05], [0.40, 0.44, 2.05],
  ];

  let hostEl, bgCanvas, fgCanvas, emblemCanvas, pillContainer, bgCtx, fgCtx, emblemCtx;
  let initialized = false, prevFrameMs = 0, fullDpr = 1, activeDpr = 0;
  let accentTriplet = [45, 212, 143], emblemColor = "#16C47F", emblemText = "";

  const clusters = [], subNodes = [], leafDots = [], ambientStars = [], ripples = [];
  const counts = { l1: 0, l2: 0, l3: 0, leafTotal: 0 };

  const cam = { cx: 0.655, cy: 0.54, scale: 1.08, pitch: 1.14, fadeLeft: 1, emblem: 1, pills: 1, offsetX: 0, offsetY: 0 };
  const runtime = {
    mode: "home",
    focusedIdx: -1,
    hoveredPill: -1,
    dimAnchor: null,
    camTween: null,
    elapsed: 0,
    bootProg: 9,
    pointer: null,
    parallaxX: 0,
    parallaxY: 0,
    avoidBoxes: null,
  };

  function syncPalette() {
    const stageNode = document.getElementById("cd-stage") || document.documentElement;
    if (window.getComputedStyle) {
      const st = getComputedStyle(stageNode);
      const rgbRaw = (st.getPropertyValue("--cd-accent-rgb") || "").trim();
      if (rgbRaw) {
        const parsed = rgbRaw.split(",").map((n) => parseInt(n.trim(), 10));
        if (parsed.length === 3 && !isNaN(parsed[0])) accentTriplet = parsed;
      }
      const emHex = (st.getPropertyValue("--cd-emblem") || "").trim();
      if (emHex) emblemColor = emHex;
    }
    const cosmosCfg = (window.DECK_DATA && window.DECK_DATA.cosmos) || {};
    emblemText = cosmosCfg.emblem != null ? String(cosmosCfg.emblem) : "";
    if (cosmosCfg.emblemColor) emblemColor = cosmosCfg.emblemColor;
  }

  const rgbaInk = (a) => "rgba(237,242,247," + a.toFixed(3) + ")";
  const rgbaAcc = (a) => "rgba(" + accentTriplet[0] + "," + accentTriplet[1] + "," + accentTriplet[2] + "," + a.toFixed(3) + ")";

  function defaultHierarchy() {
    const prng = Animator.seededRandom(901);
    return ["North America", "EMEA", "APAC", "Enterprise Cloud", "SMB Self-Serve", "Partner Ecosystem"].map(function (title, idx) {
      return {
        name: title,
        weight: 160 - idx * 18,
        children: Array.from({ length: 4 }, function (_, k) {
          return { name: "Segment " + (k + 1), weight: Math.round(28 + prng() * 24) };
        }),
      };
    });
  }

  /* Polar ring-sector layout (clean-room alternative to circle packing) */
  function buildTopology() {
    const prng = Animator.seededRandom(4096);
    const customTree = window.DECK_EXTRA && Array.isArray(window.DECK_EXTRA.hierarchy) && window.DECK_EXTRA.hierarchy.length
      ? window.DECK_EXTRA.hierarchy
      : null;
    const sourceTree = customTree || defaultHierarchy();
    const cosmosCfg = (window.DECK_DATA && window.DECK_DATA.cosmos) || {};
    const l2Unit = cosmosCfg.l2Label || "二级单元";
    const leafUnit = cosmosCfg.leafLabel || "活跃单元";

    const outerN = Math.ceil(sourceTree.length * 0.62);
    sourceTree.forEach(function (item, cIdx) {
      const onOuter = cIdx < outerN;
      const ringR = item.orbitRadius || (onOuter ? 0.94 : 0.58);
      const baseAngle = item.angleDeg != null
        ? (item.angleDeg * Math.PI) / 180
        : onOuter
          ? -1.8 + (TWO_PI / Math.max(1, outerN)) * cIdx
          : -1.1 + (TWO_PI / Math.max(1, sourceTree.length - outerN)) * (cIdx - outerN);
      const color = item.color || CLUSTER_COLORS[cIdx % CLUSTER_COLORS.length];
      const weight = item.weight || item.p || 40;

      const pill = Animator.make("div", "cd-pill", '<i style="background:' + color + '"></i><b>' + item.name + '</b><div class="cd-pill-pop"></div>');
      if (customTree) pillContainer.appendChild(pill);

      const children = (item.children || []).slice();
      const spreadRadius = 0.055 + Math.min(0.09, children.length * 0.011);
      const clusterObj = Object.assign({}, item, {
        name: item.name,
        color: color,
        weight: weight,
        orbitR: ringR,
        angle: baseAngle,
        spreadR: spreadRadius,
        pillEl: pill,
        hasPill: !!customTree,
        pillAlpha: 0,
        subIndices: [],
        wx: 0, wy: 0, sx: 0, sy: 0, depthScale: 1, inFront: false,
      });

      children.forEach(function (ch, j) {
        const subW = ch.weight || ch.p || 14;
        const sectorAngle = (j / Math.max(1, children.length)) * TWO_PI + cIdx * 0.7;
        const localR = 0.038 + (j % 2) * 0.026 + 0.008 * prng();
        const subIdx = subNodes.length;
        subNodes.push({
          clusterIdx: cIdx,
          name: ch.name,
          weight: subW,
          localR: localR,
          localAngle: sectorAngle,
          dotR: 2.4 + 0.25 * Math.sqrt(subW),
          sx: 0, sy: 0, wx: 0, wy: 0, visible: false,
        });
        clusterObj.subIndices.push(subIdx);
        counts.l2 += 1;

        const dotCount = Math.min(180, Math.max(6, subW));
        for (let d = 0; d < dotCount; d++) {
          const frac = Math.sqrt((d + 0.5) / dotCount);
          leafDots.push({
            clusterIdx: cIdx,
            subIdx: subIdx,
            theta: d * GOLDEN_ANGLE + j,
            radius: 0.006 + frac * (0.006 + 0.0032 * Math.sqrt(subW)),
            spin: 0.12 / (0.45 + frac),
            lum: 0.34 + 0.38 * prng(),
            sz: 1.1 + 0.55 * prng(),
            sx: 0, sy: 0,
          });
        }
      });

      const headline = item.headline || (Animator.formatNumber(weight) + " " + leafUnit);
      const detail = item.detail || (children.length + " " + l2Unit);
      pill.querySelector(".cd-pill-pop").innerHTML = "<em>" + headline + "</em>" + detail + (item.extra ? "<br>" + item.extra : "");
      pill.addEventListener("mouseenter", function () { runtime.hoveredPill = cIdx; pill.classList.add("is-hot"); });
      pill.addEventListener("mouseleave", function () { runtime.hoveredPill = -1; pill.classList.remove("is-hot"); });
      pill.addEventListener("click", function (ev) {
        ev.stopPropagation();
        focusNode(runtime.focusedIdx === cIdx ? -1 : cIdx, true);
      });

      counts.l1 += 1;
      counts.leafTotal += weight;
      clusters.push(clusterObj);
    });

    for (let i = 0; i < 850; i++) {
      const ang = prng() * TWO_PI;
      const dist = Math.sqrt(0.06 + prng() * 10.8);
      ambientStars.push({
        nx: Math.cos(ang) * dist,
        ny: Math.sin(ang) * dist * 0.8,
        sz: 0.6 + 1.1 * prng(),
        alpha: 0.22 + 0.5 * prng(),
      });
    }
  }

  function computeGoalCamera() {
    const p = PRESETS[runtime.mode] || PRESETS.dim;
    const goal = { cx: p.cx, cy: p.cy, scale: p.scale, pitch: p.pitch, fadeLeft: p.fadeLeft, emblem: p.emblem, pills: p.pills, offsetX: 0, offsetY: 0 };
    if (runtime.dimAnchor) {
      goal.cx = runtime.dimAnchor[0];
      goal.cy = runtime.dimAnchor[1];
      goal.scale = runtime.dimAnchor[2];
    }
    if (runtime.focusedIdx >= 0 && p.pills && clusters[runtime.focusedIdx]) {
      const clNode = clusters[runtime.focusedIdx];
      const wx = Math.cos(clNode.angle) * clNode.orbitR;
      const wy = Math.sin(clNode.angle) * clNode.orbitR;
      goal.pitch = 1.02;
      const persp = 2.6 / (2.6 + wy * Math.sin(goal.pitch));
      goal.scale = Animator.clamp(460 / (clNode.spreadR * BASE_RADIUS * persp), p.scale * 1.55, 6.2);
      goal.offsetX = STAGE_W * 0.655 - goal.cx * STAGE_W - wx * BASE_RADIUS * goal.scale * persp;
      goal.offsetY = STAGE_H * 0.50 - goal.cy * STAGE_H - wy * Math.cos(goal.pitch) * BASE_RADIUS * goal.scale * persp;
      goal.emblem = 0;
    }
    return goal;
  }

  function startCameraTransition(durationSec) {
    if (Animator.isInstant || durationSec <= 0) {
      runtime.camTween = null;
      Object.assign(cam, computeGoalCamera());
      return;
    }
    runtime.camTween = { from: Object.assign({}, cam), t0: runtime.elapsed, dur: durationSec };
  }

  function avoidanceFactor(px, py) {
    const boxes = runtime.avoidBoxes;
    if (!boxes) return 1;
    let minDist = Infinity;
    for (let i = 0; i < boxes.length; i++) {
      const b = boxes[i];
      const d = Math.max(b.l - px, px - b.r, b.t - py, py - b.b, 0);
      if (d < minDist) minDist = d;
    }
    return Animator.clamp(minDist / 32, 0.18, 1);
  }

  function renderExtrudedEmblem(centerX, centerY, radiusPx, visibility) {
    if (!emblemCanvas || !emblemCtx) return;
    emblemCanvas.style.opacity = visibility.toFixed(3);
    if (visibility <= 0.01 || !emblemText) return;
    const cw = 640, ch = 320;
    if (emblemCanvas.width !== cw) { emblemCanvas.width = cw; emblemCanvas.height = ch; }
    const boxW = radiusPx * 0.92, boxH = boxW * 0.5;
    emblemCanvas.style.width = boxW.toFixed(1) + "px";
    emblemCanvas.style.height = boxH.toFixed(1) + "px";
    emblemCanvas.style.transform = "translate(" + (centerX - boxW / 2).toFixed(1) + "px," + (centerY - boxH / 2).toFixed(1) + "px)";

    emblemCtx.clearRect(0, 0, cw, ch);
    const swayX = Math.sin(runtime.elapsed * 0.38) * 5 + runtime.parallaxX * 7;
    const swayY = Math.cos(runtime.elapsed * 0.29) * 2.5 + runtime.parallaxY * 4;
    const fontSize = emblemText.length <= 3 ? 162 : emblemText.length <= 5 ? 118 : 88;
    emblemCtx.font = "700 " + fontSize + 'px "Bahnschrift","DIN Alternate",' + LABEL_FONT;
    emblemCtx.textAlign = "center";
    emblemCtx.textBaseline = "middle";

    for (let layer = 11; layer >= 1; layer--) {
      const fade = 1 - (layer / 11) * 0.5;
      emblemCtx.fillStyle = "rgba(" + Math.round(accentTriplet[0] * 0.32) + "," + Math.round(accentTriplet[1] * 0.36) + "," + Math.round(accentTriplet[2] * 0.38) + "," + (0.44 * fade).toFixed(3) + ")";
      emblemCtx.fillText(emblemText, cw / 2 - (swayX * layer) / 11, ch / 2 + layer * 1.1 - (swayY * layer) / 11);
    }
    const faceGrad = emblemCtx.createLinearGradient(0, ch * 0.24, 0, ch * 0.76);
    faceGrad.addColorStop(0, "#FFFFFF");
    faceGrad.addColorStop(0.3, emblemColor);
    faceGrad.addColorStop(1, rgbaAcc(0.9));
    emblemCtx.fillStyle = faceGrad;
    emblemCtx.fillText(emblemText, cw / 2, ch / 2);
  }

  function renderTick(dt) {
    runtime.elapsed += dt;
    const preset = PRESETS[runtime.mode] || PRESETS.dim;
    const goal = computeGoalCamera();
    if (runtime.camTween) {
      const u = Animator.clamp((runtime.elapsed - runtime.camTween.t0) / runtime.camTween.dur, 0, 1);
      const e = Animator.CURVES.cubicInOut(u);
      Object.keys(goal).forEach(function (k) { cam[k] = runtime.camTween.from[k] + (goal[k] - runtime.camTween.from[k]) * e; });
      if (u >= 1) runtime.camTween = null;
    } else {
      Object.assign(cam, goal);
    }

    runtime.bootProg = Math.min(9, runtime.bootProg + dt);
    const interactive = runtime.mode !== "dim" && runtime.mode !== "off";
    const ptr = interactive ? runtime.pointer : null;
    const targetPX = ptr ? (ptr.x / STAGE_W - 0.5) * 2 : 0;
    const targetPY = ptr ? (ptr.y / STAGE_H - 0.5) * 2 : 0;
    runtime.parallaxX += (targetPX - runtime.parallaxX) * 0.05;
    runtime.parallaxY += (targetPY - runtime.parallaxY) * 0.05;

    const pitch = cam.pitch + runtime.parallaxY * 0.015;
    const cosP = Math.cos(pitch), sinP = Math.sin(pitch);
    const Rpx = BASE_RADIUS * cam.scale;
    const originX = cam.cx * STAGE_W + cam.offsetX - runtime.parallaxX * 2.2;
    const originY = cam.cy * STAGE_H + cam.offsetY - runtime.parallaxY * 1.5;

    bgCtx.setTransform(activeDpr, 0, 0, activeDpr, 0, 0);
    fgCtx.setTransform(activeDpr, 0, 0, activeDpr, 0, 0);
    bgCtx.clearRect(0, 0, STAGE_W, STAGE_H);
    fgCtx.clearRect(0, 0, STAGE_W, STAGE_H);

    /* Core floor glow */
    const emblemVis = cam.emblem * Animator.clamp(runtime.bootProg / 1.4, 0, 1);
    if (emblemVis > 0.01) {
      bgCtx.save();
      bgCtx.translate(originX, originY + Rpx * 0.02);
      bgCtx.scale(1, cosP * 1.24);
      const glow = bgCtx.createRadialGradient(0, 0, 0, 0, 0, Rpx * 0.5);
      glow.addColorStop(0, rgbaAcc(0.26 * emblemVis));
      glow.addColorStop(0.5, rgbaAcc(0.07 * emblemVis));
      glow.addColorStop(1, rgbaAcc(0));
      bgCtx.fillStyle = glow;
      bgCtx.beginPath();
      bgCtx.arc(0, 0, Rpx * 0.5, 0, TWO_PI);
      bgCtx.fill();
      bgCtx.restore();
    }

    /* Ambient starfield */
    const starSpread = Math.sqrt(cam.scale);
    bgCtx.fillStyle = rgbaInk(0.22);
    bgCtx.beginPath();
    for (let i = 0; i < ambientStars.length; i++) {
      const s = ambientStars[i];
      const sx = originX + s.nx * BASE_RADIUS * starSpread;
      const sy = originY + s.ny * BASE_RADIUS * starSpread;
      if (sx >= 0 && sx <= STAGE_W && sy >= 0 && sy <= STAGE_H && avoidanceFactor(sx, sy) > 0.4) {
        bgCtx.rect(sx, sy, s.sz, s.sz);
      }
    }
    bgCtx.fill();

    /* Orbital rings */
    bgCtx.lineWidth = 1;
    bgCtx.strokeStyle = rgbaInk(0.085);
    RING_RADII.forEach(function (ringRad, rIdx) {
      const segs = Math.round(80 * Animator.clamp((runtime.bootProg - rIdx * 0.08) / 0.75, 0, 1));
      bgCtx.beginPath();
      for (let s = 0; s <= segs; s++) {
        const ang = Math.PI * 0.5 + (s / 80) * TWO_PI;
        const wx = Math.cos(ang) * ringRad, wy = Math.sin(ang) * ringRad;
        const z = 2.6 / (2.6 + wy * sinP);
        const px = originX + wx * Rpx * z, py = originY + wy * cosP * Rpx * z;
        if (s === 0) bgCtx.moveTo(px, py); else bgCtx.lineTo(px, py);
      }
      bgCtx.stroke();
    });

    /* Project clusters, subnodes, and leaf dots */
    const angularVel = 0.004 * (runtime.focusedIdx >= 0 ? 0.12 : 1) * preset.spin;
    clusters.forEach(function (clNode, idx) {
      clNode.angle += angularVel * dt;
      const a = clNode.angle + runtime.parallaxX * 0.03;
      clNode.wx = Math.cos(a) * clNode.orbitR;
      clNode.wy = Math.sin(a) * clNode.orbitR;
      clNode.depthScale = 2.6 / (2.6 + clNode.wy * sinP);
      clNode.sx = originX + clNode.wx * Rpx * clNode.depthScale;
      clNode.sy = originY + clNode.wy * cosP * Rpx * clNode.depthScale;
      clNode.inFront = clNode.wy > 0;
      clNode.fade = runtime.focusedIdx >= 0 && runtime.focusedIdx !== idx && preset.pills ? 0.2 : 1;
    });

    subNodes.forEach(function (sn) {
      const parent = clusters[sn.clusterIdx];
      const wx = parent.wx + Math.cos(sn.localAngle) * sn.localR;
      const wy = parent.wy + Math.sin(sn.localAngle) * sn.localR;
      const z = 2.6 / (2.6 + wy * sinP);
      sn.wx = wx; sn.wy = wy;
      sn.sx = originX + wx * Rpx * z;
      sn.sy = originY + wy * cosP * Rpx * z;
      sn.visible = sn.sx > -20 && sn.sx < STAGE_W + 20 && sn.sy > -20 && sn.sy < STAGE_H + 20;
      if (!sn.visible) return;
      const plane = parent.inFront ? fgCtx : bgCtx;
      const alpha = 0.78 * parent.fade * avoidanceFactor(sn.sx, sn.sy);
      const hot = runtime.hoveredPill === sn.clusterIdx;
      plane.strokeStyle = hot ? rgbaAcc(0.42) : rgbaInk(0.18 * alpha);
      plane.lineWidth = 0.7;
      plane.beginPath();
      plane.moveTo(parent.sx, parent.sy);
      plane.lineTo(sn.sx, sn.sy);
      plane.stroke();

      plane.fillStyle = hot ? rgbaAcc(0.95) : rgbaInk(alpha);
      plane.beginPath();
      plane.arc(sn.sx, sn.sy, Math.max(2, sn.dotR * z), 0, TWO_PI);
      plane.fill();
    });

    for (let i = 0; i < leafDots.length; i++) {
      const lf = leafDots[i];
      const sn = subNodes[lf.subIdx];
      if (!sn.visible) continue;
      const parent = clusters[lf.clusterIdx];
      const ang = lf.theta + runtime.elapsed * lf.spin * 0.5;
      const wx = sn.wx + Math.cos(ang) * lf.radius;
      const wy = sn.wy + Math.sin(ang) * lf.radius;
      const z = 2.6 / (2.6 + wy * sinP);
      const sx = originX + wx * Rpx * z;
      const sy = originY + wy * cosP * Rpx * z;
      lf.sx = sx; lf.sy = sy;
      const alpha = lf.lum * parent.fade * avoidanceFactor(sx, sy);
      if (alpha < 0.03) continue;
      const plane = parent.inFront ? fgCtx : bgCtx;
      plane.fillStyle = runtime.hoveredPill === lf.clusterIdx ? rgbaAcc(Math.min(1, alpha + 0.25)) : rgbaInk(alpha);
      plane.fillRect(sx - lf.sz * 0.5, sy - lf.sz * 0.5, lf.sz, lf.sz);
    }

    /* Telemetry pulse ripples */
    if (leafDots.length && Math.random() < (runtime.mode === "dim" ? 0.12 : 0.32)) {
      ripples.push({ dotIdx: Math.floor(Math.random() * leafDots.length), born: runtime.elapsed });
      if (ripples.length > 36) ripples.shift();
    }
    for (let k = ripples.length - 1; k >= 0; k--) {
      const rp = ripples[k];
      const age = (runtime.elapsed - rp.born) / 1.1;
      if (age >= 1) { ripples.splice(k, 1); continue; }
      const lf = leafDots[rp.dotIdx];
      const parent = clusters[lf.clusterIdx];
      const plane = parent.inFront ? fgCtx : bgCtx;
      plane.strokeStyle = rgbaAcc((1 - age) * 0.65 * parent.fade);
      plane.lineWidth = 1.2;
      plane.beginPath();
      plane.arc(lf.sx, lf.sy, 2 + 12 * Animator.CURVES.cubicOut(age), 0, TWO_PI);
      plane.stroke();
    }

    /* Zoomed subnode labels */
    if (runtime.focusedIdx >= 0 && preset.pills && cam.scale > 1.45) {
      fgCtx.font = "500 17px " + LABEL_FONT;
      fgCtx.textBaseline = "middle";
      fgCtx.fillStyle = rgbaInk(0.9);
      clusters[runtime.focusedIdx].subIndices.forEach(function (sIdx) {
        const sn = subNodes[sIdx];
        if (sn.visible && sn.sx > STAGE_W * 0.34 && sn.sx < STAGE_W - 180) {
          fgCtx.fillText(sn.name, sn.sx + 9, sn.sy);
        }
      });
    }

    /* Left-side text readability scrim */
    if (cam.fadeLeft > 0.01) {
      [bgCtx, fgCtx].forEach(function (g) {
        const mask = g.createLinearGradient(0, 0, STAGE_W * 0.42, 0);
        mask.addColorStop(0, "rgba(0,0,0,1)");
        mask.addColorStop(0.26, "rgba(0,0,0,0.48)");
        mask.addColorStop(1, "rgba(0,0,0,0)");
        g.save();
        g.globalAlpha = cam.fadeLeft;
        g.globalCompositeOperation = "destination-out";
        g.fillStyle = mask;
        g.fillRect(0, 0, STAGE_W * 0.42, STAGE_H);
        g.restore();
      });
    }

    /* DOM Pills */
    const pillsOn = cam.pills > 0.02;
    pillContainer.classList.toggle("is-active", pillsOn);
    clusters.forEach(function (clNode, idx) {
      if (!clNode.hasPill) return;
      let vis = 0;
      if (pillsOn && clNode.sx > STAGE_W * 0.18 && clNode.sx < STAGE_W - 30 && clNode.sy > 20 && clNode.sy < STAGE_H - 20) {
        vis = cam.pills * avoidanceFactor(clNode.sx, clNode.sy) * (runtime.focusedIdx >= 0 && runtime.focusedIdx !== idx ? 0 : 1);
      }
      clNode.pillAlpha += (vis - clNode.pillAlpha) * Math.min(1, dt * 10);
      clNode.pillEl.style.opacity = clNode.pillAlpha.toFixed(3);
      clNode.pillEl.style.pointerEvents = clNode.pillAlpha > 0.45 ? "auto" : "none";
      if (clNode.pillAlpha > 0.01) {
        clNode.pillEl.style.transform = "translate(" + Math.round(clNode.sx) + "px," + Math.round(clNode.sy) + "px) translate(-50%,-50%)";
      }
      clNode.pillEl.classList.toggle("is-hot", runtime.hoveredPill === idx || runtime.focusedIdx === idx);
    });

    renderExtrudedEmblem(originX, originY - Rpx * 0.06, Rpx, emblemVis);
  }

  function loop(nowMs) {
    requestAnimationFrame(loop);
    if (!initialized) return;
    const minInterval = runtime.mode === "dim" ? 1000 / 24 : runtime.mode === "off" ? 250 : 0;
    if (nowMs - prevFrameMs < minInterval - 2) return;
    const dt = Math.min(0.05, (nowMs - prevFrameMs) / 1000 || 0.016);
    prevFrameMs = nowMs;
    if (runtime.mode === "off") return;
    renderTick(dt);
  }

  function updateCanvasResolution() {
    const throttled = runtime.mode === "dim" || runtime.mode === "off";
    const targetDpr = throttled ? Math.max(0.5, fullDpr * 0.5) : fullDpr;
    if (targetDpr === activeDpr) return;
    activeDpr = targetDpr;
    bgCanvas.width = fgCanvas.width = Math.round(STAGE_W * activeDpr);
    bgCanvas.height = fgCanvas.height = Math.round(STAGE_H * activeDpr);
  }

  function mount(cosmosEl, pillsEl) {
    hostEl = cosmosEl;
    pillContainer = pillsEl;
    bgCanvas = cosmosEl.querySelector("#cd-cosmos-bg");
    fgCanvas = cosmosEl.querySelector("#cd-cosmos-fg");
    emblemCanvas = cosmosEl.querySelector("#cd-cosmos-emblem");
    try {
      bgCtx = bgCanvas.getContext("2d");
      fgCtx = fgCanvas.getContext("2d");
      emblemCtx = emblemCanvas ? emblemCanvas.getContext("2d") : null;
      syncPalette();
      buildTopology();
      initialized = true;
    } catch (err) {
      console.warn("OrbitalStage fallback:", err);
      initialized = false;
    }
    window.addEventListener("pointermove", function (ev) {
      const rect = hostEl.getBoundingClientRect();
      if (!rect.width) return;
      const x = ((ev.clientX - rect.left) / rect.width) * STAGE_W;
      const y = ((ev.clientY - rect.top) / rect.height) * STAGE_H;
      runtime.pointer = x >= 0 && x <= STAGE_W && y >= 0 && y <= STAGE_H ? { x: x, y: y } : null;
    }, { passive: true });
    window.addEventListener("click", function (ev) {
      if (runtime.mode !== "home" || (ev.target.closest && ev.target.closest("#cd-chrome, #cd-hotkeys, .cd-pill, button, a"))) return;
      if (runtime.focusedIdx >= 0) focusNode(-1, true);
    });
    requestAnimationFrame(loop);
    return initialized;
  }

  function onResize(stageScale) {
    if (!initialized) return;
    fullDpr = Animator.clamp((window.devicePixelRatio || 1) * stageScale, 1, 1.5);
    updateCanvasResolution();
  }

  function setMode(modeName, opts) {
    const cfg = opts || {};
    const prev = runtime.mode;
    runtime.mode = PRESETS[modeName] ? modeName : "dim";
    const p = PRESETS[runtime.mode];
    runtime.dimAnchor = runtime.mode === "dim" ? DIM_ANCHORS[(cfg.seedIdx || 0) % DIM_ANCHORS.length] : null;
    if (!p.pills) { runtime.focusedIdx = -1; runtime.avoidBoxes = null; }
    if (!initialized) return;
    syncPalette();
    updateCanvasResolution();
    hostEl.style.opacity = p.alpha;
    hostEl.style.filter = p.blurPx ? "blur(" + p.blurPx + "px)" : "none";
    startCameraTransition(prev === runtime.mode ? 0.85 : 1.4);
  }

  function playBoot(skip) {
    runtime.bootProg = skip || Animator.isInstant ? 9 : 0;
  }

  function focusNode(target, byUser) {
    const idx = typeof target === "string" ? clusters.findIndex((c) => c.name === target) : target;
    if (idx === runtime.focusedIdx) return;
    runtime.focusedIdx = idx;
    startCameraTransition(idx >= 0 ? 1.2 : 0.95);
    if (byUser && window.PlayerEngine) window.PlayerEngine.pauseAuto();
  }

  function setProtectedZones(boxList) {
    runtime.avoidBoxes = boxList && boxList.length
      ? boxList.map((b) => ({ l: b.l - 26, t: b.t - 26, r: b.r + 26, b: b.b + 26 }))
      : null;
  }

  return { mount, onResize, setMode, playBoot, focusNode, setProtectedZones, counts, get clusters() { return clusters; } };
})();
