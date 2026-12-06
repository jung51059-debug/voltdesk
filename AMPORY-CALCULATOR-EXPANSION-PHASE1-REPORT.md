# Ampory KR & Ampory US — Phase 1 데이터센터 계산기 개발 보고서

작성 기준: 2026-12-03, Asia/Seoul. 범위: Phase 1A–1F. Phase 2, commit/push, 배포 및 운영 설정 변경은 하지 않는다.

## 1. 착수 기준 및 개발 전 검증

- branch: `main`
- 착수 HEAD: `a36e7afb4ede1ec39f4bbd883c281da196e99356` — 승인된 Phase 0 기준과 동일.
- 착수 시 tracked diff 없음. 기존 untracked 보고서/빌드/작업물이 다수 존재했다.
- 한국/미국은 동일 저장소이며 루트와 `/us`로 분리된다. 별도 저장소 통합이나 브랜드 변경은 하지 않았다.
- 설치본 Next.js의 page, generateMetadata, Proxy 가이드를 읽고 기존 App Router와 Promise params 규약을 유지했다.

| Phase 1A 검사 | 결과 | 증거/주의 |
|---|---|---|
| 한국 공개 도구 | 71 | 현재 export 평가 |
| 미국 공개 허용 계산기 | 50 | release allowlist |
| 미국 기술 보류 계산기 | 15 | allowlist BLOCKED_TECHNICAL |
| 미국 workspace | 4 | 3개 READY_NOINDEX, load-flow 보류 |
| 기존 미국 PUE | 유지 대상 확인 | `/us/tools/facility/data-center-pue`, 기본 1500/1000=1.5 |
| 전체 unit test | 1,524/1,524 PASS | `artifacts/engineering-phase1-baseline-network-tests.json` |
| TypeScript | PASS, exit 0 | `tsc --noEmit --incremental false` |
| ESLint | PASS, exit 0 | `artifacts/engineering-phase1-baseline-eslint.txt` (진단 없음) |
| production build | PASS, exit 0 | 기존 `npm.cmd run build`, Next.js 16.3.1 webpack |
| 관련 도구/게이트/SEO | 기준 테스트에서 확인 | 기존 전체 테스트 및 `artifacts/engineering-phase1/baseline.json` |

PowerShell에서 npm.ps1은 실행 정책으로 거절되어 npm.cmd를 사용했다. 정책은 바꾸지 않았다. 최초 제한 네트워크 실행에서는 외부 공식 문서 fetch 4개가 실패(1,520/1,524), build에서는 Google Fonts 다운로드가 실패했다. 네트워크 접근이 허용된 동일 명령 재실행에서 모두 통과했으므로 이를 소스 결함으로 분류하지 않았다. 패키지를 설치하지 않았다.

**기존 산출물 보존의 예외:** 초기 기준 전체 테스트는 기존 테스트 코드가 `PHASE-US*.csv` 및 `artifacts/us*`의 검증 결과를 재생성하는 부작용이 있었다. 사전 내용 백업이 없어서 모든 기존 산출물의 내용 동일성을 입증할 수 없다. 삭제는 하지 않았으나 “기존 산출물을 한 번도 덮어쓰지 않았다”고 보고할 수는 없다. 이를 확인한 이후 모든 전체 테스트는 `artifacts/engineering-phase1/protect-outputs.cjs`를 통해 과거 보고서/산출물 쓰기를 새 `test-output` overlay로 격리했다. 애플리케이션·광고·배포 설정이 이 부작용으로 변경되지는 않았다.

## 2. 구현 범위와 최종 inventory

| 지역 | 기능 | URL | 상태 |
|---|---|---|---|
| KR | 데이터센터 PUE | `/tools/facility/data-center-pue` | 신규 구현/공개 등록 |
| KR | 서버랙 전력용량 | `/tools/facility/server-rack-power` | 신규 구현/공개 등록 |
| US | Server Rack Power | `/us/tools/facility/server-rack-power` | 신규 구현/검토 경로 등록, production 공개 미승인 |
| US | Data Center PUE — Site Energy | `/us/tools/facility/data-center-pue` | 기존 구현/URL/H1/SEO 유지 |

**신규 계산기 URL은 정확히 3개**다. 한국 데이터센터 카테고리 `/tools/categories/data-center`도 추가했으며, 이는 계산기 URL 수에 포함하지 않는다. 미국의 같은 카테고리 경로는 기존 동적 category route가 제공하지만 production allowlist에는 추가하지 않았다.

| 구분 | 전 | 후 | 해석 |
|---|---:|---:|---|
| 한국 전체 등록 | 72 | 74 | 기존 coming-soon 1 포함 |
| 한국 published | 71 | 73 | 기존 71개 slug/URL/status 보존 |
| 미국 라우팅 목록 | 65 | 66 | 새 랙 포함, 운영 공개 수 아님 |
| 미국 공개 허용 계산기 | 50 | 50 | allowlist 바이트 동일 |
| 미국 기존 기술 보류 | 15 | 15 | 기존 정책 동일; 랙은 신규 검토 중이며 이 15개에 포함하지 않음 |
| 미국 workspace | 4 | 4 | 기존 구현/접근/색인 정책 유지 |
| 미국 KR 이관 catalog | 71 | 71 | 이관 registry 유지, 신규 데이터센터 전용 route는 별도로 등록 |
| 실제 production 공개/색인 | 미확인 | 미확인 | 배포/관리 콘솔 확인 및 배포 수행 안 함 |

기존 미국 전용 PUE에 한국 twin이 추가되더라도 US ID가 `tool-data-center-pue`로 바뀌지 않도록 presentation의 기존 internal registry 우선순위를 보존했다. US 기존 ID는 `us-tool-data-center-pue`이며 기존 즐겨찾기 정체성도 유지된다.

## 3. 계산 엔진과 독립 수치 검증

`lib/calculations/engineering-data-center.ts`는 UI/네트워크/저장소와 분리된 순수 계산 모듈이다. 신규 PUE와 양국 랙이 사용한다. 기존 미국 PUE 엔진을 공통화하기 위해 재작성하지 않았다.

- 필수 숫자는 공백/잘못된 숫자/NaN/Infinity를 거절한다. 분모와 비율 범위를 검사한다.
- 중간 곱·합·나눗셈의 finite와 산술 underflow를 확인한다. 매우 작은 결과는 과학 표기로 보존한다.
- 내부 숫자를 반올림하지 않고 표시 단계에서 최대 소수점 6자리 또는 과학 표기를 적용한다.
- rack 입력 타입은 목표 부하율과 여유율을 상호 배타적인 union으로 정의한다. 런타임에도 두 인자가 함께 오면 거절한다.
- 장비명은 서버·분석 전송/URL/공유 파라미터에 넣지 않는다. 결과 복사에도 장비명을 넣지 않는다.

| 독립 입력 | 기대값 | 실제 결과 |
|---|---:|---:|
| PUE 시설1500/IT1000 kWh | 1.5 | 1.5 |
| 시설1.5MWh/IT1000kWh | 1.5 | 1.5 |
| IT 비율 | 66.6666666666667% | 66.66666666666666% |
| 목표1.3, IT1000 고정 | 1300kWh / 200kWh 절감 | 일치 |
| 목표1.8, IT1000 고정 | 1800kWh / 300kWh 증가 | 일치; 절감으로 표시하지 않음 |
| 500W×10, KR220V/PF1 | 5kW / 22.7272727272727A | 일치 |
| 위 부하율80% | 6.25kW / 28.4090909090909A | 일치 |
| 5kW, US208V/PF1 | 24.0384615384615A | 일치 |
| 위 부하율80% 설계전류 | 30.0480769230769A | 일치 |
| 12kW/480V/3상/PF.95 | 15.1934281365691A | 일치 |
| A/B 정상 | 각2.5kW | 일치 |
| A/B 단일 feed 장애 | 생존 feed5kW | 일치 |
| A/B 설계용량 | 각6.25kW | 일치 |
| 5kW, 여유20% | 6kW | 일치; 부하율80%와 다름 |

실제 값과 tolerance는 `artifacts/engineering-phase1/final-audit.json`에 기록했다. 기대값은 앱 함수의 출력에서 복사하지 않고 단위 정의·수식으로 독립 유도했다.

PUE는 기간 에너지만 지원한다. 시작일 포함/종료일 미포함, 실제 날짜, 양수 에너지, 시설≥IT, 사용자 범위 선언과 동일 기간·범위 확인을 요구한다. PUE=1은 허용하고 이상적인 산술 경계라는 설명을 표시한다. 목표 비교는 IT·기간·범위 고정 가정이다.

랙은 장비 행 추가/삭제, 정수 수량, 합산 W, 단상/균형 3상, 실제 전류/설계 전류, kW/kVA, reserve/utilization, 단일/A-B 비교표와 계산 과정을 제공한다. 정상 50:50 및 장애 시 전량 전환은 가정이다. 실제 PSU/PDU/UPS 특성과 최종 차단기·전선 선정은 별도 검토하도록 설명한다.

## 4. 미국 기존 PUE 보존

다음 파일은 착수 시 SHA-256과 최종 값을 비교해 바이트 동일함을 검사한다.

- `lib/us/data-center-pue.ts`
- `components/calculators/us/us-expansion-calculators.tsx`
- `app/us/tools/facility/data-center-pue/page.tsx`
- release allowlist/gate/resolver, Proxy, next config, 광고/분석 loader, package/lockfile

기본 입력, 같은 기간·경계, kWh/MWh, 비IT/비율, 목표 절감/증가, 예외 계약의 unit 회귀를 수행했다. 기존 page의 H1·title·description·canonical은 유지된다. 기존 미국 PUE의 JSON-LD는 기준 HTML에서 0개였으며 이 단계에서 그대로 보존했다. “기존 구조화 데이터가 새로 PASS”라고 해석하지 않는다. 신규 3페이지에는 BreadcrumbList/WebApplication/실제 FAQPage를 제공한다.

한국 PUE와의 양방향 hreflang만 기존 승인된 US 경로에 연결했다. 미국 PUE의 기존 가이드·내부 링크 콘텐츠는 수정하지 않았다. 새 미국 랙에서 기존 PUE/UPS/current/energy-cost를 추천하며 보류 도구는 노출하지 않는다.

## 5. 현지화·발견·개인 기능

| 항목 | 한국 | 미국 |
|---|---|---|
| UI | 한국어 | 영어, 기존 Ampory US 표기 |
| 랙 단상 프리셋 |220V|120/208/240V|
| 랙 3상 프리셋 |380V|208/480V|
| 사용자 전압 |지원|지원;277V 프리셋 없음|
| 3상 전압 |VLL/균형부하 설명|동일|
| 수치 표시 |ko-KR|en-US|
| 데이터센터 분류 |새 facility category|보호 preview에서 새 category, public에서는 승인 전 숨김|
| 검색/목록 |catalog·시설·홈 category·검색에 반영|raw route/search/content 등록; public 검색·홈은 기존 allowlist 필터 유지|
| 즐겨찾기 |기존 provider/ID 사용|보호 preview의 eligible catalog에 새 랙 포함; public 노출 없음|
| 복사/공유 |계산결과/현재 페이지 URL만 복사|동일, 장비명 전송 없음|
| 지역 전환 |PUE 대응경로; 미승인 US랙은 public 허브 fallback|US→KR 대응경로; 보호 preview에서는 랙 직접 대응|

신규 모듈은 기존 카드/색상/테두리/반응형 클래스와 provider를 사용한다. 새로운 top-level domain이나 전역 스타일 체계는 만들지 않았다. 기존 미국 PUE의 public catalog category는 facility-ops를 유지해 승인되지 않은 미국 데이터센터 category로의 공개 링크를 만들지 않았다.

## 6. SEO·공개 게이트

- 신규 각 페이지에 고유 title/description/H1/Open Graph/self canonical, 독립 공식·입력·사용법·예제·해석·한계·FAQ·관련 링크·공식 출처를 제공한다.
- 한국 두 계산기와 데이터센터 category는 기존 sitemap 생성기를 통해 포함된다. 한국 sitemap은 132→135개다.
- public 모드 fixture에서 기존 US indexable64는 그대로이고 총 sitemap은 135+64=199개다.
- 승인된 PUE pair 추가로 hreflang은 39→40쌍이다. 양방향 값을 검사했다.
- **US랙은 allowlist를 추가/수정하지 않았다.** public/disabled에서는404, protected-preview에서만 접근 가능한 검토 route다. sitemap과 공개 hreflang에서 제외된다. page robots도 noindex다.
- 미국 랙의 production 공개를 원할 경우 기술·콘텐츠 검토 후 calculator allowlist 행, 필요 시 US category 행, reciprocal rack hreflang pair 및 명시적 noindex 해제를 별도 승인 변경으로 진행해야 한다. 현재 등록돼 있다는 이유로51개 공개라고 보고하지 않는다.
- FAQ 구조화 데이터는 실제 표시 FAQ와 일치시키며 검색 노출을 보장하지 않는다. 검색량/유료 표준 전문/제품 인증 수치를 만들지 않았다.

## 7. 테스트·타입·린트·빌드

| 검사 | 최종 결과 | 증거 |
|---|---|---|
| 전체 unit test | **1,563 PASS / 0 FAIL / 0 pending** | `artifacts/engineering-phase1/final-tests.json` |
| 신규 core/US PUE 계약 |30개 PASS|engineering-data-center.test.ts|
| inventory/게이트/해시/SEO integration |6개 PASS|engineering-data-center-integration.test.ts|
| TypeScript |PASS, exit0|tsc --noEmit --incremental false|
| 전체 ESLint |PASS, exit0, 진단 없음|final-eslint.txt|
| 최종 production build |PASS, exit0|Build ID `RwRuVMIvYF6884esxi0sC`, 신규3개 route 포함|
| 로컬 browser E2E |24/24 PASS, pageerror0|browser-results.json|
| HTTP/SEO/게이트 |15/15 PASS, sitemap/PUE SEO PASS|http-gates.json|
| Lighthouse |대표 페이지 비교 완료|baseline/final/recheck-lighthouse-summary.json; 아래 제한 참고|

기존 테스트의 current inventory 고정값만 승인된 증가에 맞게 갱신했다(KR73,US66,sitemap135/199,pair40,raw search104). 기존 US 공개50/보류15/workspace4의 기대값과 allowlist는 유지했다. 이전 단계의 historical browser CSV row 수는 새 실행 결과로 위장하지 않았다. 새 수치 hint는 실제 랙 엔진 실행과 비교하며, 기대값을 그대로 actual로 두는 방식은 사용하지 않았다.

## 8. 출처와 적용 제한

- [ISO/IEC 30134-2:2026](https://www.iso.org/standard/30134-2): 공식 공개 소개·판본 확인. 유료 전문 전체 준수/인증을 주장하지 않는다.
- [The Green Grid PUE comprehensive examination](https://www.thegreengrid.org/en/resources/library-and-tools/20-PUE:-A-Comprehensive-Examination-of-the-Metric): 공개 소개 참고; 회원용 전문을 복제하지 않았다.
- [OpenStax AC power](https://openstax.org/books/university-physics-volume-2/pages/15-4-power-in-an-ac-circuit): 교류 유효전력·역률 관계. 제품 선정 규정이 아니다.
- [Eaton Critical Power Guide](https://www.eaton.com/content/dam/eaton/markets/buildings/eaton-critical-power-guide-brochure-br153154en.pdf): 전원 이중화 개념 참고. 모든 장비가 동일하게 동작한다는 증거로 사용하지 않는다.

## 9. 변경 파일과 남은 작업

핵심 신규 파일은 engineering-data-center 순수 모듈/테스트/보존 fixture, data-center-tools 데이터, DataCenterPage·PUE·rack 입력/결과·actions 컴포넌트, 3개 route, US rack content다. 기존 변경은 도구/공식/가이드/기준/category 등록, US route/path/content/search projection, 지역 전환, PUE hreflang pair 및 inventory 회귀 기대값이다. 전체 파일 목록과 최종 Git 상태는 검증 부록에 기록한다.

운영 allowlist/환경변수/광고/분석/DNS/배포/패키지 의존성은 변경하지 않았다. Git commit/push, Search Console, AdSense 재심사, Preview/Production 배포를 수행하지 않았다.

Phase 2 착수는 이 보고서의 사용자 검토 및 별도 승인 후에만 가능하다. 아래 최종 검증 기록을 완료한 뒤 작업을 중단한다.

## 10. 최종 검증 기록

최종 소스의 production build와 브라우저·HTTP 재검증을 완료했다. 아래에는 실제 실행 범위와 제한을 구분해 기록한다.

### 브라우저·접근성·개인정보 검증 범위

최종 production 빌드의 로컬 검증에서 4페이지 × 6화면 폭(320/375/390/768/1280/1440), 24개 조합이 모두 통과했다. 장비 행 추가/삭제, 소수 수량 오류, 이전 결과 제거, 목표 PUE 증가 시나리오, 모드 전환, 큰 수 과학 표기, 초기화, 결과 복사/공유 URL, label 및 390px의 200% CSS 확대·Tab 초점을 검사했다. 신규3페이지는 즐겨찾기 추가 후 새로고침 유지도 통과했다. pageerror0, 테스트 장비명 표식의 요청 URL/body 전송0이었다.

테스트 브라우저에서 광고·분석 네트워크를 차단했다. 애플리케이션 광고 설정은 수정하지 않았다. 전체 키보드 사용 여정·실제 스크린리더·모든 기기의 접근성 인증은 수행하지 않았으며, 200%는 CSS zoom으로 확인했다. 모바일 스크린샷 4개는 `artifacts/engineering-phase1/*-390.png`에 저장했고 한국 PUE/랙 및 미국 랙의 레이아웃과 결과표를 직접 확인했다.

US fixture는 loopback에서 이미 빌드된 HTML과 실제 순수 `usAccessDecision(path, mode)`를 사용한다. 실제 앱의 Proxy나 Vercel 공개 게이트를 수정하지 않는다. 따라서 이 검증은 production 공개나 실제 보호 인증 환경의 배포 E2E를 뜻하지 않는다. 실제 로컬 앱에서는 미승인 US랙404도 별도로 확인했다.

### Lighthouse 기록과 해석

동일 Lighthouse 13.7.0, 모바일390px, production 빌드, 동일 광고/분석 네트워크 차단 조건으로 측정했다. 아래 점수는 100점 척도다.

| 페이지 | 기준 Performance | 구현 후보 Performance | Accessibility / SEO | 비고 |
|---|---:|---:|---|---|
| 기존 KR UPS 용량 |81|첫 측정74; 독립 재측정81/94/93|100/100|첫 구현 측정은 브라우저 검증과 동시에 실행되어 CPU 부하 영향. 단독 첫 재측정81로 기준과 일치 |
| 신규 KR PUE |해당 없음|97|100/100|CLS0 |
| 신규 KR 랙 |해당 없음|99|100/100|CLS0 |
| 기존 US PUE |미측정|직접 앱404로 제외|미측정|미국 공개 플래그를 변경하지 않음. 기준/최종 비교 점수를 만들지 않음 |

단독 재측정의 UPS LCP는 첫 회3703ms로 기준3684ms와 비슷했고 CLS는 모두0이었다. 재측정2/3회의 더 높은 점수는 캐시·실행 변동을 포함하므로 성능 개선이라고 단정하지 않는다. 결과 JSON은 baseline/final/recheck Lighthouse summary에 구분해 보관했다. Lighthouse는 오류 메시지의 표시명만 다듬기 전 후보에서 측정했으며 수식·입력·결과 레이아웃은 동일하다. 그 최종 표시명 수정 이후 전체 unit test, 타입/린트, production build 및24개 UI 재검증을 통과했다. Lighthouse 수치를 최종 revision의 재측정값으로 바꿔 쓰지는 않았다.

### Git 검토 범위

기존 tracked 파일 37개 수정, 신규 app/components/lib 파일14개 추가(아래 목록). 이 외 이 보고서와 `artifacts/engineering-phase1`의 새 검증 스크립트/로그/화면 증거가 있다. 초기 기준 테스트가 재생성한 기존 검증 산출물의 예외는 1절에 별도로 적었다. HEAD 이동·commit·push는 없다. 이전 Phase0 보고서는 수정하지 않았다.

| Status | File |
|---|---|
| Added | `app/(kr)/tools/facility/data-center-pue/page.tsx` |
| Added | `app/(kr)/tools/facility/server-rack-power/page.tsx` |
| Added | `app/us/tools/facility/server-rack-power/page.tsx` |
| Added | `components/calculators/data-center-actions.tsx` |
| Added | `components/calculators/data-center-input.tsx` |
| Added | `components/calculators/data-center-page.tsx` |
| Added | `components/calculators/period-pue-calculator.tsx` |
| Added | `components/calculators/server-rack-calculator.tsx` |
| Added | `lib/calculations/engineering-data-center-baseline.json` |
| Added | `lib/calculations/engineering-data-center-integration.test.ts` |
| Added | `lib/calculations/engineering-data-center.test.ts` |
| Added | `lib/calculations/engineering-data-center.ts` |
| Added | `lib/data/data-center-tools.ts` |
| Added | `lib/us/content/data-center.ts` |
| Modified | `lib/calculations/engines.test.ts` |
| Modified | `lib/calculations/phase-us1-architecture.test.ts` |
| Modified | `lib/calculations/phase-us2-group-a.test.ts` |
| Modified | `lib/calculations/phase-us3-acceptance.test.ts` |
| Modified | `lib/calculations/phase-us4-acceptance.test.ts` |
| Modified | `lib/calculations/phase-us5-acceptance.test.ts` |
| Modified | `lib/calculations/phase-us5-browser-expectations.test.ts` |
| Modified | `lib/calculations/phase-us5-content-completeness.test.ts` |
| Modified | `lib/calculations/phase-us5-deliverables.test.ts` |
| Modified | `lib/calculations/phase-us5-final-closure.test.ts` |
| Modified | `lib/calculations/phase-us5-worked-example.test.ts` |
| Modified | `lib/calculations/phase-us6-deliverables.test.ts` |
| Modified | `lib/calculations/phase-us6-final-closure.test.ts` |
| Modified | `lib/calculations/phase-us6-route-inventory.test.ts` |
| Modified | `lib/calculations/phase-us7-search.test.ts` |
| Modified | `lib/calculations/phase-us9-release.test.ts` |
| Modified | `lib/calculations/phase3b1-examples.test.ts` |
| Modified | `lib/calculations/phase3d2-disclosure.test.ts` |
| Modified | `lib/calculations/phase4-impedance.test.ts` |
| Modified | `lib/data/calculator-guides.ts` |
| Modified | `lib/data/categories.ts` |
| Modified | `lib/data/formulas.ts` |
| Modified | `lib/data/standard-basis.ts` |
| Modified | `lib/data/tools.ts` |
| Modified | `lib/region/switch-targets.server.ts` |
| Modified | `lib/region/switch.ts` |
| Modified | `lib/rss.test.ts` |
| Modified | `lib/us/calculator-catalog.ts` |
| Modified | `lib/us/content/registry.ts` |
| Modified | `lib/us/home/catalog.ts` |
| Modified | `lib/us/hreflang-pairs.json` |
| Modified | `lib/us/sources/formula-review.ts` |
| Modified | `lib/us/tool-presentation.ts` |
| Modified | `lib/us/us-calculator-path.ts` |
| Modified | `lib/us/us-routable-slugs.ts` |
| Modified | `lib/us/verification/browser-independent-expectations.ts` |
| Modified | `lib/us/verification/us12g0-completion-sitemap.test.ts` |

### 완료 판단과 제한

**Phase 1 구현 및 로컬 검증 완료.** 신규 계산기3개 URL, 한국 공개 등록73개, 미국 등록66개/공개 허용50개/기존 보류15개/workspace4개를 확인했다. 기존 미국 PUE 엔진·UI·page와 공개/광고/분석 설정은 최종 raw SHA-256 비교에서도 동일했다. 임시 로컬 서버와 fixture는 검증 후 종료했다.

남은 제한은 실제 production 배포·색인 미확인, 미국 랙의 공개 승인 대기, 실제 Vercel 보호 인증 환경의 E2E 미수행, 스크린리더 수동 감사 미수행, Lighthouse 실행 변동 및 최종 표시명 수정 후 점수 재측정 없음이다. 기존 미국 PUE의 구조화 데이터가0개라는 관찰도 그대로 남긴다. 초기 기준 테스트의 과거 산출물 재생성 예외는1절에 기록했고 이후 실행은 격리했다.

검증 결과의 요약 기계 판독 파일은 `artifacts/engineering-phase1/verification-summary.json`이다. 이전 단계 보고서·산출물 전체가 변경되지 않았다고 단정하지 않으며, 기능·수식·URL·공개 게이트의 보존은 독립 inventory/수치/해시·접근 검사로 확인했다.

**Phase 2는 기술적으로 다음 단계의 자료·상수 검증을 시작할 수 있으나 아직 승인되지 않았다. 작업을 중단하고 사용자 검토 및 Phase 2 별도 승인을 기다린다.**
