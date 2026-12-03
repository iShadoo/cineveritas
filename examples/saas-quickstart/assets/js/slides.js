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
          Animator.reveal(container.querySelectorAll(".cd-chap-metrics"), { delay: 1020 });
          Animator.reveal(container.querySelectorAll(".cd-chap-summary"), { delay: 1400 });
        }];
      },
    });
  }
  return { scaffold, revealHeader, card, addChapter, register: (s) => window.SLIDE_LIST.push(s) };
})();

(function () {
  "use strict";
  const D = window.DECK_DATA;
  const { PALETTE, make, reveal, conceal, after, rollNumber } = Animator;

  /* 01. Prologue: Global SaaS Constellation */
  SlideComposer.register({
    id: "home", section: "首页", label: "全球业务星轨", backdrop: "home", holds: [9000, 8000, 6500],
    mount: function (el) {
      OrbitalStage.focusNode(-1);
      const c = OrbitalStage.counts;
      el.innerHTML =
        '<div class="cd-hero-scrim"></div>' +
        '<div class="cd-hero-block">' +
          '<div class="cd-kicker cd-enter">OPEN-SOURCE ENGINE DEMO · 虚构 SaaS 经营复盘</div>' +
          '<h1 class="cd-hero-title cd-enter cd-blur">' + D.meta.title + '<small class="cd-num">' + D.meta.badge + "</small></h1>" +
          '<p class="cd-hero-sub cd-enter">覆盖全球五大业务群 2,400 家付费企业 · 穿透总营收增长看真实留存闭环</p>' +
          '<div class="cd-hero-kpis">' +
            '<div class="cd-enter"><b class="cd-num is-accent" data-roll="79.2" data-dec="1" data-pre="$" data-suf="M">$0M</b><span>Q4 期末经常性收入 (ARR)</span></div>' +
            '<div class="cd-enter"><b class="cd-num" data-roll="2400" data-dec="0">0</b><span>经审计活跃付费企业</span></div>' +
            '<div class="cd-enter"><b class="cd-num" data-roll="106.4" data-dec="1" data-suf="%">0%</b><span>全盘金额净留存率 (NDR)</span></div>' +
            '<div class="cd-enter"><b class="cd-num" data-roll="268" data-dec="0">0</b><span>跑通全链路自动化核心客户</span></div>' +
          "</div>" +
        "</div>" +
        '<div class="cd-hero-spot cd-enter cd-from-left"><div class="cd-kicker">核心战区聚焦</div><h3></h3><p></p></div>' +
        '<div class="cd-hero-key cd-enter"><span>胶囊 = 大区业务群 <b class="cd-num">' + c.l1 + '</b></span><span>亮点 = 行业战区 <b class="cd-num">' + c.l2 + "</b></span><span>悬停胶囊可查看战区 ARR 与净留存明细，点击可推近镜头</span></div>";

      const heroBlock = el.querySelector(".cd-hero-block");
      const spot = el.querySelector(".cd-hero-spot");

      return [
        function () {
          OrbitalStage.playBoot();
          reveal(el.querySelectorAll(".cd-hero-block > .cd-enter, .cd-hero-kpis > .cd-enter"), { delay: 700, stagger: 160 });
          el.querySelectorAll("[data-roll]").forEach(function (node, i) {
            rollNumber(node, Number(node.getAttribute("data-roll")), {
              decimals: Number(node.getAttribute("data-dec") || 0),
              prefix: node.getAttribute("data-pre") || "",
              suffix: node.getAttribute("data-suf") || "",
              delay: 900 + i * 180,
            });
          });
          reveal(el.querySelector(".cd-hero-key"), { delay: 2200 });
        },
        function () {
          OrbitalStage.focusNode("华东企业战区");
          heroBlock.classList.add("is-pushed");
          after(380, function () {
            spot.querySelector("h3").textContent = "华东企业战区";
            spot.querySelector("p").textContent = "贡献 680 家付费企业与 $24.6M 经常性收入，金额净留存率高达 118%，获客回本周期仅 11 个月，是全公司内生增长压舱石。";
            reveal(spot);
          });
        },
        function () {
          OrbitalStage.focusNode(-1);
          conceal(spot);
          heroBlock.classList.remove("is-pushed");
        },
      ];
    },
  });

  /* 02. Chapter 01 */
  SlideComposer.addChapter({
    id: "ch-revenue", section: "增长真相", num: "01", title: "总盘扩张与存量真相",
    metricsHtml: '<b class="cd-num">+88.6%</b><span>全年 ARR 表面增速</span><b class="cd-num">0.98×</b><span>下半年存量老客环比</span>',
    summary: "把买量新签与存量续费拆开，才能看清增长究竟靠补贴拉新还是产品内生留存。",
  });

  /* 03. TrendLine: Total ARR vs Legacy Cohort */
  SlideComposer.register({
    id: "rev-cohort", section: "增长真相", label: "总盘与存量拆解", holds: [7000, 8000, 7500],
    mount: function (el) {
      const cv = SlideComposer.scaffold(el, {
        kicker: "第一章 · 增长真相 · 1 / 1",
        title: "全年 ARR 跃升 88.6%，但下半年<em>存量老客池</em>已停止扩张",
        lead: "Q1 至 Q4 总经常性收入从 $42.0M 增至 $79.2M；扣除当年新签客户后，存量池在 Q3 见顶回落",
        split: true,
      });
      const chart = PlotKit.trendLine({
        width: 1100, height: 530, categories: D.quarters, maxY: 90, unit: "M", decimals: 1,
        yCaption: "季度末 ARR（百万美元）",
        series: [
          { name: "全盘总 ARR", values: D.arrAll, color: PALETTE.ink, strokeWidth: 4.5, pointLabels: true },
          { name: "当年新签贡献", values: D.arrNewLogo, color: PALETTE.accent, strokeWidth: 4, fillArea: true, pointLabels: true },
          { name: "期初存量老客池", values: D.arrLegacy, color: PALETTE.amber, strokeWidth: 3.5, dashed: true, pointLabels: "under" },
        ],
        callouts: [{ index: 3, value: 36.4, dx: -130, dy: 52, color: PALETTE.amber, text: "Q4 存量池环比微缩 2.4%" }],
      });
      const aside = make("div", "cd-aside",
        '<div class="cd-stat-hero cd-enter"><b class="cd-num" id="dm-new">0%</b><span>全年净增 $37.2M 中由新签客户贡献的比例</span></div>' +
        '<p class="cd-enter">只看总盘曲线一片繁荣；但<b>锁定年初已签约的同批老客户</b>后，下半年续费扩张已被席位缩减抵消。</p>' +
        '<div class="cd-callout cd-enter"><b>经营警示：</b>若不修复首年激活率，明年买量预算一旦放缓，总盘增速将直接失速。</div>'
      );
      cv.appendChild(chart.el);
      cv.appendChild(aside);
      return [
        function () { SlideComposer.revealHeader(el); chart.showGrid(240); chart.traceSeries(0, { delay: 400 }); },
        function () {
          chart.traceSeries(1, { delay: 150 });
          chart.traceSeries(2, { delay: 420 });
          chart.showCallout(0, 1400);
          reveal(aside.querySelector(".cd-stat-hero"), { delay: 380 });
          rollNumber(aside.querySelector("#dm-new"), 92.5, { decimals: 1, suffix: "%", delay: 380 });
          reveal(aside.querySelector("p"), { delay: 700 });
        },
        function () { reveal(aside.querySelector(".cd-callout"), { delay: 180 }); },
      ];
    },
  });

  /* 04. Particle Cloud Funnel: 2,400 Accounts */
  SlideComposer.register({
    id: "funnel-cloud", section: "价值漏斗", label: "2400 客户贯通漏斗", beam: true, holds: [6500, 7500, 8000],
    mount: function (el) {
      const cv = SlideComposer.scaffold(el, {
        kicker: "第二章 · 价值闭环漏斗",
        title: "2,400 家付费企业里，真正跑通全自动工作流的仅<em>268 家</em>",
        lead: "每一个圆点代表一家签约企业；穿过核心模块激活与多部门协同时，近九成停留在浅层使用",
        split: true,
      });
      const left = make("div", "cd-fn-side fn-left cd-enter",
        '<div class="fn-label" id="fc-lbl">经审计活跃付费企业</div>' +
        '<div class="fn-num cd-num" id="fc-num">2,400</div>' +
        '<div class="fn-pct cd-num" id="fc-pct">100.0%</div>' +
        '<p class="fn-sub" id="fc-sub">覆盖五大业务群全部有效订阅合同。</p>' +
        '<ul class="fn-steps">' +
          '<li class="on cur"><b class="cd-num">2,400</b><span>有效付费企业全集（100%）</span></li>' +
          '<li><b class="cd-num">980</b><span>90 天内完成核心工作流激活（40.8%）</span></li>' +
          '<li><b class="cd-num" style="color:var(--cd-accent)">268</b><span>跨部门深度协同且净增购客户（11.2%）</span></li>' +
        "</ul>"
      );
      const W = 1200, H = 540, N = 2400, COLS = 60, ROWS = 40;
      const gx = (i) => 24 + (i % COLS) * ((W - 48) / (COLS - 1));
      const gy = (i) => 24 + Math.floor(i / COLS) * ((H - 48) / (ROWS - 1));
      const cloud = PlotKit.particleCloud(W, H, N, {
        colors: [PALETTE.slate, PALETTE.blue, PALETTE.accent, PALETTE.dim],
      });
      cloud.seedLayout((i) => ({ x: gx(i), y: gy(i), alpha: 0.75, size: 6.4, colorIdx: 0 }));
      cv.appendChild(left);
      cv.appendChild(cloud.el);

      const stepsLi = Array.from(left.querySelectorAll(".fn-steps li"));
      function setStage(k, lbl, nVal, pct, desc, hi) {
        left.querySelector("#fc-lbl").textContent = lbl;
        rollNumber(left.querySelector("#fc-num"), nVal, { duration: 850 });
        left.querySelector("#fc-num").classList.toggle("acc", !!hi);
        left.querySelector("#fc-pct").textContent = pct;
        left.querySelector("#fc-sub").textContent = desc;
        stepsLi.forEach((li, idx) => { li.classList.toggle("on", idx <= k); li.classList.toggle("cur", idx === k); });
      }
      return [
        function () { SlideComposer.revealHeader(el); reveal(left, { delay: 280 }); },
        function () {
          setStage(1, "完成 90 天首价值激活", 980, "占全盘 40.8%", "1,420 家企业在采购后仅停留在基础登录，未配置自动化触发器。", false);
          cloud.morphTo((i) => ({
            x: gx(i), y: gy(i), alpha: i < 980 ? 0.9 : 0.12, size: i < 980 ? 7.0 : 4.0,
            colorIdx: i < 980 ? 1 : 3, phase: (i % COLS) / COLS,
          }));
        },
        function () {
          setStage(2, "深度协同且实现净增购", 268, "仅占全盘 11.2%", "这 268 家标杆客户贡献了全公司 74% 的扩容增购金额。", true);
          cloud.morphTo(function (i) {
            if (i < 268) {
              const c = i % 20, r = Math.floor(i / 20);
              return { x: W * 0.30 + c * 26, y: H * 0.24 + r * 24, alpha: 1, size: 10.5, colorIdx: 2, phase: (i / 268) * 0.4 };
            }
            return { x: gx(i), y: gy(i), alpha: 0.06, size: 3.2, colorIdx: 3, phase: 0.2 };
          });
        },
      ];
    },
  });

  /* 05. Multi-Metric Leaderboard: 8 Regions */
  SlideComposer.register({
    id: "region-rank", section: "多维横评", label: "八大战区三尺洗牌", holds: [7500, 7500, 8000],
    mount: function (el) {
      const cv = SlideComposer.scaffold(el, {
        kicker: "第三章 · 多标尺组织横评",
        title: "八个战区换三把标尺：<em>增速第一</em>恰恰是流失重灾区",
        lead: "依次切换「ARR 增长倍数」「金额净留存 NDR」「获客回本周期」，观察前排立即洗牌",
        split: true,
      });
      const board = PlotKit.rankBoard({
        width: 1120, rowHeight: 58, nameWidth: 210,
        entries: D.regions.map((r) => ({ name: r.name, note: r.note })),
      });
      const side = make("div", "cd-aside cd-enter",
        '<div class="cd-lens-tabs"><button type="button">1</button><button type="button">2</button><button type="button">3</button></div>' +
        '<h3 style="font-size:30px;margin:24px 0 10px" id="rk-h"></h3>' +
        '<p id="rk-p"></p>' +
        '<div class="cd-callout is-accent" style="margin-top:24px"><b>横评准则：</b>单一规模指标会奖励高补贴买量；必须联合净留存与回本周期综合授奖。</div>'
      );
      cv.appendChild(board.el);
      cv.appendChild(side);

      const btns = Array.from(side.querySelectorAll("button"));
      const lenses = [
        {
          h: "标尺 1 · 年度 ARR 增长倍数",
          p: "单看规模增速，亚太新兴市场（2.42×）与北美云原生部（2.15×）高居榜首，华东仅排第三。",
          cfg: { values: D.regions.map((r) => r.arrMult), maxVal: 2.8, decimals: 2, unit: "×", baseline: { value: 1.0, label: "1.0× 持平线" }, highlightColor: (i) => (D.regions[i].arrMult > 2 ? PALETTE.accent : PALETTE.blue) },
        },
        {
          h: "标尺 2 · 金额净留存率 (NDR)",
          p: "切到净留存率立刻反转：华东（118%）跃居第一，而刚才增速夺冠的亚太跌至垫底（89%，低于 100% 枯荣线）。",
          cfg: { values: D.regions.map((r) => r.ndr), maxVal: 130, decimals: 0, unit: "%", baseline: { value: 100, label: "100% 留存红线" }, highlightColor: (i) => (D.regions[i].ndr >= 110 ? PALETTE.accent : D.regions[i].ndr < 100 ? PALETTE.coral : PALETTE.blue) },
        },
        {
          h: "标尺 3 · 获客成本回收期（越短越优）",
          p: "再看 CAC 回收月数（升序）：华东仅需 11 个月回本，亚太长达 26 个月——买量补贴尚未收回即发生流失。",
          cfg: { values: D.regions.map((r) => r.payback), maxVal: 30, decimals: 0, unit: "月", direction: "asc", baseline: { value: 18, label: "18个月警戒线" }, highlightColor: (i) => (D.regions[i].payback <= 13 ? PALETTE.accent : D.regions[i].payback > 20 ? PALETTE.coral : PALETTE.blue) },
        },
      ];
      function applyLens(k) {
        btns.forEach((b, idx) => b.classList.toggle("is-current", idx === k));
        side.querySelector("#rk-h").textContent = lenses[k].h;
        side.querySelector("#rk-p").textContent = lenses[k].p;
        board.update(lenses[k].cfg);
      }
      btns.forEach((b, idx) => b.addEventListener("click", function () {
        if (window.PlayerEngine) PlayerEngine.pauseAuto();
        applyLens(idx);
      }));

      return [
        function () { SlideComposer.revealHeader(el); reveal(side, { delay: 260 }); applyLens(0); },
        function () { applyLens(1); },
        function () { applyLens(2); },
      ];
    },
  });

  /* 06. Action Roadmap */
  SlideComposer.register({
    id: "roadmap", section: "行动路线", label: "三节点整改闭环", beam: true, holds: [7000, 7500],
    mount: function (el) {
      const cv = SlideComposer.scaffold(el, {
        kicker: "终章 · 可核验行动路线图",
        title: "围绕<em>三个月度里程碑</em>，把增长重心从买量切回首季激活",
        lead: "所有整改动作均绑定财务双口径底表与客户成功系统回执，无回执不销项",
        compact: true,
      });
      let rmHtml = '<div class="cd-roadmap-rail"><i></i></div>';
      D.roadmap.forEach(function (m) {
        rmHtml += '<div class="cd-roadmap-node" style="left:' + m.pos + '%"><i></i><div><b class="cd-num" style="color:var(--cd-accent);margin-right:6px">' + m.date + "</b><span>" + m.label + "</span></div></div>";
      });
      const rm = make("div", "cd-roadmap cd-enter", rmHtml);
      const grid = make("div", "cd-action-grid");
      D.actions.forEach(function (a) {
        grid.appendChild(make("div", "cd-action-card cd-enter",
          "<span>" + a.code + "</span><h3>" + a.title + "</h3><p>" + a.desc + '</p><div class="cd-action-deliverable">交付物 · ' + a.out + "</div>"
        ));
      });
      cv.appendChild(rm);
      cv.appendChild(grid);
      const nodes = Array.from(rm.querySelectorAll(".cd-roadmap-node"));
      const railFill = rm.querySelector(".cd-roadmap-rail i");
      const cards = Array.from(grid.querySelectorAll(".cd-action-card"));
      return [
        function () {
          SlideComposer.revealHeader(el);
          reveal(rm, { delay: 260 });
          after(380, function () { railFill.style.width = "54%"; nodes[0].classList.add("is-lit"); nodes[1].classList.add("is-lit"); });
          reveal(cards.slice(0, 2), { delay: 420, stagger: 140 });
        },
        function () {
          railFill.style.width = "100%";
          nodes[2].classList.add("is-lit");
          reveal(cards.slice(2, 4), { delay: 180, stagger: 140 });
        },
      ];
    },
  });

  /* 07. Finale */
  SlideComposer.register({
    id: "finale", section: "行动路线", label: "结语", backdrop: "finale", beam: true, className: "is-finale", holds: [7500],
    mount: function (el) {
      el.innerHTML =
        '<h2 class="cd-finale-line cd-enter cd-blur">买量只能借来规模，<em>激活与净留存</em>才决定企业寿命。</h2>' +
        '<p class="cd-finale-sub cd-enter">Cinematic Data Deck Open-Source Demo · 零依赖双击直开 · 支持任意领域数据复盘</p>' +
        '<div class="cd-finale-foot cd-enter cd-fade-only">MIT Licensed · Built with Clean-Room PlotKit & OrbitalStage</div>';
      return [
        function () { reveal(el.querySelectorAll(".cd-enter"), { delay: 380, stagger: 320 }); },
      ];
    },
  });
})();
