(function () {
  "use strict";

  const animation = window.Animator;
  const svgNamespace = "http://www.w3.org/2000/svg";
  const paletteKeys = ["accent", "blue", "amber", "violet", "coral", "slate"];
  const ink = "var(--cd-ink, #edf3fa)";
  const quiet = "var(--cd-sub, #aab9c9)";
  const track = "rgba(174, 196, 218, .15)";
  const font = "var(--cd-font-num, monospace)";
  let chartNumber = 0;

  function html(tag, className, styles, value) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (styles) Object.assign(node.style, styles);
    if (value != null) node.textContent = value;
    return node;
  }

  function attrs(node, values) {
    Object.entries(values).forEach(([key, value]) => {
      if (value == null) node.removeAttribute(key);
      else node.setAttribute(key, value);
    });
    return node;
  }

  function svg(tag, attributes, content) {
    const node = attrs(document.createElementNS(svgNamespace, tag), attributes || {});
    if (content != null) node.textContent = content;
    return node;
  }

  function label(attributes, content) {
    return svg("text", { fill: quiet, "font-size": 19, ...attributes }, content);
  }

  function picture(width, height, name) {
    const node = svg("svg", {
      class: "cd-svg " + name,
      width, height, viewBox: "0 0 " + width + " " + height,
    });
    Object.assign(node.style, { display: "block", maxWidth: "100%", height: "auto" });
    return node;
  }

  function sizedBox(name, width) {
    return html("div", name, { width: width + "px", maxWidth: "100%", minWidth: "0" });
  }

  function px(value) {
    return value + "px";
  }

  function ratio(value) {
    return Math.max(0, Math.min(1, value));
  }

  function lerp(start, end, progress) {
    return start + (end - start) * progress;
  }

  function number(value, fallback = 0) {
    return typeof value === "number" && Number.isFinite(value) ? value : fallback;
  }

  function color(value, index = 0) {
    const palette = animation.PALETTE;
    const key = paletteKeys[index % paletteKeys.length];
    const named = palette[value];
    return (typeof named === "string" && named) || value || palette[key] || "#64aaf2";
  }

  function format(value, decimals, unit = "") {
    const precision = Math.max(0, Math.min(10, Math.floor(number(decimals))));
    const output = typeof animation.formatNumber === "function"
      ? animation.formatNumber(value, precision)
      : value.toLocaleString(undefined, { minimumFractionDigits: precision, maximumFractionDigits: precision });
    return output + unit;
  }

  function plainUnit(unit = "") {
    const literals = { "&amp;": "&", "&lt;": "<", "&gt;": ">", "&quot;": '"', "&#39;": "'" };
    return String(unit).replace(/&(?:amp|lt|gt|quot|#39);/g, (entity) => literals[entity]);
  }

  function tween(onTick, { duration = 700, delay = 0, curve } = {}) {
    const options = { from: 0, to: 1, duration, delay, onTick };
    if (curve != null) options.curve = curve;
    animation.animate(options);
  }

  function fade(node, delay = 0, duration = 320) {
    if (!node) return;
    tween((progress) => { node.style.opacity = ratio(progress); }, { delay, duration });
  }

  function hiddenGroup() {
    const group = svg("g");
    group.style.opacity = 0;
    return group;
  }

  function description(parent, content) {
    parent.appendChild(svg("title", {}, content));
  }

  function domain(values, minValue, maxValue, steps) {
    const finite = values.filter(Number.isFinite);
    const minimum = number(minValue, Math.min(0, ...finite));
    const candidate = Math.max(0, ...finite);
    const difference = Math.max(candidate - minimum, 1);
    const rough = difference / Math.max(1, steps);
    const power = 10 ** Math.floor(Math.log10(rough));
    const coefficient = [1, 2, 2.5, 5, 10].find((scale) => scale >= rough / power) || 10;
    const interval = power * coefficient;
    const maximum = Math.max(minimum + interval * steps, candidate);
    const upper = number(maxValue, maximum);
    return [minimum, upper > minimum ? upper : minimum + difference];
  }

  function strokeLine(x1, y1, x2, y2, attributes = {}) {
    return svg("line", { x1, y1, x2, y2, ...attributes });
  }

  function gridY(group, { left, right, top, bottom, min, max, steps, decimals, unit }) {
    const axis = [];
    const interval = (max - min) / steps;
    let precision = Math.max(0, decimals);
    while (precision < 4 && Math.abs(interval * 10 ** precision - Math.round(interval * 10 ** precision)) > 1e-6) {
      precision++;
    }
    for (let index = 0; index <= steps; index++) {
      const value = lerp(max, min, index / steps);
      const y = lerp(top, bottom, index / steps);
      axis.push(
        strokeLine(left, y, right, y, {
          class: "cd-grid-line" + (Math.abs(value) < 1e-9 ? " is-zero" : ""),
          stroke: Math.abs(value) < 1e-9 ? "rgba(174, 196, 218, .37)" : track,
        }),
        label({ class: "cd-axis-tick", x: left - 12, y: y + 6, "text-anchor": "end", "font-size": 17 },
          format(Math.abs(value) < 1e-9 ? 0 : value, precision, unit)),
      );
    }
    group.replaceChildren(...axis);
  }

  function markLegend(group, items, width, x, y) {
    if (!items.length) return;
    const colWidth = (width - x - 8) / items.length;
    items.forEach((item, index) => {
      const start = x + index * colWidth;
      group.append(
        strokeLine(start, y - 5, start + 22, y - 5, {
          stroke: item.color, "stroke-width": 3, "stroke-linecap": "round",
          "stroke-dasharray": item.dashed ? "5 4" : null,
        }),
        label({ class: "cd-legend", x: start + 31, y, "font-size": items.length > 4 ? 16 : 18 }, item.name),
      );
    });
  }

  function monotonePath(points) {
    const n = points.length;
    if (!n) return "";
    if (n === 1) return "M" + points[0].x + "," + points[0].y;
    if (n === 2) return "M" + points[0].x + "," + points[0].y + "L" + points[1].x + "," + points[1].y;
    const dx = new Array(n - 1);
    const sec = new Array(n - 1);
    for (let i = 0; i < n - 1; i++) {
      dx[i] = points[i + 1].x - points[i].x;
      sec[i] = Math.abs(dx[i]) > 1e-6 ? (points[i + 1].y - points[i].y) / dx[i] : 0;
    }
    const m = new Array(n);
    m[0] = sec[0];
    m[n - 1] = sec[n - 2];
    for (let i = 1; i < n - 1; i++) {
      m[i] = sec[i - 1] * sec[i] <= 0 ? 0 : (sec[i - 1] + sec[i]) / 2;
    }
    for (let i = 0; i < n - 1; i++) {
      if (Math.abs(sec[i]) < 1e-9) {
        m[i] = 0;
        m[i + 1] = 0;
      } else {
        const a = m[i] / sec[i];
        const b = m[i + 1] / sec[i];
        const h = Math.hypot(a, b);
        if (h > 3) {
          const t = 3 / h;
          m[i] = t * a * sec[i];
          m[i + 1] = t * b * sec[i];
        }
      }
    }
    let out = "M" + points[0].x + "," + points[0].y;
    for (let i = 0; i < n - 1; i++) {
      const third = dx[i] / 3;
      out += "C" + (points[i].x + third) + "," + (points[i].y + m[i] * third) + " " +
        (points[i + 1].x - third) + "," + (points[i + 1].y - m[i + 1] * third) + " " +
        points[i + 1].x + "," + points[i + 1].y;
    }
    return out;
  }

  function linePath(points, curved) {
    if (curved === "monotone" || curved === "mono") return monotonePath(points);
    return points.reduce((path, point, index) => {
      if (!index) return "M" + point.x + "," + point.y;
      if (!curved || curved === "linear") return path + "L" + point.x + "," + point.y;
      const former = points[index - 1];
      const middle = (former.x + point.x) / 2;
      return path + "C" + middle + "," + former.y + " " + middle + "," + point.y + " " + point.x + "," + point.y;
    }, "");
  }

  function wrapAnnotation(node, maxWidth) {
    const rows = [];
    let remaining = Array.from(node.textContent.trim());
    while (remaining.length) {
      let low = 1;
      let high = remaining.length;
      while (low < high) {
        const middle = Math.ceil((low + high) / 2);
        node.textContent = remaining.slice(0, middle).join("");
        if (node.getComputedTextLength() <= maxWidth) low = middle;
        else high = middle - 1;
      }
      const fits = remaining.slice(0, low).join("");
      const lastSpace = fits.lastIndexOf(" ");
      const split = low < remaining.length && lastSpace > fits.length / 2 ? fits.slice(0, lastSpace) : fits;
      rows.push(split.trimEnd());
      remaining = Array.from(remaining.slice(Array.from(split).length).join("").trimStart());
    }
    return rows;
  }

  function placeCallout({ note, leader, group }, anchor, plot, occupied) {
    const { left, right, top, bottom } = plot;
    const inset = 8;
    const rowHeight = 23;
    const rows = wrapAnnotation(note, Math.min(380, (right - left) * .65));
    const contentWidth = Math.ceil(Math.max(0, ...rows.map((row) => {
      note.textContent = row;
      return note.getComputedTextLength();
    })));
    const width = contentWidth + 2 * inset;
    const height = rows.length * rowHeight + 8;
    const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
    const candidates = [
      [anchor.x + 15, anchor.y - height - 16], [anchor.x - width - 15, anchor.y - height - 16],
      [anchor.x + 15, anchor.y + 16], [anchor.x - width - 15, anchor.y + 16],
      [anchor.x + 15, anchor.y + 2 * rowHeight], [anchor.x - width - 15, anchor.y + 2 * rowHeight],
      [anchor.x + 15, anchor.y + 4 * rowHeight], [anchor.x - width - 15, anchor.y + 4 * rowHeight],
      [anchor.x - width / 2, top], [anchor.x - width / 2, bottom - height],
    ].map(([x, y]) => ({ x: clamp(x, left, right - width), y: clamp(y, top, bottom - height) }));
    const score = ({ x, y }) => {
      const overlap = occupied.reduce((area, other) => area + (
        Math.max(0, Math.min(x + width + 4, other.x + other.width + 4) - Math.max(x, other.x)) *
        Math.max(0, Math.min(y + height + 4, other.y + other.height + 4) - Math.max(y, other.y))
      ), 0);
      const distance = Math.hypot(anchor.x - clamp(anchor.x, x, x + width), anchor.y - clamp(anchor.y, y, y + height));
      return overlap * 10 + distance;
    };
    const { x, y } = candidates.reduce((best, candidate) => score(candidate) < score(best) ? candidate : best);
    occupied.push({ x, y, width, height });
    attrs(leader, { x2: clamp(anchor.x, x, x + width), y2: clamp(anchor.y, y, y + height) });
    group.insertBefore(svg("rect", {
      x, y, width, height, rx: 8, fill: "#0b131d", stroke: note.getAttribute("fill"), "stroke-opacity": .5,
    }), note);
    attrs(note, { x: x + inset, y: y + 21, "text-anchor": "start", stroke: null });
    note.replaceChildren(...rows.map((row, index) => svg("tspan", { x: x + inset, dy: index ? rowHeight : 0 }, row)));
  }

  function trendLine(cfg = {}) {
    const width = number(cfg.width, 980);
    const height = number(cfg.height, 460);
    const categories = cfg.categories || [];
    const series = cfg.series || [];
    const useEndLabels = Boolean(cfg.endLabels) && series.length > 0;
    const defaultRight = useEndLabels ? Math.min(220, Math.max(168, Math.round(width * 0.2))) : 58;
    const defaultBottom = useEndLabels && cfg.showLegend !== true ? 48 : 76;
    const padding = { left: 86, right: defaultRight, top: cfg.yCaption ? 48 : 34, bottom: defaultBottom, ...cfg.padding };
    const left = padding.left;
    const right = width - padding.right;
    const top = padding.top;
    const bottom = height - padding.bottom;
    const steps = Math.max(1, Math.floor(number(cfg.gridSteps, 4)));
    const unit = plainUnit(cfg.unit);
    const decimals = number(cfg.decimals);
    const [min, max] = domain(series.flatMap((item) => item.values || []), cfg.minY, cfg.maxY, steps);
    const x = (index) => categories.length > 1 ? lerp(left, right, index / (categories.length - 1)) : (left + right) / 2;
    const y = (value) => lerp(bottom, top, (value - min) / (max - min));
    const el = picture(width, height, "cd-trend-line");
    const grid = hiddenGroup();
    const horizontal = svg("g");
    const guides = svg("g");
    const paths = svg("g");
    const notes = svg("g");
    const defs = svg("defs");
    const id = "cd-plot-clip-" + (++chartNumber);
    el.append(defs, grid, guides, paths, notes);
    gridY(horizontal, { left, right, top, bottom, min, max, steps, decimals, unit });
    grid.appendChild(horizontal);
    if (cfg.diagonal) {
      const diagCfg = typeof cfg.diagonal === "object" ? cfg.diagonal : {};
      const diagColor = color(diagCfg.color || "slate");
      grid.appendChild(strokeLine(left, bottom, right, top, {
        class: "cd-line-diagonal", stroke: diagColor, "stroke-opacity": .46,
        "stroke-width": 1.6, "stroke-dasharray": "6 6",
      }));
      if (diagCfg.label) {
        grid.appendChild(label({
          x: lerp(left, right, 0.54) + 12, y: lerp(bottom, top, 0.54) + 20, fill: diagColor,
          "text-anchor": "start", "font-size": 15,
        }, diagCfg.label));
      }
    }
    if (cfg.yCaption) {
      grid.appendChild(label({ class: "cd-axis-caption", x: left, y: top - 18 }, cfg.yCaption));
    }

    const stride = Math.max(1, Math.floor(number(cfg.xStride, 1)));
    const lastIdx = categories.length - 1;
    const minTailGap = Math.ceil(stride * 0.75);
    categories.forEach((category, index) => {
      const keep = index === 0 || index === lastIdx || (index % stride === 0 && lastIdx - index >= minTailGap);
      if (!keep) return;
      grid.appendChild(label({ class: "cd-axis-tick", x: x(index), y: bottom + 27, "text-anchor": "middle" }, category));
    });

    const zones = (cfg.zones || []).map((zone) => {
      const start = Math.min(number(zone.fromIndex), number(zone.toIndex, zone.fromIndex));
      const end = Math.max(number(zone.fromIndex), number(zone.toIndex, zone.fromIndex));
      const padding = number(zone.padPx, 18);
      const from = Math.max(left, x(start) - padding);
      const to = Math.min(right, x(end) + padding);
      const accent = color(zone.color);
      const group = hiddenGroup();
      attrs(group, { class: "cd-line-zone", "aria-hidden": "true" });
      group.append(
        svg("rect", { x: from, y: top, width: Math.max(0, to - from), height: bottom - top, fill: accent, "fill-opacity": .095 }),
        strokeLine(from, top, from, bottom, { stroke: accent, "stroke-opacity": .35, "stroke-dasharray": "4 7" }),
        strokeLine(to, top, to, bottom, { stroke: accent, "stroke-opacity": .35, "stroke-dasharray": "4 7" }),
      );
      if (zone.label) {
        group.appendChild(label({
          x: (from + to) / 2, y: top + 22, fill: accent, "text-anchor": "middle", "font-size": 15,
        }, zone.label));
      }
      guides.appendChild(group);
      return group;
    });

    const legend = hiddenGroup();
    notes.appendChild(legend);
    const valueLabels = [];
    const lines = series.map((item, index) => {
      const lineColor = color(item.color, index);
      const strokeWidth = number(item.strokeWidth, 3.5);
      const group = hiddenGroup();
      attrs(group, { class: "cd-line-series-group", "data-series-index": index });
      const clipped = svg("g", { "clip-path": "url(#" + id + "-" + index + ")" });
      const clip = svg("clipPath", { id: id + "-" + index });
      const mask = svg("rect", { x: 0, y: 0, width: 0, height });
      clip.appendChild(mask);
      defs.appendChild(clip);
      group.appendChild(clipped);
      paths.appendChild(group);
      if (item.name) description(group, item.name);
      const points = (item.values || []).slice(0, categories.length).map((value, index) => (
        Number.isFinite(value) ? { x: x(index), y: y(value), value, index } : null
      ));
      const segments = [];
      let segment = [];
      points.forEach((point) => {
        if (point) segment.push(point);
        else if (segment.length) {
          segments.push(segment);
          segment = [];
        }
      });
      if (segment.length) segments.push(segment);

      segments.forEach((segment) => {
        const data = linePath(segment, item.curved == null ? cfg.curved !== false : item.curved);
        if (item.fillArea && segment.length > 1) {
          const baseline = y(Math.max(min, Math.min(0, max)));
          clipped.appendChild(svg("path", {
            d: data + "V" + baseline + "H" + segment[0].x + "Z",
            fill: lineColor, "fill-opacity": .12,
          }));
        }
        clipped.appendChild(svg("path", {
          class: "cd-line-series", d: data, fill: "none", stroke: lineColor,
          "stroke-width": strokeWidth, "stroke-linecap": "round", "stroke-linejoin": "round",
          "stroke-dasharray": item.dashed ? "10 8" : null,
        }));
      });

      const finite = points.filter(Boolean);
      const last = finite[finite.length - 1];
      finite.forEach((point) => {
        if (item.showDots !== false) {
          const dot = svg("circle", {
            cx: point.x, cy: point.y, r: Math.max(3.4, strokeWidth * 1.2),
            fill: lineColor, stroke: "#0b131d", "stroke-width": 2,
          });
          description(dot, categories[point.index] + " · " + format(point.value, decimals, unit));
          clipped.appendChild(dot);
        }
        const pointLabels = item.pointLabels || cfg.pointLabels;
        const tail = !useEndLabels && point === last && item.tailLabels !== false && cfg.tailLabels !== false;
        if (pointLabels || tail) {
          const afterEnd = tail && !pointLabels && point.x < width - 62;
          const lower = pointLabels === "under";
          const valueLabel = label({
            x: point.x + (afterEnd ? 12 : 0), y: point.y + (afterEnd ? 6 : lower ? 23 : -12),
            fill: lineColor, "text-anchor": afterEnd ? "start" : "middle",
            "font-family": font, "font-weight": 650, "font-size": 17,
          }, format(point.value, decimals, unit));
          clipped.appendChild(valueLabel);
          if (cfg.placeAnnotations) valueLabels.push(valueLabel);
        }
      });
      return { group, mask, item, lineColor, last, endNote: null, version: 0, traced: false };
    });

    if (useEndLabels) {
      const endSpecs = lines
        .map((line, index) => line.last ? { line, index, anchorX: line.last.x, anchorY: line.last.y, y: line.last.y } : null)
        .filter(Boolean)
        .sort((a, b) => a.anchorY - b.anchorY);
      const minGap = 24;
      const lowBound = top + 8;
      const highBound = bottom - 4;
      for (let pass = 0; pass < 6; pass++) {
        for (let i = 1; i < endSpecs.length; i++) {
          if (endSpecs[i].y - endSpecs[i - 1].y < minGap) endSpecs[i].y = endSpecs[i - 1].y + minGap;
        }
        if (endSpecs.length && endSpecs[endSpecs.length - 1].y > highBound) {
          endSpecs[endSpecs.length - 1].y = highBound;
        }
        for (let i = endSpecs.length - 2; i >= 0; i--) {
          if (endSpecs[i + 1].y - endSpecs[i].y < minGap) endSpecs[i].y = endSpecs[i + 1].y - minGap;
        }
        if (endSpecs.length && endSpecs[0].y < lowBound) endSpecs[0].y = lowBound;
      }
      const maxChars = Math.max(8, Math.floor((padding.right - 22) / 11));
      endSpecs.forEach(({ line, index, anchorX, anchorY, y: labelY }) => {
        const holder = hiddenGroup();
        attrs(holder, { class: "cd-line-end-label", "data-series-index": index });
        const elbowX = Math.max(anchorX + 6, right + 6);
        const targetX = right + 16;
        holder.appendChild(svg("polyline", {
          class: "cd-end-link",
          points: `${anchorX + 4},${anchorY} ${elbowX},${labelY} ${targetX - 3},${labelY}`,
          fill: "none", stroke: line.lineColor, "stroke-opacity": .55, "stroke-width": 1.3,
        }));
        const shortName = line.item.name && line.item.name.length > maxChars - 4
          ? line.item.name.slice(0, Math.max(4, maxChars - 5)) + "…"
          : line.item.name;
        const captionText = [shortName, format(line.last.value, decimals, unit)].filter(Boolean).join(" ");
        holder.appendChild(label({
          x: targetX, y: labelY + 6, fill: line.lineColor, "text-anchor": "start",
          "font-size": 16, "font-weight": 650,
        }, captionText));
        notes.appendChild(holder);
        line.endNote = holder;
      });
    }

    const legends = lines.filter(({ item }) => item.name).map(({ item, lineColor }) => ({
      name: item.name, color: lineColor, dashed: item.dashed,
    }));
    const showBottomLegend = cfg.showLegend != null ? cfg.showLegend : !useEndLabels;
    if (showBottomLegend && padding.bottom >= 60) {
      markLegend(legend, legends, width, left, height - 13);
    }

    const moreNotes = cfg.callouts || [];
    const occupied = [];
    const annotationPlot = { left, right, top: top + (zones.length ? 32 : 0), bottom: bottom - 4 };
    const callouts = moreNotes.concat(cfg.markers || []).map((callout, position) => {
      const reference = series[number(callout.seriesIndex)] || {};
      const index = number(callout.index, number(callout.at, NaN));
      const value = number(callout.value, number((reference.values || [])[index], NaN));
      const group = hiddenGroup();
      attrs(group, { class: "cd-line-callout", "aria-hidden": "true" });
      if (!Number.isFinite(value) || !Number.isFinite(index)) return { group };
      const atX = x(index);
      const atY = y(value);
      const bx = atX + number(callout.dx, 14);
      const by = Math.max(19, Math.min(height - 22, atY + number(callout.dy, -36)));
      const text = callout.text || callout.label;
      const end = callout.align === "end" || bx > width - 150;
      const textX = Math.max(13, Math.min(width - 13, bx));
      const highlight = color(callout.color);
      const leader = strokeLine(atX, atY, textX, by, { stroke: highlight, "stroke-width": 1.5, "stroke-opacity": .7 });
      group.append(leader, svg("circle", { cx: atX, cy: atY, r: 7, fill: "#0b131d", stroke: highlight, "stroke-width": 2 }));
      let place;
      if (text) {
        const note = label({
          x: textX, y: by - 6, fill: highlight, "text-anchor": end ? "end" : "start",
          "font-weight": 650, "font-size": 19, stroke: "#0b131d", "stroke-width": 4,
          "stroke-linejoin": "round", "paint-order": "stroke",
        }, text);
        group.appendChild(note);
        if (cfg.placeAnnotations && position < moreNotes.length) {
          occupied.push({ x: atX - 10, y: atY - 10, width: 20, height: 20 });
          place = () => {
            valueLabels.splice(0).forEach((valueLabel) => occupied.push(valueLabel.getBBox()));
            placeCallout({ note, leader, group }, { x: atX, y: atY }, annotationPlot, occupied);
          };
        }
      }
      notes.appendChild(group);
      return { group, place };
    });

    let focus = null;
    let focusRevision = 0;
    const focusedOpacity = (index) => focus == null || focus < 0 || focus === index ? 1 : .22;

    function showNote(note, delay) {
      if (!note) return;
      note.group.setAttribute("aria-hidden", "false");
      note.place?.();
      note.place = null;
      fade(note.group, delay);
    }

    function traceSeries(index, options = {}) {
      const line = lines[index];
      if (!line) return;
      const revision = ++line.version;
      const from = number(Number(line.mask.getAttribute("width")));
      if (!line.traced) line.group.style.opacity = focusedOpacity(index);
      line.traced = true;
      const dur = number(options.duration, 1180);
      const del = number(options.delay, 0);
      tween((progress) => {
        if (revision !== line.version) return;
        line.mask.setAttribute("width", lerp(from, width, ratio(progress)));
      }, { duration: dur, ...options });
      if (line.endNote) {
        tween((progress) => {
          if (revision !== line.version) return;
          line.endNote.style.opacity = ratio(progress) * focusedOpacity(index);
        }, { delay: del + Math.round(dur * 0.68), duration: 240 });
      }
    }

    return {
      el,
      showGrid(delay = 0) {
        fade(grid, delay);
        fade(legend, delay + 90);
        callouts.slice(moreNotes.length).forEach((marker) => showNote(marker, delay + 100));
      },
      traceSeries,
      traceAll({ delay = 0, duration = 1180, stagger = 100, curve } = {}) {
        lines.forEach((_, index) => traceSeries(index, { delay: delay + index * stagger, duration, curve }));
      },
      showZone(index, delay = 0) {
        if (!zones[index]) return;
        zones[index].setAttribute("aria-hidden", "false");
        fade(zones[index], delay);
      },
      showCallout(index, delay = 0) { showNote(callouts[index], delay); },
      focusSeries(index, { duration = 0 } = {}) {
        focus = index;
        attrs(el, { "data-focus-series": focus == null || focus < 0 ? null : focus });
        const revision = ++focusRevision;
        const transitions = lines.flatMap(({ group, endNote, traced }, current) => traced
          ? [
              { node: group, from: Number(group.style.opacity), to: focusedOpacity(current) },
              ...(endNote ? [{ node: endNote, from: Number(endNote.style.opacity), to: focusedOpacity(current) }] : []),
            ]
          : []);
        tween((progress) => {
          if (revision !== focusRevision) return;
          transitions.forEach(({ node, from, to }) => { node.style.opacity = lerp(from, to, progress); });
        }, { duration });
      },
    };
  }

  function morphBars(cfg = {}) {
    const width = number(cfg.width, 980);
    const height = number(cfg.height, 460);
    const { left, right, top, bottom } = { left: 82, right: 24, top: 37, bottom: 76, ...cfg.padding };
    const farEdge = width - right;
    const foot = height - bottom;
    const steps = Math.max(1, Math.floor(number(cfg.gridSteps, 4)));
    const el = picture(width, height, "cd-morph-bars");
    const grid = svg("g");
    const categoryLayer = svg("g");
    const bars = svg("g");
    const threshold = svg("g");
    const legend = svg("g");
    const figures = [];
    let categories = cfg.categories || [];
    let revision = 0;
    el.append(grid, categoryLayer, bars, threshold, legend);

    function getFigure(groupIndex, categoryIndex) {
      const figuresForGroup = figures[groupIndex] || (figures[groupIndex] = []);
      if (!figuresForGroup[categoryIndex]) {
        const node = svg("g");
        const bar = svg("rect", { class: "cd-col-bar", rx: 5 });
        const caption = label({
          class: "cd-col-value", fill: ink, "font-size": 19, "font-family": font,
          "text-anchor": "middle", "font-weight": 650,
        });
        node.append(bar, caption);
        bars.appendChild(node);
        figuresForGroup[categoryIndex] = {
          node, bar, caption, current: { x: 0, y: foot, width: 0, height: 0, labelY: foot - 9, value: 0, alpha: 0 },
        };
      }
      return figuresForGroup[categoryIndex];
    }

    function relabel(labels) {
      categories = labels || [];
      const band = (farEdge - left) / Math.max(1, categories.length);
      categoryLayer.replaceChildren(...categories.map((name, index) => label({
        x: left + band * (index + .5), y: foot + 27, class: "cd-col-cat", "text-anchor": "middle",
        "font-size": categories.length > 8 ? 16 : 19,
      }, name)));
    }

    function update(options = {}) {
      if (options.categories) relabel(options.categories);
      const settings = { ...cfg, ...options };
      const series = settings.series || [];
      const unit = settings.unit || "";
      const decimals = number(settings.decimals);
      const groups = Math.max(1, series.length);
      const [min, max] = domain(series.flatMap((item) => item.values || []), settings.minY, settings.maxY, steps);
      const y = (value) => lerp(foot, top, (value - min) / (max - min));
      const base = y(Math.max(min, Math.min(0, max)));
      const band = (farEdge - left) / Math.max(1, categories.length);
      const groupWidth = Math.min(band * .76, groups * 95);
      const slot = groupWidth / groups;
      const barWidth = slot * .82;
      const change = ++revision;
      const transitions = [];

      for (let groupIndex = 0; groupIndex < Math.max(series.length, figures.length); groupIndex++) {
        const item = series[groupIndex];
        const columns = figures[groupIndex] || [];
        for (let index = 0; index < Math.max(categories.length, columns.length); index++) {
          const value = item && (item.values || [])[index];
          const figure = getFigure(groupIndex, index);
          const shown = Number.isFinite(value) && index < categories.length;
          const mid = left + band * (index + .5) - groupWidth / 2 + slot * (groupIndex + .5);
          const end = y(shown ? value : 0);
          const target = {
            x: shown ? mid - barWidth / 2 : figure.current.x,
            y: Math.min(base, end), width: shown ? barWidth : figure.current.width,
            height: shown ? Math.abs(base - end) : 0, value: shown ? value : 0,
            labelY: end + (end > base ? 22 : -10), alpha: shown ? 1 : 0,
          };
          const from = figure.current.alpha ? { ...figure.current } : {
            ...target, height: 0, y: base, labelY: base - 10, value: 0, alpha: 0,
          };
          if (shown) figure.bar.setAttribute("fill", color(item.color, groupIndex));
          transitions.push({ figure, from, target });
        }
      }

      gridY(grid, { left, right: farEdge, top, bottom: foot, min, max, steps, decimals, unit });
      legend.replaceChildren();
      markLegend(legend, series.filter((item) => item.name).map((item) => ({
        name: item.name, color: color(item.color, series.indexOf(item)),
      })), width, left, height - 13);
      threshold.replaceChildren();
      if (settings.threshold && Number.isFinite(settings.threshold.value)) {
        const boundary = y(settings.threshold.value);
        const chroma = color(settings.threshold.color || "coral");
        const textFill = settings.threshold.color === "slate" ? quiet : chroma;
        threshold.append(
          strokeLine(left, boundary, farEdge, boundary, { stroke: chroma, "stroke-opacity": .75, "stroke-width": 1.5, "stroke-dasharray": "6 6" }),
          label({
            x: farEdge - 4, y: boundary - 9, fill: textFill, "text-anchor": "end", "font-size": 15.5, "font-weight": 500,
            stroke: "#070c13", "stroke-width": 7, "stroke-linejoin": "round", "paint-order": "stroke",
          }, settings.threshold.label || format(settings.threshold.value, decimals, unit)),
        );
      }

      tween((progress) => {
        if (change !== revision) return;
        const fraction = ratio(progress);
        transitions.forEach(({ figure, from, target }) => {
          const state = figure.current;
          Object.keys(state).forEach((key) => { state[key] = lerp(from[key], target[key], fraction); });
          const { x, y, width, height, labelY, alpha, value } = state;
          figure.node.style.opacity = alpha;
          attrs(figure.bar, { x, y, width, height });
          attrs(figure.caption, { x: x + width / 2, y: labelY });
          figure.caption.textContent = format(value, decimals, unit);
        });
      }, { duration: 820, delay: 0, ...settings });
    }

    relabel(categories);
    return { el, update, relabel };
  }

  function rankBoard(cfg = {}) {
    const width = number(cfg.width, 980);
    const rowHeight = Math.max(24, number(cfg.rowHeight, 54));
    const nameWidth = number(cfg.nameWidth, 210);
    const valueWidth = number(cfg.valueWidth, 112);
    const entries = cfg.entries || [];
    const top = 30;
    const el = sizedBox("cd-rank-board", width);
    const table = html("div", "cd-rank-plot", { position: "relative", height: px(top + entries.length * rowHeight) });
    const rowLayer = html("div", "cd-rank-rows");
    const guide = html("div", "cd-rank-baseline", {
      position: "absolute", zIndex: 2, pointerEvents: "none", left: px(nameWidth), right: px(valueWidth),
      top: "0", bottom: "0", display: "none",
    });
    const guideLine = html("div", "", {
      position: "absolute", top: "22px", bottom: "0", borderLeft: "1px dashed rgba(230,239,250,.56)",
    });
    const guideLabel = html("span", "", {
      position: "absolute", top: "0", color: quiet, fontSize: "15px", whiteSpace: "nowrap",
    });
    guide.append(guideLine, guideLabel);
    table.append(rowLayer, guide);
    el.appendChild(table);

    let revision = 0;
    let spotlight = null;
    const rows = entries.map((entry, index) => {
      const { name, note } = typeof entry === "string" ? { name: entry } : entry;
      const row = html("div", "cd-rank-row", {
        position: "absolute", inset: "0 0 auto", display: "grid",
        gridTemplateColumns: px(nameWidth) + " minmax(0,1fr) " + px(valueWidth), alignItems: "center", height: px(rowHeight),
      });
      row.dataset.rowIndex = String(index);
      const rank = html("span", "cd-rank-index cd-num", {
        flex: "0 0 24px", color: quiet, fontSize: "14px", textAlign: "right", paddingRight: "10px",
      });
      const names = html("div", "cd-rank-name", {
        minWidth: "0", overflow: "hidden", color: ink, fontSize: rowHeight < 45 ? "17px" : "19px",
      });
      const truncate = { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", display: "block" };
      const heading = html("span", "", truncate, name);
      const noteLabel = html("small", "", { ...truncate, color: quiet, fontSize: "13px" }, note);
      const identification = html("div", "", { display: "flex", alignItems: "center", minWidth: "0", paddingRight: "12px" });
      const rail = html("div", "cd-rank-rail", {
        position: "relative", height: px(Math.min(24, rowHeight * .47)), borderRadius: "4px", background: track,
      });
      const bar = html("i", "cd-rank-bar", {
        position: "absolute", inset: "0 auto 0 0", width: "0", borderRadius: "4px",
      });
      const marker = html("i", "cd-rank-tick", {
        position: "absolute", top: "-3px", bottom: "-3px", display: "none", width: "2px", background: "#fff",
      });
      const value = html("span", "cd-rank-value cd-num", {
        paddingLeft: "12px", color: ink, fontSize: rowHeight < 45 ? "16px" : "19px", fontWeight: "600",
        whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
      });
      heading.title = [name, note].filter(Boolean).join(" · ");
      names.appendChild(heading);
      if (note && rowHeight >= 36) names.appendChild(noteLabel);
      identification.append(rank, names);
      rail.append(bar, marker);
      row.append(identification, rail, value);
      row.style.opacity = 0;
      rowLayer.appendChild(row);
      return {
        row, rank, rail, bar, marker, value, missing: false, naLabel: "—", extraText: "",
        state: { y: top + index * rowHeight, start: 0, end: 0, value: 0, alpha: 0 },
      };
    });

    function rowAlpha(index, missing) {
      if (missing) return 0.46;
      if (!spotlight || !spotlight.size) return 1;
      return spotlight.has(index) ? 1 : 0.36;
    }

    function update(options = {}) {
      const settings = { ...cfg, ...options };
      const {
        values = [], ticks = [], extras = [], naTexts = [], naText = "—",
        baseline, direction, sortable = true, highlightColor,
      } = settings;
      const isMissing = (idx) => values[idx] == null || typeof values[idx] === "boolean" || !Number.isFinite(Number(values[idx]));
      const finiteVals = rows.map((_, idx) => isMissing(idx) ? NaN : Number(values[idx])).filter(Number.isFinite);
      const axisValues = finiteVals.concat(ticks.filter(Number.isFinite), baseline && Number.isFinite(baseline.value) ? [baseline.value] : []);
      const min = number(settings.minVal, Math.min(0, ...axisValues));
      const end = number(settings.maxVal, Math.max(0, ...axisValues));
      const max = end > min ? end : min + 1;
      const place = (value) => ratio((value - min) / (max - min)) * 100;
      const change = ++revision;
      const order = rows.map((_, index) => index);
      if (sortable) {
        const factor = direction === "asc" ? 1 : -1;
        order.sort((a, b) => {
          const ma = isMissing(a);
          const mb = isMissing(b);
          if (ma !== mb) return ma ? 1 : -1;
          if (ma) return a - b;
          return (Number(values[a]) - Number(values[b])) * factor || (a - b);
        });
      }

      const hasExtraOrNa = rows.some((_, idx) => Boolean(extras[idx]) || (isMissing(idx) && String(naTexts[idx] || naText).length > 5));
      const dynValWidth = Math.max(valueWidth, hasExtraOrNa ? 176 : valueWidth);
      guide.style.right = px(dynValWidth);
      guide.style.display = baseline && Number.isFinite(baseline.value) ? "" : "none";
      if (guide.style.display !== "none") {
        const x = place(baseline.value);
        guideLine.style.left = x + "%";
        guideLabel.style.left = x + "%";
        guideLabel.style.transform = x > 62 ? "translateX(calc(-100% - 6px))" : "translateX(6px)";
        guideLabel.textContent = baseline.label || format(baseline.value, settings.decimals, settings.unit);
      }

      let validRank = 0;
      const transitions = order.map((sourceIndex, slotIndex) => {
        const row = rows[sourceIndex];
        const missing = isMissing(sourceIndex);
        row.row.style.gridTemplateColumns = px(nameWidth) + " minmax(0,1fr) " + px(dynValWidth);
        row.row.classList.toggle("is-na", missing);
        row.missing = missing;
        row.naLabel = String(naTexts[sourceIndex] || naText);
        row.extraText = extras[sourceIndex] ? " · " + extras[sourceIndex] : "";
        row.rail.style.opacity = missing ? "0.2" : "1";
        if (missing) {
          row.rank.textContent = "—";
          row.marker.style.display = "none";
          const target = { y: top + slotIndex * rowHeight, start: place(0), end: place(0), value: 0, alpha: rowAlpha(sourceIndex, true) };
          const from = row.state.alpha ? { ...row.state } : { ...row.state, y: target.y, start: place(0), end: place(0) };
          return { row, from, target };
        }
        validRank += 1;
        const value = Number(values[sourceIndex]);
        const barColor = typeof highlightColor === "function" ? highlightColor(sourceIndex, value) : highlightColor;
        row.rank.textContent = validRank;
        row.bar.style.background = color(barColor || "blue");
        row.marker.style.display = Number.isFinite(ticks[sourceIndex]) ? "" : "none";
        if (row.marker.style.display !== "none") row.marker.style.left = place(ticks[sourceIndex]) + "%";
        const target = { y: top + slotIndex * rowHeight, start: place(0), end: place(value), value, alpha: rowAlpha(sourceIndex, false) };
        const from = row.state.alpha ? { ...row.state } : { ...row.state, y: target.y, start: place(0), end: place(0) };
        return { row, from, target };
      });

      tween((progress) => {
        if (change !== revision) return;
        const fraction = ratio(progress);
        transitions.forEach(({ row, from, target }) => {
          const state = row.state;
          Object.keys(state).forEach((key) => { state[key] = lerp(from[key], target[key], fraction); });
          row.row.style.transform = "translateY(" + px(state.y) + ")";
          row.row.style.opacity = state.alpha;
          row.bar.style.left = Math.min(state.start, state.end) + "%";
          row.bar.style.width = row.missing ? "0%" : Math.abs(state.end - state.start) + "%";
          row.value.textContent = row.missing
            ? row.naLabel
            : format(state.value, settings.decimals, settings.unit) + (fraction > 0.65 ? row.extraText : "");
          row.value.style.color = row.missing ? quiet : ink;
          row.value.style.fontWeight = row.missing ? "450" : "600";
        });
        if (fraction === 1) rowLayer.append(...transitions.map(({ row }) => row.row));
      }, { duration: 800, delay: 0, ...settings });
    }

    function focusRows(indices, { tone = "coral", duration = 260 } = {}) {
      spotlight = Array.isArray(indices) && indices.length ? new Set(indices) : null;
      const highlightPaint = color(tone);
      const change = ++revision;
      const transitions = rows.map((row, idx) => {
        const hit = spotlight ? spotlight.has(idx) : false;
        row.row.classList.toggle("is-spotlight", hit);
        if (hit && !row.missing) row.bar.style.background = highlightPaint;
        return { row, fromAlpha: row.state.alpha || 1, toAlpha: rowAlpha(idx, row.missing) };
      });
      tween((progress) => {
        if (change !== revision) return;
        const f = ratio(progress);
        transitions.forEach(({ row, fromAlpha, toAlpha }) => {
          row.state.alpha = lerp(fromAlpha, toAlpha, f);
          row.row.style.opacity = row.state.alpha;
        });
      }, { duration });
    }

    return { el, update, focusRows };
  }

  function rangeSpan(cfg = {}) {
    const width = number(cfg.width, 980);
    const items = cfg.items || [];
    const height = number(cfg.rowHeight, 68);
    const nameWidth = number(cfg.nameWidth, 220);
    const [leading, trailing] = cfg.railPad || [50, 60];
    const start = nameWidth + leading;
    const end = width - trailing;
    const decimals = number(cfg.decimals);
    const unit = cfg.unit || "";
    const numbers = items.flatMap(({ low, high }) => [low, high]).filter(Number.isFinite);
    const min = number(cfg.minVal, Math.min(0, ...numbers));
    const max = number(cfg.maxVal, Math.max(min + 1, ...numbers));
    const position = (value) => lerp(start, end, ratio((value - min) / (max - min || 1)));
    const el = picture(width, items.length * height + (items.length ? 28 : 0), "cd-range-span");
    const accent = color(cfg.highColor || "violet");
    const neutral = color(cfg.lowColor || "slate");
    const rows = items.map((item, index) => {
      const row = svg("g");
      const y = index * height + height / 2;
      const x1 = position(number(item.low, min));
      const x2 = position(number(item.high, min));
      const close = Math.abs(x2 - x1) < 128;
      const lowText = label({
        x: x1 - (close ? 6 : 0), y: y - 12, fill: quiet, "text-anchor": close ? "end" : "middle",
        "font-family": font, "font-weight": 650, "font-size": 18,
      }, format(number(item.low), decimals, unit));
      const highText = label({
        x: x2 + (close ? 6 : 0), y: y - 12, fill: accent, "text-anchor": close ? "start" : "middle",
        "font-family": font, "font-weight": 650, "font-size": 18,
      }, format(number(item.high), decimals, unit));
      const lowTag = label({
        x: x1 - (close ? 6 : 0), y: y + 24, "font-size": 15, "text-anchor": close ? "end" : "middle",
      }, item.lowTag);
      const highTag = label({
        x: x2 + (close ? 6 : 0), y: y + 24, "font-size": 15, "text-anchor": close ? "start" : "middle",
      }, item.highTag);
      const segment = strokeLine(x1, y, x1, y, { stroke: accent, "stroke-opacity": .72, "stroke-width": 5, "stroke-linecap": "round" });
      const low = svg("circle", { cx: x1, cy: y, r: 6, fill: neutral, stroke: "#0b131d", "stroke-width": 2 });
      const high = svg("circle", { cx: x1, cy: y, r: 7, fill: accent, stroke: "#0b131d", "stroke-width": 2 });
      const span = hiddenGroup();
      span.append(segment, low, high, lowText, highText, lowTag, highTag);
      const autoBadge = item.badge || (cfg.showRatio && Number(item.low) > 0 && Number(item.high) > 0
        ? "×" + format(Number(item.high) / Number(item.low), 1)
        : "");
      row.append(
        label({ x: 5, y: y + (autoBadge ? -2 : 6), fill: ink, "font-size": 20, "font-weight": 600 }, item.name),
        strokeLine(start, y, end, y, { stroke: track, "stroke-width": 2 }),
        span,
      );
      if (autoBadge) row.appendChild(label({ x: 5, y: y + 20, fill: accent, "font-family": font, "font-weight": 650, "font-size": 15 }, autoBadge));
      el.appendChild(row);
      return { span, segment, high, x1, x2 };
    });

    if (items.length) {
      const y = items.length * height;
      [0, .25, .5, .75, 1].forEach((point) => {
        el.appendChild(label({
          x: lerp(start, end, point), y: y + 19, "text-anchor": "middle", "font-size": 15, class: "cd-axis-tick",
        }, format(lerp(min, max, point), decimals, unit)));
      });
    }

    return {
      el,
      expand(delay = 0, stagger = 90) {
        rows.forEach(({ span, segment, high, x1, x2 }, index) => {
          tween((progress) => {
            const fraction = ratio(progress);
            const x = lerp(x1, x2, fraction);
            span.style.opacity = ratio(fraction * 3);
            segment.setAttribute("x2", x);
            high.setAttribute("cx", x);
          }, { delay: delay + stagger * index, duration: 590 });
        });
      },
    };
  }

  function htmlLegend(items) {
    const legend = html("div", "cd-legend", {
      display: "flex", flexWrap: "wrap", gap: "7px 22px", alignItems: "center",
      color: quiet, fontSize: "16px", lineHeight: "1.25",
    });
    items.forEach((item, index) => {
      const term = html("span", "", { display: "inline-flex", alignItems: "center", gap: "8px" });
      const chip = html("i", "", {
        flex: "0 0 10px", width: "10px", height: "10px", borderRadius: "2px", background: color(item.color, index),
      });
      term.append(chip, html("span", "", null, item.name));
      legend.appendChild(term);
    });
    return legend;
  }

  function hundredBar(cfg = {}) {
    const width = number(cfg.width, 900);
    const labelWidth = number(cfg.labelWidth, 180);
    const rowHeight = number(cfg.rowHeight, 42);
    const segments = cfg.segments || [];
    const categories = cfg.rows || [];
    const decimals = number(cfg.decimals, 1);
    const el = sizedBox("cd-hundred-bar", width);
    const legend = htmlLegend(segments);
    Object.assign(legend.style, { marginTop: "16px", opacity: 0 });
    const rows = categories.map((category, rowIndex) => {
      const row = html("div", "cd-hbar-row", {
        display: "grid", gridTemplateColumns: px(labelWidth) + " minmax(0,1fr)",
        gap: "0 8px", alignItems: "center", marginBottom: "10px",
      });
      const name = html("span", "cd-hbar-label", {
        color: ink, fontWeight: "600", fontSize: "17px", lineHeight: "1.15", paddingRight: "4px",
      }, category);
      const rail = html("div", "cd-hbar-rail", {
        height: px(rowHeight), position: "relative", overflow: "hidden", background: track, borderRadius: "5px",
      });
      const fills = html("div", "", { position: "absolute", inset: "0", clipPath: "inset(0 100% 0 0)" });
      const small = html("div", "", {
        gridColumn: 2, display: "flex", flexWrap: "wrap", justifyContent: "flex-end",
        gap: "4px 15px", fontSize: "14px", marginTop: "4px", opacity: 0,
      });
      let left = 0;
      segments.forEach((item, index) => {
        const value = Math.max(0, number((item.values || [])[rowIndex]));
        const span = Math.max(0, Math.min(100 - left, value));
        if (!span) return;
        const fill = color(item.color, index);
        const caption = format(value, decimals, "%");
        const room = (width - labelWidth - 8) * span / 100;
        const fitted = room >= caption.length * 9 + 10;
        const segment = html("div", "cd-hbar-segment", {
          position: "absolute", inset: "0 auto 0 " + left + "%", width: span + "%", background: fill,
          color: item.textColor || "#071120", display: "grid", placeItems: "center",
          fontFamily: font, fontSize: "17px", fontWeight: "700", whiteSpace: "nowrap", overflow: "hidden",
        }, fitted ? caption : null);
        segment.title = item.name + " · " + caption;
        fills.appendChild(segment);
        if (!fitted) {
          const key = html("span", "", { color: fill }, item.name + " " + caption);
          small.appendChild(key);
        }
        left += span;
      });
      row.append(name, rail);
      rail.appendChild(fills);
      if (small.childElementCount) row.appendChild(small);
      el.appendChild(row);
      return { fills, small };
    });
    if (segments.length) el.appendChild(legend);

    return {
      el,
      expand(delay = 0) {
        rows.forEach(({ fills, small }, index) => {
          tween((progress) => {
            const fraction = ratio(progress);
            fills.style.clipPath = "inset(0 " + ((1 - fraction) * 100) + "% 0 0)";
            small.style.opacity = ratio((fraction - .55) / .45);
          }, { delay: delay + index * 95, duration: 670 });
        });
        fade(legend, delay + 190);
      },
    };
  }

  function arc(center, radius, start, sweep) {
    if (sweep <= 0) return "";
    const point = (angle) => [center + Math.cos(angle) * radius, center + Math.sin(angle) * radius].join(",");
    if (sweep >= Math.PI * 2 - 1e-6) {
      const middle = point(start + Math.PI);
      return "M" + point(start) + "A" + radius + "," + radius + " 0 0,1 " + middle +
        "A" + radius + "," + radius + " 0 0,1 " + point(start);
    }
    return "M" + point(start) + "A" + radius + "," + radius + " 0 " +
      (sweep > Math.PI ? "1" : "0") + ",1 " + point(start + sweep);
  }

  function ringBreakdown(cfg = {}) {
    const diameter = Math.max(40, number(cfg.diameter, 260));
    const thickness = Math.max(1, Math.min(diameter / 2 - 4, number(cfg.thickness, 37)));
    const slices = cfg.slices || [];
    const amounts = slices.map((slice) => Math.max(0, number(slice.value)));
    const total = amounts.reduce((sum, value) => sum + value, 0);
    const center = diameter / 2;
    const radius = center - thickness / 2 - 3;
    const el = html("div", "cd-ring-breakdown", {
      display: "flex", alignItems: "center", gap: "24px", maxWidth: "100%", minWidth: "0",
    });
    const disc = html("div", "cd-ring-graphic", { position: "relative", width: px(diameter), flex: "0 0 " + px(diameter) });
    const plot = picture(diameter, diameter, "cd-ring-svg");
    const core = html("div", "cd-ring-core", {
      position: "absolute", inset: "0", display: "flex", flexDirection: "column", justifyContent: "center",
      alignItems: "center", textAlign: "center", pointerEvents: "none", opacity: 0,
    });
    const content = cfg.center || {};
    core.appendChild(html("b", "cd-num", {
      color: ink, fontFamily: font, fontWeight: "650", fontSize: px(Math.min(43, diameter * .17)), lineHeight: "1.14",
    }, content.value == null ? format(total, cfg.decimals, cfg.unit) : content.value));
    if (content.label) {
      core.appendChild(html("span", "", { color: quiet, fontSize: "16px", maxWidth: "75%", marginTop: "5px" }, content.label));
    }
    plot.appendChild(svg("circle", {
      cx: center, cy: center, r: radius, fill: "none", stroke: track, "stroke-width": thickness,
    }));

    let angle = -Math.PI / 2;
    const wedges = slices.map((item, index) => {
      const value = amounts[index];
      const length = total > 0 ? Math.PI * 2 * value / total : 0;
      const gap = length < Math.PI * 2 - 1e-6 ? Math.min(.032, length / 4) : 0;
      const point = angle + gap / 2;
      angle += length;
      const shape = svg("path", {
        class: "cd-ring-slice", fill: "none", stroke: color(item.color, index), "stroke-width": thickness,
      });
      const decimals = cfg.decimals == null && !Number.isInteger(value) ? 1 : cfg.decimals;
      description(shape, item.label + " · " + format(value, decimals, cfg.unit));
      plot.appendChild(shape);
      return { shape, start: point, length: length - gap };
    });
    disc.append(plot, core);
    el.appendChild(disc);

    const list = html("ul", "cd-ring-list", {
      display: "grid", gap: "0", flex: "1 1 auto", padding: "0", margin: "0",
      listStyle: "none", minWidth: "0", opacity: 0,
    });
    if (cfg.showList !== false) {
      slices.forEach((item, index) => {
        const row = html("li", "", {
          display: "grid", gridTemplateColumns: "11px minmax(0,1fr) auto", alignItems: "center",
          gap: "10px", minWidth: "0", padding: "9px 0", borderBottom: "1px solid " + track,
        });
        const key = html("i", "", { width: "11px", height: "11px", borderRadius: "2px", background: color(item.color, index) });
        const words = html("div", "", { display: "grid", gap: "2px", minWidth: "0" });
        words.appendChild(html("span", "", { color: ink, fontSize: "17px", lineHeight: "1.2" }, item.label));
        if (item.hint) words.appendChild(html("small", "", { color: quiet, fontSize: "14px" }, item.hint));
        const value = amounts[index];
        const valueDecimals = cfg.decimals == null && !Number.isInteger(value) ? 1 : cfg.decimals;
        const output = format(value, valueDecimals, cfg.unit);
        const share = total > 0 ? format(value / total * 100, 1, "%") : "";
        const metric = html("span", "", { display: "grid", gap: "2px", textAlign: "right", whiteSpace: "nowrap" });
        metric.appendChild(html("b", "cd-num", { color: ink, fontSize: "19px" }, output));
        if (share) metric.appendChild(html("small", "cd-num", { color: quiet, fontSize: "14px" }, share));
        row.append(key, words, metric);
        list.appendChild(row);
      });
      if (slices.length) el.appendChild(list);
    }

    return {
      el,
      reveal(delay = 0) {
        tween((progress) => {
          const fraction = ratio(progress);
          const visible = fraction * Math.PI * 2;
          wedges.forEach(({ shape, start, length }) => {
            const filled = Math.max(0, Math.min(length, visible - start - Math.PI / 2));
            shape.setAttribute("d", arc(center, radius, start, filled));
          });
        }, { delay, duration: 990 });
        fade(core, delay + 120);
        fade(list, delay + 210);
      },
    };
  }

  function particleCloud(width, height, count, cfg = {}) {
    const el = html("canvas", "cd-particle-cloud", {
      width: px(width), maxWidth: "100%", height: "auto", display: "block",
    });
    const total = Math.max(0, Math.floor(number(count)));
    const pixelRatio = Math.max(1, Math.min(2, number(window.devicePixelRatio, 1)));
    const colors = (cfg.colors && cfg.colors.length ? cfg.colors : ["blue", "accent"]).map((entry, idx) => color(entry, idx));
    const colorCount = colors.length;
    const alphaSteps = 32;
    const bucketCount = colorCount * (alphaSteps + 1);
    el.width = Math.round(width * pixelRatio);
    el.height = Math.round(height * pixelRatio);
    const context = el.getContext("2d");
    if (context) context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

    const curX = new Float32Array(total);
    const curY = new Float32Array(total);
    const curAlpha = new Float32Array(total);
    const curSize = new Float32Array(total);
    const curColor = new Uint8Array(total);

    const fromX = new Float32Array(total);
    const fromY = new Float32Array(total);
    const fromAlpha = new Float32Array(total);
    const fromSize = new Float32Array(total);
    const fromColor = new Uint8Array(total);

    const toX = new Float32Array(total);
    const toY = new Float32Array(total);
    const toAlpha = new Float32Array(total);
    const toSize = new Float32Array(total);
    const toPhase = new Float32Array(total);
    const toColor = new Uint8Array(total);

    const head = new Int32Array(bucketCount);
    const next = new Int32Array(total);
    const tau = Math.PI * 2;
    let revision = 0;

    function draw() {
      if (!context) return;
      context.clearRect(0, 0, width, height);
      if (!total) return;
      head.fill(-1);
      for (let i = total - 1; i >= 0; i--) {
        const sz = curSize[i];
        if (sz <= 0.05) continue;
        const q = Math.round(curAlpha[i] * alphaSteps);
        if (q <= 0) continue;
        const b = curColor[i] * (alphaSteps + 1) + (q > alphaSteps ? alphaSteps : q);
        next[i] = head[b];
        head[b] = i;
      }
      const circular = Boolean(cfg.circular);
      for (let c = 0; c < colorCount; c++) {
        let styleSet = false;
        const base = c * (alphaSteps + 1);
        for (let q = 1; q <= alphaSteps; q++) {
          let idx = head[base + q];
          if (idx < 0) continue;
          if (!styleSet) {
            context.fillStyle = colors[c];
            styleSet = true;
          }
          context.globalAlpha = q / alphaSteps;
          if (circular) {
            context.beginPath();
            let inBatch = 0;
            while (idx >= 0) {
              const r = curSize[idx] * 0.5;
              const x = curX[idx];
              const y = curY[idx];
              context.moveTo(x + r, y);
              context.arc(x, y, r, 0, tau);
              inBatch += 1;
              if (inBatch >= 2048) {
                context.fill();
                context.beginPath();
                inBatch = 0;
              }
              idx = next[idx];
            }
            if (inBatch > 0) context.fill();
          } else {
            while (idx >= 0) {
              const sz = curSize[idx];
              context.fillRect(curX[idx] - sz * 0.5, curY[idx] - sz * 0.5, sz, sz);
              idx = next[idx];
            }
          }
        }
      }
      context.globalAlpha = 1;
    }

    function applyTarget(index, point, targetX, targetY, targetAlpha, targetSize, targetColor, targetPhase) {
      const p = point || {};
      targetX[index] = number(p.x, curX[index]);
      targetY[index] = number(p.y, curY[index]);
      targetAlpha[index] = ratio(number(p.alpha, 1));
      targetSize[index] = Math.max(0, number(p.size, 5));
      targetColor[index] = Math.max(0, Math.min(colorCount - 1, Math.floor(number(p.colorIdx, curColor[index]))));
      if (targetPhase) targetPhase[index] = ratio(number(p.phase, 0));
    }

    function seedLayout(layout) {
      revision += 1;
      for (let i = 0; i < total; i++) {
        applyTarget(i, layout(i), curX, curY, curAlpha, curSize, curColor, null);
      }
      draw();
    }

    function morphTo(layout, options = {}) {
      const decision = ++revision;
      const duration = Math.max(1, number(options.duration, 940));
      const spread = Math.max(0, number(options.spread, 260));
      const length = duration + spread;
      fromX.set(curX);
      fromY.set(curY);
      fromAlpha.set(curAlpha);
      fromSize.set(curSize);
      fromColor.set(curColor);
      for (let i = 0; i < total; i++) {
        applyTarget(i, layout(i), toX, toY, toAlpha, toSize, toColor, toPhase);
      }
      tween((progress) => {
        if (decision !== revision) return;
        const time = ratio(progress) * length;
        for (let i = 0; i < total; i++) {
          const local = ratio((time - spread * toPhase[i]) / duration);
          const fraction = local * local * (3 - 2 * local);
          curX[i] = fromX[i] + (toX[i] - fromX[i]) * fraction;
          curY[i] = fromY[i] + (toY[i] - fromY[i]) * fraction;
          curAlpha[i] = fromAlpha[i] + (toAlpha[i] - fromAlpha[i]) * fraction;
          curSize[i] = fromSize[i] + (toSize[i] - fromSize[i]) * fraction;
          curColor[i] = fraction < 0.5 ? fromColor[i] : toColor[i];
        }
        draw();
      }, { ...options, duration: length });
    }

    return { el, seedLayout, morphTo };
  }

  function funnelLayouts({ width, height, count, stages = [] }) {
    const total = Math.max(1, Math.floor(number(count, 1)));
    const padX = 18;
    const padY = 18;
    const usableW = Math.max(40, width - padX * 2);
    const usableH = Math.max(40, height - padY * 2);
    const cols = Math.max(1, Math.ceil(Math.sqrt(total * (usableW / usableH))));
    const rows = Math.max(1, Math.ceil(total / cols));
    const cellW = usableW / cols;
    const cellH = usableH / rows;
    const baseSize = Math.max(1.5, Math.min(6.2, Math.min(cellW, cellH) * 0.66));
    const rng = animation.seededRandom(202611);
    const order = new Int32Array(total);
    for (let i = 0; i < total; i++) order[i] = i;
    for (let i = total - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      const tmp = order[i];
      order[i] = order[j];
      order[j] = tmp;
    }
    const gx = new Float32Array(total);
    const gy = new Float32Array(total);
    const wave = new Float32Array(total);
    for (let i = 0; i < total; i++) {
      const slot = order[i];
      const c = slot % cols;
      const r = Math.floor(slot / cols);
      gx[i] = padX + (c + 0.5) * cellW;
      gy[i] = padY + (r + 0.5) * cellH;
      wave[i] = ratio((c / Math.max(1, cols - 1)) * 0.65 + (r / Math.max(1, rows - 1)) * 0.35);
    }
    const golden = Math.PI * (3 - Math.sqrt(5));
    return stages.map((stage, stageIdx) => {
      const keep = Math.max(0, Math.min(total, Math.round(number(stage.count, total))));
      const colorIdx = number(stage.colorIdx, stageIdx);
      const isFinalSpiral = stages.length > 1 && stageIdx === stages.length - 1 && stage.spiral !== false;
      const maxRadius = Math.min(usableW, usableH) * 0.34;
      const spiralDot = Math.max(baseSize * 1.35, Math.min(8.5, maxRadius / Math.max(4, Math.sqrt(keep)) * 0.92));
      return (i) => {
        if (i < keep) {
          if (isFinalSpiral) {
            const r = maxRadius * Math.sqrt((i + 0.5) / Math.max(1, keep));
            const theta = i * golden;
            return {
              x: width * 0.5 + Math.cos(theta) * r,
              y: height * 0.5 + Math.sin(theta) * r,
              size: spiralDot,
              alpha: 0.96,
              colorIdx,
              phase: wave[i] * 0.7,
            };
          }
          return { x: gx[i], y: gy[i], size: baseSize, alpha: 0.9, colorIdx, phase: wave[i] };
        }
        return {
          x: gx[i],
          y: gy[i],
          size: Math.max(1.2, baseSize * 0.78),
          alpha: isFinalSpiral ? 0.045 : 0.09,
          colorIdx: 0,
          phase: wave[i] * 0.5,
        };
      };
    });
  }

  function marimekkoLayouts({ width, height, count, tiers = [] }) {
    const total = Math.max(1, Math.floor(number(count, 1)));
    const padX = 16;
    const padTop = 34;
    const padBottom = 26;
    const usableW = Math.max(80, width - padX * 2);
    const usableH = Math.max(60, height - padTop - padBottom);

    const cols = Math.max(1, Math.ceil(Math.sqrt(total * (usableW / usableH))));
    const rows = Math.max(1, Math.ceil(total / cols));
    const cellW = usableW / cols;
    const cellH = usableH / rows;
    const uniSize = Math.max(2, Math.min(7.5, Math.min(cellW, cellH) * 0.68));

    const tierOf = new Uint8Array(total);
    const rankInTier = new Int32Array(total);
    const scaledCounts = [];
    let rawSum = tiers.reduce((acc, t) => acc + Math.max(0, number(t.count)), 0) || total;
    let assigned = 0;
    tiers.forEach((t, idx) => {
      const c = idx === tiers.length - 1
        ? Math.max(0, total - assigned)
        : Math.min(total - assigned, Math.round(Math.max(0, number(t.count)) / rawSum * total));
      scaledCounts.push(c);
      for (let k = 0; k < c && assigned + k < total; k++) {
        tierOf[assigned + k] = idx;
        rankInTier[assigned + k] = k;
      }
      assigned += c;
    });

    const uniform = (i) => {
      const c = i % cols;
      const r = Math.floor(i / cols);
      const tIdx = tierOf[i];
      return {
        x: padX + (c + 0.5) * cellW,
        y: padTop + (r + 0.5) * cellH,
        size: uniSize,
        alpha: 0.9,
        colorIdx: number(tiers[tIdx]?.colorIdx, tIdx),
        phase: c / Math.max(1, cols - 1),
      };
    };

    const gap = tiers.length > 1 ? 8 : 0;
    const netW = Math.max(40, usableW - gap * Math.max(0, tiers.length - 1));
    const minBand = Math.min(14, netW / Math.max(1, tiers.length * 2));
    const shareSum = tiers.reduce((acc, t) => acc + Math.max(0.001, number(t.share, 1)), 0) || 1;
    const rawWidths = tiers.map((t) => Math.max(minBand, netW * (Math.max(0.001, number(t.share, 1)) / shareSum)));
    const widthSum = rawWidths.reduce((a, b) => a + b, 0) || 1;
    let cursorX = padX;
    const bands = tiers.map((t, idx) => {
      const bw = rawWidths[idx] / widthSum * netW;
      const n = Math.max(1, scaledCounts[idx] || 1);
      const bCols = Math.max(1, Math.round(Math.sqrt(n * (bw / usableH))));
      const bRows = Math.max(1, Math.ceil(n / bCols));
      const cw = bw / bCols;
      const ch = usableH / bRows;
      const dot = Math.max(1.6, Math.min(8.2, Math.min(cw, ch) * 0.72));
      const band = { x: cursorX, w: bw, cols: bCols, cw, ch, dot, colorIdx: number(t.colorIdx, idx) };
      cursorX += bw + gap;
      return band;
    });

    const areaRemap = (i) => {
      const tIdx = tierOf[i];
      const b = bands[tIdx] || bands[0];
      const k = rankInTier[i];
      const c = k % b.cols;
      const r = Math.floor(k / b.cols);
      return {
        x: b.x + (c + 0.5) * b.cw,
        y: padTop + (r + 0.5) * b.ch,
        size: b.dot,
        alpha: 0.92,
        colorIdx: b.colorIdx,
        phase: ratio(i / Math.max(1, total - 1)),
      };
    };

    return { uniform, areaRemap, bands };
  }

  window.PlotKit = {
    trendLine, morphBars, rankBoard, ringBreakdown, hundredBar, rangeSpan, particleCloud,
    funnelLayouts, marimekkoLayouts,
  };
})();
