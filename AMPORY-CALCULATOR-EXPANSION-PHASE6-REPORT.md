# Ampory KR & Ampory US — Phase 6 카테고리·검색·SEO 통합 보고서

작성일: 2026-12-06 (Asia/Seoul). **Phase 6A~6F를 완료했다.** 테스트 2,051개·타입·lint·빌드, 화면 48개·탐색 8개·핵심 계산 13개, 초기 HTML SEO 141개·HTTP 380개·내부 링크 201개를 검증했다. 예상 밖 기존 파일 변경은 0건이다. 운영 배포와 미국 공개 승인은 수행하지 않았다. [최종 검증 집계](artifacts/engineering-phase6-final/final-verification.json)

## 1. 착수 HEAD 및 digest

HEAD `a36e7afb4ede1ec39f4bbd883c281da196e99356`, Phase 1~5 미커밋 working tree에서 시작했다. Phase 5 소스·설정 599개 digest `7c386e176a91e1e806972942b9e5dd70a4a3b6e610af3a33b40bbf85aa47b382`, 보고서와 증거 129개의 SHA를 확인했다. 원본·복제본 착수 불일치는 0건이다.

## 2. 디스크 여유 공간 및 증분 백업

착수 가용 공간은 **50,828,288,000 bytes**였다. 증분 백업 80MB·빌드 3GB·QA 500MB, 총 3.58GB를 예약해 예상 잔여 47,248,288,000 bytes를 확인했다. 5GB 중단 기준을 유지했다.

기존 `electric-phase2-safety-20261204` 백업·독립 test 복제본을 재사용했다. 변경·신규 181개 파일의 실제 내용 **6,917,133 bytes**만 증분 저장했다. 보호 파일 **128,564개**, 총 15,534,005,852 bytes의 결합 복구 매핑을 실제 내용·SHA로 검증했으며 불일치는 0건이다. 전체 백업·node_modules·과거 artifacts를 추가 복제하지 않았다.

보호 manifest는 기존 절차대로 `.git`, `.next` 계열 캐시, `.vercel`, `.aws`, `.codex`, `.agents`, 루트 `.env*`를 제외한다. 일반 node_modules·보고서·artifacts는 보호하며 junction은 별도 기록한다. 기존 자료 삭제는 수행하지 않았다.

## 3. watcher 및 독립 테스트 보호

초기 watcher는 **2026-12-05 21:15:10.881 KST**, PID 1035448로 시작해 30초마다 heartbeat·상태·이벤트 수를 기록했다. 사용자 재개 요청 직후 프로세스 생존과 약 29초 이내 heartbeat를 확인했고 서버 상태도 기록했다. 최종 lifecycle·종료 기록은 `protection/`에 보존한다. watcher만으로 보호 성공을 판단하지 않고 전체 파일 비교를 별도로 수행한다.

최종 watcher는 2026-12-06 00:20:45.934 KST, PID 1036920로 기존 세션과 겹쳐 시작했다. 초기 세션은 00:21:02.282에 프로세스 부재를 확인하고 controller 관찰 종료 상태를 기록했다. 관찰된 최대 heartbeat 간격은 초기 31.32초·최종 약 30초였으며 감시 공백은 관찰되지 않았다. 최종 세션은 stop-request로 정상 종료하고 상태·lifecycle을 함께 봉인한다.

정적 감사는 쓰기 관련 호출 391개·복제본 내부 junction 24개를 확인했고, 실행 라이브러리의 위험한 원본 경로·하위 프로세스는 0건이었다. 실제 worker의 cwd·module·동기/비동기 쓰기 realpath가 독립 복제본 내부임을 검증했다. 실제 US7/US12D exporter 검사 3개에서 복제본의 쓰기와 원본 SHA·mtime 불변을 확인했다. 원본에서 전체 테스트·빌드·E2E·Lighthouse는 실행하지 않았다.

## 4. 기존 카테고리 감사

KR 공개 대상 82개와 US 라우팅 74개를 전수 매핑했다. 미분류는 0개였다. 전체 경로·identity·대표 분류는 `category-audit-before.json`과 `category-audit-after.json`에 있다. 다음 주제는 기존 분류로 충분해 새 카테고리를 만들지 않았다.

| 대표 분류 | KR | US 라우팅 |
|---|---:|---:|
| 데이터센터 | 2 | 1 |
| 냉각·공조설비 | 3 | 3 |
| UPS / ESS·배터리 | 5 | 5 |
| 시설관리 | 9 | 11 |
| 전기차 충전 | 3 | 2 |

US PUE와 충전요금의 대표 분류는 기존 `cat-facility-ops`를 유지했다. 주제 간 연결은 관련 계산기로 제공하며 같은 도구를 다른 URL로 복제하지 않았다.

## 5. 최종 카테고리 구성

기존 category ID·slug·URL·도구의 대표 분류를 모두 유지했다. ESS·배터리는 UPS 분류, 진공압력은 시설관리 분류를 재사용한다. 기존 82개 도구 전체 필드 지문을 보존하는 회귀 검사를 통과했다. US-only 도구의 기존 분류와 기존 PUE·충전요금 identity도 별도로 검사했다.

## 6. 홈페이지 및 탐색 개선

KR 홈페이지의 기존 추천·최근 도구·시설관리 분류 구조와 디자인을 유지했다. 신규 KR 11개는 전체 도구 및 해당 분류에서 탐색하며 홈페이지에 모두 나열하지 않는다.

US 전기·시설 목록이 raw 검색 index를 직접 읽던 부분을 홈·전체 목록·분류와 같은 discovery catalog로 통합했다. 공개는 50개, 보호 미리보기는 50+9=59개이며 기술 보류 15개를 이 목록에 추가하지 않는다. 미승인 도구가 포함된 미리보기에서는 카운터·검색·분류·기록 안내를 `preview`로 표시해 실제 공개 상태와 구분했다. 공개 화면의 기존 문구와 수량은 유지했다.

US 모바일 메뉴의 Favorites·Settings 중복 항목 두 개를 제거했다. 각 경로는 기존 NAV에서 한 번씩 제공한다. 메뉴 디자인이나 경로를 변경하지 않았다.

## 7. 검색 별칭 및 검색 회귀

KR 28개·US 24개 대상 검색어를 검사했다. 착수 시 KR 8개(`TR`, 냉동기 효율, 냉수 유량, 에너지저장장치, 배터리 효율, `RTE`, 충전 암페어, 토르), US 6개(data center efficiency, `RT`, `TR`, kW per ton, `GPM`, `RTE`)가 상위 5개 결과에서 빠졌다. 도구별 별칭으로 보완한 뒤 누락은 모두 0개다.

KR 대표 검색어 16개와 US 공개 검색어 12개의 상위 5개 순서를 그대로 유지했다. 전역 약어 확장이나 검색 점수식을 바꾸지 않았다. US 미승인 경로는 공개 결과에서 제외한다. 기존 부분 문자열 검색에서 `Torr`·`RTE`가 다른 공개 도구의 문자열 일부와 일치할 수 있으므로 결과 전체가 0개라고 가정하지 않고 미승인 경로 노출 여부를 직접 검사했다. 검색량 수치나 순위 상승을 주장하지 않는다.

## 8. 내부 링크 검사

데이터센터·HVAC·ESS·충전·진공압력별로 3~5개의 관련 도구를 선별했다. 진공압력은 HVAC 세 도구, 충전시간은 요금·전류·배터리, PUE는 랙·UPS·COP·에너지 분석으로 연결한다. 도구마다 같은 대규모 추천 목록을 반복하지 않는다.

자기 자신·중복·미등록 경로를 검사하며 US 공개 추천은 실제 허용 경로만 사용한다. 설치 적합성이나 규정 준수를 보증하는 설명은 추가하지 않았다. 최종 HTTP 검사에서 내부 링크 **201개**, 깨진 링크·공개 미승인 링크 **0건**을 확인했다.

## 9. 전체 SEO 감사

KR 82개·US 공개 허용 50개·미승인 US 9개, 총 **141개 계산기**의 초기 HTML을 JavaScript 없이 검사했다. title·description·H1, canonical·OG·lang, BreadcrumbList·application·FAQ, 본문 콘텐츠·링크·robots·hreflang·인코딩을 기록했다. 최종 감사 오류와 title·description·H1 중복은 모두 **0건**이다.

공개 모드의 색인 정책은 별도 순수 projection으로 검사한다. 로컬 기본 빌드의 US noindex를 실제 공개 배포나 색인 성공으로 설명하지 않는다. 외부 기술자료 URL의 현재 응답을 전수 재검증하거나 Search Console을 확인한 것은 아니다.

## 10. 발견된 문제와 수정 내용

- US 초기 HTML에서 BreadcrumbList 38개가 누락돼 표시된 도구 계층에 맞는 구조화 데이터를 보완했다.
- application 데이터가 없는 12개 화면에 실제 제목·설명·URL로 데이터를 제공했다. 기존 24개 SoftwareApplication의 정상 분류는 보존하며 WebApplication subtype을 함께 명시했다.
- FAQ 질문 집합 36개 화면의 연결 누락을 수정했다. 기존 본문 FAQ 데이터만 재사용하며 PUE의 실제 표시 질문·답변 3개를 직접 대조했다. 새 FAQ를 지어내지 않았다.
- 기존 trend-analysis는 실제 별도 정적 페이지가 없는데 static params에서 제외돼 있었다. 기존 경로를 prerender 대상으로 복구했다. 계산기 URL 추가는 없고 정적 생성 페이지만 281→282가 됐다.
- 검색 별칭 누락, 탐색 목록 projection 차이, 미리보기 공개 문구, US 모바일 메뉴 중복을 수정했다.

정상 title·description·H1을 일괄 재작성하지 않았다. 이전 불변 소스 검사는 승인된 링크·SEO 수정까지 검출했으므로 과거 fixture를 보존하고 관련 5개 파일의 정확한 전후 SHA만 명시적으로 검증했다. 엔진·폼·공개 정책을 제외하는 포괄적 예외를 만들지 않았다.

## 11. canonical 및 기존 URL 보존

신규 계산기 URL 0개, 기존 URL 삭제·변경 0개다. KR 82개 전체 도구 필드와 US legacy identity·즐겨찾기 ID 검사를 유지했다. 실제 초기 HTML의 self canonical을 141개 모두 확인했다.

## 12. 지역 전환 및 hreflang

승인 hreflang 40쌍을 유지하고 양방향 projection을 확인했다. 신규 US 9개에 대한 지역 전환 18개 모드별 사례를 기록했다. 공개 모드에서는 미승인 US 도구 대신 허브로 이동하고 보호 모드에서는 실제 KR·US 대응 경로를 사용한다.

9개 신규 pair는 후보 목록에만 기록했으며 현재 sitemap·hreflang에는 추가하지 않았다. 국가별 전압·단위·통화와 측정 경계는 기존 현지화를 유지했다.

## 13. sitemap 및 robots

실제 기본 KR XML은 **146개**, 공개 통합 projection은 **210개**, US indexable projection은 **64개**다. 승인 hreflang 40쌍, raw US 검색 114개·공개 filtered index 81개·migration catalog 71개는 유지됐다. 홈 검색 항목은 hub를 제외하므로 공개 61개(계산기 50·가이드 8·workspace 3)이며 전체 workspace 등록 수 4와 구분한다.

robots의 `/favorites`, `/settings` 차단과 sitemap 위치를 확인했다. 미승인 US 9개는 공개 XML·hreflang에 포함되지 않는다. 검색·분류 통합으로 membership 수량은 변하지 않았다.

## 14. 신규 US 9개 공개 준비 감사표

다음은 구현·증거 확보 상태이며 **9개 모두 formula review `PENDING`, 실제 공개 미승인**이다. 전체 공식·단위·미국 현지화·한계·참고자료·FAQ·대응 KR·후보 pair는 `us-readiness.json`에 기록한다. 독립 기대값은 기존 Phase 1~5 수치 fixture와 이번 전체 회귀 검사를 사용했다.

| US slug | 독립 예제의 핵심 값 | FAQ | 주요 한계/추가 검토 |
|---|---|---:|---|
| server-rack-power | 부하 5 kW | 4 | A/B 분담 가정, 실제 PSU/PDU/UPS 정격 별도 검토 |
| tons-refrigeration-to-kw | 열출력 351.685284 kW | 3 | IT 단위 정의, 열용량과 전기 입력 구분 |
| chiller-cop | COP 5.024075 | 3 | 동일 열·전기 경계, rating 인증 아님 |
| chilled-water-flow | 75.730163 US GPM | 4 | 실제 유체 물성·온도차·회로 구분 |
| battery-round-trip-efficiency | RTE 90% | 4 | 계량 경계·SOC·동일 cycle 확인 |
| battery-c-rate | 0.5 C | 4 | 이상적 시간이며 실제 충전 곡선 아님 |
| ev-charging-time | 5.714285714 h | 3 | 차량 수용전력·효율·평균 전력 가정 |
| ev-charger-amperage | 전류 30 A | 3 | AC/DC·VLL·PF 구분, 설치 정격 선정 아님 |
| vacuum-pressure-converter | 절대압력 100 Pa | 6 | 기준압력 가정, 교정·진공 작업 합격 판정 아님 |

기술자료 확인 범위는 기존 Phase 1~5의 2026-12-04 기록을 계승한다. 이번 단계에서 표준 전문·인증·제조사 적합성을 새로 검증한 것으로 설명하지 않는다. 접근성·초기 HTML·FAQ·SEO·게이트 결과를 함께 검토하되 공개 승인 상태는 변경하지 않는다.

계산기 9개만 별도 승인·indexable 처리한다고 가정하면 통합 sitemap은 210→219, 공개 filtered 검색은 81→90, 홈 검색은 61→70이 된다. 현재 미승인인 데이터센터·HVAC·EV 분류 페이지 3개까지 별도 승인·indexable 처리하면 sitemap 222·filtered 검색 93이라는 별도 시나리오가 된다. 특히 EV 신규 페이지의 분류 breadcrumb는 향후 공개 시 분류 경로 승인 또는 대체 경로 검토가 필요하다. 모두 계획값이며 실제 적용하지 않았다. 후보 calculator hreflang은 9쌍이고 기존 40쌍에 자동 추가하지 않는다.

## 15. 실제 미국 공개 게이트

공개 허용 50개·기술 보류 15개·workspace 4개를 유지했다. 공개 준비 표가 통과하더라도 allowlist나 formula review 상태를 변경하지 않았다. 로컬 기본 빌드와 pure-gate/SSR fixture를 사용했으며 실제 보호 Preview 인증·운영 public 빌드를 배포하지 않았다. 실제 공개 변경은 Phase 8의 별도 승인 대상이다.

## 16. 변경 파일 목록

기존 소스 34개 편집·신규 소스/fixture 8개가 이번 통합 범위다. 전체 경로와 전후 SHA는 `protection/source-changes.json`에 있다. 검색·관련 링크 resolver, US 탐색 템플릿과 상태 문구, 구조화 데이터 wrapper, 모바일 중복 메뉴, 정확한 회귀 fixture를 변경했다. 계산 공식·전압·환산 상수·기존 계산 폼·기술 기준·패키지·광고/분석 설정은 변경하지 않았다.

## 17. Unit·TypeScript·ESLint·Build

착수 producer 순서와 전체 Unit **1,949개**를 확인했다. 신규 통합 회귀 **102개**를 추가했다. 최종 전체 **2,051개**·타입·lint·Production build가 모두 통과했다. 결과는 `final-checks.json`과 `final-tests.json`에 있다. producer 순서는 browser expectations → worked examples → US5 deliverables → US6 deliverables를 유지했다. 정적 페이지 생성은 282/282였다.

테스트 기준·공개 수량 기대값은 임의 완화하지 않았다. SSR 검사의 실제 provider 구성과 JSX를 수정한 관찰, 승인된 소스 불변 검사 충돌, 로컬 fixture의 잘못된 Next 16 segment prefetch 응답 및 React DOM 반영 전 읽기 관찰을 기록한다. 제품 코드의 계산 결과를 바꿔 이 관찰을 숨기지 않았다. 최종 결과는 같은 source digest에 연결한다.

## 18. 브라우저 및 HTTP 검증 범위

최종 브라우저 검증을 **통과**했다. 12개 주제 화면×KR/US×390/1280px=48개 레이아웃, 홈·목록·분류·검색·모바일 메뉴·즐겨찾기·지역 전환 8개 탐색 흐름, 기존 핵심 KR 7개·US 6개 계산 동작을 확인했다. 페이지 오류·불필요한 외부 전송은 0건이다. 과거와 같은 PNG를 대량 생성하지 않고 변경된 관련 링크 대표 화면 두 개만 저장하고 직접 확인했다.

초기 HTML SEO는 141개 전수, 실제 US 탐색 템플릿의 공개/보호 SSR은 65개 사례다. 보호 탐색 fixture는 실제 컴포넌트의 서버 렌더링이며 hydration이 없는 점을 명시한다. 공개 탐색·계산기 페이지는 최종 빌드 asset으로 상호작용을 확인한다. 실제 배포된 Preview·public 환경 검증과 구분한다.

HTTP는 정책·경로·분류·sitemap·robots **380개**, 중복 제거한 내부 링크 **201개**를 확인했다. 전체 대규모 계산기 브라우저 회귀는 이번에 수행하지 않았으며 Phase 7 대상이다.

## 19. 성능 및 접근성

Phase 5 KR 진공압력 79점·LCP 3.85초와 공통 CSS·한국어 폰트 임계 경로를 이슈로 유지했다. 이번에는 반복 Lighthouse나 공통 폰트·전체 CSS·렌더링 구조 변경을 수행하지 않았다. 영향 범위는 검색 별칭과 소규모 추천 resolver, 서버 JSON-LD 및 탐색 문구다.

브라우저의 가로 넘침·키보드·검색 dialog·메뉴·레이블·즐겨찾기와 구조화 데이터 일치를 검사한다. 정밀 성능 비교 및 전체 접근성 검증은 Phase 7에 남긴다. 단일 로컬 탐색 성공을 성능 개선 수치로 설명하지 않는다.

## 20. 최종 inventory

| 항목 | 수량 |
|---|---:|
| KR published / 전체 | 82 / 83 |
| US 라우팅 / 공개 허용 | 74 / 50 |
| US 신규 미승인 / 기술 보류 / workspace | 9 / 15 / 4 |
| 이번 신규 계산기 URL / Phase 1~5 누적 신규 URL | 0 / 20 |
| 기존 URL 삭제·변경 | 0 |
| KR sitemap / public 통합 projection / US indexable | 146 / 210 / 64 |
| 승인 hreflang / raw US 검색 / public filtered 검색 | 40 / 114 / 81 |
| migration catalog | 71 |

이는 로컬 구현·정책 등록 상태다. 실제 운영 공개·배포 수량으로 설명하지 않는다.

## 21. 기존 산출물 보호

보호 파일 **128,564개**의 최종 전체 SHA·mtime·삭제·생성을 비교했다. 승인된 기존 소스 34개 편집과 신규 소스 8개·이 보고서·신규 증거 폴더 생성만 확인됐고, 예상 밖 SHA 변경·mtime 변경·삭제·생성은 **모두 0건**이다. 기존 보고서·과거 artifacts·원본 exporter 산출물 변경도 0건이다. 전체 역동기화는 수행하지 않았다. 이 비교 이후에는 이 새 보고서와 신규 증거 폴더의 봉인 메타데이터만 갱신했다.

## 22. 최종 source digest

모든 QA 이후 원본·복제본 소스·설정 **607개**, digest `5f0582a5eb22df38ed32a3b212ff59255f8d6e7e500763e2ad51b2e2673749dd`가 일치했고 불일치는 0건이다. 보고서·새 증거는 source digest 범위 밖이며 [evidence manifest](artifacts/engineering-phase6-final/evidence-manifest.json)의 개별 SHA로 묶는다. 최종 HEAD·staged 상태는 착수 시점과 같고 `git diff --check`는 exit 0이다.

## 23. 최종 디스크 여유 공간

마무리 시점 가용 공간은 **50,533,154,816 bytes(약 50.53GB)**였으며 봉인 시점 값은 `protection/final-disk.json`에 따로 기록한다. 최종 빌드 중 최소 여유는 36,494,184,448 bytes로 중단 기준을 넘었다. 호스트 공간 변화를 기존 자료 정리 성과로 간주하지 않는다.

기존 cache·profile·백업·과거 산출물 삭제는 0건이다. 이번 소유 서버 4개와 브라우저는 종료했고 새 임시 SSR HTML 726,717 bytes만 경로·reparse 검증 후 정리했다. 신규 결과·대표 PNG·재현 스크립트는 Phase 6 신규 증거 폴더 한 곳을 정본으로 보존한다. 실패 캐시 전체를 추가 복제하지 않았다.

## 24. 남은 위험 및 미검증 항목

- 운영 배포·보호 Preview 인증·Search Console 색인·실제 검색량은 검증하지 않았다.
- 신규 US 9개 formula review·공개 승인과 미승인 분류 경로 검토가 남아 있다.
- 전체 계산기 기능 브라우저 회귀·반복 Lighthouse·폰트/CSS 성능 개선은 Phase 7 대상이다.
- 보호 탐색 fixture는 SSR projection으로 실제 배포의 hydration·인증까지 대체하지 않는다.
- 기술자료는 기존 공개 확인 범위를 계승하며 표준 전문·교정·설치 인증을 새로 검증하지 않았다.

## 25. Phase 7 착수 가능 여부

Phase 6 보고서와 최종 증거를 확정하고 작업을 종료한다. Phase 7 전체 최종 검증·성능 개선은 별도 사용자 승인 후에만 착수한다. 신규 계산기 개발, US 공개 승인, Git commit/push, Preview·Production 배포는 수행하지 않았다.
