/* Kintavrel AI 2026 Enterprise Agent Production & Token Economics Audit — Native English Pack (?lang=en)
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
    theme: "violet",
    meta: {
      title: "Kintavrel AI 2026 Enterprise Agent & Token Economics Audit",
      badge: "AI AUDIT",
      subtitle: "6 Vertical Agent Clouds · 1,860 Enterprise Tenants · 42.8B Monthly Gateway Tokens Reconciled",
      kicker: "KINTAVREL AI · 2026 PRODUCTION AGENT & TOKEN ECONOMICS BENCHMARK"
    },
    cosmos: {
      emblem: "AI26",
      l1Label: "Agent Clouds",
      l2Label: "Domain Suites",
      l3Label: "Workflow Pods",
      leafLabel: "Active Agents"
    },
    defaultSource: "Scope: Kintavrel AI 100% Synthetic Benchmark Dataset (6 Vertical Clouds · 12 Delivery Clusters · FY2026 Telemetry Simulation).",

    ledgerScope: {
      heroTokens: 42.8,
      heroUnit: "B Tokens",
      heroCaption: "Q4 Monthly Gateway Raw Throughput (6.4× Headline YoY Surge)",
      chips: [
        { num: 1860, suffix: "", label: "Contracted Enterprise Tenants" },
        { num: 12400, suffix: "", label: "Production Agent Instances" },
        { num: 184, decimals: 0, suffix: "M", label: "Monthly Production Sessions" },
        { num: 6.42, decimals: 2, prefix: "$", suffix: "M", label: "Quarterly Direct GPU Spend" }
      ],
      ledgers: [
        { name: "LLM Gateway Raw Logs (Gateway Trace)", val: "100.0% Logged", pct: 100, note: "Captures every prompt byte, JSON retry loop, and tool timeout" },
        { name: "Multi-Cloud GPU Billing Ledger", val: "98.6% Matched", pct: 98.6, note: "Reconciles dedicated H20/A100 clusters plus three frontier API bills" },
        { name: "Tenant Ticket Outcome Database", val: "86.4% Linked", pct: 86.4, note: "13.6% on-prem air-gapped gateways return HTTP 200 without ticket finality" },
        { name: "Human Escalation & 24h Re-Contact Audit", val: "79.2% Closed", pct: 79.2, note: "Flags 'false closures' where users re-open human tickets within 24 hours" }
      ]
    },

    tokenWaterfall: [
      { kind: "base", name: "Raw Gateway Tokens", valText: "42.8B", topPct: 0, heightPct: 100, desc: "Headline pitch-deck monthly throughput (100.0%)" },
      { kind: "cut", name: "ReAct Retry Loops", valText: "-12.1B", topPct: 0, heightPct: 28.3, desc: "JSON schema errors & downstream tool timeout loops (-28.3%)" },
      { kind: "cut", name: "Uncached Prompt Bloat", valText: "-13.4B", topPct: 28.3, heightPct: 31.3, desc: "10k-token static system prompts re-billed every turn (-31.3%)" },
      { kind: "cut", name: "Abandoned & Escalated", valText: "-7.2B", topPct: 59.6, heightPct: 16.9, desc: "Multi-turn stalls before user drop-off or human handoff (-16.9%)" },
      { kind: "final", name: "Net Useful Tokens", valText: "10.1B", topPct: 76.5, heightPct: 23.5, desc: "True autonomous ticket resolution output (only 23.5%)" }
    ],

    redlines: [
      {
        code: "REDLINE 01 · BENCHMARK ILLUSION",
        title: "94.2% Offline Eval vs. 41.2% True Production Closure",
        body: "Offline leaderboards test 500 curated Q&A pairs; real production traffic hits outdated scanned PDFs, colloquial prompts, and ERP timeouts—slashing accuracy by 53 points.",
        isKey: false
      },
      {
        code: "REDLINE 02 · MEAN HIDES P99 TAILS",
        title: "2.4s Mean Latency Masks a 19.8s P99 Abandonment Cliff",
        body: "Single-turn greetings pull down the arithmetic mean; 5-hop serial ReAct chains push tail latency past 19s, triggering a 64% session abandonment rate.",
        isKey: false
      },
      {
        code: "REDLINE 03 · CORE ANTI-VANITY RULE",
        title: "Never Equate Token Burn Growth with Customer Value",
        body: "Among our top 30 fastest-growing token consumers, 19 suffered runaway retry loops—and posted a 19-point lower annual renewal rate than healthy cohorts.",
        isKey: true
      }
    ],

    cohortTrend: {
      months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
      rawTokenIdx: [100, 124, 152, 185, 226, 268, 355, 462, 538, 584, 615, 640],
      fixedCohortIdx: [100, 105, 111, 116, 120, 124, 127, 129, 131, 134, 136, 138]
    },

    latencyTrap: {
      scenes: ["KB Q&A", "Ticket Triage", "Order Reschedule", "Tax Audit", "Contract Review", "Supply Orchestration"],
      meanSec: [1.1, 1.4, 2.1, 2.7, 3.2, 3.8],
      p50Sec: [0.8, 1.0, 1.4, 1.9, 2.3, 3.1],
      p99Sec: [4.2, 6.5, 13.8, 17.6, 21.4, 26.4]
    },

    suiteSpan: [
      { name: "Omnichannel Support", badge: "Span 49pp", low: 39.0, high: 88.0, lowTag: "Dispute Negotiation", highTag: "Parcel Tracking" },
      { name: "Supply Chain Cloud", badge: "Span 53pp", low: 33.2, high: 86.2, lowTag: "Cross-Hub Exception", highTag: "Standard PO Match" },
      { name: "FinTech & Tax Cloud", badge: "Span 42pp", low: 46.5, high: 88.5, lowTag: "Cross-Border VAT", highTag: "3-Way Invoice Match" },
      { name: "Retail Concierge", badge: "Span 47pp", low: 31.8, high: 78.8, lowTag: "Luxury Styling", highTag: "Size & Stock Lookup" },
      { name: "Legal & GovCloud", badge: "Span 46pp", low: 29.4, high: 75.4, lowTag: "M&A Side Letters", highTag: "Standard NDA Triage" },
      { name: "Industrial Ops Cloud", badge: "Span 44pp", low: 36.0, high: 80.0, lowTag: "Multi-Sensor Root", highTag: "PLC Fault Lookup" }
    ],

    funnelStages: [
      { label: "Total Production Sessions", countText: "184.0M", pct: 100.0, desc: "Monthly real production ingress (synthetic load probes stripped)" },
      { label: "Intent & Policy Guardrail Pass", countText: "156.0M", pct: 84.8, desc: "Blocks prompt injections, unauthorized queries & off-topic chat (-15.2%)" },
      { label: "Valid RAG Chunk Retrieved", countText: "128.1M", pct: 69.6, desc: "Top-5 hybrid reranker hits >=1 non-expired authoritative document" },
      { label: "Tool Execution w/o Escalation", countText: "113.7M", pct: 61.8, desc: "Traditional dashboard 'Surface Task Success Rate (Surface TSR)'" },
      { label: "Zero Hallucination & No 24h Re-Open", countText: "75.8M", pct: 41.2, desc: "Post-audit verified 'Gold True Resolution Rate' with zero repeat tickets" }
    ],

    failureSlices: [
      { label: "Stale RAG Chunks & Retrieval Drift", hint: "Conflicting legacy PDFs / broken tables", value: 3290, colorKey: "coral" },
      { label: "Tool Schema Hallucination & Timeouts", hint: "Invented enums / slow ERP locks", value: 2010, colorKey: "amber" },
      { label: "Over-Triggered Safety Refusals", hint: "False-positive compliance blocks", value: 998, colorKey: "blue" },
      { label: "Core Foundation Model Reasoning", hint: "Multi-hop math or constraint misses", value: 731, colorKey: "violet" }
    ],

    paretoBurn: {
      pctAgents: ["0%", "5%", "8%", "15%", "20%", "35%", "50%", "70%", "85%", "100%"],
      costShare: [0, 48, 63, 77, 84, 92, 96, 98.5, 99.5, 100],
      equalLine: [0, 5, 8, 15, 20, 35, 50, 70, 85, 100],
      tierRows: ["Top 8% Runaway Agents", "Mid-Tier 32% Fleet", "Long-Tail 60% Fleet", "4-Tier Router Target"],
      tierSegments: [
        { name: "70B+/Frontier Flagship", values: [78.0, 42.0, 24.0, 8.0], colorKey: "coral", textColor: "#1a0706" },
        { name: "14B Domain Co-Pilot", values: [14.0, 31.0, 26.0, 15.0], colorKey: "amber", textColor: "#1b1103" },
        { name: "8B Fine-Tuned Specialist", values: [6.0, 20.0, 34.0, 49.0], colorKey: "accent", textColor: "#0a0618" },
        { name: "Semantic Cache Direct Hit", values: [2.0, 7.0, 16.0, 28.0], colorKey: "blue", textColor: "#04111f" }
      ]
    },

    routingMargin: [
      { name: "Omnichannel Support", sub: "28.4M closed/mo · High FAQ repetition", legacyPct: -18.4, cascadePct: 74.2 },
      { name: "Retail Concierge", sub: "14.2M closed/mo · Chatty multi-turn sessions", legacyPct: -24.0, cascadePct: 62.5 },
      { name: "Industrial Ops Cloud", sub: "6.9M closed/mo · Heavy manual lookup", legacyPct: -9.6, cascadePct: 66.8 },
      { name: "Legal & GovCloud", sub: "4.1M closed/mo · Long-context contracts", legacyPct: -14.2, cascadePct: 54.6 },
      { name: "Supply Chain Cloud", sub: "11.8M closed/mo · Clean structured payloads", legacyPct: 8.5, cascadePct: 71.4 },
      { name: "FinTech & Tax Cloud", sub: "10.4M closed/mo · High per-ticket pricing", legacyPct: 18.2, cascadePct: 76.0 }
    ],

    boardFaq: [
      {
        tag: "FALSIFIED · CHEAPER APIS != FIX",
        tagTone: "bad",
        q: "Q1: Frontier API prices drop 50% yearly—why build a 4-tier semantic router?",
        a: "59.6% of wasted tokens stem from retry loops and uncached 10k prompts, creating a 19.8s P99 latency cliff. API price cuts never shrink physical inference latency; semantic cache + 8B routing cuts median latency to 0.9s."
      },
      {
        tag: "ROOT CAUSE · DIRTY ENTERPRISE DOCS",
        tagTone: "warn",
        q: "Q2: Why do PoCs score 92%+ accuracy while production drops to 61% in Month 1?",
        a: "PoCs run on 50 clean, hand-picked PDFs. Full rollouts ingest 30,000 legacy drive files with conflicting discount tables and split multi-page cells—46.8% of failures come from feeding bad chunks, not model IQ."
      },
      {
        tag: "PRICING MODEL · OUTCOME BILLING",
        tagTone: "acc",
        q: "Q3: Enterprise buyers resist token-pack renewals—how do we pivot monetization?",
        a: "Shift 100% to Outcome-Based Pricing ($0.25–$0.65 per verified closed ticket). Buyers get deterministic ROI while our 4-tier router slashes compute cost per ticket by 83.2% ($0.53 → $0.09), capturing SaaS-grade margins."
      },
      {
        tag: "R&D DISCIPLINE · KILL BESPOKE SFT",
        tagTone: "blue",
        q: "Q4: Should we fine-tune custom 70B models for every flagship enterprise logo?",
        a: "Halted immediately. Four bespoke 70B SFT engagements averaged 14-week delivery and -31% gross margin. Standardized RAG hygiene + LoRA 8B routers cut delivery to 9 days while lifting accuracy by +11pp."
      }
    ],

    takeaways: [
      {
        num: "IRON LAW 01",
        title: "Retire Gross Token KPIs; Anchor Comp on Cost per Verified Closure",
        desc: "Decouple sales and engineering incentives from raw token volume; reward 24h zero-recontact closed tickets × unit gross margin."
      },
      {
        num: "IRON LAW 02",
        title: "80% of Accuracy Gains Come from RAG Hygiene & Strict Tool Schemas",
        desc: "Pure model reasoning errors account for just 10.4%; enforce document version gating and strict JSON schemas before upgrading model tiers."
      },
      {
        num: "IRON LAW 03",
        title: "Reserve Frontier Models for the Hardest 8% Escalations Only",
        desc: "Absorb 28% via semantic cache and 49% via fine-tuned 8B specialists, keeping expensive frontier models strictly as a fallback."
      }
    ],

    roadmap: [
      { phase: "DAY 01–15 · CIRCUIT BREAK", title: "Loop Breakers & Prefix Caching", kpi: "Wasted Tokens -42%", detail: "Mandate global prompt prefix caching; abort ReAct loops after >=2 consecutive schema errors." },
      { phase: "DAY 16–45 · RAG HYGIENE", title: "Chunk Freshness & Table Parser", kpi: "Retrieval Hit >= 86%", detail: "Deploy automated expired-doc quarantine and cross-page financial table reconstruction." },
      { phase: "DAY 46–70 · CASCADE ROUTER", title: "Full 4-Tier Semantic Routing", kpi: "Unit Cost <= $0.09", detail: "Migrate all 12 delivery clusters to Cache + 8B + 14B + Frontier fallback; P99 <= 5.5s." },
      { phase: "DAY 71–90 · OUTCOME PRICING", title: "Verified-Closure Billing Rollout", kpi: "Gross Margin >= 68%", detail: "Connect 100% of renewing accounts to the 24h zero-recontact reconciliation ledger." }
    ],

    finale: {
      kicker: "2026 ENTERPRISE AI AUDIT VERDICT",
      headline: "The next era of AI won't reward <em>burning the most tokens</em>—<br>it rewards delivering <em>deterministic closures</em> in the fewest steps.",
      subline: "42.8B Raw Token Bloat → 10.1B Net Useful Output · Unit Cost $0.53 → $0.09 (-83.2%) · Blended Gross Margin -12.4% → +68.4%"
    }
  };

  window.DECK_EXTRA = {
    hierarchy: [
      {
        name: "Omnichannel Support",
        weight: 3420,
        headline: "3,420 Active Agents · 54.2% Gold Closure",
        detail: "8 Domain Suites · 20 Workflow Pods · 74% Gross Margin",
        children: [
          {
            name: "Parcel & Address Suite",
            weight: 560,
            children: [
              { name: "In-Transit Reroute Flow", weight: 210 },
              { name: "Locker POD Verifier", weight: 190 },
              { name: "Cold-Chain Delay Care", weight: 160 }
            ]
          },
          {
            name: "Returns & Refund Pod",
            weight: 520,
            children: [
              { name: "Instant Label & Payout", weight: 200 },
              { name: "Damage Vision Claim", weight: 170 },
              { name: "Courier Pickup Reslot", weight: 150 }
            ]
          },
          {
            name: "Billing & Loyalty Q&A",
            weight: 480,
            children: [
              { name: "VIP Tier & Renewal Desk", weight: 180 },
              { name: "Price-Match Reconciler", weight: 160 },
              { name: "Installment Fee Audit", weight: 140 }
            ]
          },
          {
            name: "Cross-Border Support",
            weight: 440,
            children: [
              { name: "Customs Hold Advisory", weight: 240 },
              { name: "Regional Return Depot", weight: 200 }
            ]
          },
          {
            name: "VIP Escalation Guard",
            weight: 410,
            children: [
              { name: "Sentiment Handoff Router", weight: 150 },
              { name: "Policy Promise Guardrail", weight: 140 },
              { name: "24h Zero-Reopen Audit", weight: 120 }
            ]
          },
          {
            name: "Warranty & Repair Desk",
            weight: 370,
            children: [
              { name: "Serial Coverage Lookup", weight: 200 },
              { name: "Loaner Swap Dispatch", weight: 170 }
            ]
          },
          {
            name: "Promo Queue Triage",
            weight: 340,
            children: [
              { name: "Presale Deposit Edit", weight: 185 },
              { name: "Flash-Quota Explain", weight: 155 }
            ]
          },
          {
            name: "Voice Call Summarizer",
            weight: 300,
            children: [
              { name: "Structured CRM Wrap-Up", weight: 165 },
              { name: "Action Pledge Tracker", weight: 135 }
            ]
          }
        ]
      },
      {
        name: "Supply Chain Cloud",
        weight: 2480,
        headline: "2,480 Active Agents · 53pp Suite Spread",
        detail: "7 Domain Suites · 16 Workflow Pods · Schema-Driven",
        children: [
          {
            name: "Automated PO Matcher",
            weight: 460,
            children: [
              { name: "BOM Tiered Price Check", weight: 170 },
              { name: "Lead-Time Change Signoff", weight: 155 },
              { name: "Blanket Quota Deductor", weight: 135 }
            ]
          },
          {
            name: "Safety Stock Replenisher",
            weight: 410,
            children: [
              { name: "Daily Fresh Forecast", weight: 155 },
              { name: "Promo Dark-Store Buffer", weight: 135 },
              { name: "Seasonal Cushion Tuner", weight: 120 }
            ]
          },
          {
            name: "Cross-Hub Arbitrator",
            weight: 380,
            children: [
              { name: "Split-Order Rerouter", weight: 210 },
              { name: "Slow-Mover Rebalancer", weight: 170 }
            ]
          },
          {
            name: "Supplier Lead-Time Bot",
            weight: 350,
            children: [
              { name: "Milestone Pulse Chaser", weight: 195 },
              { name: "Alternate Vendor Scout", weight: 155 }
            ]
          },
          {
            name: "Cold-Chain Telemetry",
            weight: 310,
            children: [
              { name: "IoT Excursion Claim", weight: 170 },
              { name: "Port Reefer Dispatch", weight: 140 }
            ]
          },
          {
            name: "Linehaul Freight Desk",
            weight: 295,
            children: [
              { name: "Backhaul Load Matcher", weight: 160 },
              { name: "Weather Reroute Planner", weight: 135 }
            ]
          },
          {
            name: "Ocean Bill Verifier",
            weight: 275,
            children: [
              { name: "Container Seal Cross-Check", weight: 150 },
              { name: "Demurrage Window Alert", weight: 125 }
            ]
          }
        ]
      },
      {
        name: "FinTech & Tax Cloud",
        weight: 2160,
        headline: "2,160 Active Agents · 74.5% Unit Margin",
        detail: "6 Domain Suites · 13 Workflow Pods · #1 ROI Benchmark",
        children: [
          {
            name: "3-Way VAT Matcher",
            weight: 500,
            children: [
              { name: "Tax Registry Verifier", weight: 190 },
              { name: "Contract-Payout Linker", weight: 165 },
              { name: "Credit-Note Reversal", weight: 145 }
            ]
          },
          {
            name: "T&E Fraud Auditor",
            weight: 430,
            children: [
              { name: "Duplicate & Itinerary Scan", weight: 240 },
              { name: "Policy Tier Gatekeeper", weight: 190 }
            ]
          },
          {
            name: "Customs HS Classifier",
            weight: 380,
            children: [
              { name: "Spec-to-Tariff Mapper", weight: 210 },
              { name: "FTA Origin Treaty Pool", weight: 170 }
            ]
          },
          {
            name: "Bank Recon Agent",
            weight: 320,
            children: [
              { name: "In-Transit Item Matcher", weight: 180 },
              { name: "Multi-FX Gain/Loss Schedule", weight: 140 }
            ]
          },
          {
            name: "R&D Tax Credit Drafter",
            weight: 280,
            children: [
              { name: "Timesheet-Grant Rollup", weight: 160 },
              { name: "Audit Evidence Binder", weight: 120 }
            ]
          },
          {
            name: "Transfer Pricing Desk",
            weight: 250,
            children: [
              { name: "Intercompany Allocation", weight: 140 },
              { name: "Local File Disclosure", weight: 110 }
            ]
          }
        ]
      },
      {
        name: "Retail Concierge",
        weight: 1840,
        headline: "1,840 Active Agents · Chat Turn Bloat",
        detail: "6 Domain Suites · 13 Workflow Pods · High Cache Upside",
        children: [
          {
            name: "CRM Win-Back Stylist",
            weight: 440,
            children: [
              { name: "Refill Cadence Trigger", weight: 165 },
              { name: "VIP Drop Personalizer", weight: 145 },
              { name: "Cross-Category Basket", weight: 130 }
            ]
          },
          {
            name: "Size & Fit Advisor",
            weight: 390,
            children: [
              { name: "Return-History Fit Model", weight: 215 },
              { name: "Ingredient Safety Filter", weight: 175 }
            ]
          },
          {
            name: "Promo Bundle Optimizer",
            weight: 330,
            children: [
              { name: "Tiered Coupon Solver", weight: 185 },
              { name: "Gift Inventory Locker", weight: 145 }
            ]
          },
          {
            name: "Store Associate Co-Pilot",
            weight: 260,
            children: [
              { name: "Competitor Spec Battlecard", weight: 150 },
              { name: "Clienteling Follow-Up Note", weight: 110 }
            ]
          },
          {
            name: "VIP Tier Reactivator",
            weight: 220,
            children: [
              { name: "Churn Risk Early-Warning", weight: 130 },
              { name: "In-Store Tasting Invite", weight: 90 }
            ]
          },
          {
            name: "Live-Commerce Concierge",
            weight: 200,
            children: [
              { name: "Real-Time Spec Q&A", weight: 115 },
              { name: "SKU Stock Sync Guard", weight: 85 }
            ]
          }
        ]
      },
      {
        name: "Legal & GovCloud",
        weight: 1320,
        headline: "1,320 Active Agents · Long-Context Zone",
        detail: "5 Domain Suites · 10 Workflow Pods · RAG Cleanup Target",
        children: [
          {
            name: "Procurement Redline Bot",
            weight: 380,
            children: [
              { name: "Liability Cap Scanner", weight: 220 },
              { name: "Back-to-Back Term Check", weight: 160 }
            ]
          },
          {
            name: "RFP Disqualifier Scanner",
            weight: 310,
            children: [
              { name: "Mandatory Credential Gate", weight: 180 },
              { name: "Pricing Deviation Matrix", weight: 130 }
            ]
          },
          {
            name: "Labor Policy Advisor",
            weight: 240,
            children: [
              { name: "Regional Statute Lookup", weight: 140 },
              { name: "Non-Compete Validity Check", weight: 100 }
            ]
          },
          {
            name: "IP Prior-Art Matcher",
            weight: 210,
            children: [
              { name: "Claim Chart Decomposer", weight: 120 },
              { name: "OSS License Copyleft Scan", weight: 90 }
            ]
          },
          {
            name: "Instant NDA Approval",
            weight: 180,
            children: [
              { name: "Standard Clause Diff", weight: 105 },
              { name: "Venue Allowlist Gate", weight: 75 }
            ]
          }
        ]
      },
      {
        name: "Industrial Ops Cloud",
        weight: 1180,
        headline: "1,180 Active Agents · 3.2s Edge 8B Leader",
        detail: "6 Domain Suites · 12 Workflow Pods · Lowest P99 Latency",
        children: [
          {
            name: "PLC Fault Code Finder",
            weight: 340,
            children: [
              { name: "CNC & PLC Alarm Manual", weight: 195 },
              { name: "Similar Work-Order Recall", weight: 145 }
            ]
          },
          {
            name: "Voice Work-Order Parser",
            weight: 260,
            children: [
              { name: "Shop-Floor Noise ASR Form", weight: 150 },
              { name: "Severity Auto-Dispatch", weight: 110 }
            ]
          },
          {
            name: "Spare-Parts Predictor",
            weight: 210,
            children: [
              { name: "Spindle Vibration Alert", weight: 120 },
              { name: "Critical Spares Min-Max", weight: 90 }
            ]
          },
          {
            name: "Peak-Load Scheduler",
            weight: 160,
            children: [
              { name: "Compressor Off-Peak Shift", weight: 95 },
              { name: "TOU Tariff Arbitrage", weight: 65 }
            ]
          },
          {
            name: "EHS Safety Sentinel",
            weight: 110,
            children: [
              { name: "Hot-Work Permit Verifier", weight: 65 },
              { name: "Hazmat MSDS Quick-Card", weight: 45 }
            ]
          },
          {
            name: "Line Changeover Guide",
            weight: 100,
            children: [
              { name: "Fixture Torque Checklist", weight: 58 },
              { name: "First-Article QC Signoff", weight: 42 }
            ]
          }
        ]
      }
    ],
    clusters: [
      { name: "US East Credit & Banking", note: "Heavy doc retry loops", tokensB: 6.84, trueTsr: 36.5, p99Sec: 22.8, netMargin: 38.2 },
      { name: "APAC Brand E-Commerce", note: "4-Tier router benchmark", tokensB: 5.42, trueTsr: 58.6, p99Sec: 4.1, netMargin: 72.8 },
      { name: "Federal & Legal Cloud", note: "Long-context burn", tokensB: 5.16, trueTsr: 31.4, p99Sec: 25.6, netMargin: 24.5 },
      { name: "Auto Supply Chain Hub", note: "Clean JSON contracts", tokensB: 4.48, trueTsr: 54.2, p99Sec: 4.8, netMargin: 69.4 },
      { name: "Cross-Border Logistics", note: "High cache hit rate", tokensB: 3.95, trueTsr: 52.8, p99Sec: 5.2, netMargin: 67.0 },
      { name: "Global SaaS Tax Audit", note: "#1 Unit Gross Margin", tokensB: 3.62, trueTsr: 56.4, p99Sec: 4.5, netMargin: 74.5 },
      { name: "Omnichannel Retail CRM", note: "Unbounded chat turns", tokensB: 3.38, trueTsr: 33.0, p99Sec: 16.4, netMargin: 29.8 },
      { name: "Smart Factory Edge 8B", note: "#1 Lowest P99 Latency", tokensB: 2.64, trueTsr: 49.5, p99Sec: 3.2, netMargin: 65.2 },
      { name: "Pharma Compliance Pod", note: "Strict guardrail blocks", tokensB: 2.40, trueTsr: 38.2, p99Sec: 14.9, netMargin: 44.0 },
      { name: "Process Energy Ops", note: "Legacy PDF backlog", tokensB: 1.96, trueTsr: 41.0, p99Sec: 9.8, netMargin: 53.6 },
      { name: "Apparel Fast-Fashion", note: "Elastic promo scaling", tokensB: 1.68, trueTsr: 47.8, p99Sec: 5.6, netMargin: 61.5 },
      { name: "EMEA Cross-Border Desk", note: "Slow external APIs", tokensB: 1.27, trueTsr: 35.8, p99Sec: 18.7, netMargin: 41.2 }
    ]
  };

  function makeCue(text, holdMs) {
    var parts = text.split(/(?<=[.!?;,])\s+/).filter(Boolean);
    var total = parts.reduce(function (a, s) { return a + s.length; }, 0) || 1;
    var acc = 0;
    var ends = parts.map(function (s) {
      acc += s.length;
      return Number((acc / total).toFixed(3));
    });
    if (ends.length) ends[ends.length - 1] = 1;
    var dur = Math.max(3.8, Number((text.split(/\s+/).length / 2.65).toFixed(2)));
    return { dur: dur, hold: holdMs || 5600, text: text, segs: parts, ends: ends };
  }

  window.VOICE_TIMELINE = {
    "cover": [makeCue("Welcome to the Kintavrel AI twenty twenty-six production audit. Our orbital stage maps twelve thousand four hundred active agents, across six enterprise clouds.", 7600)],
    "ledger-scope": [
      makeCue("On paper, monthly gateway throughput surged six point four times, reaching forty-two point eight billion tokens.", 5800),
      makeCue("Yet reconciling four ledgers shows human re-contact tracking covers just seventy-nine percent, hiding massive false closures.", 6200)
    ],
    "token-waterfall": [
      makeCue("Let us decontaminate all forty-two point eight billion monthly tokens, to see where compute budget actually goes.", 5200),
      makeCue("Stripping twenty-eight percent retry loops, thirty-one percent uncached system prompts, and seventeen percent abandoned chats.", 6200),
      makeCue("Net useful tokens resolving real tickets stand at ten point one billion, or just twenty-three point five percent.", 5800)
    ],
    "audit-redlines": [
      makeCue("Before reviewing cluster metrics, we enforce three statistical red-lines: offline evals drop fifty-three points in production.", 5800),
      makeCue("Most critically, never equate token burn with customer value; runaway retry loops actively hurt renewal rates.", 5800)
    ],
    "ch-01": [makeCue("Chapter One: stripping Q3 free-credit subsidies to measure fixed-cohort ticket closures.", 5400)],
    "cohort-divergence": [
      makeCue("Headline gateway token volume surged five hundred forty percent by December, fueled by Q3 free trial credits.", 5400),
      makeCue("Locking our Q1 cohort of four hundred twenty paying tenants, true closed tickets grew a modest thirty-eight percent.", 5600),
      makeCue("That five-fold divergence proves raw token inflation failed to translate into deeper workflow retention.", 5600)
    ],
    "latency-trap": [
      makeCue("Weekly reports show mean response latency under four seconds across all six enterprise workflows.", 5400),
      makeCue("Splitting P50 median from P99 tail exposes the trap: supply orchestration P99 hits twenty-six point four seconds.", 6200),
      makeCue("Telemetry confirms sixty-four percent of users abandon sessions once end-to-end wait exceeds eight seconds.", 5600)
    ],
    "suite-span": [
      makeCue("Even on the exact same frontier model, task resolution spans fifty-three percentage points across suites.", 5800),
      makeCue("Success depends on strict tool schema contracts, not foundation model parameter count.", 5800)
    ],
    "ch-02": [makeCue("Chapter Two: tracing five-stage session attrition and GPU Pareto concentration.", 5400)],
    "agent-funnel": [
      makeCue("We map one hundred eighty-four million monthly sessions onto thirty-six hundred live particles.", 5000),
      makeCue("Policy and intent guardrails filter out fifteen point two percent off-topic or unauthorized requests.", 4800),
      makeCue("Hybrid RAG retrieval drops another fifteen percent where authoritative chunks are missing or expired.", 4800),
      makeCue("Sixty-one point eight percent finish tool calls without human handoff, our traditional surface success rate.", 5000),
      makeCue("Auditing twenty-four hour re-contacts leaves forty-one point two percent gold true closures.", 5800)
    ],
    "failure-ring": [
      makeCue("Root-cause tracing across seventy million failed sessions overturns engineering intuition.", 5400),
      makeCue("Teams blamed model IQ for sixty-five percent of bugs, yet core reasoning errors represent just ten point four percent.", 5600),
      makeCue("Stale RAG chunks and tool schema hallucinations drive seventy-five point four percent of all failures.", 5800)
    ],
    "pareto-burn": [
      makeCue("Compute spend follows an extreme Pareto curve: eight percent of runaway agents burn sixty-three percent of GPU budget.", 5400),
      makeCue("Those runaway instances route seventy-eight percent of routine lookups straight into expensive frontier models.", 5600),
      makeCue("Our target four-tier router absorbs seventy-seven percent via semantic cache and specialist eight-billion models.", 5600)
    ],
    "ch-03": [makeCue("Chapter Three: reversing negative gross margins via four-tier semantic cascade routing.", 5400)],
    "routing-margin": [
      makeCue("Routing all traffic to frontier models pushed four of six clouds into negative gross margins.", 5600),
      makeCue("Deploying our four-tier semantic cascade router flips every cloud profitable, topping seventy-four percent in Support and Tax.", 6000),
      makeCue("Compute cost per verified closed ticket plunges eighty-three point two percent, from fifty-three cents to nine cents.", 5800)
    ],
    "cluster-rank": [
      makeCue("Re-ranking twelve delivery clusters: US East Banking leads raw token burn due to heavy document retries.", 5200),
      makeCue("Switching to Gold True Resolution puts APAC E-Commerce first at fifty-eight point six percent.", 5200),
      makeCue("Sorting ascending by P99 latency crowns Smart Factory Edge at three point two seconds.", 5200),
      makeCue("Ranking by unit gross margin puts Global SaaS Tax first at seventy-four point five percent.", 5200),
      makeCue("Four lenses prove one rule: disciplined model routing beats brute-force token consumption.", 5800)
    ],
    "board-faq": [
      makeCue("Addressing four investment committee questions: cheaper APIs cannot fix nineteen-second tail latency.", 5800),
      makeCue("We pivot monetization from token packs to outcome-based pricing, and halt bespoke seventy-billion fine-tuning.", 5800),
      makeCue("Every cent saved by semantic routing now flows directly into software gross margin.", 5400)
    ],
    "action-roadmap": [
      makeCue("Three iron laws anchor execution: retire gross token KPIs, clean RAG chunks first, and cap frontier fallback at eight percent.", 5600),
      makeCue("Days one to forty-five enforce loop circuit breakers, prefix caching, and expired document quarantine.", 5600),
      makeCue("By Day ninety, full semantic routing and outcome billing lock blended gross margin above sixty-eight percent.", 5800)
    ],
    "finale": [makeCue("The next era of AI rewards deterministic closures in the fewest steps, not burning the most tokens. Thank you.", 7600)]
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

  var D = window.DECK_DATA;
  var X = window.DECK_EXTRA;
  var PALETTE = Animator.PALETTE, reveal = Animator.reveal, rollNumber = Animator.rollNumber, after = Animator.after, make = Animator.make, seededRandom = Animator.seededRandom;

  function mountThemeSwitcherEn() {
    var stageEl = document.getElementById("cd-stage");
    if (!stageEl || document.getElementById("cd-theme-switcher")) return;
    var themes = [
      { id: "violet", color: "#A794FF", label: "Violet (AI Default)" },
      { id: "emerald", color: "#2DD48F", label: "Emerald (Growth)" },
      { id: "cobalt", color: "#4BA3FF", label: "Cobalt (Cloud)" },
      { id: "amber", color: "#F7B249", label: "Amber (Cost)" },
      { id: "crimson", color: "#FF6B63", label: "Crimson (Risk)" }
    ];
    var bar = make("div", "");
    bar.id = "cd-theme-switcher";
    var html = "<span>Theme</span>";
    themes.forEach(function (t) {
      var cls = t.id === (D.theme || "violet") ? "is-active" : "";
      html += '<button type="button" class="' + cls + '" data-t="' + t.id + '" title="' + t.label + '" style="background:' + t.color + '"></button>';
    });
    bar.innerHTML = html;
    stageEl.appendChild(bar);
    bar.querySelectorAll("button").forEach(function (btn) {
      btn.addEventListener("click", function (ev) {
        ev.stopPropagation();
        var chosen = btn.getAttribute("data-t");
        D.theme = chosen;
        stageEl.setAttribute("data-theme", chosen);
        Animator.syncThemeTokens();
        bar.querySelectorAll("button").forEach(function (b) { b.classList.toggle("is-active", b === btn); });
        if (window.OrbitalStage) OrbitalStage.setMode(stageEl.getAttribute("data-slide") === "cover" ? "home" : "dim");
      });
    });
    window.__mountLangToggle(bar, true);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountThemeSwitcherEn);
  else mountThemeSwitcherEn();

  /* 01. Cover */
  SlideComposer.register({
    id: "cover", section: "Overview", label: "Orbital Map", backdrop: "home", holds: [7600],
    mount: function (el) {
      el.innerHTML =
        '<div class="cd-hero-scrim"></div>' +
        '<div class="cd-hero-block">' +
          '<div class="cd-kicker cd-enter">' + D.meta.kicker + "</div>" +
          '<h1 class="cd-hero-title cd-enter cd-blur" style="font-size:66px">Kintavrel AI 2026<br>Token Audit<small class="cd-num">' + D.meta.badge + "</small></h1>" +
          '<p class="cd-hero-sub cd-enter">' + D.meta.subtitle + "</p>" +
          '<div class="cd-hero-kpis">' +
            '<div class="cd-enter"><b class="cd-num is-accent">42.8B</b><span>Q4 Monthly Raw Gateway Tokens</span></div>' +
            '<div class="cd-enter"><b class="cd-num">12,400</b><span>Production Agent Instances</span></div>' +
            '<div class="cd-enter"><b class="cd-num">41.2%</b><span>Gold True Closure (No 24h Re-Open)</span></div>' +
            '<div class="cd-enter"><b class="cd-num is-accent">-83.2%</b><span>4-Tier Router Unit Cost Drop</span></div>' +
          "</div>" +
        "</div>" +
        '<div class="cd-hero-key cd-enter cd-fade-only">' +
          "<span>Tip: Click any right-hand orbital cluster to zoom camera · Top-right dots switch all 5 built-in dark themes live</span>" +
        "</div>";
      return [function () {
        OrbitalStage.playBoot();
        OrbitalStage.setProtectedZones(SlideComposer.measureTextRanges(el, ".cd-hero-block .cd-kicker, .cd-hero-title, .cd-hero-sub, .cd-hero-kpis b, .cd-hero-kpis span, .cd-hero-key span"));
        reveal(el.querySelectorAll(".cd-enter"), { delay: 380, stagger: 140 });
      }];
    }
  });

  /* 02. Ledger Scope */
  SlideComposer.register({
    id: "ledger-scope", section: "Reconciliation", label: "Four Ledgers", backdrop: "dim", holds: [5800, 6200],
    mount: function (el) {
      var canvas = SlideComposer.scaffold(el, {
        kicker: "ACT 01 · AUDIT SCOPE & FOUR LEDGERS",
        title: "Behind <em>42.8B monthly tokens</em> sit four misaligned operational ledgers",
        lead: "Without linking ticket finality and 24h human re-contacts, soaring API volume masks retry noise",
        split: true
      });
      var sc = D.ledgerScope;
      var chipsHtml = "";
      sc.chips.forEach(function (c, i) {
        chipsHtml += '<div class="ai-chip-box cd-enter"><b class="cd-num" data-chip="' + i + '">0</b><span>' + c.label + "</span></div>";
      });
      var left = make("div", "ai-scope-left",
        '<div class="ai-mega-num cd-enter"><b class="cd-num" id="ai-hero-tok">0</b><small>' + sc.heroUnit + "</small><span>" + sc.heroCaption + "</span></div>" +
        '<div class="ai-chip-grid">' + chipsHtml + "</div>"
      );
      var ledgerHtml = "";
      sc.ledgers.forEach(function (lg) {
        ledgerHtml += '<div class="ai-ledger-item cd-enter" style="--fill-w:' + lg.pct + '%"><strong>' + lg.name + '</strong><b class="cd-num">' + lg.val + '</b><div class="ai-ledger-track"><i></i></div><p>' + lg.note + "</p></div>";
      });
      var right = make("div", "ai-scope-right", ledgerHtml);
      canvas.appendChild(left); canvas.appendChild(right);
      var heroEl = left.querySelector("#ai-hero-tok"), chipEls = left.querySelectorAll("[data-chip]"), ledgerRows = right.querySelectorAll(".ai-ledger-item");
      return [
        function () {
          SlideComposer.revealHeader(el);
          reveal(left.querySelectorAll(".cd-enter"), { delay: 220, stagger: 100 });
          rollNumber(heroEl, sc.heroTokens, { decimals: 1, duration: 1200, delay: 240 });
          sc.chips.forEach(function (c, idx) {
            rollNumber(chipEls[idx], c.num, { decimals: c.decimals || 0, prefix: c.prefix || "", suffix: c.suffix || "", duration: 1050, delay: 360 + idx * 90 });
          });
        },
        function () {
          reveal(ledgerRows, { delay: 120, stagger: 130 });
          ledgerRows.forEach(function (row, idx) { after(240 + idx * 140, function () { row.classList.add("is-filled"); }); });
        }
      ];
    }
  });

  /* 03. Token Waterfall */
  SlideComposer.register({
    id: "token-waterfall", section: "Reconciliation", label: "Token Waterfall", backdrop: "dim", holds: [5200, 6200, 5800],
    mount: function (el) {
      var canvas = SlideComposer.scaffold(el, {
        kicker: "ACT 01 · TOKEN BLOAT DECONTAMINATION",
        title: "Stripping retries and uncached prompts leaves <em>23.5% net useful tokens</em>",
        lead: "Nearly 60% of GPU spend evaporates into JSON retry loops and uncached 10k-token system prompts"
      });
      var wrap = SlideComposer.card("Q4 Monthly Gateway Token Decontamination Waterfall (Billions of Tokens)", "Net Useful Tokens = autonomous ticket closure with zero human re-contact within 24 hours");
      var wf = make("div", "ai-waterfall");
      var items = D.tokenWaterfall, laneW = 100 / items.length, H = 390;
      items.forEach(function (it, idx) {
        var cls = "ai-wf-lane" + (it.kind === "cut" ? " is-cut" : it.kind === "final" ? " is-final" : "");
        var lane = make("div", cls);
        lane.style.left = idx * laneW + "%"; lane.style.width = laneW + "%";
        var topPx = 46 + (it.topPct / 100) * H, barH = Math.max(18, (it.heightPct / 100) * H);
        lane.innerHTML =
          '<div class="ai-wf-num cd-num" style="top:' + (topPx - 40) + 'px">' + it.valText + "</div>" +
          '<div class="ai-wf-pillar" style="top:' + topPx + "px;height:" + barH + 'px"></div>' +
          '<div class="ai-wf-title">' + it.name + '</div><div class="ai-wf-note">' + it.desc + "</div>";
        wf.appendChild(lane);
      });
      wrap.bodySlot.appendChild(wf); canvas.appendChild(wrap);
      var lanes = wf.querySelectorAll(".ai-wf-lane");
      return [
        function () { SlideComposer.revealHeader(el); reveal(wrap, { delay: 180 }); after(340, function () { lanes[0].classList.add("is-active"); }); },
        function () { [1, 2, 3].forEach(function (idx, k) { after(180 + k * 280, function () { lanes[idx].classList.add("is-active"); }); }); },
        function () { after(200, function () { lanes[4].classList.add("is-active"); }); }
      ];
    }
  });

  /* 04. Redlines */
  SlideComposer.register({
    id: "audit-redlines", section: "Reconciliation", label: "Red-Lines", backdrop: "dim", holds: [5800, 5800],
    mount: function (el) {
      var canvas = SlideComposer.scaffold(el, {
        kicker: "ACT 01 · STATISTICAL RED-LINES",
        title: "Offline evals vs. live production: a <em>53-point</em> reality gap",
        lead: "Three mandatory anti-vanity rules govern every cluster benchmark in this briefing"
      });
      var grid = make("div", "ai-redline-grid");
      D.redlines.forEach(function (r) {
        grid.appendChild(make("div", "ai-redline-card cd-enter" + (r.isKey ? " is-primary" : ""), "<span>" + r.code + "</span><h3>" + r.title + "</h3><p>" + r.body + "</p>"));
      });
      var callout = make("div", "cd-callout is-accent cd-enter", "<b>Reporting Governance:</b> Effective immediately, weekly dashboards retire Gross Gateway Tokens and Mean Latency in favor of <b>24h Zero-Recontact Closure Rate</b> and <b>P50 / P99 Latency</b>.");
      canvas.appendChild(grid); canvas.appendChild(callout);
      var cards = grid.querySelectorAll(".ai-redline-card");
      return [
        function () { SlideComposer.revealHeader(el); reveal([cards[0], cards[1]], { delay: 240, stagger: 180 }); },
        function () { reveal(cards[2], { delay: 160 }); reveal(callout, { delay: 460 }); }
      ];
    }
  });

  /* 05. Chapter 1 */
  SlideComposer.addChapter({
    id: "ch-01", section: "Cohort Reality", num: "CHAPTER 01", title: "Headline Surge vs. <em>Fixed Cohorts</em>",
    metricsHtml: '<span>Raw Token Index <b class="cd-num">6.4×</b></span><span>Q1 Cohort Closures <b class="cd-num">+38%</b></span><span>Orchestration P99 <b class="cd-num">26.4s</b></span>',
    summary: "Stripping Q3 promotional credit giveaways to inspect organic workflow growth and tail latency"
  });

  /* 06. Cohort Divergence */
  SlideComposer.register({
    id: "cohort-divergence", section: "Cohort Reality", label: "Cohort Divergence", backdrop: "dim", holds: [5400, 5600, 5600],
    mount: function (el) {
      var canvas = SlideComposer.scaffold(el, {
        kicker: "ACT 02 · HEADLINE INFLATION VS FIXED COHORT",
        title: "Gateway tokens surged 540%, yet Q1 cohort <em>closed tickets</em> grew 38%",
        lead: "Q3 free compute vouchers drove dashed-line token inflation while fixed-cohort closures grew steadily",
        split: true
      });
      var panel = SlideComposer.card("FY2026 Indexed Monthly Trajectory (Jan = 100)", "Dashed: Platform Raw Token Index | Solid: Q1 Fixed Cohort (420 Paying Tenants) Verified Closures", 1140);
      var chart = PlotKit.trendLine({
        width: 1080, height: 490, categories: D.cohortTrend.months, maxY: 700, gridSteps: 5, yCaption: "Index (Jan = 100)",
        zones: [{ fromIndex: 6, toIndex: 8, padPx: 18, label: "Q3 Free Token Credit Promo" }],
        callouts: [
          { index: 8, value: 538, dy: -46, dx: -10, color: PALETTE.coral, text: "Trial Retry Surge 5.4×" },
          { index: 11, value: 138, dy: -48, dx: -70, color: PALETTE.accent, text: "Fixed Cohort +38%" }
        ],
        series: [
          { name: "Raw Gateway Tokens", values: D.cohortTrend.rawTokenIdx, color: PALETTE.coral, dashed: true, strokeWidth: 3.5 },
          { name: "Q1 Cohort Closures", values: D.cohortTrend.fixedCohortIdx, color: PALETTE.accent, fillArea: true, strokeWidth: 4.5 }
        ]
      });
      panel.bodySlot.appendChild(chart.el);
      var aside = make("div", "cd-aside",
        '<div class="cd-stat-hero cd-enter"><b class="cd-num">5.0×</b><span>Gap Between Raw Token Surge &amp; Cohort Closure Growth</span></div>' +
        '<p class="cd-enter">Q3 distributed <b>$1.7M in free token vouchers</b>, onboarding experimental agents with unbounded retry loops that spiked monthly throughput by <b>94%</b>.</p>' +
        '<div class="cd-callout is-coral cd-enter"><b>Retention Alert:</b> Once vouchers expired, only <b>6.8%</b> of promo accounts converted to paid contracts; organic ARR still rests on legacy cohorts.</div>' +
        '<div class="cd-kpi-strip cd-enter"><div><b class="cd-num" style="color:var(--cd-coral)">+540%</b><span>Headline Token Inflation</span></div><div><b class="cd-num" style="color:var(--cd-accent)">+38%</b><span>Fixed-Cohort True Closures</span></div></div>'
      );
      canvas.appendChild(panel); canvas.appendChild(aside);
      var asideBlocks = aside.querySelectorAll(".cd-enter");
      return [
        function () { SlideComposer.revealHeader(el); reveal(panel, { delay: 160 }); chart.showGrid(220); chart.showZone(0, 420); chart.traceSeries(0, { delay: 360, duration: 1500 }); chart.showCallout(0, 1550); },
        function () { chart.traceSeries(1, { delay: 180, duration: 1500 }); chart.showCallout(1, 1450); },
        function () { reveal(asideBlocks, { delay: 140, stagger: 150 }); }
      ];
    }
  });

  /* 07. Latency Trap */
  SlideComposer.register({
    id: "latency-trap", section: "Cohort Reality", label: "Tail Latency", backdrop: "dim", holds: [5400, 6200, 5600],
    mount: function (el) {
      var canvas = SlideComposer.scaffold(el, {
        kicker: "ACT 02 · MEAN VS MEDIAN & P99 TAIL LATENCY",
        title: "2.4s mean latency looks healthy, yet <em>26.4s P99 tails</em> drive 64% drop-off",
        lead: "Short greetings depress arithmetic means while multi-hop serial tool calls stall user sessions",
        split: true
      });
      var panel = SlideComposer.card("End-to-End Response Latency: Reported Mean vs. P50 Median & P99 Tail (Seconds)", "Redline Threshold: 8.0s user patience cliff (session abandonment jumps to 64% above 8s)", 1140);
      var bars = PlotKit.morphBars({ width: 1080, height: 480, categories: D.latencyTrap.scenes, maxGroups: 2 });
      panel.bodySlot.appendChild(bars.el);
      var aside = make("div", "cd-aside",
        '<div class="cd-stat-hero cd-enter"><b class="cd-num" style="color:var(--cd-coral)">64%</b><span>Session Abandonment Rate When Wait Exceeds 8s</span></div>' +
        '<p class="cd-enter">In <b>Supply Orchestration</b>, P50 median sits at <b>3.1s</b>, yet ERP lock contention and serial retries push P99 tail latency to <b>26.4s</b>.</p>' +
        '<div class="cd-callout is-accent cd-enter"><b>Engineering Fix:</b> Replace serial ReAct hops with <b>streaming stage updates + parallel tool prefetch</b>, plus a hard 6s sub-call timeout fallback.</div>' +
        '<div class="cd-kpi-strip cd-enter"><div><b class="cd-num">1.3s</b><span>Platform P50 Median</span></div><div><b class="cd-num" style="color:var(--cd-coral)">19.8s</b><span>Blended P99 Tail</span></div></div>'
      );
      canvas.appendChild(panel); canvas.appendChild(aside);
      return [
        function () { SlideComposer.revealHeader(el); reveal(panel, { delay: 160 }); bars.update({ unit: "s", decimals: 1, maxY: 10, series: [{ name: "Weekly Report: Arithmetic Mean", values: D.latencyTrap.meanSec, color: PALETTE.blue }] }); },
        function () {
          bars.update({
            unit: "s", decimals: 1, maxY: 30, threshold: { value: 8.0, label: "8.0s Abandonment Cliff" },
            series: [
              { name: "P50 Median (Typical UX)", values: D.latencyTrap.p50Sec, color: PALETTE.accent },
              { name: "P99 Tail (Multi-Hop Stall)", values: D.latencyTrap.p99Sec, color: PALETTE.coral }
            ]
          });
        },
        function () { reveal(aside.querySelectorAll(".cd-enter"), { delay: 140, stagger: 150 }); }
      ];
    }
  });

  /* 08. Suite Span */
  SlideComposer.register({
    id: "suite-span", section: "Cohort Reality", label: "Suite Dispersion", backdrop: "dim", holds: [5800, 5800],
    mount: function (el) {
      var canvas = SlideComposer.scaffold(el, {
        kicker: "ACT 02 · INTRA-MODEL DISPERSION",
        title: "On the exact same frontier model, suite closure spans <em>53 percentage points</em>",
        lead: "Production reliability is governed by strict tool schema contracts, not model parameter count",
        split: true
      });
      var panel = SlideComposer.card("Intra-Cloud Task Resolution Span: Worst Suite vs. Best Suite (%)", "Left Slate Dot: Open-ended negotiation | Right Violet Dot: Strict JSON schema workflow", 1140);
      var span = PlotKit.rangeSpan({ width: 1080, nameWidth: 250, rowHeight: 68, railPad: [130, 140], maxVal: 100, decimals: 1, items: D.suiteSpan });
      panel.bodySlot.appendChild(span.el);
      var aside = make("div", "cd-aside",
        '<div class="cd-stat-hero cd-enter"><b class="cd-num">53.0pp</b><span>Max Intra-Cloud Closure Gap (Supply Chain Cloud)</span></div>' +
        '<p class="cd-enter">Where inputs and outputs enforce <b>strict enum contracts</b> (PO matching, 3-way VAT audit), autonomous closure holds steady at <b>86%–88%</b>.</p>' +
        '<div class="cd-callout cd-enter"><b>Deployment Gate:</b> Workflows lacking deterministic SOP rules may never promise full autonomy—deploy strictly as <b>AI Draft + 1-Click Human Approve</b>.</div>'
      );
      canvas.appendChild(panel); canvas.appendChild(aside);
      return [
        function () { SlideComposer.revealHeader(el); reveal(panel, { delay: 160 }); span.expand(280, 110); },
        function () { reveal(aside.querySelectorAll(".cd-enter"), { delay: 160, stagger: 160 }); }
      ];
    }
  });

  /* 09. Chapter 2 */
  SlideComposer.addChapter({
    id: "ch-02", section: "Attribution & Pareto", num: "CHAPTER 02", title: "Failure Attribution &amp; <em>GPU Pareto</em>",
    metricsHtml: '<span>Gold True Closure <b class="cd-num">41.2%</b></span><span>RAG + Tool Bugs <b class="cd-num">75.4%</b></span><span>Top 8% Agent Burn <b class="cd-num">63%</b></span>',
    summary: "Tracing five-layer session attrition across 184M sessions and isolating runaway compute concentration"
  });

  /* 10. Agent Funnel */
  SlideComposer.register({
    id: "agent-funnel", section: "Attribution & Pareto", label: "Particle Funnel", backdrop: "off", holds: [5000, 4800, 4800, 5000, 5800],
    mount: function (el) {
      var canvas = SlideComposer.scaffold(el, {
        kicker: "ACT 03 · 184M SESSIONS FIVE-STAGE FUNNEL",
        title: "Across 184M sessions, only <em>41.2%</em> achieve verified 24h zero-recontact closure",
        lead: "Traditional 61.8% surface resolution hides 20.6 points of hallucinated answers and next-day re-opens",
        split: true
      });
      var stages = D.funnelStages;
      var listHtml = "";
      stages.forEach(function (st) { listHtml += '<li><b class="cd-num">' + st.pct.toFixed(1) + "%</b><span>" + st.label + "</span></li>"; });
      var side = make("div", "ai-funnel-side", '<div class="ai-fn-stage"></div><div class="ai-fn-big cd-num"></div><div class="ai-fn-rate cd-num"></div><p class="ai-fn-caption"></p><ul class="ai-fn-steps">' + listHtml + "</ul>");
      var W = 1220, H = 550, N = 3600, COLS = 75, ROWS = 48;
      var cloudPanel = make("div", "cd-panel cd-enter", "");
      cloudPanel.style.width = "1268px"; cloudPanel.style.padding = "18px 22px";
      var cloud = PlotKit.particleCloud(W, H, N, { colors: [PALETTE.dim, PALETTE.blue, PALETTE.amber, PALETTE.accent], circular: true });
      cloudPanel.appendChild(cloud.el);
      canvas.appendChild(side); canvas.appendChild(cloudPanel);
      var prng = seededRandom(202604), jitterX = new Float32Array(N), jitterY = new Float32Array(N), rankOrder = new Float32Array(N);
      for (var i = 0; i < N; i++) { jitterX[i] = (prng() - 0.5) * 6; jitterY[i] = (prng() - 0.5) * 6; rankOrder[i] = i / N; }
      function gridPos(k) {
        return { x: 24 + (k % COLS) * ((W - 48) / (COLS - 1)) + jitterX[k] * 0.45, y: 24 + Math.floor(k / COLS) * ((H - 48) / (ROWS - 1)) + jitterY[k] * 0.45 };
      }
      cloud.seedLayout(function (k) { var p = gridPos(k); return { x: p.x, y: p.y, alpha: 0.85, size: 5.2, colorIdx: 1 }; });
      var stageLbl = side.querySelector(".ai-fn-stage"), bigNum = side.querySelector(".ai-fn-big"), rateLbl = side.querySelector(".ai-fn-rate"), capLbl = side.querySelector(".ai-fn-caption"), liNodes = side.querySelectorAll(".ai-fn-steps li");
      function applyStage(stepIdx) {
        var st = stages[stepIdx], keepRatio = st.pct / 100;
        stageLbl.textContent = "STAGE 0" + (stepIdx + 1) + " · " + st.label;
        bigNum.textContent = st.countText;
        bigNum.classList.toggle("is-gold", stepIdx === 4);
        rateLbl.textContent = "Retained " + st.pct.toFixed(1) + "% (1 particle ≈ 51k sessions)";
        capLbl.textContent = st.desc;
        liNodes.forEach(function (li, idx) { li.classList.toggle("is-passed", idx < stepIdx); li.classList.toggle("is-focus", idx === stepIdx); });
        var colIdx = stepIdx === 4 ? 3 : stepIdx === 3 ? 2 : 1;
        cloud.morphTo(function (k) {
          var base = gridPos(k);
          if (rankOrder[k] < keepRatio) return { x: base.x, y: base.y, alpha: 0.92, size: stepIdx === 4 ? 5.8 : 5.2, colorIdx: colIdx, phase: rankOrder[k] * 0.5 };
          return { x: base.x + jitterX[k] * 2.2, y: H - 18 - (rankOrder[k] - keepRatio) * 55, alpha: 0.09, size: 3.0, colorIdx: 0, phase: (1 - rankOrder[k]) * 0.6 };
        }, { duration: 950, spread: 360 });
      }
      return [
        function () { SlideComposer.revealHeader(el); reveal(cloudPanel, { delay: 120 }); applyStage(0); },
        function () { applyStage(1); }, function () { applyStage(2); }, function () { applyStage(3); }, function () { applyStage(4); }
      ];
    }
  });

  /* 11. Failure Ring */
  SlideComposer.register({
    id: "failure-ring", section: "Attribution & Pareto", label: "Root Causes", backdrop: "dim", holds: [5400, 5600, 5800],
    mount: function (el) {
      var canvas = SlideComposer.scaffold(el, {
        kicker: "ACT 03 · ROOT-CAUSE ATTRIBUTION OF 70.29M FAILURES",
        title: "Nearly half of failures stem from <em>stale RAG chunks</em>; model IQ is 10.4%",
        lead: "R&D surveys blamed 'weak models' for 65% of bugs, yet blind trace audits prove the opposite",
        split: true
      });
      var leftCard = SlideComposer.card("Subjective R&D Survey vs. Blind Trace Audit (%)", "Baseline: 70.29M non-closed sessions & 5,000 blind human trace audits", 760);
      var compareBar = PlotKit.hundredBar({
        width: 700, labelWidth: 185, rows: ["R&D Subjective Blame", "Blind Trace Reality"],
        segments: [
          { name: "Model Reasoning IQ", values: [65.0, 10.4], color: PALETTE.violet, textColor: "#0c071c" },
          { name: "Stale RAG Chunks", values: [18.0, 46.8], color: PALETTE.coral, textColor: "#1f0706" },
          { name: "Tool Schema / Timeout", values: [12.0, 28.6], color: PALETTE.amber, textColor: "#1e1204" },
          { name: "Over-Strict Guardrail", values: [5.0, 14.2], color: PALETTE.blue, textColor: "#051220" }
        ]
      });
      var noteBox = make("div", "cd-callout is-accent cd-enter", "<b>Budget Reallocation:</b> Freeze <b>$2.1M in Q1 frontier API expansion</b> and redirect 40% into automated RAG chunk freshness gating and schema contract testing.");
      leftCard.bodySlot.appendChild(compareBar.el); leftCard.bodySlot.appendChild(noteBox);
      var rightCard = SlideComposer.card("70.29M Failed Sessions by Root Cause (×10k Sessions)", "75.4% of production failures are eliminable via RAG hygiene & strict JSON schemas", 920);
      var slices = D.failureSlices.map(function (s) { return { label: s.label, hint: s.hint, value: s.value, color: PALETTE[s.colorKey] || PALETTE.accent }; });
      var ring = PlotKit.ringBreakdown({ diameter: 300, thickness: 44, center: { value: "75.4%", label: "Engineering-Fixable Share" }, slices: slices });
      rightCard.bodySlot.appendChild(ring.el);
      canvas.appendChild(leftCard); canvas.appendChild(rightCard);
      return [
        function () { SlideComposer.revealHeader(el); reveal(rightCard, { delay: 180 }); ring.reveal(280); },
        function () { reveal(leftCard, { delay: 140 }); compareBar.expand(260); },
        function () { reveal(noteBox, { delay: 180 }); }
      ];
    }
  });

  /* 12. Pareto Burn */
  SlideComposer.register({
    id: "pareto-burn", section: "Attribution & Pareto", label: "GPU Pareto", backdrop: "dim", holds: [5400, 5600, 5600],
    mount: function (el) {
      var canvas = SlideComposer.scaffold(el, {
        kicker: "ACT 03 · PARETO CONCENTRATION & MODEL OVERKILL",
        title: "Top <em>8% runaway agents</em> burn 63% of GPU spend on routine queries",
        lead: "Without semantic routing, 78% of parcel-tracking and address lookups hit frontier models",
        split: true
      });
      var leftCard = SlideComposer.card("Agent Fleet GPU Spend Lorenz Concentration Curve", "X-Axis: Cumulative % of Agents (Sorted by Spend) | Y-Axis: Cumulative % of GPU Spend", 820);
      var lorenz = PlotKit.trendLine({
        width: 760, height: 455, categories: D.paretoBurn.pctAgents, maxY: 100, unit: "%", tailLabels: false,
        padding: { left: 68, right: 28, top: 26, bottom: 48 },
        callouts: [
          { index: 2, value: 63, dy: -46, dx: 48, color: PALETTE.coral, text: "Top 8% Burn 63% of Budget" },
          { index: 4, value: 84, dy: -38, dx: 48, color: PALETTE.amber, text: "Top 20% Burn 84%" }
        ],
        series: [
          { name: "Equal Spend Baseline", values: D.paretoBurn.equalLine, color: PALETTE.slate, dashed: true, showDots: false, strokeWidth: 2 },
          { name: "Actual GPU Spend Share", values: D.paretoBurn.costShare, color: PALETTE.coral, fillArea: true, strokeWidth: 4.5 }
        ]
      });
      leftCard.bodySlot.appendChild(lorenz.el);
      var rightCard = SlideComposer.card("Traffic Model-Tier Mix vs. 4-Tier Semantic Router Target (%)", "Target Mix: Semantic Cache (28%) + 8B Specialist (49%) + 14B Co-Pilot (15%) + Frontier (8%)", 868);
      var hbar = PlotKit.hundredBar({
        width: 810, labelWidth: 190, rows: D.paretoBurn.tierRows,
        segments: D.paretoBurn.tierSegments.map(function (seg) { return { name: seg.name, values: seg.values, color: PALETTE[seg.colorKey] || PALETTE.accent, textColor: seg.textColor }; })
      });
      var tip = make("div", "cd-callout is-accent cd-enter", "<b>Fastest ROI Lever:</b> Attaching semantic cache + 8B intent routing to just the <b>top 990 runaway agents (Top 8%)</b> eliminates nearly half of company-wide compute waste in 3 weeks.");
      rightCard.bodySlot.appendChild(hbar.el); rightCard.bodySlot.appendChild(tip);
      canvas.appendChild(leftCard); canvas.appendChild(rightCard);
      return [
        function () { SlideComposer.revealHeader(el); reveal(leftCard, { delay: 160 }); lorenz.showGrid(200); lorenz.traceAll({ delay: 280, duration: 1400 }); lorenz.showCallout(0, 1300); lorenz.showCallout(1, 1550); },
        function () { reveal(rightCard, { delay: 150 }); hbar.expand(260); },
        function () { reveal(tip, { delay: 180 }); }
      ];
    }
  });

  /* 13. Chapter 3 */
  SlideComposer.addChapter({
    id: "ch-03", section: "Router Economics", num: "CHAPTER 03", title: "Semantic Cascade &amp; <em>Margin Reversal</em>",
    metricsHtml: '<span>Cost / Closed Ticket <b class="cd-num">$0.53 → $0.09</b></span><span>Blended Gross Margin <b class="cd-num">+68.4%</b></span><span>Clusters Audited <b class="cd-num">12</b></span>',
    summary: "Rebuilding unit economics via 4-tier cascade routing and benchmarking 12 production clusters"
  });

  /* 14. Routing Margin */
  SlideComposer.register({
    id: "routing-margin", section: "Router Economics", label: "Margin Reversal", backdrop: "dim", holds: [5600, 6000, 5800],
    mount: function (el) {
      var canvas = SlideComposer.scaffold(el, {
        kicker: "ACT 04 · UNIT ECONOMICS & GROSS MARGIN REVERSAL",
        title: "Frontier-only routing inverted 4 clouds; <em>4-tier cascade</em> cuts unit cost 83%",
        lead: "Left of zero shows legacy compute losses; right of zero shows SaaS-grade margins post-routing",
        split: true
      });
      var leftCard = SlideComposer.card("Net Inference Gross Margin by Cloud: Legacy Frontier-Only vs. 4-Tier Router", "Zero Axis (35% mark) = 0% Breakeven | Scale: -35% to +85%", 1060);
      var board = make("div", "ai-margin-board");
      board.style.width = "1000px";
      board.innerHTML = '<div class="ai-margin-head"><span>-35% Deep Loss</span><span>0% Breakeven</span><span>+85% SaaS Gross Margin</span></div>';
      var ZERO_PCT = 35, SPAN = 120;
      var rows = D.routingMargin.map(function (item) {
        var row = make("div", "ai-margin-row cd-enter", '<div class="ai-margin-label"><strong>' + item.name + "</strong><small>" + item.sub + '</small></div><div class="ai-margin-axis"><div class="ai-margin-bar"></div></div><div class="ai-margin-val cd-num"></div>');
        board.appendChild(row);
        return { row: row, bar: row.querySelector(".ai-margin-bar"), val: row.querySelector(".ai-margin-val"), item: item };
      });
      leftCard.bodySlot.appendChild(board);
      var aside = make("div", "cd-aside",
        '<div class="cd-stat-hero cd-enter"><b class="cd-num">$0.09</b><span>New Compute Cost per Verified Closed Ticket (Down from $0.53)</span></div>' +
        '<p class="cd-enter">Under legacy routing, <b>Retail Concierge</b> lost <b>$0.13 per ticket</b> sending multi-turn small talk to frontier models; semantic cache + 8B routing lifts margin to <b>+62.5%</b>.</p>' +
        '<div class="cd-callout is-accent cd-enter"><b>Financial Inflection:</b> Blended inference gross margin reversed from <b>-12.4%</b> in Q2 to <b>+68.4%</b> across Q4 routed clusters.</div>' +
        '<div class="cd-kpi-strip cd-enter"><div><b class="cd-num" style="color:var(--cd-coral)">$0.53</b><span>Legacy Cost / Ticket</span></div><div><b class="cd-num" style="color:var(--cd-accent)">-83.2%</b><span>Cascade Cost Reduction</span></div></div>'
      );
      canvas.appendChild(leftCard); canvas.appendChild(aside);
      function renderMode(useCascade) {
        rows.forEach(function (r, idx) {
          var v = useCascade ? r.item.cascadePct : r.item.legacyPct, widthPct = (Math.abs(v) / SPAN) * 100;
          after(idx * 70, function () {
            if (v >= 0) { r.bar.style.left = ZERO_PCT + "%"; r.bar.style.width = widthPct + "%"; r.bar.style.background = useCascade ? PALETTE.accent : PALETTE.blue; r.val.style.color = useCascade ? PALETTE.accent : PALETTE.blue; }
            else { r.bar.style.left = (ZERO_PCT - widthPct) + "%"; r.bar.style.width = widthPct + "%"; r.bar.style.background = PALETTE.coral; r.val.style.color = PALETTE.coral; }
            r.val.textContent = (v > 0 ? "+" : "") + v.toFixed(1) + "%";
          });
        });
      }
      return [
        function () { SlideComposer.revealHeader(el); reveal(leftCard, { delay: 150 }); reveal(board.querySelectorAll(".ai-margin-row"), { delay: 220, stagger: 70 }); after(300, function () { renderMode(false); }); },
        function () { renderMode(true); },
        function () { reveal(aside.querySelectorAll(".cd-enter"), { delay: 140, stagger: 150 }); }
      ];
    }
  });

  /* 15. Cluster Rank */
  SlideComposer.register({
    id: "cluster-rank", section: "Router Economics", label: "Cluster Rank", backdrop: "dim", holds: [5200, 5200, 5200, 5200, 5800],
    mount: function (el) {
      var canvas = SlideComposer.scaffold(el, {
        kicker: "ACT 05 · MULTI-METRIC CLUSTER LEADERBOARD",
        title: "Token-burn leader US East Banking drops to #8 on <em>true closure &amp; margin</em>",
        lead: "Click lenses 1–4 to re-sort all 12 delivery clusters across volume, quality, latency, and profit",
        compact: true, split: true
      });
      var leftCard = SlideComposer.card(
        '12 Delivery Clusters Dynamic Leaderboard <span class="cd-lens-tabs" style="float:right;margin-top:-6px">' +
          '<button type="button" class="is-current" data-m="0">1</button><button type="button" data-m="1">2</button><button type="button" data-m="2">3</button><button type="button" data-m="3">4</button></span>',
        "Lens 1: Monthly Tokens (B) | Lens 2: True Closure (%) | Lens 3: P99 Latency (s, Asc) | Lens 4: Net Margin (%)", 1140
      );
      var clusters = X.clusters;
      var board = PlotKit.rankBoard({ width: 1080, rowHeight: 38, nameWidth: 235, entries: clusters.map(function (c) { return { name: c.name, note: c.note }; }) });
      leftCard.bodySlot.appendChild(board.el);
      var aside = make("div", "cd-aside",
        '<div class="cd-stat-hero cd-enter"><b class="cd-num" id="ai-rk-hero">6.84B</b><span id="ai-rk-sub">Lens 1 Leader: US East Banking (High Retry Bloat)</span></div>' +
        '<p class="cd-enter" id="ai-rk-desc">Under legacy volume KPIs, <b>US East Banking</b> and <b>Federal Legal</b> topped charts due to uncached long-document retry loops.</p>' +
        '<div class="cd-callout is-accent cd-enter" id="ai-rk-box" style="opacity:0"><b>North-Star Blueprints:</b> <b>Global SaaS Tax (74.5% Margin)</b> and <b>APAC E-Commerce (58.6% Closure)</b> prove 4-tier cascade routing at scale.</div>'
      );
      canvas.appendChild(leftCard); canvas.appendChild(aside);
      var tabs = leftCard.querySelectorAll(".cd-lens-tabs button"), heroEl = aside.querySelector("#ai-rk-hero"), subEl = aside.querySelector("#ai-rk-sub"), descEl = aside.querySelector("#ai-rk-desc"), boxEl = aside.querySelector("#ai-rk-box");
      var modes = [
        { vals: clusters.map(function (c) { return c.tokensB; }), unit: "B", decimals: 2, dir: "desc", maxVal: 7.5, hero: "6.84B", sub: "Lens 1 (Monthly Tokens): US East Banking #1 via retry bloat", desc: "Ranking by raw token burn creates perverse incentives: unoptimized retry loops look like 'high adoption'.", hl: function (i) { return i === 0 || i === 2 ? PALETTE.coral : PALETTE.blue; } },
        { vals: clusters.map(function (c) { return c.trueTsr; }), unit: "%", decimals: 1, dir: "desc", maxVal: 70, baseline: { value: 41.2, label: "41.2% Avg Closure" }, hero: "58.6%", sub: "Lens 2 (Gold True Closure): APAC E-Commerce #1, Banking drops to #8", desc: "Clusters enforcing RAG freshness and strict tool schemas beat the platform average by >15 points.", hl: function (i) { return i === 1 || i === 5 ? PALETTE.accent : i === 2 ? PALETTE.coral : PALETTE.blue; } },
        { vals: clusters.map(function (c) { return c.p99Sec; }), unit: "s", decimals: 1, dir: "asc", maxVal: 28, baseline: { value: 8.0, label: "8.0s Patience Limit" }, hero: "3.2s", sub: "Lens 3 (P99 Latency Asc): Smart Factory Edge 8B #1 fastest", desc: "Offloading routine tickets to edge 8B specialists keeps P99 latency comfortably below 5 seconds.", hl: function (i) { return i === 7 || i === 1 ? PALETTE.accent : clusters[i].p99Sec > 15 ? PALETTE.coral : PALETTE.blue; } },
        { vals: clusters.map(function (c) { return c.netMargin; }), unit: "%", decimals: 1, dir: "desc", maxVal: 80, baseline: { value: 60.0, label: "60% SaaS Target" }, hero: "74.5%", sub: "Lens 4 (Unit Gross Margin): Global SaaS Tax #1, 6 clusters >60%", desc: "Retiring frontier-only routing unlocks true software gross margins across six flagship clusters.", hl: function (i) { return clusters[i].netMargin >= 65 ? PALETTE.accent : clusters[i].netMargin < 35 ? PALETTE.coral : PALETTE.blue; } }
      ];
      function switchMetric(mIdx) {
        var m = modes[mIdx];
        tabs.forEach(function (b, i) { b.classList.toggle("is-current", i === mIdx); });
        heroEl.textContent = m.hero; subEl.textContent = m.sub; descEl.textContent = m.desc;
        board.update({ values: m.vals, unit: m.unit, decimals: m.decimals, direction: m.dir, maxVal: m.maxVal, baseline: m.baseline, highlightColor: m.hl });
      }
      tabs.forEach(function (btn) { btn.addEventListener("click", function (ev) { ev.stopPropagation(); if (window.PlayerEngine) PlayerEngine.pauseAuto(); switchMetric(Number(btn.getAttribute("data-m"))); }); });
      return [
        function () { SlideComposer.revealHeader(el); reveal(leftCard, { delay: 140 }); reveal(aside.querySelectorAll(".cd-enter"), { delay: 240, stagger: 120 }); boxEl.style.opacity = "0"; switchMetric(0); },
        function () { switchMetric(1); }, function () { switchMetric(2); }, function () { switchMetric(3); },
        function () { boxEl.style.opacity = "1"; boxEl.classList.add("is-visible"); }
      ];
    }
  });

  /* 16. Board FAQ */
  SlideComposer.register({
    id: "board-faq", section: "Governance", label: "IC Q&A", backdrop: "dim", holds: [5800, 5800, 5400],
    mount: function (el) {
      var canvas = SlideComposer.scaffold(el, {
        kicker: "ACT 05 · INVESTMENT COMMITTEE FAQ",
        title: "IC Q&amp;A: <em>API price cuts &amp; bespoke 70B SFT</em> won't fix broken architecture",
        lead: "Every answer is backed by production trace telemetry and audited cloud gross-margin ledgers",
        compact: true
      });
      var grid = make("div", "ai-faq-matrix");
      D.boardFaq.forEach(function (f) { grid.appendChild(make("div", "ai-faq-item cd-enter", '<span class="ai-faq-badge ' + f.tagTone + '">' + f.tag + "</span><h3>" + f.q + "</h3><p>" + f.a + "</p>")); });
      var summary = make("div", "cd-callout is-accent cd-enter", "<b>Commercial Mandate:</b> Pair external <b>Outcome-Based Closed-Ticket Pricing</b> with internal <b>4-Tier Semantic Routing</b>—turning every engineering optimization into net gross margin.");
      canvas.appendChild(grid); canvas.appendChild(summary);
      var cards = grid.querySelectorAll(".ai-faq-item");
      return [
        function () { SlideComposer.revealHeader(el); reveal([cards[0], cards[1]], { delay: 200, stagger: 160 }); },
        function () { reveal([cards[2], cards[3]], { delay: 160, stagger: 160 }); },
        function () { reveal(summary, { delay: 180 }); }
      ];
    }
  });

  /* 17. Action Roadmap */
  SlideComposer.register({
    id: "action-roadmap", section: "Governance", label: "90-Day Plan", backdrop: "dim", holds: [5600, 5600, 5800],
    mount: function (el) {
      var canvas = SlideComposer.scaffold(el, {
        kicker: "ACT 06 · IRON LAWS & 90-DAY EXECUTION ROADMAP",
        title: "Retire token vanity metrics: lift <em>true closure to 58%+ &amp; margin to 68%+</em>",
        lead: "Hard telemetry gates at Days 15, 45, 70, and 90—non-compliant clusters freeze GPU expansion",
        compact: true
      });
      var ironRow = make("div", "ai-iron-row");
      D.takeaways.forEach(function (t) { ironRow.appendChild(make("div", "ai-iron-card cd-enter", "<span>" + t.num + "</span><h3>" + t.title + "</h3><p>" + t.desc + "</p>")); });
      var roadBar = make("div", "cd-roadmap cd-enter", '<div class="cd-roadmap-rail"><i></i></div>');
      var positions = [12.5, 37.5, 62.5, 87.5];
      D.roadmap.forEach(function (r, idx) {
        var nd = make("div", "cd-roadmap-node", '<i></i><span class="cd-num" style="font-size:13px;color:var(--cd-sub)">' + r.phase.split(" · ")[0] + "</span>");
        nd.style.left = positions[idx] + "%";
        roadBar.appendChild(nd);
      });
      var actGrid = make("div", "cd-action-grid");
      D.roadmap.forEach(function (r) {
        actGrid.appendChild(make("div", "cd-action-card cd-enter", "<span>" + r.phase + "</span><h3>" + r.title + "</h3><p>" + r.detail + '</p><div class="cd-action-deliverable">Gate KPI: <b class="cd-num" style="color:var(--cd-accent)">' + r.kpi + "</b></div>"));
      });
      canvas.appendChild(ironRow); canvas.appendChild(roadBar); canvas.appendChild(actGrid);
      var railFill = roadBar.querySelector(".cd-roadmap-rail i"), nodes = roadBar.querySelectorAll(".cd-roadmap-node"), actCards = actGrid.querySelectorAll(".cd-action-card");
      return [
        function () { SlideComposer.revealHeader(el); reveal(ironRow.querySelectorAll(".ai-iron-card"), { delay: 180, stagger: 130 }); },
        function () { reveal(roadBar, { delay: 100 }); reveal([actCards[0], actCards[1]], { delay: 200, stagger: 160 }); after(260, function () { railFill.style.width = "48%"; nodes[0].classList.add("is-lit"); nodes[1].classList.add("is-lit"); }); },
        function () { reveal([actCards[2], actCards[3]], { delay: 160, stagger: 160 }); after(220, function () { railFill.style.width = "100%"; nodes[2].classList.add("is-lit"); nodes[3].classList.add("is-lit"); }); }
      ];
    }
  });

  /* 18. Finale */
  SlideComposer.register({
    id: "finale", section: "Verdict", label: "Closing", backdrop: "finale", beam: true, className: "is-finale", holds: [7600],
    mount: function (el) {
      el.innerHTML =
        '<div class="cd-kicker cd-enter" style="margin-bottom:18px">' + D.finale.kicker + "</div>" +
        '<h2 class="cd-finale-line cd-enter cd-blur" style="font-size:62px">' + D.finale.headline + "</h2>" +
        '<p class="cd-finale-sub cd-enter">' + D.finale.subline + "</p>" +
        '<div class="cd-finale-foot cd-enter cd-fade-only">Kintavrel AI FY2026 Synthetic Benchmark · Powered by CineVeritas (MIT Open-Source Skill)</div>';
      return [function () { reveal(el.querySelectorAll(".cd-enter"), { delay: 340, stagger: 220 }); }];
    }
  });
})();
