/* Cinematic Data Deck — Clean-Room Zero-Dependency Visualization Primitives (PlotKit)
 * License: MIT */
window.PlotKit = (function () {
  "use strict";
  const { PALETTE, CURVES, animate, formatNumber, make, makeSvg, reveal, ceilScale, clamp } = Animator;
  let seqId = 0;

  function escapeXml(raw) {
    return String(raw).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  }

  function renderLegendItems(entries) {
    return entries
      .map(function (entry) {
        return '<span class="cd-legend-item"><i style="background:' + entry.color + '"></i>' + escapeXml(entry.name) + "</span>";
      })
      .join("");
  }

  /* Slope-clamped Hermite cubic spline (prevents overshoot on step changes) */
  function buildSplinePath(coords) {
    const len = coords.length;
    if (len === 0) return "";
    if (len < 3) {
      return "M" + coords.map((pt) => pt[0].toFixed(1) + "," + pt[1].toFixed(1)).join("L");
    }
    const secants = [];
    const spans = [];
    for (let i = 0; i < len - 1; i++) {
      const dx = coords[i + 1][0] - coords[i][0] || 1;
      spans.push(dx);
      secants.push((coords[i + 1][1] - coords[i][1]) / dx);
    }
    const tangents = new Array(len);
    tangents[0] = secants[0];
    tangents[len - 1] = secants[len - 2];
    for (let i = 1; i < len - 1; i++) {
      if (secants[i - 1] * secants[i] <= 0) tangents[i] = 0;
      else tangents[i] = (secants[i - 1] + secants[i]) * 0.5;
    }
    for (let i = 0; i < len - 1; i++) {
      const s = secants[i];
      if (s === 0) {
        tangents[i] = 0;
        tangents[i + 1] = 0;
      } else {
        const rA = tangents[i] / s;
        const rB = tangents[i + 1] / s;
        const magSq = rA * rA + rB * rB;
        if (magSq > 9) {
          const factor = 3 / Math.sqrt(magSq);
          tangents[i] = factor * rA * s;
          tangents[i + 1] = factor * rB * s;
        }
      }
    }
    let pathStr = "M" + coords[0][0].toFixed(1) + "," + coords[0][1].toFixed(1);
    for (let i = 0; i < len - 1; i++) {
      const third = spans[i] / 3;
      const c1x = coords[i][0] + third;
      const c1y = coords[i][1] + tangents[i] * third;
      const c2x = coords[i + 1][0] - third;
      const c2y = coords[i + 1][1] - tangents[i + 1] * third;
      pathStr +=
        "C" + c1x.toFixed(1) + "," + c1y.toFixed(1) + " " +
        c2x.toFixed(1) + "," + c2y.toFixed(1) + " " +
        coords[i + 1][0].toFixed(1) + "," + coords[i + 1][1].toFixed(1);
    }
    return pathStr;
  }

  function resolveVerticalGaps(items, minGap, topBound, bottomBound) {
    items.sort((a, b) => a.rawY - b.rawY);
    for (let i = 1; i < items.length; i++) {
      if (items[i].adjY - items[i - 1].adjY < minGap) {
        items[i].adjY = items[i - 1].adjY + minGap;
      }
    }
    if (items.length && items[items.length - 1].adjY > bottomBound) {
      items[items.length - 1].adjY = bottomBound;
      for (let i = items.length - 2; i >= 0; i--) {
        if (items[i + 1].adjY - items[i].adjY < minGap) {
          items[i].adjY = items[i + 1].adjY - minGap;
        }
      }
    }
    if (items.length && items[0].adjY < topBound) items[0].adjY = topBound;
    return items;
  }

  /* 1. Multi-series Trend Line Chart */
  function trendLine(cfg) {
    const width = cfg.width, height = cfg.height;
    const chartUid = "cdtl" + (++seqId);
    const pad = Object.assign({ left: 78, right: cfg.tailLabels === false ? 32 : 208, top: 28, bottom: 50 }, cfg.padding || {});
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    const count = cfg.categories.length;
    const minY = cfg.minY || 0;
    let peak = 0;
    cfg.series.forEach((s) => s.values.forEach((v) => { if (v > peak) peak = v; }));
    const maxY = cfg.maxY || ceilScale(peak);
    const mapX = (i) => pad.left + (count <= 1 ? plotW / 2 : (i * plotW) / (count - 1));
    const mapY = (v) => pad.top + plotH - ((v - minY) / (maxY - minY)) * plotH;
    const unit = cfg.unit || "";
    const valFmt = cfg.formatter || ((v) => formatNumber(v, cfg.decimals || 0));
    const ySteps = cfg.gridSteps || 4;

    let markup = "<defs>";
    cfg.series.forEach(function (ser, idx) {
      if (ser.fillArea) {
        markup +=
          '<linearGradient id="' + chartUid + "_a" + idx + '" x1="0" y1="0" x2="0" y2="1">' +
          '<stop offset="0%" stop-color="' + ser.color + '" stop-opacity="0.28"/>' +
          '<stop offset="100%" stop-color="' + ser.color + '" stop-opacity="0"/>' +
          "</linearGradient>";
      }
    });
    markup += '</defs><g class="cd-axes cd-enter cd-fade-only">';
    for (let step = 0; step <= ySteps; step++) {
      const val = minY + ((maxY - minY) * step) / ySteps;
      const py = mapY(val);
      markup += '<line class="cd-grid-line' + (step === 0 ? " is-zero" : "") + '" x1="' + pad.left + '" x2="' + (pad.left + plotW) + '" y1="' + py + '" y2="' + py + '"/>';
      markup += '<text class="cd-axis-tick" x="' + (pad.left - 14) + '" y="' + (py + 6) + '" text-anchor="end">' + valFmt(val) + unit + "</text>";
    }
    const xStride = cfg.xStride || 1;
    for (let i = 0; i < count; i++) {
      if (i % xStride === 0) {
        markup += '<text class="cd-axis-tick" x="' + mapX(i) + '" y="' + (pad.top + plotH + 34) + '" text-anchor="middle">' + escapeXml(cfg.categories[i]) + "</text>";
      }
    }
    if (cfg.yCaption) {
      markup += '<text class="cd-axis-caption" x="' + pad.left + '" y="' + (pad.top - 10) + '">' + escapeXml(cfg.yCaption) + "</text>";
    }
    markup += "</g>";

    (cfg.zones || []).forEach(function (z, idx) {
      const xStart = mapX(z.fromIndex) - (z.padPx || 0);
      const xEnd = mapX(z.toIndex) + (z.padPx || 0);
      markup +=
        '<g class="cd-zone cd-enter cd-fade-only" data-zone="' + idx + '">' +
        '<rect x="' + xStart + '" y="' + pad.top + '" width="' + (xEnd - xStart) + '" height="' + plotH + '"/>' +
        '<text x="' + (xStart + xEnd) / 2 + '" y="' + (pad.top + 22) + '" text-anchor="middle">' + escapeXml(z.label) + "</text></g>";
    });

    const tailEntries = [];
    cfg.series.forEach(function (ser, idx) {
      const pts = ser.values.map((v, i) => [mapX(i), mapY(v)]);
      const dPath = cfg.curved !== false ? buildSplinePath(pts) : "M" + pts.map((p) => p[0].toFixed(1) + "," + p[1].toFixed(1)).join("L");
      markup += '<g class="cd-series" data-idx="' + idx + '">';
      if (ser.fillArea) {
        markup += '<path class="cd-area cd-enter cd-fade-only" d="' + dPath + "L" + mapX(count - 1) + "," + mapY(minY) + "L" + mapX(0) + "," + mapY(minY) + 'Z" fill="url(#' + chartUid + "_a" + idx + ')"/>';
      }
      const dashAttr = ser.dashed ? ' stroke-dasharray="7 7"' : "";
      markup += '<path class="cd-stroke" d="' + dPath + '" pathLength="1" stroke="' + ser.color + '" stroke-width="' + (ser.strokeWidth || 4) + '"' + dashAttr + "/>";
      if (ser.showDots !== false && count <= 14) {
        pts.forEach(function (pt, i) {
          markup += '<circle class="cd-vertex" style="--cd-idx:' + i + '" cx="' + pt[0] + '" cy="' + pt[1] + '" r="' + ((ser.strokeWidth || 4) + 1.4) + '" fill="' + ser.color + '"/>';
        });
      }
      if (ser.pointLabels) {
        ser.values.forEach(function (v, i) {
          if (cfg.tailLabels !== false && i === count - 1) return;
          const offsetY = ser.pointLabels === "under" ? 32 : -16;
          markup += '<text class="cd-point-val" style="--cd-idx:' + i + '" x="' + pts[i][0] + '" y="' + (pts[i][1] + offsetY) + '" text-anchor="middle" fill="' + ser.color + '">' + valFmt(v) + unit + "</text>";
        });
      }
      markup += "</g>";
      tailEntries.push({ idx: idx, rawY: pts[count - 1][1], adjY: pts[count - 1][1] });
    });

    if (cfg.tailLabels !== false) {
      resolveVerticalGaps(tailEntries, cfg.tailGap || 54, pad.top + 8, pad.top + plotH - 4);
      tailEntries.forEach(function (entry) {
        const ser = cfg.series[entry.idx];
        const finalVal = ser.values[count - 1];
        const endX = mapX(count - 1);
        markup += '<g class="cd-tail-tag cd-enter cd-from-left" data-idx="' + entry.idx + '">';
        if (Math.abs(entry.adjY - entry.rawY) > 3) {
          markup += '<path class="cd-tail-wire" d="M' + (endX + 8) + "," + entry.rawY + "L" + (endX + 20) + "," + (entry.adjY - 6) + '" stroke="' + ser.color + '"/>';
        }
        markup += '<text class="cd-tail-val" x="' + (endX + 24) + '" y="' + (entry.adjY + 2) + '" fill="' + ser.color + '">' + valFmt(finalVal) + unit + "</text>";
        markup += '<text class="cd-tail-name" x="' + (endX + 24) + '" y="' + (entry.adjY + 25) + '">' + escapeXml(ser.name) + "</text></g>";
      });
    }

    (cfg.callouts || []).forEach(function (pin, idx) {
      const px = mapX(pin.index), py = mapY(pin.value);
      const dy = pin.dy || -56, dx = pin.dx || 0;
      const col = pin.color || PALETTE.ink;
      markup +=
        '<g class="cd-pin cd-enter" data-pin="' + idx + '">' +
        '<circle cx="' + px + '" cy="' + py + '" r="8.5" fill="none" stroke="' + col + '" stroke-width="2"/>' +
        '<path d="M' + px + "," + py + "L" + (px + dx) + "," + (py + dy + (dy < 0 ? 8 : -8)) + '" stroke="' + col + '" stroke-opacity="0.5"/>' +
        '<text x="' + (px + dx) + '" y="' + (py + dy) + '" text-anchor="' + (pin.align || "middle") + '" fill="' + col + '">' + escapeXml(pin.text) + "</text></g>";
    });

    const svgEl = makeSvg("svg", { width: width, height: height, viewBox: "0 0 " + width + " " + height, class: "cd-svg" });
    svgEl.innerHTML = markup;

    function traceSeries(idx, opts) {
      const o = opts || {};
      const dur = o.duration || 1700, delay = o.delay || 0;
      const grp = svgEl.querySelector('.cd-series[data-idx="' + idx + '"]');
      if (!grp) return;
      grp.style.setProperty("--cd-dur", dur + "ms");
      grp.style.setProperty("--cd-delay", delay + "ms");
      grp.style.setProperty("--cd-span", Math.max(1, count - 1));
      grp.classList.add("is-drawn");
      const areaEl = grp.querySelector(".cd-area");
      if (areaEl) reveal(areaEl, { delay: delay + dur * 0.58 });
      reveal(svgEl.querySelectorAll('.cd-tail-tag[data-idx="' + idx + '"]'), { delay: delay + dur * 0.94 });
    }

    return {
      el: svgEl,
      showGrid: function (delay) { reveal(svgEl.querySelectorAll(".cd-axes"), { delay: delay || 0 }); },
      traceSeries: traceSeries,
      traceAll: function (opts) {
        const o = opts || {};
        cfg.series.forEach((_, idx) => traceSeries(idx, { duration: o.duration, delay: (o.delay || 0) + idx * (o.stagger == null ? 240 : o.stagger) }));
      },
      showZone: function (idx, delay) { reveal(svgEl.querySelectorAll('.cd-zone[data-zone="' + idx + '"]'), { delay: delay || 0 }); },
      showCallout: function (idx, delay) { reveal(svgEl.querySelectorAll('.cd-pin[data-pin="' + idx + '"]'), { delay: delay || 0 }); },
      focusSeries: function (keepIdx) {
        svgEl.querySelectorAll(".cd-series, .cd-tail-tag").forEach(function (node) {
          node.classList.toggle("is-muted", keepIdx != null && Number(node.getAttribute("data-idx")) !== keepIdx);
        });
      },
    };
  }

  /* 2. Stateful Morphing Grouped Column Chart */
  function morphBars(cfg) {
    const width = cfg.width, height = cfg.height;
    const catCount = cfg.categories.length;
    const maxSlots = cfg.maxGroups || 2;
    const pad = Object.assign({ left: 72, right: 20, top: 32, bottom: 52 }, cfg.padding || {});
    const plotW = width - pad.left - pad.right;
    const plotH = height - pad.top - pad.bottom;
    const bandW = plotW / catCount;
    const ySteps = cfg.gridSteps || 4;

    const host = make("div", "cd-morph-wrap");
    host.style.width = width + "px";
    const legendEl = make("div", "cd-legend");
    if (cfg.showLegend !== false) host.appendChild(legendEl);

    const svgEl = makeSvg("svg", { width: width, height: height, viewBox: "0 0 " + width + " " + height, class: "cd-svg" });
    let s = '<g class="cd-axes">';
    for (let k = 0; k <= ySteps; k++) {
      const py = pad.top + plotH - (plotH * k) / ySteps;
      s += '<line class="cd-grid-line' + (k === 0 ? " is-zero" : "") + '" x1="' + pad.left + '" x2="' + (pad.left + plotW) + '" y1="' + py + '" y2="' + py + '"/>';
      s += '<text class="cd-axis-tick cd-y-lbl" data-step="' + k + '" x="' + (pad.left - 14) + '" y="' + (py + 6) + '" text-anchor="end"></text>';
    }
    cfg.categories.forEach(function (cat, i) {
      s += '<text class="cd-col-cat" x="' + (pad.left + bandW * (i + 0.5)) + '" y="' + (pad.top + plotH + 34) + '" text-anchor="middle">' + escapeXml(cat) + "</text>";
    });
    s += "</g>";
    for (let g = 0; g < maxSlots; g++) {
      for (let i = 0; i < catCount; i++) {
        s += '<rect class="cd-col-rect" data-g="' + g + '" data-i="' + i + '" rx="3" x="0" y="0" width="0" height="0"/>';
        s += '<text class="cd-col-val" data-g="' + g + '" data-i="' + i + '" text-anchor="middle"></text>';
      }
    }
    s += '<g class="cd-threshold" style="opacity:0"><line x1="' + pad.left + '" x2="' + (pad.left + plotW) + '" y1="0" y2="0"/><text x="' + (pad.left + plotW) + '" y="-8" text-anchor="end"></text></g>';
    svgEl.innerHTML = s;
    host.appendChild(svgEl);

    const rects = [], valTexts = [];
    for (let g = 0; g < maxSlots; g++) {
      rects[g] = Array.from(svgEl.querySelectorAll('.cd-col-rect[data-g="' + g + '"]'));
      valTexts[g] = Array.from(svgEl.querySelectorAll('.cd-col-val[data-g="' + g + '"]'));
    }
    const yTickNodes = Array.from(svgEl.querySelectorAll(".cd-y-lbl"));
    const threshGrp = svgEl.querySelector(".cd-threshold");
    const threshText = threshGrp.querySelector("text");

    const state = { vals: [], xs: [], ws: [], scaleMax: 1, threshVal: null, unit: "", dec: 0 };
    for (let g = 0; g < maxSlots; g++) {
      state.vals[g] = new Array(catCount).fill(0);
      state.xs[g] = new Array(catCount).fill(0).map((_, i) => pad.left + bandW * (i + 0.5));
      state.ws[g] = new Array(catCount).fill(0);
    }

    function renderFrame() {
      for (let g = 0; g < maxSlots; g++) {
        for (let i = 0; i < catCount; i++) {
          const v = state.vals[g][i];
          const barH = Math.max(0, (v / state.scaleMax) * plotH);
          const barW = state.ws[g][i];
          const cx = state.xs[g][i];
          const rNode = rects[g][i];
          rNode.setAttribute("x", cx - barW / 2);
          rNode.setAttribute("width", Math.max(0, barW));
          rNode.setAttribute("y", pad.top + plotH - barH);
          rNode.setAttribute("height", barH);
          const tNode = valTexts[g][i];
          tNode.setAttribute("x", cx);
          tNode.setAttribute("y", pad.top + plotH - barH - 10);
          tNode.textContent = barW > 2 ? formatNumber(v, state.dec) + state.unit : "";
        }
      }
      yTickNodes.forEach(function (node) {
        const k = Number(node.getAttribute("data-step"));
        const tv = (state.scaleMax * k) / ySteps;
        node.textContent = formatNumber(tv, state.scaleMax < 10 ? 1 : 0) + state.unit;
      });
      if (state.threshVal != null) {
        const ty = pad.top + plotH - (state.threshVal / state.scaleMax) * plotH;
        threshGrp.setAttribute("transform", "translate(0," + ty + ")");
      }
    }

    function update(nextCfg) {
      const groups = nextCfg.series;
      const gLen = groups.length;
      let peak = 0;
      groups.forEach((se) => se.values.forEach((v) => { if (v > peak) peak = v; }));
      if (nextCfg.threshold) peak = Math.max(peak, nextCfg.threshold.value);
      const targetMax = nextCfg.maxY || ceilScale(peak * 1.08);
      const gap = 6;
      const colW = Math.min(cfg.maxBarWidth || 62, (bandW * 0.74 - gap * (gLen - 1)) / gLen);

      const snapshot = {
        vals: state.vals.map((a) => a.slice()),
        xs: state.xs.map((a) => a.slice()),
        ws: state.ws.map((a) => a.slice()),
        scaleMax: state.scaleMax,
        threshVal: state.threshVal,
      };
      const goal = { vals: [], xs: [], ws: [] };
      for (let g = 0; g < maxSlots; g++) {
        goal.vals[g] = []; goal.xs[g] = []; goal.ws[g] = [];
        for (let i = 0; i < catCount; i++) {
          const active = g < gLen;
          goal.vals[g][i] = active ? groups[g].values[i] : 0;
          goal.xs[g][i] = active ? pad.left + bandW * (i + 0.5) + (g - (gLen - 1) / 2) * (colW + gap) : snapshot.xs[g][i];
          goal.ws[g][i] = active ? colW : 0;
          if (active) {
            const customColor = (nextCfg.colorPicker && nextCfg.colorPicker(i, g)) || groups[g].color;
            rects[g][i].style.fill = customColor;
          }
        }
      }
      if (snapshot.scaleMax === 1 && state.ws[0][0] === 0) {
        snapshot.xs = goal.xs.map((a) => a.slice());
        snapshot.ws = goal.ws.map((a) => a.slice());
        snapshot.scaleMax = targetMax;
      }
      state.unit = nextCfg.unit || "";
      state.dec = nextCfg.decimals || 0;
      if (cfg.showLegend !== false) legendEl.innerHTML = renderLegendItems(groups);
      if (nextCfg.threshold) {
        threshGrp.style.opacity = 1;
        threshText.textContent = nextCfg.threshold.label;
        if (snapshot.threshVal == null) snapshot.threshVal = nextCfg.threshold.value;
      } else {
        threshGrp.style.opacity = 0;
      }
      const targetThresh = nextCfg.threshold ? nextCfg.threshold.value : null;
      const dur = nextCfg.duration || 1050;
      const stagger = nextCfg.stagger == null ? 50 : nextCfg.stagger;
      const spanMs = dur + stagger * (catCount - 1);

      animate({
        duration: spanMs,
        curve: CURVES.linear,
        delay: nextCfg.delay || 0,
        onTick: function (_, raw) {
          const elapsed = raw * spanMs;
          const axisEase = CURVES.cubicInOut(Math.min(1, elapsed / dur));
          state.scaleMax = snapshot.scaleMax + (targetMax - snapshot.scaleMax) * axisEase;
          state.threshVal = targetThresh == null ? null : snapshot.threshVal + (targetThresh - snapshot.threshVal) * axisEase;
          for (let g = 0; g < maxSlots; g++) {
            for (let i = 0; i < catCount; i++) {
              const k = CURVES.quintOut(clamp((elapsed - i * stagger) / dur, 0, 1));
              state.vals[g][i] = snapshot.vals[g][i] + (goal.vals[g][i] - snapshot.vals[g][i]) * k;
              state.xs[g][i] = snapshot.xs[g][i] + (goal.xs[g][i] - snapshot.xs[g][i]) * k;
              state.ws[g][i] = snapshot.ws[g][i] + (goal.ws[g][i] - snapshot.ws[g][i]) * k;
            }
          }
          renderFrame();
        },
      });
    }

    return {
      el: host,
      update: update,
      relabel: function (newCats) {
        svgEl.querySelectorAll(".cd-col-cat").forEach((node, idx) => { node.textContent = newCats[idx]; });
      },
    };
  }

  /* 3. Animated Reordering Leaderboard */
  function rankBoard(cfg) {
    const rowCount = cfg.entries.length;
    const rowH = cfg.rowHeight || 28;
    const host = make("div", "cd-rankboard");
    host.style.width = cfg.width + "px";
    host.style.height = rowCount * rowH + "px";
    host.style.setProperty("--cd-name-w", (cfg.nameWidth || 240) + "px");
    host.style.setProperty("--cd-row-h", rowH + "px");

    const rowRecords = cfg.entries.map(function (entry, idx) {
      const itemEl = make(
        "div",
        "cd-rank-item",
        '<span class="cd-rank-pos"></span>' +
        '<span class="cd-rank-name">' + escapeXml(entry.name) + "</span>" +
        '<div class="cd-rank-rail"><div class="cd-rank-fill"></div><i class="cd-rank-tick"></i></div>' +
        '<span class="cd-rank-num"></span>' +
        (entry.note != null ? '<span class="cd-rank-note">' + escapeXml(entry.note) + "</span>" : "")
      );
      itemEl.style.transform = "translateY(" + idx * rowH + "px)";
      host.appendChild(itemEl);
      return {
        el: itemEl,
        fill: itemEl.querySelector(".cd-rank-fill"),
        tick: itemEl.querySelector(".cd-rank-tick"),
        num: itemEl.querySelector(".cd-rank-num"),
        pos: itemEl.querySelector(".cd-rank-pos"),
        prevVal: 0,
      };
    });

    const baseLine = make("div", "cd-rank-baseline", "<span></span>");
    host.appendChild(baseLine);

    function update(spec) {
      const vals = spec.values;
      const peak = spec.maxVal || ceilScale(Math.max.apply(null, vals.map((v) => v || 0)));
      const order = vals.map((_, i) => i);
      if (spec.sortable !== false) {
        order.sort((idxA, idxB) => {
          const leftVal = vals[idxA];
          const rightVal = vals[idxB];
          if (leftVal == null || rightVal == null) {
            return leftVal == null && rightVal == null ? idxA - idxB : leftVal == null ? 1 : -1;
          }
          return spec.direction === "asc" ? leftVal - rightVal : rightVal - leftVal;
        });
      }
      order.forEach(function (origIdx, rankPos) {
        const rec = rowRecords[origIdx];
        const v = vals[origIdx];
        rec.el.style.setProperty("--cd-delay", rankPos * 14 + "ms");
        rec.el.style.transform = "translateY(" + rankPos * rowH + "px)";
        rec.el.classList.add("is-visible");
        rec.el.classList.toggle("is-empty", v == null);
        rec.pos.textContent = v == null ? "—" : rankPos + 1;
        const customCol = spec.highlightColor ? spec.highlightColor(origIdx) : null;
        rec.fill.style.background = customCol || spec.color || PALETTE.blue;
        rec.el.classList.toggle("is-featured", !!customCol);
        rec.num.style.color = customCol || "";
        rec.fill.style.width = v == null ? "0%" : Math.max(0.4, (v / peak) * 100) + "%";

        if (spec.ticks && spec.ticks[origIdx] != null) {
          rec.tick.style.left = (spec.ticks[origIdx] / peak) * 100 + "%";
          rec.tick.style.opacity = 1;
        } else {
          rec.tick.style.opacity = 0;
        }
        if (v == null) {
          rec.num.textContent = spec.emptyLabel || "—";
          rec.prevVal = 0;
        } else {
          const startFrom = rec.prevVal;
          animate({
            from: startFrom,
            to: v,
            duration: 850,
            delay: rankPos * 14,
            onTick: function (cur) {
              rec.num.textContent = formatNumber(cur, spec.decimals || 0) + (spec.unit || "");
            },
          });
          rec.prevVal = v;
        }
      });

      if (spec.baseline) {
        baseLine.style.opacity = 1;
        baseLine.style.left = "calc(var(--cd-name-w) + 42px + (100% - var(--cd-name-w) - 42px - 96px) * " + (spec.baseline.value / peak) + ")";
        baseLine.firstChild.textContent = spec.baseline.label;
      } else {
        baseLine.style.opacity = 0;
      }
    }

    return { el: host, update: update };
  }

  /* 4. Polar SVG Arc Ring Breakdown (true circular <path> geometry) */
  function polarPoint(cx, cy, radius, angleDeg) {
    const rad = ((angleDeg - 90) * Math.PI) / 180;
    return [cx + radius * Math.cos(rad), cy + radius * Math.sin(rad)];
  }

  function describeArc(cx, cy, radius, startDeg, endDeg) {
    const span = Math.min(359.6, Math.max(0.2, endDeg - startDeg));
    const pStart = polarPoint(cx, cy, radius, startDeg);
    const pEnd = polarPoint(cx, cy, radius, startDeg + span);
    const largeArc = span > 180 ? 1 : 0;
    return "M" + pStart[0].toFixed(2) + "," + pStart[1].toFixed(2) + " A" + radius.toFixed(2) + "," + radius.toFixed(2) + " 0 " + largeArc + " 1 " + pEnd[0].toFixed(2) + "," + pEnd[1].toFixed(2);
  }

  function ringBreakdown(cfg) {
    const diameter = cfg.diameter || 300;
    const strokeW = cfg.thickness || 42;
    const radius = (diameter - strokeW) / 2;
    const center = diameter / 2;
    const sum = cfg.slices.reduce((acc, item) => acc + item.value, 0) || 1;

    const host = make("div", "cd-ring-wrap");
    let markup = '<div class="cd-ring-box" style="width:' + diameter + "px;height:" + diameter + 'px">';
    markup += '<svg class="cd-svg" width="' + diameter + '" height="' + diameter + '" viewBox="0 0 ' + diameter + " " + diameter + '">';
    markup += '<circle cx="' + center + '" cy="' + center + '" r="' + radius + '" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="' + strokeW + '"/>';

    let cursorDeg = 0;
    const delays = [];
    cfg.slices.forEach(function (slice) {
      const degSpan = (slice.value / sum) * 360;
      const gapDeg = cfg.slices.length > 1 ? 1.4 : 0;
      const pathD = describeArc(center, center, radius, cursorDeg + gapDeg / 2, cursorDeg + Math.max(gapDeg, degSpan - gapDeg / 2));
      delays.push((cursorDeg / 360) * 800);
      cursorDeg += degSpan;
      markup += '<path class="cd-ring-arc" d="' + pathD + '" pathLength="1" stroke="' + slice.color + '" stroke-width="' + strokeW + '"/>';
    });
    markup += "</svg>";
    if (cfg.center) {
      markup += '<div class="cd-ring-core cd-enter cd-zoom"><b class="cd-num">' + escapeXml(cfg.center.value) + "</b><span>" + escapeXml(cfg.center.label) + "</span></div>";
    }
    markup += "</div>";

    if (cfg.showList !== false) {
      markup += '<ul class="cd-ring-list">';
      cfg.slices.forEach(function (slice) {
        const pct = (slice.value / sum) * 100;
        markup +=
          '<li class="cd-enter cd-from-left">' +
          '<i style="background:' + slice.color + '"></i>' +
          "<span>" + escapeXml(slice.label) + (slice.hint ? "<em>" + escapeXml(slice.hint) + "</em>" : "") + "</span>" +
          '<b class="cd-num">' + formatNumber(slice.value) + "</b>" +
          '<span class="cd-num" style="text-align:right;color:var(--cd-sub)">' + pct.toFixed(pct < 1 ? 2 : 1) + "%</span></li>";
      });
      markup += "</ul>";
    }
    host.innerHTML = markup;
    const arcNodes = Array.from(host.querySelectorAll(".cd-ring-arc"));

    return {
      el: host,
      reveal: function (baseDelay) {
        const d0 = baseDelay || 0;
        arcNodes.forEach(function (arc, i) {
          arc.style.setProperty("--cd-delay", d0 + delays[i] + "ms");
          arc.classList.add("is-drawn");
        });
        reveal(host.querySelectorAll(".cd-ring-core"), { delay: d0 + 450 });
        reveal(host.querySelectorAll(".cd-ring-list li"), { delay: d0 + 280, stagger: 85 });
      },
    };
  }

  /* 5. 100% Proportional Composition Bars */
  function hundredBar(cfg) {
    const host = make("div", "cd-hundred-wrap");
    host.style.width = cfg.width + "px";
    host.style.setProperty("--cd-name-w", (cfg.labelWidth || 210) + "px");
    let html = '<div class="cd-legend">' + renderLegendItems(cfg.segments) + "</div>";
    cfg.rows.forEach(function (rowName, rIdx) {
      html += '<div class="cd-hbar-row cd-enter cd-fade-only"><span class="cd-hbar-label">' + escapeXml(rowName) + '</span><div class="cd-hbar-rail">';
      cfg.segments.forEach(function (seg) {
        const pct = seg.values[rIdx];
        const showTxt = pct >= (cfg.minLabelPct || 8);
        html +=
          '<div class="cd-hbar-seg" data-pct="' + pct + '" style="background:' + seg.color + ";color:" + (seg.textColor || "#05120c") + '">' +
          "<span>" + (showTxt ? formatNumber(pct, cfg.decimals == null ? 1 : cfg.decimals) + "%" : "") + "</span></div>";
      });
      html += "</div></div>";
    });
    host.innerHTML = html;

    return {
      el: host,
      expand: function (baseDelay) {
        const d0 = baseDelay || 0;
        Array.from(host.querySelectorAll(".cd-hbar-row")).forEach(function (rowNode, rIdx) {
          reveal(rowNode, { delay: d0 + rIdx * 70 });
          Array.from(rowNode.querySelectorAll(".cd-hbar-seg")).forEach(function (segNode, sIdx) {
            segNode.style.setProperty("--cd-delay", d0 + rIdx * 70 + sIdx * 110 + "ms");
            segNode.style.width = segNode.getAttribute("data-pct") + "%";
            segNode.classList.add("is-expanded");
          });
        });
      },
    };
  }

  /* 6. Low-to-High Span / Dumbbell Chart */
  function rangeSpan(cfg) {
    const host = make("div", "cd-span-wrap");
    host.style.width = cfg.width + "px";
    host.style.setProperty("--cd-name-w", (cfg.nameWidth || 190) + "px");
    host.style.setProperty("--cd-row-h", (cfg.rowHeight || 50) + "px");
    host.style.setProperty("--cd-pad-l", ((cfg.railPad && cfg.railPad[0]) || 100) + "px");
    host.style.setProperty("--cd-pad-r", ((cfg.railPad && cfg.railPad[1]) || 120) + "px");

    const scaleMax = cfg.maxVal;
    let html = "";
    cfg.items.forEach(function (it) {
      const pLow = (it.low / scaleMax) * 100;
      const pHigh = (it.high / scaleMax) * 100;
      html +=
        '<div class="cd-span-row cd-enter cd-fade-only">' +
        '<span class="cd-span-name">' + escapeXml(it.name) + (it.badge ? "<em>" + escapeXml(it.badge) + "</em>" : "") + "</span>" +
        '<div class="cd-span-rail">' +
        '<i class="cd-span-rod" style="left:' + pLow + "%;--cd-span-w:" + (pHigh - pLow) + '%"></i>' +
        '<i class="cd-span-knob is-low" style="left:' + pLow + '%"></i>' +
        '<i class="cd-span-knob is-high" style="left:' + pHigh + '%"></i>' +
        '<span class="cd-span-tag is-low" style="right:' + (100 - pLow) + '%">' + (it.lowTag ? escapeXml(it.lowTag) + " " : "") + '<b class="cd-num">' + formatNumber(it.low, cfg.decimals || 0) + "</b></span>" +
        '<span class="cd-span-tag is-high" style="left:' + pHigh + '%"><b class="cd-num">' + formatNumber(it.high, cfg.decimals || 0) + "</b>" + (it.highTag ? " " + escapeXml(it.highTag) : "") + "</span>" +
        "</div></div>";
    });
    host.innerHTML = html;

    return {
      el: host,
      expand: function (baseDelay, staggerMs) {
        Array.from(host.querySelectorAll(".cd-span-row")).forEach(function (rowNode, idx) {
          rowNode.style.setProperty("--cd-delay", (baseDelay || 0) + idx * (staggerMs == null ? 100 : staggerMs) + "ms");
          rowNode.classList.add("is-expanded");
        });
      },
    };
  }

  /* 7. High-FPS Typed-Array Canvas Particle Cloud */
  function particleCloud(width, height, totalCount, opts) {
    const cfg = opts || {};
    const dpr = Math.min(2, Math.max(1, (window.devicePixelRatio || 1) * (window.__cdScale || 1)));
    const canvas = make("canvas", "cd-particles");
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    const ctx = canvas.getContext("2d");

    const curX = new Float32Array(totalCount);
    const curY = new Float32Array(totalCount);
    const curA = new Float32Array(totalCount);
    const curS = new Float32Array(totalCount);
    const curC = new Uint8Array(totalCount);

    const srcX = new Float32Array(totalCount);
    const srcY = new Float32Array(totalCount);
    const srcA = new Float32Array(totalCount);
    const srcS = new Float32Array(totalCount);

    const dstX = new Float32Array(totalCount);
    const dstY = new Float32Array(totalCount);
    const dstA = new Float32Array(totalCount);
    const dstS = new Float32Array(totalCount);
    const dstC = new Uint8Array(totalCount);
    const dstPhase = new Float32Array(totalCount);

    const colors = cfg.colors || [PALETTE.slate];
    const circular = cfg.circular !== false;
    let morphEpoch = 0;

    function paint() {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      for (let cIdx = 0; cIdx < colors.length; cIdx++) {
        ctx.fillStyle = colors[cIdx];
        let prevBucket = -1;
        for (let i = 0; i < totalCount; i++) {
          if (curC[i] !== cIdx) continue;
          const alpha = curA[i];
          if (alpha < 0.015) continue;
          const quantized = Math.round(alpha * 25) / 25;
          if (quantized !== prevBucket) {
            ctx.globalAlpha = quantized;
            prevBucket = quantized;
          }
          const sz = curS[i];
          if (circular) {
            ctx.beginPath();
            ctx.arc(curX[i], curY[i], sz * 0.5, 0, Math.PI * 2);
            ctx.fill();
          } else {
            ctx.fillRect(curX[i] - sz * 0.5, curY[i] - sz * 0.5, sz, sz);
          }
        }
      }
      ctx.globalAlpha = 1;
    }

    function seedLayout(initializerFn) {
      for (let i = 0; i < totalCount; i++) {
        const p = initializerFn(i);
        curX[i] = p.x; curY[i] = p.y; curA[i] = p.alpha; curS[i] = p.size; curC[i] = p.colorIdx || 0;
      }
      paint();
    }

    function morphTo(targetFn, morphOpts) {
      const mCfg = morphOpts || {};
      const dur = mCfg.duration || 1300;
      const spread = mCfg.spread == null ? 500 : mCfg.spread;
      const fullSpan = dur + spread;
      const token = ++morphEpoch;

      for (let i = 0; i < totalCount; i++) {
        srcX[i] = curX[i]; srcY[i] = curY[i]; srcA[i] = curA[i]; srcS[i] = curS[i];
        const next = targetFn(i) || {};
        dstX[i] = next.x == null ? curX[i] : next.x;
        dstY[i] = next.y == null ? curY[i] : next.y;
        dstA[i] = next.alpha == null ? curA[i] : next.alpha;
        dstS[i] = next.size == null ? curS[i] : next.size;
        dstC[i] = next.colorIdx == null ? curC[i] : next.colorIdx;
        dstPhase[i] = next.phase || 0;
      }
      const curve = mCfg.curve || CURVES.cubicInOut;
      animate({
        duration: fullSpan,
        curve: CURVES.linear,
        delay: mCfg.delay || 0,
        onTick: function (_, raw) {
          if (token !== morphEpoch) return;
          const nowMs = raw * fullSpan;
          for (let i = 0; i < totalCount; i++) {
            const u = clamp((nowMs - dstPhase[i] * spread) / dur, 0, 1);
            const e = curve(u);
            curX[i] = srcX[i] + (dstX[i] - srcX[i]) * e;
            curY[i] = srcY[i] + (dstY[i] - srcY[i]) * e;
            curA[i] = srcA[i] + (dstA[i] - srcA[i]) * e;
            curS[i] = srcS[i] + (dstS[i] - srcS[i]) * e;
            if (u > 0.18) curC[i] = dstC[i];
          }
          paint();
        },
      });
    }

    return { el: canvas, seedLayout: seedLayout, morphTo: morphTo };
  }

  return { trendLine, morphBars, rankBoard, ringBreakdown, hundredBar, rangeSpan, particleCloud };
})();
