# Phase US-12H — Production Lighthouse

- **Deployment**: `dpl_DUh46jiMtBssRarZ7Hr2Ue2Ha9Ew`
- **Valid measurements**: **84** (14 paths × mobile/desktop × 3)
- **Group allGoals pass**: **26/28**
- **US-12G Preview reference**: 54/60 on 30 paths (raw preserved)

## Production mobile lab goals — remaining
- `/` mobile: perf 0.95, LCP 1669ms, CLS 0.000, TBT 229ms
- `/tools` mobile: perf 0.93, LCP 1176ms, CLS 0.000, TBT 311ms

## Notable vs Preview
- `/us/favorites` mobile CLS **0.014` (hydration gate deployed)
- `/us/workspaces/sld`, battery, solar mobile TBT **PASS** in production sample

**Raw**: `artifacts/us12h/production-performance.json`, LHR under `artifacts/us12h/lighthouse/`
