# Ampory KR & Ampory US — Phase 4 완료 보고서

작성일: 2026-12-04 (Asia/Seoul). 범위: Phase 4A~4G 및 승인된 Phase 4A-1 HVAC 메타데이터 복구.

신규 URL 5개와 기존 US 충전요금 확장 1개를 구현했다. 한국 published 81개, 전체 82개, 미국 라우팅 73개다. 미국 공개 허용 50개는 유지했다. 최종 소스에서 unit 1,778개, 브라우저 145건, HTTP 66건을 통과했다. 배포·commit·push·Phase 5는 수행하지 않았다.

## 1. 착수 HEAD 및 working tree

HEAD는 `a36e7afb4ede1ec39f4bbd883c281da196e99356`이다. Phase 1~3 미커밋 구현이 있는 착수 working tree를 기준으로 작업했다. checkout, reset, clean, restore를 실행하지 않았다. 착수 시 Phase 3의 573개 소스 digest `582c3bf446d6355533359cba3233c644563c3f9e92cf6f236fdd02572c71f466` 및 최종 evidence 66개와 manifest를 검증했다.

## 2. staged / unstaged / untracked 상태

착수 시 staged 0, unstaged 41, untracked 경로 레코드 751,354개였다. 이 untracked 수는 기존 24개 node_modules junction이 있는 과거 산출물 경로의 Git 열거 결과이며, 실제 고유 파일 수나 이번 신규 파일 수가 아니다. agent는 git add를 실행하지 않았다. 최종 상태 기록 시점(2026-12-04 17:17 KST): staged 0, unstaged 42, untracked 경로 레코드 751,509개이며 HEAD는 동일하다. 이후 보고서·증거 정리로 이 경로 수는 늘 수 있다. 최종 기록은 [git-end.json](artifacts/engineering-phase4-final/protection/git-end.json)에 별도로 보관한다.

## 3. Phase 1~3 보존 결과

기존 한국 계산기 78개의 필드 전체를 착수 스냅샷과 비교했다. 승인된 HVAC title·description 외 기존 도구 필드는 유지했다. PUE·서버랙·HVAC·ESS·RTE·C-rate 및 기존 배터리 엔진/UI, release 정책·패키지 등 고정 소스 해시 회귀를 통과했다. 과거 스냅샷 JSON은 수정하지 않았다. HVAC 예외는 두 메타데이터 표현식만 바뀌었음을 전용 검사로 검증한다.

Phase 1 화면 24건, Phase 2 화면 36건, Phase 3 화면 36건을 최종 빌드에서 다시 검사했다.

## 4. 독립 테스트 환경 재검증

기존 `C:/Users/ksal3/flutter-test/electric-phase2-safety-20261204/test`를 재사용했다. 자체 node_modules·실제 테스트 파일·빌드·캐시를 가진 복제본이며 root `.git`은 없다. 실제 Vitest worker에서 cwd, test path, module resolve/realpath를 확인했다. write-path 감사 391개 호출과 복제본의 junction 24개를 검사했고 원본으로 향하는 위험 쓰기/하위 프로세스 경로는 없었다.

실제 exporter 3개 검사가 복제본 산출물을 생성했으며 원본의 해당 파일 SHA와 mtime은 착수 manifest와 같았다. 이번 exporter 실행 직전 복제본 파일 SHA는 별도 확보하지 않았으므로, 복제본의 이전 SHA를 추정하지 않는다. 실제 결과·mtime·경로와 원본 보존 검증을 근거로 삼았다. 원본에서 전체 테스트·빌드·E2E·Lighthouse는 실행하지 않았다.

## 5. 디스크 가용 공간 및 증분 백업

착수 가용 공간은 8,905,465,856 bytes(약 8.91 GB)였다. 기존 backup 및 Phase 3 증분을 덮어쓰지 않고 `phase4-20261204/delta`에 변경·신규 122개 파일의 실제 내용 9,533,511 bytes를 저장했다.

결합 복구 매핑은 정규 파일 128,264개, 총 15,509,923,602 bytes이며 전 파일의 실제 백업 내용과 SHA를 검증했다. 기존 junction 24개는 별도 기록했다. node_modules나 전체 복제본을 추가 복사하지 않았다. 최종 검증 집계 시 가용 공간은 약 7.57 GB였다. 백업·보호 증거는 [protection](artifacts/engineering-phase4-final/protection/) 및 외부 `phase4-20261204`에 있다.

## 6. 기존 산출물 보호 결과

최종 보호 비교 **통과**. 원본 128,264개 중 승인된 기존 소스 41개를 제외한 128,223개의 내용·mtime 변화 0, 삭제 0, 예상 밖 생성 0이다. 기존 보고서·과거 artifacts의 내용·mtime 변화도 0이다. [original-protection.json](artifacts/engineering-phase4-final/protection/original-protection.json)에 최종 결과를 기록한다.

착수 격리 검사 직후 전체 원본 비교에서는 내용·mtime·삭제·신규 생성 차이가 모두 0이었다. 최종 비교에서는 승인된 소스 41개 수정, 소스 15개 생성, 이번 보고서와 `artifacts/engineering-phase4-final/`만 변경/생성 허용 대상으로 분리한다. 기존 보고서·과거 artifacts·원본 exporter 결과를 역동기화하지 않았다. 원본 watcher도 별도로 유지했다.

## 7. HVAC 메타데이터 확인 및 수정 결과

터미널 표시 문제와 실제 손상을 구분했다. 원본 UTF-8 왕복 일치, JSON 직렬화, 실제 DOM·빌드 HTML에서 동일한 ASCII `0x3F` 문자열을 확인했다. 각 title에 물음표 9개, 각 description에 22개가 있었고 U+FFFD 대체문자는 없었다. 정상 FAQ의 질문 문장부호는 보존했다.

수정은 `lib/data/hvac-tools.ts`의 아래 두 표현식뿐이다.

```text
전: c.ko + " |".replace(" |", " ? ????????")
후: c.ko + ' — 공식·단위·예제'

전: c.introKo + " ?? ??? ??? ???? ?? ??? ?????."
후: c.introKo + ' 입력 단위와 경계를 확인하고 계산 예제를 비교하세요.'
```

| 계산기 | 수정 전 title의 접미사 | 수정 후 title |
|---|---|---|
| 냉동톤 RT·kW 변환 | ` ? ????????` | 냉동톤 RT·kW 변환 계산기 — 공식·단위·예제 |
| 냉동기 COP | ` ? ????????` | 냉동기 COP 계산기 — 공식·단위·예제 |
| 냉각수 유량 | ` ? ????????` | 냉각수 유량 계산기 — 공식·단위·예제 |

세 페이지의 실제 HTML·DOM title, description, OG title·description에서 복구를 확인했다. H1·canonical·URL·공식·엔진은 유지했다. 검색 발견과 카테고리 표시도 확인했다. 다른 도구의 메타데이터는 읽기 전용 검사만 했으며 연속 물음표/대체문자 이상 목록은 비어 있었다.

전체 수정 전후 문자열·UTF-8 hex·JSON은 [hvac-byte-before.json](artifacts/engineering-phase4-final/hvac-byte-before.json), [hvac-byte-after.json](artifacts/engineering-phase4-final/hvac-byte-after.json), 실제 HTML/DOM은 `hvac-before-*.html`, `hvac-final-*.html`, [browser-baseline-final.json](artifacts/engineering-phase4-final/browser-baseline-final.json)에 있다. EV 개발 전 메타데이터 복구만 별도 빌드·DOM 검증한 후 다음 단계로 진행했다.

## 8. 개발 전 기준 테스트

지정된 순서인 browser expectations → worked example → US5 deliverables → US6 deliverables → 전체 Vitest → TypeScript → ESLint → Production build를 유지했다. 기준 unit 1,743개와 나머지 검사 모두 통과했다. producer 의존 관계는 바꾸지 않았다. 실제 content CSV producer는 `phase-us5-deliverables.test.ts`이며 content-completeness 검사는 읽기 전용이다.

## 9. 신규 계산기 및 URL

| 지역 | 신규 URL |
|---|---|
| KR | `/tools/facility/ev-charging-time` |
| KR | `/tools/facility/ev-charging-cost` |
| KR | `/tools/facility/ev-charger-amperage` |
| US | `/us/tools/facility/ev-charging-time` |
| US | `/us/tools/facility/ev-charger-amperage` |

기존 facility 도메인을 유지했다. URL 삭제·변경 및 충전요금 중복 US URL 생성은 없다. Phase 1~4 누적 신규 URL은 18개다.

## 10. 기존 미국 충전요금 기능 확장

기존 `/us/tools/facility/ev-charging-cost`의 월간 비용 모드를 기본으로 유지했다. 별도 상태를 갖는 Charging session cost 모드를 추가했다. 실제 과금량/용량·SOC 추정, 에너지제/추가 시간요금/시간제만, 세션 기본요금, 선택적 월간 횟수를 지원한다. 모드 전환 시 이전 모드 결과를 제거한다.

## 11. 기존 계산 계약 및 SEO 보존

기존 engine와 `us-f12-search-demand.tsx` UI 파일은 그대로다. URL, H1 `EV Charging Cost Calculator`, canonical, 기존 title·description·OG, 즐겨찾기 ID `us-tool-ev-charging-cost`와 기존 카테고리 identity를 보존했다. 개발 전후 브라우저 캡처의 기본 입력·기본 결과·월간 결과·SEO가 일치했다.

기본 계약: 75 kWh, SOC 20→80%, 효율 90%, $0.16/kWh, AC 7.2 kW → 저장 45 kWh, grid 50 kWh, $8, 6.944444444 h. 월 8회는 400 kWh·$64. 기존 API의 세션 fee $1·8회는 월 $72이면서 세션 `chargingCostUsd`는 $8인 계약도 유지한다. 새 세션 모드의 합계 계산과 구분한다. 기존 페이지를 교체하지 않고 세션 설명·FAQ·구조화 데이터를 보충했다.

KR 충전요금 신설에 맞춰 기존 US 페이지와의 직접 지역 전환을 연결했다. hreflang 승인 목록은 늘리지 않았다.

## 12. 변경 파일 목록

Phase 4 착수 상태 대비 기존 소스 41개 수정, 신규 소스 15개다. 이외 이번 보고서와 신규 증거 폴더만 생성한다. 전체 목록과 SHA 연결은 [source-changes.json](artifacts/engineering-phase4-final/source-changes.json), [source-parity-final.json](artifacts/engineering-phase4-final/protection/source-parity-final.json)에 있다.

신규 소스:

- `app/(kr)/tools/facility/ev-charger-amperage/page.tsx`
- `app/(kr)/tools/facility/ev-charging-cost/page.tsx`
- `app/(kr)/tools/facility/ev-charging-time/page.tsx`
- `app/us/tools/facility/ev-charger-amperage/page.tsx`
- `app/us/tools/facility/ev-charging-time/page.tsx`
- `components/calculators/ev-charging-calculator.tsx`
- `components/calculators/ev-charging-page.tsx`
- `components/calculators/ev-cost-modes.tsx`
- `lib/calculations/engineering-ev-baseline.json`
- `lib/calculations/engineering-ev-charging.test.ts`
- `lib/calculations/engineering-ev-charging.ts`
- `lib/calculations/engineering-ev-integration.test.ts`
- `lib/calculations/engineering-ev-metadata.test.ts`
- `lib/data/ev-charging-tools.ts`
- `lib/us/content/ev-charging.ts`

수정 소스:

- `app/us/tools/facility/ev-charging-cost/page.tsx`
- `lib/calculations/engineering-data-center-integration.test.ts`
- `lib/calculations/engineering-energy-storage-integration.test.ts`
- `lib/calculations/engineering-hvac-integration.test.ts`
- `lib/calculations/engines.test.ts`
- `lib/calculations/phase-us1-architecture.test.ts`
- `lib/calculations/phase-us2-group-a.test.ts`
- `lib/calculations/phase-us3-acceptance.test.ts`
- `lib/calculations/phase-us4-acceptance.test.ts`
- `lib/calculations/phase-us5-acceptance.test.ts`
- `lib/calculations/phase-us5-browser-expectations.test.ts`
- `lib/calculations/phase-us5-content-completeness.test.ts`
- `lib/calculations/phase-us5-deliverables.test.ts`
- `lib/calculations/phase-us5-final-closure.test.ts`
- `lib/calculations/phase-us5-worked-example.test.ts`
- `lib/calculations/phase-us6-deliverables.test.ts`
- `lib/calculations/phase-us6-final-closure.test.ts`
- `lib/calculations/phase-us6-route-inventory.test.ts`
- `lib/calculations/phase-us7-search.test.ts`
- `lib/calculations/phase-us9-release.test.ts`
- `lib/calculations/phase3b1-examples.test.ts`
- `lib/calculations/phase3d2-disclosure.test.ts`
- `lib/calculations/phase4-impedance.test.ts`
- `lib/data/calculator-guides.ts`
- `lib/data/categories.ts`
- `lib/data/formulas.ts`
- `lib/data/hvac-tools.ts`
- `lib/data/standard-basis.ts`
- `lib/data/tools.ts`
- `lib/region/switch-targets.server.ts`
- `lib/region/switch.ts`
- `lib/rss.test.ts`
- `lib/us/calculator-catalog.ts`
- `lib/us/content/registry.ts`
- `lib/us/home/catalog.ts`
- `lib/us/search-aliases.ts`
- `lib/us/sources/formula-review.ts`
- `lib/us/us-calculator-path.ts`
- `lib/us/us-routable-slugs.ts`
- `lib/us/verification/browser-independent-expectations.ts`
- `lib/us/verification/us12g0-completion-sitemap.test.ts`

기존 회귀 검사 변경은 실제 등록·sitemap·search 수량 조정과 승인된 HVAC 메타데이터의 좁은 예외에 한정했다. migration catalog 71개는 유지했다. HEAD 대비 Git diff에는 이전 Phase 1~3 작업도 함께 있으므로 위 목록과 구분해야 한다.

## 13. 공통 계산 엔진

`engineering-ev-charging.ts` 순수 모듈을 양국 UI가 공유한다. `calculateEvTime`, `calculateEvSessionCost`, `calculateEvAmperage`를 분리했다. 기존 storage의 엄격한 숫자/단위 함수를 재사용하며 기존 엔진을 변경하지 않았다.

내부 단위는 kWh, kW, h, V, A이다. SOC·효율 백분율은 명시적으로 비율로 변환하고 PF는 0 초과 1 이하로 받는다. 빈칸·음수·잘못된 숫자 문법, 비유한 값, subnormal 및 입력/중간 연산의 overflow·underflow를 검사한다. 내부 계산은 반올림하지 않는다. 월간 횟수는 안전 정수 범위의 0 이상 정수다.

## 14. 공식 및 독립 수치 검증

구현 전 엔진 호출 없이 확장한 산술 기대값을 외부 `independent-expectations.json`에 기록했다. 아래 값과 unit 검사 기대값은 엔진 출력에서 복사하지 않았다. 무료/0/오류 경계도 별도 검사했다.

| 사례 | 독립 기대값 |
|---|---|
| 60 kWh·SOC 20→80·7 kW·90% | 저장 36, 공급 40, 손실 4 kWh; 배터리 6.3 kW; 5.714285714 h |
| 75 kWh·10→80·11/차량 7.4 kW·90% | 저장 52.5 kWh; 배터리 6.66 kW; 7.882882883 h |
| 80 kWh·20→80·DC 150/차량 100 kW·95% | 저장 48 kWh; 배터리 95 kW; 0.505263158 h = 30.315789474 min |
| 저장 48 kWh·배터리 평균 60 kW | 0.8 h = 48 min |
| 실제 40 kWh × 300원 | 12,000원 |
| 60 kWh·20→80·90%·350원 | 과금 40 kWh, 14,000원 |
| 40 kWh·350원 + 1,000원 + 30 min·50원 | 16,500원 |
| 40 kWh·$0.35 + $1 + 30 min·$0.10 | $18 |
| 세션 $18·월 8회 | $144 |
| 단가 0·추가요금 없음 | 0 |
| 단상 7 kW·220 V·PF 1 | 31.818181818 A |
| 단상 7.2 kW·240 V·PF 1 | 30 A |
| 3상 11 kW·380 V·PF 1 | 16.712770950 A |
| 3상 22 kW·400 V·PF 0.95 | 33.425541900 A |
| 출력 7 kW·90%·단상 220 V·PF 1 | 입력 7.777777778 kW, 35.353535354 A |
| DC 150 kW·실제 400 V | 375 A |
| DC 150 kW·실제 800 V | 187.5 A |
| 단상 240 V·32 A·PF 1 역산 | 7.68 kW |

승인서의 기대값을 정정할 오류는 없었다. 부동소수점 연산 순서에 따른 미세 차이는 독립 기대값 대비 허용오차로 비교했다. US worked-example exporter는 신규 두 계산기에 실제 새 엔진을 호출하며 기존 US 비용 엔진도 그대로 호출한다. 기대값과 실제 결과는 [independent-expectations.json](artifacts/engineering-phase4-final/protection/independent-expectations.json), [numerical-results.json](artifacts/engineering-phase4-final/numerical-results.json)에 구분했다.

## 15. AC/DC 및 과금 경계

충전시간은 `ΔE=C×ΔSOC`, 같은 AC/AC 또는 DC/DC 경계에서 `min(Pcharger,Pvehicle)`, `Pbattery=Peffective×η`, `t=ΔE/Pbattery`를 쓴다. 차량 전력 미입력 시 충전기 전력 사용 가능 가정을 표시한다. 평균전력 모드는 배터리측 값에 효율을 다시 곱하지 않는다. 평균전력만으로 알 수 없는 공급 에너지·손실은 null/알 수 없음으로 표시한다.

비용은 실제 과금량을 직접 쓰거나 `Ebilled=ΔE/ηbilling-to-battery`로 추정한다. DC 출력 계량에 AC 입력 손실을 자동 추가하지 않는다. 시간제만 모드는 에너지 요금을 제외한다. 시간과 시간 단가의 min/h 전환을 각각 정규화하고 세션 전체 합계에 월간 횟수를 곱한다.

전류는 AC 단상 `1000P/(V×PF)`, 평형 3상 `1000P/(√3×VLL×PF)`, DC `1000P/V`다. 변환 후 출력만 주어진 AC 경우에 효율로 한 번 나누며, 입력전력을 알면 효율을 적용하지 않는다. DC는 PF와 AC 효율을 적용하지 않는다. AC/DC 전환 시 전력·전류를 지우며 DC 전압은 빈칸에서 실제 값을 입력하게 한다.

## 16. 기술자료 및 적용 한계

확인일은 모두 2026-12-04다. 정확한 판본·발행일·확인 범위는 [sources.json](artifacts/engineering-phase4-final/protection/sources.json)에 기록했다.

| 공식 자료 | 확인한 범위와 한계 |
|---|---|
| [DOE AFDC](https://afdc.energy.gov/fuels/electricity-stations), 발행일 미표시 | AC Level 1/2·DC Fast Charging 용어, 장비·차량 조건; 고정 효율/출력 추정 안 함 |
| [ENERGY STAR EV Chargers](https://www.energystar.gov/products/ev_chargers), 발행일 미표시 | 충전기 개요; 실제 효율 통계·요금 채택 안 함 |
| [SAE J1772_202401](https://saemobilus.sae.org/standards/j1772_202401-sae-electric-vehicle-plug-hybrid-electric-vehicle-conductive-charge-coupler), 2024-01-01 | 공개 coupler 적용 범위; 전문 전체 검증 아님 |
| [SAE J3400_202409](https://saemobilus.sae.org/standards/j3400_202409-north-american-charging-system-nacs-electric-vehicles), 2024-09-30 | AC 단상/DC coupler 공개 범위; 차량 수용전력·설치 정격과 구분 |
| [IEC 61851-1:2017](https://webstore.iec.ch/en/publication/33644), ed.3, 2017-02-07, COR1:2023 | 공개 conductive charging 개요; 전체 조항/인증 구현 아님 |
| [IEC 62196-1:2025](https://webstore.iec.ch/en/publication/86313), ed.5, 2025-11-25 | 공개 플러그·커넥터 범위; 설치 적합성 인증 아님 |
| [NFPA 70 NEC 2026](https://www.nfpa.org/codes-and-standards/nfpa-70-standard-development/70) | 발행판의 공개 listing. Article 625 전체 조항·지역 채택판·예외 미검증. TIA 제안은 최종 채택 조항으로 취급 안 함 |
| [KEC 공고 2025-227](https://kec.kea.kr/sub_tech/regulation_all.php?b_name=report2&mode=view&number=2454&page=1), 공고 2026-01-05 / 목록 2026-01-06 | 241.17.3 디지털 제어·241.17.5 지하 안전 관련 개정 공개 요약. 시행·기존 허가 경과조치와 전체 통합 조항은 실제 프로젝트에서 별도 확인 |
| [환경부 충전요금 안내](https://ev.or.kr/nportal/evcarInfo/initEvcarChargePriceV2.do) | 공식 동적 경로 확인. 직접 본문 추출/실시간 금액 채택 없음 |
| [KEPCO 안내](https://home.kepco.co.kr/kepco/front/html/CY/D/C/CYDCHP00203.html) | 직접 가져오기 불가, 검색 개요 확인 범위. 구체 요금·조항 검증 주장 없음 |
| [Hyundai AU MY2026 IONIQ 5 사양](https://www.hyundai.com/content/dam/hyundai/au/en/models/ioniq5/docs/2026-IONIQ-5-Specification-Sheet.pdf), 발행일 미표시 | 해당 모델·충전기·온도·보조부하 조건의 사례. 차량별 곡선이나 공칭 400/800 V의 실제 충전전압 보장으로 일반화 안 함 |

계산 전류로 차단기·전선·콘센트·누전보호·접지/본딩·충전기 허용전류·분전반 여유·부하관리·계통연계 적합성을 확정하지 않는다. 125%를 국가 공통으로 적용하지 않는다.

## 17. 국가별 현지화

KR는 완속/급속충전·배터리 잔량·충전효율·원/kWh, US는 SOC·Usable Battery Capacity·Onboard Charger·AC/DC Fast Charging·Electricity Rate·Session Fee·$/kWh 용어를 썼다. 충전 명칭에 고정 전력을 대응시키지 않았다.

한국 전압 예시는 단상 220 V/3상 380 V, 미국은 단상 120/208/240 V와 3상 208/480 V이며 직접 입력도 가능하다. DC는 실제 전압 직접 입력이 기본이다. 국가별 통화를 고정하고 환율·실시간 요금을 제공하지 않는다. 예제 요금은 가상 값임을 표시한다. 기존 디자인과 6자리 수치 표시·작은/큰 값 지수 표기를 재사용한다. 통화는 KRW 원 단위, USD 소수 둘째 자리에서 표시 반올림하며 극소/극대 금액은 지수 표기로 보존한다.

## 18. 전체 unit test

최종 unit **1,778/1,778 통과**, 실패 0. 기준 1,743개 대비 35개 증가했다. 독립 수치 예제, 같은 SOC, 무부하 0 A/0 kW, 무료 충전, 차량/충전기 제한, 실제/추정 과금량, 시간제 분리, 역산, 단위, 잘못된 숫자, overflow/underflow, 기존 계약·ID·게이트·메타데이터 회귀를 포함한다. [final-tests.json](artifacts/engineering-phase4-final/final-tests.json)에 실제 결과를 보관한다.

## 19. TypeScript · ESLint · Build

최종 TypeScript·ESLint·Production build 모두 exit 0. 최종 빌드는 `next build --webpack`, 약 190.6초, 생성 대상 279개, build ID `dBN7ldUac1Ys2Vmbn-DnV`다. [final-checks.json](artifacts/engineering-phase4-final/final-checks.json)에 지정 순서와 종료 코드가 있다.

이전 후보 빌드에서 Webpack WasmHash 오류가 발생했다. 복제본 `.next/cache/webpack`만 `.safety/phase4/webpack-cache-failed`로 보존 이동한 뒤 cold-cache build를 통과했다. 원본 캐시·node_modules·설정은 변경하지 않았다. 이후 지역 전환을 보완한 **최종 digest에서 전체 검사와 build를 다시 통과**했으며 이전 후보 성공을 최종 성공으로 재사용하지 않았다. 실패·복구 로그는 `candidate-wasmhash-build.log`, `candidate-cold-build.log`에 구분했다.

## 20. 브라우저 및 HTTP 검사

최종 브라우저 **145건 통과**: EV 신규/확장 6페이지 × 320/375/390/768/1280/1440px = 36건, Phase 1 24건, Phase 2 36건, Phase 3 36건, 기존 KR 7건, 기존 US 6건이다. pageerror 0, 계산 동작에서 비GET 전송 0. 복사·공유 링크·즐겨찾기, 오류 포커스·label·aria-live·키보드, 200% 확대, 작은/긴 숫자, 가로 넘침을 검사했다. 390px 화면을 시각적으로도 확인했다.

HTTP **66건 통과**: pending 누적 8경로의 preview/public/disabled/default, 기존 공개 3경로, KR 회귀 18경로, 기술 보류, 새 US EV 카테고리의 세 모드, 실제 sitemap·robots를 포함한다. 실제 robots는 기존 `/favorites`, `/settings` 제외 및 sitemap 안내를 유지한다. US 차단은 robots에 임의 새 규칙을 넣는 방식이 아니라 기존 접근 게이트·noindex·sitemap 정책으로 검증했다.

실제 protected-preview 배포는 수행하지 않았다. loopback의 순수 gate fixture 200은 실서비스 공개 승인이 아니다. public build의 검색·hreflang·sitemap projection은 최종 unit 검사로 확인했다.

## 21. Lighthouse

Lighthouse 13.7.0, 독립 Chrome profile, 모바일 390×844, 같은 광고·분석 차단 조건으로 단독 측정했다. 테스트·빌드·다른 브라우저 검사와 겹치지 않았다.

| 페이지 | Performance | Accessibility | SEO | LCP ms | CLS | TBT ms |
|---|---:|---:|---:|---:|---:|---:|
| US 기존 충전요금 | 98 | 100 | 66 | 1812 | 0 | 93 |
| KR 기존 COP | 89 | 100 | 100 | 3009 | 0 | 36 |
| KR 충전시간 | 100 | 100 | 100 | 1535 | 0 | 55 |
| KR 충전요금 | 100 | 100 | 100 | 1533 | 0 | 46 |
| KR 충전기 전류 | 87 | 100 | 100 | 3167 | 0 | 41.5 |
| US 충전시간 | 98 | 100 | 66 | 1670 | 0 | 99 |
| US 충전기 전류 | 98 | 100 | 66 | 1673 | 0 | 133 |

기준 US 충전요금은 99/100/66, KR COP는 89/100/100이었다. US SEO 실패 항목은 `is-crawlable`이며 의도된 noindex 때문이다. 공개 배포의 SEO 점수로 해석하지 않는다. KR 전류 페이지 LCP 3.17초는 이번 로컬 단회 측정값으로 성능 보장을 뜻하지 않으며 개선 여지는 남는다. 원시 결과와 요약은 `final-lh-*.json`, [final-lighthouse-summary.json](artifacts/engineering-phase4-final/final-lighthouse-summary.json)에 있다.

## 22. SEO 및 내부 링크

신규 페이지의 고유 H1·title·description, self canonical, OG title/description, BreadcrumbList·WebApplication, 표시 FAQ와 같은 FAQPage를 최종 DOM에서 검사했다. 한국 `전기차 충전` / 미국 `EV Charging` 카테고리를 등록했다. 기존 US 비용 카테고리 identity는 유지했다.

EV 시간·비용·전류와 기존 단상·3상·전력 환산·에너지/비용·전압강하·전선/차단기·배터리·RTE·C-rate 중 실제 존재하는 경로를 연결했다. US 공개 설명에는 공개 허용 링크만 표시하며 미승인 도구를 추천하지 않는다. 설치 적합성 보증으로 해석하지 않도록 설명했다. 실제 검색량 수치는 작성하지 않았다.

## 23. sitemap 및 hreflang

| 지표 | 착수 | 최종 |
|---|---:|---:|
| KR sitemap | 141 | 145 |
| public 통합 sitemap | 205 | 209 |
| US indexable | 64 | 64 |
| 승인 hreflang 쌍 | 40 | 40 |
| raw US search index | 110 | 113 |
| 기존 KR migration catalog | 71 | 71 |

KR는 도구 3개·카테고리 1개가 늘었다. 실제 기본 모드 build의 sitemap XML 145개와 신규 KR 포함/신규 US 제외를 HTTP로 확인했다. public projection 209개는 최종 unit 검사를 통과했다. 신규 US 두 경로와 새 US EV 카테고리는 공개 sitemap·hreflang에서 제외했다. 기존 US 비용과 새 KR 비용의 hreflang 쌍도 별도 승인 없이 추가하지 않았다.

## 24. 미국 공개 게이트

공개 허용 계산기 50, 기존 기술 보류 15, workspace 4를 유지한다. 신규 US EV 두 계산기는 formula review `PENDING`이며 누적 미승인 8개다. public/disabled에서 신규 경로는 404·noindex, protected-preview fixture에서만 200을 확인했다. 공개 홈·검색·추천 목록에서 미승인 경로를 제외했다. 기존 공개 비용 페이지는 공개 허용 상태를 유지한다. allowlist, 환경변수, DNS, 광고·분석 설정을 변경하지 않았다.

## 25. 최종 inventory

| 항목 | 최종 |
|---|---:|
| KR published / 전체 등록 | 81 / 82 |
| US 라우팅 계산기 | 73 |
| US 공개 / 기술 보류 / workspace | 50 / 15 / 4 |
| US 신규 미승인 누적 | 8 |
| 이번 신규 URL / 기존 확장 | 5 / 1 |
| 기존 URL 삭제·변경 | 0 |
| Phase 1~4 누적 신규 URL | 18 |

실측 근거는 [final-inventory.json](artifacts/engineering-phase4-final/final-inventory.json)에 있다.

## 26. 원본 및 복제본 소스 일치 여부

소스·설정 **588개**, 불일치 **0개**. 최종 digest는 다음과 같다.

```text
594ceb4026679526fbf28d57de077bcc884859e95004ca493702cb68a7c311a2
```

이 digest에서 exporter 순서·전체 unit·type·lint·build·브라우저·HTTP·Lighthouse를 완료했다. [final-verification.json](artifacts/engineering-phase4-final/final-verification.json), source parity, evidence manifest에 연결했다. `git diff --check`도 통과했다. Git의 LF→CRLF 안내는 출력됐지만 실제 whitespace 오류는 없었다.

## 27. 남은 위험 및 미검증 항목

- 실제 배포·보호 preview 인증·라이브 공개 SEO/게이트는 미검증이다. 이번 작업은 독립 로컬 검증이며 배포는 승인 범위가 아니다.
- 차량별 충전곡선, taper·온도·BMS·열화·출력 공유 모델을 만들지 않았다. 정격전력 결과는 일정 전력 가정이다.
- 예제 효율·요금은 사용자 입력 예시다. 실시간 요금·회원/로밍·주차/유휴·세금/할인·누진·사업자 청구 반올림·환율은 자동 반영하지 않는다.
- 전문 표준 전체·지역 채택 NEC·KEC 프로젝트 적용·예외·제조사 설치 적합성은 별도 검토가 필요하다. 자동 차단기·전선 선정은 없다.
- Webpack incremental cache 오류의 재발 가능성은 남는다. 이번 오류의 캐시와 로그는 외부 복제본에 보존했고 최종 소스 빌드는 통과했다.
- Lighthouse는 로컬 단회 측정이며 KR 전류 페이지 LCP 개선 여지가 있다.

## 28. Git 상태

agent가 실행한 변경 명령은 승인된 소스 편집 및 신규 보고서/evidence 생성뿐이다. git add, commit, push, reset, clean, restore, checkout을 실행하지 않았다. 사용자의 IDE staging을 변경하지 않았다. 최종 staged/unstaged/untracked 및 HEAD는 `protection/git-end.json`에 기록한다. 기존 보고서와 artifacts를 덮어쓰지 않았다.

## 29. Phase 5 착수 가능 여부

Phase 4 구현과 검증 결과를 제출한다. Phase 5 및 미국 신규 계산기 공개는 사용자 검토와 별도 승인이 필요하다. Phase 5에 착수하지 않고 여기서 작업을 종료한다.
