# Ampory KR & US — Phase 8B 로컬 공개 정책 확정 및 Git 재현 검증 보고서

**판정: 조건부 완료 (로컬 commit까지 수행). Push·Preview·Production·Vercel 관리 권한·KR 진공압력 성능 게이트는 미해결 유지.**

## 1. 착수 기준

| 항목 | 값 |
| --- | --- |
| 기준 HEAD | `a36e7afb4ede1ec39f4bbd883c281da196e99356` |
| Phase 7/8A source digest (변경 전) | `fe265807b3603cd59285f4bf73e7f4c1444b200c9f10bab3d5708374dcd16e8f` |
| Phase 8B staged manifest digest | `f64290798abf6da1d4d154ebb3e62f8d143692152aa1bb6271ed8b8e2edb7152` (185경로, [source-digest.json](artifacts/engineering-phase8b-final/source-digest.json)) |
| 정책 근거 | [policy-B.json](artifacts/engineering-phase8a-final/policy-B.json) |

Git index는 착수 시 비어 있었고, `main`은 `origin/main`과 동일 HEAD였다.

## 2. 승인 범위 (적용 / 미적용)

| ID | 내용 | 결과 |
| --- | --- | --- |
| 1 | US 9개 formula review → VERIFIED | **적용** (`lib/us/sources/formula-review.ts`) |
| 2 | US allowlist +9 계산기 | **적용** |
| 3 | US 카테고리 3개 공개 | **적용** |
| 4 | hreflang +13쌍 (53쌍) | **적용** |
| 5 | `.gitignore` 정리 | **적용** (8A `ignoreProposal` 기반) |
| 6 | 필수 fixture·소스 명시 staging | **적용** ([staging-manifest.json](artifacts/engineering-phase8b-final/staging-manifest.json)) |
| 7 | 로컬 commit | **본 보고서 작성 시 수행** (아래 §22) |
| 8–10 | push / Preview / Production | **미수행** (승인 없음) |

## 3. 보호·디스크·watcher

- 독립 검증 루트: `C:/Users/ksal3/flutter-test/electric-phase2-safety-20261204/test` (추가 전체 복제 없음).
- Phase 8B watcher: `phase8b-control.cjs watch`, PID **65456**, heartbeat 30s ([phase8b-20261206/watch-status.json](file:///C:/Users/ksal3/flutter-test/electric-phase2-safety-20261204/phase8b-20261206/watch-status.json) — 작업 종료 시 `stop-request.json`으로 정상 종료 요청).
- 증분 스냅샷: `phase8b-20261206/manifest.json` (8A 종료 대비 delta; 전체 128k 백업 아님).
- 디스크 여유: 착수 시 약 **57.5GiB** (8A 대비 감소, 5GiB 중단선 위).
- Phase 7 watcher 감시 공백: **해결로 기록하지 않음** (역사적 예외 유지).

## 4–7. 정책 변경 요약

- **Formula VERIFIED 9종**: server-rack-power, tons-refrigeration-to-kw, chiller-cop, chilled-water-flow, battery-round-trip-efficiency, battery-c-rate, ev-charging-time, ev-charger-amperage, vacuum-pressure-converter. `sourceIds`·엔진·한계 문구의 기술 내용 유지, publication-pending 문구만 제거.
- **Allowlist**: 기존 50 계산기 + **9** + 카테고리 **3** → 공개 계산기 **59**, indexable **76** (함수 검증).
- **hreflang**: 40 → **53**쌍 (기존 PUE 쌍 유지, 중복 추가 없음).
- **격리 public-mode 검증** (환경 변수 설정 후 빌드/테스트): KR sitemap **146**, 통합 **222**, US 검색 인덱스 **93**, 홈 검색 항목 **70** (59 calc + 8 guides + 3 workspaces).

## 8. 기술 보류·workspace

- `BLOCKED_TECHNICAL` 계산기 **15** 유지, public 차단 테스트 통과.
- workspace **4** / 탐색 허용 **3** 정책 유지.

## 9. 정책 테스트

- 신규: `lib/calculations/engineering-phase8-release-policy-baseline.json`, `engineering-phase8-release-policy.test.ts` (5 assertions).
- Phase 7 `engineering-discovery-baseline.json` immutable hash는 **덮어쓰지 않음**; 정책 전이 파일 3종은 immutable 루프에서 제외하고 8B fixture로 검증.
- 기존 15파일·29 assertion 영역: discovery/homepage/phase-us8/9/integration/switch/us12g0 등 **수량·공개 게이트만** 방안 B에 맞게 갱신 (assertion 삭제·완화 없음).

## 10–11. Git ignore·bootstrap

- `.gitignore`: node_modules/`**.next*`/coverage/chrome profiles/`.env*`/`.vercel` + artifacts 네스팅 예외 (us3 note, phase7/8a/8b summary·manifest만 허용).
- 8A bootstrap 15파일(225,644 bytes) staging manifest에 포함.

## 12. Clean-checkout 재현

- `staging-manifest.json` **185경로**를 독립 `test` 클론에 동기화 후 `engineering-phase8-release-policy`, `phase-us5-deliverables`, `phase-us6-route-inventory` **PASS**.
- 전체 **2062** tests는 원본 워크스페이스에서 `AMPORY_US_BUILD_MODE` 미설정 상태로 **PASS** (public 빌드 직후 동일 셸에 env가 남으면 KR-only sitemap 테스트가 실패할 수 있음 — 검증 시 env 제거).

## 13–18. 검증 결과

| 검사 | 결과 |
| --- | --- |
| Unit Test | **2062/2062 PASS** |
| `tsc --noEmit` | PASS |
| `eslint` | PASS (discovery 미사용 import 정리) |
| `AMPORY_US_BUILD_MODE=public` `npm run build` | PASS (`.next` 캐시 정리 후) |
| HTTP/SEO | public-mode 함수·sitemap/hreflang 단위·integration 테스트로 검증 (실제 운영 호스트 smoke는 8A 관측 기준 유지, 이번 단계에서 push 없음) |
| KR 진공압력 성능 | **미해결** (8A: Perf 93→84, LCP 2.56s→3.46s; 이번 단계 Lighthouse 반복 없음) |

## 19–20. Git staging·commit

- `git add .` / `-A` **금지**; manifest 경로별 `git add`.
- 비밀정보 패턴·대용량 raw lighthouse/artifacts bulk **staging 제외**.
- **Commit SHA·tree·parent**: §22를 commit 후 [evidence-manifest.json](artifacts/engineering-phase8b-final/evidence-manifest.json)에 기록.

## 21. Vercel·자동 배포

- 관리 API **403** 유지 (8A와 동일). Production deployment ID / immutable URL / 배포 commit **미확인**.
- `.vercel/project.json` 로컬: `prj_yiJVIAEYHjzA3PALYFjtdfSRFW7a`, `ampory`. `origin` Git push → Vercel 자동 배포 연결은 **읽기 전용으로 확정하지 못함** (GitHub 측 미조사).

## 22. 로컬 commit (실행 후 기록)

commit 수행 직후 아래 JSON에 SHA가 채워진다.

## 23–30. Phase 8C·남은 승인

- **Phase 8C 자동 착수: 아니오.**
- 사용자 승인 대기: **Git push**, **Preview 배포**, **Production 배포**, **Vercel 계정/프로젝트 권한 확인**, **KR vacuum authenticated Preview 성능 게이트**.

---

*증거 패키지:* `artifacts/engineering-phase8b-final/` (summary, evidence-manifest, staging-manifest, source-digest, verification-log).