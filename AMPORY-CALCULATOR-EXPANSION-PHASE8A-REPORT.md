# Ampory KR & Ampory US — Phase 8A 최종 공개 정책 및 배포 준비 보고서

작성일: 2026-12-06 KST. 판정: **읽기 전용 사전 감사 완료 / 실행 승인 대기**. 제품·공개 정책을 변경하지 않았으며 staging·commit·push·Preview·Production 배포를 실행하지 않았다. 아래 수량 중 방안 A/B는 기존 격리 복제본에서 실행한 메모리 내 정책 projection이다. Phase 8B는 자동 착수하지 않는다.

## 1. 착수 HEAD 및 source digest

HEAD: `a36e7afb4ede1ec39f4bbd883c281da196e99356`. Phase 7 최종 611개 소스·설정 digest: `fe265807b3603cd59285f4bf73e7f4c1444b200c9f10bab3d5708374dcd16e8f`. 착수 및 종료 감사에서 일치했다. Phase 7 보고서 SHA-256: `284b8b0379d60dff391dd03459a88e6702880631533789109e8562562e028ea6`. 봉인된 evidence 182개와 보고서 SHA를 재확인했다.

현재 재고: KR 등록83/공개82, US 라우팅74/공개50/신규미승인9/기술보류15, workspace등록4/기존탐색3, raw검색114, migration catalog71. Unit 2,057개·정적생성282개는 Phase 7의 검증값이며 **8A에서 재실행하지 않았다**. [inventory-and-counterparts.json](artifacts/engineering-phase8a-final/inventory-and-counterparts.json), [final-integrity.json](artifacts/engineering-phase8a-final/final-integrity.json).

## 2. 기존 보호 및 디스크 상태

기존 보호 경로: `C:/Users/ksal3/flutter-test/electric-phase2-safety-20261204`; 격리 복제본은 그 아래 `test`. Phase 7 최종 복구 매핑611개를 내용 SHA로 재확인했다. 기존 보호128,687개는 size/mtime 및 변동 항목 SHA로 감사했고, Phase 7에 이미 허용된 기존소스11개 외 예상하지 않은 metadata 변동·누락은 0개다. 24개 junction의 대상도 그대로다. 이는 15.5GB 전체 SHA 재계산을 반복했다는 뜻이 아니다.

착수 여유공간 65,699,405,824 bytes(65.70GB), 종료 감사 65,344,552,960 bytes(65.34GB). Phase 7 종료 약69.05GB보다 적다. 기존 산출물·백업 삭제, 전체 백업/프로젝트/node_modules 추가 복제는 하지 않았다.

**Phase 7 약8시간19분 감시 공백은 여전히 감사 예외다.** 사후 전체 비교에서 예상하지 않은 순변경0개였지만 공백 중 일시 변경 후 복원 여부와 이전 watcher 종료 원인/시점은 증명하지 못한다. 해결된 공백으로 기재하지 않는다. 8A watcher는 PID42780, 시작 2026-12-06 13:53:46 KST이며 실제 프로세스 생성시각·command identity와 갱신 heartbeat를 함께 확인했다. 8A 기록상 최대 heartbeat 간격은 30.016초이며 정상 종료 시각은 2026-12-06T05:18:28.496Z(UTC)다. 종료 및 연속성 기록은 [watcher-lifecycle.json](artifacts/engineering-phase8a-final/watcher-lifecycle.json)에 있다. 소유한 8A 보고서/작은 JSON 최종 포장 외 제품 작업은 watcher 정상 종료 전에 끝냈고 포장 후 소스 SHA를 다시 확인했다. [baseline-integrity.json](artifacts/engineering-phase8a-final/baseline-integrity.json), [final-integrity.json](artifacts/engineering-phase8a-final/final-integrity.json).

## 3. 신규 US 9개 공개 승인 후보

실제 현재 review는 모두 **PENDING**, 변경 후보는 **VERIFIED**다. allowlist 행은 현재 9개 모두 없으며 각 URL에 `kind=calculator, status=READY_FOR_RELEASE, proposedIndex=true`를 추가하는 안이다. 기술 판정 READY FOR APPROVAL은 공식 공개 승인과 다르다. 계산기 ID는 지역별 registry에서 동일한 tool ID를 사용한다.

| 실제 ID | US URL / KR URL | 독립 계산·실측 | 판정 |
| --- | --- | --- | --- |
| tool-server-rack-power | /us/tools/facility/server-rack-power / /tools/facility/server-rack-power | 10*500/1000: 기대 5, 실측 5; PASS=true | READY FOR APPROVAL |
| tool-tons-refrigeration-to-kw | /us/tools/facility/tons-refrigeration-to-kw / /tools/facility/tons-refrigeration-to-kw | 100*12000*1055.05585262/3600000: 기대 351.6852842066667, 실측 351.685284; PASS=true | READY FOR APPROVAL |
| tool-chiller-cop | /us/tools/facility/chiller-cop / /tools/facility/chiller-cop | 351.6852842066667/70: 기대 5.024075488666667, 실측 5.024075; PASS=true | READY FOR APPROVAL |
| tool-chilled-water-flow | /us/tools/facility/chilled-water-flow / /tools/facility/chilled-water-flow | 100/(1000*4.186*5)*1e3*60/3.785411784: 기대 75.73016312226, 실측 75.730163; PASS=true | READY FOR APPROVAL |
| tool-battery-round-trip-efficiency | /us/tools/facility/battery-round-trip-efficiency / /tools/facility/battery-round-trip-efficiency | 450/500*100: 기대 90, 실측 90; PASS=true | READY FOR APPROVAL |
| tool-battery-c-rate | /us/tools/facility/battery-c-rate / /tools/facility/battery-c-rate | 50/100: 기대 0.5, 실측 0.5; PASS=true | READY FOR APPROVAL |
| tool-ev-charging-time | /us/tools/facility/ev-charging-time / /tools/facility/ev-charging-time | 60*(.8-.2)/(7*.9): 기대 5.714285714285714, 실측 5.714286; PASS=true | READY FOR APPROVAL |
| tool-ev-charger-amperage | /us/tools/facility/ev-charger-amperage / /tools/facility/ev-charger-amperage | 7200/240: 기대 30, 실측 30; PASS=true | READY FOR APPROVAL |
| tool-vacuum-pressure-converter | /us/tools/facility/vacuum-pressure-converter / /tools/facility/vacuum-pressure-converter | 100 Pa identity; conversion separately 100/(101325/760) Torr: 기대 100, 실측 100; PASS=true | READY FOR APPROVAL |

- **server-rack-power**: 검증자료 범위 [OpenStax University Physics — Power in an AC Circuit](https://openstax.org/books/university-physics-volume-2/pages/15-4-power-in-an-ac-circuit) — Public power/redundancy reference; not proof of equipment suitability.; [Eaton Critical Power Guide — redundancy arrangements](https://www.eaton.com/content/dam/eaton/markets/buildings/eaton-critical-power-guide-brochure-br153154en.pdf) — Public power/redundancy reference; not proof of equipment suitability. 적용 한계: A/B sharing and full failover are assumptions. No equipment selection or publication approval.
- **tons-refrigeration-to-kw**: 검증자료 범위 [NIST SP 811 Appendix B.8 — IT heat and power conversions](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8) — Public technical background; full rating and publication review remains pending.; [AHRI 551/591-2026 (SI) — water chilling packages](https://www.ahrinet.org/sites/default/files/AHRI%20551%20591-2026%20SI.pdf) — Public technical background; full rating and publication review remains pending.; [Trane TRG-TRC016-EN (2021) — chilled-water systems](https://www.trane.com/content/dam/Trane/Commercial/global/north-america/en/documents/TRG-TRC016-EN_01292021.pdf) — Public technical background; full rating and publication review remains pending.; [NIST Handbook 133 (2026), Appendix E — US gallon](https://www.nist.gov/system/files/documents/2025/12/23/2026_NIST_HB133_AppendixE-20251222.pdf) — Public technical background; full rating and publication review remains pending. 적용 한계: New calculators remain pending publication review. No AHRI rating, IPLV or equipment selection certification.
- **chiller-cop**: 검증자료 범위 [NIST SP 811 Appendix B.8 — IT heat and power conversions](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8) — Public technical background; full rating and publication review remains pending.; [AHRI 551/591-2026 (SI) — water chilling packages](https://www.ahrinet.org/sites/default/files/AHRI%20551%20591-2026%20SI.pdf) — Public technical background; full rating and publication review remains pending.; [Trane TRG-TRC016-EN (2021) — chilled-water systems](https://www.trane.com/content/dam/Trane/Commercial/global/north-america/en/documents/TRG-TRC016-EN_01292021.pdf) — Public technical background; full rating and publication review remains pending.; [NIST Handbook 133 (2026), Appendix E — US gallon](https://www.nist.gov/system/files/documents/2025/12/23/2026_NIST_HB133_AppendixE-20251222.pdf) — Public technical background; full rating and publication review remains pending. 적용 한계: New calculators remain pending publication review. No AHRI rating, IPLV or equipment selection certification.
- **chilled-water-flow**: 검증자료 범위 [NIST SP 811 Appendix B.8 — IT heat and power conversions](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8) — Public technical background; full rating and publication review remains pending.; [AHRI 551/591-2026 (SI) — water chilling packages](https://www.ahrinet.org/sites/default/files/AHRI%20551%20591-2026%20SI.pdf) — Public technical background; full rating and publication review remains pending.; [Trane TRG-TRC016-EN (2021) — chilled-water systems](https://www.trane.com/content/dam/Trane/Commercial/global/north-america/en/documents/TRG-TRC016-EN_01292021.pdf) — Public technical background; full rating and publication review remains pending.; [NIST Handbook 133 (2026), Appendix E — US gallon](https://www.nist.gov/system/files/documents/2025/12/23/2026_NIST_HB133_AppendixE-20251222.pdf) — Public technical background; full rating and publication review remains pending. 적용 한계: New calculators remain pending publication review. No AHRI rating, IPLV or equipment selection certification.
- **battery-round-trip-efficiency**: 검증자료 범위 [PNNL-22010 Rev 2 / SAND2016-3078 R — April 2016](https://sandia.gov/ess-ssl/publications/SAND2016-3078R.pdf) — Performance measurement boundaries and energy ratios; full protocol not implemented.; [SAM — Battery Storage: Front of Meter (online help)](https://samrepo.nlr.gov/help/battery_storage_fom.html) — Nominal/usable capacity and C-rate concepts; no SAM electrochemical or dispatch model.; [IEC 62933-2-1:2017 — public scope](https://webstore.iec.ch/en/publication/27124) — Unit parameters and test methods; paid full standard not verified. 적용 한계: New URLs remain pending publication approval. No SOC correction, battery safety limits or certification determination.
- **battery-c-rate**: 검증자료 범위 [PNNL-22010 Rev 2 / SAND2016-3078 R — April 2016](https://sandia.gov/ess-ssl/publications/SAND2016-3078R.pdf) — Performance measurement boundaries and energy ratios; full protocol not implemented.; [SAM — Battery Storage: Front of Meter (online help)](https://samrepo.nlr.gov/help/battery_storage_fom.html) — Nominal/usable capacity and C-rate concepts; no SAM electrochemical or dispatch model.; [IEC 62933-2-1:2017 — public scope](https://webstore.iec.ch/en/publication/27124) — Unit parameters and test methods; paid full standard not verified. 적용 한계: New URLs remain pending publication approval. No SOC correction, battery safety limits or certification determination.
- **ev-charging-time**: 검증자료 범위 [DOE AFDC — Developing infrastructure to charge electric vehicles (undated)](https://afdc.energy.gov/fuels/electricity-stations) — AC Level 1/Level 2 and DC fast charging terminology; vehicle, battery and equipment conditions affect charging time.; [ENERGY STAR — EV Chargers (undated)](https://www.energystar.gov/products/ev_chargers) — Charger context; no universal efficiency, charging speed or electricity rate inferred.; [SAE J1772_202401 — January 1, 2024](https://saemobilus.sae.org/standards/j1772_202401-sae-electric-vehicle-plug-hybrid-electric-vehicle-conductive-charge-coupler) — Public conductive coupler scope only; full clauses not verified.; [SAE J3400_202409 — September 30, 2024](https://saemobilus.sae.org/standards/j3400_202409-north-american-charging-system-nacs-electric-vehicles) — Public AC single-phase/DC coupler scope; connector type does not establish vehicle acceptance power.; [IEC 61851-1:2017, edition 3, COR1:2023](https://webstore.iec.ch/en/publication/33644) — Conductive charging system public overview; full standard and certification not implemented.; [IEC 62196-1:2025, edition 5 — November 25, 2025](https://webstore.iec.ch/en/publication/86313) — Plugs, socket-outlets and vehicle couplers public scope; not installation approval.; [NFPA 70 — NEC 2026 public listing](https://www.nfpa.org/codes-and-standards/nfpa-70-standard-development/70) — Published edition differs from locally adopted code. Article 625 full clauses, local adoption and exceptions were not verified; no automatic 125% or breaker/wire sizing.; [KEC 공식 공고 2025-227 — 2026-01-05 (목록 게시 2026-01-06)](https://kec.kea.kr/sub_tech/regulation_all.php?b_name=report2&mode=view&number=2454&page=1) — 241.17.3 디지털 제어 및 241.17.5 지하주차장 안전 관련 공개 개정 안내. 전체 통합 조항·프로젝트별 경과조치는 별도 확인.; [환경부 무공해차 통합누리집 — 충전요금 안내](https://ev.or.kr/nportal/evcarInfo/initEvcarChargePriceV2.do) — 공식 동적 요금 안내 경로. 현재 사업자별 금액은 조회·채택하지 않았으며 예제 요금은 가상 값입니다.; [KEPCO — 전기차 충전전력 요금 안내](https://home.kepco.co.kr/kepco/front/html/CY/D/C/CYDCHP00203.html) — Official page could not be fetched directly; no numeric rate or tariff clause was adopted.; [Hyundai Australia — MY2026 IONIQ 5 specification sheet](https://www.hyundai.com/content/dam/hyundai/au/en/models/ioniq5/docs/2026-IONIQ-5-Specification-Sheet.pdf) — Model-year 2026, issue date unstated. Manufacturer example depends on charger, temperature and auxiliary conditions; no vehicle-specific curve or universal platform voltage inferred. 적용 한계: Publication approval pending; no charging curve, code rating or installation certification.
- **ev-charger-amperage**: 검증자료 범위 [DOE AFDC — Developing infrastructure to charge electric vehicles (undated)](https://afdc.energy.gov/fuels/electricity-stations) — AC Level 1/Level 2 and DC fast charging terminology; vehicle, battery and equipment conditions affect charging time.; [ENERGY STAR — EV Chargers (undated)](https://www.energystar.gov/products/ev_chargers) — Charger context; no universal efficiency, charging speed or electricity rate inferred.; [SAE J1772_202401 — January 1, 2024](https://saemobilus.sae.org/standards/j1772_202401-sae-electric-vehicle-plug-hybrid-electric-vehicle-conductive-charge-coupler) — Public conductive coupler scope only; full clauses not verified.; [SAE J3400_202409 — September 30, 2024](https://saemobilus.sae.org/standards/j3400_202409-north-american-charging-system-nacs-electric-vehicles) — Public AC single-phase/DC coupler scope; connector type does not establish vehicle acceptance power.; [IEC 61851-1:2017, edition 3, COR1:2023](https://webstore.iec.ch/en/publication/33644) — Conductive charging system public overview; full standard and certification not implemented.; [IEC 62196-1:2025, edition 5 — November 25, 2025](https://webstore.iec.ch/en/publication/86313) — Plugs, socket-outlets and vehicle couplers public scope; not installation approval.; [NFPA 70 — NEC 2026 public listing](https://www.nfpa.org/codes-and-standards/nfpa-70-standard-development/70) — Published edition differs from locally adopted code. Article 625 full clauses, local adoption and exceptions were not verified; no automatic 125% or breaker/wire sizing.; [KEC 공식 공고 2025-227 — 2026-01-05 (목록 게시 2026-01-06)](https://kec.kea.kr/sub_tech/regulation_all.php?b_name=report2&mode=view&number=2454&page=1) — 241.17.3 디지털 제어 및 241.17.5 지하주차장 안전 관련 공개 개정 안내. 전체 통합 조항·프로젝트별 경과조치는 별도 확인.; [환경부 무공해차 통합누리집 — 충전요금 안내](https://ev.or.kr/nportal/evcarInfo/initEvcarChargePriceV2.do) — 공식 동적 요금 안내 경로. 현재 사업자별 금액은 조회·채택하지 않았으며 예제 요금은 가상 값입니다.; [KEPCO — 전기차 충전전력 요금 안내](https://home.kepco.co.kr/kepco/front/html/CY/D/C/CYDCHP00203.html) — Official page could not be fetched directly; no numeric rate or tariff clause was adopted.; [Hyundai Australia — MY2026 IONIQ 5 specification sheet](https://www.hyundai.com/content/dam/hyundai/au/en/models/ioniq5/docs/2026-IONIQ-5-Specification-Sheet.pdf) — Model-year 2026, issue date unstated. Manufacturer example depends on charger, temperature and auxiliary conditions; no vehicle-specific curve or universal platform voltage inferred. 적용 한계: Publication approval pending; no charging curve, code rating or installation certification.
- **vacuum-pressure-converter**: 검증자료 범위 [NIST SP 811 (2008) — Appendix B.8, updated August 18, 2025](https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8) — Pressure factors and SI prefixes; conventional and temperature-specific mercury units are distinguished. The rounded table is not a claim of instrument accuracy.; [NIST SP 811 — footnote 12](https://www.nist.gov/pml/special-publication-811/nist-guide-si-footnotes) — Conventional manometer definitions differ from actual mercury columns affected by temperature, density and compressibility.; [NIST — Pressure and Gas Flow Unit Conversions, updated July 28, 2025](https://www.nist.gov/pml/owm/metric-si/unit-conversion/pressure-and-gas-flow-unit-conversions) — Independent rounded pressure cross-checks. Rounded Torr/mmHg grouping does not establish exact equality.; [BIPM SI Brochure — 9th edition (2019), version 4.01 (June 2026)](https://www.bipm.org/en/publications/si-brochure) — SI pressure and prefix framework. Legacy units are offered for conversion, not as a recommendation to replace SI.; [OIML D 2 — Consolidated edition 2007, Annex B](https://www.oiml.org/en/publications/documents/en/files/pdf_d/d002-e07.pdf) — Explicit legacy definition 1 Torr = (101325/760) Pa. No claim of current national legal-unit adoption.; [WMO Codes Registry — conventional mmHg, changed June 22, 2022](https://codes.wmo.int/wmdr/unit/mmHg) — Conventional millimetre of mercury = 133.322387415 Pa. Here inHg is 25.4 mmHg and micron Hg is 0.001 mmHg.; [NIST Handbook 44 — 2026, international inch and pound](https://nvlpubs.nist.gov/nistpubs/hb/2026/NIST.HB.44-2026.pdf) — 1 inch = 0.0254 m; 1 pound = 0.45359237 kg. With standard gravity 9.80665 m/s², psi = 0.45359237 × 9.80665 / 0.0254² Pa.; [ISO 3529-1:2019 — edition 2, July 2019, confirmed 2024](https://www.iso.org/standard/73312.html) — Official public abstract and edition metadata for general vacuum terminology; full clauses and certification were not verified.; [Leybold — Units and ranges of pressure (undated)](https://www.leybold.com/en-us/knowledge/vacuum-fundamentals/fundamental-physics-of-vacuum/units-and-ranges-of-pressure) — Absolute, ambient and signed gauge-pressure terminology. Manufacturer terminology context, not the source of precise conversion factors or pump sizing.; [Fieldpiece SMAN2/SMAN3 operator manual — v3.2, publication date unstated](https://www.fieldpiece.com/wp-content/uploads/2020/12/Opman-SMAN-v32.pdf) — HVAC evacuation measurement example: equipment manufacturer procedures take priority. A micron example or alarm setting is not a universal acceptance criterion. 적용 한계: Publication approval pending. No pump sizing, evacuation acceptance, gauge calibration or certification.

위 자료·수치·허용오차는 봉인된 Phase 7 검증을 재검토한 값이며 8A에서 새 계산 검증을 수행했다고 주장하지 않는다. 입력별 값, sourceIds, 허용오차, 현재 review 원문, 제안행은 [policy-B.json](artifacts/engineering-phase8a-final/policy-B.json)의 candidates에 전부 기록했다. 공통 잔여 조건: formula 승인1 → 별도 공개 승인2, 인증 Preview 검증, 실제 public metadata 검증, 운영 identity/롤백 및 KR 진공 성능 게이트. 기존 기술 보류15개는 승인 대상에서 제외하고 workspace정책을 보존한다.

## 4. 카테고리 공개 방안 B

| ID | US URL | 공개 후 신규 구성원 수 | 제안 |
| --- | --- | --- | --- |
| cat-data-center | /us/tools/categories/data-center | 1 | 현재 행 없음 → category / READY_FOR_RELEASE / index=true |
| cat-hvac | /us/tools/categories/hvac-cooling | 3 | 현재 행 없음 → category / READY_FOR_RELEASE / index=true |
| cat-ev-charging | /us/tools/categories/ev-charging | 2 | 현재 행 없음 → category / READY_FOR_RELEASE / index=true |

각 카테고리는 계산기9개와 **별도 승인3** 대상이다. 메모리 projection에서 직접 접근·indexability·홈·검색·breadcrumb의 카테고리 자체 목적지를 확인했다. category.members는 [policy-B.json](artifacts/engineering-phase8a-final/policy-B.json)에 있다. 기존 US PUE 및 EV charging cost의 cat-facility-ops 분류는 변경하지 않는다. KR과 US 카테고리는 주제는 같지만 구성원 집합이 같지는 않다.

Preview/공개 모드 검증 시 직접 접근, 홈/전체목록, 검색, breadcrumb, 관련 계산기, 지역 전환, sitemap/self-canonical/robots를 함께 확인한다. 계산기만 승인한 A에서는 미승인 카테고리가 공개되지 않고 breadcrumb가 /us/tools로 안전하게 대체된다. 공개 후에도 다른 보류 도구가 추천·검색·직접 public URL로 새지 않는지 확인한다.

## 5. hreflang 13쌍 후보

| 구분 | KR URL | US URL |
| --- | --- | --- |
| new-calculator | /tools/facility/server-rack-power | /us/tools/facility/server-rack-power |
| new-calculator | /tools/facility/tons-refrigeration-to-kw | /us/tools/facility/tons-refrigeration-to-kw |
| new-calculator | /tools/facility/chiller-cop | /us/tools/facility/chiller-cop |
| new-calculator | /tools/facility/chilled-water-flow | /us/tools/facility/chilled-water-flow |
| new-calculator | /tools/facility/battery-round-trip-efficiency | /us/tools/facility/battery-round-trip-efficiency |
| new-calculator | /tools/facility/battery-c-rate | /us/tools/facility/battery-c-rate |
| new-calculator | /tools/facility/ev-charging-time | /us/tools/facility/ev-charging-time |
| new-calculator | /tools/facility/ev-charger-amperage | /us/tools/facility/ev-charger-amperage |
| new-calculator | /tools/facility/vacuum-pressure-converter | /us/tools/facility/vacuum-pressure-converter |
| existing-US-new-KR | /tools/facility/ev-charging-cost | /us/tools/facility/ev-charging-cost |
| category | /tools/categories/data-center | /us/tools/categories/data-center |
| category | /tools/categories/hvac-cooling | /us/tools/categories/hvac-cooling |
| category | /tools/categories/ev-charging | /us/tools/categories/ev-charging |

기존40쌍 보존, PUE pair는 이미 승인되어 중복 추가하지 않는다. 9개 계산기 + 기존US/신규KR EV요금1개 + 주제 대응 카테고리3개 = 최대13쌍이다. B projection은 실제 sitemap의 서로 다른 alternate 객체53개와 각 쌍 양쪽의 대칭 출력을 검증했다. 지역 전환 helper 및 header의 양방향 목적지도 확인했다. 캐시된 기존 격리 build HTML26개가 모두 자기 URL canonical이며 새 build는 실행하지 않았다. [inventory-and-counterparts.json](artifacts/engineering-phase8a-final/inventory-and-counterparts.json)에 파일 경로·robots·canonical이 있다. **캐시 HTML 확인은 현재 운영에서 두 URL이 200이라는 증거가 아니다.**

추가 전 양쪽 실제 공개200, self-canonical, indexable, reciprocal ko-KR/en-US 확인이 필요하다. 카테고리의 지역별 구성원 차이는 허용 여부를 승인해야 한다. EV요금은 같은 충전비 의도지만 KR은 시간/세션 요금까지 지원하고 US는 기존 에너지 모델을 보존하므로 범위 차이를 명시해 승인한다. US-only 또는 대응이 모호한 페이지를 추측해서 묶지 않는다. [policy-B.json](artifacts/engineering-phase8a-final/policy-B.json)의 pairs에 전체 canonical·양방향 전환·콘텐츠 대응·proposedAlternates를 기록했다.

## 6. 공개 정책 예상 수량

| 항목 | 현재 | A: 계산기9만 | B: 계산기9+카테고리3+pair13 |
| --- | --- | --- | --- |
| krCalculators | 82 | 82 | 82 |
| usCalculators | 50 | 59 | 59 |
| totalCalculators | 132 | 141 | 141 |
| sitemap | 210 | 219 | 222 |
| usIndexable | 64 | 73 | 76 |
| search | 81 | 90 | 93 |
| homeSearch | 61 | 70 | 70 |
| hreflangPairs | 40 | 40 | 53 |

현재 KR sitemap146 + US64 =210; B는 KR146 + US76 =222다. 보류15개 public 노출0개, workspace4행과 탐색3개 유지. 기존 함수를 import하기 전에 allowlist/pair의 메모리 복사본만 주입해 실제 gate/home/search/sitemap 함수를 실행했다. 각 child process 안에서만 모드를 바꿨으며 디스크 정책·환경파일은 그대로다. 예상값과 관측값이 일치한다. A에는 hreflang 추가를 넣지 않았으므로 pair40이 유지된다. [policy-current.json](artifacts/engineering-phase8a-final/policy-current.json), [policy-A.json](artifacts/engineering-phase8a-final/policy-A.json), [policy-B.json](artifacts/engineering-phase8a-final/policy-B.json).

## 7. Git 커밋 후보

HEAD 불변, tracked 변경70개/명시 범위 untracked 소스132개로 Phase 7과 같다. index SHA는 `25875e9c3d4a878096b400436bfe85d565175294681ab300e150b9a602962c61`로 전후 동일하다. 전체 untracked 재귀 열거와 junction 순회를 하지 않았다.

| 분류 | 재분류 결과 | 취급 |
| --- | --- | --- |
| A 제품 | 108 | 명시 경로별 검토 후보 |
| B 테스트/fixture | 93 = 핵심41 + 과거 독립 tooling52 | 핵심41 우선; deployment 등 역사적 tooling52 자동 staging/실행 제외 |
| C 설정 | 현재 변경 후보0 | ignore 변경은 승인 후 별도 diff |
| D 보고서 | 기존10 + 이번8A 1 | 검토용 보고서11 |
| E 재생성 | 기존212 중 scripts/phase4-qa-results.json 1개 | 생성물 제외 |
| F raw artifacts | 대용량 원본 전체 | 외부 보호 보존, 재귀 staging 제외 |
| G dependencies/cache | node_modules/junction24·build/browser caches | 제외 초안 |
| H 비밀/환경 | 환경·인증 경로 | 제외; 값 출력/커밋 금지 |

기존212는 A108+B94+D10이었다. 이번 재분류에서 B94 중 생성물1개를 E로 옮겼다. 초기 명시 후보는 **175경로 = A108 + 핵심B41 + bootstrap15 + 보고서11**. 작은 요약/manifest4개 선택 시179. 정책 승인 후 기존 후보 밖 테스트6개 및 계획상 개정 fixture1개까지 모두 포함할 경우 합집합 **186경로**다. 현재 186개가 실제 변경되거나 staging된 상태가 아니다. 15개 파일의 29개 policy assertion을 승인 변경에 맞게 검토해야 하며 기존50/40 및 immutable hash를 무작정 바꾸면 안 된다.

전체 경로 목록과 보류 tooling52, 이후 추가 테스트6, future union186은 [git-audit.json](artifacts/engineering-phase8a-final/git-audit.json)에 있다. 테스트 개정은 기존 Phase7 snapshot/hash를 보존하고 별도 `lib/calculations/engineering-phase8-release-policy-baseline.json`(계획만, 현재 미생성)에 승인 범위·before/after·source hash를 기록하는 안이다. 기존50/40을 subset으로 유지하면서 정확한 +9/+3/+13과 기존보류/workspace 불변을 검증한다. EVcost의 새 승인 pair와 US-only solar의 무대응을 분리하고 기존 assertion을 삭제하거나 느슨하게 만들지 않는다.

## 8. 필수 fixture 및 artifacts 의존성

기존 literal 참조78개를 **호출 위치별** 분류했다: 필수 fixture0, producer로 재생성4, test runtime output4, 과거 독립 tooling70, 추가확인0. 이는 artifacts 전체에 필수 입력이 없다는 뜻이 아니다. path.join/루트 PHASE-US 파일을 포함한 보완 검사에서 의존성53개를 추가 확인했다(고정필수14, producer37, runtime2). 참조 원문·line·reader·producer·판정 이유는 [artifact-dependencies.json](artifacts/engineering-phase8a-final/artifact-dependencies.json)에 모두 기록했다.

clean checkout의 bootstrap은 아래15개 **225,644 bytes**를 명시 보존하는 안이다. 모두 현재 untracked이므로 ignore만 추가하면 안 된다.

| 필수 보존 경로 | bytes | 분류 |
| --- | --- | --- |
| artifacts/us3/BUILD-FAILURE-NOTES.md | 1248 | requiredFixture |
| PHASE-US3-BROWSER-QA.csv | 60174 | requiredFixture |
| PHASE-US3-IMPLEMENTATION-REPORT.md | 3882 | requiredFixture |
| PHASE-US4-ARCHITECTURE-REGRESSION.md | 820 | requiredFixture |
| PHASE-US4-BLOCKED-ITEMS.md | 822 | requiredFixture |
| PHASE-US4-BROWSER-QA.csv | 65734 | requiredFixture |
| PHASE-US4-CODE-ARCHITECTURE.md | 1122 | requiredFixture |
| PHASE-US4-DATA-RIGHTS-REPORT.md | 1014 | requiredFixture |
| PHASE-US4-IMPLEMENTATION-REPORT.md | 2400 | requiredFixture |
| PHASE-US4-NEW-CALCULATOR-REPORT.md | 919 | requiredFixture |
| PHASE-US5-ARCHITECTURE-REGRESSION.md | 529 | requiredFixture |
| PHASE-US5-BROWSER-QA.csv | 77319 | requiredFixture |
| PHASE-US5-IMPLEMENTATION-REPORT.md | 5645 | requiredFixture |
| PHASE-US6-CALCULATOR-BROWSER-EXPECTED-QA.csv | 3452 | producerRegenerable |
| PHASE-US6-OPERATOR-CONFIRMATION.md | 564 | requiredFixture |

14개는 고정된 역사적 입력이며 US3/4/5 browser CSV 280/305/355행 및 US3 Vitest845 기록은 역사적 snapshot이다. 현행 141페이지/2,057테스트와 혼동하거나 숫자를 덮어쓰지 않는다. 나머지 US6 EXPECTED CSV(3,452bytes)는 scripts/us6-calc-independent.mjs로 재생성 가능하지만 실제 PHASE-US6-BROWSER-QA.csv와 artifacts/us5/browser-expectations.json이 필요하다. 기존 작은 snapshot을 우선 보존하고 8B에서 실제 browser matrix로 재현을 검증한다. Unit가 생성한 placeholder CSV를 실제 브라우저 PASS로 사용하지 않는다.

동일 artifacts/us5 경로도 핵심 producer와 과거 tooling에서 각각 참조되므로 70개 과거 참조 판정을 경로 전체 ignore 근거로 삼지 않는다. exporters의 us7/review-data.json, us12d/completion 등 출력도 격리 cwd/소유권을 확인해야 한다. raw 전체를 Git에 넣지 않는다.

## 9. Git ignore 변경 초안

**실제 .gitignore는 변경하지 않았다.** 아래는 승인5 이후 검토할 초안이다.

```gitignore
# Proposal only; review existing tracked files separately
**/node_modules/
/.next/
/.next-webpack/
/.next-us9-closure/
/coverage/
**/.safety/
**/chrome-profile*/
**/chrome-baseline/
**/chrome-final/
**/chrome-regression-review/
*.tsbuildinfo
.env*
.vercel/
.aws/
*.pem
# Raw artifacts excluded; retain explicitly approved small fixtures and summaries
/artifacts/*
!/artifacts/us3/
/artifacts/us3/*
!/artifacts/us3/BUILD-FAILURE-NOTES.md
!/artifacts/engineering-phase7-final/
/artifacts/engineering-phase7-final/*
!/artifacts/engineering-phase7-final/summary.json
!/artifacts/engineering-phase7-final/evidence-manifest.json
!/artifacts/engineering-phase8a-final/
/artifacts/engineering-phase8a-final/*
!/artifacts/engineering-phase8a-final/summary.json
!/artifacts/engineering-phase8a-final/evidence-manifest.json
```

기존 tracked 파일은 ignore 추가만으로 추적 해제되지 않으며 git rm --cached나 삭제를 일괄 실행하지 않는다. 루트 PHASE-US bootstrap은 예외 보존한다. *.json/*.csv/*.md 전체 무시 규칙을 넣지 않는다. 선택된 summary/manifest만 커밋하면 그 manifest가 가리키는 raw 원본은 Git에 없으므로 보호 경로 및 봉인 SHA를 별도 보관해야 한다. 기존 캐시/실패 webpack/브라우저 프로필은 지우지 않고 향후 staging에서 제외한다.

## 10. clean-checkout 재현 계획

8A에서는 실제 checkout·새 전체 복제·전체 테스트/build를 실행하지 않았다. **재현 가능성은 아직 실행 미검증**이다. 승인5–7 이후 정확한 source/fixture manifest로 기존 격리 검증 경로에서 소스만 검증하는 방식을 확정하고, 원본 working tree에 reset/clean/restore/checkout을 수행하지 않는다. dependency lock/Node24·출력 cwd·junction 비순회를 먼저 확인한다.

1. bootstrap15개 SHA/존재 확인 및 격리 출력 디렉터리 us3/us5/us6/us7/us12d/completion 준비.
2. US3 closure → group-b → worked-example → units/inventory/cable → deliverables 순으로 producer/consumer 실행.
3. US4 worked-example → deliverables 실행.
4. 기존 US5 browser-expectations → worked-example → US5 deliverables → US6 deliverables 순서 보존; US6 route inventory 생성 후 관련 CLI consumer 실행.
5. 승인된 정책 개정 fixture로 원래50/40·보류/workspace assertions 보존, 준비가 끝난 후 npm test 실행. exporter가 원본에 쓰지 않는지 확인.
6. npx tsc --noEmit, npm run lint, npm run build를 승인된 격리 경로/정확한 모드에서 실행하고 실제 결과를 저장. 생성물 미포함 staged diff/secret 검토 후 승인 commit 절차 진행.

정확한 producer 명령/입력 목록은 [execution-plan.json](artifacts/engineering-phase8a-final/execution-plan.json)의 cleanCheckout 및 [artifact-dependencies.json](artifacts/engineering-phase8a-final/artifact-dependencies.json)에 있다. 소비자/생성자의 병렬 race를 피하기 위해 선행 준비는 순차 실행한다. 실패 시 누락 입력·생성 순서·출력 소유권을 수정하고 역사적 fixture/기대값을 임의 변경하지 않는다.

## 11. 현재 Production 배포 식별 결과

2026-12-06 약13:55 KST에 https://ampory.vercel.app 의 17개 익명 GET을 관측했다. [production-observation.json](artifacts/engineering-phase8a-final/production-observation.json), [production-management.json](artifacts/engineering-phase8a-final/production-management.json).

| 항목 | 확인 결과 |
| --- | --- |
| 로컬 연결정보 | ampory / prj_yiJVIAEYHjzA3PALYFjtdfSRFW7a / team_nl057QRThUg9esXeygjDokDL; .vercel/project.json, 원격 소유권 확인 아님 |
| 현재 Production alias | https://ampory.vercel.app 공개 응답 관측 |
| 관리 인증 | 기존 APPDATA Vercel Data/auth.json 발견; 기존 credential로 project GET →403. 토큰 출력/저장·로그인/설정 변경 없음 |
| 실제 원격 프로젝트/Deployment ID/immutable URL/배포 commit | 권한 부족으로 미확인; 과거 스크립트의 deployment ID를 현재값으로 쓰지 않음 |
| sitemap | 196개 = KR132 + US64; 로컬210개와 다름 |
| robots | Allow /; Disallow /favorites,/settings; Host 및 sitemap은 ampory.vercel.app |
| 기존 대표 경로 | root,/us,/us/tools, KR/US single-phase, 기존 US PUE/EV요금 200 및 self-canonical |
| 신규 대표 경로 | KR vacuum 및 US vacuum/rack, US카테고리3은404; held short-circuit도404 |
| workspace | /us/workspaces 200; 세부정책 동일성은 별도 검증 |
| 현재 공개 정책 설정 | 원격50개 정책과 로컬50개가 동일하다고 단정하지 않음. 설정/배포 commit 미확인 |

404 페이지에 root canonical이 있어도 해당 calculator의 self-canonical로 판정하지 않는다. x-vercel-id는 요청 식별자이며 deployment ID가 아니다. 로컬 현재 sitemap에만 있는 **14 KR 경로**는 다음과 같다.

- /tools/categories/data-center
- /tools/categories/hvac-cooling
- /tools/categories/ev-charging
- /tools/facility/data-center-pue
- /tools/facility/server-rack-power
- /tools/facility/tons-refrigeration-to-kw
- /tools/facility/chiller-cop
- /tools/facility/chilled-water-flow
- /tools/facility/battery-round-trip-efficiency
- /tools/facility/battery-c-rate
- /tools/facility/ev-charging-time
- /tools/facility/ev-charging-cost
- /tools/facility/ev-charger-amperage
- /tools/facility/vacuum-pressure-converter

B를 적용한 sitemap과 현재 운영의 차이는 위14KR + 9US계산기 +3US카테고리 = **26개**다. 운영에 로컬 코드가 배포됐다고 가정할 수 없다. [production-local-diff.json](artifacts/engineering-phase8a-final/production-local-diff.json). 공개 sitemap 발견과 대표 GET만으로 숨겨진 모든 경로의 차단을 증명하지 않는다.

## 12. Preview 검증 계획

승인9 전에는 배포하지 않는다. 원격 project/team 접근권한과 실제 기존 운영/rollback identity를 먼저 확정한다. Preview ID·immutable URL·승인 commit·build/runtime mode를 기록하고 Vercel 보호 자체를 활성 상태로 검증한다. resolver는 VERCEL=1, 일치 project ID, VERCEL_ENV=preview, AMPORY_US_PREVIEW_PROTECTED=true일 때 protected-preview다. 기존 보호/환경 설정을 이번8A에서 바꾸지 않았다.

- 새 익명/incognito·deep/encoded URL·만료/로그아웃 후 재접근을 시험해 실제 challenge/응답을 기록한다. 인증되지 않은 요청에 계산기 내용이 노출되지 않아야 한다. 보호 우회 비밀을 URL·로그·artifact에 저장하지 않는다.
- 인증 후 신규9개·카테고리3개 및 기존 KR/US 대표 계산기·workspace를 모바일 포함 점검한다. 계산값·오류 요약/포커스·입력/저장/내보내기·탐색·지역 전환 회귀를 확인한다.
- protected-preview는 내부검토용으로 보류 경로도 허용하는 구조다. **보호된 내부 접근과 public에서 보류15개 차단 검증은 구분**한다. public 정책 simulation은 정확한 allowlist/B 수량과 기존 workspace4/탐색3을 검증해야 한다.
- Preview noindex는 정상이다. 인증 응답·페이지 meta·X-Robots-Tag를 확인하고 sitemap을 Search Console에 제출하지 않는다. self-canonical은 의도한 production origin을 유지해야 한다.
- 현재 resolver는 local override로 Vercel Preview를 public 모드로 만들 수 없다. 보호를 풀거나 resolver를 바꾸지 않는다. 실제 public mode metadata는 동일 승인 source의 **비공개 격리 public-mode build**로 선검증하고, 별도 승인10 후 실제 Production 응답으로 확인한다. protected Preview의 noindex를 public indexability PASS로 대체하지 않는다.
- 실제 광고·분석 네트워크 요청/consent·쿠키·외부 요청을 관측하고 기존 의도한 설정과 비교한다. 입력값이 분석/URL/로그에 포함되지 않는지 합성 입력으로 확인하며 운영 개인정보는 수집하지 않는다.

최종 public 확인: B sitemap222/USindex76/search93/home70/pair53, 양방향 canonical/alternates26개, 승인9개+카테고리3개 및 기존50 유지, held15 차단, 기존 URL·robots 정상. 증거별 실제 모드/commit/시각을 기록한다. [execution-plan.json](artifacts/engineering-phase8a-final/execution-plan.json)의 preview.

## 13. KR 진공압력 성능 재확인 계획

**미해결**: Phase7 기준 중앙값 Performance93/LCP2.56s → 최종84/3.46s, 제한 재측정도84/3.46s다. 좋은 run으로 대체하지 않는다. 8A에서 Lighthouse/폰트 변경을 반복하지 않았다.

운영의 동일 KR vacuum URL은 현재404여서 직접 운영 전후 비교가 불가능하다. 실제 인증 Preview에서 동일 Lighthouse/Chrome 버전·모바일 viewport·CPU/network·cache·Vercel region·광고/분석 상태·인증 조건으로 최소3회 측정해 원자료와 중앙값을 비교한다. challenge 페이지를 계산기 성능으로 측정하면 안 된다. LCP element/resource, font waterfall, main-thread, 서버/캐시 timing, third-party 요청으로 원인을 분리한다.

필요하면 Phase7 기준607개 소스 복구 map을 사용한 별도 source-only 비교 build를 기존 검증 공간에서 준비하는 안이다. 당시 baseline build .next는 최종611 build로 교체되어 **기준 build가 그대로 남아 있다고 주장하지 않는다**. dependency 전체 복제 없이 정확한 source/commit/digest 및 동등 환경을 기록해야 하며, 추가 hosted 비교 Preview가 필요하면 승인9에 범위를 명시한다.

원인 확인 전 공통 폰트 구조를 다시 수정하지 않는다. 저하가 반복되면 원인·영향과 별도 수정 승인 요청을 작성한다. **이 검토와 처리 승인 전 Production 승격 금지**. [execution-plan.json](artifacts/engineering-phase8a-final/execution-plan.json)의 performance.

## 14. 롤백 계획

현재 운영 deployment ID·immutable URL·commit·관리 권한이 미확인이므로 **호스팅 롤백 준비 완료 판정 불가**다. 소스 복구 map611개 확인은 호스팅 롤백 검증을 대신하지 않는다.

승격 전 관리 권한으로 project/team/기존 alias assignment·정상 deployment ID/immutable URL·배포 commit을 확보하고 기존 정상 deployment를 삭제하지 않고 보존한다. 환경은 필요한 이름/모드만 기록하고 비밀값을 보관하지 않는다. 승인된 새 commit/build/deployment와 이전 target을 명시하며 복구 권한·alias 전환 방법도 사전 확인한다.

트리거: 잘못된 계산, 미승인 경로 공개, 개인정보/입력 누출, 기존 URL/SEO 손상, 5xx, 핵심 탐색 장애, 반복되는 중대한 성능 저하. 발생 시 사전 승인된 기존 deployment로 Vercel rollback/alias 재지정하고 failed deployment는 보존한다. 대상이 미확인인 현재 실행용 rollback 명령을 추측해 제시하지 않는다. Git reset/force push/배포 삭제는 복구 절차에 포함하지 않는다.

복구 후 실제 alias·기존 KR/US계산기·held15 차단·workspace·검색·sitemap/robots/canonical/hreflang·모바일·합성 입력 개인정보 처리를 재확인하고 복구 ID/commit/시각을 기록한다. 8A에서는 롤백을 실행하지 않았다. [execution-plan.json](artifacts/engineering-phase8a-final/execution-plan.json)의 rollback.

## 15. 미확인 사항

1. Vercel project GET403으로 실제 원격 프로젝트 소유/권한, 현재 Production ID/immutable URL/배포 commit과 rollback 실행 권한 미확인. 새 계정/로그인/인증 변경으로 우회하지 않았다.
2. 실제 운영 release 설정 및 모든 보류 경로 차단 상태는 미확인. 공개 US sitemap64개라는 수량만으로 로컬 정책과 동등하다고 할 수 없다.
3. Preview 인증/만료·실제 광고/분석/개인정보·모바일·public metadata·새 경로26개는 배포 전이므로 실행 미검증이다.
4. clean checkout은 계획과 입력 존재/SHA만 감사했다. 필수 fixture 재현 및 승인 후 정책 테스트 전이의 실동작은8B에서 확인한다.
5. KR vacuum 성능 저하는 미해결이며 동일 운영 URL404로 직접 전후 비교 불가. 기준 source복구는 가능하지만 기준 build 유지 증거는 없다.
6. Phase7 과거 watcher 공백 원인/정확한 종료시각·공백 중 일시 변경 여부는 계속 미확인이다.
7. 다음 push의 대상 remote/branch·자동배포 연결 여부는 실행 전 확정해야 한다. staging manifest 175/179/186은 후보이지 승인된 commit content가 아니다.

## 16. 사용자 승인 요청표

아래10개는 **모두 이번8A에서 미실행/승인 미부여**다. 승인 번호별로 범위를 구분하며 일부 승인을 다른 항목 승인으로 확대하지 않는다.

| 번호 | 승인 대상 | 정확한 변경 범위 | 예상 결과·선행 조건 |
| --- | --- | --- | --- |
| 1 | US 9개 formula review | lib/us/sources/formula-review.ts: 지정 9 slug의 PENDING → VERIFIED만 변경. sourceIds·계산 한계 보존; 승인 후 publication-pending 문구만 정리. | 기술 승인 기록. 공개 allowlist는 별도 승인 2 필요. |
| 2 | US 계산기 allowlist 9개 | lib/us/release-allowlist.json: policy-B.candidates의 정확한 9 URL에 kind=calculator, status=READY_FOR_RELEASE, proposedIndex=true INSERT. | US 계산기 50→59; 기존 15개 보류 및 workspace 불변. 승인 1 선행. |
| 3 | US 카테고리 3개 공개 | 같은 allowlist에 policy-B.categories의 3 URL, kind=category, READY_FOR_RELEASE, proposedIndex=true INSERT. | 방안 B: sitemap 222, indexable 76, 공개 검색 93. 계산기 공개와 별도 범위. |
| 4 | hreflang 최대 13쌍 | lib/us/hreflang-pairs.json: policy-B.proposedHreflangPairs만 추가; 기존 PUE 중복 금지. | 양방향 indexable/self-canonical/동일 의도 확인된 쌍만. 전부 통과 시 40→53쌍. |
| 5 | Git ignore 변경 | git-audit.ignoreProposal의 경로별 초안 검토·적용. 필수 fixture/선택된 요약 예외 보존. | raw artifacts·junction·cache·비밀값 제외. 기존 tracked 파일 일괄 해제/삭제 없음. |
| 6 | 명시적 소스·fixture staging | git-audit.initialStagingCandidates 175 경로를 기본으로 개별 검토. 요약 4개 선택 시 179; 정책 승인 후 전이 테스트 추가 6개와 개정 fixture 1개까지 합집합 최대 186. | 승인된 실제 diff만 경로별 staging 및 staged diff/secret 검토. 현재 186개가 변경됐다는 뜻 아님. git add . / -A 금지. |
| 7 | Git commit | 승인된 staged diff 및 정책 개정 fixture, 필요한 검증 결과에 한해 검토 가능한 commit 작성. | 고유 commit SHA 기록; push/배포 별도. clean-checkout 실패 시 완료 판정 금지. |
| 8 | Git push | 대상 remote/branch와 commit SHA를 먼저 제시하고 승인된 branch만 push. | remote CI/deployment 자동 실행 여부 확인 필요. Preview/Production 권한을 포괄하지 않음. |
| 9 | 보호 Preview 배포 | 검증된 Vercel 프로젝트·승인 commit, 기존 보호 인증 유지. 12절 검증과 13절 성능 측정 수행. 필요한 public-mode 비교 빌드는 외부 공개 없이 기존 격리 경로에서 수행. | immutable Preview ID/URL·commit·모드 기록; 인증/만료/회귀/noindex/성능 증거. Production 승격 없음. |
| 10 | Production 승격 | 별도 명시 승인, 현재 운영 ID/immutable URL·롤백 대상 확인, Preview/성능·정책 검증 통과 후 특정 검증 commit으로 public 모드 재빌드·배포/alias 전환 방식 확정. | 실제 공개 metadata/indexability 즉시 확인; 실패 시 사전 승인된 이전 deployment 복구. protected-preview 산출물 그대로 promote 금지. |

정책 승인1–4에 필요한 테스트 baseline 개정도 승인 범위대로만 수행한다. 승인6은 실제 경로별 최종 diff 검토 후 staging을 뜻하며 commit7·push8·Preview9·Production10을 허용하지 않는다. [execution-plan.json](artifacts/engineering-phase8a-final/execution-plan.json)에 동일한10개 항목을 구조화했다.

## 17. Phase 8B 착수 가능 여부

**계획·증거 검토를 위한 Phase8A는 완료했다. Phase8B는 별도 승인 대기다.** 선택 승인된 항목만 진행할 수 있다. 정책/Git 준비는 승인 범위가 정해져야 착수하며, Preview/Production은 관리403 해소 및 실제 project/배포 identity 확인이 선행되어야 한다. Production은 rollback target 확정과 KR vacuum 성능 검토까지 충족해야 한다.

이번 단계에서 새 계산기/공식/URL/공개 정책·환경/DNS/광고/분석/Search Console/AdSense를 변경하지 않았다. 기존 artifacts/백업을 삭제하지 않았고 staging/commit/push/배포·자동 Phase8B를 실행하지 않았다. 생성한 것은 이 보고서 및 작은 감사 JSON/요약뿐이다. [evidence-manifest.json](artifacts/engineering-phase8a-final/evidence-manifest.json)에서 보고서와 JSON SHA를 확인할 수 있다.

보고서를 제출하고 작업을 종료한다. 후속 작업은 승인1–10 중 명시된 범위와 조건에 따라 시작한다.
