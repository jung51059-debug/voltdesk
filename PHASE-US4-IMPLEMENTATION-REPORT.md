# Phase US-4 — Implementation report

**Date:** 2026-11-24  
**Base commit:** `770b7dd` (uncommitted tree)  
**Deployment:** none (commit/push/preview/production not approved)

## Summary

US-4 establishes a **US regulation layer** (`lib/us/regulation/`) separated from KEC, completes **Group C analysis (9 tools)**, implements **4 Type 1/2 pilots**, and adds **1 Type 1 conduit-fill physical** page. **5 Group C tools remain blocked** (NEC table / workspace). **Release ready: 0**.

## Counts

| Metric | Count |
|--------|------:|
| Group C catalog rows | **9** |
| Type 1 engineering (implemented) | **3** (`contract-power-current`, `short-circuit`, `protection-relay`) |
| Type 2 user-supplied (implemented) | **1** (`cable-ampacity`) |
| Type 4 blocked | **5** |
| New US-4 physical tool | **1** (`conduit-fill-physical`) |
| Prior US routable (US-3) | **56** |
| **Total US routable** | **61** |
| Vitest | **880 / 880** |
| Test files | **44** |
| ESLint | **0 errors**, **8** warnings (scripts + legacy) |
| HTTP smoke | **61 / 61** (`artifacts/us3/http-smoke.json`, post-build port **4002**) |
| Browser matrix | **305 / 305** row `status` PASS (`PHASE-US4-BROWSER-QA.csv`, `BROWSER_CONCURRENCY=2`) |
| Worked example (US-4 pilots) | **5 / 5** (`PHASE-US4-WORKED-EXAMPLE-QA.csv`) |
| Release Ready (indexable) | **0** |

## US-3 reconciliation (§3)

| Item | US-3 report | US-4 verified |
|------|-------------|----------------|
| Vitest tests | 845 | **880** |
| Vitest files | “38” vs “39” | **44** (`phase-us4-*` closure tests) |
| ESLint warnings | 6 → 7 | **8** (includes `us-conduit-fill-page` hook fix — **0 errors**) |
| Browser NOT RUN | scattered in US-3 CSV | US-4: `unit_switch` N/A on Group C; `independent_expected` N/A except pinned slugs — see `PHASE-US4-BROWSER-QA.csv` |

## Architecture

`PHASE-US4-CODE-ARCHITECTURE.md` — KEC guard, NEC table embed **disabled**, sources registry.

## Next

**US-5** (not started): full English guides for all US surfaces. **US-6**: workspace tools. **US-8 Preview**: CDN.

**US-4 local closure:** **met** — Group C 9 analyzed, Type 1/2 + conduit pilots, regulation layer, 61 routable, tests/build/HTTP/browser/worked-example, KR regression locked; **Type 3 NEC calculators: none**; **public launch:** not met (NEC licenses, Group A source body pending, indexable 0).

**US-5:** not started (await explicit approval).