# Phase US-4 — Architecture regression

**Date:** 2026-11-24

| Check | Result |
|-------|--------|
| Vitest | **880 / 880**, **44** files |
| TypeScript | Pass |
| Production build | Pass (post `us-conduit-fill-page` hook fix) |
| KR 71 / sitemap 132 | Pass (`phase-us4-acceptance.test.ts`) |
| US routable | **61** (56 + Group C 4 + conduit physical) |
| US indexable 0 | Pass |
| KEC on US | `isKecReviewAllowed('US')` false |
| NEC table embed | `isNecTableEmbedAllowed` false |
| HTTP smoke | **61 / 61** (`scripts/us3-http-smoke.mjs`, port 4002) |
| Browser matrix | **305 / 305** (`PHASE-US4-BROWSER-QA.csv`, `BROWSER_CONCURRENCY=2`) |
| US-3 browser 280 | Historical `PHASE-US3-BROWSER-QA.csv` preserved |
| ESLint | **0 errors**, **8** warnings |
| Git commit/push/deploy | Not performed (per phase charter) |