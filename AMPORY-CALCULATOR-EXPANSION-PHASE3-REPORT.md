# Ampory KR & Ampory US — Phase 3 ESS·배터리 계산기 개발 보고서

기준일: 2026-12-04. Phase 3A–3G 구현 및 로컬 검증 완료. Phase 4는 별도 승인 대기이며 착수하지 않았다.

## 1. 착수 HEAD 및 working tree

HEAD는 `a36e7afb4ede1ec39f4bbd883c281da196e99356`으로 유지했다. Phase 1·2 미커밋 working tree를 기준으로 진행했으며 checkout/reset/clean/restore로 초기화하지 않았다. Phase 0·1·2A-R·2 최종 보고서와 실제 요청서를 기준으로 경로·보존 조건을 확인했다.

착수/종료 Git 기록은 외부 `C:/Users/ksal3/flutter-test/electric-phase2-safety-20261204/phase3-20261204/`에 보존했다. 전체 상태는 `git-status-full.txt`, 종료 요약은 `git-final-summary.json`이다. 이번 작업에서 stage/commit/push를 실행하지 않았다. 사전 감시에서 Cursor 하위의 별도 `git add` 프로세스를 관찰했으며 사용자 IDE 프로세스는 종료하거나 되돌리지 않았다.

## 2. Phase 1·2 보존 결과

기존 published 76개 도구 객체를 착수 snapshot과 비교해 모두 보존했다. 기존 배터리 엔진·스키마·미국 validated 엔진과 UI, 기존 SEO helper, allowlist·Proxy, Phase 1 엔진·화면, Phase 2 HVAC 엔진·화면·데이터 등 17개 보호 소스의 정규화 해시 검사가 통과했다. 실제 원본의 기존 보고서·evidence·패키지·설정은 별도 원본 보호 검사에 포함했다.

기존 도구의 입력·기본값·결과 계약을 바꾸지 않았다. 기존 두 배터리 페이지에는 ESS 모드와 설명을 추가하고, 카테고리·등록·검색·관련 링크·현재 inventory 테스트를 필요한 범위에서 확장했다. Phase 1·2의 전용 계산기 구현은 재작성하지 않았다.

## 3. 독립 테스트 환경 재검증

기존 외부 보호 경로와 독립 `test` 복제본을 재사용했다. 새 전체 복제본이나 패키지 설치는 없었다. 복제본 root `.git`은 없으며, 기존 junction 24개는 복제본 내부 독립 node_modules만 가리킨다. 설치 모듈 해석 경로와 AST 쓰기 감사에서 실행 lib의 원본 절대경로 0, lib child_process 0을 확인했다.

실제 Vitest fork worker에서 sync/async 쓰기와 동적 mkdir을 다시 실행해 1/1 통과했다. cwd·테스트 파일·resolve/realpath·node_modules가 모두 독립 복제본이었다. us7/us12d 실제 exporter 3개 테스트도 통과했으며 복제본 두 JSON이 실제 갱신됐고 원본 두 파일의 SHA-256·mtime은 유지됐다. 부모 preload나 fs monkey patch를 보호 경계로 사용하지 않았다.

## 4. 증분 백업 및 무결성 검증

외부 Phase 3 경로: `C:/Users/ksal3/flutter-test/electric-phase2-safety-20261204/phase3-20261204`.

| 항목 | 결과 |
|---|---:|
| 시작 가용 공간 | 10,579,402,752 bytes |
| 현재 복구 대상 일반 파일 | 128,183개 |
| 현재 내용 총량 | 15,500,847,511 bytes |
| 실제 증분 백업 | 116개, 10,426,860 bytes |
| 기존 백업+증분 내용 검증 불일치 | 0 |

기존 `backup`은 덮어쓰지 않았다. 기존 manifest와 SHA가 같은 파일은 기존 내용 백업을 재사용하고, 변경·신규 파일의 실제 내용만 `phase3-20261204/delta`에 exclusive copy했다. 각 현재 파일과 복구에 사용할 실제 백업 파일의 SHA를 모두 비교했다. Phase 2 이후 소스·보고서·evidence도 포함한다. 전체 복구 매핑은 외부 `manifest.json`의 `backupPath`에 있다.

Phase 2 최종 digest `957613df363f045a475dbea53f489c30ae8d1a2e3c2eadf2f81c8346e483c80f`와 소스 560개, Phase 2 evidence manifest의 64개 항목을 재검증했다. root 환경 파일·비밀값 및 원본 `.git`을 테스트 사본으로 복사하지 않았다.

## 5. 기존 산출물 보호 결과

원본에서 전체 테스트·빌드·E2E·Lighthouse를 실행하지 않았다. 모든 해당 작업은 외부 `test`에서 실행했다. 새로운 계산 라이브러리는 파일·네트워크 쓰기가 없는 순수 함수다.

원본 전수 검사에서 보호 파일 127,634개의 내용·mtime·삭제 변경과 예상 밖 artifacts 생성이 모두 0이었다. 이 범위에는 Phase 1·2 보고서와 Phase 2 최종 evidence가 포함된다. 새 증거는 허용 목록으로 `artifacts/engineering-phase3-final/`에만 복사했다. 과거 CSV/JSON/보고서 또는 artifacts 전체의 역동기화는 하지 않았다. 기존 사고 원문을 추정 복구하지도 않았다.

원본 전체 watcher는 Git object 알림이 많아 원문을 보존하고, 보호 디렉터리 재귀 감시와 root 비재귀 감시를 별도로 시작했다. `.git` 디렉터리 알림은 별도 IDE 활동으로 기록했다. 새 evidence 저장 전 scoped watcher의 기존 artifacts 이벤트와 경로 불명 이벤트는 모두 0이었다. 저장 후 종료 전 비교와 허용된 신규 파일 기록은 `protection/closure-verification.json`에 남긴다.

최종 새 evidence는 검증 기록 66개와 manifest 1개다. 기존 파일을 덮어쓰지 않는 복사와 SHA 검증을 사용했다.

## 6. 개발 전 기준 테스트

기준 전체 unit test 1,645/1,645, TypeScript, ESLint, production build가 모두 통과했다. 원본 전체 비교에서도 내용·mtime·삭제·생성 0이었다. 기준 결과를 다른 digest의 최종 결과로 재사용하지 않았다.

실제 producer 의존 관계를 확인해 복제본에서 다음 순서로 실행한 뒤 전체 검증했다.

1. `phase-us5-browser-expectations.test.ts`: browser expectations JSON 생성.
2. `phase-us5-worked-example.test.ts`: 실제 엔진과 독립 기대값 비교 및 worked-example CSV 생성.
3. `phase-us5-deliverables.test.ts`: 콘텐츠 inventory/QA CSV 등 생성, 앞 단계 CSV를 읽는 closure assertion 포함.
4. `phase-us6-deliverables.test.ts`: 관련 source/claim/workspace 등 exporter와 앞 단계 JSON 검사.
5. 전체 Vitest → TypeScript → ESLint → webpack build.

`phase-us5-content-completeness.test.ts`는 읽기 검증이며 실제 콘텐츠 CSV producer는 `phase-us5-deliverables.test.ts`다. 새 inventory가 과거 출력과 경합하지 않도록 위 순서를 최종 검증에도 적용했다. 과거 출력 재생성은 사본 안에만 남겼다.

## 7. 신규 계산기 및 URL

| 계산기 | 한국 | 미국 — 신규 공개 미승인 |
|---|---|---|
| ESS 충방전 효율 | `/tools/facility/battery-round-trip-efficiency` | `/us/tools/facility/battery-round-trip-efficiency` |
| 배터리 C-rate | `/tools/facility/battery-c-rate` | `/us/tools/facility/battery-c-rate` |

신규 URL은 총 4개다. Phase 0의 facility 배터리 분류와 실제 기존 경로를 확인해 제안 경로를 채택했다. ESS 용량 전용 중복 URL은 만들지 않았다.

## 8. 기존 배터리 기능 확장 결과

`/tools/facility/battery-capacity`와 `/us/tools/facility/battery-capacity`에 기존 모드를 기본으로 두고 독립 ESS 저장용량 모드를 추가했다. 모드 전환 시 이전 계산을 제거하고 각 모드가 별도 상태를 사용한다.

새 ESS 입력은 W/kW/MW 부하, min/h 시간, DoD %, 방전 경로 효율 %, AC/DC 부하 경계다. 여유율·수명 말기 SOH·공칭 DC 전압은 선택한 항목만 적용한다. 미선택 여유는 0%, SOH는 100%다. 표시된 백분율을 내부 비율로 명시적으로 변환한다.

결과는 목표 부하 에너지, 기본 필요 공칭량, 설계 공칭량, EOL 배터리측 사용 가능 에너지, 여유 포함 부하측 공급 가능 에너지, 목표 부하 공급 시 방전 경로 손실과 선택적 공칭 Ah를 구분한다. 제조사 usable capacity의 DoD 중복 적용, 왕복효율의 방전효율 대체, 인버터 효율 중복 적용을 경고한다.

## 9. 기존 계산 계약 및 SEO 보존

기존 한국 모드는 `Pt/(ηinv ηbatt aging DoD)`, 미국 validated 모드는 `Pt/(η usable aging)`의 기존 정의와 기본값을 유지했다. 미국 기존 usable은 배터리 전달손실을 포함하는 정의이며, 새 ESS 모드의 DoD와 방전효율을 추가로 곱하지 않는다.

기존 한국 H1 `배터리 용량(Ah) 산정`, 미국 H1 `Battery Nominal Capacity — Energy Balance`, title·description·canonical을 개발 전 브라우저 기록과 비교했다. 모두 그대로다. 기존 메타데이터 자체를 ESS 전용으로 바꾸지 않았다. 양국 즐겨찾기 ID는 `tool-battery-capacity`를 유지하며 두 모드에서 같은 즐겨찾기가 재접속 후 유지되는 것을 확인했다.

한국 기본 결과 6.14 Ah·2.36 kWh·0.25 h·기존 직병렬 참고 결과, 미국 기본 결과 20.833333 Ah·1 kWh·1 h가 보존됐다. 반응형 레이아웃의 숫자/단위 줄바꿈은 정규화해 비교했다. 기존 결과 키·정밀도 정책은 별도 엔진 계약 검사로 확인했다.

ESS 설명·공식·예제·한계·추가 FAQ는 기존 콘텐츠에 추가했다. 기존 콘텐츠를 제거하지 않았다. 미국 기존 배터리 URL의 공개 허용 상태는 바꾸지 않았다.

## 10. 변경 파일 목록

Phase 3 착수 manifest 대비 기존 소스 41개 수정, 신규 소스 13개다. 전체 경로는 `protection/source-changes.json`에 있다. 이전 Phase 1·2 미커밋 변경과 구분한 비교다.

신규 소스는 4개 전용 `page.tsx`, `battery-capacity-modes.tsx`, `energy-storage-calculator.tsx`, `energy-storage-page.tsx`, 순수 엔진·unit/integration test·시작 상태 fixture, 데이터 정의와 US 콘텐츠다. 기존 KR/US facility 동적 페이지는 배터리 경로만 감싸 기존 컴포넌트를 재사용한다.

나머지 수정은 도구·공식·가이드·근거·카테고리, 검색 별칭, US 경로/콘텐츠/private discovery, 지역 전환 및 현재 inventory 테스트다. 기존 배터리 계산 엔진·스키마·US validated UI는 수정하지 않았다. 새 보고서는 이 파일 하나이며 이전 보고서를 덮어쓰지 않았다.

## 11. 공통 계산 엔진

`lib/calculations/engineering-energy-storage.ts`에 ESS, RTE, C-rate를 독립 함수로 구성했다. 내부 기준은 kW, kWh, h, Ah, A, V와 비율이다. 차원별 단위 사전으로 전력·에너지·시간·전하 용량·전류를 분리해 Wh/Ah와 kW/kWh 혼용을 거절한다.

엄격한 숫자 문법과 positive/range 검사를 사용한다. 공백·문자·음수·NaN·Infinity·입력 underflow, 중간 곱셈/나눗셈 overflow·underflow를 거절한다. 내부 반올림은 없고 표시만 기존 지역별 formatter로 처리한다. 새 화면에서 입력·단위·선택 항목을 바꾸면 이전 결과와 경고가 지워진다.

RTE 측정 모드는 SOC/주기 확인이 필요하고, 100% 초과 시 산술 비율과 음의 차이를 비정상 확인 상태로 표시한다. 정상 손실 값으로 처리하지 않는다. 예측 모드는 입력 효율·선택 경계에 따른 조건부 추정이다.

C-rate 0에서는 시간 값을 null로 두고 전류 흐름 없음으로 표시한다. Ah 역산은 양수 전류·C-rate가 필수다. SOC 범위는 하한~상한 차이이며 0~100%, 유효 폭 양수를 요구한다. 공칭 V 기반 에너지·전력은 근사값이다.

## 12. 공식 및 독립 수치 검증

순수 unit test 90개와 보존·등록·공개 경계 integration test 4개가 통과했다. 추가 독립 수치 증거 23건은 정의·공식을 펼친 기대값과 실제 함수를 비교하며 실제 출력으로 기대값을 채우지 않았다. 시작 상태 fixture는 기존 기능의 회귀 snapshot이며 새 공식의 독립 oracle과 구분했다.

| 조건 | 일치한 결과 |
|---|---|
| 100 kW·4 h·DoD 80%·방전효율 95% | 부하 400 kWh, 기본 공칭 526.315789474 kWh |
| 위 조건·여유 20%·SOH 80% | 설계 공칭 789.473684211 kWh |
| 10 kW·2 h·DoD 80%·효율 90%·400 V | 27.777777778 kWh, 약 69.444444444 Ah |
| 10,000 W·120 min | 위 10 kW·2 h와 동일 |
| 입력 500 / 출력 450 kWh | 90%, 손실 50 kWh·10% |
| 입력 1 MWh / 출력 850 kWh | 85%, 손실 150 kWh |
| 출력 400 kWh·RTE 90% | 입력 444.444444444 kWh |
| 입력 100 / 출력 105 kWh | 산술 105%, 비정상 경고, 정상 손실 값 없음 |
| 100 Ah·50 A | 0.5C, 이상적 전체 시간 2 h |
| 100 Ah·2C | 200 A, 0.5 h·30 min |
| 5,000 mAh·2,500 mA | 0.5C·2 h |
| 100 A·0.5C | 200 Ah |
| 0.5C·SOC 20~80% | 1.2 h·72 min |
| 48 V·100 Ah·50 A | 공칭 약 4.8 kWh·2.4 kW |

측정 출력 0, 이상적 100%, 0A/0C, 입력 오류·옵션 누락·범위 오류·단위 왕복 및 비정상 지수도 검증했다. 충전/방전 분리 효율 보조 입력은 구현하지 않았으며, 연속 경계의 95%×95%=90.25% 관계는 설명으로만 제공한다.

## 13. 기술자료 및 적용 한계

확인일은 2026-12-04다. 판본·날짜·URL·확인 범위와 한계는 `protection/sources.json`에 기록했다.

| 자료 | 확인한 판본·날짜 및 범위 |
|---|---|
| [PNNL / Sandia 성능 프로토콜](https://sandia.gov/ess-ssl/publications/SAND2016-3078R.pdf) | PNNL-22010 Rev 2 / SAND2016-3078 R, 2016-04. 에너지 비율, 보조설비 및 SOC 경계. 전체 시험 절차·다중 주기 통계는 구현하지 않음 |
| [SAM Battery Storage FOM](https://samrepo.nlr.gov/help/battery_storage_fom.html) | 온라인 도움말, 발행일 미표기. 공칭/usable 용량과 C-rate·제조사 모델의 차이. SAM 전기화학/dispatch 모델 미구현 |
| [IEC 62933-2-1](https://webstore.iec.ch/en/publication/27124) | 2017, Edition 1.0, 2017-12-13, 2019-01 corrigendum 포함 안내. 공개 unit parameter/test scope 확인 |
| [IEC 62619](https://webstore.iec.ch/en/publication/64073) | 2022, Edition 2.0, 2022-05-24. 산업용·고정형 이차 리튬전지 안전의 공개 범위 |
| [UL 9540](https://shopulstandards.com/ProductDetail.aspx?productId=UL9540) | Edition 3, 2023-06-28, 개정 2025-03-07. ESS 시스템·장비 안전의 공개 범위 |
| [UL 9540A](https://shopulstandards.com/ProductDetail.aspx?productId=UL9540A_6_S_20260313) | Edition 6, 2026-03-13. 열폭주 화재 전파 시험방법의 공개 범위. 시스템 인증과 구분 |
| [NFPA 855](https://www.nfpa.org/codes-and-standards/nfpa/855) | 2026 edition 공개 안내. 고정형 ESS 설치 위험 저감. 프로젝트 적용·채택일·전문 적합성 미평가 |
| [Molicel INR-21700-P45B](https://www.molicel.com/wp-content/uploads/INR21700P45B_1.2_Product-Data-Sheet-of-INR-21700-P45B-80109.pdf) | Product Data Sheet v1.2, 발행일 미표기. 제품별 공칭량·전압·충전시간·전류 조건. 해당 제품 예시이며 범용 허용 C-rate에 사용하지 않음 |
| [KEC 공식 개요](https://kec.kea.kr/sub_about/regulation.php) | 발행일 미표기 온라인 개요. 국내 설치 기준의 별도 적용 맥락. 현장별 최신 조항 전체 준수 판정 미구현 |
| [DOE Energy Storage](https://www.energy.gov/oe/energy-storage) | 페이지 갱신 2026-04-17. 연구·성능 검증 맥락, 용량 선정 또는 효율 합격 기준이 아님 |

유료 표준 전문을 확인했다고 주장하지 않는다. PCS·배터리 랙·직병렬·최대 전류·단락전류·BMS·보호기기·화재설비·계통연계·보증 수명은 선정하지 않는다. CC/CV·온도·열화·내부저항·종지전압·납축전지 방전율 영향과 Peukert 보정은 실제 시간 모델에 반영하지 않는다.

## 14. 국가별 현지화

한국은 ESS 저장용량·공칭 용량·방전심도·왕복효율·충전/방전율 용어, 미국은 Battery Energy Storage Capacity·DoD·RTE·SOC·SOH·Charge/Discharge C-Rate를 사용한다. 단위 정의와 백분율 입력법을 화면에 명시한다. 숫자 표기는 기존 KR/US formatter를 사용하며 작은/긴 숫자는 과학 표기한다.

한국 KEC와 미국 설치·안전 규정을 일반 산술과 구분했다. 서로 같은 요구사항으로 치환하지 않는다. 브랜드·기존 UI 구성과 기존 배터리 페이지 H1을 유지했다.

## 15. 전체 unit test

최종 **1,743/1,743 통과**. 기존 1,645개에 새 순수·통합 및 등록 확대에 따른 동적 검사를 포함한다. producer 순서 적용 후 전체 테스트를 실행했으며 `final-tests.json`, `final-checks.json`에 결과와 명령·종료 코드를 기록했다.

US worked-example 검사는 신규 두 도구의 실제 `calculateRte`·`calculateCRate`를 호출한다. 독립 expected 90%·0.5C를 actual로 재사용하지 않는다. 기존 배터리 기본 결과와 기존 공개/보류/workspace 정책 검사도 통과했다.

## 16. TypeScript·ESLint·Build

TypeScript `--noEmit --incremental false`, ESLint 모두 종료 코드 0이다. ESLint 결과는 0바이트다. Next.js 16.3.1 `next build --webpack`도 종료 코드 0, 272페이지 생성으로 통과했다.

최종 build ID: `p68GooVPh4LINCrIxrfE-`. 최종 build 로그는 `final-build.log`다. 이번 Phase 3 실행에서는 Webpack WasmHash 오류가 재발하지 않아 캐시를 분리할 필요가 없었다. Phase 2의 오류 원인을 새로 확정하거나 패키지를 변경하지 않았다.

브라우저 검사에서 선택 checkbox와 조건부 입력의 React key 충돌을 발견해 key namespace를 분리했다. 이 수정 후 전체 테스트·타입·린트·빌드와 36개 화면 검사를 다시 통과했다.

## 17. 브라우저 및 HTTP 검사

| 검사 | 결과 |
|---|---:|
| 신규 4페이지·기존 확장 2페이지 × 6폭 | 36/36 |
| Phase 1 기존 4화면 × 6폭 | 24/24 |
| Phase 2 HVAC 기존 6페이지 × 6폭 | 36/36 |
| 기존 UPS·배터리·전력·에너지 기본 계산 smoke | 7/7 |
| HTTP·게이트·기존 경로·sitemap | 28/28 |

폭은 320/375/390/768/1280/1440px다. 새 기능에서 모드·단위·백분율·옵션 변경, 이전 결과 제거, 오류·포커스, 초기화, 복사·입력 없는 URL 공유, 즐겨찾기 재접속, 작은/긴 수, label·aria-live·키보드, 390px의 200% 확대를 확인했다. 가로 넘침·pageerror·새 계산 입력의 비GET 전송은 0건이다.

기존 배터리 기본 결과 비교는 반응형 줄바꿈만 정규화했다. QA 즐겨찾기 선택자의 문자 인코딩 문제는 도구 선택자를 수정해 재실행했으며 제품 코드의 결함으로 분류하지 않았다. 한국 ESS와 미국 RTE 390px 스크린샷을 직접 확인했다.

## 18. Lighthouse

Lighthouse 13.7.0, 동일 Chrome 실행 파일·390×844 mobile 설정, 광고·분석 요청 차단, phase별 독립 profile을 사용했다. 다른 테스트·빌드·브라우저 작업과 동시 실행하지 않았다. KR은 실제 Next 서버, US는 loopback private fixture다.

| 페이지 | 성능 | 접근성 | SEO |
|---|---:|---:|---:|
| 기존 KR 배터리 기준→최종 | 81→80 | 100→100 | 100→100 |
| 기존 US 배터리 기준→최종 | 99→98 | 100→100 | 66→66 |
| 신규 KR RTE | 89 | 100 | 100 |
| 신규 KR C-rate | 85 | 100 | 100 |
| 신규 US RTE | 99 | 100 | 66 |
| 신규 US C-rate | 99 | 100 | 66 |

US 감점은 `is-crawlable`의 의도한 색인 차단이다. 기존 미국 배터리의 공개 허용 정책을 바꾼 결과가 아니며, disabled build의 HTML을 fixture로 검사한 결과다. SEO 점수를 높이기 위해 robots/noindex를 제거하지 않았다. 모든 측정은 CLS 0, runtimeError 없음이다. 로컬 단회 실험이며 실사용 Core Web Vitals를 보장하지 않는다.

## 19. SEO 및 내부 링크

신규 4페이지의 고유 H1/title/description, self canonical, Open Graph, BreadcrumbList·WebApplication·실제 질문과 일치하는 FAQPage를 확인했다. 기존 배터리 메타데이터는 유지하면서 ESS 설명·FAQ를 추가했다. 검색량 수치는 작성하지 않았다.

신규 2개 도구와 기존 배터리/ESS·UPS 용량/백업·전력 단위 환산·월간 에너지·에너지 비용·랙·PUE를 실제 경로로 연결했다. 기존 미국 공개 배터리의 추가 관련 링크는 공개 허용 경로만 표시하며, 보호된 preview에서는 해당 모드의 경로를 사용할 수 있다. 미승인 새 도구를 기존 public 추천 목록에 추가하지 않았다.

KR `ESS 저장용량`, US `BESS sizing calculator` 검색에서 기존 배터리 URL을 찾도록 검색 별칭을 추가했다. 도구 ID와 기존 title/description을 변경해 검색 의도를 덮어쓰지 않았다.

## 20. sitemap 및 hreflang

기존 `cat-ups`, slug `ups`를 `UPS / ESS·배터리` / `UPS, Energy Storage & Battery`로 확장했다. UPS의 기존 역할과 카테고리 URL을 유지하고 중복 ESS 카테고리를 만들지 않았다.

실제 KR sitemap은 141개다. public 모드의 통합 sitemap 205개는 unit 검사로 확인했다. 신규 미국 2개는 공개 sitemap·en-US hreflang에 없고, 기존 승인 언어쌍 40개와 US indexable 64경로는 그대로다. raw US 검색 등록은 110개이며 공개 검색에 새 미승인 경로를 넣은 수량이 아니다.

## 21. 미국 공개 게이트

신규 두 미국 경로는 protected-preview fixture 200, public/disabled fixture 404, 기본 실제 앱 모드 404다. 기존 미국 배터리와 PUE는 public fixture 200을 유지했다. allowlist와 Proxy는 변경하지 않았다.

기존 공개 배터리 URL에 ESS 기능을 확장하는 승인과 신규 2개 URL의 공개 승인을 구분했다. 신규 도구의 검토 상태는 PENDING이며 미승인 누적 6개다. 실제 protected-preview 배포·production 배포 또는 보호 우회는 수행하지 않았다. fixture는 실제 `usAccessDecision`에 명시적인 로컬 mode를 전달해 빌드 HTML을 제공한다.

## 22. 최종 inventory

| 항목 | 최종 소스 등록 |
|---|---:|
| 한국 published | 78 |
| 한국 전체(coming-soon 포함) | 79 |
| 미국 라우팅 계산기 | 71 |
| 미국 공개 허용 계산기 | 50 |
| 미국 기존 기술 보류 | 15 |
| 미국 workspace | 4 |
| 신규 미승인 누적 | 6 |
| 신규 계산기 URL | 4 |
| 기존 배터리 URL 확장 | 2 |
| 기존 URL 삭제·변경 | 0 |

미승인은 랙 1개·HVAC 3개·RTE/C-rate 2개다. Migration catalog 71행은 유지했다. 실제 운영 신규 공개 수량이 아니라 소스 등록·로컬 빌드 수량이다.

## 23. 원본 및 복제본 소스 일치 여부

최종 573개 소스/설정 파일의 원본·복제본 SHA 불일치 0. digest:

`582c3bf446d6355533359cba3233c644563c3f9e92cf6f236fdd02572c71f466`

이 digest로 전체 테스트·타입·린트·빌드·브라우저·HTTP·Lighthouse를 검증했다. 원본 소스 변경 후 이전 digest의 성공 결과를 최종 결과로 재사용하지 않았다. 증거 manifest에도 같은 digest를 기록한다.

## 24. 남은 위험 및 미검증 항목

기존 사고 전 두 산출물의 정확한 원문 복구는 이번에도 수행하지 않았다. 현재 내용의 보호·증분 복구 가능성을 검증한 것이다. 역사적 exporter의 출력 순서 의존은 재실행 절차에 반영했다.

착수 시 Phase 2 HVAC 도구 3개의 일부 metaTitle/metaDescription에 이미 물음표 문자열이 존재함을 확인했다. 시작 source digest·해시와 동일한 기존 상태이며 Phase 1·2 보존 범위에 따라 이번 ESS 작업에서 수정하지 않았다. `baseline-observations.json`에 기록했다. 별도 메타데이터 정리가 남아 있다.

중간에 자동 승인 검토 도구의 사용량 제한으로 원본 보호 재검사 명령 1건이 실행되지 않았다. 사용자 재개 후 명령을 정상 실행해 전수 검증을 완료했다. 미실행 명령을 성공으로 기록하지 않았다.

실제 배포·색인·현장 물성·제조사 최종 선정·SOC 보정·수명/충전시간 예측·설치/화재안전 적합성·인증은 미검증이다. 일반 용량/효율/C-rate 결과를 이들 판단으로 확대하지 않는다.

## 25. Git 상태 및 증거 위치

HEAD 동일, Phase 1·2·3 작업은 미커밋 상태다. agent의 Git stage/commit/push, reset/clean/restore, 배포, 환경변수·DNS·광고·분석·Search Console·AdSense 변경은 없다. 기존 사용자 IDE 작업은 건드리지 않았다.

새 증거 경로는 `artifacts/engineering-phase3-final/`이다. `evidence-manifest.json`은 선별 복사한 파일의 SHA·크기와 source digest를 기록한다. 증분 내용 백업과 전체 복구 manifest는 외부 Phase 3 경로에 보존한다. `protection/VERIFICATION-WORKFLOW.md`에 producer 순서·재검증·copy 허용 범위를 기록했다. archived runner는 검토용이며 원본에서 실행하지 않고 외부 복제본 `.safety/phase3` 위치에서 재실행한다.

이번 작업에서 실행한 서버·브라우저·watcher는 정리했다. 사용자 프로세스는 종료하지 않았다.

## 26. Phase 4 착수 가능 여부

Phase 3 구현과 로컬 검증을 완료했다. **이 보고서 제출 후 작업을 중단하고 사용자 검토 및 Phase 4 별도 승인 대기 상태로 전환한다.** Phase 4 계산기 또는 신규 미국 URL 공개에는 착수하지 않는다.
