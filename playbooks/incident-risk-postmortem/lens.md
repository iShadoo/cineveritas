# Analytical Lens · Incident & Risk Postmortem (`incident-risk-postmortem`)

## 1. Forensic Rigor Rules
1. **Decompose MTTR into Actionable Segments**: Measure `Time-to-Detect (TTD)`, `Time-to-Engage`, `Time-to-Mitigate (TTM)`, and `Time-to-Full-Recovery` separately.
2. **Never Stop at "Human Error"**: Every human trigger indicates a missing automated pre-flight gate, canary rollback threshold, or blast-radius bulkhead (`bridge` causal chain).
3. **Quantify Both Peak & Cumulative Impact**: Pair peak `P99` degradation (`max` / `percentile`) with net affected transaction/user share (`share`).
