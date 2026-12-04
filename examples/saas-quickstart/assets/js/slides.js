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
    id: "home", section: "Overview", label: "Global Constellation", backdrop: "home", holds: [7600, 7200, 5600],
    mount: function (el) {
      OrbitalStage.focusNode(-1);
      const c = OrbitalStage.counts;
      el.innerHTML =
        '<div class="cd-hero-scrim"></div>' +
        '<div class="cd-hero-block">' +
          '<div class="cd-kicker cd-enter">' + D.meta.kicker + "</div>" +
          '<h1 class="cd-hero-title cd-enter cd-blur">NovaCloud FY26<br>ARR &amp; Cohort Audit<small class="cd-num">' + D.meta.badge + "</small></h1>" +
          '<p class="cd-hero-sub cd-enter">2,400 Active Enterprise Accounts Across 5 Global Clouds · Separating Paid Acquisition from True Net Retention</p>' +
          '<div class="cd-hero-kpis">' +
            '<div class="cd-enter"><b class="cd-num is-accent" data-roll="79.2" data-dec="1" data-pre="$" data-suf="M">$0M</b><span>Q4 Ending Recurring ARR</span></div>' +
            '<div class="cd-enter"><b class="cd-num" data-roll="2400" data-dec="0">0</b><span>Audited Paying Accounts</span></div>' +
            '<div class="cd-enter"><b class="cd-num" data-roll="106.4" data-dec="1" data-suf="%">0%</b><span>Blended Net Dollar Retention</span></div>' +
            '<div class="cd-enter"><b class="cd-num" data-roll="268" data-dec="0">0</b><span>Full-Workflow Power Customers</span></div>' +
          "</div>" +
        "</div>" +
        '<div class="cd-hero-spot cd-enter cd-from-left"><div class="cd-kicker">TERRITORY SPOTLIGHT</div><h3></h3><p></p></div>' +
        '<div class="cd-hero-key cd-enter"><span>Clusters = Business Units <b class="cd-num">' + c.l1 + '</b></span><span>Nodes = Vertical Pods <b class="cd-num">' + c.l2 + "</b></span><span>Click any orbital cluster to zoom camera &amp; inspect unit economics</span></div>";

      const heroBlock = el.querySelector(".cd-hero-block");
      const spot = el.querySelector(".cd-hero-spot");

      return [
        function () {
          OrbitalStage.playBoot();
          OrbitalStage.setProtectedZones([{ l: 96, t: 150, r: 900, b: 920 }]);
          reveal(el.querySelectorAll(".cd-hero-block > .cd-enter, .cd-hero-kpis > .cd-enter"), { delay: 600, stagger: 150 });
          el.querySelectorAll("[data-roll]").forEach(function (node, i) {
            rollNumber(node, Number(node.getAttribute("data-roll")), {
              decimals: Number(node.getAttribute("data-dec") || 0),
              prefix: node.getAttribute("data-pre") || "",
              suffix: node.getAttribute("data-suf") || "",
              delay: 800 + i * 170,
            });
          });
          reveal(el.querySelector(".cd-hero-key"), { delay: 1900 });
        },
        function () {
          OrbitalStage.focusNode("US East Enterprise");
          heroBlock.classList.add("is-pushed");
          after(360, function () {
            spot.querySelector("h3").textContent = "US East Enterprise";
            spot.querySelector("p").textContent = "Anchors 680 enterprise accounts and $24.6M in ending ARR with a 118% Net Dollar Retention rate and an 11-month CAC payback period.";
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
    id: "ch-revenue", section: "Cohort Reality", num: "CHAPTER 01", title: "Headline Growth vs. <em>Legacy Cohort</em>",
    metricsHtml: '<span>Headline ARR Growth <b class="cd-num">+88.6%</b></span><span>H2 Legacy Cohort QoQ <b class="cd-num">0.98×</b></span>',
    summary: "Splitting paid new-logo acquisition from fixed opening cohorts reveals whether expansion is organic or rented.",
  });

  /* 03. TrendLine: Total ARR vs Legacy Cohort */
  SlideComposer.register({
    id: "rev-cohort", section: "Cohort Reality", label: "ARR vs. Legacy Cohort", holds: [6400, 7200, 6600],
    mount: function (el) {
      const cv = SlideComposer.scaffold(el, {
        kicker: "ACT 01 · HEADLINE INFLATION VS FIXED COHORT",
        title: "Total ARR jumped 88.6%, yet <em>legacy cohort expansion</em> stalled in H2",
        lead: "Ending ARR climbed from $42.0M to $79.2M, but stripping new logos shows opening cohorts plateaued in Q3",
        split: true,
      });
      const chart = PlotKit.trendLine({
        width: 1100, height: 530, categories: D.quarters, maxY: 90, unit: "M", decimals: 1,
        yCaption: "Ending Quarterly ARR ($M USD)",
        series: [
          { name: "Total Ending ARR", values: D.arrAll, color: PALETTE.ink, strokeWidth: 4.5, pointLabels: true },
          { name: "FY26 New Logo ARR", values: D.arrNewLogo, color: PALETTE.accent, strokeWidth: 4, fillArea: true, pointLabels: true },
          { name: "Opening Legacy Cohort", values: D.arrLegacy, color: PALETTE.amber, strokeWidth: 3.5, dashed: true, pointLabels: "under" },
        ],
        callouts: [{ index: 3, value: 36.4, dx: -135, dy: 52, color: PALETTE.amber, text: "Q4 Legacy Pool -2.4% QoQ" }],
      });
      const aside = make("div", "cd-aside",
        '<div class="cd-stat-hero cd-enter"><b class="cd-num" id="dm-new">0%</b><span>Share of $37.2M Net New ARR Driven by New Logos</span></div>' +
        '<p class="cd-enter">Headline ARR looks exponential, yet <b>locking the Q1 opening customer cohort</b> reveals seat down-sells offset upsells in Q4.</p>' +
        '<div class="cd-callout cd-enter"><b>Audit Warning:</b> Without fixing 90-day onboarding activation, top-line growth will stall the moment paid CAC moderates.</div>'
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
    id: "funnel-cloud", section: "Activation Funnel", label: "2,400-Account Funnel", beam: true, holds: [6200, 7000, 7200],
    mount: function (el) {
      const cv = SlideComposer.scaffold(el, {
        kicker: "ACT 02 · WORKFLOW ADOPTION FUNNEL",
        title: "Out of 2,400 paying accounts, only <em>268</em> automated multi-team workflows",
        lead: "Each particle represents one enterprise contract; nearly 89% stall before cross-department expansion",
        split: true,
      });
      const left = make("div", "cd-fn-side fn-left cd-enter",
        '<div class="fn-label" id="fc-lbl">Audited Paying Accounts</div>' +
        '<div class="fn-num cd-num" id="fc-num">2,400</div>' +
        '<div class="fn-pct cd-num" id="fc-pct">100.0%</div>' +
        '<p class="fn-sub" id="fc-sub">Active subscription contracts across all five global business units.</p>' +
        '<ul class="fn-steps">' +
          '<li class="on cur"><b class="cd-num">2,400</b><span>Total Active Enterprise Contracts (100%)</span></li>' +
          '<li><b class="cd-num">980</b><span>90-Day Core Workflow Activated (40.8%)</span></li>' +
          '<li><b class="cd-num" style="color:var(--cd-accent)">268</b><span>Multi-Team Net Expansion Champions (11.2%)</span></li>' +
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
          setStage(1, "90-Day Core Workflow Activated", 980, "40.8% of Accounts", "1,420 accounts remain stuck at manual dashboard logins without automated triggers.", false);
          cloud.morphTo((i) => ({
            x: gx(i), y: gy(i), alpha: i < 980 ? 0.9 : 0.12, size: i < 980 ? 7.0 : 4.0,
            colorIdx: i < 980 ? 1 : 3, phase: (i % COLS) / COLS,
          }));
        },
        function () {
          setStage(2, "Multi-Team Expansion Champions", 268, "11.2% of Accounts", "These 268 power accounts generate 74% of company-wide expansion ARR.", true);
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

  /* 05. Multi-Metric Leaderboard: 8 Territories */
  SlideComposer.register({
    id: "region-rank", section: "Territory Audit", label: "3-Lens Rank Shuffle", holds: [7000, 7000, 7400],
    mount: function (el) {
      const cv = SlideComposer.scaffold(el, {
        kicker: "ACT 03 · MULTI-METRIC TERRITORY LEADERBOARD",
        title: "Re-ranking 8 territories: our <em>fastest ARR grower</em> leads in net churn",
        lead: "Switch between ARR Growth Multiple, Net Dollar Retention, and CAC Payback Months",
        split: true,
      });
      const board = PlotKit.rankBoard({
        width: 1120, rowHeight: 58, nameWidth: 225,
        entries: D.regions.map((r) => ({ name: r.name, note: r.note })),
      });
      const side = make("div", "cd-aside cd-enter",
        '<div class="cd-lens-tabs"><button type="button">1</button><button type="button">2</button><button type="button">3</button></div>' +
        '<h3 style="font-size:28px;margin:24px 0 10px" id="rk-h"></h3>' +
        '<p id="rk-p"></p>' +
        '<div class="cd-callout is-accent" style="margin-top:24px"><b>Comp Rule Change:</b> Sales incentives now weight Net Dollar Retention and <15m Payback equally alongside gross new ARR.</div>'
      );
      cv.appendChild(board.el);
      cv.appendChild(side);

      const btns = Array.from(side.querySelectorAll("button"));
      const lenses = [
        {
          h: "Lens 1 · YoY ARR Growth Multiple",
          p: "Measured purely on top-line velocity, APAC Emerging (2.42×) and US West (2.15×) top the leaderboard while US East sits third.",
          cfg: { values: D.regions.map((r) => r.arrMult), maxVal: 2.8, decimals: 2, unit: "×", baseline: { value: 1.0, label: "1.0× Flat" }, highlightColor: (i) => (D.regions[i].arrMult > 2 ? PALETTE.accent : PALETTE.blue) },
        },
        {
          h: "Lens 2 · Net Dollar Retention (NDR)",
          p: "Switching to NDR flips the table: US East surges to #1 (118%), while APAC drops to last place (89% — net contracting).",
          cfg: { values: D.regions.map((r) => r.ndr), maxVal: 130, decimals: 0, unit: "%", baseline: { value: 100, label: "100% Floor" }, highlightColor: (i) => (D.regions[i].ndr >= 110 ? PALETTE.accent : D.regions[i].ndr < 100 ? PALETTE.coral : PALETTE.blue) },
        },
        {
          h: "Lens 3 · CAC Payback Period (Lower = Better)",
          p: "Sorting ascending by CAC payback months exposes the subsidy trap: US East pays back in 11m vs. 26m in APAC.",
          cfg: { values: D.regions.map((r) => r.payback), maxVal: 30, decimals: 0, unit: "m", direction: "asc", baseline: { value: 18, label: "18m Limit" }, highlightColor: (i) => (D.regions[i].payback <= 13 ? PALETTE.accent : D.regions[i].payback > 20 ? PALETTE.coral : PALETTE.blue) },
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
    id: "roadmap", section: "Action Plan", label: "90-Day Execution", beam: true, holds: [6600, 7000],
    mount: function (el) {
      const cv = SlideComposer.scaffold(el, {
        kicker: "ACT 04 · VERIFIABLE 90-DAY ROADMAP",
        title: "Three monthly gates to shift focus from <em>paid volume</em> to 90-day activation",
        lead: "Every workstream binds directly to audited finance ledgers and automated telemetry sign-offs",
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
          "<span>" + a.code + "</span><h3>" + a.title + "</h3><p>" + a.desc + '</p><div class="cd-action-deliverable">Deliverable · ' + a.out + "</div>"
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
    id: "finale", section: "Action Plan", label: "Verdict", backdrop: "finale", beam: true, className: "is-finale", holds: [7500],
    mount: function (el) {
      el.innerHTML =
        '<h2 class="cd-finale-line cd-enter cd-blur">Paid acquisition rents scale; <em>workflow activation</em> earns enterprise compounding.</h2>' +
        '<p class="cd-finale-sub cd-enter">NovaCloud FY2026 Synthetic Benchmark · Zero-Dependency Offline HTML Stage</p>' +
        '<div class="cd-finale-foot cd-enter cd-fade-only">Powered by CineVeritas (MIT Open-Source Skill) · Native English &amp; CJK Support</div>';
      return [
        function () { reveal(el.querySelectorAll(".cd-enter"), { delay: 380, stagger: 320 }); },
      ];
    },
  });
})();
