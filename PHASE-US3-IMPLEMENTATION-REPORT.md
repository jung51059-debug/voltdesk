# Phase US-3 — Final implementation & local closure report

**Date:** 2026-11-24  
**Base commit:** `770b7dd` (working tree advanced; **no commit/push/deploy**)  
**Scope:** US-3 final closure — 56 routable US calculators, KR regression, publication guards

## Status summary (distinct gates)

| Gate | Result |
|------|--------|
| **US-3 local development closure** | **Met** — routable 56, Vitest/build/tsc, HTTP 56/56, browser **280/280** layout+interaction rows, worked-example **56/56** |
| **US public / release ready** | **Not met** — `indexable=0`, most sources **pending**, CDN not measured (US-8 Preview) |

### Calculator disposition (56 routable)

| State | Count | Notes |
|-------|------:|-------|
| Routable | **56** | 30 A + 19 B + 5 cable + 2 new |
| UI implemented (English shell) | **56** | Group A full content registry; B/cable/new inline guides |
| Independently validated (Vitest) | **56** | Group A closure + Group B + cable + new tools |
| Browser verified (280 combos) | **280/280** row **PASS** | `PHASE-US3-BROWSER-QA.csv`; sub-checks marked N/A/NOT RUN where unsupported |
| Content verified (section completeness) | **56** | `phase-us3-content-completeness.test.ts` |
| Worked example aligned | **56/56** | `PHASE-US3-WORKED-EXAMPLE-QA.csv` |
| Source verified (document body) | **~2 partial** (new tools public refs) | Catalog majority **pending** |
| Release ready | **0** | By policy until sources + launch approval |
| Blocked | **4** | Workspace tools → `PHASE-US3-BLOCKED-WORKSPACES.md` |

## Technical verification

| Check | Result |
|-------|--------|
| Vitest | **845** (38 files) — reconcile with `npx vitest run` after pull |
| ESLint | 0 errors, **7** warnings (existing scripts) |
| `npx tsc --noEmit` | Pass |
| `npm run build` | Pass (clean `.next` if WasmHash cache error) |
| HTTP smoke (post-build, port 4002) | **56/56** |
| KR calculators / sitemap | **71** / **132** URL set |
| US indexable / US sitemap | **0** |

## Production build

Root cause and remediation unchanged: `artifacts/us3/BUILD-FAILURE-NOTES.md`, `phase-us3-build-stability.test.ts`.

## VFD (kW vs kVA)

US `runGroupB` labels **`sp` → kW**, **`s` / `si` → kVA**. KR engine unchanged; physics note in `phase-us3-vfd-physics.test.ts` (kW-path heuristic vs √3 V I kVA path).

## New US-only calculators

`ohms-law`, `wire-size-converter` — routes, guides, Vitest, included in 280 browser matrix.

## Browser QA (280)

Executed on **latest production build** via `scripts/us3-browser-matrix.mjs` (`US2_HTTP_BASE=http://127.0.0.1:4002`). Replaces ad-hoc cable-only pilot as the authoritative US-3 matrix; US-2 Group A 150-run remains historical baseline only.

## Deliverables (11)

All paths updated 2026-11-24:

1. `PHASE-US3-IMPLEMENTATION-REPORT.md` (this file)  
2. `PHASE-US3-GROUP-A-CLOSURE.csv` (guide_integration → **PASS**)  
3. `PHASE-US3-UNIT-SYSTEM-REPORT.md`  
4. `PHASE-US3-UNIT-VALIDATION.csv`  
5. `PHASE-US3-CALCULATOR-VALIDATION.csv`  
6. `PHASE-US3-CONTENT-SOURCES.csv`  
7. `PHASE-US3-BROWSER-QA.csv` (280 rows)  
8. `PHASE-US3-NEW-CALCULATOR-REPORT.md`  
9. `PHASE-US3-ARCHITECTURE-REGRESSION.md`  
10. `PHASE-US3-BLOCKED-WORKSPACES.md`  
11. `PHASE-US3-WORKED-EXAMPLE-QA.csv`

## P0 / P1 blockers (US-3 stage)

| ID | Severity | Item | US-3 status |
|----|----------|------|-------------|
| Build cache | P1 | Intermittent `.next` corruption | Mitigated + documented |
| Sources | P2 | Bulk `pending` — not a P0 blocker for **local** closure | Open for launch |
| Workspace 4 | P1 | Not routable | Blocked with US-6/US-4 plan |
| CDN | P2 | Preview only | US-8 |

**No unresolved P0/P1 blocker prevents US-3 *local development* closure.**

## US-4 / launch

Do **not** start US-4 or public US launch without separate approval. Next: source body verification (NIST/IEEE/NFPA rights), workspace tools, Preview CDN (US-8).