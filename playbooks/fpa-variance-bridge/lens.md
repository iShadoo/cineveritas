# Analytical Lens · FP&A Variance & Unit Economics (`fpa-variance-bridge`)

## 1. Mandatory Financial Decompositions
1. **Never Stop at Total Variance**: Decompose `Actual - Plan` (or `Period 1 - Period 0`) into **Volume Effect** `(Q1 - Q0) * P0` and **Price/Rate Effect** `(P1 - P0) * Q1` using the `pvm` evidence operator.
2. **Gross Margin vs. Fully-Loaded Contribution**: Explicitly disclose whether capital cost, rent/depreciation, reserve float, or channel rebates are deducted.
3. **Whale & Loss-Tail Asymmetry**: Measure what share of gross profit is consumed by negative-contribution tail units (`where: {net_margin: {lt: 0}}`).
