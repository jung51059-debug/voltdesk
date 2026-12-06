# Phase US-5 — Implementation report (final closure)

**Date:** 2026-11-24  
**Base commit:** `770b7dd` (uncommitted tree)  
**Deployment / commit / push:** none (per instruction)

## Executive summary

US-5 final closure delivered **61** English calculator pages, **10** independent US reference guides, **34** KR article disposition rows, **independent** browser expectation JSON (no engine echo), **355/355** Playwright matrix passes, and **77-path** HTTP/SEO validation. **Public US release remains off** (noindex, indexable 0, Type 3 NEC 0, Release Ready 0).

## Required counts (§19)

### Content scope

| Item | Count |
|------|------:|
| US routable calculators | **61** |
| US independent guides | **10** |
| Guides with KR `ko_slug` (localized/rewritten lineage) | **5** |
| Guides `NEW_US_CONTENT` (no KR slug) | **5** |
| US routable URLs (calc + guide) | **71** |
| US SEO/HTTP paths checked | **77** (71 live + 4 hubs + **2** negative 404) |

### KR reference articles (34)

| Disposition | Count |
|-------------|------:|
| LOCALIZED (live US guide target) | **4** |
| MERGED | **4** |
| BLOCKED | **10** |
| PLANNED (deferred standalone) | **15** |
| NOT_APPLICABLE | **1** |
| DEFERRED | **0** |

Full per-article rows: `PHASE-US5-CONTENT-INVENTORY.csv` appendix.

### Technical sources (unique registry **7**)

| Status | Count | IDs |
|--------|------:|-----|
| VERIFIED | **2** | `openstax-up2-power`, `openstax-up2-ac` |
| PARTIAL | **3** | `nist-sp811-2024`, `nist-awg-circular-mil`, `iec-60909-0-kappa` |
| PENDING | **1** | `ieee-std-141-brown-book` |
| BLOCKED_LICENSE | **1** | `nfpa-nec-2023` |
| BLOCKED_ACCESS | **0** in registry* | |

\*Automated body fetch: OpenStax deep URL for `openstax-up2-power` returned **404** while NIST/OpenStax AC returned **VERIFIED_BODY** — see `artifacts/us5/source-body-checks.csv`. Registry status unchanged; do not treat URL 404 alone as formula disproof.

### Technical claims (**8**)

| Status | Count |
|--------|------:|
| VERIFIED | **3** |
| PARTIAL | **3** |
| PENDING | **1** (`claim-safety-deenergize`, no OSHA body in US-5) |
| BLOCKED_LICENSE | **1** (`claim-ampacity-user`) |

**Verified complete (core formula in registry):** **3** calculators tied to VERIFIED claims (`ohms-law`, `three-phase-current`, `conduit-fill-physical`).  
**Content QA (sections + English):** **61/61** PASS — not equivalent to full NEC/table verification.  
**Group C / NEC-table tools** remain **excluded** from “release-ready technical” until license path.

### Guides technical verification

| `verification` in inventory | Count |
|-----------------------------|------:|
| VERIFIED | **3** |
| PARTIAL | **4** |
| PENDING | **2** |
| BLOCKED_LICENSE | **1** |

### Worked examples

| Scope | Result |
|-------|--------|
| Calculators (`PHASE-US5-WORKED-EXAMPLE-QA.csv`) | **61/61** PASS |
| Guides (`PHASE-US5-GUIDE-WORKED-EXAMPLE-QA.csv`) | **2** numeric PASS, **8** N/A (concept/terminology guides without pinned numeric UI) |

### Browser QA (production build, port **4002**)

| Metric | Result |
|--------|--------|
| Matrix rows | **355** (61×5 + 10×5) |
| Row `status` | **355/355** PASS |
| `independent_expected` column PASS | **205** (remaining **N/A** on Group A numeric UI, guides, or non-pinned fields) |
| Independent JSON keys | **61**; all `source` values non-engine |

Hub-only viewport matrix: **NOT_RUN** in default `US5_BROWSER_QA=1` (hubs covered in HTTP/SEO **4** paths). Optional: `US5_INCLUDE_HUBS=1`.

### HTTP / SEO

| Check | Result |
|-------|--------|
| `scripts/us3-http-smoke.mjs` | **71/71** HTTP 200, `lang=en-US`, noindex |
| `scripts/us5-http-seo.mjs` | **77** paths; **75×200**, **2×404** negatives; calculators/guides **noindex=yes**, self-canonical, initial body text present |
| Bad slug | **404** as expected |

### Internal links

| Metric | Count |
|--------|------:|
| Links checked | **27** |
| ok | **27** |
| broken | **0** |
| wrong-locale | **0** |

### Images / diagrams

| Metric | Result |
|--------|--------|
| US pages with raster/diagram assets | **0** |
| Rows in `PHASE-US5-IMAGE-LOCALIZATION.csv` | **73** (61 calc + 10 guide + 2 hub entries), all **N/A** |

### Quality gates

| Gate | Result |
|------|--------|
| Vitest | **983/983**, **52** files |
| ESLint | **0** errors, **4** warnings (legacy scripts; no new errors) |
| TypeScript | Pass |
| `npm run build` | Pass |
| KR regression tests | 71 calculators, sitemap **132** URLs preserved |
| US noindex / indexable 0 / sitemap 0 | Maintained |

## Risks (remaining)

| ID | Sev | Summary |
|----|-----|---------|
| R-US5-01 | P1 | NEC table embed **BLOCKED_LICENSE** — Group C ampacity/conduit NEC claims |
| R-US5-02 | P1 | OSHA LOTO safety claim **PENDING** |
| R-US5-03 | P2 | Structured data on noindex US pages (review at indexable flip) |
| R-US5-05 | P2 | `independent_expected` N/A on some viewports despite JSON expectations |

No open **P0** blockers for **closing US-5 implementation scope**. **Public US launch** still blocked by P1 license/safety evidence gaps.

## US-6 readiness

| Question | Answer |
|----------|--------|
| US-6 workspace/policy implementation | **Allowed** after user approval (not started) |
| US public indexable / Preview prod deploy | **No** — operational flags unchanged |
| NEC Type 3 / Release Ready | **0** |

## Repro commands

```powershell
npm run build
$env:PORT=4002; npm run start
$env:US2_HTTP_BASE="http://127.0.0.1:4002"
node scripts/us3-http-smoke.mjs
node scripts/us5-http-seo.mjs
$env:US5_BROWSER_QA=1; $env:BROWSER_CONCURRENCY=2; node scripts/us3-browser-matrix.mjs
npx vitest run
npm run lint
```