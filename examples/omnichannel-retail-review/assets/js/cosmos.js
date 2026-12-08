/* CineVeritas 3D perspective hierarchy galaxy — clean-room phyllotaxis relaxation & canvas stage (MIT) */
(function () {
  'use strict';

  const STAGE_W = 1920;
  const STAGE_H = 1080;
  const FULL_TURN = Math.PI * 2;
  const PHYLLOTAXIS_ANGLE = Math.PI * (3 - Math.sqrt(5));
  const DISK_RADIUS_PX = 640;
  const FOCAL_DEPTH = 2.75;
  const INNER_TRACK_RADII = [0.30, 0.52, 0.72, 0.90, 1.06, 1.22];
  const OUTER_TRACK_RADII = [1.46, 1.84];
  const BASE_ORBIT_SPEED = 0.0042;
  const OVERVIEW_SCALE = 1.09;
  const OVERVIEW_PITCH = 1.14;
  const VIEW_MARGIN = 120;

  const BEACON_SWATCHES = [
    '#34d399', '#60a5fa', '#c084fc', '#fbbf24',
    '#2dd4bf', '#fb7185', '#a3e635', '#e2e8f0', '#fb923c'
  ];

  const CAMERA_PRESETS = {
    home: { anchorX: 0.652, anchorY: 0.548, scale: OVERVIEW_SCALE, pitch: OVERVIEW_PITCH, leftVeil: 1, emblem: 1, pills: 1, rate: 1.0, alpha: 1.0 },
    chapter: { anchorX: 0.695, anchorY: 0.495, scale: 2.10, pitch: 1.25, leftVeil: 1, emblem: 1, pills: 0, rate: 1.9, alpha: 0.58 },
    finale: { anchorX: 0.50, anchorY: 0.425, scale: 1.03, pitch: 1.21, leftVeil: 0, emblem: 1, pills: 0, rate: 1.45, alpha: 0.82 },
    dim: { anchorX: 0.50, anchorY: 0.50, scale: 1.48, pitch: 1.09, leftVeil: 0, emblem: 0, pills: 0, rate: 0.55, alpha: 0.18 },
    off: { anchorX: 0.50, anchorY: 0.50, scale: 1.48, pitch: 1.09, leftVeil: 0, emblem: 0, pills: 0, rate: 0.0, alpha: 0.0 }
  };

  const counts = { l1: 0, l2: 0, l3: 0, leaf: 0, leafTotal: 0, unassigned: 0 };
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  const clampVal = (v, lo = 0, hi = 1) => Math.max(lo, Math.min(hi, v));
  const lerpVal = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = (t) => 1 - (1 - t) ** 3;
  const easeInOutCubic = (t) => (t < 0.5 ? 4 * t ** 3 : 1 - (-2 * t + 2) ** 3 / 2);
  const hermiteStep = (t) => t * t * (3 - 2 * t);
  const starlightRgba = (alpha) => `rgba(236,242,248,${clampVal(alpha).toFixed(3)})`;

  // Mulberry32 deterministic PRNG (clean-room standard public-domain generator)
  function createMulberryRng(seedValue) {
    let state = (seedValue >>> 0) || 0x43562026;
    return function () {
      state = (state + 0x6d2b79f5) >>> 0;
      let z = Math.imul(state ^ (state >>> 15), 1 | state);
      z ^= z + Math.imul(z ^ (z >>> 7), 61 | z);
      return ((z ^ (z >>> 14)) >>> 0) / 4294967296;
    };
  }

  function isInstantMode() {
    return reducedMotion.matches || Boolean(window.Animator?.isInstant);
  }

  function positiveInt(raw) {
    const num = Number(raw);
    return Number.isSafeInteger(num) && num > 0 ? num : 0;
  }

  function hexToRgbTuple(hex) {
    if (!/^#[\da-f]{6}$/i.test(hex)) return [45, 212, 143];
    const bits = Number.parseInt(hex.slice(1), 16);
    return [(bits >> 16) & 255, (bits >> 8) & 255, bits & 255];
  }

  // Precomputed full-canvas starfield
  const STARFIELD = (function () {
    const rng = createMulberryRng(0x20260711);
    const points = [];
    for (let i = 0; i < 1520; i++) {
      const theta = rng() * FULL_TURN;
      const dist = Math.sqrt(0.06 + rng() * 12.2);
      points.push({
        dx: Math.cos(theta) * dist,
        dy: Math.sin(theta) * dist * 0.82,
        sz: 0.58 + 1.02 * rng(),
        lum: 0.26 + 0.68 * rng(),
        phase: rng() * FULL_TURN
      });
    }
    return points;
  })();

  function estimateCloudSpan(leafCount) {
    return 0.0046 + 0.0027 * Math.sqrt(Math.max(1, leafCount));
  }

  function estimatePillWidthPx(label) {
    let width = 38;
    const text = String(label ?? '');
    for (let i = 0; i < text.length; i++) {
      const code = text.charCodeAt(i);
      if (code > 255) width += 15.4;
      else if (code >= 65 && code <= 90) width += 9.4;
      else if (code === 32) width += 4.5;
      else width += 8.0;
    }
    return width;
  }

  // Clean-room screen-isotropic force-relaxation layout around an elliptical hub
  function relaxSatellitesAroundHub(radii, hubRx, gap, hubRy, yAspect = 1) {
    const count = radii.length;
    const ry0 = hubRy == null ? hubRx : hubRy;
    if (!count) return { slots: [], outerSpan: Math.min(hubRx, ry0) };

    const sortedOrder = radii.map((_, idx) => idx).sort((a, b) => radii[b] - radii[a]);
    const nodes = new Array(count);
    const sHubRx = hubRx;
    const sHubRy = ry0 * yAspect;
    const diskToScreen = 0.5 * (1 + yAspect);

    sortedOrder.forEach((origIdx, rank) => {
      const r = radii[origIdx];
      const sr = r * diskToScreen;
      const angle = rank * PHYLLOTAXIS_ANGLE + 0.52;
      nodes[origIdx] = {
        sx: Math.cos(angle) * (sHubRx + sr + gap * diskToScreen + 0.011 * Math.sqrt(rank)),
        sy: Math.sin(angle) * (sHubRy + sr + gap * diskToScreen + 0.011 * Math.sqrt(rank)),
        r,
        sr,
        weight: r * r + 1e-6
      };
    });

    for (let iter = 0; iter < 42; iter++) {
      // 1. Pull gently toward hub & balance area-weighted centroid in screen-isotropic coordinates
      let sumWx = 0;
      let sumWy = 0;
      let sumW = 0;
      for (let i = 0; i < count; i++) {
        const ni = nodes[i];
        ni.sx *= 0.987;
        ni.sy *= 0.987;
        sumWx += ni.sx * ni.weight;
        sumWy += ni.sy * ni.weight;
        sumW += ni.weight;
      }
      if (sumW > 0 && count > 1) {
        const cxShift = (sumWx / sumW) * 0.22;
        const cyShift = (sumWy / sumW) * 0.22;
        for (let i = 0; i < count; i++) {
          nodes[i].sx -= cxShift;
          nodes[i].sy -= cyShift;
        }
      }

      // 2. Pairwise non-overlap repulsion checked in disk space, applied isotropically on screen
      for (let i = 0; i < count; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < count; j++) {
          const b = nodes[j];
          const dx = b.sx - a.sx;
          const dy = b.sy - a.sy;
          const diskDist = Math.hypot(dx, dy / yAspect);
          const minSep = a.r + b.r + gap;
          if (diskDist < minSep) {
            let sDist = Math.hypot(dx, dy);
            let ux;
            let uy;
            if (sDist < 1e-6) {
              const fallbackAng = (i + j + 1) * PHYLLOTAXIS_ANGLE;
              ux = Math.cos(fallbackAng);
              uy = Math.sin(fallbackAng);
              sDist = 1;
            } else {
              ux = dx / sDist;
              uy = dy / sDist;
            }
            const overlap = (minSep - diskDist) * diskToScreen;
            const totalW = a.weight + b.weight;
            const shareA = b.weight / totalW;
            const shareB = a.weight / totalW;
            a.sx -= ux * overlap * shareA;
            a.sy -= uy * overlap * shareA;
            b.sx += ux * overlap * shareB;
            b.sy += uy * overlap * shareB;
          }
        }
      }

      // 3. Enforce central capsule clearance in screen coordinates
      for (let i = 0; i < count; i++) {
        const n = nodes[i];
        const rx = sHubRx + n.sr + gap * diskToScreen;
        const ry = sHubRy + n.sr + gap * diskToScreen;
        const norm = Math.hypot(n.sx / rx, n.sy / ry);
        if (norm < 1) {
          if (norm < 1e-5) {
            const ang = i * PHYLLOTAXIS_ANGLE + 0.52;
            n.sx = Math.cos(ang) * rx;
            n.sy = Math.sin(ang) * ry;
          } else {
            const scaleOut = 1 / norm;
            n.sx *= scaleOut;
            n.sy *= scaleOut;
          }
        }
      }
    }

    let outerSpan = Math.min(hubRx, ry0);
    const slots = nodes.map((n) => {
      const diskX = n.sx;
      const diskY = n.sy / yAspect;
      const rho = Math.hypot(diskX, diskY);
      const phi = Math.atan2(diskY, diskX);
      outerSpan = Math.max(outerSpan, rho + n.r);
      return { x: diskX, y: diskY, r: n.r, rho, phi };
    });
    return { slots, outerSpan };
  }

  // Procedural 3-arc orbital placement keeping capsules clear of left cover copy and right viewport edge
  function computeOrbitalAnchors(groupCount) {
    if (groupCount <= 0) return [];
    if (groupCount === 1) return [{ trackRadius: 0.72, angleDeg: 330 }];
    if (groupCount === 2) return [{ trackRadius: 0.84, angleDeg: 58 }, { trackRadius: 0.84, angleDeg: 304 }];

    const spanArc = (count, radius, startDeg, endDeg, singleDeg) =>
      Array.from({ length: count }, (_, idx) => ({
        trackRadius: radius,
        angleDeg: (count === 1 ? singleDeg : startDeg + ((endDeg - startDeg) * idx) / (count - 1)) % 360
      }));

    const lowerTotal = Math.ceil(groupCount / 3);
    const upperTotal = Math.floor((groupCount + 1) / 3);
    const innerTotal = groupCount - lowerTotal - upperTotal;

    const lowerArc = spanArc(lowerTotal, 0.88, lowerTotal > 2 ? 48 : 50, lowerTotal > 2 ? 148 : 118, 108);
    const upperArc = spanArc(upperTotal, 0.86, upperTotal > 2 ? 278 : 274, 316, 304);
    const innerArc = innerTotal === 1
      ? [{ trackRadius: 0.54, angleDeg: groupCount <= 4 ? 198 : 352 }]
      : innerTotal === 2
        ? [{ trackRadius: 0.54, angleDeg: 352 }, { trackRadius: 0.56, angleDeg: 244 }]
        : spanArc(innerTotal, 0.54, 186, 354, 352);

    const merged = [];
    const maxLen = Math.max(lowerArc.length, upperArc.length, innerArc.length);
    for (let i = 0; i < maxLen; i++) {
      if (i < lowerArc.length) merged.push(lowerArc[i]);
      if (i < innerArc.length) merged.push(innerArc[i]);
      if (i < upperArc.length) merged.push(upperArc[i]);
    }
    return merged.slice(0, groupCount);
  }

  // Clean-room multi-lobe radial Gaussian cosmic veil (GPU canvas gradients, zero hash-noise formulas)
  function createCosmicVeilTextures() {
    const buildLayer = (seedSalt) => {
      const size = 256;
      const tex = document.createElement('canvas');
      tex.width = tex.height = size;
      const ctx = tex.getContext('2d');
      if (!ctx) return null;
      const rng = createMulberryRng(0x9e3779b9 ^ (seedSalt * 0x85ebca6b));
      const half = size * 0.5;

      for (let i = 0; i < 26; i++) {
        const ang = rng() * FULL_TURN;
        const dist = (0.14 + 0.58 * Math.sqrt(rng())) * half;
        const lx = half + Math.cos(ang) * dist;
        const ly = half + Math.sin(ang) * dist;
        const radius = (0.16 + 0.30 * rng()) * half;
        const peak = 0.055 + 0.085 * rng();
        const grad = ctx.createRadialGradient(lx, ly, 0, lx, ly, radius);
        grad.addColorStop(0, `rgba(244,248,255,${peak.toFixed(3)})`);
        grad.addColorStop(0.5, `rgba(226,236,250,${(peak * 0.42).toFixed(3)})`);
        grad.addColorStop(1, 'rgba(226,236,250,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(lx, ly, radius, 0, FULL_TURN);
        ctx.fill();
      }

      // Soft dark dust rifts for organic depth
      ctx.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < 7; i++) {
        const ang = rng() * FULL_TURN;
        const dist = (0.18 + 0.45 * rng()) * half;
        const lx = half + Math.cos(ang) * dist;
        const ly = half + Math.sin(ang) * dist;
        const radius = (0.12 + 0.22 * rng()) * half;
        const cut = ctx.createRadialGradient(lx, ly, 0, lx, ly, radius);
        cut.addColorStop(0, 'rgba(0,0,0,0.42)');
        cut.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = cut;
        ctx.beginPath();
        ctx.arc(lx, ly, radius, 0, FULL_TURN);
        ctx.fill();
      }
      ctx.globalCompositeOperation = 'source-over';
      return tex;
    };
    return [buildLayer(1), buildLayer(2)].filter(Boolean);
  }

  function computeAmbientDrift(seedIndex) {
    const idx = Math.abs(Math.trunc(Number(seedIndex) || 0));
    const phase = idx * PHYLLOTAXIS_ANGLE;
    return {
      anchorX: 0.50 + 0.11 * Math.sin(phase),
      anchorY: 0.50 + 0.065 * Math.cos(phase * 1.3),
      scale: 1.46 + 0.34 * (0.5 + 0.5 * Math.sin(phase * 0.7 + 1.1))
    };
  }

  const runtime = {
    hostEl: null,
    pillHost: null,
    backCanvas: null,
    frontCanvas: null,
    emblemCanvas: null,
    emblemCtx: null,
    emblemText: '',
    emblemColor: '#16c47f',
    backCtx: null,
    frontCtx: null,
    emblemController: null,
    cleanupHandlers: null,
    clusters: [],
    midNodes: [],
    subNodes: [],
    outerDrifters: [],
    leafCloud: null,
    pulseRipples: [],
    veilLayers: null,
    veilBuffer: null,
    veilCtx: null,
    protectedBoxes: [],
    sceneMode: 'off',
    focusedIdx: -1,
    pillHoverIdx: -1,
    kbdFocusIdx: -1,
    hoveredClusterIdx: -1,
    hoverBlend: 0,
    driftSeed: 0,
    elapsedSec: 0,
    lastFrameMs: 0,
    introClock: 9,
    labelReveal: 1,
    emblemReveal: 1,
    rafId: 0,
    stageScale: 1,
    pixelRatio: 1,
    cursorPos: null,
    pointerYaw: 0,
    pointerPitch: 0,
    parallaxX: 0,
    parallaxY: 0,
    motionFactor: 1,
    orbitalSpin: 0,
    pulseBudget: 0,
    camera: { anchorX: 0.652, anchorY: 0.548, scale: OVERVIEW_SCALE, pitch: OVERVIEW_PITCH, leftVeil: 1, emblem: 1, pills: 1, panX: 0, panY: 0 },
    cameraTween: null,
    accentRgb: [45, 212, 143],
    accentHex: '#2dd48f',
    levelLabels: [],
    entityUnit: ''
  };

  const spokeBatches = [0, 1].map(() => Array.from({ length: 12 }, () => []));
  const dotBatches = [0, 1].map(() => Array.from({ length: 12 }, () => []));
  const ringBatches = [[], []];
  const highlightedRings = [];
  const highlightedPrimitives = [];
  const starBatches = Array.from({ length: 5 }, () => []);

  function accentTintRgba(alpha) {
    const [r, g, b] = runtime.accentRgb;
    return `rgba(${r},${g},${b},${clampVal(alpha).toFixed(3)})`;
  }

  function blendAccentInk(blendWeight, alpha) {
    const [ar, ag, ab] = runtime.accentRgb;
    const r = Math.round(lerpVal(236, ar, blendWeight));
    const g = Math.round(lerpVal(242, ag, blendWeight));
    const b = Math.round(lerpVal(248, ab, blendWeight));
    return `rgba(${r},${g},${b},${clampVal(alpha).toFixed(3)})`;
  }

  function textClearanceFactor(x, y, minFloor = 0.28, featherPx = 32) {
    const boxes = runtime.protectedBoxes;
    if (!boxes.length) return 1;
    let nearest = Infinity;
    for (let i = 0; i < boxes.length; i++) {
      const box = boxes[i];
      nearest = Math.min(nearest, Math.max(box.l - x, x - box.r, box.t - y, y - box.b, 0));
    }
    return clampVal(nearest / featherPx, minFloor, 1);
  }

  function normalizeLegacyTree(rawNodes) {
    return (Array.isArray(rawNodes) ? rawNodes : []).map((node) => {
      const children = normalizeLegacyTree(node?.children);
      const childSum = children.reduce((acc, c) => acc + c.count, 0);
      const explicit = positiveInt(node?.count ?? node?.weight ?? node?.p);
      const count = Math.max(1, explicit || childSum || 1);
      const own = node?.own != null ? positiveInt(node.own) : Math.max(0, count - childSum);
      return {
        name: String(node?.name ?? ''),
        count,
        own,
        headline: node?.headline ? String(node.headline) : '',
        detail: node?.detail ? String(node.detail) : '',
        children
      };
    });
  }

  function defaultStarterTree() {
    const rng = createMulberryRng(0x20260901);
    return ['North America', 'EMEA', 'APAC', 'Enterprise Cloud', 'Digital Direct', 'Partner Ecosystem'].map((title, idx) => {
      const mids = Array.from({ length: 3 }, (_, mIdx) => {
        const subs = Array.from({ length: 3 }, (__, sIdx) => {
          const c = Math.round(14 + rng() * 18);
          return { name: `Pod ${mIdx + 1}.${sIdx + 1}`, count: c, own: c, children: [] };
        });
        const mSum = subs.reduce((a, s) => a + s.count, 0);
        return { name: `Region ${mIdx + 1}`, count: mSum, own: 0, children: subs };
      });
      const total = mids.reduce((a, m) => a + m.count, 0) + (5 - Math.min(5, idx)) * 6;
      return { name: title, count: total, own: Math.max(0, total - mids.reduce((a, m) => a + m.count, 0)), headline: '', detail: '', children: mids };
    });
  }

  function assembleHierarchy(rawRecords, unassignedTotal) {
    const rootRecords = normalizeLegacyTree(rawRecords);
    const rng = createMulberryRng(0x517cc1b7);
    runtime.clusters = [];
    runtime.midNodes = [];
    runtime.subNodes = [];
    runtime.outerDrifters = [];
    runtime.pulseRipples = [];
    counts.l1 = counts.l2 = counts.l3 = counts.leaf = counts.leafTotal = 0;
    counts.unassigned = unassignedTotal;

    const isTrueOneToOne = Boolean(window.DECK_DATA?.galaxy);
    const rawLeafSum = rootRecords.reduce((acc, r) => acc + Math.max(1, positiveInt(r.count)), 0);
    const visualScale = !isTrueOneToOne && rawLeafSum > 3000 ? 2800 / rawLeafSum : 1;
    const visualLeaves = (n) => {
      if (n <= 0) return 0;
      if (isTrueOneToOne) return n;
      const scaled = visualScale < 1 ? Math.max(6, Math.round(n * visualScale)) : n;
      // Softly compress ultra-dense legacy pods (>28 entities) into crisp 16-30 speck dendrite rosettes
      return scaled <= 28 ? scaled : Math.min(34, Math.round(22 + 2.1 * Math.sqrt(scaled - 22)));
    };

    const anchors = computeOrbitalAnchors(rootRecords.length);
    const leafBuilder = { parentIdx: [], parentKind: [], clusterIdx: [], normR: [], angle: [], span: [], lum: [], radius: [] };

    function populateLeafRing(parentKind, parentIdx, clusterIdx, totalLeaves, innerSpan, outerSpan, phaseShift) {
      for (let i = 0; i < totalLeaves; i++) {
        const u = Math.sqrt((i + 0.5) / totalLeaves);
        leafBuilder.parentKind.push(parentKind);
        leafBuilder.parentIdx.push(parentIdx);
        leafBuilder.clusterIdx.push(clusterIdx);
        leafBuilder.normR.push(u);
        leafBuilder.angle.push(i * PHYLLOTAXIS_ANGLE + phaseShift);
        leafBuilder.span.push(innerSpan + (outerSpan - innerSpan) * u);
        leafBuilder.lum.push(0.36 + 0.36 * rng());
        leafBuilder.radius.push(1.08 + 0.52 * rng());
      }
    }

    rootRecords.forEach((record, clusterIdx) => {
      const anchor = anchors[clusterIdx] || { trackRadius: 0.78, angleDeg: (clusterIdx * 53) % 360 };
      const swatch = clusterIdx === 0 ? runtime.accentHex : BEACON_SWATCHES[clusterIdx % BEACON_SWATCHES.length];
      const groupCount = Math.max(1, positiveInt(record.count));
      const directOwn = positiveInt(record.own);
      const midChildren = Array.isArray(record.children) && record.children.length
        ? record.children.slice().sort((a, b) => positiveInt(b.count) - positiveInt(a.count))
        : [{ name: record.name, count: groupCount, own: groupCount, children: [] }];

      const midLayouts = midChildren.map((midSrc) => {
        const subChildren = (Array.isArray(midSrc.children) ? midSrc.children : [])
          .slice()
          .sort((a, b) => positiveInt(b.count) - positiveInt(a.count));
        const subSum = subChildren.reduce((acc, item) => acc + positiveInt(item.count), 0);
        const midResidual = Math.max(0, positiveInt(midSrc.count) - subSum);
        const visResidual = visualLeaves(midResidual);
        const innerClearance = visResidual > 0 ? estimateCloudSpan(visResidual) + 0.012 : 0.023;
        const packedSubs = subChildren.length
          ? relaxSatellitesAroundHub(subChildren.map((s) => estimateCloudSpan(visualLeaves(positiveInt(s.count)))), innerClearance, 0.009, innerClearance, Math.cos(OVERVIEW_PITCH))
          : { slots: [], outerSpan: innerClearance };
        return {
          source: midSrc,
          subs: subChildren,
          residual: midResidual,
          visResidual,
          packedSubs,
          totalSpan: Math.max(innerClearance, packedSubs.outerSpan)
        };
      });

      const theta0 = (anchor.angleDeg * Math.PI) / 180;
      const cosOverview = Math.cos(OVERVIEW_PITCH);
      const perspSample = FOCAL_DEPTH / (FOCAL_DEPTH + Math.sin(theta0) * anchor.trackRadius * Math.sin(OVERVIEW_PITCH));
      const pixelUnit = DISK_RADIUS_PX * OVERVIEW_SCALE * perspSample;
      const pillPixelW = estimatePillWidthPx(record.name);
      const hubRx = (pillPixelW * 0.5 + 10) / pixelUnit;
      const hubRy = 22 / (pixelUnit * cosOverview);
      const packedMids = relaxSatellitesAroundHub(midLayouts.map((m) => m.totalSpan), hubRx * 1.04, 0.022, hubRy * 1.12, cosOverview);

      const cluster = {
        name: String(record.name ?? ''),
        headline: String(record.headline ?? ''),
        detail: String(record.detail ?? ''),
        color: swatch,
        count: groupCount,
        own: directOwn,
        midList: [],
        subTotal: 0,
        pill: null,
        pillOpacity: 0,
        orbitRadius: anchor.trackRadius,
        orbitAngle: theta0,
        clusterSpan: packedMids.outerSpan,
        depthLayer: 1.18 - (clusterIdx / Math.max(1, rootRecords.length - 1)) * 0.78,
        diskX: 0, diskY: 0, screenX: 0, screenY: 0,
        screenRx: 0, screenRy: 0, persp: 1,
        parallaxDx: 0, parallaxDy: 0,
        revealGain: 1, hoverGain: 0, dimWeight: 1, compositeGain: 1, expandGain: 1,
        isForeground: 0
      };

      midLayouts.forEach((planItem, midOrder) => {
        const slot = packedMids.slots[midOrder];
        const midGlobalIdx = runtime.midNodes.length;
        const midCount = Math.max(1, positiveInt(planItem.source.count));
        const visMid = Math.max(1, visualLeaves(midCount));
        const midNode = {
          clusterIdx,
          name: String(planItem.source.name ?? ''),
          count: midCount,
          rho: slot.rho,
          phi: slot.phi,
          baseDotR: 2.6 + 0.29 * Math.sqrt(visMid),
          spinSpeed: (midOrder % 2 ? 1 : -1) * (0.028 + 0.036 * rng()),
          spinAngle: 0,
          diskX: 0, diskY: 0, x: 0, y: 0, persp: 1, r: 3, alpha: 0, visible: false,
          subIndices: []
        };
        runtime.midNodes.push(midNode);
        cluster.midList.push(midNode);

        if (planItem.visResidual > 0) {
          populateLeafRing(1, midGlobalIdx, clusterIdx, planItem.visResidual, 0.006, estimateCloudSpan(planItem.visResidual), midOrder * 0.9);
        }

        planItem.subs.forEach((subSrc, subOrder) => {
          const subSlot = planItem.packedSubs.slots[subOrder];
          const subGlobalIdx = runtime.subNodes.length;
          const subCount = Math.max(1, positiveInt(subSrc.count));
          const visSub = Math.max(1, visualLeaves(subCount));
          runtime.subNodes.push({
            clusterIdx,
            parentMidIdx: midGlobalIdx,
            name: String(subSrc.name ?? ''),
            count: subCount,
            rho: subSlot.rho,
            phi: subSlot.phi,
            baseDotR: 1.7 + 0.18 * Math.sqrt(visSub),
            diskX: 0, diskY: 0, x: 0, y: 0, persp: 1, r: 2, alpha: 0, visible: false
          });
          midNode.subIndices.push(subGlobalIdx);
          populateLeafRing(0, subGlobalIdx, clusterIdx, visSub, 0.0048, estimateCloudSpan(visSub), midOrder + subOrder * 0.7);
        });

        cluster.subTotal += planItem.subs.length;
        counts.l2 += 1;
        counts.l3 += planItem.subs.length;
      });

      counts.l1 += 1;
      counts.leaf += groupCount;
      counts.leafTotal += groupCount;
      runtime.clusters.push(cluster);
    });

    const totalLeafDots = leafBuilder.parentIdx.length;
    runtime.leafCloud = {
      total: totalLeafDots,
      parentKind: Uint8Array.from(leafBuilder.parentKind),
      parentIdx: Int32Array.from(leafBuilder.parentIdx),
      clusterIdx: Uint8Array.from(leafBuilder.clusterIdx),
      normR: Float32Array.from(leafBuilder.normR),
      angle: Float32Array.from(leafBuilder.angle),
      span: Float32Array.from(leafBuilder.span),
      lum: Float32Array.from(leafBuilder.lum),
      radius: Float32Array.from(leafBuilder.radius),
      screenX: new Float32Array(totalLeafDots),
      screenY: new Float32Array(totalLeafDots)
    };

    const outerChoices = [0.74, 1.06, 1.06, 1.22, 1.22, 1.46];
    for (let i = 0; i < unassignedTotal; i++) {
      const baseTrack = outerChoices[Math.floor(rng() * outerChoices.length)];
      runtime.outerDrifters.push({
        orbitRadius: baseTrack + (rng() - 0.5) * 0.022,
        orbitAngle: rng() * FULL_TURN,
        lum: 0.34 + 0.40 * rng(),
        radius: 1.25 + 0.88 * rng()
      });
    }
  }

  function computeCameraTarget() {
    const preset = CAMERA_PRESETS[runtime.sceneMode] || CAMERA_PRESETS.dim;
    const cam = {
      anchorX: preset.anchorX,
      anchorY: preset.anchorY,
      scale: preset.scale,
      pitch: preset.pitch,
      leftVeil: preset.leftVeil,
      emblem: preset.emblem,
      pills: preset.pills,
      panX: 0,
      panY: 0
    };
    if (runtime.sceneMode === 'dim') {
      const drift = computeAmbientDrift(runtime.driftSeed);
      cam.anchorX = drift.anchorX;
      cam.anchorY = drift.anchorY;
      cam.scale = drift.scale;
    }
    if (runtime.focusedIdx >= 0 && preset.pills && runtime.clusters[runtime.focusedIdx]) {
      const target = runtime.clusters[runtime.focusedIdx];
      const ang = target.orbitAngle + 0.032 * runtime.pointerYaw;
      const dx = Math.cos(ang) * target.orbitRadius;
      const dy = Math.sin(ang) * target.orbitRadius;
      cam.pitch = 1.01;
      const persp = FOCAL_DEPTH / (FOCAL_DEPTH + dy * Math.sin(cam.pitch));
      cam.scale = clampVal(530 / (target.clusterSpan * DISK_RADIUS_PX * persp), preset.scale * 1.55, 6.8);
      cam.panX = 0.652 * STAGE_W - cam.anchorX * STAGE_W - dx * DISK_RADIUS_PX * cam.scale * persp;
      cam.panY = 0.50 * STAGE_H - cam.anchorY * STAGE_H - dy * Math.cos(cam.pitch) * DISK_RADIUS_PX * cam.scale * persp;
      cam.emblem = 0;
    }
    return cam;
  }

  function startCameraTransition(durationSec = 1.1) {
    if (isInstantMode()) {
      runtime.cameraTween = null;
      Object.assign(runtime.camera, computeCameraTarget());
      return;
    }
    runtime.cameraTween = {
      from: { ...runtime.camera },
      startAt: runtime.elapsedSec,
      duration: Math.max(0.18, durationSec)
    };
  }

  function enqueueSpoke(layer, x1, y1, x2, y2, alpha) {
    if (alpha <= 0.01) return;
    const bucket = Math.min(11, Math.floor(clampVal(alpha / 0.40) * 12));
    spokeBatches[layer][bucket].push(x1, y1, x2, y2);
  }

  function enqueueDot(layer, x, y, r, alpha) {
    if (alpha <= 0.01) return;
    const bucket = Math.min(11, Math.floor(clampVal(alpha) * 12));
    dotBatches[layer][bucket].push(x, y, r);
  }

  function renderCosmicVeil(diskScalePx, centerX, centerY, cosPitch, parallaxUnit, masterAlpha) {
    if (!runtime.veilLayers || !runtime.veilLayers.length || !runtime.veilCtx || !runtime.backCtx) return;
    const bufW = Math.max(64, Math.ceil(runtime.backCanvas.width / 4));
    const bufH = Math.max(36, Math.ceil(runtime.backCanvas.height / 4));
    if (runtime.veilBuffer.width !== bufW || runtime.veilBuffer.height !== bufH) {
      runtime.veilBuffer.width = bufW;
      runtime.veilBuffer.height = bufH;
    }
    const vCtx = runtime.veilCtx;
    const scaleFactor = bufW / STAGE_W;
    const extent = diskScalePx * 1.88;
    const t = runtime.elapsedSec;

    vCtx.setTransform(scaleFactor, 0, 0, scaleFactor, 0, 0);
    vCtx.globalCompositeOperation = 'source-over';
    vCtx.globalAlpha = 1;
    vCtx.clearRect(0, 0, STAGE_W, STAGE_H);
    vCtx.translate(centerX - runtime.parallaxX * parallaxUnit * 0.14, centerY - runtime.parallaxY * parallaxUnit * 0.10);
    vCtx.scale(1, cosPitch);

    runtime.veilLayers.forEach((layerTex, idx) => {
      vCtx.save();
      vCtx.globalAlpha = 0.58 + 0.22 * Math.sin(0.17 * t + 2.6 * idx);
      vCtx.rotate((idx ? -1 : 1) * (0.028 * t + 0.16 * Math.sin(t * 0.14 + 1.8 * idx)) + 1.9 * idx);
      const breathe = 1 + 0.05 * Math.sin(0.19 * t + idx);
      vCtx.scale(breathe, breathe);
      vCtx.drawImage(layerTex, -extent, -extent, extent * 2, extent * 2);
      vCtx.restore();
    });

    const radialMask = vCtx.createRadialGradient(0, 0, 0, 0, 0, extent);
    radialMask.addColorStop(0, 'rgba(0,0,0,0.16)');
    radialMask.addColorStop(0.26, 'rgba(0,0,0,0.74)');
    radialMask.addColorStop(0.50, 'rgba(0,0,0,1)');
    radialMask.addColorStop(0.84, 'rgba(0,0,0,0.66)');
    radialMask.addColorStop(1, 'rgba(0,0,0,0)');
    vCtx.globalCompositeOperation = 'destination-in';
    vCtx.globalAlpha = 1;
    vCtx.fillStyle = radialMask;
    vCtx.fillRect(-extent, -extent, extent * 2, extent * 2);

    runtime.backCtx.save();
    runtime.backCtx.setTransform(1, 0, 0, 1, 0, 0);
    runtime.backCtx.globalAlpha = masterAlpha * 0.11;
    runtime.backCtx.drawImage(runtime.veilBuffer, 0, 0, runtime.backCanvas.width, runtime.backCanvas.height);
    runtime.backCtx.restore();
  }

  function renderFrame(dtSec, staticSnapshot) {
    runtime.elapsedSec += dtSec;
    const preset = CAMERA_PRESETS[runtime.sceneMode] || CAMERA_PRESETS.dim;
    const nowSec = runtime.elapsedSec;
    const goalCam = computeCameraTarget();

    if (runtime.cameraTween && !staticSnapshot) {
      const progress = clampVal((nowSec - runtime.cameraTween.startAt) / runtime.cameraTween.duration);
      const eased = easeInOutCubic(progress);
      for (const key of Object.keys(goalCam)) {
        runtime.camera[key] = lerpVal(runtime.cameraTween.from[key], goalCam[key], eased);
      }
      if (progress >= 1) runtime.cameraTween = null;
    } else {
      runtime.cameraTween = null;
      Object.assign(runtime.camera, goalCam);
    }

    runtime.introClock = staticSnapshot ? 9 : Math.min(9, runtime.introClock + dtSec);
    if (runtime.introClock > 0.44) runtime.labelReveal = staticSnapshot ? 1 : Math.min(1, runtime.labelReveal + dtSec / 0.85);
    if (runtime.labelReveal > 0) runtime.emblemReveal = staticSnapshot ? 1 : Math.min(1, runtime.emblemReveal + dtSec / 0.85);
    const ringProgress = (idx) => easeOutCubic(clampVal((runtime.introClock - 0.09 * idx) / 0.78));
    const labelsEased = easeOutCubic(runtime.labelReveal);

    const directHover = runtime.pillHoverIdx >= 0 ? runtime.pillHoverIdx : runtime.kbdFocusIdx >= 0 ? runtime.kbdFocusIdx : -1;
    const targetMotion = runtime.focusedIdx >= 0 ? 0 : directHover >= 0 ? 0.6 : 1;
    runtime.motionFactor = staticSnapshot ? targetMotion : lerpVal(runtime.motionFactor, targetMotion, Math.min(1, 2 * dtSec));

    const interactive = runtime.sceneMode !== 'dim' && runtime.sceneMode !== 'off' && !staticSnapshot;
    const cursor = interactive ? runtime.cursorPos : null;
    const normCursorX = cursor ? (cursor.x / STAGE_W - 0.5) * 2 : 0;
    const normCursorY = cursor ? (cursor.y / STAGE_H - 0.5) * 2 : 0;
    runtime.pointerYaw += (normCursorX * runtime.motionFactor - runtime.pointerYaw) * 0.05;
    runtime.pointerPitch += (normCursorY * runtime.motionFactor - runtime.pointerPitch) * 0.05;
    const parallaxDamp = runtime.focusedIdx >= 0 ? 0.4 : 1;
    runtime.parallaxX += (normCursorX * parallaxDamp - runtime.parallaxX) * 0.06;
    runtime.parallaxY += (normCursorY * parallaxDamp - runtime.parallaxY) * 0.06;

    const parallaxUnit = 2.15;
    const cam = runtime.camera;
    const pitch = cam.pitch + 0.015 * runtime.pointerPitch;
    const cosPitch = Math.cos(pitch);
    const sinPitch = Math.sin(pitch);
    const diskScalePx = DISK_RADIUS_PX * cam.scale;
    const centerX = cam.anchorX * STAGE_W + cam.panX;
    const centerY = cam.anchorY * STAGE_H + cam.panY;
    const shiftX = (depth) => -runtime.parallaxX * parallaxUnit * depth;
    const shiftY = (depth) => -runtime.parallaxY * parallaxUnit * depth * 0.7;
    const zoomRatio = cam.scale / OVERVIEW_SCALE;
    const scaleBoost = 1 + (zoomRatio - 1) * 0.3;

    const { backCtx, frontCtx } = runtime;
    if (!backCtx || !frontCtx) return;
    backCtx.setTransform(runtime.pixelRatio, 0, 0, runtime.pixelRatio, 0, 0);
    frontCtx.setTransform(runtime.pixelRatio, 0, 0, runtime.pixelRatio, 0, 0);
    backCtx.clearRect(0, 0, STAGE_W, STAGE_H);
    frontCtx.clearRect(0, 0, STAGE_W, STAGE_H);
    if (preset.alpha <= 0.001) return;

    const masterAlpha = ringProgress(0) * preset.alpha;
    backCtx.globalAlpha = masterAlpha;
    frontCtx.globalAlpha = masterAlpha;

    // 1. Core ambient halo, cosmic veil, and background starfield
    const coreHalo = backCtx.createRadialGradient(centerX, centerY, 0, centerX, centerY, 1.1 * diskScalePx);
    coreHalo.addColorStop(0, starlightRgba(0.055));
    coreHalo.addColorStop(1, starlightRgba(0));
    backCtx.fillStyle = coreHalo;
    backCtx.fillRect(0, 0, STAGE_W, STAGE_H);
    renderCosmicVeil(diskScalePx, centerX, centerY, cosPitch, parallaxUnit, masterAlpha);

    const starScale = Math.sqrt(cam.scale);
    const starOriginX = centerX + shiftX(0.3);
    const starOriginY = centerY + shiftY(0.3);
    for (let i = 0; i < 5; i++) starBatches[i].length = 0;
    for (let i = 0; i < STARFIELD.length; i++) {
      const star = STARFIELD[i];
      const sx = starOriginX + star.dx * DISK_RADIUS_PX * starScale;
      const sy = starOriginY + star.dy * DISK_RADIUS_PX * starScale;
      if (sx < -2 || sy < -2 || sx > STAGE_W + 2 || sy > STAGE_H + 2) continue;
      const twinkle = star.lum * (0.8 + 0.2 * Math.sin(0.8 * nowSec + star.phase)) * textClearanceFactor(sx, sy, 0.28);
      starBatches[Math.min(4, Math.floor(5 * twinkle))].push(sx - star.sz * 0.5, sy - star.sz * 0.5, star.sz);
    }
    starBatches.forEach((batch, tierIdx) => {
      if (!batch.length) return;
      backCtx.fillStyle = starlightRgba(((tierIdx + 0.5) / 5) * 0.42 * preset.alpha);
      backCtx.beginPath();
      for (let i = 0; i < batch.length; i += 3) backCtx.rect(batch[i], batch[i + 1], batch[i + 2], batch[i + 2]);
      backCtx.fill();
    });

    // 2. Perspective orbital tracks
    function traceOrbitalTrack(trackR, depth, segments, drawnSegments) {
      const ox = shiftX(depth);
      const oy = shiftY(depth);
      let prevX = 0;
      let prevY = 0;
      let penDown = false;
      backCtx.beginPath();
      for (let s = 0; s <= drawnSegments; s++) {
        const ang = Math.PI * 0.5 + (s / segments) * FULL_TURN;
        const dx = Math.cos(ang) * trackR;
        const dy = Math.sin(ang) * trackR;
        const persp = FOCAL_DEPTH / (FOCAL_DEPTH + dy * sinPitch);
        const px = centerX + dx * diskScalePx * persp + ox;
        const py = centerY + dy * cosPitch * diskScalePx * persp + oy;
        if (s > 0) {
          const outLeft = prevX < -VIEW_MARGIN && px < -VIEW_MARGIN;
          const outRight = prevX > STAGE_W + VIEW_MARGIN && px > STAGE_W + VIEW_MARGIN;
          const outTop = prevY < -VIEW_MARGIN && py < -VIEW_MARGIN;
          const outBottom = prevY > STAGE_H + VIEW_MARGIN && py > STAGE_H + VIEW_MARGIN;
          if (outLeft || outRight || outTop || outBottom) {
            penDown = false;
          } else {
            if (!penDown) backCtx.moveTo(prevX, prevY);
            backCtx.lineTo(px, py);
            penDown = true;
          }
        }
        prevX = px;
        prevY = py;
      }
      backCtx.stroke();
    }

    backCtx.lineWidth = 1;
    backCtx.strokeStyle = starlightRgba(0.095 * preset.alpha);
    INNER_TRACK_RADII.forEach((r, idx) => traceOrbitalTrack(r, 0.5 + 0.24 * idx, 96, Math.round(96 * ringProgress(idx))));
    OUTER_TRACK_RADII.forEach((r, idx) => {
      backCtx.strokeStyle = starlightRgba(0.072 * (1 - 0.28 * idx) * preset.alpha);
      traceOrbitalTrack(r, 1.24 + 0.24 * idx, 128, Math.round(128 * ringProgress(INNER_TRACK_RADII.length + idx)));
    });

    // 3. Emblem floor reflection glow
    const emblemStrength = cam.emblem * runtime.emblemReveal * (2 - runtime.emblemReveal) * preset.alpha;
    if (emblemStrength > 0.01) {
      backCtx.save();
      backCtx.translate(centerX + shiftX(1.2), centerY + 0.03 * diskScalePx + shiftY(1.2));
      backCtx.scale(1, cosPitch * 1.24);
      const floorGlow = backCtx.createRadialGradient(0, 0, 0, 0, 0, 0.50 * diskScalePx);
      floorGlow.addColorStop(0, accentTintRgba(0.28 * emblemStrength));
      floorGlow.addColorStop(0.46, accentTintRgba(0.09 * emblemStrength));
      floorGlow.addColorStop(1, accentTintRgba(0));
      backCtx.fillStyle = floorGlow;
      backCtx.beginPath();
      backCtx.arc(0, 0, 0.50 * diskScalePx, 0, FULL_TURN);
      backCtx.fill();
      backCtx.restore();
    }

    // 4. Advance & project L1 clusters, L2 ringed nodes, L3 solid nodes, and leaf entities
    if (!staticSnapshot) runtime.orbitalSpin += dtSec * runtime.motionFactor * 0.6 * Math.max(preset.rate, 0.4);
    let hoverIdx = directHover;
    if (cursor && preset.pills && hoverIdx < 0 && runtime.focusedIdx < 0) {
      for (let i = 0; i < runtime.clusters.length; i++) {
        const cl = runtime.clusters[i];
        const ex = (cursor.x - cl.screenX) / Math.max(18, cl.screenRx + 12);
        const ey = (cursor.y - cl.screenY) / Math.max(18, cl.screenRy + 12);
        if (ex * ex + ey * ey <= 1 && textClearanceFactor(cursor.x, cursor.y, 0) > 0.5) {
          hoverIdx = i;
          break;
        }
      }
    }
    runtime.hoveredClusterIdx = hoverIdx;
    runtime.hoverBlend = staticSnapshot
      ? (hoverIdx >= 0 ? 1 : 0)
      : runtime.hoverBlend + ((hoverIdx >= 0 ? 1 : 0) - runtime.hoverBlend) * Math.min(1, 14 * dtSec);

    highlightedPrimitives.length = 0;
    highlightedRings.length = 0;
    ringBatches[0].length = 0;
    ringBatches[1].length = 0;

    for (let i = 0; i < runtime.clusters.length; i++) {
      const cl = runtime.clusters[i];
      if (!staticSnapshot) cl.orbitAngle += BASE_ORBIT_SPEED * runtime.motionFactor * preset.rate * dtSec;
      const ang = cl.orbitAngle + 0.032 * runtime.pointerYaw;
      cl.diskX = Math.cos(ang) * cl.orbitRadius;
      cl.diskY = Math.sin(ang) * cl.orbitRadius;
      cl.persp = FOCAL_DEPTH / (FOCAL_DEPTH + cl.diskY * sinPitch);
      cl.parallaxDx = shiftX(cl.depthLayer);
      cl.parallaxDy = shiftY(cl.depthLayer);
      cl.screenX = centerX + cl.diskX * diskScalePx * cl.persp + cl.parallaxDx;
      cl.screenY = centerY + cl.diskY * cosPitch * diskScalePx * cl.persp + cl.parallaxDy;
      cl.screenRx = cl.clusterSpan * diskScalePx * cl.persp;
      cl.screenRy = cl.screenRx * cosPitch;
      cl.isForeground = cl.diskY > 0 ? 1 : 0;
      cl.revealGain = easeOutCubic(clampVal(runtime.labelReveal * 1.9 - i * 0.1));
      cl.hoverGain = staticSnapshot
        ? (hoverIdx === i ? 1 : 0)
        : cl.hoverGain + ((hoverIdx === i ? 1 : 0) - cl.hoverGain) * Math.min(1, 14 * dtSec);
      const targetDim = runtime.focusedIdx >= 0 && runtime.focusedIdx !== i && preset.pills ? 0.20 : 1;
      cl.dimWeight = staticSnapshot ? targetDim : cl.dimWeight + (targetDim - cl.dimWeight) * Math.min(1, 4 * dtSec);
      cl.compositeGain = cl.revealGain * cl.dimWeight * (1 - 0.25 * runtime.hoverBlend * (1 - cl.hoverGain)) * preset.alpha;
      cl.expandGain = 0.3 + 0.7 * cl.revealGain;
    }

    const depthShade = (persp) => clampVal((persp - 0.72) / 0.58, 0.56, 1);

    function projectDiskNode(node, diskX, diskY, parentCluster) {
      const persp = FOCAL_DEPTH / (FOCAL_DEPTH + diskY * sinPitch);
      const px = centerX + diskX * diskScalePx * persp + parentCluster.parallaxDx;
      const py = centerY + diskY * cosPitch * diskScalePx * persp + parentCluster.parallaxDy;
      node.diskX = diskX;
      node.diskY = diskY;
      node.x = px;
      node.y = py;
      node.persp = persp;
      node.visible = px > -30 && px < STAGE_W + 30 && py > -30 && py < STAGE_H + 30;
    }

    for (let i = 0; i < runtime.midNodes.length; i++) {
      const mid = runtime.midNodes[i];
      const cl = runtime.clusters[mid.clusterIdx];
      const ang = mid.phi;
      const span = mid.rho * cl.expandGain;
      projectDiskNode(mid, cl.diskX + Math.cos(ang) * span, cl.diskY + Math.sin(ang) * span, cl);
      mid.spinAngle = runtime.orbitalSpin * mid.spinSpeed;
      if (!mid.visible || cl.compositeGain < 0.01) {
        mid.alpha = 0;
        continue;
      }
      const shade = depthShade(mid.persp);
      const clear = textClearanceFactor(mid.x, mid.y, 0.28);
      mid.alpha = 0.95 * shade * clear * cl.compositeGain;
      mid.r = Math.max(2.2, mid.baseDotR * mid.persp * scaleBoost);
      const spokeAlpha = 0.27 * shade * clear * cl.compositeGain;
      if (cl.hoverGain > 0.01) {
        highlightedPrimitives.push(
          cl.isForeground, cl.screenX, cl.screenY, mid.x, mid.y,
          spokeAlpha + (0.56 - spokeAlpha) * cl.hoverGain, mid.r,
          mid.alpha + (1 - mid.alpha) * cl.hoverGain, cl.hoverGain
        );
        if (cl.dimWeight > 0.6) highlightedRings.push(cl.isForeground, mid.x, mid.y, mid.r + 3.4, cl.hoverGain);
      } else {
        enqueueSpoke(cl.isForeground, cl.screenX, cl.screenY, mid.x, mid.y, spokeAlpha);
        enqueueDot(cl.isForeground, mid.x, mid.y, mid.r, mid.alpha);
        if (cl.dimWeight > 0.6) ringBatches[cl.isForeground].push(mid.x, mid.y, mid.r + 3.2);
      }
    }

    for (let i = 0; i < runtime.subNodes.length; i++) {
      const sub = runtime.subNodes[i];
      const cl = runtime.clusters[sub.clusterIdx];
      const parentMid = runtime.midNodes[sub.parentMidIdx];
      const ang = sub.phi + parentMid.spinAngle;
      const span = sub.rho * cl.expandGain;
      projectDiskNode(sub, parentMid.diskX + Math.cos(ang) * span, parentMid.diskY + Math.sin(ang) * span, cl);
      if (!sub.visible || cl.compositeGain < 0.01) {
        sub.alpha = 0;
        continue;
      }
      const shade = depthShade(sub.persp);
      const clear = textClearanceFactor(sub.x, sub.y, 0.28);
      sub.alpha = 0.85 * shade * clear * cl.compositeGain;
      sub.r = Math.max(1.8, sub.baseDotR * sub.persp * scaleBoost);
      const spokeAlpha = 0.22 * shade * clear * cl.compositeGain;
      if (cl.hoverGain > 0.01) {
        highlightedPrimitives.push(
          cl.isForeground, parentMid.x, parentMid.y, sub.x, sub.y,
          spokeAlpha + (0.48 - spokeAlpha) * cl.hoverGain, sub.r,
          sub.alpha + (0.98 - sub.alpha) * cl.hoverGain, cl.hoverGain
        );
      } else {
        enqueueSpoke(cl.isForeground, parentMid.x, parentMid.y, sub.x, sub.y, spokeAlpha);
        enqueueDot(cl.isForeground, sub.x, sub.y, sub.r, sub.alpha);
      }
    }

    const leaves = runtime.leafCloud;
    const dotBoost = Math.sqrt(scaleBoost);
    if (leaves && leaves.total > 0) {
      const outX = leaves.screenX;
      const outY = leaves.screenY;
      for (let i = 0; i < leaves.total; i++) {
        const cl = runtime.clusters[leaves.clusterIdx[i]];
        const hostNode = leaves.parentKind[i] ? runtime.midNodes[leaves.parentIdx[i]] : runtime.subNodes[leaves.parentIdx[i]];
        const normR = leaves.normR[i];
        const ang = leaves.angle[i] + runtime.orbitalSpin * (0.13 / (0.42 + normR));
        const span = leaves.span[i] * cl.expandGain;
        const diskX = hostNode.diskX + Math.cos(ang) * span;
        const diskY = hostNode.diskY + Math.sin(ang) * span;
        const persp = FOCAL_DEPTH / (FOCAL_DEPTH + diskY * sinPitch);
        const px = centerX + diskX * diskScalePx * persp + cl.parallaxDx;
        const py = centerY + diskY * cosPitch * diskScalePx * persp + cl.parallaxDy;
        outX[i] = px;
        outY[i] = py;
        if (px < -10 || px > STAGE_W + 10 || py < -10 || py > STAGE_H + 10 || cl.compositeGain < 0.01) continue;
        const vis = depthShade(persp) * textClearanceFactor(px, py, 0.28) * cl.compositeGain;
        const alpha = (leaves.lum[i] + 0.30 * cl.hoverGain) * vis;
        const r = Math.max(1.08, leaves.radius[i] * Math.sqrt(persp) * dotBoost);
        if (cl.hoverGain > 0.01) {
          highlightedPrimitives.push(
            cl.isForeground, hostNode.x, hostNode.y, px, py,
            0.10 * vis + 0.20 * cl.hoverGain, r, alpha, cl.hoverGain
          );
        } else {
          enqueueSpoke(cl.isForeground, hostNode.x, hostNode.y, px, py, 0.10 * vis);
          enqueueDot(cl.isForeground, px, py, r, alpha);
        }
      }
    }

    for (let i = 0; i < runtime.outerDrifters.length; i++) {
      const drifter = runtime.outerDrifters[i];
      if (!staticSnapshot) drifter.orbitAngle += BASE_ORBIT_SPEED * runtime.motionFactor * preset.rate * dtSec;
      const ang = drifter.orbitAngle + 0.032 * runtime.pointerYaw;
      const dx = Math.cos(ang) * drifter.orbitRadius;
      const dy = Math.sin(ang) * drifter.orbitRadius;
      const persp = FOCAL_DEPTH / (FOCAL_DEPTH + dy * sinPitch);
      const px = centerX + dx * diskScalePx * persp + shiftX(0.6);
      const py = centerY + dy * cosPitch * diskScalePx * persp + shiftY(0.6);
      if (px < -10 || px > STAGE_W + 10 || py < -10 || py > STAGE_H + 10) continue;
      const alpha = drifter.lum * depthShade(persp) * textClearanceFactor(px, py, 0.28) * labelsEased * preset.alpha * (runtime.focusedIdx >= 0 ? 0.36 : 1);
      enqueueDot(dy > 0 ? 1 : 0, px, py, Math.max(1.2, drifter.radius * persp * scaleBoost), alpha);
    }

    // Flush batched geometry across background (0) and foreground (1) canvases
    [backCtx, frontCtx].forEach((ctx, layerIdx) => {
      ctx.lineWidth = 0.62 + 0.24 * clampVal(zoomRatio - 1);
      spokeBatches[layerIdx].forEach((batch, bIdx) => {
        if (!batch.length) return;
        ctx.strokeStyle = starlightRgba(((bIdx + 0.5) / 12) * 0.40);
        ctx.beginPath();
        for (let i = 0; i < batch.length; i += 4) {
          ctx.moveTo(batch[i], batch[i + 1]);
          ctx.lineTo(batch[i + 2], batch[i + 3]);
        }
        ctx.stroke();
        batch.length = 0;
      });
      dotBatches[layerIdx].forEach((batch, bIdx) => {
        if (!batch.length) return;
        ctx.fillStyle = starlightRgba((bIdx + 0.5) / 12);
        ctx.beginPath();
        for (let i = 0; i < batch.length; i += 3) {
          ctx.moveTo(batch[i] + batch[i + 2], batch[i + 1]);
          ctx.arc(batch[i], batch[i + 1], batch[i + 2], 0, FULL_TURN);
        }
        ctx.fill();
        batch.length = 0;
      });
      const rings = ringBatches[layerIdx];
      if (rings.length) {
        ctx.strokeStyle = starlightRgba(0.32 * labelsEased * preset.alpha);
        ctx.lineWidth = 0.95;
        ctx.beginPath();
        for (let i = 0; i < rings.length; i += 3) {
          ctx.moveTo(rings[i] + rings[i + 2], rings[i + 1]);
          ctx.arc(rings[i], rings[i + 1], rings[i + 2], 0, FULL_TURN);
        }
        ctx.stroke();
      }
    });

    for (let i = 0; i < highlightedPrimitives.length; i += 9) {
      const ctx = highlightedPrimitives[i] ? frontCtx : backCtx;
      const gain = highlightedPrimitives[i + 8];
      ctx.lineWidth = 0.98;
      ctx.strokeStyle = blendAccentInk(gain, highlightedPrimitives[i + 5]);
      ctx.beginPath();
      ctx.moveTo(highlightedPrimitives[i + 1], highlightedPrimitives[i + 2]);
      ctx.lineTo(highlightedPrimitives[i + 3], highlightedPrimitives[i + 4]);
      ctx.stroke();
      ctx.fillStyle = blendAccentInk(gain, highlightedPrimitives[i + 7]);
      ctx.beginPath();
      ctx.arc(highlightedPrimitives[i + 3], highlightedPrimitives[i + 4], highlightedPrimitives[i + 6], 0, FULL_TURN);
      ctx.fill();
    }
    for (let i = 0; i < highlightedRings.length; i += 5) {
      const ctx = highlightedRings[i] ? frontCtx : backCtx;
      ctx.lineWidth = 1.15;
      ctx.strokeStyle = blendAccentInk(highlightedRings[i + 4], 0.72);
      ctx.beginPath();
      ctx.arc(highlightedRings[i + 1], highlightedRings[i + 2], highlightedRings[i + 3], 0, FULL_TURN);
      ctx.stroke();
    }

    // 5. Subtle live entity activity ripples
    if (!staticSnapshot && runtime.labelReveal >= 1 && leaves && leaves.total > 0) {
      runtime.pulseBudget += (runtime.sceneMode === 'dim' ? 4 : 10) * dtSec * Math.max(runtime.motionFactor, 0.25);
      while (runtime.pulseBudget >= 1) {
        runtime.pulseBudget -= 1;
        let leafIdx = Math.floor(Math.random() * leaves.total);
        if (runtime.focusedIdx >= 0 && preset.pills && leaves.clusterIdx[leafIdx] !== runtime.focusedIdx) {
          leafIdx = Math.floor(Math.random() * leaves.total);
        }
        runtime.pulseRipples.push({ leafIdx, startAt: nowSec });
        if (runtime.pulseRipples.length > 54) runtime.pulseRipples.shift();
      }
    }
    for (let k = runtime.pulseRipples.length - 1; k >= 0; k--) {
      const ripple = runtime.pulseRipples[k];
      const age = (nowSec - ripple.startAt) / 1.1;
      if (age >= 1 || !leaves || ripple.leafIdx >= leaves.total) {
        runtime.pulseRipples.splice(k, 1);
        continue;
      }
      const cl = runtime.clusters[leaves.clusterIdx[ripple.leafIdx]];
      const px = leaves.screenX[ripple.leafIdx];
      const py = leaves.screenY[ripple.leafIdx];
      const clear = textClearanceFactor(px, py, 0.1) * cl.compositeGain;
      if (clear < 0.02) continue;
      const ctx = cl.isForeground ? frontCtx : backCtx;
      if (age < 0.3) {
        ctx.fillStyle = accentTintRgba((1 - age / 0.3) * 0.74 * clear);
        ctx.beginPath();
        ctx.arc(px, py, 2.8, 0, FULL_TURN);
        ctx.fill();
      }
      ctx.strokeStyle = accentTintRgba((1 - age) * 0.66 * clear);
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.arc(px, py, 2 + 13 * easeOutCubic(age), 0, FULL_TURN);
      ctx.stroke();
    }

    // 6. Zoomed-in inline mid/sub labels with dark pill scrims and density-aware placement
    const focusLabelGain = runtime.focusedIdx >= 0 && preset.pills ? clampVal((zoomRatio - 1.25) / 0.5) : 0;
    if (focusLabelGain > 0.01 && runtime.clusters[runtime.focusedIdx]) {
      const cl = runtime.clusters[runtime.focusedIdx];
      const pillW = cl.pill?.offsetWidth || 160;
      const occupiedRects = [[cl.screenX - pillW * 0.5 - 10, cl.screenY - 24, cl.screenX + pillW * 0.5 + 10, cl.screenY + 24]];
      const subItems = [];
      cl.midList.forEach((m) => {
        occupiedRects.push([m.x - m.r - 6, m.y - m.r - 6, m.x + m.r + 6, m.y + m.r + 6]);
        m.subIndices.forEach((subIdx) => {
          const sNode = runtime.subNodes[subIdx];
          subItems.push(sNode);
          occupiedRects.push([sNode.x - sNode.r - 4, sNode.y - sNode.r - 4, sNode.x + sNode.r + 4, sNode.y + sNode.r + 4]);
        });
      });
      const intersectsOccupied = (rect) => occupiedRects.some(
        (other) => rect[0] < other[2] && rect[2] > other[0] && rect[1] < other[3] && rect[3] > other[1]
      );
      const countLeavesInside = (rect) => {
        if (!leaves || !leaves.total) return 0;
        let count = 0;
        for (let i = 0; i < leaves.total; i++) {
          if (leaves.clusterIdx[i] !== runtime.focusedIdx) continue;
          const lx = leaves.screenX[i];
          const ly = leaves.screenY[i];
          if (lx >= rect[0] && lx <= rect[2] && ly >= rect[1] && ly <= rect[3]) count += 1;
        }
        return count;
      };

      frontCtx.textBaseline = 'middle';
      const placeInlineTag = (node, refX, refY, titleText, countText, fontPx, fontWeight, baseAlpha, isMidTier) => {
        if (!node.visible || node.x < 0.28 * STAGE_W) return;
        frontCtx.font = `${fontWeight} ${fontPx}px system-ui, -apple-system, sans-serif`;
        const wTitle = frontCtx.measureText(titleText).width;
        const wCount = countText ? frontCtx.measureText(' ' + countText).width : 0;
        const totalW = wTitle + wCount;
        const padX = isMidTier ? 8 : 6;
        const padY = isMidTier ? 4 : 3;
        const halfH = fontPx * 0.58 + padY;
        const offset = node.r + (isMidTier ? 11 : 8);
        const outwardRight = node.x >= refX;
        const outwardDown = node.y >= refY;
        const candidateAnchors = [
          outwardRight ? [node.x + offset + padX, node.y] : [node.x - offset - padX - totalW, node.y],
          outwardRight ? [node.x - offset - padX - totalW, node.y] : [node.x + offset + padX, node.y],
          outwardDown ? [node.x - totalW * 0.5, node.y + offset + halfH] : [node.x - totalW * 0.5, node.y - offset - halfH],
          outwardDown ? [node.x - totalW * 0.5, node.y - offset - halfH] : [node.x - totalW * 0.5, node.y + offset + halfH]
        ];

        let chosen = null;
        let bestPenalty = Infinity;
        for (let ci = 0; ci < candidateAnchors.length; ci++) {
          const [tx, ty] = candidateAnchors[ci];
          const rect = [tx - padX, ty - halfH, tx + totalW + padX, ty + halfH];
          if (rect[0] < 0.30 * STAGE_W || rect[2] > STAGE_W - 22 || rect[1] < 22 || rect[3] > STAGE_H - 108) continue;
          if (intersectsOccupied(rect)) continue;
          const penalty = countLeavesInside(rect) * 4 + ci * 3;
          if (penalty < bestPenalty) {
            bestPenalty = penalty;
            chosen = { tx, ty, rect };
            if (penalty === 0) break;
          }
        }
        if (!chosen) return;
        occupiedRects.push(chosen.rect);
        const alpha = baseAlpha * focusLabelGain * textClearanceFactor(chosen.tx, chosen.ty, 0);
        if (alpha <= 0.02) return;

        const [x0, y0, x1, y1] = chosen.rect;
        const cornerR = Math.min(8, (y1 - y0) * 0.5);
        frontCtx.fillStyle = `rgba(5, 8, 12, ${(0.80 * clampVal(alpha * 1.15)).toFixed(3)})`;
        frontCtx.beginPath();
        if (frontCtx.roundRect) frontCtx.roundRect(x0, y0, x1 - x0, y1 - y0, cornerR);
        else frontCtx.rect(x0, y0, x1 - x0, y1 - y0);
        frontCtx.fill();
        if (isMidTier) {
          frontCtx.strokeStyle = starlightRgba(0.14 * alpha);
          frontCtx.lineWidth = 1;
          frontCtx.stroke();
        }
        frontCtx.textAlign = 'left';
        frontCtx.fillStyle = starlightRgba(alpha);
        frontCtx.fillText(titleText, chosen.tx, chosen.ty);
        if (countText) {
          frontCtx.fillStyle = starlightRgba(alpha * 0.64);
          frontCtx.fillText(' ' + countText, chosen.tx + wTitle, chosen.ty);
        }
      };

      cl.midList.forEach((m) => placeInlineTag(m, cl.screenX, cl.screenY, m.name, String(m.count), 18, 600, 0.96, true));
      subItems.sort((a, b) => b.count - a.count).forEach((sNode) => {
        const parentMid = runtime.midNodes[sNode.parentMidIdx] || cl;
        if (sNode.count >= 3) {
          placeInlineTag(sNode, parentMid.x ?? cl.screenX, parentMid.y ?? cl.screenY, sNode.name, String(sNode.count), 13.5, 450, 0.78, false);
        }
      });
    }

    // 7. Progressive left-edge veil so orbital tracks overlap gently behind cover copy
    if (cam.leftVeil > 0.01) {
      [backCtx, frontCtx].forEach((ctx) => {
        const veil = ctx.createLinearGradient(0, 0, 0.42 * STAGE_W, 0);
        veil.addColorStop(0, 'rgba(0,0,0,0.92)');
        veil.addColorStop(0.22, 'rgba(0,0,0,0.52)');
        veil.addColorStop(0.46, 'rgba(0,0,0,0.26)');
        veil.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.save();
        ctx.globalAlpha = cam.leftVeil;
        ctx.globalCompositeOperation = 'destination-out';
        ctx.fillStyle = veil;
        ctx.fillRect(0, 0, 0.42 * STAGE_W, STAGE_H);
        ctx.restore();
      });
    }

    // 8. Update interactive L1 capsule buttons
    const showPills = Boolean(preset.pills) && cam.pills > 0.02 && runtime.labelReveal > 0.02;
    if (runtime.pillHost) runtime.pillHost.classList.toggle('is-active', showPills);
    for (let i = 0; i < runtime.clusters.length; i++) {
      const cl = runtime.clusters[i];
      if (!cl.pill) continue;
      cl.pill.hidden = !showPills;
      let targetOpacity = 0;
      if (showPills && cl.screenX > -40 && cl.screenX < STAGE_W + 40 && cl.screenY > -20 && cl.screenY < STAGE_H + 20) {
        targetOpacity = cam.pills * cl.revealGain * hermiteStep(clampVal((cl.screenX - 0.17 * STAGE_W) / (0.20 * STAGE_W))) * textClearanceFactor(cl.screenX, cl.screenY, 0, 38);
        if (runtime.focusedIdx >= 0) targetOpacity *= runtime.focusedIdx === i ? 1 : 0;
        else if (hoverIdx >= 0 && hoverIdx !== i) targetOpacity *= 0.74;
      }
      if (cl.pill.matches(':focus-visible')) targetOpacity = Math.max(targetOpacity, 0.92);
      cl.pillOpacity = staticSnapshot || Math.abs(targetOpacity - cl.pillOpacity) < 0.01
        ? targetOpacity
        : cl.pillOpacity + (targetOpacity - cl.pillOpacity) * Math.min(1, 12 * dtSec);
      cl.pill.style.opacity = cl.pillOpacity.toFixed(3);
      cl.pill.style.pointerEvents = cl.pillOpacity > 0.35 ? 'auto' : 'none';
      if (cl.pillOpacity > 0) {
        const halfPill = (cl.pill.offsetWidth || 140) * 0.5 + 18;
        const clampedPx = clampVal(cl.screenX, halfPill, STAGE_W - halfPill);
        cl.pill.style.transform = `translate3d(${Math.round(clampedPx * 2) / 2}px, ${Math.round(cl.screenY * 2) / 2}px, 0) translate(-50%, -50%)`;
      }
      cl.pill.classList.toggle('is-hot', cl.hoverGain > 0.5 || runtime.focusedIdx === i);
    }

    // 9. Render extruded 3D SVG brand emblem (or 2.5D extruded text emblem) between back and front canvases
    if (runtime.emblemCanvas) {
      if (runtime.emblemController) {
        const visibleBrand = Boolean(emblemStrength > 0.01 && runtime.sceneMode !== 'dim' && runtime.sceneMode !== 'off');
        runtime.emblemCanvas.style.visibility = visibleBrand ? 'visible' : 'hidden';
        runtime.emblemController.render({
          x: centerX + shiftX(1.4),
          y: centerY - 0.06 * diskScalePx + shiftY(1.4),
          width: Math.max(180, Math.min(460, 0.44 * diskScalePx)),
          opacity: visibleBrand ? emblemStrength : 0,
          time: staticSnapshot ? 0 : nowSec,
          pointerX: staticSnapshot ? 0 : normCursorX,
          pointerY: staticSnapshot ? 0 : normCursorY,
          still: staticSnapshot
        });
      } else if (runtime.emblemText && runtime.emblemCtx) {
        const visibleText = Boolean(emblemStrength > 0.01 && runtime.sceneMode !== 'dim' && runtime.sceneMode !== 'off');
        runtime.emblemCanvas.style.visibility = visibleText ? 'visible' : 'hidden';
        runtime.emblemCanvas.style.opacity = visibleText ? emblemStrength.toFixed(3) : '0';
        if (visibleText) {
          const cw = 640;
          const ch = 320;
          if (runtime.emblemCanvas.width !== cw) {
            runtime.emblemCanvas.width = cw;
            runtime.emblemCanvas.height = ch;
          }
          const boxW = Math.max(220, Math.min(540, 0.56 * diskScalePx));
          const boxH = boxW * 0.5;
          const ex = centerX + shiftX(1.4);
          const ey = centerY - 0.04 * diskScalePx + shiftY(1.4);
          runtime.emblemCanvas.style.width = boxW.toFixed(1) + 'px';
          runtime.emblemCanvas.style.height = boxH.toFixed(1) + 'px';
          runtime.emblemCanvas.style.transform = `translate(${(ex - boxW * 0.5).toFixed(1)}px,${(ey - boxH * 0.5).toFixed(1)}px)`;

          const eCtx = runtime.emblemCtx;
          eCtx.clearRect(0, 0, cw, ch);
          const swayX = staticSnapshot ? 2 : Math.sin(nowSec * 0.42) * 5.5 + normCursorX * 7.5;
          const swayY = staticSnapshot ? -1 : Math.cos(nowSec * 0.31) * 2.8 + normCursorY * 4.2;
          const text = runtime.emblemText;
          const fontSize = text.length <= 3 ? 168 : text.length <= 5 ? 124 : 92;
          eCtx.font = `800 ${fontSize}px "Bahnschrift", "DIN Alternate", "Segoe UI", system-ui, sans-serif`;
          eCtx.textAlign = 'center';
          eCtx.textBaseline = 'middle';

          const [ar, ag, ab] = runtime.accentRgb;
          for (let layer = 14; layer >= 1; layer--) {
            const t = 1 - layer / 14;
            const shade = 0.24 + 0.34 * t;
            eCtx.fillStyle = `rgba(${Math.round(ar * shade)},${Math.round(ag * shade)},${Math.round(ab * shade)},${(0.36 + 0.32 * t).toFixed(3)})`;
            eCtx.fillText(text, cw * 0.5 - (swayX * layer) / 14, ch * 0.5 + layer * 1.18 - (swayY * layer) / 14);
          }

          const faceGrad = eCtx.createLinearGradient(0, ch * 0.20, 0, ch * 0.80);
          faceGrad.addColorStop(0, '#ffffff');
          faceGrad.addColorStop(0.36, runtime.emblemColor || runtime.accentHex);
          faceGrad.addColorStop(1, accentTintRgba(0.92));
          eCtx.fillStyle = faceGrad;
          eCtx.fillText(text, cw * 0.5, ch * 0.5);
          eCtx.strokeStyle = 'rgba(255,255,255,0.42)';
          eCtx.lineWidth = 1.1;
          eCtx.strokeText(text, cw * 0.5, ch * 0.5);
        }
      } else {
        runtime.emblemCanvas.style.visibility = 'hidden';
      }
    }
  }

  function tickLoop(timestampMs) {
    runtime.rafId = 0;
    const dt = runtime.lastFrameMs ? Math.min(0.05, Math.max(0.001, (timestampMs - runtime.lastFrameMs) / 1000)) : 0.016;
    runtime.lastFrameMs = timestampMs;
    renderFrame(dt, false);
    scheduleNextFrame();
  }

  function scheduleNextFrame() {
    if (!runtime.hostEl || runtime.sceneMode === 'off' || isInstantMode() || document.hidden || runtime.rafId) return;
    runtime.rafId = window.requestAnimationFrame(tickLoop);
  }

  function stopLoop() {
    if (!runtime.rafId) return;
    window.cancelAnimationFrame(runtime.rafId);
    runtime.rafId = 0;
    runtime.lastFrameMs = 0;
  }

  function refreshImmediate() {
    if (!runtime.hostEl) return;
    if (runtime.sceneMode === 'off') {
      stopLoop();
      runtime.backCtx?.clearRect(0, 0, runtime.backCanvas.width, runtime.backCanvas.height);
      runtime.frontCtx?.clearRect(0, 0, runtime.frontCanvas.width, runtime.frontCanvas.height);
      if (runtime.emblemCanvas) runtime.emblemCanvas.style.visibility = 'hidden';
      if (runtime.pillHost) runtime.pillHost.classList.remove('is-active');
      return;
    }
    if (isInstantMode()) {
      stopLoop();
      renderFrame(0, true);
      return;
    }
    renderFrame(0.001, false);
    scheduleNextFrame();
  }

  function syncCanvasResolution() {
    if (!runtime.backCanvas || !runtime.frontCanvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const scale = clampVal(dpr * (runtime.stageScale || 1), 0.65, 2);
    if (Math.abs(scale - runtime.pixelRatio) < 0.04) return;
    runtime.pixelRatio = scale;
    const w = Math.round(STAGE_W * scale);
    const h = Math.round(STAGE_H * scale);
    runtime.backCanvas.width = w;
    runtime.backCanvas.height = h;
    runtime.frontCanvas.width = w;
    runtime.frontCanvas.height = h;
  }

  function syncPillAria() {
    const activeName = runtime.clusters[runtime.focusedIdx]?.name ?? '';
    if (runtime.hostEl) runtime.hostEl.dataset.galaxyFocus = activeName;
    runtime.clusters.forEach((cl, idx) => {
      if (!cl.pill) return;
      const selected = idx === runtime.focusedIdx;
      cl.pill.classList.toggle('is-selected', selected);
      cl.pill.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });
  }

  function buildCapsuleButtons() {
    if (!runtime.pillHost) return;
    runtime.pillHost.replaceChildren();
    const fmt = window.Animator?.formatNumber || ((n) => Number(n).toLocaleString('en-US'));
    runtime.clusters.forEach((cl, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cd-pill cd-galaxy-pill';
      btn.style.setProperty('--c', cl.color);

      const dot = document.createElement('i');
      dot.className = 'cd-pill-dot';
      dot.style.background = cl.color;
      dot.style.boxShadow = `0 0 8px ${cl.color}`;
      dot.setAttribute('aria-hidden', 'true');

      const title = document.createElement('span');
      title.className = 'cd-pill-name';
      title.textContent = cl.name;

      const pop = document.createElement('span');
      pop.className = 'cd-pill-pop';
      const popHead = document.createElement('strong');
      popHead.textContent = cl.headline || `${fmt(cl.count, 0)} ${runtime.entityUnit}`.trim();
      pop.appendChild(popHead);
      if (cl.detail) {
        pop.append(document.createElement('br'), document.createTextNode(cl.detail));
      } else {
        const tierSummary = [];
        if (runtime.levelLabels[1]) tierSummary.push(`${fmt(cl.midList.length, 0)} ${runtime.levelLabels[1]}`);
        if (runtime.levelLabels[2] && cl.subTotal) tierSummary.push(`${fmt(cl.subTotal, 0)} ${runtime.levelLabels[2]}`);
        if (tierSummary.length) pop.append(document.createElement('br'), document.createTextNode(tierSummary.join(' · ')));
      }

      btn.append(dot, title, pop);
      btn.addEventListener('pointerenter', () => { runtime.pillHoverIdx = idx; refreshImmediate(); });
      btn.addEventListener('pointerleave', () => { if (runtime.pillHoverIdx === idx) runtime.pillHoverIdx = -1; refreshImmediate(); });
      btn.addEventListener('focus', () => { runtime.kbdFocusIdx = idx; refreshImmediate(); });
      btn.addEventListener('blur', () => { if (runtime.kbdFocusIdx === idx) runtime.kbdFocusIdx = -1; refreshImmediate(); });
      btn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        focusNode(runtime.focusedIdx === idx ? -1 : idx, true);
      });
      cl.pill = btn;
      runtime.pillHost.appendChild(btn);
    });
    syncPillAria();
  }

  function toStageCoords(ev) {
    const stageEl = document.getElementById('cd-stage');
    const rect = (stageEl || runtime.hostEl).getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    return {
      x: ((ev.clientX - rect.left) / rect.width) * STAGE_W,
      y: ((ev.clientY - rect.top) / rect.height) * STAGE_H
    };
  }

  function attachStageEvents() {
    runtime.cleanupHandlers?.();
    const stageEl = document.getElementById('cd-stage') || window;
    const onPointerMove = (ev) => {
      if (runtime.sceneMode === 'off') return;
      runtime.cursorPos = toStageCoords(ev);
    };
    const onPointerLeave = () => { runtime.cursorPos = null; };
    const onStageClick = (ev) => {
      if (runtime.sceneMode !== 'home' || ev.defaultPrevented) return;
      if (ev.target.closest?.('button, a, input, select, textarea, #cd-chrome')) return;
      const pos = toStageCoords(ev);
      if (!pos || textClearanceFactor(pos.x, pos.y, 0) < 0.5) return;
      let hitIdx = -1;
      if (runtime.focusedIdx < 0) {
        for (let i = 0; i < runtime.clusters.length; i++) {
          const cl = runtime.clusters[i];
          const ex = (pos.x - cl.screenX) / Math.max(18, cl.screenRx + 12);
          const ey = (pos.y - cl.screenY) / Math.max(18, cl.screenRy + 12);
          if (ex * ex + ey * ey <= 1) {
            hitIdx = i;
            break;
          }
        }
      }
      if (hitIdx >= 0) focusNode(hitIdx, true);
      else if (runtime.focusedIdx >= 0) focusNode(-1, true);
    };
    const onKeyDown = (ev) => {
      if (ev.key === 'Escape' && runtime.sceneMode === 'home' && runtime.focusedIdx >= 0) {
        ev.preventDefault();
        focusNode(-1, true);
      }
    };
    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else refreshImmediate();
    };
    stageEl.addEventListener('pointermove', onPointerMove, { passive: true });
    stageEl.addEventListener('pointerleave', onPointerLeave, { passive: true });
    stageEl.addEventListener('click', onStageClick);
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('visibilitychange', onVisibility);
    reducedMotion.addEventListener?.('change', refreshImmediate);
    runtime.cleanupHandlers = () => {
      stageEl.removeEventListener('pointermove', onPointerMove);
      stageEl.removeEventListener('pointerleave', onPointerLeave);
      stageEl.removeEventListener('click', onStageClick);
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('visibilitychange', onVisibility);
      reducedMotion.removeEventListener?.('change', refreshImmediate);
    };
  }

  function syncThemeAccent() {
    const stageEl = document.getElementById('cd-stage');
    const style = stageEl && window.getComputedStyle ? window.getComputedStyle(stageEl) : null;
    const cssAccent = style ? style.getPropertyValue('--cd-accent').trim() : '';
    const cssEmblem = style ? style.getPropertyValue('--cd-emblem').trim() : '';
    const paletteHex = cssAccent || window.Animator?.PALETTE?.accent || '#2dd48f';
    runtime.accentHex = /^#[\da-f]{6}$/i.test(paletteHex) ? paletteHex : '#2dd48f';
    runtime.accentRgb = hexToRgbTuple(runtime.accentHex);
    runtime.emblemColor = /^#[\da-f]{6}$/i.test(cssEmblem) ? cssEmblem : runtime.accentHex;
    const cosmosCfg = window.DECK_DATA?.cosmos;
    if (cosmosCfg?.emblemColor && /^#[\da-f]{6}$/i.test(cosmosCfg.emblemColor)) {
      runtime.emblemColor = cosmosCfg.emblemColor;
    }
    runtime.emblemText = cosmosCfg?.emblem != null ? String(cosmosCfg.emblem).trim() : '';
    if (runtime.clusters.length) {
      runtime.clusters[0].color = runtime.accentHex;
      if (runtime.clusters[0].pill) {
        runtime.clusters[0].pill.style.setProperty('--c', runtime.accentHex);
        const dot = runtime.clusters[0].pill.querySelector('.cd-pill-dot');
        if (dot) {
          dot.style.background = runtime.accentHex;
          dot.style.boxShadow = `0 0 8px ${runtime.accentHex}`;
        }
      }
    }
  }

  let mountedHierarchyRef = null;

  function resolveStageConfig() {
    const galaxyMeta = window.DECK_DATA?.galaxy;
    const cosmosMeta = window.DECK_DATA?.cosmos;
    const rawHierarchy = window.DECK_EXTRA?.hierarchy;
    const hasHierarchy = Array.isArray(rawHierarchy) && rawHierarchy.length > 0;
    if (!galaxyMeta && !cosmosMeta && !hasHierarchy) return null;
    const tree = hasHierarchy ? rawHierarchy : (galaxyMeta ? [] : defaultStarterTree());
    const labels = galaxyMeta && Array.isArray(galaxyMeta.labels)
      ? galaxyMeta.labels.map(String)
      : [cosmosMeta?.l1Label || '', cosmosMeta?.l2Label || '', cosmosMeta?.l3Label || ''].map(String);
    const entityUnit = galaxyMeta
      ? String(galaxyMeta.entityLabel ?? '')
      : String(cosmosMeta?.leafLabel ?? '');
    return {
      galaxyMeta,
      tree,
      rawRef: rawHierarchy,
      labels,
      entityUnit,
      unassigned: galaxyMeta ? positiveInt(galaxyMeta.unassigned) : 0,
      brand: galaxyMeta?.brand || null
    };
  }

  function mount(stageHost, pillContainer) {
    const cosmosHost = stageHost || document.getElementById('cd-cosmos');
    const cfg = resolveStageConfig();
    if (!cfg || !cosmosHost) return;

    stopLoop();
    runtime.emblemController?.dispose?.();
    cosmosHost.replaceChildren();

    const makeCanvas = (id) => {
      const cv = document.createElement('canvas');
      cv.id = id;
      cv.setAttribute('aria-hidden', 'true');
      return cv;
    };
    runtime.hostEl = cosmosHost;
    runtime.pillHost = pillContainer || document.getElementById('cd-node-pills');
    runtime.backCanvas = makeCanvas('cd-cosmos-bg');
    runtime.emblemCanvas = makeCanvas('cd-cosmos-emblem');
    runtime.frontCanvas = makeCanvas('cd-cosmos-fg');
    cosmosHost.append(runtime.backCanvas, runtime.emblemCanvas, runtime.frontCanvas);

    runtime.backCtx = runtime.backCanvas.getContext('2d');
    runtime.frontCtx = runtime.frontCanvas.getContext('2d');
    runtime.pixelRatio = 0;
    runtime.levelLabels = cfg.labels;
    runtime.entityUnit = cfg.entityUnit;
    mountedHierarchyRef = cfg.rawRef;
    syncThemeAccent();

    if (!runtime.veilLayers) {
      runtime.veilLayers = createCosmicVeilTextures();
      runtime.veilBuffer = document.createElement('canvas');
      runtime.veilCtx = runtime.veilBuffer.getContext('2d');
    }

    const brandSpec = cfg.brand
      ? { ...cfg.brand, color: cfg.brand.color || runtime.accentHex }
      : null;
    runtime.emblemController = brandSpec && window.GalaxyBrand
      ? window.GalaxyBrand.mount(runtime.emblemCanvas, brandSpec)
      : null;
    if (!runtime.emblemController) {
      runtime.emblemCanvas.dataset.galaxyBrandMode = 'none';
      runtime.emblemCtx = runtime.emblemText ? runtime.emblemCanvas.getContext('2d') : null;
    } else {
      runtime.emblemCtx = null;
    }

    assembleHierarchy(cfg.tree, cfg.unassigned);
    buildCapsuleButtons();
    syncCanvasResolution();
    attachStageEvents();
    Object.assign(runtime.camera, computeCameraTarget());
    refreshImmediate();
  }

  function onResize(scaleValue) {
    if (Number.isFinite(scaleValue) && scaleValue > 0) runtime.stageScale = scaleValue;
    syncCanvasResolution();
    refreshImmediate();
  }

  function setMode(nextMode, optionsOrSeed = 0) {
    if (!Object.hasOwn(CAMERA_PRESETS, nextMode)) return;
    if (!runtime.hostEl || window.DECK_EXTRA?.hierarchy !== mountedHierarchyRef) {
      mount(runtime.hostEl, runtime.pillHost);
    } else {
      syncThemeAccent();
    }
    const prevMode = runtime.sceneMode;
    runtime.sceneMode = nextMode;
    const seedVal = typeof optionsOrSeed === 'object' && optionsOrSeed !== null
      ? optionsOrSeed.seedIdx
      : optionsOrSeed;
    const skipTransition = typeof optionsOrSeed === 'object' && optionsOrSeed !== null
      && Boolean(optionsOrSeed.instant || optionsOrSeed.skip);
    runtime.driftSeed = Number.isFinite(seedVal) ? seedVal : 0;
    const preset = CAMERA_PRESETS[nextMode];
    if (!preset.pills) {
      runtime.focusedIdx = -1;
      runtime.protectedBoxes = [];
    }
    if (!runtime.hostEl) return;
    runtime.hostEl.dataset.cosmosMode = nextMode;
    syncCanvasResolution();
    syncPillAria();
    if (skipTransition) {
      runtime.cameraTween = null;
      Object.assign(runtime.camera, computeCameraTarget());
    } else {
      startCameraTransition(prevMode === nextMode ? 0.9 : 1.32);
    }
    refreshImmediate();
  }

  function playBoot(skipIntro = false) {
    if (skipIntro || isInstantMode()) {
      runtime.introClock = 9;
      runtime.labelReveal = 1;
      runtime.emblemReveal = 1;
    } else {
      runtime.introClock = 0;
      runtime.labelReveal = 0;
      runtime.emblemReveal = 0;
    }
    refreshImmediate();
  }

  function focusNode(targetNameOrIdx, triggeredByUser = false) {
    if (triggeredByUser && runtime.sceneMode !== 'home') return;
    const resolvedIdx = typeof targetNameOrIdx === 'string'
      ? runtime.clusters.findIndex((cl) => cl.name === targetNameOrIdx)
      : targetNameOrIdx;
    const nextIdx = Number.isInteger(resolvedIdx) && resolvedIdx >= 0 && resolvedIdx < runtime.clusters.length ? resolvedIdx : -1;
    if (triggeredByUser) {
      window.PlayerEngine?.pauseAuto?.();
      window.dispatchEvent(new CustomEvent('cv:galaxy-focus', {
        detail: { index: nextIdx, name: runtime.clusters[nextIdx]?.name ?? null }
      }));
    }
    if (runtime.focusedIdx === nextIdx) {
      if (runtime.cameraTween && isInstantMode()) refreshImmediate();
      return;
    }
    runtime.focusedIdx = nextIdx;
    syncPillAria();
    if (runtime.sceneMode === 'home') startCameraTransition(nextIdx >= 0 ? 1.18 : 1.0);
    refreshImmediate();
  }

  function setProtectedZones(zoneList) {
    runtime.protectedBoxes = Array.isArray(zoneList)
      ? zoneList.filter((z) => z && [z.l, z.t, z.r, z.b].every(Number.isFinite) && z.r > z.l && z.b > z.t)
        .map((z) => ({ l: z.l - 22, t: z.t - 22, r: z.r + 22, b: z.b + 22 }))
      : [];
    refreshImmediate();
  }

  function colorOf(groupName) {
    return runtime.clusters.find((cl) => cl.name === groupName)?.color || null;
  }

  function hoverNode(targetNameOrIdx) {
    const resolvedIdx = typeof targetNameOrIdx === 'string'
      ? runtime.clusters.findIndex((cl) => cl.name === targetNameOrIdx)
      : targetNameOrIdx;
    runtime.pillHoverIdx = Number.isInteger(resolvedIdx) && resolvedIdx >= 0 && resolvedIdx < runtime.clusters.length ? resolvedIdx : -1;
    refreshImmediate();
  }

  window.OrbitalStage = { mount, onResize, setMode, playBoot, focusNode, hoverNode, setProtectedZones, colorOf, counts };
})();
