# Phase 2A-R 산출물 보호 복구 검증

기준일: 2026-12-04. HEAD: `a36e7afb4ede1ec39f4bbd883c281da196e99356`.

## 판정

R1–R8 통과. 승인된 조건에 따라 Phase 2B–G를 재개한다. 기존 Phase 2 중단 보고서는 수정하지 않았다. 과거 산출물의 변경 전 원문을 복구했다는 판정은 아니다.

## R1 현재 상태 내용 보존

외부 보호 경로: `C:/Users/ksal3/flutter-test/electric-phase2-safety-20261204`.
`backup`에 현재 미커밋 소스, Phase 보고서/CSV, artifacts 전체의 실제 일반 파일과 독립 node_modules를 복사했다. 128,103개, 15,490,860,075바이트. 초기 가용 공간 약 44.2GB를 확인했다. `.git`, 루트 빌드 캐시, 비밀 환경 파일은 제외했다. artifacts 일반 파일은 98,979개, 14,944,670,727바이트다.

`evidence/manifest.json`에 경로·크기·SHA-256·mtime, `git-start.json`과 `git-status-full.txt`에 HEAD와 전체 작업 상태를 기록했다. `backup-verification.json`: 128,103개 독립 재검사, 불일치 0.

## R2 과거 변경 산출물

`artifacts/us7/review-data.json`의 변경 전 SHA-256과 일치하는 후보는 전체 현재 백업에서 발견하지 못했다. 두 파일의 Git 추적 이력도 없었다. `artifacts/us12d/completion/content-quality-matrix.json`은 사고 전 해시 자체가 없어 정확한 복구를 입증할 수 없다. 현재 내용은 백업에 보존했고 추정 복구·원본 덮어쓰기는 하지 않았다. 자세한 근거: `evidence/recovery-review.json`.

## R3 독립 테스트 복제본

`test`는 HEAD 체크아웃이 아니라 현재 working tree의 실제 내용 복사다. Phase 1 미커밋 소스와 새 파일을 포함한다. 자체 node_modules·빌드·캐시를 사용한다. `.git`은 없으며 패키지 설치·업그레이드는 없었다. 기존 artifacts 내부 24개 node_modules junction은 메타데이터로 보존하고, 복제본에서는 모두 복제본의 독립 node_modules만 가리킨다. 원본 artifacts 연결은 없다. `stage-integrity.json`: 128,103개 해시 일치, 대표 파일 inode 분리 확인.

## R4 쓰기 경로 감사

TypeScript AST와 실제 실행 경로로 lib/scripts의 관련 호출 391개를 조사했다. 실행 대상 lib의 원본 절대경로 0, child_process 0. 복제본 reparse point 24개 모두 복제본 내부다. 과거 배포 runner의 안전성을 주장하지 않으며 실행하지 않는다. 실행은 로컬 CLI·명시적 QA 도구로 제한한다. `write-path-audit.json` 참조.

## R5 실제 worker

Vitest forks 실제 worker에서 sync/async 파일 쓰기와 동적 하위 폴더 생성을 수행했다. cwd, 테스트 파일, resolve/realpath, 모듈 경로가 모두 독립 복제본이었다. 1/1 통과. 부모 프로세스 preload에 의존하지 않았다. `test/.safety/worker-evidence.json`, `probe-results.json` 참조. 독립 원본 전수 비교에서 내용·mtime·생성·삭제 모두 0.

## R6 실제 exporter

지정된 us7, us12d exporter 테스트 3/3 통과. 복제본의 두 JSON은 실제로 갱신됐고 원본 두 파일은 해시·mtime 동일했다. 원본 파일 수 128,103개 동일, 생성·삭제 0. `export-tests-verification.json`, `export-original-counts.json` 참조.

## R7 전체 기준 검증

복제본에서 Vitest 1,563/1,563 통과, TypeScript 통과, ESLint 출력 0바이트, Next.js webpack production build 통과(260페이지). 네트워크 재시도 메시지가 있었으나 빌드 종료 코드는 0이다. 원본에서 테스트·빌드를 실행하지 않았다.

검증 후 독립 전수 비교 `original-comparison-after-baseline.json`: 내용 변경 0, mtime 변경 0, 생성 0, 삭제 0. 이 보고서 작성 직전 원본 OS 감시 로그도 0바이트다. 따라서 R 검증 기간 원본 산출물 재변경은 발견되지 않았다.

## R8 재사용 검증 절차

외부 `source-sync.cjs`는 app/components/lib/public/scripts/e2e 및 명시한 루트 설정만 원본→복제본으로 복사한다. artifacts 역동기화는 금지한다. `check`로 양쪽 SHA를 검증한다. 기준 547파일 불일치 0, digest `dcc2dc8ff8d9cf137d46900e065c8db20103eaddef3da695f0e9b83b50b484e9`이며 빌드 후에도 동일하다. `evidence/VERIFICATION-WORKFLOW.md`에 절차를 보존했다.

이후 모든 전체 테스트·빌드·브라우저·Lighthouse는 복제본에서 실행한다. 원본에는 구현 소스·새 보고서와 명시적으로 허용한 새 evidence만 반영하며 과거 artifacts는 복사하지 않는다. 개발 중 예상 소스 변경과 기존 산출물 변경을 분리 검증한다.

## 제한 및 운영 상태

현재 시점 이후의 보호 실패를 예방했다고 무조건 보증하지 않는다. 다음 검증에서도 기존 산출물 해시·mtime을 확인하고 실패 시 중단한다. 기존 사고 원문은 복구 불가/미확인 상태다. Git commit/push, 배포, 공개 게이트·환경변수·DNS·광고·분석 설정 변경은 하지 않았다. Phase 3는 승인되지 않았다.
