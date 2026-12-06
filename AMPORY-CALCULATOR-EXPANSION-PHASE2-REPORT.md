# Ampory KR & Ampory US — Phase 2 착수 검증 및 산출물 보호 실패 보고서

작성일: 2026-12-04 (Asia/Seoul).

**상태: Phase 2 미완료. Phase 2A의 산출물 보호 검증 실패로 작업 중단. 신규 계산기 구현에는 착수하지 않았다.**

사용자 지시의 “산출물 보호 실패가 발생하면 원인과 영향을 보고”, “중대한 문제가 발생하면 작업을 중단” 조건을 적용했다. 아래의 기준 검사 성공을 Phase 2 개발 완료로 해석하면 안 된다.

## 1. 착수 기준 HEAD 및 working tree

- HEAD: `a36e7afb4ede1ec39f4bbd883c281da196e99356`, branch `main`.
- Phase 1의 tracked 수정37개 및 신규 app/components/lib 파일14개가 미커밋 상태로 존재했다.
- checkout/reset/restore/commit/push를 수행하지 않았다.
- 기존 소스와 Phase 1 산출물, 루트 보고서/CSV 및 테스트가 명시적으로 참조하는 중요 산출물823개의 시작 SHA-256을 기록했다.
- 시작 상태와 해시: `artifacts/engineering-phase2/starting-snapshot.json`.
- Phase 2에서 추가한 파일은 이 보고서와 `artifacts/engineering-phase2/`의 조사·보호·검증 파일뿐이다. 애플리케이션 소스를 수정하지 않았다.

## 2. Phase 1 보존 결과

| 항목 | 착수/중단 시 확인 |
|---|---|
| 한국 published |73개 유지|
| 미국 라우팅 등록 |66개 유지|
| 미국 공개 허용 |50개 유지|
| 미국 기존 기술 보류 |15개 유지|
| 미국 workspace |4개 유지|
| Phase 1 한국 PUE/랙 및 미국 랙 |소스와 기존 URL 유지|
| 기존 미국 PUE 엔진/UI/page |시작 해시와 동일|
| release allowlist / Proxy / resolver |시작 해시와 동일|
| 광고·분석 설정 / package·lockfile |시작 해시와 동일|
| Phase 0·Phase 1 보고서 |실제 원본 해시 동일|

증거: `baseline-inventory.json`, `starting-snapshot.json`, `snapshot-comparison.json`. 새 production build는 승인된 기준 빌드 작업으로 `.next`를 재생성했으며, 비교에 필요한 Phase 1 HTML/BUILD_ID는 먼저 Phase 2 폴더에 복사했다. 역사적 검증 파일의 보호 실패는 아래에 별도로 보고한다.

## 3. 산출물 보호 실패 — 원인과 영향

### 적용한 보호와 확인 절차

Phase 1의 `protect-outputs.cjs`를 읽고 Phase 2 전용 `protect-outputs.cjs`를 만들었다. 루트 PHASE/AMPORY 보고서 및 Phase 2 외 artifacts에 대한 sync/async 파일 쓰기를 `artifacts/engineering-phase2/test-output/`로 보내도록 구성했다. 부모 Node 프로세스의 probe에서는 overlay 쓰기·읽기가 동작했고 원본 보고서 해시도 유지됐다. probe가 만든 임시 파일은 Phase 2 overlay 안에서만 제거했다.

그러나 이 probe는 **실제 Vitest worker에서 보호 코드가 실행되는지 확인하지 못했다.** 그 상태에서 전체 기준 테스트를 실행한 것이 이번 실패다.

### 확인된 원인

실행 명령은 다음 형태였다.

```text
node --require ./artifacts/engineering-phase2/protect-outputs.cjs node_modules/vitest/vitest.mjs run --reporter=json --outputFile=artifacts/engineering-phase2/baseline-tests.json
```

설치된 Vitest의 `node_modules/vitest/dist/chunks/cli-api.CnMVyzaz.js`에서 다음을 확인했다.

- `resolveOptions`는 부모 `process.execArgv` 중 CPU/heap profiling 및 diagnostic 인자만 worker에 전달한다(약3800행).
- 부모의 `--require` 인자는 이 필터를 통과하지 않는다.
- worker 추가 인자는 별도의 `project.config.execArgv`를 통해 전달된다(약3730행).
- CLI도 별도 `--execArgv` 옵션을 제공한다(`cac.uFydS1Z4.js` 약917행).

따라서 부모에서 성공한 fs patch가 테스트 worker에 적용되지 않았다. redirect 로그에는 부모 probe 한 줄만 있고 실제 테스트 쓰기 기록은 없다. Phase 1 보호 코드에도 같은 실행 경계 문제가 있다. **이전 보고서에서 해당 preload 명령으로 이후 산출물이 격리된다고 보장했던 판단은 정정한다.** 이 정정은 산출물 보호에 관한 것이며, 별도로 실행한 수식·UI 검사 결과를 실패로 바꾸는 것은 아니다.

### 관찰된 변경

823개 시작 해시의 비교에서 내용 변경으로 검출된 파일은 다음1개다.

```text
artifacts/us7/review-data.json
before SHA-256:
25fcce9006b4797358e642f03c6d84243c9a2c1fd8a75ea7a81e21980076bafe
after SHA-256:
f349b7cd6dd56e813c1acecb45742956a7150e3dcdbf6dcdaec15085e0fb60cc
```

`lib/calculations/phase-us7-review.test.ts`의 export 테스트가 이 파일을 새 `generatedAt`와 현재 inventory로 작성한다. 또한 동적으로 경로를 만드는 `lib/us/verification/us12d-content-audit.test.ts`가 `artifacts/us12d/completion/content-quality-matrix.json`을 기록하며, 해당 파일도 기준 테스트 시각에 갱신된 것을 확인했다. 이 동적 경로는 시작 해시 목록에 없었으므로 전후 내용 비교는 불가능하다.

기존 테스트에는 여러 CSV/JSON 쓰기가 있다. 내용이 우연히 같으면 해시 비교로 재기록 자체를 검출할 수 없다. 따라서 “1개만 덮어썼다”거나 “나머지 모든 산출물에 쓰기가 없었다”고 주장하지 않는다. 애플리케이션 파일과 보고서 원본은 기록한 해시에서 동일하지만, 테스트가 생성하는 역사적 산출물의 보호는 실패했다.

### 복구 및 중단 조치

- 원문 내용 백업 없이 해시만 확보한 파일은 정확한 이전 내용을 복원할 수 없다. 해시로 원문을 복구할 수 없으므로 추정한 내용으로 덮어쓰지 않았다.
- 변경 후 파일은 증거 보존용으로 Phase 2 폴더에 복사했다(`incident-us7-review-data.json`, `incident-content-quality-matrix.json`).
- 원인과 해시는 `protection-incident.json`에 기록했다.
- 기존 파일 삭제, 임의 restore 및 Phase 1 초기화를 하지 않았다.
- 보호 실패 확인 후 추가 전체 테스트나 계산기 개발을 진행하지 않았다.

## 4. 개발 전 기준 테스트

| 항목 | 결과 | 증거 |
|---|---|---|
| 전체 unit test |1563 PASS /0 FAIL|baseline-tests.json|
| TypeScript |PASS, exit0|`tsc --noEmit --incremental false`|
| ESLint |PASS, exit0, 진단 없음|baseline-eslint.txt|
| Production build |PASS, exit0|Next.js16.3.1 webpack, static260페이지 생성|
| 산출물 보호 |**FAIL**|worker preload 미적용, 사후 해시 변경|

네트워크 접근을 허용한 기준 명령을 사용했으며 외부 문서 fetch나 Google Fonts 다운로드로 인한 기준 테스트 실패는 없었다. 패키지 설치·업그레이드, 환경변수 변경 및 실제 Vercel 설정 변경은 하지 않았다. `.env.local`의 값은 출력하거나 수정하지 않았다.

테스트/타입/린트/build의 PASS는 보호 실패를 상쇄하지 않는다. Phase 2A 통과로 처리하지 않았다.

## 5. 신규 계산기 및 URL

아래6개는 **승인된 계획이며 미구현**이다. 파일·route·catalog를 추가하지 않았다.

| 계산기 | KR 계획 URL | US 계획 URL |
|---|---|---|
| RT/TR 변환 |/tools/facility/tons-refrigeration-to-kw|/us/tools/facility/tons-refrigeration-to-kw|
| COP |/tools/facility/chiller-cop|/us/tools/facility/chiller-cop|
| 냉각수/냉수 유량 |/tools/facility/chilled-water-flow|/us/tools/facility/chilled-water-flow|

## 6. Phase 2 변경 파일

| 파일/범위 | 내용 |
|---|---|
| 이 보고서 |미완료·중단 및 보호 실패 보고|
| artifacts/engineering-phase2/protect-outputs.cjs |보호 시도; 실제 worker 적용 실패, 현재 방식으로 재사용 금지|
| artifacts/engineering-phase2/snapshot.cjs |시작 해시 수집 및 사후 비교|
| starting-snapshot.json / snapshot-comparison.json |823개 중요 파일 해시와 변경 감지|
| baseline-inventory.json |73/66/50/15/4 기준|
| baseline-tests.json / baseline-eslint.txt |기준 테스트 결과|
| redirected-writes.jsonl |부모 probe1건; worker 쓰기 격리 증거가 아님|
| protection-incident.json / incident-*.json |보호 실패와 변경 후 증거|
| baseline-.next* 복사본 |빌드 이전 Phase 1 HTML 및 BUILD_ID 증거|

Phase 1의37개 기존 tracked 수정 및14개 신규 app/components/lib 파일은 Phase 2 변경으로 집계하지 않는다. 기준 테스트가 재생성한 기존 산출물은 실패 영향으로 따로 구분한다.

## 7. 공통 계산 엔진

`engineering-hvac.ts` 및 관련 unit test는 아직 만들지 않았다. Phase 2B 미착수다.

## 8. 단위 상수 및 기술자료 사전 확인

개발 전 공개 자료 조회까지는 수행했다. 다음은 자료 확인 범위이며 구현 검증 결과가 아니다.

| 자료 | 확인 사항 / 제한 |
|---|---|
|[NIST SP811 B.8](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8)|RT=12000 Btu_IT/h, 반올림된3516.853W, kcal_IT와thermochemical 구분, USGPM 환산표 확인|
|[NIST Handbook133 AppendixE,2026](https://www.nist.gov/system/files/documents/2025/12/23/2026_NIST_HB133_AppendixE-20251222.pdf)|US gallon=231in³의 정의 확인. 정확한 inch 정의와 결합하여3.785411784L 유도 가능|
|[BIPM SI Brochure](https://www.bipm.org/en/publications/si-brochure)|9판2019/2026업데이트 목록 확인. SI 단위 표현 참고|
|[ASHRAE Handbook2020 SI Chapter43](https://handbook.ashrae.org/Handbooks/S20/SI/s20_ch43/s20_ch43_si.aspx)|액체 냉각시스템 공개 chapter 확인; 최신 전체 규정 검증으로 표시하지 않음|
|[AHRI551/591-2026(SI)](https://www.ahrinet.org/sites/default/files/AHRI%20551%20591-2026%20SI.pdf)|공식 공개 PDF 서두에서2023 SI판 대체와 I-P 대응550/590-2023 확인. 공개 PDF를 열었지만 전체 시험 절차를 검증한 것은 아님|
|[Trane Chilled-Water Systems,Jan2021](https://www.trane.com/content/dam/Trane/Commercial/global/north-america/en/documents/TRG-TRC016-EN_01292021.pdf)|열부하·유량·온도차 관계 및 물/부동액에 따라 계수가 달라진다는 설명 확인. 본문·도표 복제 안 함|
|[DOE electric chillers](https://www.energy.gov/cmei/femp/purchasing-energy-efficient-electric-chillers)|공식 구매 효율 안내 확인. 앱의 합격/불합격 기준으로 채택하지 않음|

AHRI 공개2026 SI 자료는 Btu_IT의 정확한 J 환산도 명시한다. 실제 상수 구현, 독립 유리수/고정밀 기대값, 온도차 방향과 물성 검증은 보호 문제 해결 후 Phase 2B부터 수행해야 한다. 표준 전체 준수·제품 인증을 주장하지 않는다.

## 9–18. 기능·현지화·검증 상태

| 요구 항목 | 상태 |
|---|---|
|9. 독립 기대값과 실제 결과|미실행, HVAC 엔진 없음|
|10. 국가별 현지화|미구현|
|11. 신규 UI·접근성6×6조합|미실행|
|12. 전체 unit test|기준1563개 통과, 신규 테스트 없음|
|13. TypeScript·ESLint|기준 통과|
|14. Production build|Phase 1 유지 기준 통과|
|15. 신규 브라우저/HTTP E2E|미실행|
|16. 기준/최종 Lighthouse 비교|미실행; 최종 HVAC 소스 없음|
|17. 신규 SEO·내부 링크|미구현|
|18. HVAC sitemap·hreflang|미등록|

## 19. 미국 공개 게이트

production allowlist, Proxy와 release resolver의 해시가 유지됐다. 새로운 미국 공개 페이지나 게이트 우회는 없다. 격리된 실제 worker 실행 검증 전에는 테스트 보호 preload만 믿고 전체 테스트를 다시 실행해서는 안 된다.

## 20. 최종 inventory

한국 published73, 미국 라우팅66, 미국 공개 허용50, 기존 보류15, workspace4, 신규 검토 누적1(Phase 1 랙)이다. 목표76/69/검토4에는 도달하지 않았다. 실제 production 공개·색인 현황은 별도 확인하지 않았다.

## 21. 재개 전에 필요한 조치

1. 기존 원문 산출물의 **내용 백업**과 해시를 함께 확보한다. 동적 생성 경로까지 포함한다.
2. 별도 작업 사본에서 실행하거나, 설치된 Vitest의 명시적 worker `execArgv`/setup 경로로 보호 모듈을 주입한다. 부모 `node --require`만으로 보호했다고 판단하지 않는다.
3. 전체 테스트 전에 실제 worker에서 쓰기 probe를 실행하고 원본이 바뀌지 않았는지 독립 프로세스로 검증한다. probe의 대상도 복구 가능한 전용 sentinel로 제한한다.
4. 가능하면 전체 테스트를 별도 작업 사본에서 실행해 fs monkey patch 실패가 원본에 영향을 주지 않게 한다. node_modules는 공유하더라도 원본 산출물 디렉터리는 쓰기 대상으로 공유하지 않는다.
5. 기준 검증과 보존 비교가 모두 통과한 후 Phase 2B–G를 진행한다.

이 조치는 이번 실행에서 완료했다고 보고하지 않는다. 보호 실패와 원문 복구 불확실성 때문에 사용자 지시에 따라 중단했다.

## 22. Git 및 운영 상태

HEAD와 Phase 1 앱 소스는 동일하다. 이 보고서·Phase 2 새 조사 파일 및 기준 테스트의 기존 산출물 재생성이 이번 실행의 변화다. git commit/push, checkout/reset/restore, 배포, DNS, 환경변수, 광고·분석 설정, Search Console, AdSense 작업은 하지 않았다. 로컬 앱/브라우저 서버도 시작하지 않았다.

## 23. Phase 3 착수 가능 여부

**불가. Phase 2 구현이 완료되지 않았고 Phase 2A의 산출물 보호 조건도 통과하지 못했다.** 사용자 검토 후 보호·백업 방식부터 수정하여 Phase 2를 재개해야 한다. Phase 3 승인 대기 단계로 넘어가지 않았다.
