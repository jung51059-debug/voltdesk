# Ampory KR & Ampory US — Phase 5 개발·검증 보고서

작성일: 2026-12-05 (Asia/Seoul). Phase 5A~5E를 완료했다. 단위 테스트 1,949개, 브라우저 157개, HTTP 72개 및 타입·lint·Production build 검증을 통과했다. 실제 운영 공개·배포 수량과 로컬 등록 수량은 구분한다. 정본 증거는 [engineering-phase5-final](artifacts/engineering-phase5-final/final-verification.json)에 있다.

## 1. 착수 HEAD 및 working tree

HEAD `a36e7afb4ede1ec39f4bbd883c281da196e99356`, Phase 1~4 미커밋 working tree를 기준으로 시작했다. Phase 4 소스 588개 digest `594ceb4026679526fbf28d57de077bcc884859e95004ca493702cb68a7c311a2`와 보고서·최종 evidence manifest를 검증했다. git add/reset/clean/restore/checkout/commit/push는 실행하지 않았다.

착수 inventory는 KR published 81/전체 82, US 라우팅 73·공개 허용 50·기술 보류 15·workspace 4·신규 미승인 8, KR sitemap 145, 승인 hreflang 40쌍, raw US 검색 113, migration catalog 71이었다. 기존 public projection 209·US indexable 64는 기준 검사에 포함했다.

## 2. 디스크 용량 감사

정규 파일 450,884개 항목을 읽기 전용으로 조사하고 reparse point 878개는 따라가지 않고 별도 기록했다. 원본·백업·복제본에 실제 저장된 파일은 각각 집계하되 junction으로 연결된 대상을 별칭마다 중복 집계하지 않았다. 감사 오류는 0건이었다. 다음은 착수 감사의 논리적 bytes다.

| 경로/범위 | bytes |
|---|---:|
| 원본 프로젝트 전체 | 18,959,186,205 |
| 원본 artifacts | 14,980,678,251 |
| 원본 .git | 2,371,456,561 |
| 기존 전체 backup | 15,490,860,075 |
| 독립 test 복제본 전체 | 16,727,881,379 |
| test/artifacts | 14,944,726,397 |
| 원본 node_modules | 538,191,322 |
| test/node_modules | 538,192,260 |
| 원본 .next | 394,354,309 |
| test/.next | 422,403,246 |
| test/.safety 전체 | 813,956,128 |

착수 가용 공간은 **12,412,440,576 bytes**였다. 증분 80MB·빌드 3GB·임시 QA 500MB를 보수적으로 예약해도 약 8.83GB가 남아 5GB 중단 기준을 충족했다. 기존 파일을 삭제하여 공간을 확보하지 않았다. 자세한 하위 폴더는 `capacity-audit.json`, 판단 근거는 `capacity-plan.json`에 있다. 표의 부모·자식 용량은 서로 포함 관계이므로 단순 합산하지 않는다.

## 3. 대용량 폴더 및 정리 후보

기존 보호 base는 `C:/Users/ksal3/flutter-test/electric-phase2-safety-20261204`이다. 아래 경로는 **정리 후보이며 삭제 승인 대상**이다. 값은 착수 감사 기준이고 cache는 후속 빌드로 달라질 수 있다.

| 정확한 경로 | bytes | 의존성/분류 |
|---|---:|---|
| `C:/Users/ksal3/flutter-test/electric/.next/cache/webpack` | 316,856,207 | 원본 재빌드용 cache. Phase 5에서는 원본 build 미실행 |
| `<base>/test/.next/cache/webpack` | 336,283,309 | 검증 복제본 재빌드 cache |
| `<base>/test/.safety/webpack-cache-failed` | 338,370,475 | 과거 실패 cache 보존. 오류 기록과 실제 cache를 구분 |
| `<base>/test/.safety/phase4/webpack-cache-failed` | 371,319,385 | Phase 4 실패 cache 보존 |
| `<base>/test/.safety/chrome-profile` | 10,886,438 | 과거 QA profile; 재실행 시 재생성 가능 |
| `<base>/test/.safety/chrome-profile-final` | 11,247,274 | 위와 같음 |
| `<base>/test/.safety/phase3/chrome-baseline` | 11,210,444 | 위와 같음 |
| `<base>/test/.safety/phase3/chrome-final` | 11,162,705 | 위와 같음 |
| `<base>/test/.safety/phase4/chrome-baseline` | 10,888,039 | 위와 같음 |
| `<base>/test/.safety/phase4/chrome-final` | 11,300,553 | 위와 같음 |

원본 artifacts와 backup은 역사적 증거/복구 대상이다. test/artifacts에도 테스트가 읽는 경로 18개가 확인돼 전체를 무조건 삭제 가능한 중복 폴더로 분류하지 않았다. 코드·필수 fixture·역사적 증거·재생성 가능한 cache를 구분한 `cleanup-candidates.json`에 경로별 의존성을 기록했다.

Git에서 약 75만 untracked 경로가 보이는 주요 원인은 과거 artifacts의 node_modules junction **24개**가 같은 원본 node_modules를 가리키기 때문이다. 이는 고유 소스 파일 75만 개나 node_modules 24벌의 실제 저장 용량을 의미하지 않는다. 이번 Git 감사는 불필요한 75MB 전체 경로 재출력을 피하고 normal status와 실제 source untracked 목록을 기록했다.

## 4. 정리 시 예상 확보 공간

위 10개 비중첩 후보의 착수 계측 합계는 **1,429,524,829 bytes(약 1.43GB)**다. 실제 기존 파일 삭제는 별도 사용자 승인 후에만 가능하며 이번에는 **0 bytes 삭제**했다. test/artifacts 14.94GB는 전체 삭제 승인 후보가 아니라 fixture 의존성과 역사적 증거를 검토할 대용량 범위다. 이 값을 즉시 확보 가능한 공간에 더하지 않는다.

## 5. 증분 백업 용량

기존 backup·Phase 3·Phase 4 복구 매핑을 재사용했다. `<base>/phase5-20261204/delta`에 Phase 4 이후 변경/신규 **199개 파일의 실제 내용 18,087,348 bytes**만 추가했다. 정규 파일 **128,422개**, 총 **15,527,544,033 bytes**의 결합 복구 매핑을 실제 내용과 SHA로 검증했고 불일치는 0건이었다. 전체 백업·node_modules·과거 artifacts를 새로 복제하지 않았다. manifest 자체의 메타데이터 용량과 실제 증분 내용 용량은 구분한다.

용량 감사와 보호 manifest의 범위는 다르다. 보호 manifest는 기존 절차에 따라 `.git`, `.next` 계열 캐시, `.vercel`, `.aws`, `.codex`, `.agents`, 루트 `.env*`를 제외한다. 일반 node_modules 파일과 기존 보고서·artifacts는 보호 대상이며 junction은 실제 복구 대상과 분리해 기록했다.

## 6. 독립 테스트 보호 검증

기존 독립 복제본 하나를 재사용했다. 실제 Vitest fork worker에서 cwd·테스트 파일·module resolve/realpath·동기/비동기 쓰기 위치를 확인했다. write-path 감사 391개 호출, 복제본 junction 24개, 위험한 원본 경로/하위 프로세스 0건을 확인했다.

실제 US7/US12D exporter 3개 검사를 실행하고 원본·복제본의 실행 전후 SHA와 mtime을 모두 기록했다. 복제본 파일은 테스트 시간 안에 쓰였고 원본 파일은 그대로였다. 격리 검사 후 원본 128,422개 파일의 내용·mtime·삭제·예상 밖 생성 차이는 전부 0이었다. 원본에서 전체 테스트·build·E2E·Lighthouse는 실행하지 않았다.

## 7. 개발 전 기준 테스트

지정한 producer 순서(browser expectations → worked example → US5 deliverables → US6 deliverables) 후 전체 Vitest 1,778개·TypeScript·ESLint·Production build를 통과했다.

첫 lint 시도는 복제본에만 남은 과거 `.safety` 보조 CJS를 원본 소스와 함께 검사해 실패했다. 원본 source-sync 계약의 모든 코드 파일을 명시적으로 수집하고 **기존 프로젝트 규칙과 ignore 설정 그대로** 검사했다. 기준 소스 588개 중 코드 562개를 대조했으며 오류·경고 0건이다. ignore 대상 목록도 기록했고 규칙을 완화하지 않았다.

첫 기준 build는 native 메모리 할당 실패로 종료됐다. 원본 전체 해시 비교 종료 후 동일 설정으로 단독 재시도하여 통과했다. 이때 디스크 여유는 최소 8,829,427,712 bytes였고 5GB 중단 기준에 도달하지 않았다. 환경변수·패키지·프로젝트 build 설정을 바꾸지 않았다.

## 8. 신규 URL 및 변경 파일

- KR: `/tools/facility/vacuum-pressure-converter`
- US: `/us/tools/facility/vacuum-pressure-converter`

기존 facility 도메인과 시설관리/Facility operations 카테고리를 사용한다. 상위 카테고리를 새로 만들지 않았다. Phase 0 감사와 현재 도구를 확인했으며 같은 기능의 기존 일반 압력 변환기는 없었다. 기존 센서 비교는 오차·측정 비교이고, 새 도구는 단위와 압력 기준 변환이라는 차이가 있다.

Phase 5에서 기존 소스 39개를 편집하고 신규 소스·fixture 11개를 추가했다. 전체 경로와 변경 전후 SHA는 [source-changes.json](artifacts/engineering-phase5-final/protection/source-changes.json) 및 source parity에 기록한다. 신규 엔진·독립 기대값/회귀 fixture·UI·SSR 콘텐츠·지역별 페이지·US 콘텐츠와 기존 등록/검색/게이트 projection을 연결했다. 기존 unit 검사의 등록 수량 기대값만 실제 inventory에 맞게 갱신했고, 공개 검색 수량 81·migration catalog 71은 유지했다.

## 9. 공통 계산 엔진

`lib/calculations/engineering-vacuum-pressure.ts`를 양국이 공유한다. 내부 기준은 Pa이며 기존 `storageNumber`의 숫자 문법·범위 검사를 재사용한다. 부호 있는 게이지 입력을 별도로 검증하고, 입력 소수와 기준압력 차이는 BigInt 유리수로 유지한 뒤 결과를 number로 변환한다. 임의 epsilon clamp와 중간 반올림을 하지 않는다.

비유한 값·잘못된 숫자·subnormal·중간 연산 overflow/underflow를 거절한다. 모든 표시 대상 환산표도 지원 숫자 범위 안이어야 하며 표현 범위를 벗어나면 이전 결과를 지우고 오류를 표시한다. 표시만 유효숫자 12자리 또는 지수 표기를 사용해 작은 양의 압력을 0으로 숨기지 않는다.

## 10. 단위 정의 및 환산 상수

| 단위 | 1단위의 Pa 정의/값 |
|---|---|
| Pa / kPa / MPa / hPa | 1 / 1,000 / 1,000,000 / 100 |
| bar / mbar | 100,000 / 100 |
| atm | 101,325 |
| Torr | 101,325 / 760 |
| conventional mmHg | 133.322387415 |
| micron Hg | 0.001 conventional mmHg = 0.133322387415 |
| conventional inHg | 25.4 conventional mmHg = 3386.388640341 |
| psi | (0.45359237 × 9.80665) / 0.0254² ≈ 6894.757293168361 |

Torr와 conventional mmHg의 작은 정의 차이를 보존한다. micron Hg는 압력이며 단순 길이 μm가 아니다. psia와 psig는 psi 계수가 다른 단위가 아니라 절대/게이지 기준 표시다. conventional 계수는 실제 수은주 온도·밀도·중력·압축성의 현장 계측 모델이나 그 정확도를 뜻하지 않는다.

## 11. 독립 수치 검증

구현 전 Python Decimal 정밀도 60으로 12단위 **144조합**, 승인서 **10예제**, 기준압력 근접 예제를 계산했다. 구현 함수를 import하거나 그 출력에서 기대값을 복사하지 않았다. 원본 기록은 `independent-expectations.json`, 재현용 소스 fixture는 `engineering-vacuum-expectations.json`이다.

| 예제 | 독립 검산 값 |
|---|---|
| 100 Pa | 0.1 kPa, 1 mbar, 0.750061682704 Torr, 0.750061575846 mmHg, 750.061575846 micron Hg |
| 1 atm | 101,325 Pa, 101.325 kPa, 1.01325 bar, 1,013.25 mbar, 760 Torr, 약 14.6959487755 psi |
| 500 micron Hg | 66.6611937075 Pa, 0.666611937075 mbar, 0.5 mmHg |
| Pref 101.325 kPa / Pabs 20 kPa | gauge −81.325 kPa, 양수 차이 81.325 kPa, 진공도 80.2615346657% |
| 같은 Pref / gauge −90 kPa | Pabs 11.325 kPa, 양수 차이 90 kPa |
| Pref 90 kPa / 진공도 90% | Pabs 9 kPa, gauge −81 kPa, 양수 차이 81 kPa |
| Pabs 0 / 양수 Pref | 단위 값 0, 진공도 모드 100%, 수학적 완전진공 안내 |
| Pref 101.325 kPa / gauge −110 kPa | 음의 절대압력이므로 오류 |
| 1e-6 Torr | 0.00013332236842105263 Pa |
| Pabs = Pref | gauge·양수 차이·진공도 모두 0 |

승인서의 근사값은 해당 표시 정밀도에서 일치해 정정이 필요하지 않았다. 엔진 검사 165개는 144개 양방향/왕복 조합, 독립 예제·단위 정의 차이·0·범위·숫자 문법을 포함한다. US worked-example exporter도 실제 신규 엔진을 호출한다.

## 12. 절대압력·게이지압력·진공도 처리

단위 변환은 `Pout=Pin×Kin/Kout`이며 기준압력 없이 gauge나 진공도를 만들지 않는다. 기준 변환은 `Pabs=Pgauge+Pref`, `Pgauge=Pabs−Pref`다. 진공 모드는 `Pvac=Pref−Pabs`, `Vac%=Pvac/Pref×100`, 역산은 `Pabs=Pref×(1−Vac/100)`이다. 양수 진공압력 차이 입력도 지원한다.

기본 101.325 kPa는 표준대기압 가정이다. 실제 고도/기상에 따른 대기압을 자동 추정하지 않는다. 일반 게이지 모드는 기준보다 높은 압력도 표시하되 진공 항목은 범위 밖으로 생략한다. 진공 모드는 0≤Pabs≤Pref, 0≤Pvac≤Pref, 0≤진공도≤100을 적용한다.

예를 들어 gauge `−101.32500000000000001 kPa` / Pref `101.325 kPa`는 음수이므로 거절한다. `−101.32499999999999999 kPa`는 실제 양의 `1e-14 Pa`를 보존한다. 이 비교에 허용오차로 0 보정을 적용하지 않는다. 100% 표시 반올림과 정확한 수학적 Pabs=0 플래그도 구분한다.

## 13. 기술자료 및 적용 한계

확인일 2026-12-04. 다음은 실제 확인 범위다. 자세한 URL·판본·제약은 `sources.json`에 있다.

- [NIST SP 811 Appendix B.8](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8): 2008판 기반 온라인 표, 2025-08-18 갱신. 압력 계수와 접두어를 대조했다.
- [NIST footnote 12](https://www.nist.gov/pml/special-publication-811/nist-guide-si-footnotes): conventional/실제 수은주 정의와 계측 조건의 차이를 확인했다.
- [NIST 압력 환산표](https://www.nist.gov/pml/owm/metric-si/unit-conversion/pressure-and-gas-flow-unit-conversions): 2025-07-28 갱신. 반올림된 교차 검산이며 Torr/mmHg의 정확한 동일성을 뜻하지 않는다.
- [BIPM SI Brochure](https://www.bipm.org/en/publications/si-brochure): 9판(2019), v4.01(2026-06), SI 압력·접두어 범위.
- [OIML D 2](https://www.oiml.org/en/publications/documents/en/files/pdf_d/d002-e07.pdf): 통합판 2007, Annex B의 Torr=101325/760 Pa. 현재 각국 법정 단위 채택을 판정하지 않는다.
- [WMO mmHg registry](https://codes.wmo.int/wmdr/unit/mmHg): 2022-06-22 변경, conventional 133.322387415 Pa 명시. 별도 WMO inHg 경로는 접근되지 않아 그 내용을 검증했다고 주장하지 않고 정확한 inch/mm 관계로 유도했다.
- [NIST Handbook 44-2026](https://nvlpubs.nist.gov/nistpubs/hb/2026/NIST.HB.44-2026.pdf): inch·pound 정의와 표준중력을 이용해 psi를 독립 유도했다.
- [ISO 3529-1:2019](https://www.iso.org/standard/73312.html): 2판, 2019-07, 2024 확인의 공식 공개 초록·판본 정보. 직접 페이지 재시도는 실패했으며 전문 전체 조항 준수를 주장하지 않는다.
- [Leybold Units and ranges of pressure](https://www.leybold.com/en-us/knowledge/vacuum-fundamentals/fundamental-physics-of-vacuum/units-and-ranges-of-pressure): 발행일 미표시, absolute/ambient/signed gauge 용어와 제조사 적용 맥락. 정밀 계수 출처로 쓰지 않았다.
- [Fieldpiece SMAN manual](https://www.fieldpiece.com/wp-content/uploads/2020/12/Opman-SMAN-v32.pdf): 파일명 v3.2, 발행일 미표시. 제조사 작업 지침이 우선이라는 HVAC 사례이며 URL의 업로드 폴더를 발행일로 간주하지 않았다.

펌프 용량·도달시간·conductance·누설률/진공 작업 합격·냉매량·용기 구조·압력계 교정/인증·반도체 공정 적합성은 구현하지 않았다. 500 micron은 변환 예제이며 보편 합격 기준이 아니다. 고진공에서는 백분율보다 절대압력을 우선 비교하도록 설명했다.

## 14. 국가별 현지화

한국어는 진공압력·진공도·절대압력·게이지압력·기준 대기압·미크론 진공압력 용어를 사용했다. 미국 영어는 vacuum pressure converter, absolute/gauge pressure, atmospheric reference, microns of mercury를 사용한다. 단위 대소문자와 정의는 공통으로 유지한다. 실제 검색량 수치를 작성하지 않았다.

소개·사용법·정의·기준압력·공식·독립 예제·환산표·산업설비 사례·한계·FAQ·관련 도구·출처를 제공한다. 복사/공유는 기존 정책을 사용하며 공유 URL에는 입력값을 넣지 않는다.

## 15. 전체 테스트 및 빌드

전체 Vitest **1,949개**, TypeScript, ESLint 오류·경고 0건을 확인했다. 신규 독립 검사 165개·통합 4개 외에 기존 등록 기반 검사 2개가 늘었다. 최종 소스 599개 중 코드 파일 571개를 프로젝트 원래 규칙/ignore로 대조했다.

기존 공개 검색 테스트는 cold Vite 모듈 변환 중 5초 timeout을 초과했다. 실제 공개 항목 수 81과 신규 US 차단은 유지됐다. clone 전용 setup에서 해당 모듈 변환만 준비하고, 기존 테스트의 module reset·실제 public index import·모든 assertion·5초 timeout을 그대로 유지해 전체 검사를 통과했다. 제품 코드의 게이트나 검사 기준을 완화하지 않았다.

최종 Production build는 **성공(exit 0)**했다. 실제 명령은 `next build --webpack`이며 1,354,497ms가 걸렸다. 디스크 모니터의 최저 가용 공간은 39,980,920,832 bytes로 5GB 중단 기준을 넘었다. 모든 최종 결과는 동일 source digest로 묶는다. 기준 build의 메모리 실패·단독 성공, lint 대상 관찰, public test timeout 원인은 별도 기록으로 보존한다.

## 16. 브라우저 및 HTTP

**브라우저 157개 및 HTTP 72개 모두 통과**했다. 신규 2페이지×6개 폭(320/375/390/768/1280/1440) 12개, Phase 1 24개·Phase 2 36개·Phase 3 36개·Phase 4 36개·기존 KR 7개·US 6개를 검증했다. 과거 화면 PNG 중복 생성만 생략하고 새로운 두 대표 화면을 보존·직접 확인했다. 모드·단위·기준압력·지수·오류·이전 결과 제거·초기화·복사/공유·즐겨찾기·label/aria-live·키보드·200% 확대·가로 넘침을 확인했고 pageerror·불필요한 외부 전송은 0건이었다. HTTP는 신규 US의 public/disabled 404와 protected-preview 로컬 fixture 200, 실제 기본 빌드의 US 404, 기존 경로·보류 경로·카테고리·sitemap·robots를 포함한다.

## 17. Lighthouse

Lighthouse 13.7.0으로 신규 KR/US 두 페이지와 기존 대표 KR COP·US 충전요금을 독립 Chrome profile에서 같은 모바일/광고·분석 차단 조건으로 단독 측정했다. 측정 중 테스트·빌드·전체 파일 해시 비교는 실행하지 않았다.

| 페이지 | 성능 / 접근성 / SEO | LCP(ms) | TBT(ms) | CLS |
|---|---|---:|---:|---:|
| 신규 KR 진공압력 | 79 / 100 / 100 | 3,852 | 30 | 0 |
| 신규 US 진공압력 | 98 / 100 / 66 | 1,827 | 123 | 0 |
| 기존 KR COP | 99 / 100 / 100 | 1,594 | 98 | 0 |
| 기존 US 충전요금 | 96 / 100 / 66 | 1,942 | 152 | 0 |

기존 Phase 4 원시 결과는 KR COP 89점·LCP 3,008ms·TBT 36ms, US 충전요금 98점·LCP 1,812ms·TBT 93ms였다. 기존 페이지에서 큰 LCP 저하는 관찰되지 않았으나 단일 로컬 측정이므로 통계적 성능 보장을 뜻하지 않는다. 신규 KR 79점과 LCP 3.85초는 남은 성능 제한으로 기록한다. 원시 audit에서 설명 문단이 LCP 요소였고 공통 CSS·한국어 폰트 요청이 임계 경로에 있었다. 이를 이유로 공통 폰트나 기존 페이지를 변경하지 않았다. US SEO 감점은 두 페이지 모두 의도된 `noindex`에 따른 `is-crawlable` 한 항목뿐이며 runtimeError는 0건이다.

4개 측정 결과 저장 후 Chrome 종료 직후 profile 삭제가 Windows EPERM으로 실패해 실행 프로세스는 exit 1이었다. 해당 경로를 사용하는 Chrome 프로세스가 남지 않은 것을 확인하고, 절대 경로·부모 폴더·reparse point를 검증한 뒤 이번 Phase 5 전용 profile만 native PowerShell로 정리했다. `profile-cleanup.json`의 removed는 true, 과거 profile 삭제는 0이다. 원시 측정값을 변경하거나 재측정 결과로 대체하지 않았다.

## 18. SEO 및 내부 링크

고유 H1·title·description, canonical, OG, BreadcrumbList·WebApplication, 표시 FAQ와 같은 FAQPage를 구성했다. 한국 메타데이터 연속 ASCII 물음표·U+FFFD 손상 여부도 검사한다. 시설관리/Facility operations 카테고리를 재사용하며 RT·COP·냉각수 유량·전력/에너지·비용·실제 센서 비교 경로를 연결한다. US public 설명에서는 미승인 관련 경로를 추천하지 않는다.

## 19. sitemap 및 hreflang

소스 검사 기준 KR sitemap 146, public 통합 projection 210이다. 새 상위 카테고리가 없어 KR 도구 1개만 증가한다. US indexable 64·승인 hreflang 40쌍·migration catalog 71은 유지한다. raw US search index는 114이며 public filtered 검색 81은 유지한다. 새 US 경로는 공개 sitemap·hreflang·검색/추천에서 제외한다. 실제 XML·robots는 최종 HTTP 결과로 확정한다.

## 20. 미국 공개 게이트

새 미국 계산기는 `PENDING`이다. 기존 공개 allowlist는 변경하지 않는다. public/disabled에서 신규 경로 차단, protected-preview fixture에서 검증 가능하도록 기존 정책을 유지한다. 실제 보호 Preview 인증·배포와 로컬 pure-gate fixture를 구분하며 Preview·Production 배포를 수행하지 않는다.

## 21. 최종 inventory

| 소스 등록/허용 상태 | 수량 |
|---|---:|
| KR published / 전체 | 82 / 83 |
| US 라우팅 | 74 |
| US 공개 허용 / 기술 보류 / workspace | 50 / 15 / 4 |
| US 신규 미승인 누적 | 9 |
| 이번 신규 URL / Phase 1~5 누적 신규 URL | 2 / 20 |
| 기존 URL 삭제·변경 | 0 |

이는 **로컬 구현 및 소스 등록 상태**다. 목표 공개 141개는 KR 82와 US 59가 실제 공개 승인·배포된 뒤의 수량이며 현재 운영 수량으로 설명하지 않는다.

## 22. 기존 산출물 보호 결과

기존 보호 파일 **128,422개**의 SHA·mtime·삭제·생성을 비교했다. 승인된 소스 39개 편집과 신규 소스 11개·이번 보고서 1개 생성만 확인됐으며 예상 밖 SHA 변경·mtime 변경·삭제·생성은 **모두 0건**이었다. 기존 보고서·과거 artifacts·원본 exporter 결과 변경도 0건이다. 이 비교 이후 원본에는 이번 보고서 갱신과 신규 `artifacts/engineering-phase5-final/` 생성만 수행했다. 원본 watcher 기록과 최종 Git 상태도 증거에 포함한다. 기존 artifacts 전체 역동기화는 수행하지 않았다.

이전 watcher 세션은 최종 확인 시 더 이상 존재하지 않았고, 보존된 로그의 마지막 이벤트는 2026-12-04 18:04:49 KST였다. 따라서 재개를 포함한 작업 전체의 연속 이벤트 감시를 보장하지 않는다. 이 제한을 숨기지 않고 이전 로그와 별도 봉인 단계 watcher 로그를 모두 보존했다. 보호 판정은 이전 이벤트 로그만으로 내리지 않고 브라우저 완료 후 실행한 전체 SHA·mtime·삭제·생성 비교에 근거한다. 사라졌다가 동일하게 복원된 일시적 변경까지 이벤트 로그로 입증하는 것은 불가능하다.

## 23. 원본 및 복제본 최종 digest

모든 QA 이후 최종 parity는 **불일치 0건**이다. 원본·복제본 소스·설정 599개의 최종 digest는 `7c386e176a91e1e806972942b9e5dd70a4a3b6e610af3a33b40bbf85aa47b382`다. 최종 테스트·build·브라우저·HTTP·Lighthouse 및 evidence manifest를 같은 digest에 연결했다. 기존 81개 도구 전체 필드 지문과 불변 엔진/UI/정책 해시 검사도 통과했다. 최종 build의 정적 페이지 생성은 281/281이었다.

최종 HEAD와 staged 상태는 착수 시점과 동일하며 `git diff --check`는 exit 0이다. [evidence-manifest.json](artifacts/engineering-phase5-final/evidence-manifest.json)에 각 증거 파일과 이 보고서의 SHA-256을 기록하고 다시 검증했다.

## 24. 최종 디스크 여유 공간

마무리 시점 가용 공간은 **50,919,968,768 bytes(약 50.92GB)**였다. 봉인 시점의 최종 값은 `protection/final-disk.json`에 별도 기록한다. 호스트 가용 공간 변화를 기존 자료 정리 성과로 간주하지 않는다. 기존 캐시·과거 profile·백업 삭제는 0건이다. 이번에 시작한 로컬 서버 4개와 Chrome은 종료했고, 새 Phase 5 profile만 정리했다. 새 검증 결과·로그·대표 PNG는 복제본 QA 폴더에서 신규 evidence 폴더 한 곳으로 이동했다. 재현 스크립트와 소규모 보호 메타데이터만 함께 보존했으며 과거 evidence 전체나 실패한 캐시를 추가 복제하지 않았다.

## 25. 남은 위험 및 미검증 항목

- 실제 protected Preview 인증·배포·운영 게이트/성능은 검증 범위 밖이다.
- 표준 전문·측정 교정·장비 합격·펌프/용기 설계·고도/기상 추정은 구현하지 않았다.
- 표시 정밀도가 물리 계측 정확도를 의미하지 않는다. 고진공에서 % 표시 반올림에 주의해야 한다.
- 로컬 빌드는 메모리/디스크 및 host 부하의 영향을 받는다. 최종 build 성공과 자원 기록을 별도로 확인한다.
- 신규 KR Lighthouse 성능 79점·LCP 3.85초는 개선 여지가 있다. 공통 CSS·한국어 폰트 로딩은 이번 Phase에서 변경하지 않았다.
- 재개 전후 watcher의 연속 감시 공백이 있다. 최종 전체 파일 비교는 통과했지만 일시적 변경 이력의 완전한 증명은 제공하지 않는다.
- 기존 대용량 cache·과거 profile 정리는 별도 승인 대상이며, test/artifacts는 fixture 의존성 검토 없이 전체 삭제하면 안 된다.

## 26. Phase 6 착수 가능 여부

Phase 5A~5E의 구현·최종 검증·보호 비교를 완료했으며 이 보고서와 증거 manifest를 저장한 뒤 작업을 종료한다. Phase 6 카테고리·SEO 통합, 신규 US 9개 공개, commit/push 및 배포는 수행하지 않았다. Phase 6는 별도 사용자 승인 후에만 착수할 수 있다.
