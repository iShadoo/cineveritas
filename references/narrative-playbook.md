# Executive Data Storytelling & Anti-Vanity Playbook

> **跨领域高管数据叙事与反虚荣统计手册（Clean-Room Edition）**

Great executive presentations do not dump dashboard screenshots onto slides. They construct a defensible chain of evidence—answering skepticism upfront, separating structural reality from surface noise, and closing with verifiable accountability.

---

## 1. The Six-Act Documentary Arc（六幕式证据推演架构）

| Act | Recommended Length | Narrative Objective | Signature Visuals |
| :--- | :--- | :--- | :--- |
| **Prologue: Spatial Anchor** | 1 slide (3–4 steps) | Anchor time horizon, 4 headline totals, and organizational/product topology | Full-bleed `OrbitalStage` constellation + camera zoom onto flagship units |
| **Act I: Scope & Red-Lines** | 3–4 slides | Preempt data challenges: raw volume → noise-cleansing waterfall / snapshot reconciliation → pass/veto thresholds → known blind spots | Mega counter + `.cd-waterfall`, `.cd-recon-card`, `.cd-veto-card`, `.cd-blindspot` |
| **Act II: Macro vs. Cohort** | 4–6 slides | Contrast total expansion against **fixed-cohort retention/growth**; test sensitivity to baseline choice | `PlotKit.trendLine` (with event zones & callouts), `PlotKit.morphBars`, `.cd-diverge-row` |
| **Act III: Funnel & Concentration** | 4–6 slides | Reveal how many entities complete the full value loop and where bottlenecks or top-decile skew sit | `PlotKit.particleCloud` multi-stage filter, `PlotKit.rangeSpan` (P50 vs P90), self-report vs. system-log table |
| **Act IV: Multi-Lens & Tough FAQ** | 4–6 slides | Re-rank business units across 4–6 metrics; pair unit economics with waste rates; answer executive pushback head-on | `PlotKit.rankBoard` + `.cd-lens-tabs`, `PlotKit.ringBreakdown` + `hundredBar`, `.cd-faq-grid` |
| **Finale: Takeaways & Roadmap** | 3 slides | Distill **9 counter-intuitive facts** → commit to dated deliverables → close on a single memorable thesis | 3×3 `.cd-fact-grid`, `.cd-roadmap` + `.cd-action-grid`, `.cd-finale` |

---

## 2. Five Domain Blueprints（五大业务领域映射）

1. **Finance & Revenue (ARR / GMV / P&L)**
   - *Act I*: Gross bookings → strip refunds, channel stuffing, inter-company transfers.
   - *Act II*: Headline ARR growth vs. same-cohort Net Dollar Retention (NDR).
   - *Act III*: Lead → Trial → Paid → Expansion particle funnel; Top 10% enterprise concentration.
   - *Act IV*: Regional 6-metric leaderboard; CAC payback & discount leakage.
2. **Product & Growth**
   - *Act I*: Raw telemetry events → filter bots, crawlers, internal QA accounts.
   - *Act II*: DAU curve vs. fixed-signup-week retention cohorts.
   - *Act III*: Impression → Activation → Habitual Use → Renewal funnel.
   - *Act IV*: Channel conversion spans; subsidy burn vs. organic lift.
3. **AI & Digital Transformation**
   - *Act I*: Registered initiatives + cross-snapshot audit + veto red-lines.
   - *Act II*: Usage surge vs. pre-existing cohort adoption.
   - *Act III*: Written self-assessment vs. production telemetry verification.
   - *Act IV*: Cross-functional adoption, unit cost (human + compute), executive FAQ matrix.
4. **Supply Chain & Operations**
   - *Act I*: Total order/SKU ledger → isolate test & cancelled tickets.
   - *Act II*: Peak-season vs. normal-day fulfillment stability.
   - *Act III*: Order → Pick → Transit → On-time Delivery → Zero-Return funnel; P50 vs. P90 lead-time spans.
   - *Act IV*: Warehouse efficiency rankings & idle capacity waste.
5. **Engineering & Platform Velocity**
   - *Act I*: Multi-repo export → strip bots, vendor syncs, bulk migrations.
   - *Act II*: Merge volume vs. fixed-repo trunk velocity.
   - *Act III*: Repo → CI Active → Automated Test → Production Deploy funnel; review wait P90 paradox.
   - *Act IV*: Org multi-metric shuffle, quality gate gaps, compute failure waste.

---

## 3. Assertion-Evidence Slide Anatomy（三层文本结构）

Every standard content slide uses `SlideComposer.scaffold()` with four distinct text zones:
1. **`.cd-kicker`** (`18px`, uppercase tracking): Section coordinate, e.g., `ACT II · COHORT REALITY · 2 / 4`.
2. **`.cd-title`** (`54px`, bold assertion + `<em>` highlight): A complete sentence stating *what happened and why it matters*, never a vague topic noun.
   - *Bad*: `Customer Retention Breakdown by Tier`
   - *Good*: `Headline ARR grew 41%, yet <em>legacy cohort net retention</em> slipped to 94%`
3. **`.cd-lead`** (`22.5px`, muted secondary): Supporting denominator, time window, or mechanism explanation.
4. **`.cd-footnote`** (`14px`, bottom-left): Exact table source, deduplication rule, and governance boundary (*"Metrics diagnose structural bottlenecks, not individual performance"*).

---

## 4. Anti-Vanity Statistical Guardrails（四条统计防坑纪律）

1. **Always Pair Mean with Median / P90**: Heavy-tailed metrics distort arithmetic means. Show median ticks on bars or P50-to-P90 spans via `PlotKit.rangeSpan`.
2. **Decompose Weight Shifts (Simpson's Paradox)**: When sub-segments improve while the aggregate worsens (or vice versa), recalculate using fixed base-period weights to separate genuine change from mix shift.
3. **Cross-Check Claims Against Logs**: Contrast qualitative survey/self-report scores against hard production logs side by side.
4. **Keep Subtitles Crisp**: Keep spoken clauses in `tools/narration.json` under 28 Chinese characters (or ~14 English words) so `#cd-caption` stays on a single clean line.
