/**
 * KR /sources 및 standard-basis에 표시하는 검증된 공개 참고 링크 (시설·에너지 우선순위).
 * 판본·조항은 확인하지 않은 경우 scopeNote에 명시합니다.
 */
export type PublicReferenceVerification =
  | "open-document"
  | "partial-content"
  | "landing-only"
  | "access-restricted";

export type FacilityPublicReference = {
  title: string;
  url: string;
  verification: PublicReferenceVerification;
  checkedAt: string;
  scopeNote: string;
};

const CHECKED = "2026-12-06";

export const FACILITY_PUBLIC_REFERENCES: Record<string, FacilityPublicReference[]> = {
  "data-center-pue": [
    {
      title: "The Green Grid — PUE: A Comprehensive Examination of the Metric",
      url: "https://www.thegreengrid.org/en/resources/library-and-tools/20-PUE:-A-Comprehensive-Examination-of-the-Metric",
      verification: "landing-only",
      checkedAt: CHECKED,
      scopeNote: "공개 백서 랜딩. site-energy PUE 개념 배경이며 ISO 전문·인증이 아닙니다.",
    },
    {
      title: "ISO/IEC 30134-2 — PUE (ISO.org public listing)",
      url: "https://www.iso.org/standard/81819.html",
      verification: "access-restricted",
      checkedAt: CHECKED,
      scopeNote:
        "공식 목록 페이지 URL. 자동 HTTP는 403이었으나 공개 소개 범위만 참고하며 유료 표준 본문은 확인하지 않았습니다.",
    },
  ],
  "server-rack-power": [
    {
      title: "OpenStax University Physics Vol. 2 — Power in AC circuits",
      url: "https://openstax.org/books/university-physics-volume-2/pages/15-4-power-in-an-ac-circuit",
      verification: "partial-content",
      checkedAt: CHECKED,
      scopeNote: "유효전력·역률과 선전류 관계. 차단기·PDU 선정 규정이 아닙니다.",
    },
  ],
  "tons-refrigeration-to-kw": [
    {
      title: "NIST SP 811 — Appendix B.8 (IT Btu / SI)",
      url: "https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8",
      verification: "partial-content",
      checkedAt: CHECKED,
      scopeNote: "12,000 Btu_IT/h per refrigeration ton 등 열단위 정의 배경.",
    },
  ],
  "chiller-cop": [
    {
      title: "AHRI 551/591-2026 (SI) — water-chilling packages (PDF)",
      url: "https://www.ahrinet.org/sites/default/files/AHRI%20551%20591-2026%20SI.pdf",
      verification: "open-document",
      checkedAt: CHECKED,
      scopeNote: "공개 PDF. 시험·인증 절차 전체 구현이나 적합 판정이 아닙니다.",
    },
    {
      title: "NIST SP 811 — Appendix B.8",
      url: "https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8",
      verification: "partial-content",
      checkedAt: CHECKED,
      scopeNote: "RT↔kW 열단위 환산과 구분되는 전기 입력 COP 산술 경계 안내용.",
    },
  ],
  "chilled-water-flow": [
    {
      title: "Trane TRG-TRC016-EN — chilled-water systems (2021 PDF)",
      url: "https://www.trane.com/content/dam/Trane/Commercial/global/north-america/en/documents/TRG-TRC016-EN_01292021.pdf",
      verification: "open-document",
      checkedAt: CHECKED,
      scopeNote: "Q=ṁ·cp·ΔT 열평형 맥락. 펌프·관경 최종 선정이 아닙니다.",
    },
  ],
  "battery-round-trip-efficiency": [
    {
      title: "Sandia SAND2016-3078R — energy storage test manual (Rev 2)",
      url: "https://sandia.gov/ess-ssl/publications/SAND2016-3078R.pdf",
      verification: "open-document",
      checkedAt: CHECKED,
      scopeNote: "에너지 경계·왕복효율 측정 맥락. 제품 인증 판정이 아닙니다.",
    },
  ],
  "battery-c-rate": [
    {
      title: "NREL SAM — Battery Storage FOM (online help)",
      url: "https://samrepo.nlr.gov/help/battery_storage_fom.html",
      verification: "landing-only",
      checkedAt: CHECKED,
      scopeNote: "공칭 Ah·C-rate 개념 설명. 제조사 최대 전류 대체가 아닙니다.",
    },
  ],
  "battery-capacity": [
    {
      title: "OpenStax — Electrical Energy and Power",
      url: "https://openstax.org/books/university-physics-volume-2/pages/9-5-electrical-energy-and-power",
      verification: "partial-content",
      checkedAt: CHECKED,
      scopeNote: "에너지=전력×시간 수지. IEEE 485 표·제조사 곡선은 내장하지 않습니다.",
    },
  ],
  "ev-charging-time": [
    {
      title: "DOE AFDC — EV charging infrastructure overview",
      url: "https://afdc.energy.gov/fuels/electricity-stations",
      verification: "landing-only",
      checkedAt: CHECKED,
      scopeNote: "AC Level 1/2·DC 급속 용어. 차량별 충전곡선은 생성하지 않습니다.",
    },
  ],
  "ev-charging-cost": [
    {
      title: "환경부 무공해차 통합누리집 — 충전요금 안내",
      url: "https://ev.or.kr/nportal/evcarInfo/initEvcarChargePriceV2.do",
      verification: "landing-only",
      checkedAt: CHECKED,
      scopeNote: "공식 요금 조회 경로. 계산기 예제 단가는 가상 값이며 실시간 요금을 가져오지 않습니다.",
    },
    {
      title: "한전 — 전기차 충전전력 요금 안내",
      url: "https://home.kepco.co.kr/kepco/front/html/CY/D/C/CYDCHP00203.html",
      verification: "landing-only",
      checkedAt: CHECKED,
      scopeNote: "2026-12-06 HTTP 200 확인. 요금·조항은 사용자가 현행본을 확인해야 합니다.",
    },
  ],
  "ev-charger-amperage": [
    {
      title: "DOE AFDC — EV charging infrastructure overview",
      url: "https://afdc.energy.gov/fuels/electricity-stations",
      verification: "landing-only",
      checkedAt: CHECKED,
      scopeNote: "충전 전력 경계 용어. 차단기·전선 선정 자동화가 아닙니다.",
    },
    {
      title: "KEC 공식 공고 2025-227 (한국전기설비규정 개정 안내)",
      url: "https://kec.kea.kr/sub_tech/regulation_all.php?b_name=report2&mode=view&number=2454&page=1",
      verification: "landing-only",
      checkedAt: CHECKED,
      scopeNote: "공개 개정 안내. 전체 조항·프로젝트 경과조치는 별도 확인.",
    },
  ],
  "vacuum-pressure-converter": [
    {
      title: "NIST SP 811 — Appendix B.8 pressure factors",
      url: "https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8",
      verification: "partial-content",
      checkedAt: CHECKED,
      scopeNote: "Pa 기준 단위 정의. Torr/mmHg conventional 정의는 별도 항목과 구분합니다.",
    },
    {
      title: "BIPM SI Brochure (9th ed., public page)",
      url: "https://www.bipm.org/en/publications/si-brochure",
      verification: "landing-only",
      checkedAt: CHECKED,
      scopeNote: "SI 압력·접두어 프레임. 진공설비 적합·교정 판정이 아닙니다.",
    },
  ],
};

export function publicReferencesForSlug(slug: string): FacilityPublicReference[] {
  return FACILITY_PUBLIC_REFERENCES[slug] ?? [];
}