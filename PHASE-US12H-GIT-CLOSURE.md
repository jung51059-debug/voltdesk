# Phase US-12H — Git synchronization & operational closure (final)

## A. Git push

- **성공**: `git push origin main` (2026-12-01)
- **범위**: `e628fc158..163722f94` (2 commits)

## B–D. Git refs & working tree

| 항목 | SHA / 상태 |
|------|------------|
| Local HEAD | `163722f9449fb8a39b322c0390070acfcc54bba3` |
| origin/main | `163722f9449fb8a39b322c0390070acfcc54bba3` (동기화됨) |
| Release commit | `77ad78164c06202a3a1a3cc4f4f63ed2f7ab7759` |
| Docs commit | `163722f9449fb8a39b322c0390070acfcc54bba3` |
| Branch | `main` |
| Working tree | clean (대량 untracked Phase/US artifacts·`artifacts/*` raw는 의도적 미포함) |

## E. Vercel 자동 배포

- **발생**: 예 (GitHub `main` push)
- **Source commit (clone)**: `163722f` (`jung51059-debug/voltdesk`)

## F–H. Production after Git deploy

| 항목 | 값 |
|------|-----|
| Production deployment | `dpl_99q9HLFJm4P7tZF3vei7bfe6u9Xx` |
| URL | https://ampory.vercel.app |
| Prior verified (rollback 대상 1순위) | `dpl_DUh46jiMtBssRarZ7Hr2Ue2Ha9Ew` |
| Historical rollback | `dpl_BS4qgdB5dMMiQV88pWJ7JsLAUASr` |
| Vercel build command | `npm run build` (`vercel.json`, Node **24.x**) |
| Build ID (Next) | Vercel 로그에 별도 proof 미출력; CLI 배포 참조 `uH3vy9g4DWaIIQgBu4UXM` |
| Allowlist SHA256 | `ecb41bffeca3e5eec0aa39b23a07feff47b78a47969d0e56dd7849cc635611da` (불변) |

## I–K. 운영 검증 (Git 배포 직후)

| 검사 | 결과 |
|------|------|
| 공개 HTTP 200 | **227/227** (`production-http.mjs`) |
| 보류 HTTP 404 | allowlist **21** + negative **1** = **22** (`heldPass: 22`) |
| SEO 전수 (status·title·canonical) | **0** anomalies (`production-http-seo.mjs`) |
| Sitemap | **196** `<loc>` |
| Hreflang (선언) | **39** pairs |
| US calculators | **50/50** (`production-calculators.mjs`) |
| US index/noindex | Release Gate 테스트 기준 **64/28** (US-12H 동일 소스; 이번에 전수 재집계 생략) |

## L. GA4 / 광고

- US `/us` 샘플: `googletagmanager`·`adsbygoogle` **없음** (HTTP 검증)

## M. Rollback

- **실행 없음**

## N. GitHub ↔ Production 정합성

- `main` @ `163722f` → Vercel Production alias `ampory.vercel.app` → `dpl_99q9…`
- Production runtime `AMPORY_US_PUBLIC_ACCESS` 유지; `AMPORY_US_PREVIEW_PROTECTED` **Production 미설정**

## O. 잔여 운영 위험

- 로컬 Windows `npm run build`: Node 24/25 WasmHash **FAIL** (환경 이슈); **Vercel Git 빌드 PASS**로 대체 검증
- Search Console sitemap 제출·색인: **운영자 수동**
- US-12G / US-12G-0 / US-12H PARTIAL·54/60 LH 기록 **소급 수정 없음**

## P. 종료

- **Git 동기화 및 Production 정합성 확인 완료**
- US-12 프로젝트 **종료** (`PHASE-US12-FINAL-PROJECT-CLOSURE.md` **PARTIAL** 유지)

---

## Build parity (CLI vs Git)

| | CLI stage (US-12H) | Git auto (이번) |
|--|-------------------|-----------------|
| buildCommand | `npm run build && us12h-build-proof` | `npm run build` |
| `vercel.json` build.env | `AMPORY_US_PUBLIC_ACCESS=true` | 동일 (tracked) |
| package `build` | `next build --webpack` | 동일 |
| Runtime env | `AMPORY_US_PUBLIC_ACCESS` | 동일 |

상세: `artifacts/us12h/git-deploy-parity.json`