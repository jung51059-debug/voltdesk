# Ampory KR & Ampory Electric US — 계산기 확장 Phase 0 보고서

조사일: 2026-12-03 (Asia/Seoul). 범위: 로컬 소스 읽기 전용 감사, 공식 자료 조회, 설계 및 계획. **계산기는 구현하지 않았다. Phase 1 승인 대기.**

## 1. 결론과 집계 기준

한국과 미국은 현재 접근 가능한 **하나의 Git 저장소/Next.js 애플리케이션**에서 경로로 분리된다. 한국은 루트, 미국은 `/us`이다. 별도 미국 저장소의 존재를 뒷받침하는 증거는 발견하지 못했다. 두 지역 소스 모두 접근 가능하다. Vercel 관리 콘솔, 실제 배포 환경변수, Search Console, AdSense 계정, DNS에는 접근하지 않았다. 운영 서버 HTTP·브라우저 검증은 수행하지 않았으므로 배포·색인 현황은 미확인이다.

| 구분 | 소스 기준 수량 | 해석 |
|---|---:|---|
| 한국 전체 등록 | 72 | `tools = baseTools + extraTools`, 구조/점검 도구도 포함 |
| 한국 published | 71 | 순수 수식 계산기만의 수가 아니라 공개 도구 카탈로그 수 |
| 한국 coming-soon | 1 | motor-start-vd; 실제 설정은 motor-starting으로 영구 리다이렉트 |
| 미국 라우팅 목록 | 65 | 고유 slug 65; 보호된 검토 경로까지 포함 |
| 미국 공개 허용 계산기 | 50 | allowlist의 calculator + READY_FOR_RELEASE; 전부 proposedIndex=true |
| 미국 기술 보류 계산기 | 15 | BLOCKED_TECHNICAL; public 모드에서는 접근 거절 |
| 미국 별도 workspace | 4 | 위 65에 포함하지 않음. 3개 READY_NOINDEX, load-flow 1개 BLOCKED_TECHNICAL |

소스 주석의 “61 total”, 과거 단계 보고서 수량, catalog.indexable 필드를 현재 공개 수량으로 쓰지 않았다. TypeScript를 메모리에서 변환하여 실제 export를 평가하고 allowlist와 대조했다. 이는 HTTP 응답 성공 개수가 아니다. 전체 항목은 부록 A/B에 수록한다.

**권장 범위:** 12개 기능 주제를 양국에서 제공하되 국가별로 신규 URL 12개씩을 기계적으로 만들지 않는다. 한국은 NEW 8 / PARTIAL 3 / EXTEND 1, 미국은 NEW 6 / PARTIAL 3 / EXTEND 2 / DUPLICATE 1이다. 권장 신규 URL은 한국 11개, 미국 9개이며 기존 URL 확장은 한국 1개·미국 2개, 미국 PUE 1개는 재사용한다. NEW/PARTIAL은 중복 정도, EXTEND는 기존 URL 확장이 적절하다는 의사결정을 나타낸다.

## 2. 저장소 및 운영 구조

| 항목 | 한국 | 미국 |
|---|---|---|
| 로컬 경로 | `C:\Users\ksal3\flutter-test\electric` | 동일 |
| origin | https://github.com/jung51059-debug/voltdesk.git | 동일 |
| branch / HEAD | `main` / `a36e7afb4ede1ec39f4bbd883c281da196e99356` | 동일 |
| Git 시작 상태 | tracked 변경 없음; 기존 untracked 보고서·artifacts·빌드 산출물 다수 존재 | 동일 |
| 루트/레이아웃 | `app/(kr)`, `app/(kr)/layout.tsx` | `app/us`, `app/us/layout.tsx` |
| 소스상 기준 주소 | `https://ampory.vercel.app` | `https://ampory.vercel.app/us` |
| 지역 구성 | ko-KR, KRW, SI, 60Hz | en-US, USD, 미국 관용+SI, 60Hz |
| 배포 연결 | `.vercel/project.json`: projectName=ampory, framework=nextjs, nodeVersion=24.x | 같은 연결; 미국 공개는 추가 게이트 |

위 주소는 `lib/types.ts`의 SITE.url이며 현재 운영 도메인에 대한 외부 검증 결과가 아니다. 현재 UI 브랜드 문자열은 Ampory US도 사용하므로 “Ampory Electric US”로의 브랜드 변경은 이 단계 범위에 포함하지 않는다.

기술 스택은 package.json 기준 Next.js 16.3.1, React/React DOM 19.2.8, TypeScript, Tailwind CSS 4, Zod 4.4.3, lucide-react이다. `build`는 `next build --webpack`, test는 `vitest run`, lint는 eslint다. 설치·업그레이드하지 않았다. 로컬 Next.js sitemap 가이드도 읽었으며, 구현 단계에서는 라우팅·metadata·Proxy 관련 설치본 가이드를 다시 해당 변경 범위에 맞춰 확인해야 한다.

미국 공개 구조는 `proxy.ts` → `lib/us/release-gate.ts` → `release-environment.mjs`이다. Vercel 프로젝트 일치와 production 공개 플래그 또는 보호 preview 조건을 요구한다. 로컬 모드 별도 분기도 있다. 실제 환경변수 값은 읽거나 변경하지 않았다. public에서는 allowlist 밖 경로를 404/noindex로 처리하고 protected-preview와 disabled는 별도 동작한다. 소스에 READY_FOR_RELEASE가 있어도 실제 production 공개를 의미하지 않는다.

## 3. 등록·계산·UI·SEO 감사

| 조사 항목 | 확인 결과와 근거 |
|---|---|
| 한국 등록 | `lib/data/tools.ts`, `tools-extra.ts`, `categories.ts`, `formulas.ts`, `formulas-extra.ts` |
| 한국 라우팅 | electrical/facility `[slug]/page.tsx`에서 catalog·formSchemas·formula 조회. path-voltage-drop, impedance, schedules, advanced 등 전용 페이지도 존재 |
| 미국 등록 | `calculator-catalog.ts`, group A/B/C, cable/new tools, `us-routable-slugs.ts`, `internal-calculators.ts`; 여러 등록 경로가 공존 |
| 미국 라우팅 | electrical/facility 동적 페이지 + PUE/EV cost/solar/load-estimator 등 정적 전용 페이지. `us-calculator-path.ts`가 경로 생성 |
| 계산 엔진 | `lib/calculations/engines.ts` slug dispatch 및 facility-extra/motor/cable/impedance 등 분리. 미국 validated 모델과 전용 계산 모듈 공존 |
| 공통 수치 처리 | `lib/math/units.ts`, `validate.ts`, `round.ts`; 미국 `lib/us/units.ts`, `finiteInput` |
| 한국 입력 검증 | schemas 필드와 FieldBag의 positive/nonnegative/unitInterval. `parseNumber`는 쉼표 제거 후 Number 사용; 공백 문자열은 0으로 변환될 수 있어 신규 입력에서 trim 후 필수검사 필요 |
| 미국 입력 검증 | 전용 finiteInput은 빈 문자열·형식·finite·범위 검사. validated 모델은 필드/단위 선택·결과 finite 검사를 별도 수행 |
| 결과 | CalculationOutcome의 metrics/steps/warnings/reviewStatus/followUps, ResultPanel; 미국 전용 모델은 숫자 결과+예외 처리. 공통 return 형식을 무조건 통합하지 않음 |
| 공통 UI | CalculatorWorkspace, ResultPanel, WarningPanel, CalculatorExplain, RelatedResources, Breadcrumb, favorite/copy/share, 기술·기준 disclosure |
| 반응형 | 한국 workspace sm padding/lg 2열, 미국 validated sm 2열/min-w-0, 숫자 overflow 처리. 결과 aria-live·오류 role=alert 확인. 실제 모바일·키보드 통과를 의미하지 않음 |
| 현지화 | `lib/region/config.ts`, RegionDocument/provider, US schema/messages/defaults/units, 지역별 storage keys. 한국 기본 전압 380V, 미국 120V는 전체 도구 공통 추천값이 아님 |
| 한국 metadata | `lib/seo.ts::toolMetadata`: title/description/canonical/OG; published 외 noindex |
| 미국 metadata | `lib/seo-us.ts::usPageMetadata`, `lib/us/seo-calculator.ts`; release-seo에서 public+allowlist+proposedIndex 조건 결합 |
| canonical/hreflang | SITE.url metadataBase와 경로 기반 self canonical; 승인된 `hreflang-pairs.json`의 양방향 지역 연결만 생성 |
| sitemap | `app/sitemap.ts` → seo.sitemapEntries; 한국 공개 도구/카테고리/가이드와 public US indexable path. lastModified는 소스 날짜, 현재 시각 자동 치환하지 않음 |
| robots | `app/robots.ts`: 전체 allow, favorites/settings disallow. 미국은 robots.txt 차단 대신 Proxy 접근제어+페이지 robots 정책. layout 기본 noindex와 page override의 최종 HTML 회귀 확인 필요 |
| 구조화 데이터 | 한국 BreadcrumbList/WebApplication/FAQPage, 가이드 Article. 미국 공통·전용 페이지별 적용 차이 있음; PUE/EV 전용 UI를 공통 route와 동일하다고 간주하지 않음 |
| 관련 링크 | 한국 relatedToolIds/relatedArticleIds 및 followUps. 미국 content registry의 relatedCalculatorSlugs/guide, search index/home catalog/content-links 활용 |
| 테스트 현황 | `lib/**/*.test.ts` 81개 파일, Vitest 4.1.11 node 환경. `e2e/us-group-a-fix.spec.mjs` 및 scripts/artifacts에 단계별 검증 자산 존재. 테스트 개별 케이스 수·최근 성공 여부는 미확인 |
| E2E 설정 | playwright.config.mjs는 수동 서버 localhost:3998, workers=4. package.json에는 @playwright/test 직접 의존성이 없어 실행 준비 상태 확인 필요; 이번 단계 설치 안 함 |
| 광고 | AdSenseLoader는 `/us`와 한국 search/favorites/settings 제외, 한국 나머지는 afterInteractive. public/ads.txt 존재. 계정 승인 상태 미확인 |
| 분석·개인정보 | GoogleAnalytics는 `/us` 전송 제외 및 production 조건, query 대신 pathname. US는 mock 이벤트 로그. 개인정보 페이지와 localStorage 기반 즐겨찾기/설정/초안 확인. 실제 네트워크·동의체계 준법 감사는 미수행 |

기존 source와 과거 보고서가 충돌할 때 현재 코드/allowlist를 우선했다. 예컨대 PUE 가이드 주석은 internal-only라지만 전용 page와 release allowlist 경로가 존재하므로 주석만으로 비공개라고 판단하지 않았다.

## 4. 12종 중복 검사 및 URL 결정

전체 도구 목록 및 관련 엔진·필드·출력을 비교했다. 단순히 같은 나눗셈을 사용한다는 이유로 동일 검색 의도라고 분류하지 않았다. 아래 관련 경로는 신규 항목 외 모두 부록에 있는 기존 도구다.

| # | 후보 | KR | US | 기존 기능 비교 및 권장 처리 |
|---|---|---|---|---|---|
| 1 | PUE | NEW | DUPLICATE | US `data-center-pue`는 기간/경계, kWh/MWh, non-IT/share, target 시나리오까지 있음. KR energy-intensity는 면적·생산량 분모라 다름. KR만 신규, US 기존 URL 유지 |
| 2 | Rack power | PARTIAL | PARTIAL | KR load-schedule/ups-capacity/전류, US electrical-load-estimator의 장비 W×수량·kW/kVA·단/3상은 중복. 목표 부하율·단일 여유 모드·A/B 장애를 설명하는 rack 전용 의도는 없음. 독립 페이지+필요 최소 산술 재사용 |
| 3 | RT↔kW | NEW | NEW | 기존 kw-kva-hp는 전기 유효/피상/축출력 단위, 냉동톤 아님. 양국 신규 |
| 4 | Chiller COP | NEW | NEW | transformer-loss 등과 측정 경계·분자·분모 다름. 양국 신규 |
| 5 | Water flow | NEW | NEW | 열부하/ρ/cp/ΔT로 유량 계산하는 등록 도구 없음. 양국 신규 |
| 6 | Vacuum pressure | NEW | NEW | 센서 비교는 단위별 절대/게이지 압력 변환이 아님. 양국 신규 |
| 7 | ESS capacity | EXTEND | EXTEND | 양국 battery-capacity가 이미 Pt/(효율×usable/DoD×aging)와 Ah 환산 제공. 새 ESS URL 대신 기존 battery-capacity 확장 |
| 8 | Round-trip efficiency | NEW | NEW | retrofit-compare는 전후 운전 에너지 비교, 충방전 같은 경계/SOC 기반 비율 아님. 양국 신규 |
| 9 | C-rate | NEW | NEW | 배터리/UPS 계산기는 전류/Ah→C-rate 및 역산 없음. 양국 신규 |
| 10 | EV time | NEW | PARTIAL | US EV cost는 SOC·효율·AC 입력 kW 기반 estimatedHours 있음. 차량 전력 제한·AC/DC/출력 감소를 가진 별도 시간 검색 의도는 구별 가능; 신규 time 페이지에서 cost 링크, 기존 시간 필드는 간단 예측으로 유지 |
| 11 | EV cost | PARTIAL | EXTEND | KR energy-cost의 kWh×단가 산술은 재사용 가능하나 SOC/손실/세션/시간제 없음. KR 신규. US 기존 EV cost는 배터리/계통 에너지·USD·세션횟수/월 비용 있음, 시간제 및 단일 세션 fee 명확화 필요 |
| 12 | EV amperage | PARTIAL | PARTIAL | 단/3상 current와 amp-to-kw 전력수지 중복. EV 입력/출력 경계·DC·결선/전압 조합·회로정격 구분은 별도 의도. 양국 전용 URL, 일반 전류 페이지를 복제하지 않음 |

KR 배터리 현재식은 `Pt/(ηinv ηbatt aging DoD)`, US validated 배터리는 `Pt/(η usable aging)`이다. 미국의 usable은 배터리 전달손실을 모두 포함한다는 기존 정의가 있어 별도 DoD를 무심코 곱하면 중복 차감된다. ESS 확장 시 두 가지 명시적 모델 중 하나를 선택하고 기존 입력/결과는 유지해야 한다. US EV sessionFee는 현재 sessionsPerMonth 입력 시 monthlyCost에만 반영되며 chargingCostUsd는 에너지 비용이다. 이 동작을 기존 총 세션 요금 완성 기능이라고 평가하지 않았다.

## 5. 공식·입출력·검증·콘텐츠 설계

### 공통 계약

계산용 숫자와 표시 문자열을 분리하고 내부는 SI 기준 미반올림 숫자로 유지한다. 필수 숫자는 trim 후 빈값/NaN/Infinity/잘못된 지수/지원하지 않는 단위를 거절한다. 중간 곱·나눗셈 뒤 finite를 검사하고 초과 시 정상 결과를 지운다. 분모는 양수, 비율은 명시적 0…1 또는 %→fraction 변환을 적용한다. 결과는 지역별 Intl.NumberFormat, 일반 값 2~4자리·압력/작은 수는 유효숫자 또는 과학 표기를 제공한다. 반올림은 표시 단계에서만 하며 계산식 검증값과 UI 반올림 검증을 분리한다. 추정 범위·측정 경계·가정은 결과와 함께 표시한다. 아래 예제의 수치는 테스트용 합성 입력이며 설계 권장치/시장 단가가 아니다.

### 5.1 PUE

입력: facility/IT 에너지와 각 단위 kWh/MWh, 같은 start/end, 데이터센터 scope 식별자. 출력: PUE=Ef/Eit, IT비율=100Eit/Ef, nonIT=Ef−Eit, 선택적 target 시나리오. Ef≥Eit>0, end>start, 기간/경계 일치 필수. 범위 문자열의 일치는 실제 계량 정확성의 증명이 아니다. 1 MWh=1000 kWh. 1500/1000=1.5, nonIT=500 kWh, IT=66.666667%. IT를 고정하고 target 1.3이면 시설 1300 kWh·차이 200 kWh. 시설 에너지 역산 Ef=PUE×Eit, Eit=Ef/PUE. 기간 에너지를 기본으로 하고 전력 모드는 선택적 후속 기능: 같은 기간 평균전력의 비율은 추정으로 분리, 순간 kW 입력은 기본 모드에서 거절. 측정범주/연간 보고의 ISO 적합 인증은 제공하지 않는다. 근거 S1/S2.

### 5.2 서버랙 전력용량

입력: 장비별 전기 입력 W·정수 수량, phase, V, PF, 용량 모드, 선택적 A/B. P=ΣWi ni/1000 kW, S=P/PF kVA. **목표 이용률 u 모드 C=P/u** 또는 **여유율 m 모드 C=P(1+m)** 중 하나만 선택한다. u와 m은 같은 예비용량을 표현하는 대안으로 두고 동시에 적용하지 않는다. 출력: 실제 부하 P, 설계용량 C, 실제/용량 전류를 별도 표시. I=P×1000/(V PF) 또는 P×1000/(√3 VLL PF). A/B 50:50 가정이면 정상 feed당 P/2, N 전원 하나 손실 시 생존 feed P 전부; feed 정격도 해당 시나리오의 C를 감당해야 함. A와 B를 각각 전체 전력으로 단순 합산하지 않는다. 500W×10=5kW, u=.8→6.25kW; 230V/PF1 정상 전체 21.73913A, 정상 feed당 10.869565A, 장애 feed 21.73913A, 설계 feed 용량전류 27.173913A. 수량≥0 정수·최소 한 행 양수, V>0, 0<PF,u≤1, m≥0. 동일 feed 대칭 분담은 가정이며 PDU/UPS 제조사·상별 불평형·과도부하 확인은 별도. 근거: 전력수지, 기존 전류 엔진; 제조사 A/B 실제 전환조건은 미확인.

### 5.3 RT/TR 냉각능력 변환

입력: 값과 출발/도착 단위 RT/TR, kW, W, Btu_IT/h, kcal_IT/h. 기준 내부 W; 1 RT=12000 Btu_IT/h≈3516.853W, 1 Btu_IT=1055.05585262J, 1 kcal_IT=4186.8J. 10RT≈35.168528421kW=120000Btu_IT/h, 역산 35.168528421kW≈10RT. kcal의 IT 기준을 화면에 쓰고 thermochemical kcal=4184J가 필요한 경우 별도 라벨로만 제공. 비음수·0 허용, 음수 거절, 단위 왕복/아주 작은 값 검증. 냉각능력 kW와 전기 소비 kW를 혼동하지 않음. 근거 S3.

### 5.4 냉동기 COP

입력 모드: Qcool+Pelec, Qcool+COP, Pelec+COP. Q는 RT/TR/kW/Btu_IT/h→열 kW로 정규화, P는 전기 kW. COP=Q/P, P=Q/COP, Q=COP×P, kW/RT=3.5168528421/COP. 출력: COP, 냉각 kW·RT, 전기 kW, kW/RT. Q/P/COP의 사용 분모>0; 0 부하는 운전점 밖으로 처리하고 COP 정상값 미표시. 100RT와70kW→Q=351.68528421kW, COP=5.024075489, 0.7kW/RT; 역산 70kW 재현. chiller-only와 plant(펌프·탑 포함) 전력 경계를 선택·기록하되 서로 비교한 성능등급은 내리지 않음. IPLV/표준 시험 적합성을 이 단일 COP로 표시하지 않음. 근거 S3/S4, AHRI 세부 판본은 S5 제한.

### 5.5 냉각수/냉수 유량

입력: 열부하 Q, 용도 chilled-water/condenser-water, 공급/환수 온도, 유체 종류, ρ(kg/m³), cp(kJ/kg·K). 물 예시 ρ=1000, cp=4.186은 근사·사용자 수정 가능. 글리콜이면 농도/온도에 맞춘 ρ/cp 입력 필수, 자동 물 상수 적용 안 함. ΔT=Tr−Ts, 체적유량 Vdot=Q/(ρcpΔT) m³/s, mdot=Q/(cpΔT) kg/s. L/min=60000Vdot, m³/h=3600Vdot, USGPM=Vdot/0.0000630901964. Δ°F×5/9=ΔK, 절대 온도는 (°F−32)×5/9. 냉각 회로는 Tr>Ts, ΔT>0·ρ/cp>0·Q≥0. 100kW, 7→12°C, 1000/4.186→4.777830865kg/s=286.6698519L/min=17.20019111m³/h, 약75.7302USGPM. 역산 Q=ρcpVdotΔT. 응축기 방열량은 냉수부하와 구분하며 Qreject≈Qcool+Pchiller는 동일 경계의 별도 에너지수지 추정으로만 표시. 기본 지원은 유량 산술, 펌프 양정/배관 선정 제외. 근거 S6.

### 5.6 진공 압력

입력: 압력값, 단위 Pa/kPa/MPa/bar/mbar/Torr/mTorr/mmHg/atm/psi/inHg/micron Hg, absolute/gauge, 기준 대기압. 내부 Pa absolute. Pabs=Pgauge+Patm, Pgauge=Pabs−Patm. 출발·도착 기준을 각각 명시하고 gauge 시 Patm 필수; 예시 101325Pa는 표준대기 가정이며 현장 대기압 자동 추정 아님. 출력: 선택 단위들 및 기준. Pabs≥0, Patm>0, gauge≥−Patm. 1atm=101325Pa, 1bar=100000Pa, 1Torr=101325/760Pa; mTorr=.001Torr. mmHg conventional≈133.322387415Pa, inHg conventional≈3386.388640341Pa; micron Hg=.001mmHg. Torr/mmHg 및 mTorr/micron Hg는 통상 근사 관계이며 고정밀 동치로 취급하지 않음. 1000Pa abs, Patm101325→−100325Pa gauge, 약7.500616828Torr. 0Pa는 수학적 경계로 허용하고 완전진공 실현의 의미로 해석하지 않음. 근거 S3.

### 5.7 ESS 용량 — 기존 battery-capacity 확장

입력: 부하 kW, 시간 h, usable DoD d, 방전경로 효율 η, 선택 여유 m, 정격 V. Enom=Pt(1+m)/(dη), 배터리 사용에너지=Enom d, 부하측 전달에너지=Enom dη, Ah=1000Enom/V. 여유를 포함하면 실제 목표 Pt와 여유 포함 전달량을 분리. d/η∈(0,1], P/t/V>0,m≥0. 출력: 정격 kWh, DC사용가능 kWh, 부하측 kWh, Ah, 기존 노화 모드 적용 여부. 10kW×2h/(.8×.9)=27.777777778kWh, DC22.222222222kWh, 부하측20kWh, 400V에서69.444444444Ah. 역산 t=Enom dη/P(여유 제거 기준). 기존 aging은 별도 retained factor a로 선택 시 Enom=Pt/(dηa); η를 왕복효율로 대체하지 않음. 기존 US usable-all-loss 모드와 DoD+η 모드는 상호 배타적. 노화·온도·BMS·전류 제한·제조사 방전곡선은 별도. 근거 에너지수지/S7, 제품 적합 검증 아님.

### 5.8 ESS 왕복효율

입력: 같은 기간·동일 측정 경계(AC-AC/DC-DC)의 Ein/Eout와 kWh/MWh, 시작/종료 SOC 확인, 선택 단가. ηrt=Eout/Ein×100, Eloss=Ein−Eout, loss%=100−ηrt, 손실비용=Eloss×단가. Ein>0,Eout≥0; Eout>Ein이면 계산 참고값은 경고와 함께 비정상 측정 확인 상태로 표시하고 정상 효율/손실비용 확정 금지. SOC 불일치·경계 불일치는 비교 불가 상태. 100kWh→90kWh=90%,10kWh,10%; 예시 100KRW/kWh이면1000KRW, 0.10USD/kWh이면1USD. 역산 Eout=Einηrt 또는 Ein=Eout/ηrt(ηrt>0). 근거 S7; 대표 효율값 내장 없음.

### 5.9 C-rate

입력: 정격 Ah, charge/discharge 전류 A 또는 목표 C-rate, 선택 SOC변화. C=I/Ah, I=C×Ah, 이상 전시간 t=1/C h, 부분 SOC면 t=ΔSOC/C. 출력: 충전/방전 C-rate, 역산 A, 이상 h/min. Ah>0,I≥0,C≥0; 0C는 시간 “계산 불가/충방전 없음”으로 표시하고 Infinity 미출력. 100Ah/50A→.5C,2h;2C→200A,.5h. Ah는 명판 시험률/온도에 좌우, CC-CV taper·BMS·전압 제한·온도 때문에 실제 시간과 다름. 근거 S8.

### 5.10 EV 충전시간

입력: usable kWh, SOC0/SOC1, AC/DC, charger 전력, 차량 수용 한계, 전력 측정 경계, η. ΔEbat=C(SOC1−SOC0)/100. **동일 경계로 정규화한** 배터리측 Peff=min(충전기측 가용전력, 차량측 한계)의 배터리 전달값; t=ΔEbat/Peff. 예: AC 계통 입력한계 Pgrid와 차량 AC입력 한계 Pac가 모두 AC입력이면 Peff=min(Pgrid,Pac)η. DC 출력값을 넣으면 그 DC 경계 이후 효율만 적용; AC효율 재적용 금지. 출력: 배터리 필요 kWh, 해당 입력 경계 에너지, 제한 전력/제한원인, 추정 h/min. C/P/η>0,η≤1,0≤SOC0≤SOC1≤100; 같은 SOC면0시간, 역방향 거절. 60kWh20→80%=36kWh, AC입력7.2kW/차량11kW/η.9→Peff6.48kW,t5.555555556h=5h33m20s. 역산 Peff=ΔEbat/t(t>0). DC taper는 곡선이 없으면 상수전력 추정으로만 표시; 모델별 실제 소요시간 보장 안 함. 근거 에너지수지/S9.

### 5.11 EV 충전요금

입력 모드: 배터리+SOC 또는 직접 과금 에너지. 배터리 모드 Ebat=CΔSOC, Ebilled=Ebat/η(과금경계→배터리 효율). 직접 과금 kWh 모드는 손실 추가 안 함. rate/kWh, 세션수 N·fee/session, 시간제 대상 h와 rate/h. Total=Ebilled×rate+N×fee+h×timeRate. 출력: 저장 kWh/과금 kWh/차이/에너지비/세션비/시간비/총액. 단가·fee·h≥0,N≥0 정수,η∈(0,1]; 동일 SOC여도 발생한 세션비를 입력하면 남을 수 있음. 60kWh20→80%,η.9→40과금kWh. 한국 rate300,fee1000,N1,h2,timeRate500→14000KRW. 미국 rate.2,fee1,N1,h2,timeRate.5→10USD. 실제 tariff/세금/parking/idle 조건은 사용자가 확인, 미확인 사업자 단가 고정 안 함. US 기존 월횟수·월비용 경로 유지 및 세션별 값과 명확히 분리. 근거 에너지수지/S9.

### 5.12 EV 충전기 전류

입력: AC1/AC3/DC, P(kW/W), 전력 측정면 input/output, 필요시 η, V, AC PF. AC 입력 전력이면 I=P×1000/(kVPF), k=1 또는√3, 3상 V는 VLL. DC 출력 전류는 I=Pdc×1000/Vdc이며 AC PF/√3 적용 안 함. 출력 P를 AC 입력 전류로 역산할 때만 Pin=Pout/η; DC 출력전압을 AC입력식에 섞지 않음. 결과: 실제 선/출력 전류, 적용 결선·경계, 선택적인 회로 정격 검토 설명. P≥0,V>0,0<PF,η≤1. 7.2kW/240V/PF1=30A, 22kW/(√3×380×1)≈33.4255419A,50kW/400VDC=125A. 역산 P=kVIPF/1000. KR220V는 단상,380V는3상 프리셋; US120/208/240/277V 단상 실제 부하전압과208/480V 3상 VLL을 구분하고277V는 장비 지원 확인 시에만 제공. DC는 장비 DC 범위 사용자 입력. 현재 NEC 적용 조문 확정 전에는 자동1.25 배수·차단기/전선 최종 선정 기능 제공 안 함. 근거 S10/S11, 전력수지.

## 6. 현지화·카테고리·재사용 계획

| 항목 | 한국 기본 | 미국 기본 |
|---|---|---|
| 언어/숫자/통화 | ko-KR, KRW | en-US, USD |
| PUE/ESS/EV | kWh/MWh, kW, Ah, % | 동일 에너지 단위, USD 단가 |
| 냉각용량 | RT/kW | TR/Btu_IT/h/kW |
| 온도 | °C | °F와°C 전환; ΔT는 오프셋 미적용 |
| 유량 | L/min,m³/h | USGPM,L/min; Imperial gallon 혼용 금지 |
| 압력 | Pa/kPa/mbar 우선 | Torr/mTorr/inHg/psi와 SI |
| 전압 | 220/380 및 사용자 | 결선에 맞는120/208/240/277/480 및 사용자 |
| 전기 맥락 | KEC 참조 | NEC/AHJ, Level1/Level2/DC fast |

도메인 타입은 현재 electrical/facility 둘뿐이므로 데이터센터/HVAC 등을 새 top-level domain으로 늘리지 않는다. facility 아래 카테고리로 확장한다. Data Center(2개), HVAC & Cooling(3개), EV Charging(3개)는 신설 후보. ESS·배터리는 기존 UPS / 배터리(cat-ups, slug ups)를 우선 활용하고 이름/설명 보완은 후속 검토. Industrial Equipment는 진공 하나만으로 빈약한 카테고리를 만들기보다 facility-ops 안의 태그/관련 묶음으로 시작하고 항목이 늘 때 신설한다. 기존 도구를 이동시키거나 기존 카테고리 URL을 변경하지 않는다. US PUE/EV cost는 현재 cat-facility-ops; 새 분류 도입 시 관련 링크와 breadcrumb만 검토하고 canonical URL은 유지한다.

공유 가능한 순수 산술·상수는 신규 소규모 `lib/calculations/engineering-*` 모듈로 분리하는 안이다. 현재 미국 PUE 전용 코드의 문자열 오류/소스 구조를 한국 UI에 직접 가져오기보다 최소 산술/검증 계약을 추출하는 방식을 비교한다. 기존 동작과 오류 메시지의 대규모 통일은 하지 않는다. US content registry, search index, allowlist, path builder가 별도이므로 등록 누락 검증이 필수다. 새 한국 도구를 baseTools에 넣으면 US_CALCULATOR_CATALOG에도 자동 유입되지만 US 실제 라우트/공개는 자동 완성되지 않는다.

## 7. 계산기별 URL·SEO 제안

아래는 제안안이며 아직 라우트나 metadata를 변경하지 않았다. `F=/tools/facility`, `U=/us/tools/facility`, `B=https://ampory.vercel.app`로 표기한다. **모든 행의 canonical은 B+해당 최종 경로**다. H1은 아래 제목과 동일하고 metadata title은 한국 `제목 | Ampory`, 미국 `제목 | Ampory US`(기존 template에서 한 번만 추가)로 한다. 주요 키워드는 제목의 핵심 명사구이며 secondary는 행에 따로 제시한다. 검색량 자료는 확보하지 않았다.

Breadcrumb는 각 행에 지정한 카테고리에 대해 KR `홈 → 시설 → 카테고리 → H1`, US `Home → Facility → Category → H1`로 한다. 카테고리 신설 전에는 실제 존재하는 시설 허브 breadcrumb까지만 사용하고 존재하지 않는 카테고리 링크를 미리 노출하지 않는다.

| # | 지역 | H1 / primary keyword | 경로 (slug) | secondary keywords | Meta description | 카테고리 |
|---|---|---|---|---|---|---|
|1|KR|데이터센터 PUE 계산기|F/data-center-pue|PUE 공식, IT 에너지 비율|같은 기간의 시설·IT 에너지로 PUE와 비IT 에너지, IT 에너지 비율을 계산합니다. kWh·MWh와 측정 경계를 확인하세요.|데이터센터|
|1|US|Data Center PUE Calculator|U/data-center-pue (유지)|site energy PUE, facility vs IT energy|Calculate site-energy PUE, non-IT energy and IT share from matching facility and IT readings in kWh or MWh. Check scope and measurement dates.|Data Center|
|2|KR|서버랙 전력용량 계산기|F/server-rack-power|랙 전력, A/B 전원 용량|장비별 전력과 수량으로 랙 부하와 필요 용량을 계산합니다. 목표 부하율 또는 여유율, A/B 전원 장애 시 부하를 비교하세요.|데이터센터|
|2|US|Server Rack Power Calculator|U/server-rack-power|rack kW, redundant feed load|Add equipment watts and quantities to estimate rack kW, capacity and current. Compare normal A/B sharing with a single-feed failure scenario.|Data Center|
|3|KR|냉동톤 RT·kW 변환 계산기|F/tons-refrigeration-to-kw|RT kW 환산, BTU/h 변환|RT와 kW, W, BTU/h, kcal/h를 양방향 변환합니다. 냉각능력과 전기 소비전력의 차이 및 단위 기준을 확인하세요.|냉각·공조설비|
|3|US|Tons of Refrigeration to kW Calculator|U/tons-refrigeration-to-kw|TR to kW, refrigeration ton BTU/h|Convert refrigeration tons, kW, watts, Btu/h and kcal/h using stated thermal-unit conventions. Cooling capacity is separate from electrical input.|HVAC & Cooling|
|4|KR|냉동기 COP 계산기|F/chiller-cop|냉동기 효율, kW/RT|냉각능력과 소비전력으로 COP 및 kW/RT를 계산하고 역산합니다. 냉동기 단독과 전체 냉각설비의 측정 경계를 구분하세요.|냉각·공조설비|
|4|US|Chiller COP Calculator|U/chiller-cop|chiller kW per ton, cooling COP|Calculate cooling COP and kW per refrigeration ton, or solve for cooling capacity or electrical input. Define chiller-only or plant boundaries.|HVAC & Cooling|
|5|KR|냉각수 유량 계산기|F/chilled-water-flow|냉수 유량, 냉각부하 온도차|냉각부하와 공급·환수 온도차, 밀도 및 비열로 L/min과 m³/h를 계산합니다. 냉수·응축기 냉각수와 글리콜 물성을 구분하세요.|냉각·공조설비|
|5|US|Chilled Water Flow Calculator|U/chilled-water-flow|chilled water GPM, cooling load delta T|Estimate water flow in US GPM or L/min from cooling load, temperature difference and fluid properties. Distinguish chilled and condenser water.|HVAC & Cooling|
|6|KR|진공 압력 단위 변환기|F/vacuum-pressure-converter|Torr Pa 변환, 절대압 게이지압|Pa, Torr, mTorr, bar, psi와 수은주 단위를 변환합니다. 절대압·게이지압과 대기압 기준을 지정해 결과를 비교하세요.|시설관리/산업 태그|
|6|US|Vacuum Pressure Converter|U/vacuum-pressure-converter|microns to Torr, absolute gauge pressure|Convert vacuum readings across Pa, Torr, mTorr, microns, inHg and psi. Specify absolute or gauge pressure and the atmospheric reference.|Industrial tag|
|7|KR|ESS·배터리 저장용량 계산기|F/battery-capacity (유지)|ESS kWh 계산, 배터리 Ah 산정|부하와 사용시간, DoD 및 방전경로 효율로 정격 kWh와 Ah를 계산합니다. 기존 배터리 용량과 노화 보정의 가정을 확인하세요.|UPS / 배터리|
|7|US|Battery Energy Storage Capacity Calculator|U/battery-capacity (유지)|battery kWh sizing, nominal battery Ah|Estimate nominal battery kWh and Ah from load, runtime and explicitly defined usable-energy factors. Separate DoD, efficiency and aging assumptions.|UPS / Battery|
|8|KR|ESS 충방전 효율 계산기|F/battery-round-trip-efficiency|왕복효율, ESS 에너지 손실|같은 경계에서 측정한 충전·방전 에너지로 왕복효율과 손실을 계산합니다. AC-AC·DC-DC 및 시작·종료 SOC를 확인하세요.|UPS / 배터리|
|8|US|Battery Round Trip Efficiency Calculator|U/battery-round-trip-efficiency|AC AC battery efficiency, storage energy loss|Calculate battery round-trip efficiency and energy loss from matched charge and discharge readings. Check AC/DC boundaries and starting and ending SOC.|UPS / Battery|
|9|KR|배터리 C-rate 계산기|F/battery-c-rate|C-rate 전류, 충방전율 계산|정격 Ah와 충방전 전류로 C-rate를 계산하고 목표 C-rate의 전류를 역산합니다. 이상적인 시간과 실제 충방전의 차이를 확인하세요.|UPS / 배터리|
|9|US|Battery C-Rate Calculator|U/battery-c-rate|battery C rate amps, ideal discharge time|Find charge or discharge C-rate from amperes and rated Ah, or solve for current. Ideal duration excludes taper, temperature and BMS limits.|UPS / Battery|
|10|KR|전기차 충전시간 계산기|F/ev-charging-time|SOC 충전시간, 완속 급속 충전|배터리 용량과 SOC 변화, 충전기 및 차량 전력 한계로 충전시간을 추정합니다. AC·DC의 전력 경계와 급속충전 오차를 확인하세요.|전기차 충전|
|10|US|EV Charging Time Calculator|U/ev-charging-time|Level 2 charge time, DC fast charging estimate|Estimate EV charging time from usable capacity, SOC change and charger and vehicle limits. State power boundaries and account for DC taper uncertainty.|EV Charging|
|11|KR|전기차 충전요금 계산기|F/ev-charging-cost|충전비용, 충전손실 과금 전력량|SOC 기반 또는 직접 입력한 과금 전력량과 단가로 충전요금을 계산합니다. 충전손실, 세션 요금과 시간제 요금을 구분하세요.|전기차 충전|
|11|US|EV Charging Cost Calculator|U/ev-charging-cost (유지)|EV cost per kWh, session charging fee|Estimate charging cost in USD from SOC or billed kWh, your electricity rate, session fees and time charges. Separate battery energy from billed energy.|EV Charging|
|12|KR|전기차 충전기 전류 계산기|F/ev-charger-amperage|충전기 kW A, 단상 3상 DC 전류|충전전력과 전압, 역률로 단상·3상 AC 또는 DC 전류를 계산합니다. 실제 전류와 차단기·전선 선정의 차이를 확인하세요.|전기차 충전|
|12|US|EV Charger Amperage Calculator|U/ev-charger-amperage|EV charger amps, kW to amps EVSE|Calculate single-phase, three-phase AC or DC charging current from power and voltage. Keep equipment current separate from circuit-rating requirements.|EV Charging|

기존 battery-capacity의 Ah 검색 의도를 유지하기 위해 제목 변경 시 기존 Ah 핵심어가 본문/H1 보조 설명과 metadata에 남는지 재검토한다. US PUE 기존 H1 “Data Center PUE — Site Energy”도 유지 가능한 대안이며 title 변경 자체를 필수 작업으로 보지 않는다.

### 계산기별 본문·FAQ·관련 링크·블로그 주제

각 페이지는 5절의 독립 예제를 사용하고 `소개 → 입력/단위 → 사용 순서 → 공식/변수 → 예제 → 결과 해석 → 적용 한계 → FAQ → 관련 계산기 → 기술 출처` 순서로 작성한다. 사용 순서는 공통으로 모드/경계 선택→단위·값 입력→계산→예제 및 제한과 비교이되 아래 행별 내용을 반드시 포함한다. 제목/설명만 치환한 복제 본문을 만들지 않는다.

| # | 소개·사용법의 고유 초점 / 결과 해석 | FAQ 초안 주제 (답변은 5절 조건) | 관련 계산기 | KR Naver / US Blogger 연계 주제 | 근거 |
|---|---|---|---|---|---|
|1|같은 기간/경계 에너지 입력, 인프라 overhead 해석|kW도 PUE인가 / PUE1은 무엇인가|energy-intensity, energy-cost, 신규 rack|계량 경계 맞추기 / Site energy vs source energy PUE|S1,S2|
|2|장비 행 입력 후 용량모드와 A/B 비교, 장애 feed 해석|왜 두 feed를 더하지 않나 / 여유율과 부하율 차이|ups-capacity, three-phase-current, US electrical-load-estimator|A/B PDU 전력 / Rack load during feed failure|전력수지|
|3|출발·도착 단위 선택, thermal kW 해석|냉동톤은 중량인가 / COP 없이 전기 kW인가|신규 COP, flow; kw-kva-hp는 전기단위 차이 설명 링크|RT와 소비전력 / Cooling tons vs electrical kW|S3|
|4|연산 모드와 전력 경계 선택, kW/RT 낮을수록 의미|plant COP와 chiller COP / COP와 IPLV 차이|신규 RT, flow, energy-cost|냉동기와 플랜트 효율 / Chiller versus plant COP|S3,S4,S5|
|5|회로·유체를 먼저 선택, ΔT와 유량 반비례 해석|Δ°F를 그대로 넣나 / 글리콜에 물 상수 가능한가|신규 RT,COP|냉수 온도차와 유량 / GPM and chilled-water delta T|S6|
|6|단위와 abs/gauge 선택, 기준 대기압과 진공 해석|음수 압력이 가능한가 / micron과mTorr 동치인가|신규 flow; KR sensor-calibration은 계측 주제 링크|진공 게이지 읽기 / Absolute vs gauge vacuum|S3|
|7|기존 용량 입력을 유지하며 모드 선택, 정격/전달 에너지 해석|kW와kWh 차이 / DoD와효율 중복인가|ups-backup-time, ups-capacity, 신규 C-rate/RTE|ESS 용량과 사용가능량 / Nominal versus usable storage|S7,에너지수지|
|8|기간·SOC·AC/DC 경계 확인 후 입력, 손실 의미|100%초과는 고성능인가 / 시작SOC가 다르면|battery-capacity,energy-cost,신규 C-rate|왕복효율 계량 / Measuring AC-to-AC efficiency|S7|
|9|Ah와 전류/목표C 선택, 이상시간 해석|0C 시간은 / 1C가 실제1시간인가|battery-capacity,ups-backup-time,신규 EVtime|C-rate와BMS / Why 1C is an ideal duration|S8|
|10|AC/DC·usable·SOC·전력 한계 순서, 추정시간 해석|충전기 출력만 쓰면 되나 / 80%이후 느린 이유|EVcost, 신규 EVamps, battery-capacity|급속충전 곡선 / Vehicle limits and charging taper|S9|
|11|과금 kWh와 배터리 모드 구분, 요금 항목별 해석|손실을 두 번 더하나 / 단가가 실제 요금인가|energy-cost,신규 EVtime/EVamps|충전사업자 요금 읽기 / Billed kWh versus stored kWh|S9|
|12|결선·입출력면·V/PF 입력, 전류와회로 정격 분리|277V를 언제 쓰나 / 30A이면 차단기도30A인가|single-phase-current,three-phase-current,amp-to-kw,신규 EVtime|충전기 전류와 보호 / EVSE input current versus branch circuit|S10,S11|

신규끼리의 관련 링크는 대상 페이지가 실제 제공된 후에만 노출한다. US에서 보류된 기존 도구는 release gate를 통과한 항목만 추천한다. Naver/Blogger는 연계 주제만 제안하며 존재 여부를 확인하지 않은 게시글 URL은 만들지 않는다. `lib/us/linking/content-links.ts`와 가이드 등록을 먼저 활용한다. 검색량이나 트래픽 상승을 수치로 약속하지 않는다.

구조화 데이터는 각 페이지의 실제 보이는 제목/설명/공식 범위에 맞춘 BreadcrumbList와 WebApplication을 우선한다. FAQPage는 표시된 실제 FAQ와 일치할 때만 검토하며 검색 결과 노출을 보장하지 않는다. US 전용 페이지의 공통 JSON-LD 적용 여부는 구현 시 개별 검증하고, 가짜 리뷰/평점/인증/권장 제품 데이터는 넣지 않는다. 기존 SEO와의 충돌은 배터리 페이지는 확장, US PUE·EVcost는 URL 유지, rack↔load-estimator·EVtime↔EVcost·EVamps↔일반 current는 고유 입력/결과/본문과 양방향 링크로 구분한다.

## 8. 예상 변경 파일 (아직 변경하지 않음)

| 단계/목적 | 기존 파일 후보 | 신규 파일 후보 |
|---|---|---|
| 한국 등록/설명/공식 | lib/data/tools.ts, tools-extra.ts, formulas.ts, formulas-extra.ts, calculator-guides.ts | 필요 시 engineering 전용 data 모듈 |
| 한국 입력/엔진 | lib/calculations/schemas.ts, schemas-extra.ts, engines.ts, facility-extra.ts | lib/calculations/engineering-data-center.ts, engineering-hvac.ts, engineering-battery.ts, engineering-ev.ts, engineering-pressure.ts 및 해당 .test.ts |
| 한국 전용 UI | components/calculators/calculator-workspace.tsx (rack 행 입력을 지원할 필요가 있을 때만) | rack 입력 편집기, PUE 경계/기간 입력 컴포넌트 및 필요한 facility 전용 page |
| 미국 등록/검색/SEO | lib/us/us-routable-slugs.ts, us-calculator-path.ts, internal-calculators.ts, tool-presentation.ts, search-index.ts, content/registry.ts, content/spec-to-content.ts | 신규 engineering 모델·영문 콘텐츠 모듈 |
| 기존 US 도구 보존 | lib/us/data-center-pue.ts, ev-charging-cost.ts, validated-calculators.ts (기능상 필요한 부분만) | 기존 입력 계약의 회귀 fixture |
| 미국 페이지 | app/us/tools/facility/data-center-pue/page.tsx, ev-charging-cost/page.tsx | 새로운 facility 전용 page 또는 검증된 동적 분기 |
| 가이드/연결 | lib/us/guides/published-guides.ts, lib/us/linking/content-links.ts, related-tools.ts, lib/data/articles.ts | 지역별 새 가이드 (실제 원고 승인 후) |
| 분류/발견 | lib/data/categories.ts, lib/us/home/catalog.ts, 관련 hub-workflows/search aliases | 기존 허브와 호환하는 카테고리 데이터 |
| 공개/색인 | lib/us/release-allowlist.json, hreflang-pairs.json, release-seo.ts, lib/seo.ts, app/sitemap.ts (필요 여부 확인) | 없음; 원칙은 데이터 등록만으로 기존 생성기 재사용 |
| 검증 | 기존 인접 계산 테스트 | lib/calculations/engineering-*.test.ts, lib/us engineering 회귀 tests, e2e engineering 시나리오 |

새 카테고리를 위해 ToolDomain union이나 URL 체계를 바꾸지 않는다. 이 표는 후보 목록이며 모든 기존 파일을 수정해야 한다는 뜻이 아니다. 광고/분석/환경변수/next config/DNS 변경은 예상 범위에서 제외한다.

## 9. 기술자료 확인 결과와 제한

공식 웹 자료를 2026-12-03에 조회했다. 초록/소개/공개 해설을 확인한 것과 유료 표준 전문 검증을 구분한다. 표준 표·그림·유료 본문은 복제하지 않는다.

| ID | 출처·판본 | 확인 범위 / 제한 |
|---|---|---|
|S1|[ISO/IEC 30134-2:2026](https://www.iso.org/standard/30134-2), 2판 2026-01|공식 소개/초록에서 PUE의 에너지 효율 지표 범위와 2016판 대체를 확인. 유료 전문의 측정·보고 규정은 전부 열람하지 못함. 인증 적합성 검증 아님 |
|S2|[The Green Grid PUE comprehensive examination](https://www.thegreengrid.org/en/resources/library-and-tools/20-PUE:-A-Comprehensive-Examination-of-the-Metric), 2014-02-04|공식 소개는 에너지 측정 중심, 생산성은 별도 지표임을 설명. 다운로드는 회원/구매 접근으로 전문 미확인 |
|S3|[NIST SP811 Appendix B.8](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8), Guide for Use of SI|RT/Btu, 수은주/Torr 등 환산을 확인. 정확 정의와 표의 반올림 자릿수 구분, kcal IT/th 구분. 기존 앱의 상수 선택과 차이는 독립 검증 필요 |
|S4|[ASHRAE Handbook 2020 SI Chapter43 Liquid-Chilling Systems](https://handbook.ashrae.org/Handbooks/S20/SI/s20_ch43/s20_ch43_si.aspx)|공식 공개 chapter에서 냉수/브라인·냉동기·시스템 맥락 확인. 2020 자료를 최신 전체 규정이라고 부르지 않음 |
|S5|AHRI 550/590, IEC 관련|ASHRAE 공식 chapter에서 AHRI rating/testing 관련성을 확인. AHRI 최신 공식 원문/개정판 및 IEC 특정 표준 전문은 확보 못함. AHRI/IPLV·IEC 인증·권장값·조항 번호를 이 보고서에서 확정하지 않음 |
|S6|[Trane Chilled-Water Systems TRG-TRC016-EN, Jan2021](https://www.trane.com/content/dam/Trane/Commercial/global/north-america/en/documents/TRG-TRC016-EN_01292021.pdf)|제조사 교육자료의 열부하·유량·온도차 관계 및 물 근사 맥락 확인. 해당 계수의 고정 보편 적용/본문 재배포 안 함. 글리콜 물성표는 별도 확보 필요 |
|S7|[NREL ATB Utility-Scale Battery Storage 2022](https://atb.nrel.gov/electricity/2022/utility-scale_battery_storage)|공식 검색 결과에서 RTE의 output/input 정의 확인, 페이지 직접 열람은 도구 오류. 모델의 대표 효율을 앱 권장값으로 채택하지 않음. ESS sizing은 별도 에너지수지 유도이며 이 자료가 전체 sizing 표준인 것은 아님 |
|S8|[Cadex Battery University BU-402](https://www.batteryuniversity.com/article/bu-402-what-is-c-rate)|제조사 교육자료에서 Ah와 전류/이상시간 및 고율 손실 관계 확인. 강제 규격 아님 |
|S9|[미국 DOE AFDC charging procurement/installation](https://afdc.energy.gov/fuels/electricity-infrastructure-development), [ENERGY STAR EV chargers](https://www.energystar.gov/products/ev_chargers)|공식 안내에서 충전시설/전력/효율 맥락 확인. EVtime/cost 수식은 명시적 에너지수지 유도. 특정 차량 곡선/사업자 tariff 미확인, 고정 추천값 없음 |
|S10|[NFPA 70 공식 개발 페이지](https://www.nfpa.org/codes-and-standards/nfpa-70-standard-development/70), [2026 proposed TIA1881](https://docinfofiles.nfpa.org/files/AboutTheCodes/70/NFPA_70_Proposed_TIA_1881.pdf)|공식 TIA 문서는 NFPA70-2026판, EVSE 연속부하 관련625.40/625.41 참조를 포함. **제안 TIA는 확정 규정이 아님**. 표준 페이지 본문 추출 불가, 확정 전문/정오표/지역 채택판/AHJ 미검증. 125%를 최신 전국 공통 최종 선정식으로 내장하지 않음 |
|S11|[국가법령정보센터 KEC](https://law.go.kr/admRulLsInfoP.do?admRulId=62165&efYd=0), [대한전기산업연합회 기준 연혁](https://kec.kea.kr/sub_tech/criterion_record.php), [공식 EV 질의회신](https://kec.kea.kr/sub_coun/qna.php?b_name=qna&mode=view&number=9907&page=)|법령 페이지에 시행2026-01-05/일부개정 표시 확인. 2024 회신은241.17을 EV 적용 범위로 설명하나 현재 세부조항의 대체 증거는 아님. 최신 통합 전문·개정 적용조건·EV 조항 세부검토 미완, 설치 적합 판정 보류 |
|S12|[BIPM SI Brochure](https://www.bipm.org/en/publications/si-brochure), 9판2019/2026업데이트|공식 목록에서 판본 확인. SI 표현 원칙 참고; 개별 비SI 환산은 S3를 사용 |

법규 측정 기준과 순수 산술은 분리한다. Phase 1 PUE는 일반 site-energy ratio 범위로 착수 가능하나 표준 측정범주/공개 연간 보고 준수 문구는 전문 확인 후에만 확정한다. Phase 4 규정 기반 자동 회로 정격 기능은 KEC 최신 통합본 및 해당 미국 관할의 채택 NEC 판본/확정 조항 검증 전까지 보류한다.

## 10. 테스트 계획 및 이번 단계 검증 범위

이번 단계에서는 기존 테스트/빌드/서버/브라우저를 실행하지 않았다. 소스 감사와 메모리 기반 카탈로그 집계, 독립 산술값 확인만 수행했다. 따라서 현재 전체 테스트 통과, Lighthouse 점수, 운영 무오류를 주장하지 않는다. 실행 산출물이 기존 작업물에 섞이지 않도록 build/dev를 시작하지 않았다.

| 영역 | 후속 검증 내용 / 독립 기대값 |
|---|---|
| PUE | 1500/1000=1.5; MWh 혼합 동일; IT0/IT>facility/기간불일치/빈scope 거절; Ef역산과 target 동작; 미국 기존 date·scope 회귀 |
| Rack | 10×500W=5kW,u.8→6.25kW; 정상 A/B2.5kW씩/장애5kW; m/u 동시 적용 거절; 수량 소수·음수 거절 |
| RT | 1RT=12000Btu_IT/h;10RT≈35.168528421kW; 모든 단위쌍 왕복 및 kcal convention;0허용 |
| COP | 100RT/70kW→5.024075489, .7kW/RT; Q/P 역산; 분모0·열/전기단위 혼동 거절 |
| Flow | 100kW/5K/물 예시→286.6698519L/min;7/12°C와44.6/53.6°F 동등; GPM은 US만;ΔT0/역방향/글리콜 물성 누락 거절 |
| Pressure | 1atm101325Pa;1000Pa abs→−100325Pa gauge;0abs경계;gauge<−Patm 거절;Torr/mmHg 차이와 tiny 값 표시 |
| ESS | 10kW2h,d.8,η.9→27.777777778kWh,400V→69.444444444Ah;aging/usable 모드 중복 방지; 기존 KR/US default 동작 보존 |
| RTE | 100→90=90%,loss10;Eout0 허용/Ein0거절/Eout>Ein경고; SOC·경계 불일치 판정 |
| C-rate |100Ah50A=.5C,2h;2C200A;0A→시간값Infinity없음;역산 |
| EV time |60kWh20→80,7.2kW/.9→5.555555556h;차량한계 더 작은 경우;AC/DC 경계변경;동일SOC0시간;SOC역방향거절 |
| EV cost |40과금kWh 기준 KR14000/USD10 예제;직접과금모드 손실 재적용 금지;기존 US chargingCost와monthlyCost/session fee 동작 회귀 |
| EV current |7.2kW240V30A;22kW380V3상33.4255419A;50kW400VDC125A;PF0거절;DC에PF 미적용;input/output η중복방지 |
| 모든 숫자 입력 |빈값/공백/음수/0/1e309/NaN/Infinity/1e-320/잘못된지수/매우큰곱/미지원단위. field별 허용값 구분. 무효 입력 시 과거 정상결과 제거 |
| 수치 정밀도 |독립 유리수·Decimal 계산값과 비교. 보통 relative1e-9+절대 tolerance, 변환상수 반올림은 원문 정밀도에 맞춤. 내부계산 미반올림, UI2/4/6/8자리·작은수0표시 방지 |
| 지역 |ko-KR/en-US,KRW/USD,°C/°F,USGPM,결선별 전압. 국가전환 후 잘못된기본값·저장값 혼입 없음 |
| 회귀 |기존71KR/50US 공개허용 항목 inventory 고정,배터리/UPS/current/energy-cost/PUE/EVcost 우선;리다이렉트·보류404·workspace noindex 보존 |
| 라우팅/SEO |신규 URL정확1개,self canonical,title/description/H1,JSON-LD,양방향 hreflang, sitemap 중복/보류포함 금지. US public/protected-preview/disabled 각각 검사 |
| UI/접근성 |320/375/390/768/1280/1440px,장비행 추가/삭제,긴숫자·번역,가로넘침,200%확대,키보드/label/error-focus/aria-live,복사/공유/리셋 |
| 성능 |같은장치/동일build조건의 전후 Lighthouse,모바일계산경로,불필요client JS/CLS 점검. Phase0 기준 점수 없음; 신규모듈 lazy boundary 검토 |

후속 실행 순서: 새 순수 산술 unit test→인접 기존 회귀→타입/린트→승인된 환경의 격리 build→public/protected/disabled route/SEO E2E→대표 모바일·접근성→필요한 범위의 성능 비교. 기존 npm test 전체 성공 여부는 그때 기록한다. 기대값은 구현 함수를 호출해 만든 snapshot을 쓰지 않고 수식·정의 상수로 독립 유도한다.

## 11. 단계별 실행 계획과 완료 조건

| 단계 | 한국/미국 실행 순서 | 완료 조건 |
|---|---|---|
| Phase1 데이터센터2종 |KR PUE 신규→US PUE 기존기능 회귀/필요 최소 보완→rack 양국. 양국 단위·카테고리 설계 함께 확정|기간/경계·A/B 장애·용량모드 검증,URL유지,지역별 원고·SEO 검토 |
| Phase2 HVAC3종 |양국 공통 환산상수 먼저→RT→COP→flow,각각 로컬 UI|IT Btu/kcal 기준·열/전기 구분·Δ°F 및 글리콜 조건 검증 |
| Phase3 ESS3종 |양국 battery-capacity 기존계약 회귀→선택적 ESS모드→RTE→C-rate|usable/DoD/η/aging 중복차감 없음,신규ESS URL중복 없음 |
| Phase4 EV3종 |US cost 확장+KR cost 신규→time 양국→amperage 양국|AC/DC 전력 경계,과금/저장에너지,차량제한 구분. 규정기반 정격은 전문 검증조건 충족 시에만 |
| Phase5 산업1종 |압력 변환 core→한국/미국 단위우선순위 UI|abs/gauge·Patm·수은주 정의·작은수 검증 |
| Phase6 카테고리/링크/SEO |각 선행단계 최소검색등록은 즉시,이 단계에서 전체양방향링크·최종카테고리·content map 통합|허브/검색/metadata/canonical/sitemap/지역쌍 정합,빈카테고리 없음 |
| Phase7 전체검증 |공식→기존회귀→지역UI→SEO/공개게이트→접근성/성능|실패·미확인 사항 명시,배포 후보 산출물 검토 |
| Phase8 배포 |사용자 별도승인 후에만 Preview→검토→별도 Production 승인|관리환경/관할기준/실제도메인 확인과 배포검증;이 보고서는 배포승인 아님 |

## 12. 위험·미확인 사항 및 Phase 1 착수 판단

1. **“각국 신규12개”와 중복 회피 충돌:** 기능12주제를 달성하고 기존URL을 재사용하는 확정 권고안이다. 신규URL 수를 채우기 위한복제는 하지 않는다.
2. **실제 배포 미확인:** 양국소스 접근가능, 관리서비스권한·실제공개·색인·광고승인은 미확인. 실제 운영현황 확정은 별도 읽기검증 필요.
3. **다중등록 경로:** catalog/routable/search/content/allowlist/hreflang 불일치 가능. “등록됨”을 “공개됨”과 구분하는회귀 필수.
4. **규정/표준:** 최신판의존 로직은 전문과개정이력/지역채택판 확인 전 보류. PUE가ISO인증·EV전류가최종설계라는문구 금지.
5. **기존 입력계약:** 배터리usable효율정의, EV세션요금/월비용,공백0처리 등관찰사항은 후속설계에서 명확화. Phase0에서 기존버그수정·기본값변경 없음.
6. **분류·SEO:** 기존 Ah/PUE/cost 검색의도 손상 방지, 새time/rack/EVamps의고유콘텐츠 필요. 실제검색량/검색콘솔데이터 없음.
7. **기술자료/저작권:** ASHRAE/AHRI/ISO/NFPA 자료 소개를전체검증으로과장하지 않음. 글리콜물성·제조사랙A/B·차량곡선·요금은확인된사용자입력만사용.
8. **기존 작업물:** 시작부터 untracked산출물/보고서다수 존재. 정리·삭제·덮어쓰기하지 않음.

**Phase 1 판단: 사용자 승인 후 조건부 착수 가능.** 양국 소스와 기존PUE 재사용 경로를 확인했고, site-energy 산술과rack 가정모델의 구현설계를 마련했다. Phase1에서 미국PUE 신규URL은 만들지 않는다. 정식ISO측정·인증확정이나규정기반회로선정은 착수완료조건에 포함하지 않으며 별도자료검증을 요구한다. 지금은 Phase0만 완료하고 중단한다.

## 13. 변경·보존 확인

이번 작업의 허용 쓰기는 이 보고서 하나뿐이다. 애플리케이션 소스, 패키지/lockfile, 환경변수, DNS, 광고·분석설정, 공개allowlist를 수정하지 않았다. Git commit/push,패키지설치,Preview/Production배포,SearchConsole/AdSense작업을 수행하지 않았다. 기존 런타임 기능은 실행검증하지 않았으므로 “동작 회귀가 없다”는 테스트결과 대신 **소스·운영설정을 변경하지 않았다**는 사실을 보고한다. 마지막 Git 비교 결과는 아래 검증 메모에 기록한다.

## 부록 A. 한국 전체 카탈로그

이하 표는 현재 소스 export에서 생성한 전체 목록이다. published는 소스 상태이며 운영 HTTP 확인 결과가 아니다.

| # | 이름 | 카테고리 | URL | 상태 |
|---|---|---|---|---|
| 1 | 단상 부하전류 계산기 | 전기 기본 계산 | /tools/electrical/single-phase-current | published |
| 2 | 3상 부하전류 계산기 | 전기 기본 계산 | /tools/electrical/three-phase-current | published |
| 3 | 계약전력 예상 전류 계산기 | 전기 기본 계산 | /tools/electrical/contract-power-current | published |
| 4 | 콘센트·멀티탭 용량 계산기 | 전기 기본 계산 | /tools/electrical/power-strip-capacity | published |
| 5 | 전류(A) → 예상 전력(kW) 계산기 | 전기 기본 계산 | /tools/electrical/amp-to-kw | published |
| 6 | kW / kVA / HP 환산기 | 전기 기본 계산 | /tools/electrical/kw-kva-hp | published |
| 7 | 역률 계산기 | 전력품질 | /tools/electrical/power-factor | published |
| 8 | 변압기 용량·부하율 계산기 | 변압기 | /tools/electrical/transformer-load | published |
| 9 | 전압강하 계산기 | 케이블 / 배선 | /tools/electrical/voltage-drop | published |
| 10 | 경로 전압강하 계산기 | 케이블 / 배선 | /tools/electrical/path-voltage-drop | published |
| 11 | 도체 저항 계산기 | 케이블 / 배선 | /tools/electrical/cable-resistance | published |
| 12 | 차단기 정격 참고 계산기 | 보호 / 차단기 | /tools/electrical/breaker-current | published |
| 13 | UPS 백업시간 계산기 | UPS / 배터리 | /tools/facility/ups-backup-time | published |
| 14 | UPS 용량 계산기 | UPS / 배터리 | /tools/facility/ups-capacity | published |
| 15 | 발전기 부하율 계산기 | 발전기 / 비상전원 | /tools/facility/generator-load | published |
| 16 | 월간 전력사용량 비교 | 시설관리 | /tools/facility/monthly-energy | published |
| 17 | 케이블 저항·리액턴스·임피던스 계산기 | 케이블 / 배선 | /tools/electrical/cable-impedance | published |
| 18 | RLC 임피던스 계산기 | 전기 기본 계산 | /tools/electrical/rlc-impedance | published |
| 19 | 변압기 %임피던스 계산기 | 변압기 | /tools/electrical/transformer-impedance | published |
| 20 | 모터 정격전류 계산기 | 모터 | /tools/electrical/motor-current | published |
| 21 | 전동기 슬립·동기속도 계산기 | 모터 | /tools/electrical/motor-slip | published |
| 22 | 모터 기동 계산기 | 모터 | /tools/electrical/motor-starting | published |
| 23 | 모터 기동 전압강하 | 모터 | /tools/electrical/motor-start-vd | coming-soon |
| 24 | 모터 가속시간 추정 | 모터 | /tools/electrical/motor-acceleration | published |
| 25 | 역률 개선 콘덴서 | 전력품질 | /tools/electrical/power-factor-correction | published |
| 26 | 전력 삼각형 | 전력품질 | /tools/electrical/power-triangle | published |
| 27 | THD 계산기 | 전력품질 | /tools/electrical/thd | published |
| 28 | 하모닉 필터 기본 검토 | 전력품질 | /tools/electrical/harmonic-filter | published |
| 29 | LV 케이블 굵기 검토 | 케이블 / 배선 | /tools/electrical/cable-sizing | published |
| 30 | 케이블 병렬 운전 | 케이블 / 배선 | /tools/electrical/cable-parallel | published |
| 31 | 케이블 허용전류 검토 | 케이블 / 배선 | /tools/electrical/cable-ampacity | published |
| 32 | 부스바 단면 검토 | 케이블 / 배선 | /tools/electrical/busbar | published |
| 33 | 변압기 용량 산정 | 변압기 | /tools/electrical/transformer-sizing | published |
| 34 | 변압기 1·2차 전류 | 변압기 | /tools/electrical/transformer-current | published |
| 35 | 병렬 변압기 분담 | 변압기 | /tools/electrical/transformer-parallel | published |
| 36 | 변압기 손실·효율 | 변압기 | /tools/electrical/transformer-loss | published |
| 37 | 3상 단락전류 계산기 | 전력계통 | /tools/electrical/short-circuit | published |
| 38 | CT 변류비 계산기 | 보호 / 차단기 | /tools/electrical/ct-ratio | published |
| 39 | PT / VT 변성비 | 보호 / 차단기 | /tools/electrical/pt-ratio | published |
| 40 | VFD 용량 검토 | 모터 | /tools/electrical/vfd-sizing | published |
| 41 | 소프트스타터 간이 검토 | 모터 | /tools/electrical/soft-starter | published |
| 42 | 보호계전기 IEC 곡선 | 보호 / 차단기 | /tools/electrical/protection-relay | published |
| 43 | 조도(루멘법) 계산기 | 조명 | /tools/electrical/lux | published |
| 44 | 조명 전력밀도 | 조명 | /tools/electrical/lighting-density | published |
| 45 | 태양광 기본 설계 | 태양광 | /tools/electrical/solar-pv | published |
| 46 | 접지봉 저항 간이 계산 | 접지 / 낙뢰 | /tools/electrical/grounding-rod | published |
| 47 | 토양저항률 (Wenner) | 접지 / 낙뢰 | /tools/electrical/soil-resistivity | published |
| 48 | 접지도체 굵기 (단열식) | 접지 / 낙뢰 | /tools/electrical/earth-conductor | published |
| 49 | SPD 선정 도우미 (간이) | 접지 / 낙뢰 | /tools/electrical/spd-helper | published |
| 50 | 비상발전기 용량 산정 | 발전기 / 비상전원 | /tools/facility/generator-sizing | published |
| 51 | 발전기 연료 사용량 | 발전기 / 비상전원 | /tools/facility/generator-fuel | published |
| 52 | 발전기 기동 전압강하 | 발전기 / 비상전원 | /tools/facility/generator-start-vd | published |
| 53 | 배터리 용량(Ah) 산정 | UPS / 배터리 | /tools/facility/battery-capacity | published |
| 54 | 설비 부하율·가동률 | 시설관리 | /tools/facility/equipment-load | published |
| 55 | 전력사용 원단위 | 시설관리 | /tools/facility/energy-intensity | published |
| 56 | 사용량 기반 단순 에너지 비용 추정 | 시설관리 | /tools/facility/energy-cost | published |
| 57 | 예방정비 주기 | 시설관리 | /tools/facility/pm-interval | published |
| 58 | 전년 동월 전력 비교 | 시설관리 | /tools/facility/yoy-energy | published |
| 59 | 부하 스케줄 작성 | 설계 / Schedule | /tools/schedules/load | published |
| 60 | 케이블 스케줄 | 설계 / Schedule | /tools/schedules/cable | published |
| 61 | 반·MCC 스케줄 | 설계 / Schedule | /tools/schedules/panel | published |
| 62 | 방사형 조류 계산 | 전력계통 | /tools/electrical/load-flow | published |
| 63 | 아크플래시 점검 목록 | 고급 검토 | /tools/advanced/arc-flash | published |
| 64 | 낙뢰보호 점검 목록 | 고급 검토 | /tools/advanced/lightning-risk | published |
| 65 | 단선도 초안 (구조) | 설계 / Schedule | /tools/advanced/sld | published |
| 66 | 설계값 vs 실측값 | 현장 검증 | /tools/facility/field-compare | published |
| 67 | 3상 전압·전류 불평형 | 현장 검증 | /tools/facility/phase-unbalance | published |
| 68 | 발전기 로드테스트 | 발전기 / 비상전원 | /tools/facility/generator-load-test | published |
| 69 | 설비 가동률 (Runtime) | 시설관리 | /tools/facility/duty-cycle | published |
| 70 | 센서·계측기 비교 | 현장 검증 | /tools/facility/sensor-calibration | published |
| 71 | Trend 기초 분석 | 현장 검증 | /tools/facility/trend-analysis | published |
| 72 | 개선 전후 에너지 비교 | 시설관리 | /tools/facility/retrofit-compare | published |

## 부록 B. 미국 전체 라우팅 목록

R=READY_FOR_RELEASE(공개 모드 접근/색인 후보), B=BLOCKED_TECHNICAL(공개 모드 차단). 이름은 현재 presentation·전용 registry의 영문값이고 그룹 C 전용 화면 제목을 우선했다. 카테고리는 현재 소스의 분류이며 Phase 0 제안 카테고리가 아니다.

| # | Name | Category | URL | Gate |
|---|---|---|---|---|
| 1 | Single-phase load current calculator | Electrical basics | /us/tools/electrical/single-phase-current | R |
| 2 | Three-phase load current calculator | Electrical basics | /us/tools/electrical/three-phase-current | R |
| 3 | Current to power calculator | Electrical basics | /us/tools/electrical/amp-to-kw | R |
| 4 | kW / kVA / HP converter | Electrical basics | /us/tools/electrical/kw-kva-hp | R |
| 5 | Power factor calculator | Power quality | /us/tools/electrical/power-factor | R |
| 6 | kW kVAR kVA triangle | Power quality | /us/tools/electrical/power-triangle | R |
| 7 | Power factor correction | Power quality | /us/tools/electrical/power-factor-correction | R |
| 8 | THD calculator | Power quality | /us/tools/electrical/thd | B |
| 9 | Harmonic filter review | Power quality | /us/tools/electrical/harmonic-filter | B |
| 10 | Motor slip and synchronous speed | Motors | /us/tools/electrical/motor-slip | R |
| 11 | Motor acceleration time | Motors | /us/tools/electrical/motor-acceleration | R |
| 12 | Transformer capacity and load ratio calculator | Transformers | /us/tools/electrical/transformer-load | R |
| 13 | Transformer rated current | Transformers | /us/tools/electrical/transformer-current | R |
| 14 | Transformer losses | Transformers | /us/tools/electrical/transformer-loss | R |
| 15 | Parallel transformers | Transformers | /us/tools/electrical/transformer-parallel | B |
| 16 | Transformer percent impedance | Transformers | /us/tools/electrical/transformer-impedance | R |
| 17 | RLC Impedance Calculator | Electrical basics | /us/tools/electrical/rlc-impedance | R |
| 18 | CT ratio | Protection and breakers | /us/tools/electrical/ct-ratio | R |
| 19 | PT VT ratio | Protection and breakers | /us/tools/electrical/pt-ratio | R |
| 20 | Busbar review | Cable and wiring | /us/tools/electrical/busbar | R |
| 21 | Lumen method lux | Lighting | /us/tools/electrical/lux | B |
| 22 | Lighting power density | Lighting | /us/tools/electrical/lighting-density | R |
| 23 | Solar PV sizing | Solar PV | /us/tools/electrical/solar-pv | B |
| 24 | Soil resistivity | Grounding and SPD | /us/tools/electrical/soil-resistivity | B |
| 25 | Design versus measured | Field verification | /us/tools/facility/field-compare | R |
| 26 | Equipment runtime ratio | Facility operations | /us/tools/facility/duty-cycle | R |
| 27 | Trend statistics | Field verification | /us/tools/facility/trend-analysis | R |
| 28 | Baseline versus proposed energy | Facility operations | /us/tools/facility/retrofit-compare | R |
| 29 | Equipment load factor | Facility operations | /us/tools/facility/equipment-load | R |
| 30 | Energy intensity | Facility operations | /us/tools/facility/energy-intensity | R |
| 31 | Motor Running Current Calculator | Motors | /us/tools/electrical/motor-current | R |
| 32 | Motor Starting Current Calculator | Motors | /us/tools/electrical/motor-starting | R |
| 33 | Transformer Demand Capacity Calculator | Transformers | /us/tools/electrical/transformer-sizing | R |
| 34 | Soft Starter Current and Duty Estimate | Motors | /us/tools/electrical/soft-starter | B |
| 35 | UPS Backup Time Calculator | UPS and batteries | /us/tools/facility/ups-backup-time | R |
| 36 | UPS Load Capacity Calculator | UPS and batteries | /us/tools/facility/ups-capacity | R |
| 37 | Battery Bank Capacity Calculator | UPS and batteries | /us/tools/facility/battery-capacity | R |
| 38 | Generator Loading Calculator | Generators | /us/tools/facility/generator-load | R |
| 39 | Generator Fuel Consumption Calculator | Generators | /us/tools/facility/generator-fuel | R |
| 40 | Monthly Energy Comparison Calculator | Facility operations | /us/tools/facility/monthly-energy | R |
| 41 | Year-over-Year Energy Comparison | Facility operations | /us/tools/facility/yoy-energy | R |
| 42 | Electricity Cost Estimate | Facility operations | /us/tools/facility/energy-cost | R |
| 43 | Preventive Maintenance Hour Interval | Facility operations | /us/tools/facility/pm-interval | R |
| 44 | Three-Phase Voltage Unbalance | Field verification | /us/tools/facility/phase-unbalance | B |
| 45 | Generator Load Test Measurement Summary | Generators | /us/tools/facility/generator-load-test | B |
| 46 | VFD Drive Size Review | Motors | /us/tools/electrical/vfd-sizing | B |
| 47 | Generator Sizing Review | Generators | /us/tools/facility/generator-sizing | B |
| 48 | Generator Motor Start Voltage Dip | Generators | /us/tools/facility/generator-start-vd | B |
| 49 | Vertical Ground Rod Resistance Estimate | Grounding and SPD | /us/tools/electrical/grounding-rod | B |
| 50 | Cable Impedance Calculator | Cable and wiring | /us/tools/electrical/cable-impedance | R |
| 51 | Conductor Resistance Calculator | Cable and wiring | /us/tools/electrical/cable-resistance | R |
| 52 | Voltage Drop Calculator | Cable and wiring | /us/tools/electrical/voltage-drop | R |
| 53 | Multi-Segment Voltage Drop Calculator | Cable and wiring | /us/tools/electrical/path-voltage-drop | R |
| 54 | Parallel Conductor Calculator | Cable and wiring | /us/tools/electrical/cable-parallel | R |
| 55 | Ohm's Law Calculator | Electrical basics | /us/tools/electrical/ohms-law | R |
| 56 | AWG / mm² / kcmil Converter | Cable and wiring | /us/tools/electrical/wire-size-converter | R |
| 57 | Service Load Current Estimate | Electrical basics | /us/tools/electrical/contract-power-current | R |
| 58 | Three-Phase Short-Circuit Review | Power systems | /us/tools/electrical/short-circuit | B |
| 59 | IEC Inverse-Time Relay Estimate | Protection and breakers | /us/tools/electrical/protection-relay | B |
| 60 | User-Supplied Ampacity Check | Cable and wiring | /us/tools/electrical/cable-ampacity | R |
| 61 | Conduit Fill — Physical Area Calculator | Cable and wiring | /us/tools/electrical/conduit-fill-physical | R |
| 62 | Data Center PUE — Site Energy | Facility operations | /us/tools/facility/data-center-pue | R |
| 63 | Solar Panel Calculator | Solar PV | /us/tools/electrical/solar-panel-calculator | R |
| 64 | EV Charging Cost Calculator | Facility operations | /us/tools/facility/ev-charging-cost | R |
| 65 | Electrical Load Estimator | Electrical basics | /us/tools/electrical/electrical-load-estimator | R |

### 미국 별도 workspaces

| Name | URL | 구현 상태 | 공개 게이트 |
|---|---|---|---|
| Radial load flow (approximation) | /us/workspaces/load-flow | IMPLEMENTED | BLOCKED_TECHNICAL |
| Single-line diagram draft | /us/workspaces/sld | PARTIAL | READY_NOINDEX |
| Load schedule (user demand factors) | /us/workspaces/load-schedule | IMPLEMENTED | READY_NOINDEX |
| Cable / feeder schedule | /us/workspaces/cable-schedule | IMPLEMENTED | READY_NOINDEX |

## 최종 검증 메모

- 보고서 작성 전후 `git diff --binary`와 `git status --porcelain=v1 --untracked-files=normal`을 비교했다. 이 보고서 경로만 제외한 결과가 정확히 일치했다. 시작 시점과 동일하게 tracked diff는 없고 기존 untracked 파일도 유지되었다.
- 메모리에서 평가한 현재 export는 KR 72개/공개 71개, US 고유 라우팅 65개이며 allowlist의 공개 허용 계산기는 50개다. 부록은 해당 export에서 생성했다.
- 앱 계산 함수를 사용하지 않는 별도 산술로 RT, COP, 냉수 유량, 랙 전류, EV 충전시간·3상 전류 예제의 숫자를 확인했다. 이는 구현 테스트 통과를 의미하지 않는다.
- 파일 추가 외 소스·운영 설정 변경은 없다. 런타임·배포 상태, 전체 테스트 통과와 성능 점수는 미확인으로 남겼다.
- **Phase 0 보고서 작성 완료. 작업 중단, 사용자 검토 및 Phase 1 승인 대기.**
