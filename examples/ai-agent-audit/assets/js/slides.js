/* 智穹智能 (AetherAI) 2026 企业级 AI Agent 生产落地与推理经济学审计 — 18 页 45 步叙事编排
 * 洁净室开源示例 (Clean-Room Synthetic AI Showcase) · License: MIT */
window.SLIDE_LIST = [];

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
      holds: [5400],
      mount: function (container) {
        container.innerHTML =
          '<div class="cd-chap-num cd-enter cd-from-left">' + spec.num + "</div>" +
          '<i class="cd-chap-bar"></i>' +
          '<h2 class="cd-chap-heading cd-enter cd-blur">' + spec.title + "</h2>" +
          '<div class="cd-chap-metrics cd-enter">' + spec.metricsHtml + "</div>" +
          '<p class="cd-chap-summary cd-enter">' + spec.summary + "</p>";
        return [
          function () {
            Animator.reveal(container.querySelectorAll(".cd-chap-num"), { delay: 280 });
            Animator.after(280, function () {
              const bar = container.querySelector(".cd-chap-bar");
              if (bar) bar.classList.add("is-visible");
            });
            Animator.reveal(container.querySelectorAll(".cd-chap-heading"), { delay: 520 });
            Animator.reveal(container.querySelectorAll(".cd-chap-metrics"), { delay: 980 });
            Animator.reveal(container.querySelectorAll(".cd-chap-summary"), { delay: 1360 });
          }
        ];
      }
    });
  }

  function register(slideSpec) {
    window.SLIDE_LIST.push(slideSpec);
  }

  return { scaffold, revealHeader, card, addChapter, register };
})();

(function () {
  "use strict";
  const D = window.DECK_DATA;
  const X = window.DECK_EXTRA;
  const { PALETTE, reveal, rollNumber, after, make, seededRandom } = Animator;

  /* 注入右上角五套主题实时切换器 */
  function mountThemeSwitcher() {
    if (typeof document === "undefined") return;
    const stageEl = document.getElementById("cd-stage");
    if (!stageEl || document.getElementById("cd-theme-switcher")) return;
    const themes = [
      { id: "violet", color: "#A794FF", label: "科技紫 (AI 默认)" },
      { id: "emerald", color: "#2DD48F", label: "翡翠绿 (增长)" },
      { id: "cobalt", color: "#4BA3FF", label: "钴海蓝 (企业云)" },
      { id: "amber", color: "#F7B249", label: "琥珀金 (算力成本)" },
      { id: "crimson", color: "#FF6B63", label: "绯红 (风控红线)" }
    ];
    const bar = make("div", "");
    bar.id = "cd-theme-switcher";
    let html = "<span>主题预览</span>";
    themes.forEach(function (t) {
      const cls = t.id === (D.theme || "violet") ? " is-active" : "";
      html += '<button type="button" class="' + cls.trim() + '" data-t="' + t.id + '" title="' + t.label + '" style="background:' + t.color + '"></button>';
    });
    bar.innerHTML = html;
    stageEl.appendChild(bar);

    bar.querySelectorAll("button").forEach(function (btn) {
      btn.addEventListener("click", function (ev) {
        ev.stopPropagation();
        const chosen = btn.getAttribute("data-t");
        D.theme = chosen;
        stageEl.setAttribute("data-theme", chosen);
        Animator.syncThemeTokens();
        bar.querySelectorAll("button").forEach(function (b) {
          b.classList.toggle("is-active", b === btn);
        });
        if (window.OrbitalStage) OrbitalStage.setMode(stageEl.getAttribute("data-slide") === "cover" ? "home" : "dim");
      });
    });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountThemeSwitcher);
  else mountThemeSwitcher();

  /* ==================== 01. 封面与 6 大行业 Agent 云星环 ==================== */
  SlideComposer.register({
    id: "cover",
    section: "总览",
    label: "星环总览",
    backdrop: "home",
    holds: [7600],
    mount: function (el) {
      el.innerHTML =
        '<div class="cd-hero-scrim"></div>' +
        '<div class="cd-hero-block">' +
          '<div class="cd-kicker cd-enter">' + D.meta.kicker + "</div>" +
          '<h1 class="cd-hero-title cd-enter cd-blur">智穹智能 2026<br>Agent 生产与推理审计<small class="cd-num">' + D.meta.badge + "</small></h1>" +
          '<p class="cd-hero-sub cd-enter">' + D.meta.subtitle + "</p>" +
          '<div class="cd-hero-kpis">' +
            '<div class="cd-enter"><b class="cd-num is-accent">428 亿</b><span>Q4 月均网关原始 Token</span></div>' +
            '<div class="cd-enter"><b class="cd-num">12,400</b><span>在跑生产级 Agent 实例</span></div>' +
            '<div class="cd-enter"><b class="cd-num">41.2%</b><span>黄金真闭环率（24h 无复联）</span></div>' +
            '<div class="cd-enter"><b class="cd-num is-accent">-83.2%</b><span>四级语义路由单单成本降幅</span></div>' +
          "</div>" +
        "</div>" +
        '<div class="cd-hero-key cd-enter cd-fade-only">' +
          "<span>提示：点击右侧星环可推镜检视 6 大行业 Agent 云 · 右上角圆点可实时切换 5 套内置主题</span>" +
        "</div>";
      return [
        function () {
          OrbitalStage.playBoot();
          OrbitalStage.setProtectedZones([{ l: 96, t: 150, r: 920, b: 920 }]);
          reveal(el.querySelectorAll(".cd-enter"), { delay: 380, stagger: 140 });
        }
      ];
    }
  });

  /* ==================== 02. 审计底盘与四套台账对齐 ==================== */
  SlideComposer.register({
    id: "ledger-scope",
    section: "口径对账",
    label: "四本台账",
    backdrop: "dim",
    holds: [5800, 6200],
    mount: function (el) {
      const canvas = SlideComposer.scaffold(el, {
        kicker: "ACT 01 · AUDIT SCOPE & FOUR LEDGERS",
        title: "月均 <em>428 亿 Token</em> 流过网关，但推理账单背后藏着四本错位台账",
        lead: "不打通工单终态与人工复联台账，任何“调用量暴涨”都可能是死循环噪音",
        split: true
      });
      const sc = D.ledgerScope;
      let chipsHtml = "";
      sc.chips.forEach(function (c, i) {
        chipsHtml +=
          '<div class="ai-chip-box cd-enter"><b class="cd-num" data-chip="' + i + '">0</b><span>' + c.label + "</span></div>";
      });
      const left = make(
        "div",
        "ai-scope-left",
        '<div class="ai-mega-num cd-enter"><b class="cd-num" id="ai-hero-tok">0</b><small>' + sc.heroUnit + "</small>" +
        "<span>" + sc.heroCaption + "</span></div>" +
        '<div class="ai-chip-grid">' + chipsHtml + "</div>"
      );

      let ledgerHtml = "";
      sc.ledgers.forEach(function (lg) {
        ledgerHtml +=
          '<div class="ai-ledger-item cd-enter" style="--fill-w:' + lg.pct + '%">' +
            "<strong>" + lg.name + "</strong>" +
            '<b class="cd-num">' + lg.val + "</b>" +
            '<div class="ai-ledger-track"><i></i></div>' +
            "<p>" + lg.note + "</p>" +
          "</div>";
      });
      const right = make("div", "ai-scope-right", ledgerHtml);
      canvas.appendChild(left);
      canvas.appendChild(right);

      const heroEl = left.querySelector("#ai-hero-tok");
      const chipEls = left.querySelectorAll("[data-chip]");
      const ledgerRows = right.querySelectorAll(".ai-ledger-item");

      return [
        function () {
          SlideComposer.revealHeader(el);
          reveal(left.querySelectorAll(".cd-enter"), { delay: 220, stagger: 100 });
          rollNumber(heroEl, sc.heroTokens, { decimals: 1, duration: 1200, delay: 240 });
          sc.chips.forEach(function (c, idx) {
            rollNumber(chipEls[idx], c.num, {
              decimals: c.decimals || 0,
              prefix: c.prefix || "",
              suffix: c.suffix || "",
              duration: 1050,
              delay: 360 + idx * 90
            });
          });
        },
        function () {
          reveal(ledgerRows, { delay: 120, stagger: 130 });
          ledgerRows.forEach(function (row, idx) {
            after(240 + idx * 140, function () { row.classList.add("is-filled"); });
          });
        }
      ];
    }
  });

  /* ==================== 03. 428 亿网关 Token 脱水清洗瀑布 ==================== */
  SlideComposer.register({
    id: "token-waterfall",
    section: "口径对账",
    label: "泡沫清洗",
    backdrop: "dim",
    holds: [5200, 6200, 5800],
    mount: function (el) {
      const canvas = SlideComposer.scaffold(el, {
        kicker: "ACT 01 · TOKEN BLOAT DECONTAMINATION",
        title: "剔除死循环重试与提示词复读后，真正闭环的 <em>有效净 Token 仅占 23.5%</em>",
        lead: "近六成算力消耗在 JSON 格式重试与无缓存万字 System Prompt 的机械复读上"
      });
      const wrap = SlideComposer.card("2026 Q4 月均网关推理 Token 脱水对账瀑布（单位：亿 Token）", "注：有效净 Token = 达成业务工单终态闭环且 24h 内未触发人工重办的会话净消耗");
      const wf = make("div", "ai-waterfall");
      const items = D.tokenWaterfall;
      const laneW = 100 / items.length;
      const H = 390;

      items.forEach(function (it, idx) {
        const cls = "ai-wf-lane" + (it.kind === "cut" ? " is-cut" : it.kind === "final" ? " is-final" : "");
        const lane = make("div", cls);
        lane.style.left = idx * laneW + "%";
        lane.style.width = laneW + "%";
        const topPx = 46 + (it.topPct / 100) * H;
        const barH = Math.max(18, (it.heightPct / 100) * H);
        lane.innerHTML =
          '<div class="ai-wf-num cd-num" style="top:' + (topPx - 40) + 'px">' + it.valText + "</div>" +
          '<div class="ai-wf-pillar" style="top:' + topPx + "px;height:" + barH + 'px"></div>' +
          '<div class="ai-wf-title">' + it.name + "</div>" +
          '<div class="ai-wf-note">' + it.desc + "</div>";
        wf.appendChild(lane);
      });
      wrap.bodySlot.appendChild(wf);
      canvas.appendChild(wrap);
      const lanes = wf.querySelectorAll(".ai-wf-lane");

      return [
        function () {
          SlideComposer.revealHeader(el);
          reveal(wrap, { delay: 180 });
          after(340, function () { lanes[0].classList.add("is-active"); });
        },
        function () {
          [1, 2, 3].forEach(function (idx, k) {
            after(180 + k * 280, function () { lanes[idx].classList.add("is-active"); });
          });
        },
        function () {
          after(200, function () { lanes[4].classList.add("is-active"); });
        }
      ];
    }
  });

  /* ==================== 04. 三大统计红线与评测盲区 ==================== */
  SlideComposer.register({
    id: "audit-redlines",
    section: "口径对账",
    label: "统计红线",
    backdrop: "dim",
    holds: [5800, 5800],
    mount: function (el) {
      const canvas = SlideComposer.scaffold(el, {
        kicker: "ACT 01 · STATISTICAL RED-LINES",
        title: "离线榜单跑分与真实生产闭环之间，横亘着 <em>53 个百分点</em> 的评测鸿沟",
        lead: "在阅读后续各集群指标前，投委会与产研团队必须对齐以下三条反虚荣红线"
      });
      const grid = make("div", "ai-redline-grid");
      D.redlines.forEach(function (r) {
        const cardEl = make(
          "div",
          "ai-redline-card cd-enter" + (r.isKey ? " is-primary" : ""),
          "<span>" + r.code + "</span><h3>" + r.title + "</h3><p>" + r.body + "</p>"
        );
        grid.appendChild(cardEl);
      });
      const callout = make(
        "div",
        "cd-callout is-accent cd-enter",
        "<b>审计准则变更：</b>即日起周报全面下线“网关总调用 Token”与“算术平均响应耗时”，统一采用<b>“24h 无复联真闭环率”</b>与<b>“P50 / P99 分位耗时”</b>双轨披露。"
      );
      canvas.appendChild(grid);
      canvas.appendChild(callout);
      const cards = grid.querySelectorAll(".ai-redline-card");

      return [
        function () {
          SlideComposer.revealHeader(el);
          reveal([cards[0], cards[1]], { delay: 240, stagger: 180 });
        },
        function () {
          reveal(cards[2], { delay: 160 });
          reveal(callout, { delay: 460 });
        }
      ];
    }
  });

  /* ==================== 05. 第一章过渡 ==================== */
  SlideComposer.addChapter({
    id: "ch-01",
    section: "规模真相",
    num: "CHAPTER 01",
    title: "规模膨胀与<em>固定队列真相</em>",
    metricsHtml: '<span>全站吞吐指数 <b class="cd-num">6.4x</b></span><span>Q1 老租户闭环单量 <b class="cd-num">+38%</b></span><span>跨系统编排 P99 <b class="cd-num">26.4s</b></span>',
    summary: "剥离三季度算力赠送补贴与重试风暴后，审视同口径付费老租户的真实业务渗透与延迟水位"
  });

  /* ==================== 06. 全站 Token 膨胀 vs 固定老客队列 ==================== */
  SlideComposer.register({
    id: "cohort-divergence",
    section: "规模真相",
    label: "同口径剪刀差",
    backdrop: "dim",
    holds: [5400, 5600, 5600],
    mount: function (el) {
      const canvas = SlideComposer.scaffold(el, {
        kicker: "ACT 02 · HEADLINE INFLATION VS FIXED COHORT",
        title: "全站网关吞吐狂飙 540%，但首批付费老租户的 <em>有效闭环单量</em> 全年仅增 38%",
        lead: "7–9 月免费算力券大促拉出了陡峭的虚线繁荣，而锁定老客同口径后增速平缓收敛",
        split: true
      });
      const panel = SlideComposer.card("2026 年 1–12 月定基增长指数对比（1 月 = 100）", "虚线：全站原始网关 Token 指数 | 实线：Q1 首批 420 家付费老租户真闭环工单指数", 1140);
      const chart = PlotKit.trendLine({
        width: 1080,
        height: 490,
        categories: D.cohortTrend.months,
        maxY: 700,
        gridSteps: 5,
        yCaption: "定基指数 (1月=100)",
        zones: [{ fromIndex: 6, toIndex: 8, padPx: 18, label: "Q3 算力券免费补贴期" }],
        callouts: [
          { index: 8, value: 538, dy: -46, dx: -10, color: PALETTE.coral, text: "试用重试潮推高 5.4x" },
          { index: 11, value: 138, dy: -48, dx: -70, color: PALETTE.accent, text: "老客真闭环稳步 +38%" }
        ],
        series: [
          { name: "全站原始网关吞吐", values: D.cohortTrend.rawTokenIdx, color: PALETTE.coral, dashed: true, strokeWidth: 3.5 },
          { name: "Q1老客真闭环工单", values: D.cohortTrend.fixedCohortIdx, color: PALETTE.accent, fillArea: true, strokeWidth: 4.5 }
        ]
      });
      panel.bodySlot.appendChild(chart.el);

      const aside = make(
        "div",
        "cd-aside",
        '<div class="cd-stat-hero cd-enter"><b class="cd-num">5.0x</b><span>账面吞吐增速 vs 老客闭环增速剪刀差</span></div>' +
        '<p class="cd-enter">三季度市场部发放 <b>¥1,200 万免费 Token 体验券</b>，吸引大批尝鲜开发者接入未收敛的实验性 Agent，单月网关吞吐跳涨 <b>94%</b>。</p>' +
        '<div class="cd-callout is-coral cd-enter"><b>留存预警：</b>体验券到期后，这批高消耗尝鲜租户次月付费转化率仅 <b>6.8%</b>；真正撑起 ARR 基本盘的仍是老租户稳态工单。</div>' +
        '<div class="cd-kpi-strip cd-enter">' +
          '<div><b class="cd-num" style="color:var(--cd-coral)">+540%</b><span>账面 Token 虚胖涨幅</span></div>' +
          '<div><b class="cd-num" style="color:var(--cd-accent)">+38%</b><span>同口径闭环真实涨幅</span></div>' +
        "</div>"
      );
      canvas.appendChild(panel);
      canvas.appendChild(aside);
      const asideBlocks = aside.querySelectorAll(".cd-enter");

      return [
        function () {
          SlideComposer.revealHeader(el);
          reveal(panel, { delay: 160 });
          chart.showGrid(220);
          chart.showZone(0, 420);
          chart.traceSeries(0, { delay: 360, duration: 1500 });
          chart.showCallout(0, 1550);
        },
        function () {
          chart.traceSeries(1, { delay: 180, duration: 1500 });
          chart.showCallout(1, 1450);
        },
        function () {
          reveal(asideBlocks, { delay: 140, stagger: 150 });
        }
      ];
    }
  });

  /* ==================== 07. 均值 vs 中位数 vs P99 长尾延迟陷阱 ==================== */
  SlideComposer.register({
    id: "latency-trap",
    section: "规模真相",
    label: "长尾延迟",
    backdrop: "dim",
    holds: [5400, 6200, 5600],
    mount: function (el) {
      const canvas = SlideComposer.scaffold(el, {
        kicker: "ACT 02 · MEAN VS MEDIAN & P99 TAIL LATENCY",
        title: "端到端耗时均值 2.4 秒看似达标，但 <em>P99 飙至 26.4 秒</em> 吞噬了六成弃用会话",
        lead: "单轮寒暄拉低了算术均值；多跳工具编排一旦串行阻塞，用户体验瞬间崩塌",
        split: true
      });
      const panel = SlideComposer.card("六大核心场景响应耗时拆解：算术均值 vs P50 中位数 / P99 长尾（秒）", "红线阈值：8.0 秒交互耐心极限（超过后会话中途关闭率跃升至 64%）", 1140);
      const bars = PlotKit.morphBars({
        width: 1080,
        height: 480,
        categories: D.latencyTrap.scenes,
        maxGroups: 2
      });
      panel.bodySlot.appendChild(bars.el);

      const aside = make(
        "div",
        "cd-aside",
        '<div class="cd-stat-hero cd-enter"><b class="cd-num" style="color:var(--cd-coral)">64%</b><span>等待超 8 秒会话的中途弃用率</span></div>' +
        '<p class="cd-enter">在<b>跨系统供应链编排</b>场景中，P50 中位耗时仅 <b>3.1 秒</b>，但一旦遇到下游 ERP 锁表或工具重试，P99 极值直接拉爆至 <b>26.4 秒</b>。</p>' +
        '<div class="cd-callout is-accent cd-enter"><b>工程解法：</b>将串行 ReAct 改为<b>异步流式阶段播报 + 并行工具预取</b>，并对超过 6 秒的子调用执行降级兜底。</div>' +
        '<div class="cd-kpi-strip cd-enter">' +
          '<div><b class="cd-num">1.3s</b><span>全站真实 P50 中位数</span></div>' +
          '<div><b class="cd-num" style="color:var(--cd-coral)">19.8s</b><span>全站综合 P99 长尾</span></div>' +
        "</div>"
      );
      canvas.appendChild(panel);
      canvas.appendChild(aside);
      const asideEls = aside.querySelectorAll(".cd-enter");

      return [
        function () {
          SlideComposer.revealHeader(el);
          reveal(panel, { delay: 160 });
          bars.update({
            unit: "s",
            decimals: 1,
            maxY: 10,
            series: [{ name: "周报汇报口径：算术平均耗时", values: D.latencyTrap.meanSec, color: PALETTE.blue }]
          });
        },
        function () {
          bars.update({
            unit: "s",
            decimals: 1,
            maxY: 30,
            threshold: { value: 8.0, label: "8.0s 用户耐心流失红线" },
            series: [
              { name: "P50 中位耗时（常态体验）", values: D.latencyTrap.p50Sec, color: PALETTE.accent },
              { name: "P99 长尾极值（多跳阻塞）", values: D.latencyTrap.p99Sec, color: PALETTE.coral }
            ]
          });
        },
        function () {
          reveal(asideEls, { delay: 140, stagger: 150 });
        }
      ];
    }
  });

  /* ==================== 08. 行业套件内部一次办结率极差哑铃图 ==================== */
  SlideComposer.register({
    id: "suite-span",
    section: "规模真相",
    label: "套件极差",
    backdrop: "dim",
    holds: [5800, 5800],
    mount: function (el) {
      const canvas = SlideComposer.scaffold(el, {
        kicker: "ACT 02 · INTRA-MODEL DISPERSION",
        title: "调用同一旗舰基座大模型，不同行业套件的 <em>一次办结率极差高达 53 个百分点</em>",
        lead: "决定生产成败的从来不是基座参数规模，而是领域工具 Schema 收敛度与边界定义",
        split: true
      });
      const panel = SlideComposer.card("六大行业云内部“最差套件 vs 最佳套件”一次办结率极差（%）", "左端灰点：开放式长尾协商套件 | 右端亮紫点：强契约结构化套件", 1140);
      const span = PlotKit.rangeSpan({
        width: 1080,
        nameWidth: 250,
        rowHeight: 68,
        railPad: [125, 135],
        maxVal: 100,
        decimals: 1,
        items: D.suiteSpan
      });
      panel.bodySlot.appendChild(span.el);

      const aside = make(
        "div",
        "cd-aside",
        '<div class="cd-stat-hero cd-enter"><b class="cd-num">53.0%</b><span>同模型下供应链云内部最大办结率极差</span></div>' +
        '<p class="cd-enter">当输入输出被严格收敛为<b>结构化枚举契约</b>（如标准 PO 核对、专票三流合一），办结率稳定在 <b>86%–88%</b>。</p>' +
        '<div class="cd-callout cd-enter"><b>立项禁令：</b>凡是业务 SOP 自身存在模糊裁量权、连人工坐席都无标准答案的场景，严禁承诺全自动闭环，一律改为“AI 草拟 + 人工一键确认”。</div>'
      );
      canvas.appendChild(panel);
      canvas.appendChild(aside);

      return [
        function () {
          SlideComposer.revealHeader(el);
          reveal(panel, { delay: 160 });
          span.expand(280, 110);
        },
        function () {
          reveal(aside.querySelectorAll(".cd-enter"), { delay: 160, stagger: 160 });
        }
      ];
    }
  });

  /* ==================== 09. 第二章过渡 ==================== */
  SlideComposer.addChapter({
    id: "ch-02",
    section: "故障与集中度",
    num: "CHAPTER 02",
    title: "失败归因与<em>算力帕累托穿透</em>",
    metricsHtml: '<span>黄金真闭环率 <b class="cd-num">41.2%</b></span><span>RAG+工具故障占比 <b class="cd-num">75.4%</b></span><span>Top 8% 实例烧钱占比 <b class="cd-num">63%</b></span>',
    summary: "穿透 1.84 亿次会话的五层损耗，查清究竟是模型不够聪明，还是知识切片与路由失控"
  });

  /* ==================== 10. 3,600 粒子五级质量穿透漏斗 ==================== */
  SlideComposer.register({
    id: "agent-funnel",
    section: "故障与集中度",
    label: "粒子漏斗",
    backdrop: "off",
    holds: [5000, 4800, 4800, 5000, 5800],
    mount: function (el) {
      const canvas = SlideComposer.scaffold(el, {
        kicker: "ACT 03 · 184M SESSIONS FIVE-STAGE FUNNEL",
        title: "1.84 亿次生产会话逐层过滤后，仅 <em>41.2%</em> 达成零幻觉且 24h 无复联真闭环",
        lead: "表面未转人工的 61.8% 中，仍藏着 20.6 个百分点的“答非所问与次日重办”水分",
        split: true
      });

      const stages = D.funnelStages;
      let listHtml = "";
      stages.forEach(function (st) {
        listHtml += '<li><b class="cd-num">' + st.pct.toFixed(1) + "%</b><span>" + st.label + "</span></li>";
      });
      const side = make(
        "div",
        "ai-funnel-side",
        '<div class="ai-fn-stage"></div>' +
        '<div class="ai-fn-big cd-num"></div>' +
        '<div class="ai-fn-rate cd-num"></div>' +
        '<p class="ai-fn-caption"></p>' +
        '<ul class="ai-fn-steps">' + listHtml + "</ul>"
      );

      const W = 1220, H = 550, N = 3600, COLS = 75, ROWS = 48;
      const cloudPanel = make("div", "cd-panel cd-enter", "");
      cloudPanel.style.width = "1268px";
      cloudPanel.style.padding = "18px 22px";
      const cloud = PlotKit.particleCloud(W, H, N, {
        colors: [PALETTE.dim, PALETTE.blue, PALETTE.amber, PALETTE.accent],
        circular: true
      });
      cloudPanel.appendChild(cloud.el);
      canvas.appendChild(side);
      canvas.appendChild(cloudPanel);

      const prng = seededRandom(202604);
      const jitterX = new Float32Array(N);
      const jitterY = new Float32Array(N);
      const rankOrder = new Float32Array(N);
      for (let i = 0; i < N; i++) {
        jitterX[i] = (prng() - 0.5) * 6;
        jitterY[i] = (prng() - 0.5) * 6;
        rankOrder[i] = i / N;
      }

      function gridPos(i) {
        const col = i % COLS;
        const row = Math.floor(i / COLS);
        return {
          x: 24 + col * ((W - 48) / (COLS - 1)) + jitterX[i] * 0.45,
          y: 24 + row * ((H - 48) / (ROWS - 1)) + jitterY[i] * 0.45
        };
      }

      cloud.seedLayout(function (i) {
        const p = gridPos(i);
        return { x: p.x, y: p.y, alpha: 0.85, size: 5.2, colorIdx: 1 };
      });

      const stageLbl = side.querySelector(".ai-fn-stage");
      const bigNum = side.querySelector(".ai-fn-big");
      const rateLbl = side.querySelector(".ai-fn-rate");
      const capLbl = side.querySelector(".ai-fn-caption");
      const liNodes = side.querySelectorAll(".ai-fn-steps li");

      function applyStage(stepIdx) {
        const st = stages[stepIdx];
        const keepRatio = st.pct / 100;
        stageLbl.textContent = "STAGE 0" + (stepIdx + 1) + " · " + st.label;
        bigNum.textContent = st.countText;
        bigNum.classList.toggle("is-gold", stepIdx === 4);
        rateLbl.textContent = "留存穿透率 " + st.pct.toFixed(1) + "%（每颗粒子 ≈ 5.1 万次会话）";
        capLbl.textContent = st.desc;
        liNodes.forEach(function (li, idx) {
          li.classList.toggle("is-passed", idx < stepIdx);
          li.classList.toggle("is-focus", idx === stepIdx);
        });

        const colIdx = stepIdx === 4 ? 3 : stepIdx === 3 ? 2 : 1;
        cloud.morphTo(
          function (i) {
            const base = gridPos(i);
            const alive = rankOrder[i] < keepRatio;
            if (alive) {
              return { x: base.x, y: base.y, alpha: 0.92, size: stepIdx === 4 ? 5.8 : 5.2, colorIdx: colIdx, phase: rankOrder[i] * 0.5 };
            }
            return {
              x: base.x + jitterX[i] * 2.2,
              y: H - 18 - (rankOrder[i] - keepRatio) * 55,
              alpha: 0.09,
              size: 3.0,
              colorIdx: 0,
              phase: (1 - rankOrder[i]) * 0.6
            };
          },
          { duration: 950, spread: 360 }
        );
      }

      return [
        function () {
          SlideComposer.revealHeader(el);
          reveal(cloudPanel, { delay: 120 });
          applyStage(0);
        },
        function () { applyStage(1); },
        function () { applyStage(2); },
        function () { applyStage(3); },
        function () { applyStage(4); }
      ];
    }
  });

  /* ==================== 11. 7,029 万次失败会话根因拆解 ==================== */
  SlideComposer.register({
    id: "failure-ring",
    section: "故障与集中度",
    label: "故障归因",
    backdrop: "dim",
    holds: [5400, 5600, 5800],
    mount: function (el) {
      const canvas = SlideComposer.scaffold(el, {
        kicker: "ACT 03 · ROOT-CAUSE ATTRIBUTION OF 70.29M FAILURES",
        title: "近半数生产事故源于 <em>RAG 知识切片腐化</em>，纯基座推理失误仅占 10.4%",
        lead: "产研主观问卷把 65% 的锅甩给“模型不够大”，而全链路 Trace 盲审给出了相反答案",
        split: true
      });

      const leftCard = SlideComposer.card("主观归因幻觉 vs 线上 Trace 盲审实测对比", "抽样基准：7,029 万次未闭环生产会话全量错误码与 5,000 条人工盲审样本", 760);
      const compareBar = PlotKit.hundredBar({
        width: 700,
        labelWidth: 185,
        rows: ["产研团队主观归因", "Trace 盲审客观实测"],
        segments: [
          { name: "基座推理能力不足", values: [65.0, 10.4], color: PALETTE.violet, textColor: "#0c071c" },
          { name: "RAG 切片过期/错位", values: [18.0, 46.8], color: PALETTE.coral, textColor: "#1f0706" },
          { name: "工具契约幻觉/超时", values: [12.0, 28.6], color: PALETTE.amber, textColor: "#1e1204" },
          { name: "安全护栏过度拒答", values: [5.0, 14.2], color: PALETTE.blue, textColor: "#051220" }
        ]
      });
      const noteBox = make(
        "div",
        "cd-callout is-accent cd-enter",
        "<b>资源重配决议：</b>冻结 Q1 额外采购百亿参数商业旗舰 API 的 <b>¥1,500 万预算</b>，将其中的 40% 投入构建企业级知识切片版本治理与自动化回归评测网关。"
      );
      leftCard.bodySlot.appendChild(compareBar.el);
      leftCard.bodySlot.appendChild(noteBox);

      const rightCard = SlideComposer.card("7,029 万次未闭环会话四大故障根因构成（单位：万次）", "合计 75.4% 的故障可通过工程侧治理（文档清淤 + Schema 强校验）直接消除", 920);
      const slices = D.failureSlices.map(function (s) {
        return { label: s.label, hint: s.hint, value: s.value, color: PALETTE[s.colorKey] || PALETTE.accent };
      });
      const ring = PlotKit.ringBreakdown({
        diameter: 300,
        thickness: 44,
        center: { value: "75.4%", label: "工程可治理故障占比" },
        slices: slices
      });
      rightCard.bodySlot.appendChild(ring.el);

      canvas.appendChild(leftCard);
      canvas.appendChild(rightCard);

      return [
        function () {
          SlideComposer.revealHeader(el);
          reveal(rightCard, { delay: 180 });
          ring.reveal(280);
        },
        function () {
          reveal(leftCard, { delay: 140 });
          compareBar.expand(260);
        },
        function () {
          reveal(noteBox, { delay: 180 });
        }
      ];
    }
  });

  /* ==================== 12. 算力消耗帕累托与模型档位倒挂 ==================== */
  SlideComposer.register({
    id: "pareto-burn",
    section: "故障与集中度",
    label: "算力帕累托",
    backdrop: "dim",
    holds: [5400, 5600, 5600],
    mount: function (el) {
      const canvas = SlideComposer.scaffold(el, {
        kicker: "ACT 03 · PARETO CONCENTRATION & MODEL OVERKILL",
        title: "头部 <em>8% 的失控实例</em> 烧掉全站 63% 算力，把高频简单查询全扔给了旗舰模型",
        lead: "缺乏前置语义分流导致“杀鸡用牛刀”，78% 的查物流与改地址请求直连昂贵百亿基座",
        split: true
      });

      const leftCard = SlideComposer.card("生产 Agent 实例算力成本洛伦兹集中度曲线", "横轴：按月算力账单降序累计实例占比 | 纵轴：累计 GPU 算力消耗占比", 820);
      const lorenz = PlotKit.trendLine({
        width: 760,
        height: 455,
        categories: D.paretoBurn.pctAgents,
        maxY: 100,
        unit: "%",
        tailLabels: false,
        padding: { left: 68, right: 28, top: 26, bottom: 48 },
        callouts: [
          { index: 2, value: 63, dy: -46, dx: 44, color: PALETTE.coral, text: "Top 8% 实例烧掉 63% 预算" },
          { index: 4, value: 84, dy: -38, dx: 48, color: PALETTE.amber, text: "Top 20% 占 84%" }
        ],
        series: [
          { name: "绝对均等基准线", values: D.paretoBurn.equalLine, color: PALETTE.slate, dashed: true, showDots: false, strokeWidth: 2 },
          { name: "实际算力累计曲线", values: D.paretoBurn.costShare, color: PALETTE.coral, fillArea: true, strokeWidth: 4.5 }
        ]
      });
      leftCard.bodySlot.appendChild(lorenz.el);

      const rightCard = SlideComposer.card("不同队列流量模型档位占比 vs 四级语义路由目标态（%）", "目标态：语义缓存(28%) + 8B专精(49%) + 14B协同(15%) + 旗舰兜底(8%)", 868);
      const hbar = PlotKit.hundredBar({
        width: 810,
        labelWidth: 190,
        rows: D.paretoBurn.tierRows,
        segments: D.paretoBurn.tierSegments.map(function (seg) {
          return { name: seg.name, values: seg.values, color: PALETTE[seg.colorKey] || PALETTE.accent, textColor: seg.textColor };
        })
      });
      const tip = make(
        "div",
        "cd-callout is-accent cd-enter",
        "<b>架构重构支点：</b>只需对头部 <b>990 个高耗 Agent 实例（Top 8%）</b>优先挂载语义缓存与 8B 路由网关，即可在 3 周内砍掉全公司近半数算力浪费。"
      );
      rightCard.bodySlot.appendChild(hbar.el);
      rightCard.bodySlot.appendChild(tip);

      canvas.appendChild(leftCard);
      canvas.appendChild(rightCard);

      return [
        function () {
          SlideComposer.revealHeader(el);
          reveal(leftCard, { delay: 160 });
          lorenz.showGrid(200);
          lorenz.traceAll({ delay: 280, duration: 1400 });
          lorenz.showCallout(0, 1300);
          lorenz.showCallout(1, 1550);
        },
        function () {
          reveal(rightCard, { delay: 150 });
          hbar.expand(260);
        },
        function () {
          reveal(tip, { delay: 180 });
        }
      ];
    }
  });

  /* ==================== 13. 第三章过渡 ==================== */
  SlideComposer.addChapter({
    id: "ch-03",
    section: "路由经济学",
    num: "CHAPTER 03",
    title: "语义级联路由与<em>毛利逆转</em>",
    metricsHtml: '<span>单单闭环成本 <b class="cd-num">¥3.82 → ¥0.64</b></span><span>综合毛利率 <b class="cd-num">+68.4%</b></span><span>交付集群对比 <b class="cd-num">12 组</b></span>',
    summary: "用“缓存 + 8B 专精 + 14B 协同 + 旗舰兜底”重构单位经济学，并在 12 大交付集群验证真金白银"
  });

  /* ==================== 14. 零轴正负毛利逆转拆解 ==================== */
  SlideComposer.register({
    id: "routing-margin",
    section: "路由经济学",
    label: "毛利转正",
    backdrop: "dim",
    holds: [5600, 6000, 5800],
    mount: function (el) {
      const canvas = SlideComposer.scaffold(el, {
        kicker: "ACT 04 · UNIT ECONOMICS & GROSS MARGIN REVERSAL",
        title: "全量直连旗舰模型致四大云<em>毛利倒挂</em>，四级语义路由将单单成本压降 83%",
        lead: "零轴左侧为旧架构算力亏损泥潭，零轴右侧为切换四级级联路由后的软件级高毛利",
        split: true
      });

      const leftCard = SlideComposer.card("六大行业云推理净毛利率演进：旧架构直连旗舰 vs 新架构四级语义路由", "零轴位置（35% 刻度线）= 0% 盈亏平衡线 | 数据范围：-35% 至 +85%", 1060);
      const board = make("div", "ai-margin-board");
      board.style.width = "1000px";
      board.innerHTML = '<div class="ai-margin-head"><span>-35% 深度倒挂</span><span>0% 盈亏线</span><span>+85% 软件高毛利</span></div>';

      const ZERO_PCT = 35; // -35..+65 span => 120 total span: (-35 to +85 is 120 units; 35/120 = 29.17%, let's use exact 35 / 120 -> set zero at 35% by mapping 1 unit = 1% of 100? Wait: if range is -35 to +65, 35% is exact 0! Since max is +76, range -42 to +78 = 120 units => 42/120 = 35.0% exact!)
      const SPAN = 120; // -42% .. +78% -> 0% sits at 42 / 120 = 35.0% exact!
      const rows = D.routingMargin.map(function (item) {
        const row = make(
          "div",
          "ai-margin-row cd-enter",
          '<div class="ai-margin-label"><strong>' + item.name + "</strong><small>" + item.sub + "</small></div>" +
          '<div class="ai-margin-axis"><div class="ai-margin-bar"></div></div>' +
          '<div class="ai-margin-val cd-num"></div>'
        );
        board.appendChild(row);
        return {
          row: row,
          bar: row.querySelector(".ai-margin-bar"),
          val: row.querySelector(".ai-margin-val"),
          item: item
        };
      });
      leftCard.bodySlot.appendChild(board);

      const aside = make(
        "div",
        "cd-aside",
        '<div class="cd-stat-hero cd-enter"><b class="cd-num">¥0.64</b><span>新架构单张真闭环工单平均推理成本（原 ¥3.82）</span></div>' +
        '<p class="cd-enter">旧架构下，<b>零售导购云</b>因大量多轮寒暄全部调用旗舰模型，每闭环一单倒贴 <b>¥0.92</b>；引入语义缓存与 8B 意图分流后，毛利率直接跃升至 <b>+62.5%</b>。</p>' +
        '<div class="cd-callout is-accent cd-enter"><b>财务里程碑：</b>全平台推理综合毛利率从 Q2 的 <b>-12.4%</b> 逆转为 Q4 试点集群的 <b>+68.4%</b>，彻底跨过规模化盈利拐点。</div>' +
        '<div class="cd-kpi-strip cd-enter">' +
          '<div><b class="cd-num" style="color:var(--cd-coral)">¥3.82</b><span>旧架构单单算力成本</span></div>' +
          '<div><b class="cd-num" style="color:var(--cd-accent)">-83.2%</b><span>级联路由成本降幅</span></div>' +
        "</div>"
      );
      canvas.appendChild(leftCard);
      canvas.appendChild(aside);

      function renderMode(useCascade) {
        rows.forEach(function (r, idx) {
          const v = useCascade ? r.item.cascadePct : r.item.legacyPct;
          const widthPct = (Math.abs(v) / SPAN) * 100;
          after(idx * 70, function () {
            if (v >= 0) {
              r.bar.style.left = ZERO_PCT + "%";
              r.bar.style.width = widthPct + "%";
              r.bar.style.background = useCascade ? PALETTE.accent : PALETTE.blue;
              r.val.style.color = useCascade ? PALETTE.accent : PALETTE.blue;
            } else {
              r.bar.style.left = (ZERO_PCT - widthPct) + "%";
              r.bar.style.width = widthPct + "%";
              r.bar.style.background = PALETTE.coral;
              r.val.style.color = PALETTE.coral;
            }
            r.val.textContent = (v > 0 ? "+" : "") + v.toFixed(1) + "%";
          });
        });
      }

      return [
        function () {
          SlideComposer.revealHeader(el);
          reveal(leftCard, { delay: 150 });
          reveal(board.querySelectorAll(".ai-margin-row"), { delay: 220, stagger: 70 });
          after(300, function () { renderMode(false); });
        },
        function () {
          renderMode(true);
        },
        function () {
          reveal(aside.querySelectorAll(".cd-enter"), { delay: 140, stagger: 150 });
        }
      ];
    }
  });

  /* ==================== 15. 12 大交付集群四维动态洗牌榜 ==================== */
  SlideComposer.register({
    id: "cluster-rank",
    section: "路由经济学",
    label: "集群洗牌",
    backdrop: "dim",
    holds: [5200, 5200, 5200, 5200, 5800],
    mount: function (el) {
      const canvas = SlideComposer.scaffold(el, {
        kicker: "ACT 05 · MULTI-METRIC CLUSTER LEADERBOARD",
        title: "按 Token 消耗夺冠的华东金融集群，切到 <em>真闭环率与净毛利</em> 后跌出前七",
        lead: "点击右上角 1–4 编号可手动切换考核标尺，实时观察 12 大交付集群的名次洗牌",
        compact: true,
        split: true
      });

      const leftCard = SlideComposer.card(
        '12 大区域与行业交付集群动态重排榜 <span class="cd-lens-tabs" style="float:right;margin-top:-6px">' +
          '<button type="button" class="is-current" data-m="0">1</button>' +
          '<button type="button" data-m="1">2</button>' +
          '<button type="button" data-m="2">3</button>' +
          '<button type="button" data-m="3">4</button></span>',
        "标尺 1：月消耗 Token(亿) | 标尺 2：黄金真闭环率(%) | 标尺 3：P99 延迟(秒·越低越优) | 标尺 4：单单净毛利率(%)",
        1140
      );

      const clusters = X.clusters;
      const board = PlotKit.rankBoard({
        width: 1080,
        rowHeight: 38,
        nameWidth: 235,
        entries: clusters.map(function (c) { return { name: c.name, note: c.note }; })
      });
      leftCard.bodySlot.appendChild(board.el);

      const aside = make(
        "div",
        "cd-aside",
        '<div class="cd-stat-hero cd-enter"><b class="cd-num" id="ai-rk-hero">68.4亿</b><span id="ai-rk-sub">标尺 1 榜首：华东金融信贷集群（高耗低效典型）</span></div>' +
        '<p class="cd-enter" id="ai-rk-desc">在旧考核体系下，<b>华东金融</b>与<b>华北法务</b>因超长合同反复重试，长期霸占算力消耗榜前三位。</p>' +
        '<div class="cd-callout is-accent cd-enter" id="ai-rk-box" style="opacity:0"><b>双高标杆集群：</b><b>全国 SaaS 财税审单云（毛利 74.5%）</b>与<b>华南品牌电商集群（真闭环 58.6%）</b>已验证四级语义路由范式，作为 Q1 全站复制模板。</div>'
      );
      canvas.appendChild(leftCard);
      canvas.appendChild(aside);

      const tabs = leftCard.querySelectorAll(".cd-lens-tabs button");
      const heroEl = aside.querySelector("#ai-rk-hero");
      const subEl = aside.querySelector("#ai-rk-sub");
      const descEl = aside.querySelector("#ai-rk-desc");
      const boxEl = aside.querySelector("#ai-rk-box");

      const modes = [
        {
          vals: clusters.map(function (c) { return c.tokensB; }),
          unit: " 亿",
          decimals: 1,
          dir: "desc",
          maxVal: 75,
          hero: "68.4 亿",
          sub: "标尺 1（月消耗 Token）：华东金融居首，实为长文档死循环重灾区",
          desc: "按算力消耗排名会产生严重逆向激励：未做缓存与熔断的集群反而显得“业务最繁忙”。",
          hl: function (i) { return i === 0 || i === 2 ? PALETTE.coral : PALETTE.blue; }
        },
        {
          vals: clusters.map(function (c) { return c.trueTsr; }),
          unit: "%",
          decimals: 1,
          dir: "desc",
          maxVal: 70,
          baseline: { value: 41.2, label: "全站真闭环均值 41.2%" },
          hero: "58.6%",
          sub: "标尺 2（黄金真闭环率）：华南品牌电商跃居第 1，华东金融跌至第 8",
          desc: "率先完成知识切片清淤与工具强契约改造的集群，真实办结率领先均值 15 个百分点以上。",
          hl: function (i) { return i === 1 || i === 5 ? PALETTE.accent : i === 2 ? PALETTE.coral : PALETTE.blue; }
        },
        {
          vals: clusters.map(function (c) { return c.p99Sec; }),
          unit: "s",
          decimals: 1,
          dir: "asc",
          maxVal: 28,
          baseline: { value: 8.0, label: "8.0s 耐心流失红线" },
          hero: "3.2s",
          sub: "标尺 3（P99 延迟升序）：成渝智造边缘 8B 集群夺冠，法务金融垫底",
          desc: "将高频工单下沉至边缘 8B 专精模型后，成渝智造与华南电商 P99 均稳定控制在 5 秒以内。",
          hl: function (i) { return i === 7 || i === 1 ? PALETTE.accent : clusters[i].p99Sec > 15 ? PALETTE.coral : PALETTE.blue; }
        },
        {
          vals: clusters.map(function (c) { return c.netMargin; }),
          unit: "%",
          decimals: 1,
          dir: "desc",
          maxVal: 80,
          baseline: { value: 60.0, label: "60% 健康软件毛利线" },
          hero: "74.5%",
          sub: "标尺 4（单单推理净毛利）：全国财税审单云登顶，6 大集群跨过 60% 线",
          desc: "脱离“全量调旗舰大模型”粗放模式后，头部标杆集群已完全跑出媲美成熟 SaaS 的高毛利。",
          hl: function (i) { return clusters[i].netMargin >= 65 ? PALETTE.accent : clusters[i].netMargin < 35 ? PALETTE.coral : PALETTE.blue; }
        }
      ];

      function switchMetric(mIdx) {
        const m = modes[mIdx];
        tabs.forEach(function (b, i) { b.classList.toggle("is-current", i === mIdx); });
        heroEl.textContent = m.hero;
        subEl.textContent = m.sub;
        descEl.textContent = m.desc;
        board.update({
          values: m.vals,
          unit: m.unit,
          decimals: m.decimals,
          direction: m.dir,
          maxVal: m.maxVal,
          baseline: m.baseline,
          highlightColor: m.hl
        });
      }

      tabs.forEach(function (btn) {
        btn.addEventListener("click", function (ev) {
          ev.stopPropagation();
          if (window.PlayerEngine) PlayerEngine.pauseAuto();
          switchMetric(Number(btn.getAttribute("data-m")));
        });
      });

      return [
        function () {
          SlideComposer.revealHeader(el);
          reveal(leftCard, { delay: 140 });
          reveal(aside.querySelectorAll(".cd-enter"), { delay: 240, stagger: 120 });
          boxEl.style.opacity = "0";
          switchMetric(0);
        },
        function () { switchMetric(1); },
        function () { switchMetric(2); },
        function () { switchMetric(3); },
        function () { boxEl.style.opacity = "1"; boxEl.classList.add("is-visible"); }
      ];
    }
  });

  /* ==================== 16. 投委会四大灵魂拷问 (FAQ) ==================== */
  SlideComposer.register({
    id: "board-faq",
    section: "经营决议",
    label: "投委会问答",
    backdrop: "dim",
    holds: [5800, 5800, 5400],
    mount: function (el) {
      const canvas = SlideComposer.scaffold(el, {
        kicker: "ACT 05 · INVESTMENT COMMITTEE FAQ",
        title: "直面投委会四大尖锐拷问：<em>API 降价与盲目微调</em> 救不了失控工程架构",
        lead: "所有回答均绑定前文线上 Trace 实测证据与真实财务对账单，拒绝概念空谈",
        compact: true
      });

      const grid = make("div", "ai-faq-matrix");
      D.boardFaq.forEach(function (f) {
        const item = make(
          "div",
          "ai-faq-item cd-enter",
          '<span class="ai-faq-badge ' + f.tagTone + '">' + f.tag + "</span>" +
          "<h3>" + f.q + "</h3><p>" + f.a + "</p>"
        );
        grid.appendChild(item);
      });
      const summary = make(
        "div",
        "cd-callout is-accent cd-enter",
        "<b>定价与研发总纲：</b>对外全面推行 <b>Outcome 按真闭环单量计费</b>，对内全面推行 <b>四级语义级联路由</b> —— 让每一次工程优化直接增厚公司净毛利。"
      );
      canvas.appendChild(grid);
      canvas.appendChild(summary);
      const cards = grid.querySelectorAll(".ai-faq-item");

      return [
        function () {
          SlideComposer.revealHeader(el);
          reveal([cards[0], cards[1]], { delay: 200, stagger: 160 });
        },
        function () {
          reveal([cards[2], cards[3]], { delay: 160, stagger: 160 });
        },
        function () {
          reveal(summary, { delay: 180 });
        }
      ];
    }
  });

  /* ==================== 17. 三条反直觉铁律与 90 天整改路线图 ==================== */
  SlideComposer.register({
    id: "action-roadmap",
    section: "经营决议",
    label: "90天路线图",
    backdrop: "dim",
    holds: [5600, 5600, 5800],
    mount: function (el) {
      const canvas = SlideComposer.scaffold(el, {
        kicker: "ACT 06 · IRON LAWS & 90-DAY EXECUTION ROADMAP",
        title: "废除 Token 虚荣指标，90 天内将全站真闭环率拉升至 <em>58%+</em>、毛利率稳态 <em>68%+</em>",
        lead: "每一阶段均绑定可自动审计的网关硬指标，未达标集群自动冻结扩容预算",
        compact: true
      });

      const ironRow = make("div", "ai-iron-row");
      D.takeaways.forEach(function (t) {
        ironRow.appendChild(
          make("div", "ai-iron-card cd-enter", "<span>" + t.num + "</span><h3>" + t.title + "</h3><p>" + t.desc + "</p>")
        );
      });

      const roadBar = make("div", "cd-roadmap cd-enter", '<div class="cd-roadmap-rail"><i></i></div>');
      const positions = [12.5, 37.5, 62.5, 87.5];
      D.roadmap.forEach(function (r, idx) {
        const nd = make("div", "cd-roadmap-node", "<i></i><span class=\"cd-num\" style=\"font-size:13px;color:var(--cd-sub)\">" + r.phase.split(" · ")[0] + "</span>");
        nd.style.left = positions[idx] + "%";
        roadBar.appendChild(nd);
      });

      const actGrid = make("div", "cd-action-grid");
      D.roadmap.forEach(function (r) {
        actGrid.appendChild(
          make(
            "div",
            "cd-action-card cd-enter",
            "<span>" + r.phase + "</span>" +
            "<h3>" + r.title + "</h3>" +
            "<p>" + r.detail + "</p>" +
            '<div class="cd-action-deliverable">验收红线：<b class="cd-num" style="color:var(--cd-accent)">' + r.kpi + "</b></div>"
          )
        );
      });

      canvas.appendChild(ironRow);
      canvas.appendChild(roadBar);
      canvas.appendChild(actGrid);

      const railFill = roadBar.querySelector(".cd-roadmap-rail i");
      const nodes = roadBar.querySelectorAll(".cd-roadmap-node");
      const actCards = actGrid.querySelectorAll(".cd-action-card");

      return [
        function () {
          SlideComposer.revealHeader(el);
          reveal(ironRow.querySelectorAll(".ai-iron-card"), { delay: 180, stagger: 130 });
        },
        function () {
          reveal(roadBar, { delay: 100 });
          reveal([actCards[0], actCards[1]], { delay: 200, stagger: 160 });
          after(260, function () {
            railFill.style.width = "48%";
            nodes[0].classList.add("is-lit");
            nodes[1].classList.add("is-lit");
          });
        },
        function () {
          reveal([actCards[2], actCards[3]], { delay: 160, stagger: 160 });
          after(220, function () {
            railFill.style.width = "100%";
            nodes[2].classList.add("is-lit");
            nodes[3].classList.add("is-lit");
          });
        }
      ];
    }
  });

  /* ==================== 18. 收官金句页 ==================== */
  SlideComposer.register({
    id: "finale",
    section: "结语",
    label: "收官定调",
    backdrop: "finale",
    beam: true,
    className: "is-finale",
    holds: [7600],
    mount: function (el) {
      el.innerHTML =
        '<div class="cd-kicker cd-enter" style="margin-bottom:18px">' + D.finale.kicker + "</div>" +
        '<h2 class="cd-finale-line cd-enter cd-blur">' + D.finale.headline + "</h2>" +
        '<p class="cd-finale-sub cd-enter">' + D.finale.subline + "</p>" +
        '<div class="cd-finale-foot cd-enter cd-fade-only">智穹智能 FY2026 虚构测试集 · Powered by CineVeritas · 真影 (MIT Open-Source Skill)</div>';
      return [
        function () {
          reveal(el.querySelectorAll(".cd-enter"), { delay: 340, stagger: 220 });
        }
      ];
    }
  });
})();
