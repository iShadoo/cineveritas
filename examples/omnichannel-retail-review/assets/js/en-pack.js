/* Arelquay Retail 2026 Omnichannel Revenue & Margin Review — Native English Pack (?lang=en)
 * Zero-CORS file:// safe · License: MIT */
(function () {
  "use strict";

  function switchLangUrl(targetLang) {
    var params = new URLSearchParams(location.search);
    if (targetLang === "en") params.set("lang", "en");
    else params.delete("lang");
    var qs = params.toString();
    return location.pathname + (qs ? "?" + qs : "") + (location.hash || "");
  }

  window.__mountLangToggle = function (hostBar, isEn) {
    if (!hostBar || hostBar.querySelector(".cd-lang-pill")) return;
    var sep = document.createElement("i");
    sep.style.cssText = "width:1px;height:14px;background:rgba(255,255,255,0.18);margin:0 4px;display:inline-block";
    var link = document.createElement("a");
    link.className = "cd-lang-pill";
    link.href = switchLangUrl(isEn ? "zh" : "en");
    link.textContent = isEn ? "中文" : "EN";
    link.title = isEn ? "切换为中文界面" : "Switch to English UI";
    link.style.cssText = "color:#edf2f7;text-decoration:none;font-size:12px;font-weight:600;padding:1px 7px;border-radius:999px;border:1px solid rgba(255,255,255,0.24);margin-left:2px";
    hostBar.appendChild(sep);
    hostBar.appendChild(link);
  };

  var isEn = new URLSearchParams(location.search).get("lang") === "en";
  if (!isEn) return;

  window.__CD_LANG_EN = true;
  if (document.documentElement) document.documentElement.lang = "en";

  window.DECK_DATA = {
    theme: "emerald",
    meta: {
      title: "Arelquay Retail FY26 Omnichannel Audit",
      badge: "FY2026 AUDIT",
      subtitle: "6 Business Units · 680 Stores & Dark-Stores · 42.8M Orders Reconciled Across Same-Store & Margin",
      kicker: "CINEVERITAS OMNICHANNEL COMMERCE FLAGSHIP · VOICEOVER & SUBTITLES"
    },
    cosmos: {
      emblem: "2026",
      l1Label: "Business Units",
      l2Label: "Regional Zones",
      leafLabel: "Direct Stores"
    },
    defaultSource: "Source: Arelquay Retail 100% Synthetic Benchmark Dataset (POS receipts, Mini-App orders, WMS dispatch logs & audited GL, FY2026 365 days).",

    ledgers: [
      { name: "POS & Mini-App Raw Order Lines", val: 42.8, unit: "M", pct: 100, note: "Full-year transaction stream across 680 stores and direct e-commerce" },
      { name: "WMS Fulfillment & Rider Telemetry", val: 31.9, unit: "M", pct: 75, note: "Covers 6 regional hubs and 142 instant-delivery dark-stores" },
      { name: "Deduplicated Verified Member IDs", val: 12.4, unit: "M", pct: 34, note: "Matched by phone & payment token, including 860k paid Black-Card VIPs" },
      { name: "SKU Master & Vendor Rebate Contracts", val: 186, unit: "k", pct: 14, note: "Batch-level COGS reconciled; Q4 tiered vendor rebates pending sign-off" }
    ],

    waterfall: [
      { name: "Raw Headline GMV", val: 6.84, desc: "Promo war-room gross bookings" },
      { name: "Scalper & Bot Wash", val: -0.42, desc: "Same-device high-frequency blocks" },
      { name: "Unpaid & Auto-Cancel", val: -0.79, desc: "Expired cart inventory holds" },
      { name: "24h Promo Returns", val: -0.46, desc: "Threshold-filler instant refunds" },
      { name: "Internal Transfers", val: -0.35, desc: "At-cost inter-hub stock moves" },
      { name: "Audited Net Revenue", val: 4.82, desc: "Sole recognized financial baseline" }
    ],

    blindspots: [
      { key: true, tag: "PENDING 01 · TIERED VENDOR REBATES", title: "$115M in Q4 Rebates Unsettled", desc: "Annual volume rebates from FMCG suppliers settle in Feb; current gross margin books the conservative floor." },
      { key: true, tag: "PENDING 02 · DEFERRED VIP MEMBERSHIP", title: "$85.1M Membership Fees Unamortized", desc: "860k Black-Card annual fees amortize over 12 months under accrual accounting—never booked upfront." },
      { key: true, tag: "PENDING 03 · WALK-IN ATTRIBUTION GAP", title: "14% Offline Tender Lacks Digital ID", desc: "Anonymous walk-in tap-to-pay receipts cannot be deterministically attributed to livestream campaigns." },
      { key: false, tag: "REDLINE A · SAME-STORE COHORT", title: "Exclude 190 New Stores from SSS", desc: "Same-Store Sales (SSS) strictly locks the 490 stores open prior to Jan 2025, isolating new-store expansion." },
      { key: false, tag: "REDLINE B · PERCENTILE MANDATE", title: "Pair Store & SLA Means with P50/P90", desc: "Flagship CBD stores skew arithmetic averages; every regional benchmark pairs means with medians and P90 tails." },
      { key: false, tag: "REDLINE C · NET MARGIN ACCOUNTABILITY", title: "Deduct All Vouchers & Traffic Subsidies", desc: "Free-shipping coupons, influencer commissions, and promo subsidies deduct directly from regional net margin." }
    ],

    months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
    revTotal: [0.34, 0.31, 0.35, 0.36, 0.39, 0.49, 0.38, 0.39, 0.41, 0.43, 0.54, 0.43],
    revSameStore: [0.32, 0.29, 0.31, 0.30, 0.31, 0.35, 0.29, 0.29, 0.30, 0.30, 0.34, 0.30],
    revNewStore: [0.02, 0.02, 0.04, 0.06, 0.08, 0.14, 0.09, 0.10, 0.11, 0.13, 0.20, 0.13],

    profitDelta: [
      { name: "190 New Store Openings", sub: "East & South Metro Expansion", delta: 38.0 },
      { name: "Private-Label Margin Mix", sub: "Bakery & Fresh Ready-Meals at 28%", delta: 29.5 },
      { name: "AI Auto-Replenishment Waste Cut", sub: "Daily Fresh Spoilage -1.8pp", delta: 11.5 },
      { name: "490 Legacy Store Traffic Dip", sub: "Same-Store Footfall -6.2% YoY", delta: -16.5 },
      { name: "Livestream & Delivery Subsidies", sub: "Free-Shipping & Paid Traffic Burn", delta: -39.0 },
      { name: "42 Cash-Negative Tail Stores", sub: "3 Consecutive Quarters < 0 OCF", delta: -14.2 }
    ],

    fulfillSpans: [
      { name: "East Kunshan Smart Hub", badge: "P90 42m", low: 24, high: 42, lowTag: "P50", highTag: "P90(m)" },
      { name: "South Dongguan Hub", badge: "P90 49m", low: 27, high: 49, lowTag: "P50", highTag: "P90(m)" },
      { name: "Central Wuhan Hub", badge: "P90 68m", low: 32, high: 68, lowTag: "P50", highTag: "P90(m)" },
      { name: "North Metro Dark-Pods", badge: "P90 118m", low: 39, high: 118, lowTag: "P50", highTag: "P90(m)" },
      { name: "Southwest Cold-Chain", badge: "P90 142m", low: 44, high: 142, lowTag: "P50", highTag: "P90(m)" }
    ],

    channelSlices: [
      { label: "In-Store POS & Pickup", value: 2.36, color: "#2DD48F", hint: "Net Margin 24.8%" },
      { label: "Direct App Instant Delivery", value: 1.28, color: "#5EAEFD", hint: "Net Margin 16.2%" },
      { label: "3P Aggregator Marketplaces", value: 0.79, color: "#F7B249", hint: "Net Margin 4.1%" },
      { label: "Influencer Livestream Commerce", value: 0.39, color: "#FF6B63", hint: "31.5% Return Rate" }
    ],

    boardFaq: [
      { tag: "CAPEX · SLOW STORE ROLLOUT", col: "warn", q: "Q01 · Should we open another 200 stores in FY2027?", ans: "Halt aggressive expansion. While 190 new stores added $1.12B net revenue, legacy SSS slipped to 0.94× and payback stretched to 23 months. Cap FY27 openings at 50 prime sites." },
      { tag: "SUBSIDIES · CUT 3P BURN", col: "bad", q: "Q02 · Can we cut marketplace & livestream promo subsidies?", ans: "Immediately cut low-retention couponing. Livestream flash sales hit a 31.5% return rate and 9.4% 60-day retention; halt external influencer slots with ROI < 1.2." },
      { tag: "LOYALTY · TRUE PROFIT MOAT", col: "acc", q: "Q03 · Is the paid Black-Card membership truly accretive?", ans: "Our healthiest profit engine. Top Black-Card households (3.8% of members) generate 49.2% of net margin, ordering 18.6× annually with a 76% renewal rate." },
      { tag: "DARK-STORES · FIX SLA TAILS", col: "bad", q: "Q04 · Why do North & Southwest instant delivery lose money?", ans: "Peak-hour SLA penalties. Dinner-rush P90 delivery spikes to 118–142m, triggering automatic late-delivery vouchers that wipe out 64% of local gross margin." },
      { tag: "AI OPS · SCALE PROVEN PILOT", col: "acc", q: "Q05 · Did the 120-store AI fresh replenishment pilot pay off?", ans: "Verified via matched twin-store controls: daily fresh spoilage fell from 4.9% to 3.1% (-1.8pp) and stockouts dropped 4.2pp, saving $11.5M net." },
      { tag: "INCENTIVES · PAY ON NET PROFIT", col: "blue", q: "Q06 · How are regional GM & store manager bonuses changing?", ans: "Retire raw GMV rankings. Starting Q1, bonuses weight Audited Net Margin (50%) + Same-Store Repeat Rate (30%) + P90 SLA Compliance (20%)." }
    ],

    nineFacts: [
      { no: "01", big: "29.5%", col: "bad", title: "Nearly 30% of Headline GMV Never Became Revenue", desc: "Stripping unpaid holds, 24h returns, bot wash, and transfers cuts $6.84B GMV to $4.82B net revenue." },
      { no: "02", big: "0.94×", col: "warn", title: "490 Legacy Stores Contracted Slightly on Same-Store Basis", desc: "Headline +34.6% growth came from 190 new stores; legacy store footfall dipped 6.2% YoY." },
      { no: "03", big: "-$39M", col: "bad", title: "Paid Traffic & Shipping Subsidies Ate 58% of New Margin", desc: "Of $67.5M incremental margin from new stores & private label, $39M burned on low-retention promos." },
      { no: "04", big: "3.8%", col: "acc", title: "Under 4% of Members Drive Nearly Half of Net Margin", desc: "470k multi-category Black-Card households out of 12.4M sign-ups deliver 49.2% of net profit." },
      { no: "05", big: "142m", col: "bad", title: "Healthy 38m Mean Delivery Hides Dinner-Rush Meltdowns", desc: "Median delivery is 31m, yet Southwest & North P90 hits 118–142m, triggering heavy SLA refunds." },
      { no: "06", big: "31.5%", col: "warn", title: "Nearly 1 in 3 Influencer Livestream Orders Is Returned", desc: "Impulse bundle splitting spikes reverse logistics, leaving livestream net margin at -2.3%." },
      { no: "07", big: "#1 → #12", col: "warn", title: "Top GMV Growth Zone Ranks Dead Last in Net Margin", desc: "Southwest Core hit 2.18× GMV via heavy subsidies, yet posted a 3.8% net margin and 32m payback." },
      { no: "08", big: "-1.8pp", col: "acc", title: "AI Auto-Replenishment Proved Deterministic Waste Cuts", desc: "Across 120 stores, fresh spoilage dropped 1.8pp vs. matched controls, adding $11.5M net profit." },
      { no: "09", big: "42 Stores", col: "bad", title: "6% Cash-Bleeding Tail Stores Drag Profit by $14.2M", desc: "42 poorly sited stores posted negative operating cash flow for 3 straight quarters." }
    ],

    milestones: [
      { date: "2027.03", label: "Close/Restructure 42 Tail Stores & Switch Comp", pos: 18 },
      { date: "2027.06", label: "Scale AI Replenishment to 400 Stores & Fix SLA", pos: 54 },
      { date: "2027.09", label: "Restore 490 Legacy Same-Store Sales to 1.05×", pos: 88 }
    ],

    actions: [
      { code: "ACTION 01", title: "Exit 42 Cash-Negative Tail Stores", desc: "Renegotiate leases >22% rent-to-sales or close chronically negative stores in Q1.", out: "Save $11M Annualized" },
      { code: "ACTION 02", title: "Cut Unprofitable Livestream Slots", desc: "Halt negative-margin external streams; redirect $20M into Black-Card VIP onboarding & CRM.", out: "1.3M Black-Card VIPs" },
      { code: "ACTION 03", title: "Cap Peak-Hour P90 Delivery <= 65m", desc: "Re-engineer wave picking and dedicated rider pools in North & Southwest dark-stores.", out: "Late Refunds -70%" },
      { code: "ACTION 04", title: "Scale AI Replenishment to 400 Stores", desc: "Roll out proven fresh-spoilage forecasting across core supermarkets with regional SOP ownership.", out: "Spoilage < 3.2%" }
    ]
  };

  window.DECK_EXTRA = {
    hierarchy: [
      {
        name: "East Flagship Zone",
        weight: 210,
        headline: "210 Stores · $1.64B Net Revenue",
        detail: "8 Metro Divisions · 20 District Grids · 19.6% Net Margin",
        children: [
          {
            name: "Shanghai Metro Core",
            weight: 38,
            children: [
              { name: "Lujiazui Flagships", weight: 14 },
              { name: "Xuhui Riverfront", weight: 13 },
              { name: "Hongqiao Hub Stores", weight: 11 }
            ]
          },
          {
            name: "South Jiangsu Plazas",
            weight: 32,
            children: [
              { name: "Suzhou Industrial Park", weight: 12 },
              { name: "Wuxi Taihu Plazas", weight: 11 },
              { name: "Changzhou Metro Stores", weight: 9 }
            ]
          },
          {
            name: "Hangzhou Bay Lifestyle",
            weight: 29,
            children: [
              { name: "Qianjiang CBD Stores", weight: 11 },
              { name: "Future Tech Cloud Pods", weight: 10 },
              { name: "West Lake Boutiques", weight: 8 }
            ]
          },
          {
            name: "Nanjing Central District",
            weight: 25,
            children: [
              { name: "Xinjiekou Core Mall", weight: 14 },
              { name: "Hexi New Town Plazas", weight: 11 }
            ]
          },
          {
            name: "Ningbo Harbor Cluster",
            weight: 24,
            children: [
              { name: "Yinzhou Flagship Grid", weight: 13 },
              { name: "Beilun Port Fresh Hub", weight: 11 }
            ]
          },
          {
            name: "Anhui Hefei Growth",
            weight: 23,
            children: [
              { name: "Civic Center Flagships", weight: 13 },
              { name: "Binhu Lakefront Stores", weight: 10 }
            ]
          },
          {
            name: "South Zhejiang Coast",
            weight: 20,
            children: [
              { name: "Wenzhou Marina Stores", weight: 11 },
              { name: "Taizhou Bay Direct", weight: 9 }
            ]
          },
          {
            name: "Jiangxi Riverfront",
            weight: 19,
            children: [
              { name: "Honggutan Central", weight: 7 },
              { name: "Ganjiang Fresh Pods", weight: 6 },
              { name: "Jiujiang Port Stores", weight: 6 }
            ]
          }
        ]
      },
      {
        name: "South Instant Retail",
        weight: 155,
        headline: "155 Stores/Pods · $1.12B Net Revenue",
        detail: "7 Metro Divisions · 16 Dark-Store Grids · 17.4% Net Margin",
        children: [
          {
            name: "Shenzhen Tech Cluster",
            weight: 32,
            children: [
              { name: "Nanshan Hi-Tech Pods", weight: 12 },
              { name: "Futian CBD Express", weight: 11 },
              { name: "Qianhai Cloud Marts", weight: 9 }
            ]
          },
          {
            name: "Guangzhou Metro Core",
            weight: 28,
            children: [
              { name: "Tianhe CBD Flagships", weight: 11 },
              { name: "Panyu Lifestyle Plazas", weight: 9 },
              { name: "Yuexiu Heritage Pods", weight: 8 }
            ]
          },
          {
            name: "West Pearl River Hubs",
            weight: 24,
            children: [
              { name: "Foshan Lakefront Grid", weight: 13 },
              { name: "Zhuhai Marina Stores", weight: 11 }
            ]
          },
          {
            name: "Dongguan-Huizhou Grid",
            weight: 24,
            children: [
              { name: "Songshan Lake Pods", weight: 13 },
              { name: "Central Bay Direct", weight: 11 }
            ]
          },
          {
            name: "Xiamen Coastal Grid",
            weight: 20,
            children: [
              { name: "Island Express Pods", weight: 11 },
              { name: "Quanzhou Bay Stores", weight: 9 }
            ]
          },
          {
            name: "Fuzhou Strait Metro",
            weight: 14,
            children: [
              { name: "Gulou Central Plazas", weight: 8 },
              { name: "Minjiang North Pods", weight: 6 }
            ]
          },
          {
            name: "Hainan Island Select",
            weight: 13,
            children: [
              { name: "Haikou Harbor Direct", weight: 7 },
              { name: "Sanya Resort Pods", weight: 6 }
            ]
          }
        ]
      },
      {
        name: "Direct Digital Mall",
        weight: 95,
        headline: "App + Mini-App · $0.86B Net Revenue",
        detail: "6 Digital Divisions · 14 Cloud Hubs · 76% VIP Renewal",
        children: [
          {
            name: "Black-Card VIP Hub",
            weight: 22,
            children: [
              { name: "Auto-Refill Concierge", weight: 8 },
              { name: "Premier Family Desk", weight: 8 },
              { name: "Rewards & Perks Pool", weight: 6 }
            ]
          },
          {
            name: "Next-Day Cloud Mart",
            weight: 18,
            children: [
              { name: "East Automated Depot", weight: 10 },
              { name: "South Cold-Chain Hub", weight: 8 }
            ]
          },
          {
            name: "Farm-to-Door Cold Grid",
            weight: 16,
            children: [
              { name: "Orchard Direct Line", weight: 9 },
              { name: "Overnight Air-Fresh", weight: 7 }
            ]
          },
          {
            name: "Private CRM Advisors",
            weight: 15,
            children: [
              { name: "Neighborhood Group-Buy", weight: 8 },
              { name: "Evening Fresh Flash", weight: 7 }
            ]
          },
          {
            name: "Weekly Pantry Box",
            weight: 13,
            children: [
              { name: "Morning Dairy & Bakery", weight: 7 },
              { name: "Organic Baby Selection", weight: 6 }
            ]
          },
          {
            name: "Corporate Pantry Desk",
            weight: 11,
            children: [
              { name: "Campus Breakroom Line", weight: 4 },
              { name: "Seasonal Gift Vouchers", weight: 4 },
              { name: "Digital Card Clearing", weight: 3 }
            ]
          }
        ]
      },
      {
        name: "North Warehouse Club",
        weight: 98,
        headline: "98 Stores · $0.58B Net Revenue",
        detail: "6 Metro Divisions · 14 Club Grids · Slow P90 SLA",
        children: [
          {
            name: "Beijing East Clubs",
            weight: 22,
            children: [
              { name: "Chaoyang Club Stores", weight: 8 },
              { name: "Yizhuang Tech Depot", weight: 7 },
              { name: "Tongzhou Canal Hub", weight: 7 }
            ]
          },
          {
            name: "Beijing Northwest Tech",
            weight: 20,
            children: [
              { name: "Haidian Campus Pods", weight: 11 },
              { name: "Science Park Clubs", weight: 9 }
            ]
          },
          {
            name: "Tianjin Harbor Clubs",
            weight: 16,
            children: [
              { name: "Downtown Club Plaza", weight: 9 },
              { name: "Binhai Port Cold-Hub", weight: 7 }
            ]
          },
          {
            name: "Qingdao Bay Clubs",
            weight: 15,
            children: [
              { name: "Laoshan Marina Club", weight: 8 },
              { name: "West Coast Bonded", weight: 7 }
            ]
          },
          {
            name: "Jinan Central Metro",
            weight: 13,
            children: [
              { name: "Olympic Center Club", weight: 7 },
              { name: "Hi-Tech Park Stores", weight: 6 }
            ]
          },
          {
            name: "Hebei Metro Corridor",
            weight: 12,
            children: [
              { name: "Yuhua Central Club", weight: 4 },
              { name: "Airport Cold Depot", weight: 4 },
              { name: "New Area Direct Pod", weight: 4 }
            ]
          }
        ]
      },
      {
        name: "Southwest Lifestyle",
        weight: 82,
        headline: "82 Stores · $0.41B Net Revenue",
        detail: "5 Metro Divisions · 11 District Hubs · Heavy Promo Burn",
        children: [
          {
            name: "Chengdu Hi-Tech Core",
            weight: 22,
            children: [
              { name: "Financial City Plazas", weight: 8 },
              { name: "Tianfu New District", weight: 7 },
              { name: "Central Taikoo Boutique", weight: 7 }
            ]
          },
          {
            name: "Chengdu West Living",
            weight: 16,
            children: [
              { name: "Jinsha Heritage Plazas", weight: 9 },
              { name: "West Park Dark-Pods", weight: 7 }
            ]
          },
          {
            name: "Chongqing Riverside",
            weight: 20,
            children: [
              { name: "Jiangbei CBD Flagships", weight: 11 },
              { name: "Yuzhong Peninsula Pods", weight: 9 }
            ]
          },
          {
            name: "Kunming Lake Metro",
            weight: 14,
            children: [
              { name: "Dianchi Lakefront", weight: 8 },
              { name: "Highland Flora Depot", weight: 6 }
            ]
          },
          {
            name: "Guiyang Metro Hub",
            weight: 10,
            children: [
              { name: "Guanshanhu Central", weight: 6 },
              { name: "Riverbank Community", weight: 4 }
            ]
          }
        ]
      },
      {
        name: "Private Label & Global",
        weight: 40,
        headline: "40 Boutiques · $0.21B Net Revenue",
        detail: "4 Craft Divisions · 9 Studio Lines · 34.2% Gross Margin",
        children: [
          {
            name: "Stellar Fresh Kitchen",
            weight: 13,
            children: [
              { name: "Artisan Sourdough Line", weight: 5 },
              { name: "Sous-Vide Deli Kitchen", weight: 4 },
              { name: "Seasonal Salad Studio", weight: 4 }
            ]
          },
          {
            name: "Organic Dairy & Pastry",
            weight: 13,
            children: [
              { name: "Pasture Fresh Dairy", weight: 7 },
              { name: "Patisserie R&D Bar", weight: 6 }
            ]
          },
          {
            name: "Bonded Direct-Mail Hub",
            weight: 8,
            children: [
              { name: "European Cellar Vault", weight: 4 },
              { name: "Oceania Wellness Pavilion", weight: 4 }
            ]
          },
          {
            name: "Port Tasting Counters",
            weight: 6,
            children: [
              { name: "Beauty & Aroma Counter", weight: 3 },
              { name: "Single-Origin Roastery", weight: 3 }
            ]
          }
        ]
      }
    ],
    provincial12: [
      ["Southwest Core", 2.18, 3.8, 3.1, 2.2, 32],
      ["Anhui Growth Zone", 1.92, 11.4, 3.4, 3.1, 20],
      ["Bay Area Cluster", 1.74, 18.2, 5.8, 5.4, 13],
      ["East Metro Core", 1.65, 20.4, 6.4, 6.0, 11],
      ["Zhejiang Lifestyle", 1.58, 18.9, 5.5, 5.1, 12],
      ["Highland Expansion", 1.54, 5.2, 2.6, 2.0, 29],
      ["Coastal South Zone", 1.41, 15.6, 4.3, 4.0, 15],
      ["Central Hub Zone", 1.33, 13.8, 3.9, 3.6, 17],
      ["Peninsula Club Zone", 1.22, 12.1, 3.5, 3.2, 19],
      ["North Capital Metro", 1.14, 8.6, 4.7, 3.1, 25],
      ["Northwest Metro", 1.06, 9.4, 2.9, 2.7, 24],
      ["Northeast Turnaround", 0.84, 6.1, 2.3, 2.1, 34]
    ]
  };

  window.VOICE_TIMELINE = {
    "home": [
      { cue: "Omnichannel constellation overview", text: "Welcome to the Arelquay Retail FY26 margin audit. Today we look inside 680 stores and 12.4M member records to separate headline GMV noise from real net profit.", segs: ["Welcome to the Arelquay Retail FY26 margin audit", "Today we look inside 680 stores and 12.4M member records to separate", "headline GMV noise from real net profit"], ends: [0.323, 0.801, 1.0], audio: "assets/audio/en/home-1.mp3", dur: 14.18, hold: 9500 },
      { cue: "Spotlight East Flagship Zone", text: "Let's zoom into East Flagship Zone first—210 direct stores generating $1.64B in audited net revenue at a 19.6% net margin.", segs: ["Let's zoom", "into East Flagship Zone first—210 direct stores generating $1.64B", "in audited net revenue at a 19.6% net margin"], ends: [0.063, 0.578, 1.0], audio: "assets/audio/en/home-2.mp3", dur: 11.38, hold: 8000 },
      { cue: "Spotlight Direct Digital Mall", text: "Over in Direct Digital Mall, 860,000 Black-Card households renew at 76%, helping offset heavy return drag from external livestreams.", segs: ["Over in Direct Digital Mall", "860,000 Black-Card households renew at 76%", "helping offset heavy return drag from external livestreams"], ends: [0.216, 0.616, 1.0], audio: "assets/audio/en/home-3.mp3", dur: 11.04, hold: 8000 },
      { cue: "Return to global orbit", text: "Pulling back to the full constellation shows wide margin dispersion across our six units. Let's start by locking our accounting baseline.", segs: ["Pulling back to the full constellation shows wide margin dispersion", "across our six units", "Let's start by locking our accounting baseline"], ends: [0.472, 0.639, 1.0], audio: "assets/audio/en/home-4.mp3", dur: 9.24, hold: 6500 },
    ],
    "scope": [
      { cue: "42.8M reconciled order lines", text: "Every number in this review rests on 42.8M raw order lines captured across all 365 days of fiscal 2026.", segs: ["Every number in this review rests on 42.8M raw order lines captured", "across all 365 days of fiscal 2026"], ends: [0.608, 1.0], audio: "assets/audio/en/scope-1.mp3", dur: 10.68, hold: 7000 },
      { cue: "Four-ledger cross-check", text: "We cross-reconciled store POS receipts, Mini-App checkouts, WMS courier timestamps, and 186,000 batch COGS and rebate contracts.", segs: ["We cross-reconciled store POS receipts, Mini-App checkouts", "WMS courier timestamps, and 186,000 batch COGS and rebate contracts"], ends: [0.382, 1.0], audio: "assets/audio/en/scope-2.mp3", dur: 11.06, hold: 8000 },
    ],
    "waterfall": [
      { cue: "$6.84B war-room GMV", text: "War-room dashboards celebrated $6.84B in raw GMV—yet nearly 30% of that volume never became banked revenue.", segs: ["War-room dashboards celebrated $6.84B in raw GMV—yet nearly 30% of", "that volume never became banked revenue"], ends: [0.734, 1.0], audio: "assets/audio/en/waterfall-1.mp3", dur: 9.96, hold: 6500 },
      { cue: "Four non-revenue deductions", text: "Once we strip $0.42B in bot wash, $0.79B in unpaid cart holds, $0.46B in 24h promo returns, and $0.35B in internal stock transfers...", segs: ["Once we strip $0.42B in bot wash, $0.79B in unpaid cart holds", "$0.46B in 24h promo returns", "and $0.35B in internal stock transfers.."], ends: [0.434, 0.712, 1.0], audio: "assets/audio/en/waterfall-2.mp3", dur: 16.27, hold: 8000 },
      { cue: "$4.82B audited net revenue", text: "Audited net revenue lands at $4.82B—our single clean denominator for every margin benchmark ahead.", segs: ["Audited net revenue lands at $4.82B—our single clean denominator", "for every margin benchmark ahead"], ends: [0.7, 1.0], audio: "assets/audio/en/waterfall-3.mp3", dur: 9.74, hold: 7500 },
    ],
    "blindspots": [
      { cue: "Three timing cutoffs", text: "Before reading growth trends, note three timing cutoffs: $115M in unsigned Q4 vendor rebates, deferred VIP fees, and 14% unattributed cash walk-ins.", segs: ["Before reading growth trends, note three timing cutoffs", "$115M in unsigned Q4 vendor rebates, deferred VIP fees", "and 14% unattributed cash walk-ins"], ends: [0.253, 0.713, 1.0], audio: "assets/audio/en/blindspots-1.mp3", dur: 13.54, hold: 7500 },
      { cue: "Three statistical red-lines", text: "We also enforce three hard rules: strict same-store cohorts, P90 tail reporting on delivery, and full deduction of traffic subsidies from zone margin.", segs: ["We also enforce three hard rules, strict same-store cohorts", "P90 tail reporting on delivery", "and full deduction of traffic subsidies from zone margin"], ends: [0.349, 0.639, 1.0], audio: "assets/audio/en/blindspots-2.mp3", dur: 9.94, hold: 7500 },
    ],
    "ch-growth": [
      { cue: "Chapter 1 transition", text: "Chapter One—separating aggressive new-store openings from the true health of our 490 legacy locations.", segs: ["Chapter One—separating aggressive new-store openings from the true", "health of our 490 legacy locations"], ends: [0.619, 1.0], audio: "assets/audio/en/ch-growth-1.mp3", dur: 7.9, hold: 5200 },
    ],
    "trend-gmv": [
      { cue: "Headline 12-month revenue curve", text: "At the top line, net revenue climbed 34.6% year over year, lifted by strong June and November promotional peaks.", segs: ["At the top line, net revenue climbed 34.6% year over year", "lifted by strong June and November promotional peaks"], ends: [0.594, 1.0], audio: "assets/audio/en/trend-gmv-1.mp3", dur: 8.95, hold: 6500 },
      { cue: "Split 490 legacy vs 190 new stores", text: "Splitting the cohorts tells a different story: 490 mature stores contracted to 0.94× same-store sales, slipping 6.2% in December.", segs: ["Splitting the cohorts tells a different story", "490 mature stores contracted to 0.94× same-store sales", "slipping 6.2% in December"], ends: [0.275, 0.727, 1.0], audio: "assets/audio/en/trend-gmv-2.mp3", dur: 11.71, hold: 8000 },
      { cue: "23-month new store payback", text: "More than 100% of net growth came from opening 190 new stores—whose average capex payback has stretched to 23 months.", segs: ["More than 100% of net growth came from opening 190 new stores—whose", "average capex payback has stretched to 23 months"], ends: [0.608, 1.0], audio: "assets/audio/en/trend-gmv-3.mp3", dur: 8.93, hold: 7500 },
    ],
    "cohort-bars": [
      { cue: "Store productivity vs breakeven", text: "Looking at unit yield, new Tier-2 and Tier-3 stores average $2.4k/sqm a month—below our $3.0k/sqm breakeven floor.", segs: ["Looking at unit yield", "new Tier-2 and Tier-3 stores average $2.4k/sqm a month—below our $", "3.0k/sqm breakeven floor"], ends: [0.158, 0.743, 1.0], audio: "assets/audio/en/cohort-bars-1.mp3", dur: 12.82, hold: 7000 },
      { cue: "Morph to 60-day unsubsidized retention", text: "Morphing the chart to Day-60 post-promo retention: direct App buyers hold at 44%, while influencer livestream buyers collapse to 9.4%.", segs: ["Morphing the chart to Day-60 post-promo retention", "direct App buyers hold at 44%", "while influencer livestream buyers collapse to 9.4%"], ends: [0.324, 0.584, 1.0], audio: "assets/audio/en/cohort-bars-2.mp3", dur: 11.28, hold: 8000 },
      { cue: "Subsidy reallocation takeaway", text: "Subsidized flash-sale traffic evaporates the moment coupons stop; acquisition spend has to shift back to Black-Card cohorts.", segs: ["Subsidized flash-sale traffic evaporates the moment coupons stop", "acquisition spend has to shift back to Black-Card cohorts"], ends: [0.576, 1.0], audio: "assets/audio/en/cohort-bars-3.mp3", dur: 8.57, hold: 7000 },
    ],
    "profit-diverge": [
      { cue: "+$79M operational margin gains", text: "On our margin bridge, private-label expansion, new stores, and AI fresh replenishment worked hard to add $79M in gross profit.", segs: ["On our margin bridge, private-label expansion, new stores", "and AI fresh replenishment worked hard to add $79M in gross profit"], ends: [0.443, 1.0], audio: "assets/audio/en/profit-diverge-1.mp3", dur: 9.6, hold: 7000 },
      { cue: "-$69.7M front-end margin bleed", text: "Yet $39M in paid traffic subsidies and $14.2M lost across 42 bleeding tail stores wiped out 88% of those operational gains.", segs: ["Yet $39M in paid traffic subsidies and $14.2M lost", "across 42 bleeding tail stores wiped out 88% of those operational", "gains"], ends: [0.453, 0.978, 1.0], audio: "assets/audio/en/profit-diverge-2.mp3", dur: 11.86, hold: 7500 },
    ],
    "ch-funnel": [
      { cue: "Chapter 2 transition", text: "Chapter Two—drilling through 12.4M member accounts and exposing dinner-rush P90 delivery meltdowns.", segs: ["Chapter Two—drilling through 12.4M member accounts and exposing", "dinner-rush P90 delivery meltdowns"], ends: [0.639, 1.0], audio: "assets/audio/en/ch-funnel-1.mp3", dur: 8.45, hold: 5200 },
    ],
    "member-cloud": [
      { cue: "3,600 member particles", text: "These 3,600 particles map all 12.4M deduplicated registered members to scale.", segs: ["These 3,600 particles map all 12.4M deduplicated registered members", "to scale"], ends: [0.898, 1.0], audio: "assets/audio/en/member-cloud-1.mp3", dur: 6.91, hold: 6500 },
      { cue: "5.24M active paying members", text: "Filter to customers who actually paid for an order this year and only 42.3% remain—over 7M sign-ups went dormant after claiming welcome freebies.", segs: ["Filter to customers who actually paid for an order this year and", "only 42.3% remain—over 7M sign-ups went dormant after claiming", "welcome freebies"], ends: [0.379, 0.916, 1.0], audio: "assets/audio/en/member-cloud-2.mp3", dur: 10.66, hold: 7500 },
      { cue: "2.10M cross-category repeaters", text: "Filter again for quarterly cross-category repeaters across produce and private label, and we narrow to 2.1M members, or 16.9%.", segs: ["Filter again for quarterly cross-category repeaters", "across produce and private label, and we narrow to 2.1M members", "or 16.9%"], ends: [0.346, 0.806, 1.0], audio: "assets/audio/en/member-cloud-3.mp3", dur: 10.85, hold: 7500 },
      { cue: "470k Black-Card core", text: "At the center sit 470,000 Black-Card households—just 3.8% of accounts, yet they generate 49.2% of company-wide net margin.", segs: ["At the center sit 470,000 Black-Card households—just 3.8% of", "accounts", "yet they generate 49.2% of company-wide net margin"], ends: [0.489, 0.533, 1.0], audio: "assets/audio/en/member-cloud-4.mp3", dur: 10.32, hold: 8000 },
    ],
    "fulfill-span": [
      { cue: "Mean vs P50-to-P90 delivery span", text: "Turning to instant-retail fulfillment: a blended 38-minute national average makes every hub look comfortably inside our 60-minute promise.", segs: ["Turning to instant-retail fulfillment", "a blended 38-minute national average makes every hub look", "comfortably inside our 60-minute promise"], ends: [0.227, 0.705, 1.0], audio: "assets/audio/en/fulfill-span-1.mp3", dur: 9.82, hold: 7000 },
      { cue: "3.4x regional P90 gap", text: "Plotting P50 to P90 exposes the bottleneck—East Kunshan holds P90 at 42 minutes, while Southwest dinner-rush tails spike to 142 minutes.", segs: ["Plotting P50 to P90 exposes the bottleneck—East Kunshan holds P90", "at 42 minutes", "while Southwest dinner-rush tails spike to 142 minutes"], ends: [0.486, 0.63, 1.0], audio: "assets/audio/en/fulfill-span-2.mp3", dur: 11.69, hold: 8000 },
      { cue: "Late-delivery voucher bleed", text: "Those slowest 10% of orders triggered automatic late-delivery vouchers that erased 64% of local instant-retail margin.", segs: ["Those slowest 10% of orders triggered automatic late-delivery", "vouchers that erased 64% of local instant-retail margin"], ends: [0.525, 1.0], audio: "assets/audio/en/fulfill-span-3.mp3", dur: 9.05, hold: 7000 },
    ],
    "channel-mix": [
      { cue: "75.5% owned channel revenue share", text: "Across channels, owned stores and our direct Mini-App drive 75.5% of audited net revenue and over 90% of operating profit.", segs: ["Across channels", "owned stores and our direct Mini-App drive 75.5% of audited net", "revenue and over 90% of operating profit"], ends: [0.091, 0.633, 1.0], audio: "assets/audio/en/channel-mix-1.mp3", dur: 10.94, hold: 7000 },
      { cue: "90-day repeat and return stack", text: "The stacked outcome bars show why: members paired with private CRM advisors hit 74.2% 90-day repeat with just a 1.9% return rate.", segs: ["The stacked outcome bars show why, members paired", "with private CRM advisors hit 74.2% 90-day repeat", "with just a 1.9% return rate"], ends: [0.231, 0.738, 1.0], audio: "assets/audio/en/channel-mix-2.mp3", dur: 11.76, hold: 8000 },
      { cue: "31.5% livestream return drag", text: "Public influencer livestreams suffer a 31.5% return rate—nearly one in three orders comes back, turning unit margin negative.", segs: ["Public influencer livestreams suffer a 31.5% return rate—nearly one", "in three orders comes back", "turning unit margin negative"], ends: [0.623, 0.788, 1.0], audio: "assets/audio/en/channel-mix-3.mp3", dur: 10.1, hold: 7500 },
    ],
    "ch-org": [
      { cue: "Chapter 3 transition", text: "Chapter Three—re-ranking all 12 operating zones across four financial lenses and answering six direct board questions.", segs: ["Chapter Three—re-ranking all 12 operating zones", "across four financial lenses and answering six direct board", "questions"], ends: [0.478, 0.942, 1.0], audio: "assets/audio/en/ch-org-1.mp3", dur: 8.74, hold: 5200 },
    ],
    "region-shuffle": [
      { cue: "Lens 1 GMV growth multiple", text: "Under Lens One's legacy GMV growth ranking, subsidy-heavy Southwest Core sits #1 at 2.18×, while East Metro ranks fourth.", segs: ["Under Lens One's legacy GMV growth ranking", "subsidy-heavy Southwest Core sits #1 at 2.18×", "while East Metro ranks fourth"], ends: [0.4, 0.815, 1.0], audio: "assets/audio/en/region-shuffle-1.mp3", dur: 9.58, hold: 7500 },
      { cue: "Lens 2 subsidy-deducted net margin", text: "Switch to Lens Two—subsidy-deducted net margin—and the board flips: East Metro leads at 20.4%, while Southwest drops to dead last at 3.8%.", segs: ["Switch to Lens Two—subsidy-deducted net margin—and the board flips", "East Metro leads at 20.4%", "while Southwest drops to dead last at 3.8%"], ends: [0.401, 0.667, 1.0], audio: "assets/audio/en/region-shuffle-2.mp3", dur: 11.35, hold: 7500 },
      { cue: "Lens 3 store mean vs median tick", text: "Lens Three overlays white median ticks on store yield: North Capital's $4.7k/sqm average masks a weak $3.1k/sqm median.", segs: ["Lens Three overlays white median ticks on store yield", "North Capital's $4.7k/sqm average masks a weak $3.1k/sqm median"], ends: [0.329, 1.0], audio: "assets/audio/en/region-shuffle-3.mp3", dur: 12.98, hold: 7500 },
      { cue: "Lens 4 capex payback months", text: "Lens Four sorts by capex payback: East and Bay Area pay back in roughly 12 months, whereas Southwest and Northeast exceed 32 months.", segs: ["Lens Four sorts by capex payback", "East and Bay Area pay back in roughly 12 months", "whereas Southwest and Northeast exceed 32 months"], ends: [0.235, 0.647, 1.0], audio: "assets/audio/en/region-shuffle-4.mp3", dur: 9.96, hold: 8000 },
    ],
    "board-faq": [
      { cue: "Board FAQ 1 to 3", text: "On our six board decisions: cap FY27 openings at 50 prime Tier-1 sites, exit negative-margin livestream slots, and double down on Black-Card perks.", segs: ["On our six board decisions", "cap FY27 openings at 50 prime Tier-1 sites", "exit negative-margin livestream slots", "and double down on Black-Card perks"], ends: [0.162, 0.559, 0.814, 1.0], audio: "assets/audio/en/board-faq-1.mp3", dur: 11.57, hold: 8500 },
      { cue: "Board FAQ 4 to 6", text: "Consolidate cold-chain picking in North and Southwest before scaling volume, expand AI fresh replenishment to 400 stores, and tie regional bonuses strictly to net margin.", segs: ["Consolidate cold-chain picking in North and Southwest", "before scaling volume, expand AI fresh replenishment to 400 stores", "and tie regional bonuses strictly to net margin"], ends: [0.273, 0.706, 1.0], audio: "assets/audio/en/board-faq-2.mp3", dur: 13.01, hold: 8500 },
    ],
    "nine-facts": [
      { cue: "Nine audit truths row 1", text: "Distilling nine audit truths: nearly 30% of headline GMV was wash, mature stores dipped to 0.94×, and traffic subsidies ate most new gross profit.", segs: ["Distilling nine audit truths, nearly 30% of headline GMV was wash", "mature stores dipped to 0.94×", "and traffic subsidies ate most new gross profit"], ends: [0.479, 0.715, 1.0], audio: "assets/audio/en/nine-facts-1.mp3", dur: 13.22, hold: 7500 },
      { cue: "Nine audit truths row 2", text: "Just 3.8% of Black-Card households drive half our profit, 142-minute P90 tails bleed margin, and livestream returns hit 31.5%.", segs: ["Just 3.8% of Black-Card households drive half our profit", "142-minute P90 tails bleed margin, and livestream returns hit 31.5%"], ends: [0.378, 1.0], audio: "assets/audio/en/nine-facts-2.mp3", dur: 11.28, hold: 7500 },
      { cue: "Nine audit truths row 3", text: "Meanwhile, AI replenishment cut spoilage by 1.8pp across twin-store controls, and exiting 42 tail stores unlocks immediate cash flow.", segs: ["Meanwhile", "AI replenishment cut spoilage by 1.8pp across twin-store controls", "and exiting 42 tail stores unlocks immediate cash flow"], ends: [0.073, 0.584, 1.0], audio: "assets/audio/en/nine-facts-3.mp3", dur: 11.47, hold: 8000 },
    ],
    "action-plan": [
      { cue: "Q1 March 2027 gate", text: "Our FY27 turnaround sets three hard quarterly gates: by March, close or convert 42 cash-bleeding stores and shift promo budget to Black-Card onboarding.", segs: ["Our FY27 turnaround sets three hard quarterly gates, by March", "close or convert 42 cash-bleeding stores and shift promo budget to", "Black-Card onboarding"], ends: [0.45, 0.885, 1.0], audio: "assets/audio/en/action-plan-1.mp3", dur: 11.9, hold: 7000 },
      { cue: "Q2 June 2027 gate", text: "By June, bring North and Southwest rush-hour P90 delivery under 65 minutes and roll out AI replenishment across 400 core locations.", segs: ["By June", "bring North and Southwest rush-hour P90 delivery under 65 minutes", "and roll out AI replenishment", "across 400 core locations"], ends: [0.049, 0.584, 0.806, 1.0], audio: "assets/audio/en/action-plan-2.mp3", dur: 10.22, hold: 7500 },
      { cue: "Q3 September 2027 gate", text: "By September, restore legacy same-store sales above 1.05×—verified strictly through audited GL ledgers and raw WMS timestamps.", segs: ["By September", "restore legacy same-store sales above 1.05×—verified strictly", "through audited GL ledgers and raw WMS timestamps"], ends: [0.095, 0.577, 1.0], audio: "assets/audio/en/action-plan-3.mp3", dur: 11.69, hold: 7000 },
    ],
    "finale": [
      { cue: "Closing retail verdict", text: "Store openings and subsidies only rent temporary noise—same-store repeat and real net margin are what build enduring retail value. Thank you.", segs: ["Store openings and subsidies only rent temporary noise—same-store", "repeat and real net margin are what build enduring retail value", "Thank you"], ends: [0.493, 0.947, 1.0], audio: "assets/audio/en/finale-1.mp3", dur: 9.67, hold: 7500 },
    ],
  };

  function setupEnglishDom() {
    document.title = window.DECK_DATA.meta.title;
    var hk = document.getElementById("cd-hotkeys");
    if (hk) {
      hk.innerHTML =
        "<span><kbd>→</kbd><kbd>Space</kbd> Next</span>" +
        "<span><kbd>←</kbd> Back</span>" +
        "<span><kbd>P</kbd> Auto-Play</span>" +
        "<span><kbd>M</kbd> Mute</span>" +
        "<span><kbd>C</kbd> Captions</span>" +
        "<span><kbd>F</kbd> Fullscreen</span>" +
        "<span><kbd>H</kbd> Clean HUD</span>";
    }
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setupEnglishDom);
  else setupEnglishDom();

  var D = window.DECK_DATA, X = window.DECK_EXTRA;
  var PALETTE = Animator.PALETTE, make = Animator.make, reveal = Animator.reveal, conceal = Animator.conceal, after = Animator.after, rollNumber = Animator.rollNumber;

  function ensureThemeTesterEn() {
    var stage = document.getElementById("cd-stage");
    if (!stage || document.getElementById("cd-theme-tester")) return;
    var themes = [
      { id: "emerald", hex: "#2DD48F", tip: "Emerald (Default)" },
      { id: "cobalt", hex: "#4BA3FF", tip: "Cobalt" },
      { id: "amber", hex: "#F7B249", tip: "Amber" },
      { id: "violet", hex: "#A794FF", tip: "Violet" },
      { id: "crimson", hex: "#FF6B63", tip: "Crimson" }
    ];
    var bar = make("div", "", "<span>Theme</span>");
    bar.id = "cd-theme-tester";
    themes.forEach(function (t, i) {
      var btn = make("button", i === 0 ? "is-active" : "");
      btn.type = "button"; btn.title = t.tip; btn.style.background = t.hex;
      btn.addEventListener("click", function (ev) {
        ev.stopPropagation();
        D.theme = t.id; stage.setAttribute("data-theme", t.id); Animator.syncThemeTokens();
        if (window.OrbitalStage && OrbitalStage.setMode) {
          OrbitalStage.setMode(stage.getAttribute("data-slide") === "home" ? "home" : stage.getAttribute("data-slide") === "finale" ? "finale" : "dim");
        }
        Array.from(bar.querySelectorAll("button")).forEach(function (b) { b.classList.toggle("is-active", b === btn); });
      });
      bar.appendChild(btn);
    });
    window.__mountLangToggle(bar, true);
    stage.appendChild(bar);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ensureThemeTesterEn);
  else ensureThemeTesterEn();

  /* 01. Home */
  SlideComposer.register({
    id: "home", section: "Overview", label: "Omnichannel Orbit", backdrop: "home", holds: [9500, 8000, 8000, 6500],
    mount: function (el) {
      ensureThemeTesterEn();
      OrbitalStage.focusNode(-1);
      var c = OrbitalStage.counts;
      el.innerHTML =
        '<div class="cd-hero-scrim"></div>' +
        '<div class="cd-hero-block">' +
          '<div class="cd-kicker cd-enter">' + D.meta.kicker + "</div>" +
          '<h1 class="cd-hero-title cd-enter cd-blur" style="font-size:66px">Arelquay Retail FY26<br>Margin Audit<small class="cd-num">' + D.meta.badge + "</small></h1>" +
          '<p class="cd-hero-sub cd-enter">6 Business Units · 680 Stores &amp; Dark-Stores · 12.4M Verified Members<br>Stripping $6.84B Headline GMV Bloat to Isolate Same-Store &amp; Net Margin Truth</p>' +
          '<div class="cd-hero-kpis">' +
            '<div class="cd-enter"><b class="cd-num is-accent" data-v="4.82" data-d="2" data-p="$" data-s="B">$0B</b><span>Audited Net Revenue (Ex-Returns)</span></div>' +
            '<div class="cd-enter"><b class="cd-num" data-v="680" data-d="0" data-s="">0</b><span>Active Stores &amp; Dark-Stores</span></div>' +
            '<div class="cd-enter"><b class="cd-num" data-v="12.4" data-d="1" data-s="M">0M</b><span>Deduplicated Registered Members</span></div>' +
            '<div class="cd-enter"><b class="cd-num" data-v="16.8" data-d="1" data-s="%">0%</b><span>Subsidy-Deducted Net Margin</span></div>' +
          "</div>" +
        "</div>" +
        '<div class="cd-hero-spot cd-enter cd-from-left"><div class="cd-kicker">UNIT SPOTLIGHT</div><h3></h3><p></p></div>' +
        '<div class="cd-hero-key cd-enter"><span>Clusters = Business Units <b class="cd-num">' + c.l1 + '</b></span><span>Nodes = Regional Zones <b class="cd-num">' + c.l2 + "</b></span><span>Click top-right dots to switch all 5 built-in dark themes · Click orbital clusters to zoom</span></div>";
      var hero = el.querySelector(".cd-hero-block"), spot = el.querySelector(".cd-hero-spot");
      var heroSelector = ".cd-hero-block .cd-kicker, .cd-hero-title, .cd-hero-sub, .cd-hero-kpis b, .cd-hero-kpis span, .cd-hero-key span";
      var spotSelector = ".cd-hero-spot .cd-kicker, .cd-hero-spot h3, .cd-hero-spot p, .cd-hero-key span";
      function zoomCluster(name, desc) {
        OrbitalStage.focusNode(name); hero.classList.add("is-pushed"); conceal(spot);
        after(380, function () {
          spot.querySelector("h3").textContent = name;
          spot.querySelector("p").textContent = desc;
          reveal(spot);
          OrbitalStage.setProtectedZones(SlideComposer.measureTextRanges(el, spotSelector));
        });
      }
      return [
        function () {
          OrbitalStage.playBoot();
          OrbitalStage.setProtectedZones(SlideComposer.measureTextRanges(el, heroSelector));
          reveal(el.querySelectorAll(".cd-hero-block > .cd-enter, .cd-hero-kpis > .cd-enter"), { delay: 650, stagger: 150 });
          el.querySelectorAll("[data-v]").forEach(function (n, idx) {
            rollNumber(n, Number(n.getAttribute("data-v")), { decimals: Number(n.getAttribute("data-d")), prefix: n.getAttribute("data-p") || "", suffix: n.getAttribute("data-s") || "", delay: 850 + idx * 180 });
          });
          reveal(el.querySelector(".cd-hero-key"), { delay: 2200 });
        },
        function () { zoomCluster("East Flagship Zone", "210 direct stores deliver $1.64B audited net revenue with 1.04× positive same-store growth and 19.6% net margin."); },
        function () { zoomCluster("Direct Digital Mall", "App & Mini-App generate $0.86B net revenue with 76% Black-Card VIP renewal, offsetting public livestream return drag."); },
        function () {
          OrbitalStage.focusNode(-1);
          conceal(spot);
          hero.classList.remove("is-pushed");
          OrbitalStage.setProtectedZones(SlideComposer.measureTextRanges(el, heroSelector));
        }
      ];
    }
  });

  /* 02. Scope */
  SlideComposer.register({
    id: "scope", section: "Scope & Red-Lines", label: "Four Ledgers", holds: [7000, 8000],
    mount: function (el) {
      var cv = SlideComposer.scaffold(el, {
        kicker: "ACT 01 · DATA SCOPE & RECONCILIATION · 1 / 3",
        title: "Every finding rests on <em>42.8M order lines</em> reconciled across four ledgers",
        lead: "Cross-linking POS receipts, Mini-App orders, WMS dispatch logs, and audited GL across 365 days",
        split: true
      });
      var left = make("div", "st-scope-left",
        '<div class="st-mega cd-enter cd-blur"><b class="cd-num" id="sc-big">0</b><span>Million Raw Omnichannel Order Lines</span></div>' +
        '<div class="st-scope-chips">' +
          '<div class="cd-enter"><b class="cd-num">680</b>Direct Stores &amp; Pods (490 Legacy + 190 New)</div>' +
          '<div class="cd-enter"><b class="cd-num">12</b>Regional P&amp;L Operating Zones</div>' +
          '<div class="cd-enter"><b class="cd-num">186k</b>Batch COGS &amp; Rebate Contracts</div>' +
          '<div class="cd-enter"><b class="cd-num">365d</b>Full Fiscal Year (Jan 1 – Dec 31)</div>' +
        "</div>"
      );
      var right = make("div", "st-scope-right");
      D.ledgers.forEach(function (item) {
        right.appendChild(make("div", "st-ledger-row cd-enter cd-from-left",
          "<strong>" + item.name + '</strong><b class="cd-num"><span data-lv="' + item.val + '" data-ld="' + (item.val % 1 ? 1 : 0) + '">0</span><small>' + item.unit + "</small></b>" +
          '<div class="st-ledger-rail"><i style="--w:' + item.pct + '%"></i></div><p>' + item.note + "</p>"
        ));
      });
      cv.appendChild(left); cv.appendChild(right);
      return [
        function () {
          SlideComposer.revealHeader(el); reveal(left.querySelector(".st-mega"), { delay: 350 });
          rollNumber(left.querySelector("#sc-big"), 42.8, { decimals: 1, suffix: "M", delay: 350, duration: 1800 });
          reveal(left.querySelectorAll(".st-scope-chips > div"), { delay: 950, stagger: 120 });
        },
        function () {
          var rows = right.querySelectorAll(".st-ledger-row"); reveal(rows, { stagger: 150 });
          rows.forEach(function (r, idx) {
            after(idx * 150, function () { r.classList.add("is-grown"); });
            var sp = r.querySelector("[data-lv]");
            rollNumber(sp, Number(sp.getAttribute("data-lv")), { decimals: Number(sp.getAttribute("data-ld")), delay: idx * 150 });
          });
        }
      ];
    }
  });

  /* 03. Waterfall */
  SlideComposer.register({
    id: "waterfall", section: "Scope & Red-Lines", label: "GMV Waterfall", holds: [6500, 8000, 7500],
    mount: function (el) {
      var cv = SlideComposer.scaffold(el, {
        kicker: "ACT 01 · DATA SCOPE & RECONCILIATION · 2 / 3",
        title: "Stripping $2.02B in unpaid holds &amp; instant returns leaves <em>$4.82B net revenue</em>",
        lead: "War-room headline GMV ($6.84B) contains 29.5% non-revenue wash; all downstream charts lock $4.82B"
      });
      var wf = D.waterfall, maxV = wf[0].val, maxH = 380, baseB = 92, colW = 1728 / wf.length;
      var cursor = 0, html = '<div class="st-wf">';
      wf.forEach(function (item, idx) {
        var isBookend = idx === 0 || idx === wf.length - 1;
        var hi = isBookend ? item.val : cursor, lo = isBookend ? 0 : cursor + item.val;
        if (idx === 0) cursor = item.val; else if (!isBookend) cursor += item.val;
        var barH = ((hi - lo) / maxV) * maxH, bot = (lo / maxV) * maxH + baseB;
        var cls = "st-wf-col" + (isBookend ? "" : " is-cut") + (idx === wf.length - 1 ? " is-final" : "");
        var txt = (item.val > 0 ? "$" : "−$") + Math.abs(item.val).toFixed(2) + "<small>B</small>";
        html += '<div class="' + cls + '" style="left:' + idx * colW + "px;width:" + colW + 'px"><div class="st-wf-bar" style="bottom:' + bot + "px;height:" + barH + 'px"></div><div class="st-wf-val cd-num" style="bottom:' + (bot + barH + 10) + 'px">' + txt + '</div><div class="st-wf-name">' + item.name + '</div><div class="st-wf-desc">' + item.desc + "</div></div>";
      });
      html += '</div><div class="cd-callout is-accent cd-enter"><b>Audit Mandate:</b> Instant 24h promo returns hit $0.46B—failing to strip threshold-filler refunds distorts inventory buying and regional bonus payouts.</div>';
      cv.innerHTML = html;
      var cols = Array.from(cv.querySelectorAll(".st-wf-col"));
      return [
        function () { SlideComposer.revealHeader(el); after(400, function () { cols[0].classList.add("is-shown"); }); },
        function () { cols.slice(1, -1).forEach(function (c, i) { after(i * 380, function () { c.classList.add("is-shown"); }); }); },
        function () { cols[cols.length - 1].classList.add("is-shown"); reveal(cv.querySelector(".cd-callout"), { delay: 450 }); }
      ];
    }
  });

  /* 04. Blindspots */
  SlideComposer.register({
    id: "blindspots", section: "Scope & Red-Lines", label: "Cutoffs & Red-Lines", holds: [7500, 7500],
    mount: function (el) {
      var cv = SlideComposer.scaffold(el, {
        kicker: "ACT 01 · DATA SCOPE & RECONCILIATION · 3 / 3",
        title: "Before reading growth curves: <em>three timing cutoffs</em> &amp; three statistical rules",
        lead: "Vendor rebates, deferred VIP fees, and walk-in cash carry timing lags; SSS, P90, and net margin are locked"
      });
      var grid = make("div", "st-blind-grid");
      D.blindspots.forEach(function (b) {
        grid.appendChild(make("div", "st-blind-card cd-enter" + (b.key ? " is-key" : ""), "<span>" + b.tag + "</span><h3>" + b.title + "</h3><p>" + b.desc + "</p>"));
      });
      cv.appendChild(grid);
      var cards = Array.from(grid.querySelectorAll(".st-blind-card"));
      return [
        function () { SlideComposer.revealHeader(el); reveal(cards.slice(0, 3), { delay: 320, stagger: 140 }); },
        function () { reveal(cards.slice(3, 6), { delay: 180, stagger: 140 }); }
      ];
    }
  });

  /* 05. Chapter Growth */
  SlideComposer.addChapter({
    id: "ch-growth", section: "Same-Store Reality", num: "CHAPTER 01", title: "Headline Expansion vs. <em>Same-Store Truth</em>",
    metricsHtml: '<b class="cd-num">+34.6%</b><span>Total Net Revenue YoY</span><b class="cd-num">0.94×</b><span>490 Legacy Same-Store Ratio</span>',
    summary: "Stripping 190 newly opened stores exposes real underlying footfall and repeat velocity across legacy locations."
  });

  /* 06. Trend GMV */
  SlideComposer.register({
    id: "trend-gmv", section: "Same-Store Reality", label: "12-Month Cohort Split", holds: [6500, 8000, 7500],
    mount: function (el) {
      var cv = SlideComposer.scaffold(el, {
        kicker: "CHAPTER 01 · SAME-STORE & COHORT REALITY · 1 / 3",
        title: "Net revenue rose 34.6%, yet 490 legacy stores contracted to <em>0.94× same-store</em>",
        lead: "June and November promo peaks lifted total volume, while stripping 190 new stores reveals flat-to-down legacy sales",
        split: true
      });
      var chart = PlotKit.trendLine({
        width: 1120, height: 530, categories: D.months, maxY: 0.60, decimals: 2, unit: "B",
        yCaption: "Monthly Audited Net Revenue ($B USD)",
        zones: [
          { fromIndex: 5, toIndex: 5, padPx: 28, label: "Mid-Year Promo" },
          { fromIndex: 10, toIndex: 10, padPx: 28, label: "Nov Mega-Sale" }
        ],
        series: [
          { name: "Total Net Revenue", values: D.revTotal, color: PALETTE.ink, strokeWidth: 4.5 },
          { name: "490 Legacy Stores", values: D.revSameStore, color: PALETTE.amber, strokeWidth: 4, dashed: true },
          { name: "190 New FY26 Stores", values: D.revNewStore, color: PALETTE.accent, strokeWidth: 4, fillArea: true }
        ],
        callouts: [{ index: 11, value: 0.30, dx: -145, dy: 52, color: PALETTE.amber, text: "Dec Legacy SSS −6.2% YoY" }]
      });
      var aside = make("div", "cd-aside",
        '<div class="cd-stat-hero cd-enter"><b class="cd-num" id="tg-share">0%</b><span>Share of $1.24B YoY Net Gain Driven by New Store Rollouts</span></div>' +
        '<p class="cd-enter">Top-line momentum reflects <b>~16 new store openings per month</b>; our 490 mature stores drifted from $0.32B in Jan to $0.30B in Dec.</p>' +
        '<div class="cd-kpi-strip cd-enter"><div><b class="cd-num" style="color:var(--cd-accent)">$1.12B</b><span>190 New Stores FY26 Revenue</span></div><div><b class="cd-num" style="color:var(--cd-coral)">23 Months</b><span>Avg New Store Capex Payback</span></div></div>'
      );
      cv.appendChild(chart.el); cv.appendChild(aside);
      return [
        function () { SlideComposer.revealHeader(el); chart.showGrid(240); chart.showZone(0, 350); chart.showZone(1, 500); chart.traceSeries(0, { delay: 420 }); },
        function () {
          chart.traceSeries(1, { delay: 140 }); chart.traceSeries(2, { delay: 420 }); chart.showCallout(0, 1450);
          reveal(aside.querySelector(".cd-stat-hero"), { delay: 380 });
          rollNumber(aside.querySelector("#tg-share"), 106.5, { decimals: 1, suffix: "%", delay: 380 });
          reveal(aside.querySelector("p"), { delay: 720 });
        },
        function () { reveal(aside.querySelector(".cd-kpi-strip"), { delay: 200 }); }
      ];
    }
  });

  /* 07. Cohort Bars */
  SlideComposer.register({
    id: "cohort-bars", section: "Same-Store Reality", label: "Store Yield & Retention", holds: [7000, 8000, 7000],
    mount: function (el) {
      var cv = SlideComposer.scaffold(el, {
        kicker: "CHAPTER 01 · SAME-STORE & COHORT REALITY · 2 / 3",
        title: "New-store yield trails legacy by <em>31%</em>; livestream retention sinks below 10%",
        lead: "Morphing one grouped chart across two audits: new-store unit productivity vs. 60-day post-subsidy retention",
        split: true
      });
      var bars = PlotKit.morphBars({ width: 1080, height: 520, maxGroups: 2, categories: ["Tier-1 Flagship CBD", "New-Metro Community", "Tier-2/3 Expansion"] });
      var aside = make("div", "cd-aside",
        '<div class="cd-stat-hero cd-enter"><b class="cd-num" style="color:var(--cd-amber)" id="cb-num">9.4%</b><span id="cb-lbl">60-Day Post-Promo Retention of Influencer Livestream Buyers</span></div>' +
        '<p class="cd-enter" id="cb-txt">First, store productivity: Tier-2/3 expansion stores average $2.4k/sqm monthly—below our $3.0k/sqm breakeven floor.</p>' +
        '<div class="cd-callout is-coral cd-enter"><b>Takeaway:</b> Coupon-chasing livestream buyers evaporate once subsidies pause; reallocate budget to Black-Card VIP cohorts.</div>'
      );
      cv.appendChild(bars.el); cv.appendChild(aside);
      return [
        function () {
          SlideComposer.revealHeader(el);
          bars.update({
            series: [
              { name: "490 Legacy Stores ($k/sqm)", values: [6.2, 4.6, 3.5], color: PALETTE.blue },
              { name: "190 New Stores ($k/sqm)", values: [4.8, 3.2, 2.4], color: PALETTE.amber }
            ],
            maxY: 7.0, decimals: 1, unit: "k", threshold: { value: 3.0, label: "$3.0k/sqm Breakeven Floor" }
          });
          reveal(aside.querySelector("p"), { delay: 450 });
        },
        function () {
          bars.relabel(["Direct App First-Order", "3P Delivery Coupon", "Livestream Flash-Buyer"]);
          bars.update({
            series: [
              { name: "Month-1 Subsidized Repeat", values: [58, 42, 36], color: PALETTE.slate },
              { name: "Day-60 Unsubsidized Retention", values: [44, 18, 9.4], color: PALETTE.accent }
            ],
            maxY: 70, decimals: 1, unit: "%", threshold: { value: 25, label: "25% CAC Payback Floor" }
          });
          aside.querySelector("#cb-txt").innerHTML = "Second, unsubsidized retention: <b>Direct App buyers retain 44% at Day 60</b>, whereas livestream flash-buyers collapse to <b>9.4%</b>.";
          reveal(aside.querySelector(".cd-stat-hero"), { delay: 250 });
        },
        function () { reveal(aside.querySelector(".cd-callout"), { delay: 180 }); }
      ];
    }
  });

  /* 08. Profit Diverge */
  SlideComposer.register({
    id: "profit-diverge", section: "Same-Store Reality", label: "Margin Bridge", holds: [7000, 7500],
    mount: function (el) {
      var cv = SlideComposer.scaffold(el, {
        kicker: "CHAPTER 01 · SAME-STORE & COHORT REALITY · 3 / 3",
        title: "Supply-chain gains added $79M, yet <em>subsidies &amp; tail stores</em> erased 88%",
        lead: "Full-year net gross profit rose just +$9.3M (+$79.0M operational gains offset by −$69.7M front-end bleed)",
        split: true
      });
      var left = make("div", "st-diverge-wrap");
      D.profitDelta.forEach(function (d) {
        var pos = d.delta >= 0, wPct = (Math.abs(d.delta) / 45) * 46, lPct = pos ? 50 : 50 - wPct, col = pos ? PALETTE.accent : PALETTE.coral;
        left.appendChild(make("div", "st-div-row cd-enter cd-from-left",
          '<div class="st-div-name"><strong>' + d.name + "</strong><small>" + d.sub + "</small></div>" +
          '<div class="st-div-rail"><i class="st-div-bar" data-l="' + lPct.toFixed(1) + '%" data-w="' + wPct.toFixed(1) + '%" style="left:50%;background:' + col + '"></i></div>' +
          '<div class="cd-num" style="text-align:right;font-size:22px;font-weight:600;color:' + col + '">' + (pos ? "+$" : "−$") + Math.abs(d.delta).toFixed(1) + "<small>M</small></div>"
        ));
      });
      var aside = make("div", "cd-aside",
        '<div class="cd-stat-hero cd-enter"><b class="cd-num" style="color:var(--cd-coral)">−$53.2M</b><span>Combined Bleed from Paid Traffic Subsidies ($39M) &amp; 42 Tail Stores ($14.2M)</span></div>' +
        '<p class="cd-enter">Merchandising &amp; ops delivered <b>+$29.5M private-label mix and +$11.5M AI spoilage cuts</b>; value leaked almost entirely through undisciplined promos and bad leases.</p>' +
        '<div class="cd-callout is-accent cd-enter"><b>Profit Unlock:</b> Plugging just these two front-end leaks unlocks over $30M in annualized net profit without new business bets.</div>'
      );
      cv.appendChild(left); cv.appendChild(aside);
      return [
        function () {
          SlideComposer.revealHeader(el);
          var rows = left.querySelectorAll(".st-div-row"); reveal(rows, { delay: 280, stagger: 100 });
          rows.forEach(function (r, idx) { after(360 + idx * 100, function () { var b = r.querySelector(".st-div-bar"); b.style.left = b.getAttribute("data-l"); b.style.width = b.getAttribute("data-w"); }); });
        },
        function () { reveal(aside.querySelectorAll(".cd-enter"), { delay: 160, stagger: 180 }); }
      ];
    }
  });

  /* 09. Chapter Funnel */
  SlideComposer.addChapter({
    id: "ch-funnel", section: "VIPs & Fulfillment", num: "CHAPTER 02", title: "Member Concentration &amp; <em>SLA Tails</em>",
    metricsHtml: '<b class="cd-num">3.8%</b><span>Core Black-Card VIP Share</span><b class="cd-num">142m</b><span>Southwest Rush-Hour P90 SLA</span>',
    summary: "Penetrating 12.4M member records and exposing regional dinner-rush SLA penalty meltdowns."
  });

  /* 10. Member Cloud */
  SlideComposer.register({
    id: "member-cloud", section: "VIPs & Fulfillment", label: "12.4M Member Funnel", holds: [6500, 7500, 7500, 8000],
    mount: function (el) {
      var cv = SlideComposer.scaffold(el, {
        kicker: "CHAPTER 02 · VIPS & FULFILLMENT · 1 / 3",
        title: "Out of 12.4M members, <em>3.8% Black-Card VIPs</em> generate 49.2% of net profit",
        lead: "3,600 particles map all 12.4M sign-ups (1:3,444) across active checkout, cross-category repeat, and VIP lock-in",
        split: true
      });
      var left = make("div", "st-fn-side cd-enter",
        '<div class="st-fn-lbl" id="mc-l">Deduplicated Registered Members</div>' +
        '<div class="st-fn-big cd-num" id="mc-n">12.4<small>M</small></div>' +
        '<div class="st-fn-pct cd-num" id="mc-p">100.0% (3,600 Particles)</div>' +
        '<p class="st-fn-desc" id="mc-d">Includes store QR sign-ups, Mini-App registrations, and historical accounts.</p>' +
        '<ul class="st-fn-list">' +
          '<li class="is-done is-cur"><b class="cd-num">12.4M</b><span>Total Registered Accounts (100%)</span></li>' +
          '<li><b class="cd-num">5.24M</b><span>>=1 Verified Paid Order in FY26 (42.3%)</span></li>' +
          '<li><b class="cd-num">2.10M</b><span>Quarterly Cross-Category Repeaters (16.9%)</span></li>' +
          '<li><b class="cd-num" style="color:var(--cd-accent)">470k</b><span>High-LTV Black-Card Households (3.8%)</span></li>' +
        "</ul>" +
        '<div class="cd-callout is-accent cd-enter" id="mc-call" style="margin-top:16px"><b>Pareto Moat:</b> This 3.8% Black-Card core drives <b>49.2%</b> of company-wide subsidy-deducted net margin.</div>'
      );
      var W = 1220, H = 550, N = 3600, COLS = 75, ROWS = 48;
      var gx = function (i) { return 22 + (i % COLS) * ((W - 44) / (COLS - 1)); };
      var gy = function (i) { return 22 + Math.floor(i / COLS) * ((H - 44) / (ROWS - 1)); };
      var cloud = PlotKit.particleCloud(W, H, N, { colors: [PALETTE.slate, PALETTE.blue, PALETTE.amber, PALETTE.accent, PALETTE.dim] });
      cloud.seedLayout(function (i) { return { x: gx(i), y: gy(i), alpha: 0.72, size: 5.4, colorIdx: 0 }; });
      cv.appendChild(left); cv.appendChild(cloud.el);
      var liNodes = Array.from(left.querySelectorAll(".st-fn-list li"));
      function setStage(k, lbl, bigHtml, pctTxt, descTxt, isHi) {
        left.querySelector("#mc-l").textContent = lbl; left.querySelector("#mc-n").innerHTML = bigHtml;
        left.querySelector("#mc-n").classList.toggle("is-acc", !!isHi); left.querySelector("#mc-p").textContent = pctTxt; left.querySelector("#mc-d").textContent = descTxt;
        liNodes.forEach(function (li, idx) { li.classList.toggle("is-done", idx <= k); li.classList.toggle("is-cur", idx === k); });
      }
      return [
        function () { SlideComposer.revealHeader(el); reveal(left, { delay: 280 }); },
        function () {
          setStage(1, "Active Paying Members in FY26", "5.24<small>M</small>", "42.3% of Registered Base", "7.16M accounts claimed welcome freebies or promo coupons and never purchased again.", false);
          cloud.morphTo(function (i) { return { x: gx(i), y: gy(i), alpha: i < 1522 ? 0.88 : 0.1, size: i < 1522 ? 6.0 : 3.4, colorIdx: i < 1522 ? 1 : 4, phase: (i % COLS) / COLS }; });
        },
        function () {
          setStage(2, "Cross-Category Quarterly Repeaters", "2.10<small>M</small>", "16.9% of Registered Base", "Expanded from loss-leader produce into high-margin private bakery and home goods.", false);
          cloud.morphTo(function (i) { return { x: gx(i), y: gy(i), alpha: i < 610 ? 0.94 : i < 1522 ? 0.24 : 0.06, size: i < 610 ? 6.8 : 3.8, colorIdx: i < 138 ? 3 : i < 610 ? 2 : 4, phase: (i % 40) / 40 }; });
        },
        function () {
          setStage(3, "High-LTV Black-Card Households", "470<small>k</small>", "3.8% of Base · Profit Core", "Order 18.6× annually with just a 1.9% return rate—our compounding profit anchor.", true);
          cloud.morphTo(function (i) {
            if (i < 138) { var c = i % 14, r = Math.floor(i / 14); return { x: W * 0.35 + c * 28, y: H * 0.28 + r * 26, alpha: 1, size: 11.2, colorIdx: 3, phase: (i / 138) * 0.35 }; }
            return { x: gx(i), y: gy(i), alpha: 0.05, size: 2.8, colorIdx: 4, phase: 0.2 };
          });
          reveal(left.querySelector("#mc-call"), { delay: 500 });
        }
      ];
    }
  });

  /* 11. Fulfill Span */
  SlideComposer.register({
    id: "fulfill-span", section: "VIPs & Fulfillment", label: "SLA Dispersion", holds: [7000, 8000, 7000],
    mount: function (el) {
      var cv = SlideComposer.scaffold(el, {
        kicker: "CHAPTER 02 · VIPS & FULFILLMENT · 2 / 3",
        title: "38m mean delivery looks on-target, yet Southwest P90 hits <em>142 minutes</em>",
        lead: "Comparing P50 median vs. P90 tail across 5 hubs: averages hide dinner-rush congestion and penalty refunds",
        split: true
      });
      var panel = SlideComposer.card("Order-to-Door Delivery Span by Regional Hub (Minutes)", "Left Knob: P50 Median | Right Knob: Slowest 10% P90 Tail (60m On-Time SLA Promise)", 1080);
      var spans = PlotKit.rangeSpan({ width: 1060, nameWidth: 225, rowHeight: 72, maxVal: 160, railPad: [90, 120], items: D.fulfillSpans });
      panel.bodySlot.appendChild(spans.el);
      var aside = make("div", "cd-aside",
        '<div class="cd-stat-hero cd-enter"><b class="cd-num" style="color:var(--cd-coral)">3.4×</b><span>P90 Delivery Gap Between Southwest Hub (142m) &amp; East Kunshan (42m)</span></div>' +
        '<p class="cd-enter">Reporting a blended 38-minute mean conceals <b>North (118m) and Southwest (142m)</b> weekend cold-chain picking bottlenecks.</p>' +
        '<div class="cd-callout is-coral cd-enter"><b>P&amp;L Impact:</b> Automatic late-delivery penalty vouchers in North &amp; Southwest alone wiped out 64% of local instant-retail margin.</div>'
      );
      cv.appendChild(panel); cv.appendChild(aside);
      return [
        function () { SlideComposer.revealHeader(el); reveal(panel, { delay: 260 }); spans.expand(420, 130); },
        function () { reveal(aside.querySelectorAll(".cd-stat-hero, p"), { delay: 180, stagger: 200 }); },
        function () { reveal(aside.querySelector(".cd-callout"), { delay: 180 }); }
      ];
    }
  });

  /* 12. Channel Mix */
  SlideComposer.register({
    id: "channel-mix", section: "VIPs & Fulfillment", label: "Channel & CRM Mix", holds: [7000, 8000, 7500],
    mount: function (el) {
      var cv = SlideComposer.scaffold(el, {
        kicker: "CHAPTER 02 · VIPS & FULFILLMENT · 3 / 3",
        title: "Owned channels drive <em>75.5% of net revenue</em> and cut return rates by two-thirds",
        lead: "Left: $4.82B net revenue by channel | Right: 90-day order outcomes across private CRM vs. public livestreams",
        split: true
      });
      var leftCard = SlideComposer.card("$4.82B Audited Net Revenue by Channel ($B USD)", "True polar SVG arc geometry: In-store & Direct App generate >90% of operating profit.", 840);
      var ring = PlotKit.ringBreakdown({ diameter: 280, thickness: 40, slices: D.channelSlices, center: { value: "75.5%", label: "Owned Channel Share" } });
      leftCard.bodySlot.appendChild(ring.el);
      var rightWrap = make("div", "", ""); rightWrap.style.width = "820px";
      var hCard = SlideComposer.card("Order Finality & 90-Day Repeat Mix by Channel (100% Stacked)", "Members linked to private CRM advisors outperform public livestream buyers on repeat & low returns.", 820);
      var hbar = PlotKit.hundredBar({
        width: 800, labelWidth: 210, decimals: 1,
        rows: ["Black-Card + CRM Pool", "Walk-In QR Members", "3P Delivery Apps", "Influencer Livestreams"],
        segments: [
          { name: "Clean & 90d Repeat", values: [74.2, 48.5, 22.0, 8.5], color: PALETTE.accent },
          { name: "One-Off Completed", values: [23.9, 46.3, 66.8, 60.0], color: PALETTE.blue },
          { name: "Returned / Refunded", values: [1.9, 5.2, 11.2, 31.5], color: PALETTE.coral, textColor: "#fff" }
        ]
      });
      hCard.bodySlot.appendChild(hbar.el); rightWrap.appendChild(hCard);
      rightWrap.appendChild(make("div", "cd-callout is-accent cd-enter", "<b>Channel Verdict:</b> A 31.5% return rate turns noisy livestreams margin-negative; every $1 invested in private CRM yields 4.8× higher retained margin."));
      cv.appendChild(leftCard); cv.appendChild(rightWrap);
      return [
        function () { SlideComposer.revealHeader(el); reveal(leftCard, { delay: 260 }); ring.reveal(360); },
        function () { reveal(hCard, { delay: 160 }); hbar.expand(280); },
        function () { reveal(rightWrap.querySelector(".cd-callout"), { delay: 180 }); }
      ];
    }
  });

  /* 13. Chapter Org */
  SlideComposer.addChapter({
    id: "ch-org", section: "Zones & Board FAQ", num: "CHAPTER 03", title: "12-Zone Leaderboard &amp; <em>Board Q&amp;A</em>",
    metricsHtml: '<b class="cd-num">12</b><span>Regional P&amp;L Zones</span><b class="cd-num">4</b><span>Live Ranking Lenses</span>',
    summary: "Retiring GMV-only rankings: benchmarking growth, net margin, median store yield, and payback side by side."
  });

  /* 14. Region Shuffle */
  SlideComposer.register({
    id: "region-shuffle", section: "Zones & Board FAQ", label: "12-Zone Shuffle", holds: [7500, 7500, 7500, 8000],
    mount: function (el) {
      var cv = SlideComposer.scaffold(el, {
        kicker: "CHAPTER 03 · ZONES & BOARD Q&A · 1 / 2",
        title: "Re-ranking 12 zones across 4 lenses: <em>GMV champ Southwest</em> sinks to last on margin",
        lead: "Click lenses 1–4; white tick marks on Lens 3 denote intra-zone median yield to expose flagship skew",
        split: true, compact: true
      });
      var rows = X.provincial12;
      var board = PlotKit.rankBoard({ width: 1120, rowHeight: 54, nameWidth: 205, entries: rows.map(function (r) { return { name: r[0] }; }) });
      var side = make("div", "cd-aside cd-enter",
        '<div class="cd-lens-tabs"><button type="button">1</button><button type="button">2</button><button type="button">3</button><button type="button">4</button></div>' +
        '<h3 style="font-size:28px;margin:24px 0 10px" id="rs-h"></h3><p id="rs-p"></p>' +
        '<div class="cd-callout" style="margin-top:24px"><b>Anti-Vanity Tick:</b> White ticks on Lens 3 mark <b>zone medians</b>—North Capital averages $4.7k/sqm, yet its median sits at just $3.1k/sqm.</div>'
      );
      cv.appendChild(board.el); cv.appendChild(side);
      var btns = Array.from(side.querySelectorAll("button"));
      var specs = [
        { h: "Lens 1 · YoY GMV Growth Multiple", p: "Under legacy GMV rankings, Southwest Core (2.18×) and Anhui Growth (1.92×) top the chart while East Metro sits fourth.", cfg: { values: rows.map(function (r) { return r[1]; }), maxVal: 2.5, decimals: 2, unit: "×", baseline: { value: 1.0, label: "1.0× Flat" }, highlightColor: function (i) { return rows[i][1] >= 1.8 ? PALETTE.accent : rows[i][1] < 1.0 ? PALETTE.coral : PALETTE.blue; } } },
        { h: "Lens 2 · Subsidy-Deducted Net Margin", p: "Switching to Net Margin flips the board: East Metro (20.4%), Zhejiang (18.9%), and Bay Area (18.2%) lead; Southwest drops to 3.8% last!", cfg: { values: rows.map(function (r) { return r[2]; }), maxVal: 24, decimals: 1, unit: "%", baseline: { value: 12, label: "12% Floor" }, highlightColor: function (i) { return rows[i][2] >= 18 ? PALETTE.accent : rows[i][2] < 7 ? PALETTE.coral : PALETTE.blue; } } },
        { h: "Lens 3 · Store Mean vs. Zone Median (White Tick)", p: "East Metro pairs a $6.4k mean with a tight $6.0k median; North Capital's $4.7k mean masks a weak $3.1k median.", cfg: { values: rows.map(function (r) { return r[3]; }), ticks: rows.map(function (r) { return r[4]; }), maxVal: 7.2, decimals: 1, unit: "k", baseline: { value: 3.0, label: "$3.0k Breakeven" }, highlightColor: function (i) { return rows[i][3] >= 5.5 ? PALETTE.accent : rows[i][3] < 3.0 ? PALETTE.amber : PALETTE.blue; } } },
        { h: "Lens 4 · New-Store Capex Payback (Asc)", p: "East and South recover store capex in ~12 months, whereas Southwest (32m) and Northeast (34m) breach lease safety limits.", cfg: { values: rows.map(function (r) { return r[5]; }), maxVal: 38, decimals: 0, unit: "m", direction: "asc", baseline: { value: 18, label: "18m Cap" }, highlightColor: function (i) { return rows[i][5] <= 13 ? PALETTE.accent : rows[i][5] >= 28 ? PALETTE.coral : PALETTE.blue; } } }
      ];
      function setLens(k) { btns.forEach(function (b, idx) { b.classList.toggle("is-current", idx === k); }); side.querySelector("#rs-h").textContent = specs[k].h; side.querySelector("#rs-p").textContent = specs[k].p; board.update(specs[k].cfg); }
      btns.forEach(function (b, idx) { b.addEventListener("click", function () { if (window.PlayerEngine) PlayerEngine.pauseAuto(); setLens(idx); }); });
      return [
        function () { SlideComposer.revealHeader(el); reveal(side, { delay: 240 }); setLens(0); },
        function () { setLens(1); }, function () { setLens(2); }, function () { setLens(3); }
      ];
    }
  });

  /* 15. Board FAQ */
  SlideComposer.register({
    id: "board-faq", section: "Zones & Board FAQ", label: "Board Q&A", holds: [8500, 8500],
    mount: function (el) {
      var cv = SlideComposer.scaffold(el, {
        kicker: "CHAPTER 03 · ZONES & BOARD Q&A · 2 / 2",
        title: "Answering six board questions: <em>halt blind expansion, fortify Black-Card moat</em>",
        lead: "Every capital allocation rule ties directly to audited GL ledgers, twin-store controls, and P90 telemetry",
        compact: true
      });
      var grid = make("div", "cd-faq-grid");
      D.boardFaq.forEach(function (f) { grid.appendChild(make("div", "cd-faq-card cd-enter", '<span class="st-faq-pill ' + f.col + '">' + f.tag + "</span><h3>" + f.q + "</h3><p>" + f.ans + "</p>")); });
      cv.appendChild(grid);
      var cards = Array.from(grid.querySelectorAll(".cd-faq-card"));
      return [
        function () { SlideComposer.revealHeader(el); reveal(cards.slice(0, 3), { delay: 300, stagger: 150 }); },
        function () { reveal(cards.slice(3, 6), { delay: 180, stagger: 150 }); }
      ];
    }
  });

  /* 16. Nine Facts */
  SlideComposer.register({
    id: "nine-facts", section: "Verdict & Plan", label: "9 Audit Facts", beam: true, holds: [7500, 7500, 8000],
    mount: function (el) {
      var cv = SlideComposer.scaffold(el, {
        kicker: "FINALE · VERDICT & EXECUTION PLAN · 1 / 3",
        title: "Nine counter-intuitive truths distilled from <em>42.8M audited orders</em>",
        lead: "Emerald = verified organic moats | Amber = structural distortions | Coral = urgent profit leaks",
        compact: true
      });
      var cMap = { acc: PALETTE.accent, warn: PALETTE.amber, bad: PALETTE.coral };
      var grid = make("div", "cd-fact-grid");
      D.nineFacts.forEach(function (f) {
        grid.appendChild(make("div", "cd-fact-card cd-enter cd-zoom", '<b class="cd-num" style="color:' + cMap[f.col] + '">' + f.big + "</b><h3>" + f.no + " · " + f.title + "</h3><p>" + f.desc + "</p>"));
      });
      cv.appendChild(grid);
      var cards = Array.from(grid.querySelectorAll(".cd-fact-card"));
      return [
        function () { SlideComposer.revealHeader(el); reveal(cards.slice(0, 3), { delay: 320, stagger: 130 }); },
        function () { reveal(cards.slice(3, 6), { delay: 160, stagger: 130 }); },
        function () { reveal(cards.slice(6, 9), { delay: 160, stagger: 130 }); }
      ];
    }
  });

  /* 17. Action Plan */
  SlideComposer.register({
    id: "action-plan", section: "Verdict & Plan", label: "FY27 Turnaround", holds: [7000, 7500, 7000],
    mount: function (el) {
      var cv = SlideComposer.scaffold(el, {
        kicker: "FINALE · VERDICT & EXECUTION PLAN · 2 / 3",
        title: "Three quarterly gates &amp; four hard actions to recapture <em>$30M+ net profit</em>",
        lead: "2027.03 Exit bleeding tail stores → 2027.06 Cap P90 SLA & scale AI replenishment → 2027.09 Restore SSS >= 1.05×",
        compact: true
      });
      var rmHtml = '<div class="cd-roadmap-rail"><i></i></div>';
      D.milestones.forEach(function (m) { rmHtml += '<div class="cd-roadmap-node" style="left:' + m.pos + '%"><i></i><div><b class="cd-num" style="color:var(--cd-accent);margin-right:8px">' + m.date + "</b><span>" + m.label + "</span></div></div>"; });
      var rm = make("div", "cd-roadmap cd-enter", rmHtml);
      var grid = make("div", "cd-action-grid");
      D.actions.forEach(function (a) { grid.appendChild(make("div", "cd-action-card cd-enter", "<span>" + a.code + "</span><h3>" + a.title + "</h3><p>" + a.desc + '</p><div class="cd-action-deliverable">Target · ' + a.out + "</div>")); });
      cv.appendChild(rm); cv.appendChild(grid);
      cv.appendChild(make("div", "cd-callout is-accent cd-enter", "<b>Sign-Off Rule:</b> Regional milestone sign-offs require audited GL net-margin ledgers and raw WMS delivery timestamps—zero manual adjustments."));
      var nodes = Array.from(rm.querySelectorAll(".cd-roadmap-node")), rail = rm.querySelector(".cd-roadmap-rail i"), cards = Array.from(grid.querySelectorAll(".cd-action-card"));
      return [
        function () { SlideComposer.revealHeader(el); reveal(rm, { delay: 240 }); after(360, function () { rail.style.width = "26%"; nodes[0].classList.add("is-lit"); }); reveal(cards.slice(0, 2), { delay: 420, stagger: 140 }); },
        function () { rail.style.width = "64%"; nodes[1].classList.add("is-lit"); reveal(cards.slice(2, 4), { delay: 160, stagger: 140 }); },
        function () { rail.style.width = "100%"; nodes[2].classList.add("is-lit"); reveal(cv.querySelector(".cd-callout"), { delay: 200 }); }
      ];
    }
  });

  /* 18. Finale */
  SlideComposer.register({
    id: "finale", section: "Verdict & Plan", label: "Verdict", backdrop: "finale", beam: true, className: "is-finale", holds: [7500],
    mount: function (el) {
      el.innerHTML =
        '<h2 class="cd-finale-line cd-enter cd-blur" style="font-size:64px">Store openings and subsidies only rent noise;<br><em>same-store repeat &amp; net margin</em> build enduring retail value.</h2>' +
        '<p class="cd-finale-sub cd-enter">Strip GMV bloat, protect Black-Card households, and flatten P90 delivery tails.</p>' +
        '<div class="cd-finale-foot cd-enter cd-fade-only">Arelquay Retail FY2026 Synthetic Benchmark · Powered by CineVeritas (MIT Open-Source Skill)</div>';
      return [function () { reveal(el.querySelectorAll(".cd-enter"), { delay: 380, stagger: 320 }); }];
    }
  });
})();
