# Ampory KR & Ampory US — Phase 2 최종 보고서

기준일: 2026-12-04. **Phase 2A-R 및 Phase 2B–G 완료. Phase 3는 별도 승인 대기.** 배포·commit·push는 하지 않았다.

## 1. 착수 기준 HEAD 및 working tree

HEAD는 `a36e7afb4ede1ec39f4bbd883c281da196e99356`으로 유지했다. 착수 시 Phase 1 미커밋 변경과 새 파일을 포함한 working tree를 외부에 실제 내용으로 백업했다. HEAD checkout/reset/restore로 작업을 되돌리지 않았다.

복구 검증은 새 `AMPORY-CALCULATOR-EXPANSION-PHASE2A-R-REPORT.md`에 기록했다. 이전 중단 보고서 `AMPORY-CALCULATOR-EXPANSION-PHASE2-REPORT.md`는 그대로 보존했다.

## 2. Phase 1 보존 결과

Phase 1 데이터센터 엔진·입력/액션 컴포넌트·PUE/랙 화면·전용 페이지는 유지했다. 기존 한국 도구 객체, 미국 공개/보류/workspace 정책 및 기존 미국 PUE 원문 보존 검사가 통과했다. 기존 미국 PUE 엔진·UI·페이지, release allowlist, Proxy, 패키지 및 광고·분석 관련 보호 파일은 변경하지 않았다.

Phase 1 통합 테스트는 새 전체 등록 수량만 갱신했다. Phase 1 화면 4개 × 6개 폭의 회귀 검사 24건도 통과했다.

## 3. 기존 산출물 보호 결과

외부 경로: `C:/Users/ksal3/flutter-test/electric-phase2-safety-20261204`.

- `backup`: 128,103개 실제 일반 파일, 15,490,860,075바이트의 현재 내용 백업. 독립 해시 검증 불일치 0.
- `test`: 현재 working tree와 독립 node_modules를 포함한 실제 테스트 복제본. 원본 `.git` 및 루트 비밀 환경 파일은 복사하지 않았다.
- 역사적 artifacts 안의 node_modules junction 24개는 복제본 내부의 독립 node_modules만 가리킨다. 원본 artifacts를 연결한 junction/symlink/hardlink는 사용하지 않았다.
- 실제 Vitest fork worker의 sync/async 쓰기·동적 mkdir probe 통과. 원본 대신 복제본에 실제 파일이 기록됐다.
- 지정된 us7/us12d exporter 3개 테스트 통과. 복제본 두 JSON은 실제 갱신됐고 원본은 해시·mtime 동일했다.
- 마지막 전수 비교: 보호 대상 127,567개 파일의 내용 변경·mtime 변경·삭제 0. 기존 artifacts 98,979개 그대로, 새 파일 0이었다. 소스 개발은 비교 대상에서 분리했다.
- 이후 허용 목록으로 **새 evidence 64개 + manifest 1개**만 `artifacts/engineering-phase2-final/`에 추가했다. 과거 artifacts/CSV/보고서 역동기화는 하지 않았다.

원본 OS watcher도 기존 artifacts 쓰기 0건이다. 원본에서 전체 테스트·빌드·브라우저·Lighthouse를 실행하지 않았다. 모든 해당 검증은 외부 복제본에서 수행했다.

새 evidence 저장 중 상위 `artifacts` 디렉터리 알림과 파일 경로가 없는 watcher 알림 1건이 있었다. 경로 없는 알림을 특정 파일의 정상 이벤트로 추정하지 않았다. 저장 후 독립 전수 재검사에서도 보호 파일 127,567개의 내용·mtime·삭제 변경이 모두 0이었다. 새 파일 79개는 승인된 소스·보고서·새 evidence 경로에만 있었고, 그 확인 기록 1개를 마지막으로 추가했다. 원문 알림과 검사 결과는 `recovery/closure-verification.json`에 함께 기록했다.

과거 사고의 두 파일은 정확한 변경 전 원문을 복구하지 못했다. us7의 사고 전 해시와 일치하는 후보가 없고, us12d는 사고 전 해시 자체가 없다. 현재 내용을 보존했으며 추정 복구 또는 과거 성공 결과로 재작성하지 않았다.

## 4. 개발 전 기준 테스트

복제본 기준: 전체 1,563/1,563, TypeScript, ESLint, production build 통과. 빌드 시 네트워크 재시도 메시지가 있었으나 최종 종료 코드는 0이었다. 기준 547개 소스 파일은 원본/복제본 해시가 모두 같았다.

기준 Lighthouse: 한국 UPS 성능 81, 한국 서버랙 87, 두 페이지 접근성·SEO 100.

## 5. 신규 계산기 및 URL

| 계산기 | 한국 | 미국 — 미승인 검토 상태 |
|---|---|---|
| 냉동톤 변환 | `/tools/facility/tons-refrigeration-to-kw` | `/us/tools/facility/tons-refrigeration-to-kw` |
| 냉동기 COP | `/tools/facility/chiller-cop` | `/us/tools/facility/chiller-cop` |
| 냉각수 유량 | `/tools/facility/chilled-water-flow` | `/us/tools/facility/chilled-water-flow` |

신규 계산기 URL 6개. 카테고리 `/tools/categories/hvac-cooling` 및 미국 대응 경로는 계산기 수량에서 제외한다. 기존 facility 도메인을 유지했다.

## 6. 변경 파일 목록

착수 내용 백업과 비교한 Phase 2 소스 변화는 기존 36개 수정, 신규 13개다. 전체 경로는 evidence의 `recovery/phase2-source-changes.json`에 기록했다. Phase 1의 기존 미커밋 diff와 구분한 목록이다.

신규 파일:

- 한국/미국 전용 `page.tsx` 6개.
- `components/calculators/hvac-calculator.tsx`, `hvac-page.tsx`.
- `lib/calculations/engineering-hvac.ts`, `engineering-hvac.test.ts`, `engineering-hvac-integration.test.ts`.
- `lib/data/hvac-tools.ts`, `lib/us/content/hvac.ts`.

수정 범위는 도구·공식·가이드·카테고리·근거 등록, US 경로/콘텐츠/검토/검색·private discovery, 지역 전환 매핑 및 관련 테스트다. 기존 수량 assertion은 76/69/139/203/108로 갱신했다. migration catalog 71, 미국 공개 50, 보류 15, workspace 4, 승인 hreflang 40쌍은 유지했다.

별도로 R 단계의 QA 도구 `scripts/engineering-phase2-safety.cjs`와 새 보고서 2개를 추가했다.

## 7. 공통 계산 엔진

`engineering-hvac.ts`는 UI·네트워크·파일 쓰기가 없는 순수 모듈이다. 한국/미국이 같은 엔진을 사용한다. 열출력 kW와 전기 입력 kW를 다른 필드로 관리한다.

- 냉동톤: RT/TR, kW, W, Btu_IT/h, kcal_IT/h 전체 양방향 변환.
- COP: 냉방+전기→COP, 냉방+COP→전기, 전기+COP→냉방의 상호 배타적인 모드. 경계는 냉동기 또는 플랜트.
- 유량: `Q=ρcpV̇ΔT`, 유량 역산 및 질량유량. 냉수/응축기 회로를 별도 입력으로 취급.
- 엄격한 숫자 문법, 빈칸·NaN·Infinity·음수 거절, 실제 양수의 0 변환/비정상 범위 및 중간 계산 overflow/underflow 거절. 표시할 수 있는 작은 정상값은 과학 표기한다.
- 내부 반올림은 없고 표시만 지역별 6자리 또는 과학 표기로 처리한다.

## 8. 단위 상수 및 기술자료

| 정의 | 사용값 |
|---|---|
| IT Btu | 1,055.05585262 J |
| RT/TR | 12,000 Btu_IT/h = 3.516852842066667 kW |
| IT kcal | 4,186.8 J |
| US gallon | 3.785411784 L; 231 in³와 inch 정의 기반 |
| US GPM | 0.0000630901964 m³/s |
| m³/s | 60,000 L/min; 3,600 m³/h; 1,000 L/s |
| 온도차 | Δ°F × 5/9 = ΔK, Δ°C = ΔK |

NIST 표의 반올림된 환산계수를 그대로 정밀 상수로 쓰지 않았다. IT calorie와 thermochemical calorie, US gallon과 Imperial gallon을 구분했다. 절대 온도 변환의 32를 온도차에 적용하지 않는다.

검토·참고한 1차 자료:

- [NIST SP 811 Appendix B.8](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8): 열·전력 단위와 IT calorie 정의.
- [NIST Handbook 133 (2026) Appendix E](https://www.nist.gov/system/files/documents/2025/12/23/2026_NIST_HB133_AppendixE-20251222.pdf): US gallon 정의.
- [AHRI 551/591-2026 SI](https://www.ahrinet.org/sites/default/files/AHRI%20551%20591-2026%20SI.pdf): 냉동기 용량·전기 입력·COP 및 단위의 기술적 배경. 전체 정격 시험·인증 절차는 구현하지 않았다.
- [Trane TRG-TRC016-EN, 2021](https://www.trane.com/content/dam/Trane/Commercial/global/north-america/en/documents/TRG-TRC016-EN_01292021.pdf): 냉수 열평형과 물/혼합수 물성에 따른 근사계수의 한계.
- [ASHRAE 2020 SI Chapter 43](https://handbook.ashrae.org/Handbooks/S20/SI/s20_ch43/s20_ch43_si.aspx), [DOE chiller guidance](https://www.energy.gov/cmei/femp/purchasing-energy-efficient-electric-chillers): 배경 검토. 효율 기준표·합격 기준은 채택하지 않았다.

물 기본값 ρ=1,000 kg/m³, cp=4.186 kJ/(kg·K)는 편집 가능한 근사값이다. Trane의 근사 계수와 정확히 같은 물성이라고 주장하지 않는다. 글리콜 농도 보간은 제공하지 않는다.

## 9. 독립 기대값과 실제 결과

단위 정의·열평형을 펼쳐 계산한 독립 수치 13건이 허용 오차 내에서 일치했다. `numerical-evidence.json`에 기대값·실제값·오차 기준이 있다.

| 조건 | 기대값과 일치한 실제 결과 |
|---|---|
| 1 / 10 / 100 RT | 3.516852842066667 / 35.16852842066667 / 351.6852842066667 열 kW |
| 100 RT | 1,200,000 Btu_IT/h |
| 100 RT, 전기 70 kW | COP 5.024075488667; 0.7 kW/RT |
| 100 RT, COP 5 | 전기 70.337056841333 kW |
| 전기 50 kW, COP 6 | 열 300 kW; 0.586142140344 kW/RT |
| 100 kW, 7→12°C, 물 기본값 | 4.777830865 kg/s; 286.669851887 L/min; 17.200191113 m³/h |
| 동일 조건 44.6→53.6°F | 5 K; 75.730163122 US GPM |
| 100 RT, 5 K, 물 기본값 | 1,008.175683344482 L/min |
| 위 100 kW 사례 유량 역산 | 100 kW |

실제 함수를 실행해 독립 기대값과 비교했다. US worked-example exporter도 신규 3개에 대해 기대값을 실제값으로 재사용하지 않고 새 엔진을 호출한다.

## 10. 국가별 현지화

한국은 한국어 설명, RT/kW, °C, L/min·m³/h를 우선 표시한다. 미국은 영어 HVAC 용어, TR·Btu_IT/h·kW, °F 및 US GPM을 우선 표시한다. 물성 단위는 양국 모두 명시한다.

냉수는 냉동기에서 나가는 찬 공급수/들어오는 따뜻한 환수, 응축기 회로는 냉각탑에서 응축기로 가는 찬 공급수/탑으로 돌아가는 따뜻한 환수로 정의했다. 회로 전환 시 열부하와 유량을 비운다. 글리콜 전환 시 밀도·비열을 비우고, 물로 복귀하면 근사 기본값을 명시적으로 적용한다.

## 11. UI 및 접근성 검증

320/375/390/768/1280/1440px × 신규 6페이지 = 36건 통과. 모드·단위·회로·유체 변경, 결과 무효화, 초기화, 0/작은 수/긴 숫자, 결과 복사·입력 없는 URL 복사, 즐겨찾기 재접속 유지, label, aria-live, 오류 알림·포커스 이동, 키보드 및 390px에서 200% 확대를 확인했다. 가로 넘침·브라우저 pageerror·계산 입력의 비GET 전송은 0건이었다.

스크린샷에서 계산 버튼 대비를 발견해 기존 버튼 스타일로 수정하고 최종 빌드에서 36건을 다시 통과했다. 한국 COP 및 미국 유량 390px 스크린샷을 직접 확인했다. 색상·글꼴·전체 브랜드 시스템은 기존 구성을 사용했다.

## 12. 전체 unit test

최종 **1,645/1,645 통과**. 공통 HVAC 독립 테스트 72개, 통합 경계 검사 및 기존 동적 콘텐츠 검사 확장을 포함한다. 전체 결과: `final-tests.json`.

역사적 closure 테스트 일부는 다른 테스트가 내보내는 CSV/JSON을 읽어 실행 순서에 의존한다. 첫 통합 실행에서 사본에 남은 과거 66행/키와 새 69개 등록이 경합했다. 복제본의 producer 출력이 갱신된 뒤 전체 검증이 통과했다. 재현 절차에는 us5 콘텐츠·기대값·worked-example producer를 먼저 실행하도록 기록했다. 원본 과거 결과는 갱신하지 않았다.

## 13. TypeScript 및 ESLint

최종 TypeScript `--noEmit --incremental false`와 ESLint 종료 코드 0. ESLint 결과 파일 0바이트. 정확한 명령·종료 코드·시간은 `final-checks.json`에 기록했다. 복제본 전용 Node QA fixture의 CommonJS import는 해당 파일에 명시적으로 설명했다.

## 14. Production build

Next.js 16.3.1, `next build --webpack`, 종료 코드 0, 268페이지 생성. 최종 build ID: `HF2z4atvVQLJciofuV38S`. `build-final.log`에 전체 출력이 있다.

중간 warm-cache 재빌드에서 Webpack 내부 `WasmHash`의 undefined.length 오류가 발생했다. 원본에는 손대지 않고 복제본 `.next/cache/webpack`만 별도 보존·이동했다. 소스 변경 없이 cold-cache 재빌드가 통과했다. 캐시 분리 후 재현되지 않았지만 근본 원인을 확정한 것은 아니다.

최종 원본/복제본 소스 560개 해시 불일치 0. digest:

`957613df363f045a475dbea53f489c30ae8d1a2e3c2eadf2f81c8346e483c80f`

## 15. 브라우저 및 HTTP 테스트

- 신규 화면 36/36, Phase 1 화면 24/24 통과.
- 기존 UPS 용량/백업, 배터리, 단상·3상 전류, kW/kVA/HP, 에너지 비용의 기본 계산 브라우저 smoke 7/7 통과.
- HTTP·게이트·기존 경로·카테고리·sitemap 검사 27/27 통과.
- 기존 보류 및 workspace 정책은 전체 unit/integration 검증에서도 유지됐다.

US private 검증은 loopback에서 실제 `usAccessDecision`에 명시적 mode를 전달하고 이미 빌드된 HTML을 제공하는 fixture다. 실제 Proxy를 변경하거나 배포 보호를 해제한 것이 아니다. 환경변수 파일/값 및 release flag를 변경하지 않았다. protected-preview로 실제 배포한 검증은 수행하지 않았다.

## 16. Lighthouse 결과

Lighthouse 13.7.0, 같은 Chrome 실행 파일·390×844 mobile 설정, 광고/분석 요청 제외, 다른 브라우저/테스트/빌드 작업 없이 단독 실행했다. KR 기준/최종은 실제 Next 서버, US는 private fixture를 사용했다.

| 페이지 | 성능 | 접근성 | SEO |
|---|---:|---:|---:|
| 기존 KR UPS 기준→최종 | 81→82 | 100→100 | 100→100 |
| 기존 KR 서버랙 기준→최종 | 87→87 | 100→100 | 100→100 |
| 신규 KR 냉동톤 | 90 | 100 | 100 |
| 신규 KR COP | 89 | 100 | 100 |
| 신규 KR 유량 | 87 | 100 | 100 |
| 신규 US 냉동톤 | 99 | 100 | 66 |
| 신규 US COP | 99 | 100 | 66 |
| 신규 US 유량 | 99 | 100 | 66 |

US SEO 감점 항목은 `is-crawlable`: 의도한 색인 차단이다. 점수를 높이려고 noindex 또는 robots 보호를 제거하지 않았다. 모든 측정에서 CLS 0, Lighthouse runtimeError 없음. 로컬 단회 실험이며 실제 사용자 Core Web Vitals 보장은 아니다.

재사용 Chrome profile의 debug port 연결 실패 후, phase별 독립 profile로 다시 실행했다. 최종 결과는 성공한 새 profile 측정이며 기준 profile도 새로 생성한 상태였다. raw 보고서와 요약을 모두 보존했다.

## 17. SEO 및 내부 링크

신규 6페이지에 고유 H1/title/description, self canonical, Open Graph, BreadcrumbList·WebApplication·FAQPage를 확인했다. FAQ 구조화 데이터 개수와 화면 질문 개수가 일치한다. 공식·변수·사용법·독립 예제·결과 해석·기술 한계·자료 링크를 제공한다. 임의 검색량은 작성하지 않았다.

신규 3개 계산기는 서로 연결하고 PUE·서버랙·에너지 비용으로 연결한다. 기존 US 공개 추천 목록에는 미승인 3개를 추가하지 않았다. 공개/보호 모드별 discovery는 동일 catalog 정책을 사용하며 private category 노출은 unit 검사로 확인했다. disabled 상태로 생성한 HTML fixture를 실제 protected-preview 배포 결과로 취급하지 않는다.

## 18. sitemap 및 hreflang

KR sitemap 139 URL. public 모드의 KR+US sitemap 203 URL은 unit 검사로 확인했다. 새 US 계산기 3개는 public sitemap과 공개 hreflang에서 제외된다. 기존 승인 언어쌍 40개를 유지했다. HTTP로 확인한 기본 앱 sitemap은 KR 전용 139개다. 미승인 en-US alternate가 신규 페이지에 없는 것도 브라우저로 확인했다.

## 19. 미국 공개 게이트

새 3경로는 protected-preview fixture 200, public/disabled fixture 404, 기본 실제 앱 모드 404. 기존 US PUE는 public fixture 200이다. Production allowlist는 byte-for-byte 그대로다.

공개 승인 후 별도 수행할 일: 신규 3개 및 랙의 기술/콘텐츠/출처·운전 경계 검토, 공개 승인, 승인된 allowlist/검토 상태 변경, 그 뒤 승인 URL에 한한 sitemap/hreflang/discovery 갱신과 모드별 재검증이다. 이번 작업에서는 이 상태 전환이나 배포를 수행하지 않았다.

## 20. 최종 inventory

| 항목 | 최종 소스 등록 |
|---|---:|
| KR published | 76 |
| KR 전체(coming-soon 포함) | 77 |
| US 라우팅 계산기 | 69 |
| US 공개 허용 계산기 | 50 |
| US 기존 기술 보류 | 15 |
| US workspace | 4 |
| US 신규 미승인 누적 | 4: 랙 + HVAC 3개 |

`final-inventory.json` 참조. 운영 배포를 하지 않았으므로 실제 production 신규 공개 수량으로 표현하지 않는다.

## 21. 남은 위험 및 미검증 항목

과거 두 산출물의 사고 전 원문은 정확히 복구하지 못했다. 현재 백업과 앞으로의 실행 격리가 검증된 것이다. 역사적 테스트의 exporter 순서 의존은 runbook에 선실행 절차로 기록했다. Webpack 오류는 캐시 분리로 해소됐으나 도구 내부 원인은 확정하지 않았다.

실제 protected-preview/production 배포, Search Console 색인, 현장 물성 검증, 제조사 장비 선정·AHRI rating/IPLV/NPLV 또는 인증은 수행하지 않았다. 본 계산기는 명시한 단위·경계와 사용자 물성의 산술 도구다.

## 22. Git 상태 및 증거 위치

HEAD 동일, Phase 1과 Phase 2는 미커밋 상태다. commit/push/배포/DNS/환경변수/광고·분석/Search Console/AdSense 변경은 없다. `git diff --check` 통과.

원본 내 새 증거는 `artifacts/engineering-phase2-final/`뿐이다. `evidence-manifest.json`은 복사된 파일별 SHA-256·크기를 기록한다. 백업 전체 manifest와 원본 OS watcher 원문은 외부 `evidence`에 보존돼 있다. `recovery/VERIFICATION-WORKFLOW.md`가 재실행 절차다. `runners/`는 검토용 사본이며 원본 프로젝트에서 실행하지 말고 외부 복제본의 `.safety` 위치에서 실행한다. 원본 과거 산출물을 가져오는 역동기화는 금지한다.

이번 작업에서 실행한 로컬 검증용 서버·브라우저·watcher는 정리했다. 기존 사용자 프로세스는 종료하지 않았다.

## 23. Phase 3 착수 가능 여부

Phase 2 구현 및 로컬 검증은 완료했다. **사용자 검토 및 Phase 3 별도 승인 대기**로 전환하며 Phase 3 작업은 시작하지 않는다. 미국 신규 계산기 공개도 별도 승인 대상이다.
