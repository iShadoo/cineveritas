/* Generic, data-driven scene composition for a validated CineVeritas plan. */
(function () {
  "use strict";

  const plan = window.DECK_PLAN;
  const { make, makeSvg, reveal, formatNumber, PALETTE } = Animator;
  const chartColors = ["accent", "blue", "amber", "violet", "coral", "slate"];
  const colors = new Set([...chartColors, "accentDark", "muted", "ink", "sub"]);
  const isEnglish = /^en\b/i.test(plan.meta.lang);
  const profiles = {
    cinematic: {
      layout: "cinematic", line: "trend-frame", rank: "bar-ranking", composition: "ring",
      trace: 800, rankTime: 800, fadeGap: 100, leadDelay: 80, gridSteps: 4,
    },
    board: {
      layout: "briefing", line: "briefing-line", rank: "dot-ranking", composition: "proportion-table",
      trace: 310, rankTime: 260, fadeGap: 28, leadDelay: 15, gridSteps: 5,
    },
    operations: {
      layout: "dashboard", line: "monitor-area", rank: "compact-ranking", composition: "composition-strip",
      trace: 400, rankTime: 360, fadeGap: 42, leadDelay: 28, gridSteps: 5,
    },
    consulting: {
      layout: "decision", line: "decision-line", rank: "lollipop-ranking", composition: "comparison-bars",
      trace: 620, rankTime: 570, fadeGap: 64, leadDelay: 50, gridSteps: 4,
    },
    benchmark: {
      layout: "comparison", line: "comparison-line", rank: "aligned-ranking", composition: "comparison-bars",
      trace: 490, rankTime: 430, fadeGap: 52, leadDelay: 36, gridSteps: 5,
    },
    "data-story": {
      layout: "article", line: "editorial-line", rank: "editorial-ranking", composition: "ring",
      trace: 970, rankTime: 720, fadeGap: 145, leadDelay: 105, gridSteps: 5,
    },
  };
  const selected = window.DECK_DATA.style || plan.meta.style;
  const style = Object.hasOwn(profiles, selected) ? selected : "cinematic";
  const profile = profiles[style];
  const cinematic = style === "cinematic";
  const text = {
    source: isEnglish ? "Source" : "来源",
    owner: isEnglish ? "Owner" : "负责角色",
    due: isEnglish ? "Due" : "截止",
    acceptance: isEnglish ? "Acceptance" : "验收",
    emptyRing: isEnglish ? "No positive total" : "暂无正值可构成比例",
    coverage: isEnglish ? "Coverage" : "数据覆盖",
    unassigned: isEnglish ? "Unassigned" : "未归属",
    spotBadge: isEnglish ? "● Current Focus" : "● 当前讲解重点",
    actionLead: isEnglish ? "Action: " : "管理动作：",
    deliverable: isEnglish ? "Deliverable" : "阶段可交付结果",
    reset: isEnglish ? "Reset" : "重置",
    search: isEnglish ? "Search keywords..." : "检索名称 / 账号 / 团队...",
    exportCsv: isEnglish ? "Export Filtered CSV" : "导出当前筛选核对表 (.CSV)",
    drillHint: isEnglish ? "Click any row to drill down" : "点击任意行自动跳转下钻明细",
  };

  const slideIndexById = new Map(plan.slides.map((s, idx) => [s.id, idx]));
  const pendingLedgerDrills = new Map();

  function navigateToSlide(targetSlideId, drillPayload) {
    const idx = slideIndexById.get(targetSlideId);
    if (typeof idx !== "number") return;
    if (drillPayload) {
      pendingLedgerDrills.set(targetSlideId, drillPayload);
    }
    window.PlayerEngine?.jumpTo(idx, { instant: false, step: 0 });
    if (drillPayload) {
      window.dispatchEvent(new CustomEvent("cv:ledger-drill", { detail: { slideId: targetSlideId, ...drillPayload } }));
    }
  }

  function escape(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, (ch) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[ch]);
  }

  function headline(title, highlight) {
    const start = typeof highlight === "string" && highlight ? title.indexOf(highlight) : -1;
    if (start < 0) return escape(title);
    return escape(title.slice(0, start)) + "<em>" + escape(highlight) + "</em>" + escape(title.slice(start + highlight.length));
  }

  const cssTokens = {
    accent: "var(--cd-accent)",
    accentDark: "var(--cd-accent-dark)",
    blue: "var(--cd-blue)",
    amber: "var(--cd-amber)",
    coral: "var(--cd-coral)",
    violet: "var(--cd-violet)",
    slate: "var(--cd-slate)",
    muted: "var(--cd-muted)",
    ink: "var(--cd-ink)",
    sub: "var(--cd-sub)",
  };

  function color(key, index) {
    return PALETTE[colors.has(key) ? key : chartColors[index % chartColors.length]];
  }

  function cssColor(key, index) {
    const k = colors.has(key) ? key : chartColors[index % chartColors.length];
    return cssTokens[k] || PALETTE[k];
  }

  function display(value, block) {
    return formatNumber(value, block.decimals == null ? 0 : block.decimals) + (block.unit || (block.type === "stack" ? "%" : ""));
  }

  let wfCounter = 0;

  function rollFormattedValue(node, rawText, { delay = 0, duration = 900 } = {}) {
    const str = String(rawText == null ? "" : rawText).trim();
    const match = /^([+-]?[$¥€£]?)(\d{1,3}(?:,\d{3})+|\d+)(?:\.(\d+))?([^\d\s]{0,3})$/.exec(str);
    if (!match) return;
    const [, prefix, whole, frac, suffix] = match;
    const decimals = frac ? frac.length : 0;
    const target = Number(whole.replace(/,/g, "") + (frac ? "." + frac : ""));
    if (!Number.isFinite(target) || prefix + formatNumber(target, decimals) + suffix !== str) return;
    if (!Animator.isInstant) node.textContent = prefix + formatNumber(0, decimals) + suffix;
    Animator.rollNumber(node, target, { from: 0, decimals, prefix, suffix, delay, duration });
  }

  function itemGroup(block, slideLayout) {
    const group = make("div", "cv-plan-items cv-plan-items-" + block.type);
    const defaultCols = slideLayout === "grid-4" ? 4 : 3;
    const maxCols = block.columns || defaultCols;
    group.style.setProperty("--cv-item-cols", Math.min(maxCols, block.items.length));
    const cards = [];
    const rollTargets = [];
    block.items.forEach((entry, idx) => {
      let card;
      if (block.type === "kpis") {
        card = make("dl", "cv-plan-kpi cd-enter", "<dt>" + escape(entry.label) + '</dt><dd class="cd-num">' + escape(entry.value) + "</dd>");
        rollTargets.push([card.querySelector("dd"), entry.value]);
      } else if (block.type === "actions") {
        card = make(
          "article",
          "cv-plan-card cv-plan-action cd-enter",
          "<h4>" + escape(entry.title) + "</h4><dl>" +
            "<dt>" + text.owner + "</dt><dd>" + escape(entry.owner) + "</dd>" +
            "<dt>" + text.due + "</dt><dd>" + escape(entry.due) + "</dd>" +
            "<dt>" + text.acceptance + "</dt><dd>" + escape(entry.acceptance) + "</dd></dl>",
        );
      } else {
        const highlightCls = entry.highlight ? " is-highlight" : "";
        const toneCls = entry.tone ? " is-tone-" + entry.tone : "";
        const badge = entry.badge ? '<span class="cv-card-badge cd-num">' + escape(entry.badge) + "</span>" : "";
        const bigVal = entry.metric ? '<b class="cv-card-metric cd-num">' + escape(entry.metric) + "</b>" : "";
        const footerHtml = entry.footer ? '<div class="cv-card-footer">' + escape(entry.footer) + "</div>" : "";
        card = make(
          "article",
          "cv-plan-card cd-enter" + highlightCls + toneCls,
          '<div class="cv-card-main">' + badge + bigVal + "<h4>" + escape(entry.title) + "</h4><p>" + escape(entry.text) + "</p></div>" + footerHtml,
        );
        if (Array.isArray(entry.links) && entry.links.length) {
          const linkBar = make("div", "cv-card-links");
          entry.links.forEach((lnk) => {
            const btn = make("button", "cv-portal-btn" + (lnk.primary ? " is-primary" : ""), escape(lnk.label));
            btn.type = "button";
            btn.addEventListener("click", (ev) => {
              ev.stopPropagation();
              navigateToSlide(lnk.targetSlide);
            });
            linkBar.appendChild(btn);
          });
          card.appendChild(linkBar);
        }
        if (entry.metric) rollTargets.push([card.querySelector(".cv-card-metric"), entry.metric]);
      }
      card.dataset.spotItem = String(idx);
      cards.push(card);
      group.appendChild(card);
    });
    function applySubSpot(focusIdx, badgeLabel) {
      const hasSub = typeof focusIdx === "number" && focusIdx >= 0 && focusIdx < cards.length;
      group.classList.toggle("has-sub-spotlight", hasSub);
      cards.forEach((c, i) => {
        const on = hasSub && i === focusIdx;
        c.classList.toggle("is-spot-on", on);
        if (on) c.dataset.spotLabel = badgeLabel || text.spotBadge;
        else delete c.dataset.spotLabel;
      });
    }
    return {
      el: group,
      run() {
        const gap = cinematic ? 130 : profile.fadeGap;
        reveal(cards, { delay: 60, stagger: gap });
        rollTargets.forEach(([node, val], idx) => {
          if (node) rollFormattedValue(node, val, { delay: 80 + idx * gap, duration: 1050 });
        });
      },
      runAction(action) {
        if (action.type === "spotlight") {
          applySubSpot(typeof action.focus === "number" ? action.focus : -1, action.label);
        }
      },
      clearSpotlight() {
        applySubSpot(-1);
      },
    };
  }

  function statContrast(block) {
    const variant = block.variant;
    const host = make("div", "cv-stat-contrast cv-stat-" + variant);
    if (variant === "mega") {
      const hero = make("div", "cv-mega-hero cd-enter cd-blur",
        '<b class="cv-mega-val cd-num">' + escape(block.value) + "</b>" +
        '<span class="cv-mega-label">' + escape(block.label) + "</span>");
      const heroNum = hero.querySelector(".cv-mega-val");
      host.appendChild(hero);
      const subNodes = [];
      const subRolls = [];
      if (Array.isArray(block.substats) && block.substats.length) {
        const sub = make("div", "cv-mega-subgrid");
        block.substats.forEach((s) => {
          const item = make("div", "cv-mega-sub cd-enter", '<b class="cd-num">' + escape(s.value) + "</b><span>" + escape(s.label) + "</span>");
          subNodes.push(item);
          subRolls.push([item.querySelector("b"), s.value]);
          sub.appendChild(item);
        });
        host.appendChild(sub);
      }
      const noteEl = block.note ? make("p", "cv-stat-note cd-enter", escape(block.note)) : null;
      if (noteEl) host.appendChild(noteEl);
      return {
        el: host,
        run() {
          reveal(hero, { delay: 40 });
          rollFormattedValue(heroNum, block.value, { delay: 60, duration: 1250 });
          if (subNodes.length) reveal(subNodes, { delay: 260, stagger: 110 });
          subRolls.forEach(([n, v], i) => rollFormattedValue(n, v, { delay: 280 + i * 110, duration: 850 }));
          if (noteEl) reveal(noteEl, { delay: 460 });
        },
      };
    }
    if (variant === "shift") {
      const list = make("div", "cv-shift-list");
      const rows = [];
      const toRolls = [];
      block.items.forEach((item, idx) => {
        const paint = color(item.tone || "accent", idx);
        const row = make("div", "cv-shift-item cd-enter");
        row.innerHTML =
          '<span class="cv-shift-label">' + escape(item.label) + "</span>" +
          '<div class="cv-shift-nums cd-num">' +
            '<span class="cv-shift-from">' + escape(item.from) + "</span>" +
            '<i class="cv-shift-arrow" aria-hidden="true">→</i>' +
            '<b class="cv-shift-to" style="color:' + paint + '">' + escape(item.to) + "</b>" +
          "</div>" +
          (item.note ? '<p class="cv-shift-note">' + escape(item.note) + "</p>" : "");
        rows.push(row);
        toRolls.push([row.querySelector(".cv-shift-to"), item.to]);
        list.appendChild(row);
      });
      host.appendChild(list);
      let calloutBox = null;
      if (block.callout) {
        const toneCls = block.callout.tone ? " is-" + block.callout.tone : " is-accent";
        calloutBox = make("div", "cd-callout cd-enter" + toneCls,
          (block.callout.title ? "<b>" + escape(block.callout.title) + "</b>" : "") + escape(block.callout.text || ""));
        host.appendChild(calloutBox);
      }
      return {
        el: host,
        run() {
          reveal(rows, { delay: 40, stagger: 145 });
          toRolls.forEach(([n, v], i) => rollFormattedValue(n, v, { delay: 100 + i * 145, duration: 880 }));
          if (calloutBox) reveal(calloutBox, { delay: 120 + rows.length * 145 });
        },
      };
    }
    if (variant === "versus") {
      const leftPaint = color(block.left.tone || "accent", 0);
      const rightPaint = color(block.right.tone || "slate", 1);
      const sep = isEnglish ? "VS" : "对";
      const arena = make("div", "cv-versus-arena cd-enter",
        '<div class="cv-versus-side"><b class="cd-num cv-vs-l" style="color:' + leftPaint + '">' + escape(block.left.value) +
          "</b><span>" + escape(block.left.label) + "</span></div>" +
        '<span class="cv-versus-sep">' + sep + "</span>" +
        '<div class="cv-versus-side"><b class="cd-num cv-vs-r" style="color:' + rightPaint + '">' + escape(block.right.value) +
          "</b><span>" + escape(block.right.label) + "</span></div>");
      host.appendChild(arena);
      const verdictEl = block.verdict ? make("p", "cv-versus-verdict cd-enter", escape(block.verdict)) : null;
      const caveatEl = block.caveat ? make("p", "cv-versus-caveat cd-enter", escape(block.caveat)) : null;
      if (verdictEl) host.appendChild(verdictEl);
      if (caveatEl) host.appendChild(caveatEl);
      return {
        el: host,
        run() {
          reveal(arena, { delay: 40 });
          rollFormattedValue(arena.querySelector(".cv-vs-l"), block.left.value, { delay: 60, duration: 960 });
          rollFormattedValue(arena.querySelector(".cv-vs-r"), block.right.value, { delay: 180, duration: 960 });
          if (verdictEl) reveal(verdictEl, { delay: 280 });
          if (caveatEl) reveal(caveatEl, { delay: 420 });
        },
      };
    }
    host.style.setProperty("--cv-strip-cols", block.items.length);
    const cols = [];
    const stripRolls = [];
    block.items.forEach((item, idx) => {
      const paint = color(item.tone || "amber", idx);
      const col = make("div", "cv-strip-item cd-enter");
      col.style.borderLeftColor = paint;
      col.innerHTML = '<b class="cd-num" style="color:' + paint + '">' + escape(item.value) + "</b>" +
        "<span>" + escape(item.label) + "</span>" +
        (item.note ? "<small>" + escape(item.note) + "</small>" : "");
      cols.push(col);
      stripRolls.push([col.querySelector("b"), item.value]);
      host.appendChild(col);
    });
    return {
      el: host,
      run() {
        reveal(cols, { delay: 40, stagger: 120 });
        stripRolls.forEach(([n, v], i) => rollFormattedValue(n, v, { delay: 80 + i * 120, duration: 860 }));
      },
    };
  }

  function roadmapBlock(block) {
    const host = make("div", "cv-roadmap-wrap");
    const phases = block.phases;
    const railWrap = make("div", "cd-roadmap");
    const rail = make("div", "cd-roadmap-rail");
    const fill = make("i", "");
    rail.appendChild(fill);
    railWrap.appendChild(rail);
    const nodes = phases.map((ph, idx) => {
      const node = make("div", "cd-roadmap-node", "<i></i><span>" + escape(ph.stepLabel || ("0" + (idx + 1))) + "</span>");
      node.style.left = (phases.length > 1 ? 6 + 88 * idx / (phases.length - 1) : 50) + "%";
      railWrap.appendChild(node);
      return node;
    });
    const grid = make("div", "cd-action-grid");
    grid.style.gridTemplateColumns = "repeat(" + phases.length + ", minmax(0, 1fr))";
    const cards = phases.map((ph, idx) => {
      const card = make("article", "cd-action-card cd-enter",
        "<span>" + escape(ph.stepLabel || ("PHASE 0" + (idx + 1))) + "</span>" +
        "<h3>" + escape(ph.title) + "</h3>" +
        "<p>" + escape(ph.text) + "</p>" +
        (ph.deliverable ? '<div class="cd-action-deliverable">' + escape(ph.deliverable) + "</div>" : ""));
      grid.appendChild(card);
      return card;
    });
    host.append(railWrap, grid);

    function applyPhaseCount(activeCount) {
      const k = Math.max(1, Math.min(phases.length, activeCount));
      const pct = phases.length > 1 ? ((k - 1) / (phases.length - 1)) * 100 : 100;
      fill.style.width = pct + "%";
      nodes.forEach((n, idx) => n.classList.toggle("is-lit", idx < k));
      cards.forEach((c, idx) => {
        c.classList.toggle("is-dim-phase", idx >= k);
        c.classList.toggle("is-active-phase", idx < k);
      });
    }

    const initialActive = block.lenses ? block.lenses[0].activePhases : (block.activePhases || phases.length);
    return {
      el: host,
      run() {
        reveal(cards, { delay: 80, stagger: 125 });
        Animator.after(90, () => applyPhaseCount(initialActive));
      },
      runAction(action) {
        if (action.type === "morph" && block.lenses && block.lenses[action.lens]) {
          applyPhaseCount(block.lenses[action.lens].activePhases);
        }
      },
    };
  }

  function table(block) {
    const barCol = typeof block.barColumn === "number" ? block.barColumn : -1;
    const barVals = block.barValues || [];
    const maxBar = barVals.length ? Math.max(1e-6, ...barVals.map((v) => Math.max(0, Number(v) || 0))) : 1;

    function buildTableSlice(sliceRows, offset) {
      const head = block.columns.map((value) => '<th scope="col">' + escape(value) + "</th>").join("");
      const bodyRows = sliceRows.map((row, localIdx) => {
        const rowIndex = offset + localIdx;
        const cells = row.map((value, colIdx) => {
          if (colIdx === barCol && Number.isFinite(barVals[rowIndex])) {
            const pct = Math.max(0, Math.min(100, (barVals[rowIndex] / maxBar) * 100)).toFixed(1);
            return '<td class="cv-td-bar"><i class="cv-table-bar" style="width:' + pct + '%"></i><span>' + escape(value) + "</span></td>";
          }
          return "<td>" + escape(value) + "</td>";
        }).join("");
        return '<tr data-row-index="' + rowIndex + '">' + cells + "</tr>";
      }).join("");
      const tbl = make("table", "cv-plan-table" + (block.splitColumns === 2 ? " is-compact" : ""),
        "<thead><tr>" + head + "</tr></thead><tbody>" + bodyRows + "</tbody>");
      if (block.title && offset === 0) tbl.setAttribute("aria-label", block.title);
      return tbl;
    }

    let rootEl;
    if (block.splitColumns === 2 && block.rows.length > 1) {
      const mid = Math.ceil(block.rows.length / 2);
      rootEl = make("div", "cv-table-split");
      rootEl.append(buildTableSlice(block.rows.slice(0, mid), 0), buildTableSlice(block.rows.slice(mid), mid));
    } else {
      rootEl = buildTableSlice(block.rows, 0);
    }

    function focusRows(indices, tone = "coral") {
      const activeSet = Array.isArray(indices) && indices.length ? new Set(indices) : null;
      rootEl.classList.toggle("has-spotlight", Boolean(activeSet));
      rootEl.style.setProperty("--cv-spot-color", color(tone));
      rootEl.querySelectorAll("tbody tr[data-row-index]").forEach((tr) => {
        const idx = Number(tr.dataset.rowIndex);
        tr.classList.toggle("is-spotlight", Boolean(activeSet && activeSet.has(idx)));
      });
    }

    return {
      el: rootEl,
      run() {
        const bars = Array.from(rootEl.querySelectorAll(".cv-table-bar"));
        if (!bars.length) return;
        bars.forEach((b, i) => {
          b.style.setProperty("--cv-bar-delay", (Animator.isInstant ? 0 : 80 + (i % 6) * 65) + "ms");
        });
        Animator.after(20, () => rootEl.classList.add("is-bars-ready"));
      },
      runAction(action) {
        if (action.type === "focus-rows") focusRows(action.rows, action.tone || "coral");
      },
    };
  }

  function addChartSummary(node, block) {
    let values = [];
    if (block.type === "particles") {
      const parts = block.mode === "funnel" ? block.stages : block.tiers;
      values = (parts || []).map((p) => p.label + " " + formatNumber(p.count, 0));
    } else if (block.type === "dumbbell") {
      values = block.items.map((item) => item.label + " " + display(item.low, block) + "–" + display(item.high, block));
    } else if (block.items) {
      values = block.items.map((item) => item.label + " " + (item.value == null ? (item.naText || "—") : display(item.value, block)));
    } else if (block.series) {
      values = block.series.map((series) => series.name + " " + block.categories.map((category, index) => (
        category + " " + display(series.values[index], block)
      )).join(", "));
    }
    node.setAttribute("role", "img");
    node.setAttribute("aria-label", [block.title, ...values].filter(Boolean).join(". "));
  }

  function ring(block, width) {
    const input = block.items.map((item, index) => ({ ...item, color: color(item.color, index) }));
    const total = input.reduce((sum, item) => sum + item.value, 0);
    const host = make("div", "cv-plan-ring");
    host.dataset.chartVariant = cinematic ? "ring" : "editorial-ring";
    if (total > 0) {
      const graphic = PlotKit.ringBreakdown({
        diameter: Math.min(270, Math.floor(width * 0.34)),
        thickness: 36,
        center: { value: display(total, block), label: "" },
        showList: false,
        slices: input.filter((item) => item.value > 0),
      });
      host.appendChild(graphic.el);
      host.animateChart = () => graphic.reveal(40);
    } else {
      host.appendChild(make("p", "cv-plan-empty", text.emptyRing));
    }
    const items = input.map((item) => {
      const share = total > 0 ? " · " + formatNumber(item.value / total * 100, 1) + "%" : "";
      return '<li><i style="background:' + item.color + '"></i><span>' + escape(item.label) +
        '</span><b class="cd-num">' + escape(display(item.value, block) + share) + "</b></li>";
    }).join("");
    host.appendChild(make("ul", "cv-plan-ring-legend", items));
    return host;
  }

  function composition(block) {
    const total = block.items.reduce((sum, item) => sum + item.value, 0);
    const host = make("div", "cv-style-composition");
    host.dataset.chartVariant = profile.composition;
    if (!(total > 0)) {
      host.appendChild(make("p", "cv-plan-empty", escape(text.emptyRing)));
      return { el: host };
    }

    const strip = make("div", "cv-style-composition-strip");
    strip.setAttribute("aria-hidden", "true");
    const rows = make("ul", "cv-style-composition-rows");
    block.items.forEach((item, index) => {
      const share = 100 * item.value / total;
      const paint = color(item.color, index);
      if (profile.composition === "composition-strip" && share > 0) {
        const segment = make("span", "");
        segment.style.flexBasis = share + "%";
        segment.style.backgroundColor = paint;
        strip.appendChild(segment);
      }
      const itemLabel = make("span", "cv-style-composition-label", escape(item.label));
      itemLabel.style.setProperty("--cv-mark", paint);
      const row = make("li", "cv-style-composition-row");
      row.appendChild(itemLabel);
      if (profile.composition === "comparison-bars") {
        const scale = make("span", "cv-style-composition-scale");
        const bar = make("i", "");
        scale.setAttribute("aria-hidden", "true");
        bar.style.width = share + "%";
        bar.style.backgroundColor = paint;
        scale.appendChild(bar);
        row.appendChild(scale);
      }
      const shown = display(item.value, block) + " · " + formatNumber(share, 1) + "%";
      row.appendChild(make("b", "cv-style-composition-value cd-num", escape(shown)));
      rows.appendChild(row);
    });
    if (strip.childElementCount) host.appendChild(strip);
    host.appendChild(rows);
    return { el: host };
  }

  function waterfall(block, width, height) {
    const hasSub = block.items.some((item) => Boolean(item.sublabel));
    const pad = { left: 45, right: 35, top: 44, bottom: hasSub ? 88 : 68 };
    const plotHeight = height - pad.top - pad.bottom;
    const band = (width - pad.left - pad.right) / block.items.length;
    const barWidth = Math.min(114, band * 0.60);
    let running = 0;
    const bars = block.items.map((item, index) => {
      const total = item.kind ? item.kind === "total" : index === 0;
      const from = total ? 0 : running;
      const to = total ? item.value : running + item.value;
      running = to;
      return { item, from, to, total, isFinal: total && index === block.items.length - 1 && index > 0 };
    });
    const ceiling = Math.max(0, ...bars.flatMap((bar) => [bar.from, bar.to]));
    const floor = Math.min(0, ...bars.flatMap((bar) => [bar.from, bar.to]));
    const y = (value) => pad.top + (ceiling - value) / (ceiling - floor || 1) * plotHeight;
    const x = (index) => pad.left + band * (index + 0.5);
    const svg = makeSvg("svg", { width, height, viewBox: "0 0 " + width + " " + height, class: "cd-svg cv-plan-waterfall" });
    const uid = ++wfCounter;
    const patId = "cv-wf-hatch-" + uid;
    const finalGradId = "cv-wf-final-" + uid;
    const defs = makeSvg("defs");

    const pat = makeSvg("pattern", { id: patId, width: 12, height: 12, patternUnits: "userSpaceOnUse", patternTransform: "rotate(-45)" });
    pat.appendChild(makeSvg("rect", { width: 12, height: 12, fill: "var(--cd-coral)", "fill-opacity": 0.36 }));
    pat.appendChild(makeSvg("rect", { width: 6, height: 12, fill: "var(--cd-coral)", "fill-opacity": 0.88 }));
    defs.appendChild(pat);

    const finalGrad = makeSvg("linearGradient", { id: finalGradId, x1: 0, y1: 0, x2: 0, y2: 1 });
    finalGrad.appendChild(makeSvg("stop", { offset: "0%", "stop-color": "var(--cd-accent)" }));
    finalGrad.appendChild(makeSvg("stop", { offset: "100%", "stop-color": "var(--cd-accent-dark)" }));
    defs.appendChild(finalGrad);

    svg.appendChild(defs);
    svg.appendChild(makeSvg("line", { x1: pad.left, x2: width - pad.right, y1: y(0), y2: y(0), class: "cd-grid-line is-zero" }));

    const columns = bars.map((bar, index) => {
      const { item, from, to, total, isFinal } = bar;
      const group = makeSvg("g", { class: "cv-wf-col" });
      const center = x(index);
      const top = Math.min(y(from), y(to));
      const barH = Math.max(2, Math.abs(y(from) - y(to)));
      const isNegativeCut = !total && item.value < 0;

      let link = null;
      let linkX1 = 0;
      let linkX2 = 0;
      if (index > 0) {
        const linkY = total ? y(to) : y(from);
        linkX1 = x(index - 1) + barWidth / 2;
        linkX2 = center - barWidth / 2;
        link = makeSvg("line", {
          x1: linkX1,
          x2: Animator.isInstant ? linkX2 : linkX1,
          y1: linkY,
          y2: linkY,
          class: "cv-plan-waterfall-link",
        });
        if (!Animator.isInstant) link.style.opacity = "0";
        group.appendChild(link);
      }

      const startY = Animator.isInstant ? top : (isNegativeCut ? top : top + barH);
      const startH = Animator.isInstant ? barH : 0;
      const rect = makeSvg("rect", {
        x: center - barWidth / 2,
        y: startY,
        width: barWidth,
        height: startH,
        rx: 3.5,
        class: "cv-plan-waterfall-bar" + (isFinal ? " is-final" : isNegativeCut ? " is-cut" : total ? " is-total" : " is-pos"),
        fill: isFinal ? "url(#" + finalGradId + ")" : total ? PALETTE.slate : isNegativeCut ? "url(#" + patId + ")" : PALETTE.blue,
      });
      group.appendChild(rect);

      const shownVal = (!total && item.value > 0 ? "+" : "") + display(item.value, block);
      const valCls = isNegativeCut ? " is-cut" : isFinal ? " is-final" : total ? " is-total" : " is-pos";
      const valueLabel = makeSvg("text", {
        x: center,
        y: top - 11,
        class: "cv-plan-waterfall-value" + valCls,
        "text-anchor": "middle",
      });
      valueLabel.textContent = shownVal;
      if (!Animator.isInstant) valueLabel.style.opacity = "0";
      group.appendChild(valueLabel);

      const nameLabel = makeSvg("text", { x: center, y: pad.top + plotHeight + 28, class: "cd-axis-tick", "text-anchor": "middle" });
      nameLabel.textContent = item.label;
      if (!Animator.isInstant) nameLabel.style.opacity = "0";
      group.appendChild(nameLabel);

      let subLabel = null;
      if (item.sublabel) {
        subLabel = makeSvg("text", { x: center, y: pad.top + plotHeight + 49, class: "cv-plan-waterfall-sub", "text-anchor": "middle" });
        subLabel.textContent = item.sublabel;
        if (!Animator.isInstant) subLabel.style.opacity = "0";
        group.appendChild(subLabel);
      }

      svg.appendChild(group);
      return { item, rect, link, linkX1, linkX2, valueLabel, nameLabel, subLabel, top, barH, isNegativeCut, shownVal };
    });

    function runWaterfall() {
      const colGap = cinematic ? 250 : Math.max(60, profile.fadeGap * 1.4);
      const barDur = cinematic ? 720 : Math.max(280, profile.rankTime);
      columns.forEach((col, index) => {
        const colDelay = 100 + index * colGap;
        Animator.animate({
          from: 0, to: 1, delay: colDelay, duration: 320,
          onTick(v) {
            col.nameLabel.style.opacity = String(v);
            if (col.subLabel) col.subLabel.style.opacity = String(v);
          },
        });
        if (col.link) {
          Animator.animate({
            from: 0, to: 1, delay: Math.max(0, colDelay - 90), duration: 220,
            onTick(v) {
              col.link.style.opacity = String(v);
              col.link.setAttribute("x2", String(Animator.lerp(col.linkX1, col.linkX2, v)));
            },
          });
        }
        Animator.animate({
          from: 0, to: 1, delay: colDelay, duration: barDur, curve: "outQuart",
          onTick(v) {
            const curH = col.barH * v;
            const curY = col.isNegativeCut ? col.top : col.top + col.barH - curH;
            col.rect.setAttribute("y", String(curY));
            col.rect.setAttribute("height", String(curH));
          },
        });
        Animator.animate({
          from: 0, to: 1, delay: colDelay + 140, duration: 300,
          onTick(v) {
            col.valueLabel.style.opacity = String(v);
          },
        });
        rollFormattedValue(col.valueLabel, col.shownVal, { delay: colDelay + 100, duration: barDur });
      });
    }

    return { el: svg, run: runWaterfall };
  }

  function lineChart(block, cfg, series, actions) {
    const annotations = new Map();
    const zones = [];
    const callouts = [];
    actions.forEach((action) => {
      if (action.type === "zone") {
        annotations.set(action, zones.length);
        zones.push({ fromIndex: action.start, toIndex: action.end, label: action.label, color: "amber" });
      } else if (action.type === "callout") {
        annotations.set(action, callouts.length);
        callouts.push({ seriesIndex: action.series, index: action.index, text: action.text, color: series[action.series].color });
      }
    });
    const directedTrace = actions.some((action) => action.type === "trace");
    const tuned = !cinematic ? series.map((item, index) => {
      const reference = index === 0 && series.length > 1;
      if (style === "board") return { ...item, strokeWidth: 3, showDots: false };
      if (style === "operations") return { ...item, strokeWidth: 3.1, fillArea: !reference && index < 2 };
      if (style === "consulting") return { ...item, strokeWidth: reference ? 2.6 : 4.6, dashed: reference, showDots: !reference };
      if (style === "benchmark") return { ...item, strokeWidth: 3.2, dashed: reference, showDots: true };
      return { ...item, strokeWidth: reference ? 2.8 : 4.7, dashed: reference, showDots: !reference, fillArea: !reference && index < 2 };
    }) : series;
    const curveMode = block.curve === "monotone" ? "monotone" : block.curve === "bezier" ? true : false;
    const graphic = PlotKit.trendLine({
      ...cfg, series: tuned, unit: escape(block.unit), curved: curveMode, zones, callouts,
      endLabels: Boolean(block.endLabels),
      diagonal: block.diagonal,
      gridSteps: profile.gridSteps,
      placeAnnotations: callouts.length > 0,
      minY: Math.min(0, ...series.flatMap((entry) => entry.values)),
      xStride: Math.max(1, Math.ceil(block.categories.length / 8)),
    });
    graphic.el.dataset.chartVariant = profile.line;
    return {
      el: graphic.el,
      run() {
        graphic.showGrid(cinematic ? 40 : profile.leadDelay);
        if (!directedTrace) graphic.traceAll({ duration: profile.trace, stagger: cinematic ? 120 : profile.fadeGap });
      },
      runAction(action) {
        switch (action.type) {
          case "trace":
            graphic.traceSeries(action.series, { duration: action.duration ?? 1100, curve: "inOutCubic" });
            break;
          case "callout":
            graphic.showCallout(annotations.get(action));
            break;
          case "zone":
            graphic.showZone(annotations.get(action));
            break;
          case "focus-series":
            graphic.focusSeries(action.series, { duration: 280 });
            break;
        }
        const annotation = action.text || action.label;
        if (annotation) graphic.el.setAttribute("aria-label", graphic.el.getAttribute("aria-label") + ". " + annotation);
      },
    };
  }

  function buildLensBar(lenses, onSelect) {
    const bar = make("div", "cv-lens-header");
    const current = make("span", "cv-lens-current", escape(lenses[0].label));
    const tabs = make("div", "cd-lens-tabs");
    const buttons = lenses.map((lens, idx) => {
      const btn = make("button", idx === 0 ? "is-current" : "", String(idx + 1));
      btn.type = "button";
      btn.title = lens.label;
      btn.setAttribute("aria-label", (idx + 1) + " · " + lens.label);
      btn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        window.PlayerEngine?.pauseAuto?.();
        onSelect(idx, false);
      });
      tabs.appendChild(btn);
      return btn;
    });
    bar.append(current, tabs);
    return {
      el: bar,
      sync(idx) {
        if (!lenses[idx]) return;
        current.textContent = lenses[idx].label;
        buttons.forEach((b, i) => b.classList.toggle("is-current", i === idx));
      },
    };
  }

  function particlesBlock(block, width, height) {
    const maxDots = Math.min(block.total, block.maxDots || 50000);
    const scaleRatio = maxDots / Math.max(1, block.total);
    const host = make("div", "cv-particles-wrap");
    const hud = make("div", "cv-particles-hud");
    const canvasH = Math.max(200, height - 58);

    if (block.mode === "funnel") {
      const paletteList = block.stages.map((st, idx) => st.color || (idx === block.stages.length - 1 ? "accent" : "blue"));
      const cloud = PlotKit.particleCloud(width, canvasH, maxDots, { colors: paletteList, circular: true });
      const layouts = PlotKit.funnelLayouts({
        width, height: canvasH, count: maxDots,
        stages: block.stages.map((st, idx) => ({
          count: Math.max(st.count > 0 ? 1 : 0, Math.round(st.count * scaleRatio)),
          colorIdx: idx,
          spiral: st.spiral,
        })),
      });
      function updateHud(stageIdx) {
        const st = block.stages[stageIdx] || block.stages[0];
        const pct = st.share != null ? formatNumber(st.share, 1) + "%" : formatNumber(st.count / block.total * 100, 1) + "%";
        hud.innerHTML =
          '<span class="cv-particles-stage">' + escape(st.label) + "</span>" +
          '<b class="cd-num">' + formatNumber(st.count, 0) + "</b>" +
          '<small class="cd-num">(' + pct + ")</small>" +
          (st.note ? '<span class="cv-particles-note">' + escape(st.note) + "</span>" : "");
      }
      updateHud(0);
      host.append(hud, cloud.el);
      return {
        el: host,
        run() {
          updateHud(0);
          if (Animator.isInstant) cloud.seedLayout(layouts[0]);
          else {
            cloud.seedLayout((i) => ({ ...layouts[0](i), alpha: 0, size: 0.5 }));
            cloud.morphTo(layouts[0], { duration: 640, spread: 180 });
          }
        },
        runAction(action) {
          if (action.type === "morph" && layouts[action.lens]) {
            updateHud(action.lens);
            if (action.instant) cloud.seedLayout(layouts[action.lens]);
            else cloud.morphTo(layouts[action.lens], { duration: action.duration || 860, spread: 220 });
          }
        },
      };
    }

    const paletteList = block.tiers.map((tr, idx) => tr.color || chartColors[idx % chartColors.length]);
    const cloud = PlotKit.particleCloud(width, canvasH, maxDots, { colors: paletteList, circular: true });
    const { uniform, areaRemap } = PlotKit.marimekkoLayouts({
      width, height: canvasH, count: maxDots,
      tiers: block.tiers.map((tr, idx) => ({ count: tr.count, share: tr.share, colorIdx: idx })),
    });
    const tierStrip = make("ul", "cv-particles-tiers");
    block.tiers.forEach((tr, idx) => {
      const paint = color(tr.color, idx);
      tierStrip.appendChild(make("li", "",
        '<i style="background:' + paint + '"></i><span>' + escape(tr.label) + '</span>' +
        '<b class="cd-num">' + formatNumber(tr.count, 0) + " · " + formatNumber(tr.share, 1) + "%</b>"));
    });
    host.append(tierStrip, cloud.el);
    return {
      el: host,
      run() {
        if (Animator.isInstant) cloud.seedLayout(uniform);
        else {
          cloud.seedLayout((i) => ({ ...uniform(i), alpha: 0, size: 0.5 }));
          cloud.morphTo(uniform, { duration: 640, spread: 180 });
        }
      },
      runAction(action) {
        if (action.type === "morph") {
          const targetLayout = action.lens === 0 ? uniform : areaRemap;
          if (action.instant) cloud.seedLayout(targetLayout);
          else cloud.morphTo(targetLayout, { duration: action.duration || 980, spread: 240 });
        }
      },
    };
  }

  function chart(block, width, height, actions) {
    const type = block.type;
    const series = (block.series || []).map((entry, index) => ({ ...entry, color: color(entry.color, index) }));
    const cfg = {
      width, height, categories: block.categories, maxY: block.max, decimals: block.decimals,
    };
    let graphic;
    let run;
    let runAction;
    let wrapper = null;

    if (type === "line") {
      graphic = lineChart(block, cfg, series, actions);
      ({ run, runAction } = graphic);
    } else if (type === "bar") {
      const hasLenses = Array.isArray(block.lenses) && block.lenses.length > 1;
      const barHeight = hasLenses && block.showTabs !== false ? Math.max(220, height - 48) : height;
      const maxGroups = hasLenses ? Math.max(...block.lenses.map((l) => l.series.length)) : series.length;
      graphic = PlotKit.morphBars({ ...cfg, height: barHeight, maxGroups });
      let lensBar = null;
      const applyBarLens = (lensIdx, customDur) => {
        const lens = hasLenses ? (block.lenses[lensIdx] || block.lenses[0]) : block;
        const mapped = (lens.series || []).map((entry, idx) => ({ ...entry, color: color(entry.color, idx) }));
        lensBar?.sync(lensIdx);
        graphic.update({
          series: mapped,
          unit: lens.unit ?? block.unit,
          decimals: lens.decimals ?? block.decimals,
          maxY: lens.max ?? block.max,
          threshold: lens.threshold ?? block.threshold,
          duration: customDur != null ? customDur : (!cinematic ? profile.rankTime : 820),
        });
      };
      if (hasLenses && block.showTabs !== false) {
        lensBar = buildLensBar(block.lenses, (idx) => applyBarLens(idx));
        wrapper = make("div", "cv-lens-wrap");
        wrapper.append(lensBar.el, graphic.el);
      }
      run = () => applyBarLens(0);
      runAction = (action) => {
        if (action.type === "morph" && hasLenses) applyBarLens(action.lens, action.instant ? 0 : action.duration);
      };
    } else if (type === "rank") {
      const hasLenses = Array.isArray(block.lenses) && block.lenses.length > 1;
      const rankHeight = hasLenses && block.showTabs !== false ? Math.max(220, height - 48) : height;
      graphic = PlotKit.rankBoard({
        width, nameWidth: Math.min(315, Math.floor(width * 0.31)),
        rowHeight: Math.max(26, Math.min(57, Math.floor(rankHeight / Math.max(1, block.items.length)))),
        entries: block.items.map((item) => ({ name: item.label, note: item.note })),
      });
      graphic.el.dataset.chartVariant = profile.rank;
      let lensBar = null;
      const applyRankLens = (lensIdx, customDur) => {
        lensBar?.sync(lensIdx);
        if (hasLenses) {
          const lens = block.lenses[lensIdx] || block.lenses[0];
          graphic.update({
            values: lens.values,
            ticks: lens.ticks || [],
            extras: lens.extras || [],
            naTexts: lens.naTexts || [],
            baseline: lens.baseline,
            maxVal: lens.max ?? block.max,
            decimals: lens.decimals ?? block.decimals,
            unit: lens.unit ?? block.unit,
            direction: (lens.direction || block.direction) === "asc" ? "asc" : "desc",
            sortable: lens.sortable ?? block.sortable,
            highlightColor: (index) => color((lens.colors && lens.colors[index]) || lens.color || "blue", index),
            duration: customDur != null ? customDur : profile.rankTime,
          });
        } else {
          graphic.update({
            values: block.items.map((item) => item.value),
            ticks: block.items.map((item) => item.tick),
            extras: block.items.map((item) => item.extra),
            naTexts: block.items.map((item) => item.naText),
            baseline: block.baseline,
            maxVal: block.max,
            decimals: block.decimals, unit: block.unit,
            direction: block.direction === "asc" ? "asc" : "desc", sortable: block.sortable,
            highlightColor: (index) => color(block.items[index].color || "blue", index),
            duration: customDur != null ? customDur : profile.rankTime,
          });
        }
      };
      if (hasLenses && block.showTabs !== false) {
        lensBar = buildLensBar(block.lenses, (idx) => applyRankLens(idx));
        wrapper = make("div", "cv-lens-wrap");
        wrapper.append(lensBar.el, graphic.el);
      }
      run = () => applyRankLens(0);
      runAction = (action) => {
        if (action.type === "morph" && hasLenses) applyRankLens(action.lens, action.instant ? 0 : action.duration);
        else if (action.type === "focus-rows") graphic.focusRows(action.rows, { tone: action.tone || "coral", duration: action.instant ? 0 : 260 });
      };
    } else if (type === "stack") {
      graphic = PlotKit.hundredBar({
        width, rows: block.categories, segments: series,
        labelWidth: Math.min(280, Math.floor(width * 0.28)), decimals: block.decimals,
      });
      run = () => graphic.expand(60);
    } else if (type === "ring") {
      if (profile.composition === "ring") {
        const el = ring(block, width);
        graphic = { el };
        run = el.animateChart;
      } else {
        graphic = composition(block);
      }
    } else if (type === "waterfall") {
      graphic = waterfall(block, width, height);
      run = graphic.run;
    } else if (type === "particles") {
      graphic = particlesBlock(block, width, height);
      ({ run, runAction } = graphic);
    } else if (type === "dumbbell") {
      graphic = PlotKit.rangeSpan({
        width,
        nameWidth: Math.min(240, Math.floor(width * 0.27)),
        rowHeight: Math.max(48, Math.min(70, Math.floor(height / Math.max(1, block.items.length)))),
        maxVal: block.max,
        decimals: block.decimals,
        unit: block.unit,
        showRatio: block.showRatio !== false,
        highColor: block.highColor || "accent",
        lowColor: block.lowColor || "slate",
        items: block.items.map((item) => ({
          name: item.label, low: item.low, high: item.high,
          lowTag: item.lowTag, highTag: item.highTag, badge: item.badge,
        })),
      });
      run = () => graphic.expand(40, 80);
    } else {
      throw new Error("Unsupported presentation block: " + type);
    }
    const targetEl = wrapper || graphic.el;
    addChartSummary(targetEl, block);
    return { el: targetEl, run, runAction };
  }

  function bridgeBlock(block) {
    const host = make("div", "cv-bridge-flow");
    const stages = block.stages;
    const cols = [];
    stages.forEach((_, idx) => {
      if (idx > 0) cols.push("42px");
      cols.push("minmax(0, 1fr)");
    });
    host.style.gridTemplateColumns = cols.join(" ");
    const cards = [];
    stages.forEach((st, idx) => {
      if (idx > 0) {
        const arrow = make("div", "cv-bridge-arrow",
          '<svg width="38" height="38" viewBox="0 0 40 40" aria-hidden="true">' +
          '<line x1="3" y1="20" x2="31" y2="20" stroke="currentColor" stroke-width="2.6"/>' +
          '<polygon points="37,20 26,13 26,27" fill="currentColor"/></svg>');
        host.appendChild(arrow);
      }
      const empCls = st.emphasis ? " is-emphasis" : "";
      const toneCls = " is-tone-" + (st.tone || "slate");
      const badgeHtml = st.badge ? '<span class="cv-qtag is-' + escape(st.tone || "slate") + '">' + escape(st.badge) + "</span>" : "";
      const leadHtml = st.lead ? '<p class="cv-bridge-lead">' + escape(st.lead) + "</p>" : "";
      let ptsHtml = "";
      if (Array.isArray(st.points) && st.points.length) {
        ptsHtml = '<div class="cv-bridge-points">' + st.points.map((pt) => {
          if (typeof pt === "string") return '<div class="cv-bridge-pt">' + escape(pt) + "</div>";
          return '<div class="cv-bridge-pt"><b>' + escape(pt.label) + "</b><span>" + escape(pt.text) + "</span></div>";
        }).join("") + "</div>";
      }
      const boxHtml = st.highlightBox
        ? '<div class="cv-bridge-callout"><b>' + escape(st.highlightBox.title || "") + "</b><span>" + escape(st.highlightBox.text || "") + "</span></div>"
        : "";
      const footHtml = st.footer ? '<div class="cv-bridge-foot">' + escape(st.footer) + "</div>" : "";
      const card = make("article", "cv-bridge-stage cd-enter" + empCls + toneCls,
        '<div class="cv-bridge-top">' + badgeHtml + "<h4>" + escape(st.title) + "</h4>" + leadHtml + "</div>" + ptsHtml + boxHtml + footHtml);
      card.dataset.spotItem = String(idx);
      cards.push(card);
      host.appendChild(card);
    });
    function applySubSpot(focusIdx, badgeLabel) {
      const hasSub = typeof focusIdx === "number" && focusIdx >= 0 && focusIdx < cards.length;
      host.classList.toggle("has-sub-spotlight", hasSub);
      cards.forEach((c, i) => {
        const on = hasSub && i === focusIdx;
        c.classList.toggle("is-spot-on", on);
        if (on) c.dataset.spotLabel = badgeLabel || text.spotBadge;
        else delete c.dataset.spotLabel;
      });
    }
    return {
      el: host,
      run() { reveal(cards, { delay: 50, stagger: 120 }); },
      runAction(action) {
        if (action.type === "spotlight") applySubSpot(typeof action.focus === "number" ? action.focus : -1, action.label);
      },
      clearSpotlight() { applySubSpot(-1); },
    };
  }

  function optionsBlock(block) {
    const host = make("div", "cv-options-grid");
    host.style.gridTemplateColumns = "repeat(" + block.tiers.length + ", minmax(0, 1fr))";
    const cards = block.tiers.map((tr, idx) => {
      const recCls = tr.recommended ? " is-recommended" : "";
      const tone = tr.tone || "slate";
      const timingHtml = tr.timing ? '<span class="cv-option-timing cd-num">' + escape(tr.timing) + "</span>" : "";
      const ptsHtml = '<ul class="cv-option-points">' + tr.points.map((p) => "<li>" + escape(p) + "</li>").join("") + "</ul>";
      const delivLbl = escape(tr.deliverableLabel || text.deliverable);
      const card = make("article", "cv-option-card cd-enter is-tone-" + tone + recCls,
        '<div class="cv-option-main">' +
          '<div class="cv-option-head"><span class="cv-qtag is-' + escape(tone) + '">' + escape(tr.badge) + "</span>" + timingHtml + "</div>" +
          "<h4>" + escape(tr.title) + "</h4>" + ptsHtml +
        "</div>" +
        '<div class="cv-option-deliverable"><small>' + delivLbl + "</small><b>" + escape(tr.deliverable) + "</b></div>");
      card.dataset.spotItem = String(idx);
      host.appendChild(card);
      return card;
    });
    function applySubSpot(focusIdx, badgeLabel) {
      const hasSub = typeof focusIdx === "number" && focusIdx >= 0 && focusIdx < cards.length;
      host.classList.toggle("has-sub-spotlight", hasSub);
      cards.forEach((c, i) => {
        const on = hasSub && i === focusIdx;
        c.classList.toggle("is-spot-on", on);
        if (on) c.dataset.spotLabel = badgeLabel || text.spotBadge;
        else delete c.dataset.spotLabel;
      });
    }
    return {
      el: host,
      run() { reveal(cards, { delay: 60, stagger: 120 }); },
      runAction(action) {
        if (action.type === "spotlight") applySubSpot(typeof action.focus === "number" ? action.focus : -1, action.label);
      },
      clearSpotlight() { applySubSpot(-1); },
    };
  }

  function quadrantBlock(block) {
    const host = make("div", "cv-quad-layout");
    const chartWrap = make("div", "cv-quad-chart cd-enter");
    const svg = makeSvg("svg", { viewBox: "0 0 720 564", class: "cv-quad-svg", role: "img", "aria-label": block.subtitle || block.x.label });
    const px0 = 66, py0 = 38, pw = 632, ph = 486;
    const sx = Math.round(px0 + block.splitX * pw);
    const sy = Math.round(py0 + block.splitY * ph);

    if (Array.isArray(block.groups) && block.groups.length) {
      let gx = px0 + 8;
      block.groups.forEach((g) => {
        const paint = cssColor(g.color, 0);
        svg.appendChild(makeSvg("circle", { cx: gx, cy: 19, r: 5.5, fill: paint }));
        const lbl = makeSvg("text", { x: gx + 11, y: 24, class: "cv-quad-legend-txt" });
        lbl.textContent = g.label;
        svg.appendChild(lbl);
        gx += 28 + g.label.length * 14;
      });
    } else if (block.subtitle) {
      const cap = makeSvg("text", { x: px0 + pw / 2, y: 23, "text-anchor": "middle", class: "cv-quad-subtitle" });
      cap.textContent = block.subtitle;
      svg.appendChild(cap);
    }

    const boxGeom = {
      q2: { x: px0, y: py0, w: sx - px0 - 3, h: sy - py0 - 3 },
      q1: { x: sx + 3, y: py0, w: px0 + pw - (sx + 3), h: sy - py0 - 3 },
      q3: { x: px0, y: sy + 3, w: sx - px0 - 3, h: py0 + ph - (sy + 3) },
      q4: { x: sx + 3, y: sy + 3, w: px0 + pw - (sx + 3), h: py0 + ph - (sy + 3) },
    };
    const svgGroups = new Map();
    ["q2", "q1", "q3", "q4"].forEach((qk) => {
      const g = boxGeom[qk];
      const qSpec = block.quadrants[qk];
      const grp = makeSvg("g", { class: "cv-quad-svg-cell is-" + qk, "data-spot-item": qk });
      grp.appendChild(makeSvg("rect", { x: g.x, y: g.y, width: g.w, height: g.h, rx: 8, class: "cv-quad-box is-" + qk }));
      grp.appendChild(makeSvg("rect", { x: g.x + 10, y: g.y + 9, width: g.w - 20, height: 25, rx: 4, class: "cv-quad-banner is-" + qk }));
      const bTxt = makeSvg("text", { x: g.x + g.w / 2, y: g.y + 26, "text-anchor": "middle", class: "cv-quad-banner-txt is-" + qk });
      bTxt.textContent = qSpec.chartLabel || qSpec.tag;
      grp.appendChild(bTxt);
      svgGroups.set(qk, grp);
      svg.appendChild(grp);
    });

    const dense = block.points.length > 220;
    block.points.forEach((pt) => {
      const [nx, ny, rPx, qk, tone] = pt;
      const cx = (px0 + nx * pw).toFixed(1);
      const cy = (py0 + (1 - ny) * ph).toFixed(1);
      const dot = makeSvg("circle", {
        cx, cy, r: rPx,
        fill: cssColor(tone, 0),
        "fill-opacity": dense ? "0.78" : "0.92",
        stroke: dense ? "none" : "var(--cv-dot-halo, rgba(6, 12, 20, 0.72))",
        "stroke-width": dense ? "0" : "1.2",
      });
      svgGroups.get(qk)?.appendChild(dot);
    });

    ["q2", "q1", "q3", "q4"].forEach((qk) => {
      const pins = block.quadrants[qk].pins || [];
      const g = boxGeom[qk];
      const grp = svgGroups.get(qk);
      pins.forEach((pinText, pIdx) => {
        const pwBox = Math.min(g.w - 24, Math.max(150, pinText.length * 11.5 + 22));
        const px = g.x + (g.w - pwBox) / 2;
        const py = g.y + 48 + pIdx * 54;
        if (py + 24 > g.y + g.h - 6) return;
        grp.appendChild(makeSvg("rect", { x: px, y: py, width: pwBox, height: 23, rx: 4, class: "cv-quad-pin is-" + qk }));
        const t = makeSvg("text", { x: px + pwBox / 2, y: py + 16, "text-anchor": "middle", class: "cv-quad-pin-txt is-" + qk });
        t.textContent = pinText;
        grp.appendChild(t);
      });
    });

    svg.appendChild(makeSvg("line", { x1: sx, y1: py0 - 4, x2: sx, y2: py0 + ph + 4, class: "cv-quad-crosshair" }));
    svg.appendChild(makeSvg("line", { x1: px0 - 4, y1: sy, x2: px0 + pw + 4, y2: sy, class: "cv-quad-crosshair" }));
    const xLbl = makeSvg("text", { x: px0 + pw / 2, y: 552, "text-anchor": "middle", class: "cv-quad-axis-title" });
    xLbl.textContent = block.x.label;
    const yLbl = makeSvg("text", { x: 22, y: py0 + ph / 2, "text-anchor": "middle", transform: "rotate(-90 22 " + (py0 + ph / 2) + ")", class: "cv-quad-axis-title" });
    yLbl.textContent = block.y.label;
    svg.append(xLbl, yLbl);
    chartWrap.appendChild(svg);

    const grid = make("div", "cv-quad-grid");
    const quadCards = [];
    ["q2", "q1", "q3", "q4"].forEach((qk) => {
      const q = block.quadrants[qk];
      const tone = q.tone || "accent";
      const subHtml = q.subhead ? " <small>" + escape(q.subhead) + "</small>" : "";
      const actLead = escape(q.actionLabel ? q.actionLabel + "：" : text.actionLead);
      const card = make("article", "cv-quad-cell is-" + qk + " is-tone-" + tone + " cd-enter",
        '<div><span class="cv-qtag is-' + escape(tone) + '">' + escape(q.tag) + "</span>" +
        '<div class="cv-qbig cd-num">' + escape(q.headline) + subHtml + "</div>" +
        '<p class="cv-qdesc">' + escape(q.text) + "</p></div>" +
        '<div class="cv-qact"><b>' + actLead + "</b>" + escape(q.action) + "</div>");
      card.dataset.spotItem = qk;
      card.addEventListener("mouseenter", () => {
        if (!host.dataset.lockedSpot) applyQuadSpot(qk, text.spotBadge, false);
      });
      card.addEventListener("mouseleave", () => {
        if (!host.dataset.lockedSpot) applyQuadSpot(null, "", false);
      });
      quadCards.push(card);
      grid.appendChild(card);
    });
    host.append(chartWrap, grid);

    function applyQuadSpot(focusKey, badgeLabel, lock = true) {
      const valid = focusKey && Object.hasOwn(boxGeom, focusKey);
      if (lock) {
        if (valid) host.dataset.lockedSpot = focusKey;
        else delete host.dataset.lockedSpot;
      }
      host.classList.toggle("has-sub-spotlight", Boolean(valid));
      host.querySelectorAll("[data-spot-item]").forEach((node) => {
        const on = Boolean(valid && node.dataset.spotItem === focusKey);
        node.classList.toggle("is-spot-on", on);
        if (node.tagName === "ARTICLE") {
          if (on && lock) node.dataset.spotLabel = badgeLabel || text.spotBadge;
          else delete node.dataset.spotLabel;
        }
      });
    }

    return {
      el: host,
      run() {
        reveal(chartWrap, { delay: 30 });
        reveal(quadCards, { delay: 90, stagger: 95 });
      },
      runAction(action) {
        if (action.type === "spotlight") {
          applyQuadSpot(typeof action.focus === "string" && action.focus !== "panel" ? action.focus : null, action.label, true);
        }
      },
      clearSpotlight() { applyQuadSpot(null, "", true); },
    };
  }

  function inferBadgeTone(rawVal, explicitTone) {
    if (explicitTone && colors.has(explicitTone)) return explicitTone;
    const s = String(rawVal || "");
    if (/^Q1\b|先锋|领跑|主力/i.test(s)) return "accent";
    if (/^Q2\b|待迁|单兵|待接/i.test(s)) return "amber";
    if (/^Q4\b|赋能|稳态|业务/i.test(s)) return "blue";
    return "slate";
  }

  function ledgerBlock(block, slideId) {
    const host = make("div", "cv-ledger-console cd-enter");
    const toolbar = make("div", "cv-ledger-toolbar");
    const leftControls = make("div", "cv-ledger-filters");
    const rightControls = make("div", "cv-ledger-actions");
    const state = { filters: {}, query: "" };
    const filterWidgets = new Map();

    (block.filters || []).forEach((flt) => {
      state.filters[flt.field] = "ALL";
      if (flt.kind === "pills") {
        const grp = make("div", "cv-pill-group");
        const allBtn = make("button", "cv-fbtn is-on", escape(flt.allLabel));
        allBtn.type = "button";
        allBtn.dataset.val = "ALL";
        grp.appendChild(allBtn);
        flt.options.forEach((opt) => {
          const btn = make("button", "cv-fbtn", escape(opt.label));
          btn.type = "button";
          btn.dataset.val = opt.value;
          grp.appendChild(btn);
        });
        grp.addEventListener("click", (ev) => {
          const btn = ev.target.closest("button[data-val]");
          if (!btn) return;
          ev.stopPropagation();
          state.filters[flt.field] = btn.dataset.val;
          grp.querySelectorAll("button").forEach((b) => b.classList.toggle("is-on", b === btn));
          renderRows();
        });
        filterWidgets.set(flt.field, {
          set(val) {
            const hasOpt = val === "ALL" || flt.options.some((o) => o.value === val);
            state.filters[flt.field] = hasOpt ? val : "ALL";
            grp.querySelectorAll("button").forEach((b) => b.classList.toggle("is-on", b.dataset.val === state.filters[flt.field]));
          },
        });
        leftControls.appendChild(grp);
      } else {
        const sel = make("select", "cv-fselect");
        sel.setAttribute("aria-label", flt.label);
        sel.innerHTML = '<option value="ALL">' + escape(flt.allLabel) + "</option>" +
          flt.options.map((o) => '<option value="' + escape(o.value) + '">' + escape(o.label) + "</option>").join("");
        sel.addEventListener("keydown", (ev) => ev.stopPropagation());
        sel.addEventListener("click", (ev) => ev.stopPropagation());
        sel.addEventListener("change", () => {
          state.filters[flt.field] = sel.value;
          renderRows();
        });
        filterWidgets.set(flt.field, {
          set(val) {
            const hasOpt = val === "ALL" || flt.options.some((o) => o.value === val);
            sel.value = hasOpt ? val : "ALL";
            state.filters[flt.field] = sel.value;
          },
        });
        leftControls.appendChild(sel);
      }
    });

    let searchInput = null;
    if (Array.isArray(block.searchFields) && block.searchFields.length) {
      searchInput = make("input", "cv-finput");
      searchInput.type = "search";
      searchInput.placeholder = block.searchPlaceholder || text.search;
      searchInput.setAttribute("aria-label", searchInput.placeholder);
      searchInput.addEventListener("keydown", (ev) => ev.stopPropagation());
      searchInput.addEventListener("click", (ev) => ev.stopPropagation());
      searchInput.addEventListener("input", () => {
        state.query = searchInput.value.trim().toLowerCase();
        renderRows();
      });
      leftControls.appendChild(searchInput);
    }

    if ((block.filters && block.filters.length) || searchInput) {
      const resetBtn = make("button", "cv-fbtn", escape(text.reset));
      resetBtn.type = "button";
      resetBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        filterWidgets.forEach((w) => w.set("ALL"));
        if (searchInput) searchInput.value = "";
        state.query = "";
        renderRows();
      });
      leftControls.appendChild(resetBtn);
    }

    if (block.backSlide) {
      const backBtn = make("button", "cv-fbtn", escape(block.backSlide.label));
      backBtn.type = "button";
      backBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        navigateToSlide(block.backSlide.targetSlide);
      });
      rightControls.appendChild(backBtn);
    }

    let currentFiltered = block.rows;
    if (block.exportCsv) {
      const expBtn = make("button", "cv-export-btn", escape(block.exportCsv.label || text.exportCsv));
      expBtn.type = "button";
      expBtn.addEventListener("click", (ev) => {
        ev.stopPropagation();
        // Quote every cell and neutralize spreadsheet formula injection (=, +, @, tab/CR, or "-" not followed by a number).
        const csvCell = (value) => {
          let s = String(value ?? "");
          if (/^[=+@\t\r]/.test(s) || /^-(?![\d.])/.test(s)) s = "'" + s;
          return '"' + s.replace(/"/g, '""') + '"';
        };
        const header = block.columns.map((c) => csvCell(c.label)).join(",");
        const lines = currentFiltered.map((row) =>
          block.columns.map((c) => csvCell(row[c.field])).join(",")
        );
        const csvContent = "\uFEFF" + [header, ...lines].join("\r\n");
        const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = block.exportCsv.filename;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(url), 500);
      });
      rightControls.appendChild(expBtn);
    }

    toolbar.append(leftControls, rightControls);

    const scrollWrap = make("div", "cv-ledger-scroll");
    scrollWrap.addEventListener("wheel", (ev) => ev.stopPropagation(), { passive: true });
    const headHtml = block.columns.map((c) =>
      '<th scope="col"' + (c.align === "right" ? ' class="is-right"' : "") + ">" + escape(c.label) + "</th>"
    ).join("");
    const tbl = make("table", "cv-ledger-table", "<thead><tr>" + headHtml + "</tr></thead><tbody></tbody>");
    const tbody = tbl.querySelector("tbody");
    scrollWrap.appendChild(tbl);

    const statusLine = make("div", "cv-ledger-status",
      '<span class="cv-ledger-count cd-num"></span>' +
      (block.drillDown ? '<span class="cv-ledger-hint">' + escape(block.drillDown.hint || text.drillHint) + "</span>" : ""));
    const countSpan = statusLine.querySelector(".cv-ledger-count");
    host.append(toolbar, scrollWrap, statusLine);

    if (block.drillDown) {
      tbody.addEventListener("click", (ev) => {
        const tr = ev.target.closest("tr[data-drill-val]");
        if (!tr) return;
        ev.stopPropagation();
        navigateToSlide(block.drillDown.targetSlide, {
          field: block.drillDown.targetField,
          value: tr.dataset.drillVal,
        });
      });
    }

    function renderRows() {
      currentFiltered = block.rows.filter((row) => {
        for (const [fKey, fVal] of Object.entries(state.filters)) {
          if (fVal !== "ALL" && row[fKey] !== fVal) return false;
        }
        if (state.query) {
          const hit = block.searchFields.some((sf) => String(row[sf] || "").toLowerCase().includes(state.query));
          if (!hit) return false;
        }
        return true;
      });
      const limit = block.maxDisplayRows || 300;
      const shown = currentFiltered.slice(0, limit);
      tbody.innerHTML = shown.map((row) => {
        const drillAttr = block.drillDown ? ' class="is-drillable" data-drill-val="' + escape(row[block.drillDown.sourceField] || "") + '"' : "";
        const cells = block.columns.map((col) => {
          const val = row[col.field] ?? "";
          const cls = col.align === "right" ? ' class="is-right cd-num"' : "";
          if (col.badge && val) {
            const tone = inferBadgeTone(val, col.toneField ? row[col.toneField] : null);
            return "<td" + cls + '><span class="cv-qtag is-' + escape(tone) + '">' + escape(val) + "</span></td>";
          }
          return "<td" + cls + ">" + escape(val) + "</td>";
        }).join("");
        return "<tr" + drillAttr + ">" + cells + "</tr>";
      }).join("");
      countSpan.textContent = isEnglish
        ? ("Showing " + formatNumber(currentFiltered.length, 0) + " / " + formatNumber(block.totalRows, 0) + " records")
        : ("当前匹配 " + formatNumber(currentFiltered.length, 0) + " / 共 " + formatNumber(block.totalRows, 0) + " 条记录");
    }

    function applyIncomingDrill(payload) {
      if (!payload || !payload.field) return;
      filterWidgets.forEach((w, key) => w.set(key === payload.field ? payload.value : "ALL"));
      if (searchInput) searchInput.value = "";
      state.query = "";
      renderRows();
    }

    window.addEventListener("cv:ledger-drill", (ev) => {
      if (ev.detail?.slideId === slideId) {
        pendingLedgerDrills.delete(slideId);
        applyIncomingDrill(ev.detail);
      }
    });

    if (pendingLedgerDrills.has(slideId)) {
      const drill = pendingLedgerDrills.get(slideId);
      pendingLedgerDrills.delete(slideId);
      applyIncomingDrill(drill);
    } else {
      renderRows();
    }

    return {
      el: host,
      run() {
        if (pendingLedgerDrills.has(slideId)) {
          const drill = pendingLedgerDrills.get(slideId);
          pendingLedgerDrills.delete(slideId);
          applyIncomingDrill(drill);
        }
        reveal(host, { delay: 30 });
      },
    };
  }

  function panel(block, width, height, actions, authoredChrome, slideLayout, slideId) {
    const isItemBlock = ["kpis", "cards", "actions"].includes(block.type);
    const isGovFull = ["quadrant", "bridge", "options", "ledger"].includes(block.type);
    const multiColItems = isItemBlock && block.span !== "cell"
      && (slideLayout === "grid-3" || slideLayout === "grid-4")
      && (block.columns || block.items.length) >= 3;
    const isFullSpan = block.span === "full" || isGovFull || multiColItems || (block.type === "stat-contrast" && block.variant === "strip");
    const el = make("section", "cv-plan-panel cd-enter" + (isFullSpan ? " cv-plan-panel-full" : ""));
    el.dataset.blockType = block.type;
    const unboxedDefault = (isGovFull || (cinematic && block.type === "cards")) && !authoredChrome && !block.title && !block.caption;
    const fallbackChrome = unboxedDefault ? "none" : (authoredChrome || "card");
    el.dataset.chrome = block.chrome || fallbackChrome;
    if (block.id) el.dataset.blockId = block.id;
    if (block.title) el.appendChild(make("h3", "cv-plan-panel-title", escape(block.title)));
    let visual;
    if (isItemBlock) visual = itemGroup(block, slideLayout);
    else if (block.type === "stat-contrast") visual = statContrast(block);
    else if (block.type === "roadmap") visual = roadmapBlock(block);
    else if (block.type === "table") visual = table(block);
    else if (block.type === "quadrant") visual = quadrantBlock(block);
    else if (block.type === "bridge") visual = bridgeBlock(block);
    else if (block.type === "options") visual = optionsBlock(block);
    else if (block.type === "ledger") visual = ledgerBlock(block, slideId);
    else visual = chart(block, width, height, actions);
    el.appendChild(visual.el);
    if (block.caption) el.appendChild(make("p", "cv-plan-panel-caption", escape(block.caption)));
    el.setAttribute("aria-hidden", "true");
    return {
      el,
      step: block.step || 1,
      timedReveal: actions.some((action) => action.type === "reveal"),
      show(delay = 0) {
        if (el.getAttribute("aria-hidden") === "false") return;
        el.setAttribute("aria-hidden", "false");
        reveal(el, { delay });
        visual.run?.();
      },
      runAction: visual.runAction,
      clearSpotlight: visual.clearSpotlight,
    };
  }

  function galaxyLegend() {
    const data = window.DECK_DATA.galaxy;
    const items = data.labels.map((label, idx) => ["level-" + (idx + 1), label, data.nodeCounts[idx]])
      .concat([["entity", data.entityLabel, data.total]]);
    const key = items.map(([kind, label, count]) =>
      '<li><i class="cv-galaxy-key-' + kind + '" aria-hidden="true"></i><span>' + escape(label) +
      '</span><b class="cd-num">' + formatNumber(count, 0) + '</b></li>').join("");
    const note = isEnglish
      ? "Each small point represents one counted entity. Select a group to focus."
      : "每个细光点对应一个计数对象，选择胶囊可聚焦。";
    const extra = data.unassigned
      ? (isEnglish ? " Outside groups: " : "外圈未归属 ") + formatNumber(data.unassigned, 0)
      : "";
    return make("aside", "cv-galaxy-legend cd-enter cd-fade-only", "<ul>" + key + "</ul><p>" + note + extra + "</p>");
  }

  function hierarchySummary() {
    const data = window.DECK_DATA.galaxy;
    const roots = window.DECK_EXTRA.hierarchy;
    const aside = make("aside", "cv-style-cover-summary cd-enter");
    const heading = make("h3", "cv-style-summary-heading");
    const counts = make("dl", "cv-style-summary-counts");
    const groups = make("ul", "cv-style-summary-groups");
    const note = make("p", "cv-style-summary-note");
    aside.setAttribute("aria-live", "polite");
    aside.append(heading, counts, groups, note);

    function show(groupName) {
      const group = roots.find((node) => node.name === groupName);
      heading.textContent = group ? group.name : text.coverage;
      const levelCounts = group ? [] : data.nodeCounts;
      if (group) {
        let layer = [group];
        data.labels.forEach(() => {
          levelCounts.push(layer.length);
          layer = layer.flatMap((node) => node.children);
        });
      }
      const stats = [[data.entityLabel, group ? group.count : data.total]]
        .concat(data.labels.map((name, index) => [name, levelCounts[index]]));
      counts.replaceChildren(...stats.map(([name, amount]) =>
        make("div", "cv-style-summary-stat", "<dt>" + escape(name) + '</dt><dd class="cd-num">' + formatNumber(amount, 0) + "</dd>")));

      const listed = group ? group.children : roots;
      groups.replaceChildren(...listed.slice(0, 4).map((node) => make("li", "", "<span>" + escape(node.name) +
        '</span><b class="cd-num">' + formatNumber(node.count, 0) + "</b>")));
      const notes = [];
      if (!group && data.unassigned) notes.push(text.unassigned + " " + formatNumber(data.unassigned, 0));
      if (listed.length > 4) notes.push((isEnglish ? "Top " : "列出前 ") + "4 / " + formatNumber(listed.length, 0));
      note.textContent = notes.join(" · ");
      note.hidden = !notes.length;
    }

    show();
    return { el: aside, show };
  }

  function protectGalaxyText(el, selector) {
    const stage = document.getElementById("cd-stage").getBoundingClientRect();
    if (!stage.width) return;
    const scale = 1920 / stage.width;
    const nodes = Array.from(el.querySelectorAll(selector));
    const boxes = nodes.map((node) => {
      const range = document.createRange();
      range.selectNodeContents(node);
      const box = range.getBoundingClientRect();
      return {
        l: (box.left - stage.left) * scale,
        r: (box.right - stage.left) * scale,
        t: (box.top - stage.top) * scale,
        b: (box.bottom - stage.top) * scale,
      };
    }).filter((b) => b.r > b.l && b.b > b.t);
    OrbitalStage.setProtectedZones(boxes);
  }

  function galaxySpotlight() {
    const data = window.DECK_DATA.galaxy;
    const roots = window.DECK_EXTRA.hierarchy || [];
    const spot = make("aside", "cv-galaxy-spot cd-enter cd-from-left",
      '<div class="cv-spot-kicker"></div><h3 class="cv-spot-title"></h3><div class="cv-spot-stats"></div><p class="cv-spot-body"></p>');
    spot.hidden = true;
    return {
      el: spot,
      findGroup(groupName) {
        return groupName ? roots.find((n) => n.name === groupName) || null : null;
      },
      render(group, customBody) {
        const l2List = Array.isArray(group.children) ? group.children : [];
        const l3Count = l2List.reduce((acc, c) => acc + (Array.isArray(c.children) ? c.children.length : 0), 0);
        const tint = window.OrbitalStage?.colorOf?.(group.name);
        if (tint) spot.style.setProperty("--cv-spot-tint", tint);
        else spot.style.removeProperty("--cv-spot-tint");
        spot.querySelector(".cv-spot-kicker").textContent = data.labels[0] || "";
        spot.querySelector(".cv-spot-title").textContent = group.name;
        const statParts = ['<b class="cd-num">' + formatNumber(group.count, 0) + "</b> " + escape(data.entityLabel)];
        if (data.labels[1]) statParts.push('<b class="cd-num">' + formatNumber(l2List.length, 0) + "</b> " + escape(data.labels[1]));
        if (data.labels[2] && l3Count) statParts.push('<b class="cd-num">' + formatNumber(l3Count, 0) + "</b> " + escape(data.labels[2]));
        spot.querySelector(".cv-spot-stats").innerHTML = statParts.join("　");
        spot.querySelector(".cv-spot-body").textContent = customBody || (isEnglish
          ? "Press Esc or click blank space to return to the full orbital overview."
          : "带环亮点为二级单元，实心小点为三级团队，外围细光点为归属个体。按 Esc 或点击空白处返回全景。");
      },
    };
  }

  function chooseLayout(authored, kind, blocks, hasHierarchy) {
    if (authored === "custom") return "custom";
    if (cinematic) return authored;
    if (hasHierarchy) return !blocks.length ? "focus" : blocks.length === 1 ? "split" : "grid";
    if (kind === "content" && style === "data-story" && blocks.length <= 2) return "focus";
    if ((style === "benchmark" || style === "operations") && authored === "split") return "grid";
    if (kind === "content" && style === "consulting" && authored === "focus" && blocks.length === 2) return "split";
    return authored;
  }

  function chartSize(layout, kind, blocks, index, readingNote) {
    const isHero = kind !== "content";
    const hasStrip = blocks.some((b) => b.type === "stat-contrast" && b.variant === "strip");
    const stripDeduct = hasStrip ? 116 : 0;
    const height = (isHero ? 310
      : layout === "grid-3" && blocks.length > 3 ? 236
      : layout === "grid" && blocks.length > 2 ? 248
      : layout === "focus" && blocks.length > 1 && !hasStrip ? 350
      : style === "operations" ? 416 : 482) - stripDeduct;
    const width = layout === "galaxy" ? 660
      : layout === "focus" ? (readingNote ? 1110 : 1640)
      : layout === "grid-3" ? 524
      : layout === "grid-4" ? 388
      : layout === "grid" ? 792
      : layout === "split-wide" ? (index % 2 ? 560 : 1030)
      : index % 2 ? 665 : 920;
    return { width, height: Math.max(180, height) };
  }

  plan.slides.forEach((slide) => {
    const kind = slide.kind || "content";
    const authored = slide.layout || "focus";
    const hasGalaxy = authored === "galaxy" && cinematic;
    const hasHierarchy = authored === "galaxy" && !cinematic;
    const blocks = slide.blocks || [];
    const hasBottomStrip = blocks.some((b) => b.type === "stat-contrast" && b.variant === "strip");
    const layout = chooseLayout(authored, kind, blocks, hasHierarchy);
    const slideChrome = slide.chrome || "card";
    const steps = slide.steps;
    const orderedActions = steps.map((step) => [...(step.actions || [])].sort((first, second) => first.at - second.at));
    const actionsByBlock = new Map();
    orderedActions.flat().forEach((action) => {
      if (!actionsByBlock.has(action.target)) actionsByBlock.set(action.target, []);
      actionsByBlock.get(action.target).push(action);
    });
    const isHero = kind === "cover" || kind === "chapter" || kind === "closing";
    const slideSurface = slide.surface || plan.meta.surface || null;
    const isPaperSurface = slideSurface === "paper";
    const holds = steps.map((step) => step.hold == null ? 6500 : step.hold);
    SlideComposer.register({
      id: slide.id,
      section: slide.section,
      label: slide.title,
      backdrop: (!cinematic || isPaperSurface) ? "off" : hasGalaxy || (kind === "cover" && !window.DECK_DATA.galaxy) ? "home"
        : kind === "chapter" ? "chapter" : kind === "closing" ? "finale" : "dim",
      beam: cinematic && !isPaperSurface && (kind === "chapter" || kind === "closing"),
      className: "cv-plan-slide cv-plan-" + kind + (hasGalaxy ? " cv-plan-galaxy" : "") + (hasBottomStrip ? " has-bottom-strip" : "") + (isPaperSurface ? " is-paper-surface" : ""),
      holds,
      mount: function (el) {
        if (slideSurface) el.dataset.surface = slideSurface;
        const readingNote = style === "data-story" && kind === "content" && blocks.length > 0 && slide.lead
          ? make("aside", "cv-style-story-note cd-enter", "<p>" + escape(slide.lead) + "</p>")
          : null;
        const body = SlideComposer.scaffold(el, {
          kicker: escape(slide.kicker || slide.section),
          title: headline(slide.title, slide.highlight),
          lead: readingNote ? "" : escape(slide.lead),
          source: slide.source ? text.source + " · " + escape(slide.source) : " ",
        });
        if (readingNote) {
          el.dataset.storyNote = "true";
          body.after(readingNote);
        }
        body.classList.add("cv-plan-body", "cv-plan-layout-" + layout);
        el.dataset.styleLayout = profile.layout;
        el.dataset.layout = layout;
        el.dataset.chrome = slideChrome;

        if (layout === "custom") {
          const factory = window.CV_CUSTOM_STAGES && window.CV_CUSTOM_STAGES[slide.customStage];
          if (typeof factory !== "function") throw new Error("Missing customStage renderer: " + slide.customStage);
          const allowed = slide.customMetrics || {};
          const ctx = Object.freeze({
            container: body,
            steps: steps.length,
            palette: { ...PALETTE },
            Animator,
            PlotKit,
            metric(id) {
              if (!Object.hasOwn(allowed, id)) throw new Error("Undeclared customStage metric: " + id);
              return allowed[id].value;
            },
            text(id) {
              if (!Object.hasOwn(allowed, id)) throw new Error("Undeclared customStage metric: " + id);
              return allowed[id].text;
            },
          });
          const customSteps = factory(ctx) || [];
          return steps.map((_, index) => () => {
            if (index === 0) {
              if (cinematic) SlideComposer.revealHeader(el);
              else reveal(".cd-header .cd-enter, .cd-footnote", { root: el, delay: profile.leadDelay, stagger: profile.fadeGap });
            }
            return customSteps[index]?.();
          });
        }

        const panels = blocks.map((block, index) => {
          const { width, height } = chartSize(layout, kind, blocks, index, readingNote);
          return panel(block, width, height, actionsByBlock.get(block.id) || [], slide.chrome, layout, slide.id);
        });
        panels.forEach(({ el: card }) => body.appendChild(card));
        const namedPanels = new Map(panels.filter((card) => card.el.dataset.blockId).map((card) => [card.el.dataset.blockId, card]));

        function applySlideSpotlight(targetCard, action) {
          const focus = Object.hasOwn(action, "focus") ? action.focus : "panel";
          panels.forEach((p) => {
            p.el.classList.remove("is-panel-spot", "is-panel-spot-host");
            delete p.el.dataset.spotLabel;
            if (p !== targetCard) p.clearSpotlight?.();
          });
          if (focus === null) {
            el.classList.remove("has-panel-spotlight");
            targetCard.clearSpotlight?.();
            return;
          }
          if (focus === "panel") {
            targetCard.clearSpotlight?.();
            el.classList.add("has-panel-spotlight");
            targetCard.el.classList.add("is-panel-spot");
            targetCard.el.dataset.spotLabel = action.label || text.spotBadge;
            return;
          }
          if (panels.length > 1) {
            el.classList.add("has-panel-spotlight");
            targetCard.el.classList.add("is-panel-spot-host");
          } else {
            el.classList.remove("has-panel-spotlight");
          }
          targetCard.runAction?.(action);
        }
        const legend = hasGalaxy ? el.appendChild(galaxyLegend()) : null;
        const spot = hasGalaxy ? galaxySpotlight() : null;
        if (spot) el.appendChild(spot.el);
        const summary = hasHierarchy ? hierarchySummary() : null;
        if (summary) body.appendChild(summary.el);
        if (isHero && !blocks.length && !hasGalaxy && !summary) el.classList.add("cv-plan-title-only");

        const overviewSelector = ".cd-header .cd-kicker, .cd-header .cd-title, .cd-header .cd-lead, .cv-plan-body .cv-plan-kpi dt, .cv-plan-body .cv-plan-kpi dd, .cv-galaxy-legend li";
        const spotSelector = ".cv-spot-kicker, .cv-spot-title, .cv-spot-stats, .cv-spot-body, .cv-galaxy-legend li";
        let activeFocusName = null;
        let cancelFocusSwap = () => {};

        function applyGalaxyFocus(targetName, bodyCopy) {
          if (!hasGalaxy || !spot) return;
          cancelFocusSwap();
          const headerNode = el.querySelector(".cd-header");
          const group = spot.findGroup(targetName);
          if (group) {
            const wasFocused = Boolean(activeFocusName);
            activeFocusName = group.name;
            headerNode?.classList.add("is-pushed");
            body.classList.add("is-pushed");
            Animator.conceal(spot.el);
            cancelFocusSwap = Animator.after(wasFocused ? 280 : 380, () => {
              spot.render(group, bodyCopy);
              spot.el.hidden = false;
              if (!Animator.isInstant) void spot.el.offsetWidth;
              reveal(spot.el, { delay: 0 });
              protectGalaxyText(el, spotSelector);
              if (!Animator.isInstant) Animator.after(420, () => protectGalaxyText(el, spotSelector));
            });
            return;
          }
          Animator.conceal(spot.el);
          if (!activeFocusName) {
            spot.el.hidden = true;
            headerNode?.classList.remove("is-pushed");
            body.classList.remove("is-pushed");
            protectGalaxyText(el, overviewSelector);
            return;
          }
          activeFocusName = null;
          cancelFocusSwap = Animator.after(320, () => {
            spot.el.hidden = true;
            headerNode?.classList.remove("is-pushed");
            body.classList.remove("is-pushed");
            protectGalaxyText(el, overviewSelector);
            if (!Animator.isInstant) Animator.after(660, () => protectGalaxyText(el, overviewSelector));
          });
        }

        if (hasGalaxy) {
          const onUserFocus = (ev) => {
            if (!el.isConnected) {
              window.removeEventListener("cv:galaxy-focus", onUserFocus);
              return;
            }
            applyGalaxyFocus(ev.detail?.name || null, "");
          };
          window.addEventListener("cv:galaxy-focus", onUserFocus);
        }

        return steps.map((step, index) => () => {
          if (index === 0) {
            el.classList.remove("has-panel-spotlight");
            panels.forEach((p) => {
              p.el.classList.remove("is-panel-spot", "is-panel-spot-host");
              delete p.el.dataset.spotLabel;
              p.clearSpotlight?.();
            });
            if (cinematic) SlideComposer.revealHeader(el);
            else reveal(".cd-header .cd-enter, .cd-footnote", { root: el, delay: profile.leadDelay, stagger: profile.fadeGap });
            if (readingNote) reveal(readingNote, { delay: profile.leadDelay + profile.fadeGap });
            if (cinematic && kind === "cover" && window.OrbitalStage) OrbitalStage.playBoot();
            if (hasGalaxy) {
              OrbitalStage.focusNode(-1);
              reveal(legend, { delay: 500 });
              applyGalaxyFocus(null, "");
            }
            if (summary) reveal(summary.el, { delay: profile.leadDelay + profile.fadeGap });
          }
          if (Object.hasOwn(step, "focus")) {
            if (hasGalaxy) {
              OrbitalStage.focusNode(step.focus ?? -1);
              applyGalaxyFocus(step.focus, step.text);
            }
            if (summary) summary.show(step.focus);
          }
          panels.filter((card) => card.step === index + 1 && !card.timedReveal)
            .forEach((card, order) => card.show(profile.leadDelay + order * profile.fadeGap));
          return orderedActions[index].map((action) => {
            const card = namedPanels.get(action.target);
            const runSpotOrAction = (act) => {
              card.show();
              if (act.type === "spotlight") applySlideSpotlight(card, act);
              else card.runAction?.(act);
            };
            const visual = {
              at: action.at,
              run() { runSpotOrAction(action); },
            };
            if (action.type === "trace") visual.settle = () => card.runAction(action);
            else if (action.type === "morph" || action.type === "focus-rows" || action.type === "spotlight") {
              visual.settle = () => runSpotOrAction({ ...action, instant: true });
            }
            return visual;
          });
        });
      },
    });
  });
})();
