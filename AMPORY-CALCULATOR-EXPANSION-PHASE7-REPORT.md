# Ampory KR & Ampory US — Phase 7 전체 최종 검증 및 제한적 성능 개선

작성일: 2026-12-06 (Asia/Seoul). 미국 공개 승인·Git 커밋·배포·Phase 8은 실행하지 않았다.

**전수 기능·접근성·SEO·공개 게이트 검증은 통과했다. watcher 감시 공백 예외가 있으며 보호 자료는 재비교했다. KR 진공압력의 로컬 성능 중앙값 회귀는 남아 있으며, 실제 Preview 성능 재확인을 Production 승격 조건으로 남긴다.**

## 1. 착수 HEAD 및 source digest

HEAD: `a36e7afb4ede1ec39f4bbd883c281da196e99356`

착수: 607개 소스·설정, `5f0582a5eb22df38ed32a3b212ff59255f8d6e7e500763e2ad51b2e2673749dd`. Phase 6 보고서 SHA와 evidence 113개, 원본 607개 소스 일치를 먼저 확인했다. 최종은 611개, `fe265807b3603cd59285f4bf73e7f4c1444b200c9f10bab3d5708374dcd16e8f`.

## 2. 디스크 여유 공간 및 증분 백업

착수 여유 50.61GB. 초기 예산 3.58GB, 예상 잔여 47.03GB, 중단 기준 5GB를 유지했다.

보호 파일 128,687개(15,538,120,033바이트)의 기존 복구 매핑을 검증했다. 신규 전체 백업 없이 착수 증분 157개·4,302,020바이트만 추가했다. 종료 시 최종 소스 증분 15개·56677바이트와 기존 596개 복구 파일을 합쳐 611개 최종 소스의 실제 내용 SHA를 모두 검증했다. 전체 artifacts·node_modules 추가 복제는 0회다.

[초기 백업 검증](artifacts/engineering-phase7-final/protection/backup-verification.json) / [최종 소스 복구 매핑 요약](artifacts/engineering-phase7-final/protection/final-source-backup-summary.json). 전체 매핑은 외부 보호 경로 `C:/Users/ksal3/flutter-test/electric-phase2-safety-20261204/phase7-20261206`에 보존했다.

## 3. watcher 및 독립 테스트 보호

기존 독립 복제본 `C:/Users/ksal3/flutter-test/electric-phase2-safety-20261204/test`을 재사용했다. 원본에서 전체 테스트·빌드를 실행하지 않았다. 실제 Vitest worker와 exporter 쓰기 경로를 검증했고 원본 exporter SHA·mtime은 유지됐다. 정적 쓰기 경로 감사 391건, 기존 junction 24개를 유지했다.

**감시 공백 예외가 있다.** 초기 watcher PID 1039376의 마지막 heartbeat는 2026-12-06 04:14:39 KST였고, 사용자 재개 시 실제 PID는 이미 없었다. 상태 파일만으로 생존을 판단한 초기 재개 확인을 정정했다. 종료 시각·원인은 미확인이다. 새 watcher PID 1560를 2026-12-06 12:33:44 KST에 시작했다. 보수적인 비관찰 구간은 29944720ms이며, 개별 실행 내 최대 heartbeat 간격은 30058ms였다.

새 감시 아래 보호 파일 128,687개의 SHA·mtime·삭제·생성을 전체 재비교해 승인된 변경 외 순변경 0건을 확인했다. 공백 중 잠시 쓰고 복구한 사건까지 없었다고 입증할 수는 없다. 재개 watcher는 제품/검증/보호 작업 후 정상 종료했고 이후 새 보고서·manifest 패키징만 수행했다. [두 실행 lifecycle·공백 기록](artifacts/engineering-phase7-final/protection/watcher-summary.json) / [worker](artifacts/engineering-phase7-final/protection/worker-evidence.json) / [exporter](artifacts/engineering-phase7-final/protection/export-verification.json).

## 4. 전체 141개 계산기 검증 결과

KR 82개 + 기존 공개 허용 US 50개 + 미승인 US 9개를 실제 빌드 HTML과 hydrated asset으로 검사했다. US의 실제 공개 허용 수는 50개다.

독립 수치 비교 136개와 지원 동작 검증 5개를 구분했다. 수치 계산 비대상 5개는 SPD 점검 도우미, 케이블 스케줄 목록, 아크플래시·낙뢰 점검 안내, 단선도 초안이다. 부하 스케줄·반 스케줄·방사형 조류는 실제 집계 수치를 별도로 비교했다.

[계산기별 정본 결과 141개](artifacts/engineering-phase7-final/functional-results.json)에 ID·URL·지역·검증 모드·입력·공식/출처·기대값·실제값·허용오차·검사 항목·미검증 이유를 기록했다. PASS는 기록된 정상 수치 또는 지원 동작의 성공이며 모든 가능한 입력·모드 조합의 무제한 전수 성공을 뜻하지 않는다. 페이지 로딩만으로 계산 통과를 집계하지 않았다.

## 5. 독립 계산 기대값

GROUP_A_CLOSURE, browser-independent-expectations, US12D2, 기존 Phase별 독립 fixture를 우선 재사용했다. KR 추가 예제는 공개 공식·SI 단위 정의를 별도 산술식으로 계산했다. 기대값 생성기는 제품 엔진을 호출하지 않았다.

표시 반올림에 맞춰 일반 2자리·검증형/신규 도구 6자리·임피던스 유효숫자·정수 표시를 구분했고, 최종 집계 시 표시 정밀도에 맞는 더 엄격한 오차로 다시 판정했다. 수치 136개 모두 통과했다. 부하 스케줄 2×15/0.92×0.8, 반 전류 [30,0,0]의 불평형 200%, 조류 3I²R/1000도 독립 비교했다.

센서 교정 예제는 최대 오차 동률의 부동소수점 순위 해석을 피하도록 명확한 단일 최대값 입력을 사용했다. 공식과 다른 metric·기본/상세 모드 선택 등 QA 조건 오류는 엔진 수정 없이 정정했다.

## 6. 기존 기능 회귀

PUE·랙·HVAC 3종·ESS·RTE·C-rate·EV 3종·진공압력의 기존 Phase 1~5 상호작용 검사를 최종 빌드에서 다시 실행했다.

기존 US PUE 1500/1000=1.5, KR 배터리 기본 Ah 약 6.14283, US 배터리 기본 Ah 약 20.83333, 기존 US EV 과금에너지 50kWh·비용 8USD·시간 약 6.94444h의 계약을 유지했다. ESS 모드와 legacy 모드를 구분했고, 단위·경계·오류·편집·초기화·복사·공유·즐겨찾기는 지원 범위에 맞춰 검사했다. 기존 US PUE의 승인된 영구 즐겨찾기도 재확인했다.

기존 계산 엔진·입력 schema·US legacy EV·배터리 핵심 코드의 Phase 7 변경은 없으며 27개 기존 동결 항목을 동일한 CRLF 정규화 기준으로 확인했다. 기존 테스트 assertion을 제거하지 않았다.

## 7. 브라우저 검사 범위

141개 × 390/1280px 기본 조합 282개 통과. Phase 1~5 신규·확장 24개 페이지 × 320/375/390/768/1280/1440px 상세 조합 144개 통과. 두 범위를 합친 고유 계산기 경로·폭 조합은 378개다. 중복 폭을 별도 성공 페이지로 부풀리지 않았다.

홈·목록·5개 주요 카테고리·검색·관련 링크·즐겨찾기·설정·지역 전환·메뉴·뒤로 가기·직접 URL을 검사했다. US 모바일 Favorites/Settings 중복은 재발하지 않았다. US private 탐색 65개 SSR fixture 검사는 hydration 없는 실제 템플릿 검사로 분리했으며, 계산 기능의 근거는 141개 실제 compiled HTML/asset 상호작용이다.

대표 화면 4장만 보존했고, 2개 대표 계산기는 별도 Chromium touch tap으로 계산을 실행했다. 실제 휴대전화 하드웨어 전수 검증은 아니다. [기본 화면](artifacts/engineering-phase7-final/final-layouts.json) / [상세 회귀](artifacts/engineering-phase7-final/browser/phase4-browser-results.json) / [touch 검사](artifacts/engineering-phase7-final/touch-representatives.json).

## 8. 접근성

최종 141개 초기 화면을 axe WCAG 2/2.1 A·AA로 검사해 자동 위반 0건을 확인했다. 기본 input label, 키보드 focus, 오류 표시·결과 제거, aria-live, 대비·가로 넘침을 검사했다. 신규·확장 24개 페이지의 200% 확대도 통과했다. 긴 장비명·큰 값·작은 압력 값은 해당 상세 회귀에서 확인했다.

KR 랙 삭제 버튼, US 지역 링크·홈 카드의 표시 문구와 접근성 이름 불일치를 수정했다. 공통 모달은 진입 focus·Tab 순환·Escape·원래 위치 복귀를 적용했고 공유/초기화와 US 검색 dialog를 실제 조작했다. 일반 계산기의 필드 오류는 해당 입력으로, 필드가 없는 계산 오류는 요약으로 focus를 이동한다.

자동 검사와 대표 키보드·touch 검사를 전체 스크린리더·모든 OS/브라우저·dark theme 상태의 수동 전수 인증으로 설명하지 않는다. [자동 접근성 결과](artifacts/engineering-phase7-final/final-accessibility.json) / [키보드·저장 검사](artifacts/engineering-phase7-final/supplemental-browser-privacy.json).

## 9. 성능 개선 전 기준 측정

KR 7·US 6의 실제 존재 경로를 각 3회, 총 39회 측정했다. Phase 5의 진공압력 79점/3.85초, Phase 4 EV 전류 약 3.17초는 과거 단회 값이며 이번 변경의 인과적 개선치로 사용하지 않았다.

Lighthouse 13.7.0, Chrome Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/131.0.0.0 Safari/537.36. 모바일 390×844, DPR 1, simulated throttling; 실제 설정 `{"rttMs":150,"throughputKbps":1638.4,"requestLatencyMs":562.5,"downloadThroughputKbps":1474.5600000000002,"uploadThroughputKbps":675,"cpuSlowdownMultiplier":4}`; CPU AMD Ryzen 5 5600X 6-Core Processor             . 광고·분석(googlesyndication, googletagmanager, google-analytics, doubleclick)은 전후 모두 차단했다.

Lighthouse 측정 중 테스트·빌드·대량 해시 검사는 실행하지 않았다. 각 회차 Performance/LCP/TBT/CLS/FCP/SI/A11y/SEO/JS·CSS·font 전송량, 차단 리소스·LCP 노드·요청 체인을 보존했다. [기준 중앙값](artifacts/engineering-phase7-final/baseline-lighthouse-medians.json) / [전후 전체 metric](artifacts/engineering-phase7-final/performance-comparison.json).

## 10. 성능 병목 분석

기준 US 화면은 사용하지 않는 Noto Sans KR CSS 25,004바이트를 렌더링 차단 경로에서 받았으며 실제 US 본문은 기존 system sans-serif stack이었다. KR 본문은 Noto Sans KR와 해당 glyph subset을 실제 사용했다.

따라서 글꼴·본문을 줄이지 않고 한국어 font import를 KR layout으로 한정하는 변경만 적용했다. FCP와 같은 텍스트 LCP, 공통 CSS·한국어 subset 요청 체인은 원본 Lighthouse audit에 남겼다. KR 전송량이 같은 상황에서 관찰된 점수 편차의 원인을 단정하지 않는다.

## 11. 실제 성능 수정 내용

공통 RegionDocument의 font 정의를 지역 layout이 전달하도록 분리했다. Inter 정의를 재사용하고 Noto Sans KR 정의는 KR layout만 import한다. display=optional·가변 굵기·font 변수·기존 fallback과 글꼴 설정은 유지했다. 전후 computed font-family도 동일했다.

새 패키지·외부 서비스·본문 삭제·디자인 개편·광고/분석 변경은 없다. 함께 수정한 실제 UI 결함은 단선도 저장 복원의 hydration 오류, 접근성 이름, 모달/오류 focus, 세 카테고리 헤더의 지역 경로 projection이다.

## 12. 성능 개선 후 중앙값 비교

| 경로 | Performance 전→후 | LCP 초 전→후 | 최종 TBT ms | CLS | A11y / SEO |
|---|---:|---:|---:|---:|---:|
| `/` | 87 → 93 | 3.17 → 2.56 | 50.5 | 0 | 100 / 92 |
| `/tools` | 84 → 87 | 3.46 → 3.17 | 57 | 0 | 100 / 100 |
| `/tools/facility/vacuum-pressure-converter` | 93 → 84 | 2.56 → 3.46 | 38.811 | 0 | 100 / 100 |
| `/tools/facility/ev-charger-amperage` | 89 → 92 | 3.01 → 2.71 | 46 | 0 | 100 / 100 |
| `/tools/facility/chilled-water-flow` | 87 → 90 | 3.16 → 2.86 | 46 | 0 | 100 / 100 |
| `/tools/facility/server-rack-power` | 94 → 87 | 2.41 → 3.16 | 40 | 0 | 100 / 100 |
| `/tools/facility/ups-capacity` | 82 → 90 | 3.62 → 2.86 | 56 | 0 | 100 / 100 |
| `/us` | 97 → 98 | 2.11 → 1.81 | 62.813 | 0 | 100 / 66 |
| `/us/tools` | 93 → 96 | 2.56 → 2.26 | 71 | 0 | 100 / 66 |
| `/us/tools/facility/data-center-pue` | 99 → 100 | 1.66 → 1.36 | 69 | 0 | 100 / 66 |
| `/us/tools/facility/ev-charging-cost` | 98 → 99 | 1.81 → 1.51 | 74.008 | 0 | 100 / 66 |
| `/us/tools/facility/vacuum-pressure-converter` | 98 → 99 | 1.81 → 1.51 | 74.425 | 0 | 100 / 66 |
| `/us/tools/facility/server-rack-power` | 99 → 100 | 1.66 → 1.36 | 76.991 | 0 | 100 / 66 |

US 6개 모두 CSS 전송 25,004바이트 감소, LCP 중앙값 약 0.3초 감소. 최종 권장 Performance 90 이상은 10/13, LCP 2.5초 이하는 6/13이다. 전 경로 CLS 0.1 이하·TBT 200ms 이하·Accessibility 100을 유지했다. US의 intentional noindex SEO 감점은 실제 public SEO 결함과 구분한다. 이 결과는 로컬 lab 값이며 운영 CWV가 아니다.

## 13. 기존 페이지 성능 회귀

첫 최종 3회 중앙값에서 KR 진공압력은 93→84점, LCP 2.56→3.46초; KR 랙은 94→87점, 2.41→3.16초였다. 이 불리한 결과를 삭제하거나 교체하지 않았다.

두 경로만 추가 3회씩 제한적으로 재확인했다. 진공압력은 84점/3.46초(개별 점수 83–99), 랙은 93점/2.56초(89–97)였다. KR CSS·font 전송량과 적용 글꼴은 유지됐고 layout·기능·CLS·TBT 검사는 통과했지만 **진공압력의 반복 중앙값 회귀를 해결했다고 판정하지 않는다**. 표본 편차만으로 원인을 단정하지 않으며 추가 무제한 최적화는 하지 않았다.

실제 인증 Preview에서 동일 장비·네트워크로 이 경로를 재확인하고, 반복될 경우 font 분리 변경의 영향을 선택적으로 다시 검토해야 한다. 해당 검토 전 Production 승격은 보류한다. 권장 90점/2.5초는 무조건적인 Phase 7 종료 조건으로 바꾸지 않았다. [원래 결과와 추가 확인](artifacts/engineering-phase7-final/performance-comparison.json).

## 14. 신규 US 9개 공식 최종 검토

장비 W×수량 합·A/B 가정, IT 열단위 환산·COP·유체 성질과 ΔT, 측정 경계/SOC 확인 RTE·전류/Ah, AC/DC 충전 에너지·효율·역률·전압, Pa 기반 압력과 기준압을 확인했다.

각 도구의 미국 단위·기본값·적용 한계·본문·FAQ·관련 링크·초기 HTML SEO·접근성을 대조했고 기존 공식 자료와 독립 fixture를 재사용했다. ISO 공개 소개, NIST/BIPM 등의 단위 정의, 공개 제조사/교육 자료를 확인한 과거 범위를 넘어 표준 전문 준수·설치 적합·장비 선정 인증을 주장하지 않는다.

별도 [US 공식·공개 준비 보고서](artifacts/engineering-phase7-final/us-formula-readiness.json)에 출처 범위·수치 입력/기대/실제/오차·지역화·한계·잔여 승인 항목을 도구별로 기록했다.

## 15. 신규 US 공개 준비 판정

READY FOR APPROVAL 9개, CONDITIONAL 0개, BLOCKED 0개. 이는 구현·공식의 기술적 공개 준비 판정이다. 실제 formula review는 9개 모두 PENDING이며 allowlist도 변경하지 않았다.

정식 검토 후 VERIFIED 변경 후보와 공개 변경은 Phase 8의 별도 사용자 승인 대상이다. 운영 배포·인증·실제 광고/분석 영향 및 KR 성능 재확인은 별도의 승격 조건이다.

## 16. 카테고리 공개 시나리오 비교

| 후보 | ID | URL | B 공개 시 계산기 수 | 현재 public 접근 |
|---|---|---|---:|---|
| Data Center | cat-data-center | /us/tools/categories/data-center | 1 | 차단 |
| HVAC & Cooling | cat-hvac | /us/tools/categories/hvac-cooling | 3 | 차단 |
| EV Charging | cat-ev-charging | /us/tools/categories/ev-charging | 2 | 차단 |

실제 gate·home catalog·search·sitemap/SEO 함수를 in-memory mock allowlist로 실행했다. A는 계산기 59/sitemap 219/search 90, B는 59/222/93이었다. 빈 후보 카테고리는 없다. US의 기존 PUE·EV 요금은 기존 facility-ops 분류를 유지한다.

**9개와 세 카테고리를 함께 검토하는 B를 권고한다.** A에서는 해당 category gate가 열리지 않으므로 breadcrumb·탐색이 목록 fallback에 의존한다. B는 카테고리 접근·홈·검색·breadcrumb 연결을 함께 갖춘다. 실제 정책은 변경하지 않았고 기술 보류 15개와 workspace 정책은 그대로다. [현재](artifacts/engineering-phase7-final/projection-current.json) / [A 실제 projection](artifacts/engineering-phase7-final/projection-A.json) / [B 실제 projection](artifacts/engineering-phase7-final/projection-B.json).

## 17. 지역 전환 및 hreflang 공개 후보

기존 승인 40쌍은 그대로다. 기존 PUE pair를 다시 더하지 않았다. 신규 US 9쌍 + 기존 US/신규 KR EV 요금 1쌍을 추가 승인하면 고유 50쌍, 카테고리 3쌍까지 별도 승인하면 53쌍이다. 승인 목록에는 0쌍 추가했다.

신규 계산기와 EV 요금의 양방향 대응을 확인했다. 세 카테고리는 주제 대응을 유지하며, 보호 환경의 실제 헤더용 projection도 서로 대응하도록 연결했다. 현재 public 정책에서는 US 미승인 카테고리가 계속 목록으로 fallback한다(새 회귀 테스트 6개).

카테고리별 수록 도구 수는 양 지역에서 다를 수 있다. US-only Ohm/AWG/conduit 및 범위가 다른 태양광·workspace 경로는 단순 이름 유사성으로 신규 pair를 만들지 않았다. [고유 후보 및 현재 정책](artifacts/engineering-phase7-final/projection-B.json) / [현재 승인 pair 검사](artifacts/engineering-phase7-final/regional-audit.json).

## 18. 전체 SEO

141개 초기 HTML을 JavaScript 없이 검사해 HTTP 대상·title·description·H1·canonical·lang·OG·BreadcrumbList·WebApplication·FAQPage·본문·FAQ 질문/답변·인코딩·내부 링크를 대조했다. 오류 0, 중복 title/description/H1 0. Phase 6의 @graph/복수 @type 구조화 데이터와 trend-analysis prerender도 유지됐다.

US 후보는 protected/default 빌드의 noindex를 유지한다. public 순수 정책 projection의 indexable 64와 실제 public 배포 HTML 검증을 혼동하지 않는다. 실제 배포 public metadata·robots·인증은 Phase 8에서 확인해야 한다. [초기 HTML 전수 결과](artifacts/engineering-phase7-final/seo-audit-after.json).

## 19. 내부 링크 및 HTTP

실제 KR 빌드와 local public/disabled/protected-preview gate fixture에서 HTTP·정책 380건, 고유 내부 링크 201개를 확인했다. broken 0, public 미승인 링크 노출 0. KR sitemap 146개, robots의 비공개 설정/즐겨찾기 제외도 확인했다. [HTTP 및 내부 링크](artifacts/engineering-phase7-final/http-results.json).

## 20. 공개 게이트

실제 허용 계산기 50, 신규 미승인 9, 기존 기술 보류 15, workspace 등록 4를 유지했다(workspace 검색/탐색 허용은 기존 3). public·disabled·protected-preview를 구분했다.

미승인 도구는 현재 공개 홈·검색·카테고리·추천·sitemap·hreflang에 노출되지 않았다. 정상화 우회·환경별 fail-close 정책은 전체 단위 테스트에 포함됐다. 후보 A/B는 테스트 프로세스의 메모리에서만 승인 rows를 mock했고 release JSON·운영 환경변수 파일은 변경하지 않았다. 실제 Vercel 보호 인증은 미검증이다.

## 21. 개인정보 및 외부 요청

합성 장비명·숫자를 사용한 계산/검색/공유/오류/저장 검사를 수행했다. 대표 private marker의 불필요한 요청·non-GET·page error 기록은 0건이었다. 최종 client asset 142개·3,130,840바이트에서 검사한 AWS/private-key/GitHub/OpenAI/Stripe 비밀 패턴은 0건이었다. 실제 환경변수 값은 읽거나 출력하지 않았다.

새 engineering 도구의 공유는 경로만 사용하며, 기존 일반 도구의 공유는 UI 안내대로 허용 숫자 조건을 포함한다. 부하/현장명은 공유 URL에 포함하지 않았다. 사용자가 그 URL을 실제로 열면 숫자가 URL·브라우저/서버 기록에 남을 수 있으므로 이를 자동 외부 전송 0과 혼동하지 않는다. 결과 복사는 명시적인 clipboard 동작이다.

설정·즐겨찾기의 KR/US 저장 분리는 같은 origin에서 검증했고 스케줄·단선도는 선언된 브라우저 저장 정책과 일치했다. 광고·분석 및 release/robots/hreflang 관련 정책 소스의 SHA는 유지됐다. 광고/분석 차단 상태의 로컬 검사이므로 운영 beacon·임의 형태 비밀 문자열의 완전 부재를 인증하지 않는다. [브라우저 범위](artifacts/engineering-phase7-final/supplemental-browser-privacy.json) / [client 및 정책 검사](artifacts/engineering-phase7-final/privacy-static.json).

## 22. 최종 Unit·TypeScript·ESLint·Build

browser expectations → worked examples → US5 deliverables → US6 deliverables → 전체 Vitest → TypeScript → ESLint → production build 순서를 유지했다. 전체 2,057/2,057 통과(기존 2,051 + 지역 카테고리 회귀 6), 타입 오류 0, 소스 계약 lint 오류·warning 0, 정적 생성 282개다.

최종 digest 확정 후 전수 기능·브라우저·SEO·HTTP·공개 정책을 다시 검사하고 최종 Lighthouse 39회와 제한된 회귀 확인 6회를 분리 실행했다. 중간 digest 결과를 최종 성공으로 재사용하지 않았다. QA의 select/모달/기존 승인 PUE 선택자 오류는 제품 결함과 구분해 수정했다. 빌드의 기존 Google font TLS 재시도는 최종 성공과 구분해 로그에 남겼으며 timeout이나 assertion을 완화하지 않았다. [producer 및 검사 순서](artifacts/engineering-phase7-final/final-checks.json) / [전체 Unit 결과](artifacts/engineering-phase7-final/final-tests.json) / [실행 계약](artifacts/engineering-phase7-final/final-run.json).

## 23. 변경 파일 목록

Phase 7 소스 변경 15개: 기존 11개 수정 + 신규 4개. 삭제 0, 신규 계산기 0, 기존 URL·canonical·즐겨찾기 ID 변경 0.

- `app/(kr)/layout.tsx` — 수정
- `app/us/layout.tsx` — 수정
- `components/calculators/calculator-workspace.tsx` — 수정
- `components/calculators/dialogs.tsx` — 수정
- `components/calculators/server-rack-calculator.tsx` — 수정
- `components/layout/region-document.tsx` — 수정
- `components/layout/region-switcher.tsx` — 수정
- `components/schedules/sld-client.tsx` — 수정
- `components/ui/use-modal-focus.ts` — 신규
- `components/us/home/us-home-card.tsx` — 수정
- `lib/fonts/inter.ts` — 신규
- `lib/fonts/korean.ts` — 신규
- `lib/region/phase7-switch-categories.test.ts` — 신규
- `lib/region/switch-targets.server.ts` — 수정
- `lib/region/switch.ts` — 수정

별도로 이 보고서와 `artifacts/engineering-phase7-final/` 정본만 추가했다. 원본 과거 산출물을 덮어쓰지 않았고 QA 생성기는 독립 복제본에 보존했다. [전후 SHA 및 27개 동결 항목](artifacts/engineering-phase7-final/source-changes.json).

## 24. Git 커밋 후보 및 제외 목록

읽기 전용으로 tracked 변경 70개와 명시한 소스 경로의 untracked 132개를 분류했다. 전체 untracked 재귀 열거는 하지 않았다. 명시적 후보 212개: 제품 소스 A 108, 테스트/fixture B 94, 변경된 설정 C 0, 보고서 D 10. [경로별 후보·제외·artifact 의존성](artifacts/engineering-phase7-final/git-plan.json)가 실제 목록이다.

대용량 raw artifacts, node_modules·24개 junction, 빌드/실패 캐시, 임시 QA, 환경변수·비밀정보를 제외한다. tests의 artifacts 경로 참조 78건은 파일별로 기록했으며 필요한 fixture는 명시적으로 포함하거나 producer로 재생성한 clean-checkout CI를 Phase 8에서 검증해야 한다. artifacts 전체를 무조건 ignore한 뒤 fixture까지 누락시키지 않는다.

.gitignore는 제안만 했다. 하위 node_modules 및 추가 build/QA cache 제외, raw artifacts 제외와 필요한 작은 요약/fixture 예외를 검토한다. Git index SHA는 전후 같고 HEAD도 유지됐다. git add/reset/clean/restore/checkout/commit/push는 실행하지 않았다.

## 25. Preview·Production 배포 계획

현재 코드 기준 digest는 `fe265807b3603cd59285f4bf73e7f4c1444b200c9f10bab3d5708374dcd16e8f`. Phase 8에서 먼저 Git 후보와 공식 기술 검토 9개·카테고리 3개·pair 추가 범위를 사용자에게 명시적으로 승인받는다. 그때만 formula review의 VERIFIED 후보, 9개 calculator 및 선택한 3개 category allowlist, 10개 calculator pair/3개 category pair를 변경한다. B 승인 시 sitemap 222/search 93, calc-only A이면 219/90을 기대하되 변경 후 실제 함수와 배포에서 다시 검증한다.

실제 인증 Preview에서 허용/차단/인증 만료/직접 접근·신규 9개와 기존 계산기 회귀·모바일·초기 HTML·canonical·hreflang·robots·sitemap·미승인 15개·workspace 정책·실제 광고/분석을 확인한다. protected Preview는 noindex를 유지하고 무인증 공개 우회를 허용하지 않는다.

Production 승격은 해당 Preview 검증, 현 운영 배포 식별·보존, public 빌드 metadata 확인, KR 진공 성능 재검토와 별도 사용자 승인 후에만 한다. 이번 단계에서 배포·DNS·Search Console·AdSense 조치는 0회다.

## 26. 롤백 계획

현재 운영 deployment ID·immutable URL·운영 버전은 **미확인**이다. SITE의 canonical 설정을 현재 배포 상태의 증거로 사용하지 않았다. Phase 8에서 Vercel의 현재 Production 배포 화면/승인된 관리 도구로 project·환경·deployment ID·immutable URL·alias와 당시 정상 정책을 기록하고 이전 버전을 보존한다.

Preview 실패 시 승격하지 않는다. 승격 후 잘못된 계산·게이트/개인정보 노출·기존 SEO 손상·5xx/핵심 탐색 장애 또는 동일 조건의 심각한 성능 회귀가 확인되면 보존한 이전 정상 배포로 되돌린다. 실제 운영 버전이 로컬 50개 정책과 같다고 가정하지 않는다.

복구 후 대표·기존 계산, public/private/blocked 접근, sitemap·canonical·hreflang·robots·모바일·로그/외부 요청을 다시 확인한다. 본 작업은 배포·롤백 실행을 하지 않았다.

## 27. 최종 inventory

| 항목 | 결과 |
|---|---:|
| KR published / 전체 | 82 / 83 |
| US routable / 실제 공개 허용 | 74 / 50 |
| 신규 미승인 / 기존 기술 보류 | 9 / 15 |
| US workspace 등록 / 기존 탐색 허용 | 4 / 3 |
| Phase 1~5 신규 URL 누적 / Phase 7 신규 계산기 | 20 / 0 |
| Unit / static build | 2,057 / 282 |
| KR sitemap / public 통합 projection | 146 / 210 |
| US indexable / 승인 hreflang pair | 64 / 40 |
| raw US search / public filtered / 홈 검색 | 114 / 81 / 61 |
| migration catalog / 최종 소스 | 71 / 611 |

실제 공개 승인과 검증 대상 59개를 구분한다. 신규 증거 정본은 이 보고서가 참조하는 폴더 한 곳이며, 파일 수·byte·SHA는 evidence-manifest.json에 기록한다. Lighthouse는 84회(기준39+최종39+추가6) 모두 metric/audit를 보존하고 중복 이미지 payload만 제거해 42,713,864바이트를 줄였다. 원본 raw SHA도 기록했다.

## 28. 기존 산출물 보호 결과

보호 128687개 파일을 전체 SHA·mtime·삭제·생성으로 비교했다. 승인된 기존 소스 11개 내용/mtime 변경과 소스 신규 4개 및 새 Phase 7 정본 출력을 분리했다. 예상 밖 내용·mtime·삭제·생성은 모두 0건, 기존 junction 24개 목표도 그대로다. Phase 0~6 보고서와 기존 artifacts는 변경하지 않았다.

[재개 후 원본 보호 판정](artifacts/engineering-phase7-final/protection/original-protection-resume.json) / [재비교 경로 결과](artifacts/engineering-phase7-final/protection/original-comparison-resume-final.json). 최종 보고서·watch log·manifest는 승인된 신규 패키징이며 기존 보호 자료를 덮어쓰지 않는다.

## 29. 최종 source digest

`fe265807b3603cd59285f4bf73e7f4c1444b200c9f10bab3d5708374dcd16e8f`

611개 소스·설정의 원본/독립 복제본 mismatch 0. 실제 최종 복구 매핑의 digest도 동일하다. 보고서·raw 측정·새 evidence는 제품 source digest 계산 범위와 분리하여 manifest SHA로 봉인한다. [최종 소스 일치](artifacts/engineering-phase7-final/protection/source-parity-final.json).

## 30. 최종 디스크 여유 공간

현재 69051146240바이트 (69.05GB). 최종 build 감시 최소 여유 36.03GB로 5GB 중단선 위였다. Phase 7 신규 Chrome 프로필 3개는 각각 종료 후 경로·reparse 여부를 확인해 정리했다. 새 서버도 소유 PID만 종료했고 과거 profile·cache·백업은 삭제하지 않았다. [프로필 정리](artifacts/engineering-phase7-final/final-profile-cleanup.json).

## 31. 남은 위험 및 미검증 항목

- 초기 watcher 종료와 재개 사이 감시 공백이 있다. 전체 재비교에서 예상 밖 순변경은 없지만 공백 중 일시적 쓰기/복원 여부는 미확인이다.
- KR 진공압력의 로컬 반복 중앙값 회귀는 미해결이다. 첫 최종 결과와 추가 확인을 함께 보존했고 실제 Preview에서 원인·영향을 재확인해야 한다.
- 전체 실제 스크린리더·휴대전화/OS·dark theme 상태의 수동 전수 검증은 하지 않았다.
- 실제 protected Preview 인증·Production release 환경·운영 CWV·운영 광고/분석 요청은 배포 금지 범위로 미검증이다.
- 현재 운영 deployment ID는 미확인이고 신규 9개 formula 상태는 PENDING이다.
- Git 후보는 계획이며 실제 staging·commit·clean-checkout 재현·배포는 하지 않았다.
- 공식 자료의 과거 공개 확인 범위를 재사용했으며 표준 전문 준수·장비 설치/선정 적합성 인증은 하지 않았다.

## 32. Phase 8 착수 가능 여부

**별도 승인 후 조건부 착수 가능. 자동 착수·공개·배포는 하지 않는다.**

전수 수치/지원 동작·접근성·초기 HTML SEO·공개 게이트와 재비교 시점의 보호 자료 순변경 검사에서 중대한 제품 결함은 발견되지 않았다. 감시 공백 예외는 해소됐다고 표시하지 않는다. 신규 US 9개와 카테고리 B는 승인 검토 후보이며 실제 정책은 그대로다.

다만 watcher 감시 공백과 KR 진공압력의 로컬 성능 중앙값 회귀를 해결로 간주하지 않는다. Phase 8의 실제 Preview 검증과 성능 재검토, 운영 배포 식별·보존, 공식/공개 범위의 명시적 승인 전에는 Production 승격하지 않는 조건을 유지한다.
