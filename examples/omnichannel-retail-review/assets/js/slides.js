/* 星澜零售 2026 全渠道经营复盘 · 开源版 Skill 全量组件验证场景脚本（18 页 / 45 步） */
if (!window.__CD_LANG_EN) {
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
    Animator.reveal(container.querySelectorAll(".cd-footnote"), { delay: 600 });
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
      id: spec.id, section: spec.section, label: "", backdrop: "chapter", beam: true, className: "is-chapter", holds: [5200],
      mount: function (container) {
        container.innerHTML =
          '<div class="cd-chap-num cd-enter cd-from-left">' + spec.num + '</div><i class="cd-chap-bar"></i>' +
          '<h2 class="cd-chap-heading cd-enter cd-blur">' + spec.title + "</h2>" +
          '<div class="cd-chap-metrics cd-enter">' + spec.metricsHtml + "</div>" +
          '<p class="cd-chap-summary cd-enter">' + spec.summary + "</p>";
        return [function () {
          Animator.reveal(container.querySelectorAll(".cd-chap-num"), { delay: 300 });
          Animator.after(300, function () { container.querySelector(".cd-chap-bar").classList.add("is-visible"); });
          Animator.reveal(container.querySelectorAll(".cd-chap-heading"), { delay: 540 });
          Animator.reveal(container.querySelectorAll(".cd-chap-metrics"), { delay: 1000 });
          Animator.reveal(container.querySelectorAll(".cd-chap-summary"), { delay: 1380 });
        }];
      },
    });
  }
  return { scaffold, revealHeader, card, addChapter, register: (s) => window.SLIDE_LIST.push(s) };
})();

(function () {
  "use strict";
  const D = window.DECK_DATA, X = window.DECK_EXTRA;
  const { PALETTE, make, reveal, conceal, after, rollNumber, formatNumber } = Animator;

  /* 挂载右上角 5 主题实时切换测试条（方便评测开源引擎的多主题自适应能力） */
  function ensureThemeTester() {
    const stage = document.getElementById("cd-stage");
    if (!stage || document.getElementById("cd-theme-tester")) return;
    const themes = [
      { id: "emerald", hex: "#2DD48F", tip: "翡翠电光 (Emerald)" },
      { id: "cobalt", hex: "#4BA3FF", tip: "深海钴蓝 (Cobalt)" },
      { id: "amber", hex: "#F7B249", tip: "流金琥珀 (Amber)" },
      { id: "violet", hex: "#A794FF", tip: "极光紫青 (Violet)" },
      { id: "crimson", hex: "#FF6B63", tip: "赤焰红金 (Crimson)" },
    ];
    const bar = make("div", "", '<span>主题测试</span>');
    bar.id = "cd-theme-tester";
    themes.forEach(function (t, i) {
      const btn = make("button", i === 0 ? "is-active" : "");
      btn.type = "button";
      btn.title = t.tip;
      btn.style.background = t.hex;
      btn.addEventListener("click", function (ev) {
        ev.stopPropagation();
        D.theme = t.id;
        stage.setAttribute("data-theme", t.id);
        Animator.syncThemeTokens();
        if (window.OrbitalStage && OrbitalStage.setMode) {
          OrbitalStage.setMode(stage.getAttribute("data-slide") === "home" ? "home" : stage.getAttribute("data-slide") === "finale" ? "finale" : "dim");
        }
        Array.from(bar.querySelectorAll("button")).forEach((b) => b.classList.toggle("is-active", b === btn));
      });
      bar.appendChild(btn);
    });
    stage.appendChild(bar);
    if (window.__mountLangToggle) window.__mountLangToggle(bar, false);
  }

  /* ====================================================== 01. 序幕：星澜全渠道业务星轨 */
  SlideComposer.register({
    id: "home", section: "首页", label: "全渠道星轨", backdrop: "home", holds: [9500, 8000, 8000, 6500],
    mount: function (el) {
      ensureThemeTester();
      OrbitalStage.focusNode(-1);
      const c = OrbitalStage.counts;
      el.innerHTML =
        '<div class="cd-hero-scrim"></div>' +
        '<div class="cd-hero-block">' +
          '<div class="cd-kicker cd-enter">OPEN-SOURCE SKILL BENCHMARK · 年度经营审计汇报</div>' +
          '<h1 class="cd-hero-title cd-enter cd-blur">' + D.meta.title + '<small class="cd-num">' + D.meta.badge + "</small></h1>" +
          '<p class="cd-hero-sub cd-enter">6 大业务事业群 · 680 家直营门店与前置仓 · 1,240 万实名会员<br>穿透 68.4 亿战报 GMV 泡沫，还原同店留存与履约真实损益</p>' +
          '<div class="cd-hero-kpis">' +
            '<div class="cd-enter"><b class="cd-num is-accent" data-v="48.2" data-d="1" data-s="亿">0</b><span>财务净核销营收（剔除未付/秒退）</span></div>' +
            '<div class="cd-enter"><b class="cd-num" data-v="680" data-d="0" data-s="家">0</b><span>全国在营门店与前置仓</span></div>' +
            '<div class="cd-enter"><b class="cd-num" data-v="1240" data-d="0" data-s="万">0</b><span>去重实名注册会员</span></div>' +
            '<div class="cd-enter"><b class="cd-num" data-v="16.8" data-d="1" data-s="%">0</b><span>扣补贴后全盘净毛利率</span></div>' +
          "</div>" +
        "</div>" +
        '<div class="cd-hero-spot cd-enter cd-from-left"><div class="cd-kicker">核心事业群透视</div><h3></h3><p></p></div>' +
        '<div class="cd-hero-key cd-enter"><span>胶囊 = 业务事业群 <b class="cd-num">' + c.l1 + '</b></span><span>亮点 = 省级战区 <b class="cd-num">' + c.l2 + "</b></span><span>右上角圆点可实时切换 5 套内置高管主题色 · 悬停或点击星系胶囊可推近钻取</span></div>";

      const hero = el.querySelector(".cd-hero-block");
      const spot = el.querySelector(".cd-hero-spot");
      function zoomCluster(name, desc) {
        OrbitalStage.focusNode(name);
        hero.classList.add("is-pushed");
        conceal(spot);
        after(380, function () {
          spot.querySelector("h3").textContent = name;
          spot.querySelector("p").textContent = desc;
          reveal(spot);
        });
      }

      return [
        function () {
          OrbitalStage.playBoot();
          reveal(el.querySelectorAll(".cd-hero-block > .cd-enter, .cd-hero-kpis > .cd-enter"), { delay: 650, stagger: 150 });
          el.querySelectorAll("[data-v]").forEach(function (n, idx) {
            rollNumber(n, Number(n.getAttribute("data-v")), {
              decimals: Number(n.getAttribute("data-d")),
              suffix: n.getAttribute("data-s") || "",
              delay: 850 + idx * 180,
            });
          });
          reveal(el.querySelector(".cd-hero-key"), { delay: 2200 });
        },
        function () {
          zoomCluster("华东旗舰战区", "210 家直营门店贡献 16.4 亿元净核销营收，存量同店同比保持 1.04 倍正增长，净毛利率达 19.6%，是全集团利润基本盘。");
        },
        function () {
          zoomCluster("线上自营商城", "小程序与 APP 合计贡献 8.6 亿元净营收，其中 86 万付费黑卡会员续卡率达 76%，但公域直播投流存在严重退货损耗。");
        },
        function () {
          OrbitalStage.focusNode(-1);
          conceal(spot);
          hero.classList.remove("is-pushed");
        },
      ];
    },
  });

  /* ====================================================== 02. 第一幕 1/3：多源底表规模 */
  SlideComposer.register({
    id: "scope", section: "数据与边界", label: "四套审计底表", holds: [7000, 8000],
    mount: function (el) {
      const cv = SlideComposer.scaffold(el, {
        kicker: "数据与边界 · 1 / 3",
        title: "全篇结论建立在<em>4,280 万笔</em>交易流水与四套核销底表之上",
        lead: "拉通 POS 收银、小程序订单、WMS 仓配轨迹与财务进销存台账，覆盖 2026 全年 365 天",
        split: true,
      });
      const left = make("div", "st-scope-left",
        '<div class="st-mega cd-enter cd-blur"><b class="cd-num" id="sc-big">0</b><span>万笔全渠道原始交易流水</span></div>' +
        '<div class="st-scope-chips">' +
          '<div class="cd-enter"><b class="cd-num">680<small>家</small></b>直营门店与前置仓（490老+190新）</div>' +
          '<div class="cd-enter"><b class="cd-num">12<small>个</small></b>省级经营核算战区</div>' +
          '<div class="cd-enter"><b class="cd-num">18.6<small>万</small></b>进销存批次与返利合同</div>' +
          '<div class="cd-enter"><b class="cd-num">365<small>天</small></b>2026-01-01 至 12-31 完整年</div>' +
        "</div>"
      );
      const right = make("div", "st-scope-right");
      D.ledgers.forEach(function (item) {
        right.appendChild(make("div", "st-ledger-row cd-enter cd-from-left",
          "<strong>" + item.name + '</strong><b class="cd-num"><span data-lv="' + item.val + '" data-ld="' + (item.val % 1 ? 1 : 0) + '">0</span><small>' + item.unit + "</small></b>" +
          '<div class="st-ledger-rail"><i style="--w:' + item.pct + '%"></i></div><p>' + item.note + "</p>"
        ));
      });
      cv.appendChild(left);
      cv.appendChild(right);

      return [
        function () {
          SlideComposer.revealHeader(el);
          reveal(left.querySelector(".st-mega"), { delay: 350 });
          rollNumber(left.querySelector("#sc-big"), 4280, { delay: 350, duration: 1800 });
          reveal(left.querySelectorAll(".st-scope-chips > div"), { delay: 950, stagger: 120 });
        },
        function () {
          const rows = right.querySelectorAll(".st-ledger-row");
          reveal(rows, { stagger: 150 });
          rows.forEach(function (r, idx) {
            after(idx * 150, function () { r.classList.add("is-grown"); });
            const sp = r.querySelector("[data-lv]");
            rollNumber(sp, Number(sp.getAttribute("data-lv")), { decimals: Number(sp.getAttribute("data-ld")), delay: idx * 150 });
          });
        },
      ];
    },
  });

  /* ====================================================== 03. 第一幕 2/3：红绿清洗瀑布 */
  SlideComposer.register({
    id: "waterfall", section: "数据与边界", label: "GMV 泡沫挤出瀑布", holds: [6500, 8000, 7500],
    mount: function (el) {
      const cv = SlideComposer.scaffold(el, {
        kicker: "数据与边界 · 2 / 3",
        title: "挤掉 20.2 亿未付、秒退与刷单泡沫，只认<em>48.2 亿净核销营收</em>",
        lead: "大促战报口径（68.4 亿）包含近三成无效流水；后续所有利润与店效分析一律锁死最右侧净核销底表",
      });
      const wf = D.waterfall, maxV = wf[0].val, maxH = 380, baseB = 92, colW = 1728 / wf.length;
      let cursor = 0, html = '<div class="st-wf">';
      wf.forEach(function (item, idx) {
        const isBookend = idx === 0 || idx === wf.length - 1;
        const hi = isBookend ? item.val : cursor;
        const lo = isBookend ? 0 : cursor + item.val;
        if (idx === 0) cursor = item.val; else if (!isBookend) cursor += item.val;
        const barH = ((hi - lo) / maxV) * maxH, bot = (lo / maxV) * maxH + baseB;
        const cls = "st-wf-col" + (isBookend ? "" : " is-cut") + (idx === wf.length - 1 ? " is-final" : "");
        const txt = (item.val > 0 ? "" : "−") + Math.abs(item.val).toFixed(1) + "<small>亿</small>";
        html +=
          '<div class="' + cls + '" style="left:' + idx * colW + "px;width:" + colW + 'px">' +
          '<div class="st-wf-bar" style="bottom:' + bot + "px;height:" + barH + 'px"></div>' +
          '<div class="st-wf-val cd-num" style="bottom:' + (bot + barH + 10) + 'px">' + txt + "</div>" +
          '<div class="st-wf-name">' + item.name + '</div><div class="st-wf-desc">' + item.desc + "</div></div>";
      });
      html += '</div><div class="cd-callout is-accent cd-enter"><b>审计铁律：</b>大促凑单后 24 小时内闪电退货高达 4.6 亿元，若不从战报口径中剥离，将严重误导门店备货与战区奖金核算。</div>';
      cv.innerHTML = html;
      const cols = Array.from(cv.querySelectorAll(".st-wf-col"));

      return [
        function () { SlideComposer.revealHeader(el); after(400, function () { cols[0].classList.add("is-shown"); }); },
        function () { cols.slice(1, -1).forEach((c, i) => after(i * 380, () => c.classList.add("is-shown"))); },
        function () { cols[cols.length - 1].classList.add("is-shown"); reveal(cv.querySelector(".cd-callout"), { delay: 450 }); },
      ];
    },
  });

  /* ====================================================== 04. 第一幕 3/3：盲区与统计红线 */
  SlideComposer.register({
    id: "blindspots", section: "数据与边界", label: "三项待核与红线", holds: [7500, 7500],
    mount: function (el) {
      const cv = SlideComposer.scaffold(el, {
        kicker: "数据与边界 · 3 / 3",
        title: "在看增长曲线前，先明确<em>三项待核尾款</em>与三条统计红线",
        lead: "供应商返利、黑卡递延收入与散客归因尚存时间差；同店同比、分位数与净毛利口径全篇刚性锁定",
      });
      const grid = make("div", "st-blind-grid");
      D.blindspots.forEach(function (b) {
        grid.appendChild(make("div", "st-blind-card cd-enter" + (b.key ? " is-key" : ""),
          "<span>" + b.tag + "</span><h3>" + b.title + "</h3><p>" + b.desc + "</p>"
        ));
      });
      cv.appendChild(grid);
      const cards = Array.from(grid.querySelectorAll(".st-blind-card"));
      return [
        function () { SlideComposer.revealHeader(el); reveal(cards.slice(0, 3), { delay: 320, stagger: 140 }); },
        function () { reveal(cards.slice(3, 6), { delay: 180, stagger: 140 }); },
      ];
    },
  });

  /* ====================================================== 05. 第一章过场 */
  SlideComposer.addChapter({
    id: "ch-growth", section: "增长与同店", num: "01", title: "表面扩张与同店真相",
    metricsHtml: '<b class="cd-num">+34.6%</b><span>全盘净营收同比</span><b class="cd-num">0.94×</b><span>490 家存量老店同店比</span>',
    summary: "把今年新开的 190 家门店剥离之后，存量老店的真实客流与复购变化才浮出水面。",
  });

  /* ====================================================== 06. 第二幕 1/3：月度趋势与大促脉冲带 */
  SlideComposer.register({
    id: "trend-gmv", section: "增长与同店", label: "12个月同店拆解", holds: [6500, 8000, 7500],
    mount: function (el) {
      const cv = SlideComposer.scaffold(el, {
        kicker: "第一章 · 增长与同店 · 1 / 3",
        title: "全年净营收涨了 34.6%，但 490 家存量老店实为<em>0.94 倍微缩</em>",
        lead: "6 月与 11 月两次大促脉冲推高总盘，扣除新开 190 家门店并表贡献后，老店日常月均稳中略降",
        split: true,
      });
      const chart = PlotKit.trendLine({
        width: 1120, height: 530, categories: D.months, maxY: 6.0, decimals: 1, unit: "亿",
        yCaption: "月度净核销营收（亿元）",
        zones: [
          { fromIndex: 5, toIndex: 5, padPx: 28, label: "618 大促" },
          { fromIndex: 10, toIndex: 10, padPx: 28, label: "双11 脉冲" },
        ],
        series: [
          { name: "全盘净营收", values: D.revTotal, color: PALETTE.ink, strokeWidth: 4.5 },
          { name: "490家存量老店", values: D.revSameStore, color: PALETTE.amber, strokeWidth: 4, dashed: true },
          { name: "190家当年新店", values: D.revNewStore, color: PALETTE.accent, strokeWidth: 4, fillArea: true },
        ],
        callouts: [{ index: 11, value: 3.0, dx: -140, dy: 52, color: PALETTE.amber, text: "12月老店同比 −6.2%" }],
      });
      const aside = make("div", "cd-aside",
        '<div class="cd-stat-hero cd-enter"><b class="cd-num" id="tg-share">0%</b><span>全年净增 12.4 亿元中由新开门店并表贡献</span></div>' +
        '<p class="cd-enter">全盘曲线看似节节攀升，实则是<b>每月新开约 16 家门店的规模叠加效应</b>；490 家满周年老店从 1 月 3.2 亿缓降至 12 月 3.0 亿。</p>' +
        '<div class="cd-kpi-strip cd-enter"><div><b class="cd-num" style="color:var(--cd-accent)">11.2 亿</b><span>190 家新店全年并表净营收</span></div><div><b class="cd-num" style="color:var(--cd-coral)">23 个月</b><span>新开门店平均投资回本周期</span></div></div>'
      );
      cv.appendChild(chart.el);
      cv.appendChild(aside);
      return [
        function () {
          SlideComposer.revealHeader(el);
          chart.showGrid(240);
          chart.showZone(0, 350);
          chart.showZone(1, 500);
          chart.traceSeries(0, { delay: 420 });
        },
        function () {
          chart.traceSeries(1, { delay: 140 });
          chart.traceSeries(2, { delay: 420 });
          chart.showCallout(0, 1450);
          reveal(aside.querySelector(".cd-stat-hero"), { delay: 380 });
          rollNumber(aside.querySelector("#tg-share"), 106.5, { decimals: 1, suffix: "%", delay: 380 });
          reveal(aside.querySelector("p"), { delay: 720 });
        },
        function () { reveal(aside.querySelector(".cd-kpi-strip"), { delay: 200 }); },
      ];
    },
  });

  /* ====================================================== 07. 第二幕 2/3：可变形分组柱状图 */
  SlideComposer.register({
    id: "cohort-bars", section: "增长与同店", label: "店效与撤补留存变形", holds: [7000, 8000, 7000],
    mount: function (el) {
      const cv = SlideComposer.scaffold(el, {
        kicker: "第一章 · 增长与同店 · 2 / 3",
        title: "新店坪效比老店低<em>31%</em>，且外部买量撤补后 60 天留存不足一成",
        lead: "同一张柱状图连续变形检验两个问题：新开门店成色如何？大促补贴拉来的新客留住了吗？",
        split: true,
      });
      const bars = PlotKit.morphBars({
        width: 1080, height: 520, maxGroups: 2,
        categories: ["一线核心商圈", "新一线社区店", "二三线拓展店"],
      });
      const aside = make("div", "cd-aside",
        '<div class="cd-stat-hero cd-enter"><b class="cd-num" style="color:var(--cd-amber)" id="cb-num">9.4%</b><span id="cb-lbl">外部达人直播新客撤补 60 天后复购率</span></div>' +
        '<p class="cd-enter" id="cb-txt">先看线下门店成色：二三线新拓店月坪效仅 2.4 千元/平，跌破 3.0 千元盈亏平衡线。</p>' +
        '<div class="cd-callout is-coral cd-enter"><b>结论：</b>靠低价券拉来的公域羊毛客无法沉淀为复购资产，必须把补贴切回高留存黑卡会员池。</div>'
      );
      cv.appendChild(bars.el);
      cv.appendChild(aside);

      return [
        function () {
          SlideComposer.revealHeader(el);
          bars.update({
            series: [
              { name: "490家存量老店月坪效", values: [6.2, 4.6, 3.5], color: PALETTE.blue },
              { name: "190家当年新店月坪效", values: [4.8, 3.2, 2.4], color: PALETTE.amber },
            ],
            maxY: 7.0, decimals: 1, unit: "k",
            threshold: { value: 3.0, label: "3.0k/㎡ 门店盈亏平衡线" },
          });
          reveal(aside.querySelector("p"), { delay: 450 });
        },
        function () {
          bars.relabel(["自营小程序首单客", "第三方外卖领券客", "达人直播间秒杀客"]);
          bars.update({
            series: [
              { name: "首月补贴期复购率", values: [58, 42, 36], color: PALETTE.slate },
              { name: "撤补 60 天后真实留存", values: [44, 18, 9.4], color: PALETTE.accent },
            ],
            maxY: 70, decimals: 1, unit: "%",
            threshold: { value: 25, label: "25% 获客回本留存线" },
          });
          aside.querySelector("#cb-txt").innerHTML = "再看撤补后真实留存：<b>自营小程序新客 60 天留存达 44%</b>，而达人直播间秒杀客撤补后骤降至 <b>9.4%</b>。";
          reveal(aside.querySelector(".cd-stat-hero"), { delay: 250 });
        },
        function () { reveal(aside.querySelector(".cd-callout"), { delay: 180 }); },
      ];
    },
  });

  /* ====================================================== 08. 第二幕 3/3：零轴正负毛利拆解 */
  SlideComposer.register({
    id: "profit-diverge", section: "增长与同店", label: "净毛利正负对冲", holds: [7000, 7500],
    mount: function (el) {
      const cv = SlideComposer.scaffold(el, {
        kicker: "第一章 · 增长与同店 · 3 / 3",
        title: "新店与自有品牌增厚 6.75 亿毛利，却被<em>低效补贴与亏损店</em>吃掉近九成",
        lead: "全年净毛利额仅微增 +0.93 亿元（+7.90 亿正向拉动对冲 −6.97 亿负向失血）",
        split: true,
      });
      const left = make("div", "st-diverge-wrap");
      D.profitDelta.forEach(function (d) {
        const pos = d.delta >= 0;
        const wPct = (Math.abs(d.delta) / 450) * 46;
        const lPct = pos ? 50 : 50 - wPct;
        const col = pos ? PALETTE.accent : PALETTE.coral;
        left.appendChild(make("div", "st-div-row cd-enter cd-from-left",
          '<div class="st-div-name"><strong>' + d.name + "</strong><small>" + d.sub + "</small></div>" +
          '<div class="st-div-rail"><i class="st-div-bar" data-l="' + lPct.toFixed(1) + '%" data-w="' + wPct.toFixed(1) + '%" style="left:50%;background:' + col + '"></i></div>' +
          '<div class="cd-num" style="text-align:right;font-size:22px;font-weight:600;color:' + col + '">' + (pos ? "+" : "−") + Math.abs(d.delta) + "<small>M</small></div>"
        ));
      });
      const aside = make("div", "cd-aside",
        '<div class="cd-stat-hero cd-enter"><b class="cd-num" style="color:var(--cd-coral)">−5.32<small>亿</small></b><span>线上买量补贴（3.90亿）+ 42 家亏损店（1.42亿）合计失血</span></div>' +
        '<p class="cd-enter">供应链端<b>自有品牌升级（+2.95亿）与 AI 自动补货降损（+1.15亿）</b>成效显著，证明内功扎实；利润漏斗完全漏在前端粗放投流与选址失误。</p>' +
        '<div class="cd-callout is-accent cd-enter"><b>破局抓手：</b>不需要发明新业务，仅止住这两处失血点即可释放超 3 亿元净利润。</div>'
      );
      cv.appendChild(left);
      cv.appendChild(aside);
      return [
        function () {
          SlideComposer.revealHeader(el);
          const rows = left.querySelectorAll(".st-div-row");
          reveal(rows, { delay: 280, stagger: 100 });
          rows.forEach(function (r, idx) {
            after(360 + idx * 100, function () {
              const b = r.querySelector(".st-div-bar");
              b.style.left = b.getAttribute("data-l");
              b.style.width = b.getAttribute("data-w");
            });
          });
        },
        function () {
          reveal(aside.querySelectorAll(".cd-enter"), { delay: 160, stagger: 180 });
        },
      ];
    },
  });

  /* ====================================================== 09. 第二章过场 */
  SlideComposer.addChapter({
    id: "ch-funnel", section: "会员与履约", num: "02", title: "会员漏斗与履约极差",
    metricsHtml: '<b class="cd-num">3.8%</b><span>高净值黑卡闭环占比</span><b class="cd-num">142<small>分</small></b><span>西南仓晚高峰 P90 耗时</span>',
    summary: "穿透 1,240 万注册会员的真实活跃分层，并用分位数拆开即时零售超时赔付的病根。",
  });

  /* ====================================================== 10. 第三幕 1/3：3,600 粒子会员价值漏斗 */
  SlideComposer.register({
    id: "member-cloud", section: "会员与履约", label: "1240万会员粒子漏斗", holds: [6500, 7500, 7500, 8000],
    mount: function (el) {
      const cv = SlideComposer.scaffold(el, {
        kicker: "第二章 · 会员与履约 · 1 / 3",
        title: "1,240 万注册会员里，仅<em>3.8% 的高复购黑卡</em>贡献了近半净毛利",
        lead: "右侧 3,600 个粒子按 1:3,444 等比映射全量会员；层层穿透首单核销、跨品类复购与黑卡闭环",
        split: true,
      });
      const left = make("div", "st-fn-side cd-enter",
        '<div class="st-fn-lbl" id="mc-l">去重实名注册会员全集</div>' +
        '<div class="st-fn-big cd-num" id="mc-n">1,240<small>万</small></div>' +
        '<div class="st-fn-pct cd-num" id="mc-p">100.0%（映射 3,600 粒子）</div>' +
        '<p class="st-fn-desc" id="mc-d">包含门店扫码领券、小程序注册与历史沉淀全量账户。</p>' +
        '<ul class="st-fn-list">' +
          '<li class="is-done is-cur"><b class="cd-num">1,240万</b><span>全量注册账户（100%）</span></li>' +
          '<li><b class="cd-num">524万</b><span>年内产生至少 1 笔有效核销（42.3%）</span></li>' +
          '<li><b class="cd-num">210万</b><span>跨生鲜+日百双品类季度复购（16.9%）</span></li>' +
          '<li><b class="cd-num" style="color:var(--cd-accent)">47万</b><span>年消费超万元高净值黑卡闭环（3.8%）</span></li>' +
        "</ul>" +
        '<div class="cd-callout is-accent cd-enter" id="mc-call" style="margin-top:16px"><b>二八定律极化：</b>中央这 3.8% 的核心黑卡家庭，贡献了全集团 <b>49.2%</b> 的扣补贴后净毛利。</div>'
      );
      const W = 1220, H = 550, N = 3600, COLS = 75, ROWS = 48;
      const gx = (i) => 22 + (i % COLS) * ((W - 44) / (COLS - 1));
      const gy = (i) => 22 + Math.floor(i / COLS) * ((H - 44) / (ROWS - 1));
      const cloud = PlotKit.particleCloud(W, H, N, {
        colors: [PALETTE.slate, PALETTE.blue, PALETTE.amber, PALETTE.accent, PALETTE.dim],
      });
      cloud.seedLayout((i) => ({ x: gx(i), y: gy(i), alpha: 0.72, size: 5.4, colorIdx: 0 }));
      cv.appendChild(left);
      cv.appendChild(cloud.el);

      const liNodes = Array.from(left.querySelectorAll(".st-fn-list li"));
      function setStage(k, lbl, bigHtml, pctTxt, descTxt, isHi) {
        left.querySelector("#mc-l").textContent = lbl;
        left.querySelector("#mc-n").innerHTML = bigHtml;
        left.querySelector("#mc-n").classList.toggle("is-acc", !!isHi);
        left.querySelector("#mc-p").textContent = pctTxt;
        left.querySelector("#mc-d").textContent = descTxt;
        liNodes.forEach((li, idx) => { li.classList.toggle("is-done", idx <= k); li.classList.toggle("is-cur", idx === k); });
      }

      return [
        function () { SlideComposer.revealHeader(el); reveal(left, { delay: 280 }); },
        function () {
          setStage(1, "年内有实际付款核销会员", "524<small>万</small>", "占注册总量 42.3%", "其余 716 万账户为领完开卡纸巾或大促券后从未复购的沉睡号。", false);
          cloud.morphTo((i) => ({
            x: gx(i), y: gy(i), alpha: i < 1522 ? 0.88 : 0.1, size: i < 1522 ? 6.0 : 3.4,
            colorIdx: i < 1522 ? 1 : 4, phase: (i % COLS) / COLS,
          }));
        },
        function () {
          setStage(2, "跨双品类季度活跃复购", "210<small>万</small>", "占注册总量 16.9%", "成功从单一引流生鲜渗透到高毛利自有烘焙与家居日百。", false);
          cloud.morphTo((i) => ({
            x: gx(i), y: gy(i),
            alpha: i < 610 ? 0.94 : i < 1522 ? 0.24 : 0.06,
            size: i < 610 ? 6.8 : 3.8,
            colorIdx: i < 138 ? 3 : i < 610 ? 2 : 4,
            phase: (i % 40) / 40,
          }));
        },
        function () {
          setStage(3, "年消费超万元黑卡家庭", "47<small>万</small>", "仅占注册总量 3.8%", "年均到店/到家下单 18.6 次，退货率仅 1.9%，是真正的利润底座。", true);
          cloud.morphTo(function (i) {
            if (i < 138) {
              const c = i % 14, r = Math.floor(i / 14);
              return { x: W * 0.35 + c * 28, y: H * 0.28 + r * 26, alpha: 1, size: 11.2, colorIdx: 3, phase: (i / 138) * 0.35 };
            }
            return { x: gx(i), y: gy(i), alpha: 0.05, size: 2.8, colorIdx: 4, phase: 0.2 };
          });
          reveal(left.querySelector("#mc-call"), { delay: 500 });
        },
      ];
    },
  });

  /* ====================================================== 11. 第三幕 2/3：履约耗时中位数 vs P90 哑铃图 */
  SlideComposer.register({
    id: "fulfill-span", section: "会员与履约", label: "五大仓区履约极差", holds: [7000, 8000, 7000],
    mount: function (el) {
      const cv = SlideComposer.scaffold(el, {
        kicker: "第二章 · 会员与履约 · 2 / 3",
        title: "全盘平均配送 38 分钟看似达标，但西南与华北晚高峰 P90 飙至<em>142 分钟</em>",
        lead: "对比五大仓配中心「中位数 → P90 长尾耗时」：平均值掩盖了严重的区域爆仓与超时免单赔付",
        split: true,
      });
      const panel = SlideComposer.card("各区域中心/前置仓群下单至签收耗时跨度（分钟）", "左端点为 P50 中位数，右端点为最慢 10% 订单的 P90 分位值（承诺时效红线为 60 分钟）。", 1080);
      const spans = PlotKit.rangeSpan({
        width: 1060, nameWidth: 220, rowHeight: 72, maxVal: 160, railPad: [90, 120],
        items: D.fulfillSpans,
      });
      panel.bodySlot.appendChild(spans.el);

      const aside = make("div", "cd-aside",
        '<div class="cd-stat-hero cd-enter"><b class="cd-num" style="color:var(--cd-coral)">3.4<small>倍</small></b><span>西南仓 P90 耗时（142m）与华东昆山仓（42m）的真实体验差距</span></div>' +
        '<p class="cd-enter">如果只向管理层汇报“全国平均 38 分钟送达”，就会完全漏掉<b>华北（118分钟）与西南（142分钟）</b>每逢周末晚高峰的冷链分拣拥堵。</p>' +
        '<div class="cd-callout is-coral cd-enter"><b>直接财务后果：</b>仅西南与华北两地的“超时必赔无门槛券”就吃掉了当地即时零售 64% 的毛利。</div>'
      );
      cv.appendChild(panel);
      cv.appendChild(aside);
      return [
        function () { SlideComposer.revealHeader(el); reveal(panel, { delay: 260 }); spans.expand(420, 130); },
        function () { reveal(aside.querySelectorAll(".cd-stat-hero, p"), { delay: 180, stagger: 200 }); },
        function () { reveal(aside.querySelector(".cd-callout"), { delay: 180 }); },
      ];
    },
  });

  /* ====================================================== 12. 第三幕 3/3：极坐标圆弧构成 + 100% 堆叠条 */
  SlideComposer.register({
    id: "channel-mix", section: "会员与履约", label: "渠道结构与私域留存", holds: [7000, 8000, 7500],
    mount: function (el) {
      const cv = SlideComposer.scaffold(el, {
        kicker: "第二章 · 会员与履约 · 3 / 3",
        title: "到店与自营小程序贡献<em>75.5% 净营收</em>，企微私域将退货率压低三分之二",
        lead: "左看四类渠道对 48.2 亿净营收的利润贡献差异，右看是否绑定企微私域顾问的订单终态对比",
        split: true,
      });
      const leftCard = SlideComposer.card("48.2 亿净核销营收渠道构成（单位：亿元）", "极坐标真实 SVG 圆弧渲染：到店与自营小程序贡献了全集团超九成营业利润。", 840);
      const ring = PlotKit.ringBreakdown({
        diameter: 280, thickness: 40, slices: D.channelSlices,
        center: { value: "75.5%", label: "自有渠道占比" },
      });
      leftCard.bodySlot.appendChild(ring.el);

      const rightWrap = make("div", "", "");
      rightWrap.style.width = "820px";
      const hCard = SlideComposer.card("按获客与服务方式拆分的订单终态构成（100% 堆叠）", "绑定门店企微顾问的顾客在复购率与低退货率上全面碾压纯公域流量。", 820);
      const hbar = PlotKit.hundredBar({
        width: 800, labelWidth: 210, decimals: 1,
        rows: ["黑卡+企微私域池", "门店自然扫码客", "第三方外卖平台", "公域达人直播间"],
        segments: [
          { name: "无售后完结且90天复购", values: [74.2, 48.5, 22.0, 8.5], color: PALETTE.accent },
          { name: "单次完结未复购", values: [23.9, 46.3, 66.8, 60.0], color: PALETTE.blue },
          { name: "售后退货或赔付单", values: [1.9, 5.2, 11.2, 31.5], color: PALETTE.coral, textColor: "#fff" },
        ],
      });
      hCard.bodySlot.appendChild(hbar.el);
      rightWrap.appendChild(hCard);
      rightWrap.appendChild(make("div", "cd-callout is-accent cd-enter", "<b>渠道取舍：</b>直播带货虽热闹，但 31.5% 的售后退货单直接击穿履约成本；每一分私域运营投入的留存回报是公域投流的 4.8 倍。"));

      cv.appendChild(leftCard);
      cv.appendChild(rightWrap);
      return [
        function () { SlideComposer.revealHeader(el); reveal(leftCard, { delay: 260 }); ring.reveal(360); },
        function () { reveal(hCard, { delay: 160 }); hbar.expand(280); },
        function () { reveal(rightWrap.querySelector(".cd-callout"), { delay: 180 }); },
      ];
    },
  });

  /* ====================================================== 13. 第三章过场 */
  SlideComposer.addChapter({
    id: "ch-org", section: "战区与质询", num: "03", title: "十二战区横评与董事会六问",
    metricsHtml: '<b class="cd-num">12</b><span>省级核算战区</span><b class="cd-num">4</b><span>把标尺实时重排洗牌</span>',
    summary: "废除唯 GMV 论英雄：把规模增速、净毛利率、店均坪效与回本周期放在同一块榜单上对质。",
  });

  /* ====================================================== 14. 第四幕 1/2：12 战区四标尺动态洗牌 */
  SlideComposer.register({
    id: "region-shuffle", section: "战区与质询", label: "十二战区四尺洗牌", holds: [7500, 7500, 7500, 8000],
    mount: function (el) {
      const cv = SlideComposer.scaffold(el, {
        kicker: "第三章 · 战区与质询 · 1 / 2",
        title: "十二个省区连换四把标尺：<em>规模冠军川渝</em>在净毛利榜跌至倒数第一",
        lead: "点击右侧圆标或跟随配音依次切换 4 项核心指标，白色短竖线标记战区内部坪效中位数防极值拉偏",
        split: true,
        compact: true,
      });
      const rows = X.provincial12;
      const board = PlotKit.rankBoard({
        width: 1120, rowHeight: 54, nameWidth: 200,
        entries: rows.map((r) => ({ name: r[0] })),
      });
      const side = make("div", "cd-aside cd-enter",
        '<div class="cd-lens-tabs"><button type="button">1</button><button type="button">2</button><button type="button">3</button><button type="button">4</button></div>' +
        '<h3 style="font-size:30px;margin:24px 0 10px" id="rs-h"></h3>' +
        '<p id="rs-p"></p>' +
        '<div class="cd-callout" style="margin-top:24px"><b>反虚荣标尺：</b>第 3 步坪效横条上的<b>白色竖线代表中位数</b>——京津战区算术均值 4.7k 看似不错，但中位数仅 3.1k，全靠两家商圈店撑门面。</div>'
      );
      cv.appendChild(board.el);
      cv.appendChild(side);

      const btns = Array.from(side.querySelectorAll("button"));
      const specs = [
        {
          h: "标尺 1 · 年度 GMV 增长倍数",
          p: "若按传统规模增速发奖，川渝战区（2.18×）与皖赣战区（1.92×）高居前二，沪苏仅排第四。",
          cfg: { values: rows.map((r) => r[1]), maxVal: 2.5, decimals: 2, unit: "×", baseline: { value: 1.0, label: "1.0× 同比持平" }, highlightColor: (i) => (rows[i][1] >= 1.8 ? PALETTE.accent : rows[i][1] < 1.0 ? PALETTE.coral : PALETTE.blue) },
        },
        {
          h: "标尺 2 · 扣补贴后净毛利率",
          p: "切到净毛利率立刻大洗牌：沪苏（20.4%）、浙江（18.9%）、广深（18.2%）稳居前三；刚才夺冠的川渝跌至 3.8% 垫底！",
          cfg: { values: rows.map((r) => r[2]), maxVal: 24, decimals: 1, unit: "%", baseline: { value: 12, label: "12% 集团安全线" }, highlightColor: (i) => (rows[i][2] >= 18 ? PALETTE.accent : rows[i][2] < 7 ? PALETTE.coral : PALETTE.blue) },
        },
        {
          h: "标尺 3 · 店均月坪效 vs 战区中位数（白竖线）",
          p: "看每平米产出并叠加中位数竖线：沪苏均值 6.4k、中位数 6.0k 均衡扎实；京津均值 4.7k 但中位数仅 3.1k，内部分化严重。",
          cfg: { values: rows.map((r) => r[3]), ticks: rows.map((r) => r[4]), maxVal: 7.2, decimals: 1, unit: "k", baseline: { value: 3.0, label: "3.0k 盈亏线" }, highlightColor: (i) => (rows[i][3] >= 5.5 ? PALETTE.accent : rows[i][3] < 3.0 ? PALETTE.amber : PALETTE.blue) },
        },
        {
          h: "标尺 4 · 新开门店投资回本周期（越短越优）",
          p: "最后按回本周期升序排列：沪苏、浙江、广深一年左右即可回本；川渝（32个月）与东北（34个月）远超租约安全期。",
          cfg: { values: rows.map((r) => r[5]), maxVal: 38, decimals: 0, unit: "月", direction: "asc", baseline: { value: 18, label: "18个月立项上限" }, highlightColor: (i) => (rows[i][5] <= 13 ? PALETTE.accent : rows[i][5] >= 28 ? PALETTE.coral : PALETTE.blue) },
        },
      ];
      function setLens(k) {
        btns.forEach((b, idx) => b.classList.toggle("is-current", idx === k));
        side.querySelector("#rs-h").textContent = specs[k].h;
        side.querySelector("#rs-p").textContent = specs[k].p;
        board.update(specs[k].cfg);
      }
      btns.forEach((b, idx) => b.addEventListener("click", function () {
        if (window.PlayerEngine) PlayerEngine.pauseAuto();
        setLens(idx);
      }));

      return [
        function () { SlideComposer.revealHeader(el); reveal(side, { delay: 240 }); setLens(0); },
        function () { setLens(1); },
        function () { setLens(2); },
        function () { setLens(3); },
      ];
    },
  });

  /* ====================================================== 15. 第四幕 2/2：直面董事会六问 */
  SlideComposer.register({
    id: "board-faq", section: "战区与质询", label: "直面董事会六问", holds: [8500, 8500],
    mount: function (el) {
      const cv = SlideComposer.scaffold(el, {
        kicker: "第三章 · 战区与质询 · 2 / 2",
        title: "直面董事会最关切的六个尖锐问题：<em>停粗放铺店，保高复购底座</em>",
        lead: "每一条管理决策均直接挂钩前文核销底表、同店对照与分位数证据",
        compact: true,
      });
      const grid = make("div", "cd-faq-grid");
      D.boardFaq.forEach(function (f) {
        grid.appendChild(make("div", "cd-faq-card cd-enter",
          '<span class="st-faq-pill ' + f.col + '">' + f.tag + "</span><h3>" + f.q + "</h3><p>" + f.ans + "</p>"
        ));
      });
      cv.appendChild(grid);
      const cards = Array.from(grid.querySelectorAll(".cd-faq-card"));
      return [
        function () { SlideComposer.revealHeader(el); reveal(cards.slice(0, 3), { delay: 300, stagger: 150 }); },
        function () { reveal(cards.slice(3, 6), { delay: 180, stagger: 150 }); },
      ];
    },
  });

  /* ====================================================== 16. 终幕 1/3：九个反直觉事实 */
  SlideComposer.register({
    id: "nine-facts", section: "结论与行动", label: "九大反直觉事实", beam: true, holds: [7500, 7500, 8000],
    mount: function (el) {
      const cv = SlideComposer.scaffold(el, {
        kicker: "终章 · 结论与行动 · 1 / 3",
        title: "穿透 4,280 万笔交易流水，必须拎清的<em>九个反直觉事实</em>",
        lead: "绿色代表已验证的内生护城河，琥珀色代表结构失真，珊瑚红代表亟需止血的利润黑洞",
        compact: true,
      });
      const cMap = { acc: PALETTE.accent, warn: PALETTE.amber, bad: PALETTE.coral };
      const grid = make("div", "cd-fact-grid");
      D.nineFacts.forEach(function (f) {
        grid.appendChild(make("div", "cd-fact-card cd-enter cd-zoom",
          '<b class="cd-num" style="color:' + cMap[f.col] + '">' + f.big + "</b>" +
          "<h3>" + f.no + " · " + f.title + "</h3><p>" + f.desc + "</p>"
        ));
      });
      cv.appendChild(grid);
      const cards = Array.from(grid.querySelectorAll(".cd-fact-card"));
      return [
        function () { SlideComposer.revealHeader(el); reveal(cards.slice(0, 3), { delay: 320, stagger: 130 }); },
        function () { reveal(cards.slice(3, 6), { delay: 160, stagger: 130 }); },
        function () { reveal(cards.slice(6, 9), { delay: 160, stagger: 130 }); },
      ];
    },
  });

  /* ====================================================== 17. 终幕 2/3：三节点路线图与四项硬动作 */
  SlideComposer.register({
    id: "action-plan", section: "结论与行动", label: "2027 扭亏提质路线图", holds: [7000, 7500, 7000],
    mount: function (el) {
      const cv = SlideComposer.scaffold(el, {
        kicker: "终章 · 结论与行动 · 2 / 3",
        title: "锁定<em>三个季度复核节点</em>，用四项硬动作拿回 3 亿净利增量",
        lead: "2027.03 止血尾部亏损店 → 2027.06 压平晚高峰履约长尾并扩围 AI 补货 → 2027.09 老店同店转正",
        compact: true,
      });
      let rmHtml = '<div class="cd-roadmap-rail"><i></i></div>';
      D.milestones.forEach(function (m) {
        rmHtml += '<div class="cd-roadmap-node" style="left:' + m.pos + '%"><i></i><div><b class="cd-num" style="color:var(--cd-accent);margin-right:8px">' + m.date + "</b><span>" + m.label + "</span></div></div>";
      });
      const rm = make("div", "cd-roadmap cd-enter", rmHtml);
      const grid = make("div", "cd-action-grid");
      D.actions.forEach(function (a) {
        grid.appendChild(make("div", "cd-action-card cd-enter",
          "<span>" + a.code + "</span><h3>" + a.title + "</h3><p>" + a.desc + '</p><div class="cd-action-deliverable">硬指标 · ' + a.out + "</div>"
        ));
      });
      cv.appendChild(rm);
      cv.appendChild(grid);
      cv.appendChild(make("div", "cd-callout is-accent cd-enter", "<b>销项准绳：</b>所有战区复核一律看财务净核销底表与 WMS 系统签收时间戳，拒绝手工美化报表。"));

      const nodes = Array.from(rm.querySelectorAll(".cd-roadmap-node"));
      const rail = rm.querySelector(".cd-roadmap-rail i");
      const cards = Array.from(grid.querySelectorAll(".cd-action-card"));
      return [
        function () {
          SlideComposer.revealHeader(el);
          reveal(rm, { delay: 240 });
          after(360, function () { rail.style.width = "26%"; nodes[0].classList.add("is-lit"); });
          reveal(cards.slice(0, 2), { delay: 420, stagger: 140 });
        },
        function () {
          rail.style.width = "64%";
          nodes[1].classList.add("is-lit");
          reveal(cards.slice(2, 4), { delay: 160, stagger: 140 });
        },
        function () {
          rail.style.width = "100%";
          nodes[2].classList.add("is-lit");
          reveal(cv.querySelector(".cd-callout"), { delay: 200 });
        },
      ];
    },
  });

  /* ====================================================== 18. 终幕 3/3：结语 */
  SlideComposer.register({
    id: "finale", section: "结论与行动", label: "结语", backdrop: "finale", beam: true, className: "is-finale", holds: [7500],
    mount: function (el) {
      el.innerHTML =
        '<h2 class="cd-finale-line cd-enter cd-blur">开店与补贴只能借来热闹，<em>同店复购与净毛利</em>才是真本事。</h2>' +
        '<p class="cd-finale-sub cd-enter">挤掉战报水分，守住黑卡家庭，压平履约长尾——让每一家存量门店重回健康内生增长。</p>' +
        '<div class="cd-finale-foot cd-enter cd-fade-only">星澜零售 FY2026 虚构测试集 · Powered by CineVeritas · 真影 (MIT Open-Source Skill)</div>';
      return [
        function () { reveal(el.querySelectorAll(".cd-enter"), { delay: 380, stagger: 320 }); },
      ];
    },
  });
})();
}
