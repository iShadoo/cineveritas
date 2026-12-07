# Analytical Lens · Panoramic Searchlight Audit (`panoramic-searchlight`)

Use this playbook when establishing a **first-principles factual baseline across an entire organization, infrastructure fleet, merchant network, or asset portfolio**.

## 1. Five Mandatory Questions Before Touching Charts
1. **Gross-to-Net Decontamination**: What fraction of the raw headline total comes from automated bots, mirror/fork imports, batch migrations, retries, or internal transfers?
2. **Official Dashboard Reconciliation**: Why will this clean baseline number be lower than weekly operational dashboards, and what is the exact false-positive trade-off of each exclusion threshold?
3. **Expansion vs. Same-Entity Growth**: If overall output grew, how much came from newly onboarded entities vs. a locked continuous cohort (`groupBy + having`)?
4. **Mean vs. Median Skew**: By what multiple does the arithmetic mean exceed `P50` (`percentile: 50`), and what share of net value is carried by the top `1% / 5% / 10%` (`topShare`)?
5. **Coverage Blind Spots**: Which units lack telemetry integration (`minCount + allowNull + nullText`) so missing signals are never misreported as zero performance?

## 2. Required Orthogonal Metric Pairs
- **Gross total** ↔ **4-cut decontaminated net baseline** (`waterfall`)
- **Arithmetic mean** ↔ **P50 median tick & P90 upper band** (`rank` / `bar` `ticks` + `dumbbell`)
- **Nominal volume concentration** ↔ **Net profit / effective value concentration** (dual `topShare` Lorenz `line` with `diagonal`)
- **Aggregate period growth** ↔ **Locked fixed-cohort growth** (`stat-contrast` `versus`)

## 3. Governance Redlines
- Always state explicitly: **"Diagnose structural patterns and asset allocation—never use single-metric raw counts for individual punitive evaluation."**
