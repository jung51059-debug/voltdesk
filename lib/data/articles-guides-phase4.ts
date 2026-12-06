import type { ReferenceArticle } from "@/lib/types";

function guide(
  id: string,
  slug: string,
  title: string,
  summary: string,
  categoryId: string,
  relatedToolIds: string[],
  tags: string[],
  synonyms: string[],
  keyConcept: string,
  formula: string,
  practicalExample: string,
  body: ReferenceArticle["body"],
  limitations: string[],
  sourceNotes: string[],
  faqs: ReferenceArticle["faqs"],
  updatedAt = "2026-12-06",
  relatedArticleIds: string[] = [],
): ReferenceArticle {
  return {
    id,
    slug,
    href: `/references/${slug}`,
    title,
    summary,
    categoryId,
    relatedToolIds,
    tags,
    synonyms,
    updatedAt,
    keyConcept,
    formula,
    practicalExample,
    limitations,
    sourceNotes,
    body,
    faqs,
    relatedArticleIds: relatedArticleIds.length > 0 ? relatedArticleIds : undefined,
  };
}

/** Phase 4 — KR-only 실무 기술 가이드 (최대 3건). 계산기 본문 복제가 아닌 독립 검색·실무 질문용. */
export const phase4GuideArticles: ReferenceArticle[] = [
  guide(
    "art-ups-redundancy-n-plus-one-2n",
    "ups-redundancy-n-plus-one-2n",
    "UPS N+1·2N 이중화 구성과 용량 산정 실무 가이드",
    "모듈 N·N+1·2N에서 모듈 대수와 설치 용량을 구분하고, 300 kW 부하·100 kW 모듈 예제로 정격을 비교합니다. Tier·가용률·설계 승인을 보장하지 않습니다.",
    "cat-ups",
    [
      "tool-ups-capacity",
      "tool-ups-backup-time",
      "tool-server-rack-power",
      "tool-data-center-pue",
      "tool-battery-capacity",
    ],
    ["UPS", "N+1", "2N", "이중화"],
    ["UPS redundancy", "N plus 1", "2N UPS", "전원 이중화"],
    "이중화는 정격 모듈 개수와 전원 경로 분리를 말합니다. kVA·kW 산술과 Tier 등급·가동률 %는 별개입니다.",
    "N: 모듈 대수 = ⌈부하 / 모듈정격⌉. N+1: 위 대수 +1 (동일 모듈). 2N: 두 독립 계통이 각각 전체 부하를 공급할 수 있는 용량.",
    "부하 300 kW, 모듈 100 kW(유효전력 기준 단순 예제) → N은 3대, N+1은 4대, 2N은 A·B 각각 최소 300 kW 공급 가능한 구성이어야 합니다.",
    [
      {
        heading: "적용 범위",
        paragraphs: [
          "데이터센터·통신실 UPS에서 모듈형 이중화를 검토할 때, «몇 대를 달아야 하나»와 «한쪽이 빠져도 얼마나 남나»를 분리해 보는 글입니다.",
          "UPS 용량·배터리 시간 글은 출력 kVA와 에너지 수지에 초점을 둡니다. 여기서는 병렬 모듈 대수와 전원 경로 개념을 다룹니다.",
        ],
      },
      {
        heading: "핵심 용어",
        paragraphs: [
          "N: 부하를 나눠 감당하는 최소 모듈 수(정격 합이 부하 이상이라고 가정하는 산술).",
          "N+1: N 구성에 동일 정격 모듈 1대를 더해, 한 대 고장·정비 시에도 나머지로 부하를 맞추려는 구성(분배·경로 전제는 별도).",
          "2N: A·B 두 전원 계통이 각각 전체 부하를 공급할 수 있도록 설계된 이중화(공통 바이패스·배전 단일화는 가용성에 영향).",
          "2(N+1): 각 계통이 N+1이 되도록 하는 구성으로, 장비 수와 비용이 크게 늘 수 있습니다.",
        ],
      },
      {
        heading: "N·N+1·2N 비교",
        paragraphs: [
          "N은 비용 최소 관점의 모듈 합산이고, 단일 장애 시 부하 보호를 보장하지 않습니다.",
          "N+1은 한 모듈 상실을 가정하지만, 전원입력·배전·공통 부품이 단일 장애점이면 실제 가용성은 달라질 수 있습니다.",
          "2N은 경로 분리가 전제입니다. «정격 합이 2배»만으로 2N이 아니며, 실제로 어느 쪽이 살아도 전체 IT 부하에 연결되는지 봐야 합니다.",
        ],
      },
      {
        heading: "공식과 예제 (단순 유효전력)",
        paragraphs: [
          "모듈 정격을 100 kW, IT 부하를 300 kW로 두고 균등 분담·역률·과부하 한계는 이 예제에서 1로 가정합니다.",
          "N: 300 / 100 = 3대.",
          "N+1: 3 + 1 = 4대(동일 100 kW 모듈).",
          "2N: A 계통만으로 300 kW, B 계통만으로 300 kW를 공급할 수 있는 용량·배선·차단 구성이 필요합니다(모듈 합이 600 kW라는 뜻과 동치가 아닐 수 있음).",
          "설치 용량(kVA·kW 합)과 실제 소비전력(IT kW)을 혼동하지 마세요. 서버랙 전력 계산기는 소비전력 합이고, UPS 모듈은 공급 정격입니다.",
        ],
      },
      {
        heading: "결과 해석",
        paragraphs: [
          "모듈 대수는 정격 비교의 출발점일 뿐, 제조사 과부하 시간·고조파·입력 전원 한계를 검증하지 않습니다.",
          "유지보수 바이패스·수동 조작 시 단일 경로가 되는 시간대가 있으면 운영 절차를 별도로 둡니다.",
        ],
      },
      {
        heading: "실무 적용",
        paragraphs: [
          "1) IT 부하 kW(또는 kVA)와 역률·피크를 문서화 → 2) 모듈 정격·과부하 허용 확인 → 3) N/N+1/2N 목표와 입력 전원 분리 수준 결정 → 4) UPS 용량·서버랙 계산기로 수치 교차 검토.",
          "PUE 계산기는 시설·IT 에너지 비율이며 이중화와 무관합니다. 배터리 시간은 에너지 수지로 별도 계산합니다.",
        ],
      },
      {
        heading: "점검 체크리스트",
        paragraphs: [
          "□ 한 모듈 제거 시 부하 전환 시나리오가 문서화되어 있는가",
          "□ A/B 입력 전원·PDU·배선이 실제로 분리되는가",
          "□ 공통 바이패스·정비 모드에서 단일 장애점이 생기지 않는가",
          "□ 고조파·역률·돌입전류를 제조사 자료로 확인했는가",
        ],
      },
      {
        heading: "자주 하는 실수",
        paragraphs: [
          "모듈 정격만 더해 IT kW와 같다고 가정.",
          "N+1을 Tier III·IV나 특정 가동률 %와 동일시.",
          "2N에서 한쪽 계통 용량이 절반인데 전체 부하를 이중 공급한다고 착각.",
        ],
      },
    ],
    [
      "Tier·가용성 %·인증을 단정하지 않습니다.",
      "과부하·고조파·바이패스·입력 전원 제한 미내장.",
      "IEC 62040 전체 선정 절차가 아닙니다.",
    ],
    [
      "공학적 모듈 합산 — 제조사 병렬·부하 분담 지침은 공개 기술자료에서 확인",
      "DOE 데이터센터 전원 효율 안내(공개 PDF) — 전원 경계·효율 맥락만, 이중화 절차 아님",
    ],
    [
      {
        question: "N+1이면 Tier III인가요?",
        answer: "아닙니다. Tier는 시설 전원·냉각·경로 전체 기준입니다. 모듈 대수만으로 Tier를 결정하지 않습니다.",
      },
      {
        question: "2N은 모듈을 두 배 달면 되나요?",
        answer: "전원 경로가 분리되어 각 계통이 전체 부하를 공급할 수 있어야 합니다. 모듈 합 2배와 동치가 아닙니다.",
      },
      {
        question: "UPS 용량 계산기와 어떻게 같이 쓰나요?",
        answer: "용량 계산기는 부하 kW와 역률로 kVA를 구합니다. 이 글의 모듈 대수는 그 kVA/kW를 모듈 정격으로 나눈 다음 단계 참고입니다.",
      },
    ],
    "2026-12-06",
    ["art-ups-sizing", "art-ups-vs-generator", "art-ups-on-generator"],
  ),
  guide(
    "art-absolute-gauge-vacuum-pressure",
    "absolute-gauge-vacuum-pressure-guide",
    "절대압력·게이지압력·진공압력 차이와 압력계 해석 방법",
    "Pabs = Pgauge + Pref로 절대·게이지를 연결하고, 게이지 -80 kPa·500 micron·10 kPa 절대 예제를 진공 환산 계산기 정의와 맞춰 해석합니다.",
    "cat-facility-ops",
    ["tool-vacuum-pressure-converter"],
    ["압력", "진공", "게이지압", "절대압"],
    ["absolute pressure", "gauge pressure", "vacuum pressure", "micron Hg"],
    "압력계 숫자는 기준(절대 0 vs 대기압)에 따라 달라집니다. 단위 환산과 진공 작업 합격 판정은 다릅니다.",
    "Pabs = Pgauge + Pref (동일 단위). Pref는 양수 기준 대기압. 진공도(%) = (Pref − Pabs)/Pref × 100 (Pabs ≤ Pref).",
    "Pref = 101.325 kPa일 때 게이지 −80 kPa → 절대 21.325 kPa. 절대 10 kPa → 게이지 −91.325 kPa. 500 micron Hg ≈ 66.66 Pa(계산기와 동일 정의).",
    [
      {
        heading: "적용 범위",
        paragraphs: [
          "냉동공조 탈기·진공 측정, 반도체·실험실 압력 기록을 읽을 때 «게이지 0»과 «절대 0»을 혼동하지 않도록 돕는 글입니다.",
          "진공압력 환산 계산기는 단위·기준 대기압 산술을 제공합니다. 펌프 선정·누설 합격은 다루지 않습니다.",
        ],
      },
      {
        heading: "절대압력·게이지압력",
        paragraphs: [
          "절대압력은 완전 진공(이상적 0 Pa)을 기준으로 한 압력입니다.",
          "게이지압력은 선택한 기준압력(Ref, 보통 현장·표준 대기압) 대비 부호 있는 차이입니다. 음수 게이지는 기준보다 낮은 절대압력을 뜻합니다.",
          "압력계 종류(절대형·게이지형·차압형)에 따라 표시값의 기준이 다릅니다.",
        ],
      },
      {
        heading: "진공 표기 관례",
        paragraphs: [
          "Torr와 conventional mmHg는 정의가 달라 정확히 동일하지 않습니다(계산기는 101325/760 Pa와 133.322387415 Pa를 구분).",
          "micron Hg는 0.001 conventional mmHg에 대응하는 압력 단위이며, 길이 μm이나 mTorr와 혼동하지 않습니다.",
          "진공도 %는 기준 대기압 대비 남은 압력 비율로, 고진공에서는 작은 절대압 차이가 %로 뭉개질 수 있습니다.",
        ],
      },
      {
        heading: "계산 예제 (Pref = 101.325 kPa)",
        paragraphs: [
          "게이지 −80 kPa → 절대 Pabs = 101.325 + (−80) = 21.325 kPa.",
          "절대 10 kPa → 게이지 Pgauge = 10 − 101.325 = −91.325 kPa.",
          "500 micron Hg → 약 66.661 Pa, 0.667 mbar(진공 환산 계산기 예제와 동일).",
          "현장 대기압이 90 kPa로 낮으면 같은 절대압이라도 게이지 값은 달라집니다. Pref는 측정 또는 프로젝트 기준을 입력합니다.",
        ],
      },
      {
        heading: "실무 적용",
        paragraphs: [
          "기록할 때 «게이지/절대», «Ref kPa», «단위»를 함께 남깁니다.",
          "냉동 공정 합격은 제조사 evacuation 절차·계측 위치·시간을 따릅니다. micron 숫자만으로 합격을 판단하지 않습니다.",
        ],
      },
      {
        heading: "점검 체크리스트",
        paragraphs: [
          "□ 압력계가 절대형인지 게이지형인지 확인",
          "□ Ref를 101.325 kPa 표준으로 두었는지, 현장 측정값인지 기록",
          "□ Torr/mmHg/micron 중 어떤 정의를 썼는지 명시",
          "□ % 진공도 대신 Pa 절대값으로 비교했는지(고진공)",
        ],
      },
    ],
    [
      "500 micron을 모든 HVAC 진공 합격 기준으로 쓰지 않습니다.",
      "누설·수분·펌프 용량·용기 안전 판정 없음.",
    ],
    [
      "NIST SP 811 부록 B.8 — Pa·압력 환산 계수(공개 웹)",
      "BIPM SI Brochure — SI 압력 단위 프레임(공개 소개)",
      "OIML D2 부록 B — 1 Torr = 101325/760 Pa (공개 PDF 일부)",
    ],
    [
      { question: "게이지 0은 진공인가요?", answer: "게이지 0은 선택한 기준 대기압과 같다는 뜻이며, 절대압력은 0이 아닙니다." },
      { question: "Torr와 mmHg를 같게 봐도 되나요?", answer: "근사 비교는 가능하지만 이 사이트 계산기는 정의를 분리합니다. 기록 시 단위를 명시하세요." },
      { question: "계산기와 숫자가 다르면?", answer: "Ref·입력 모드(절대/게이지)가 같아야 합니다. Pref 기본값 101.325 kPa는 표준 가정입니다." },
    ],
    "2026-12-06",
    [],
  ),
  guide(
    "art-ess-battery-capacity-sizing",
    "ess-battery-capacity-sizing-guide",
    "ESS 배터리 용량 선정 방법｜부하·운전시간·방전심도·효율",
    "부하 10 kW·4 h에서 40 kWh 부하 에너지를 DOD 80%·방전 경로 효율 90%로 나눠 약 55.56 kWh 정격 에너지를 추정합니다. 배터리 용량 계산기 에너지 수지와 맞춥니다.",
    "cat-ups",
    [
      "tool-battery-capacity",
      "tool-battery-round-trip-efficiency",
      "tool-battery-c-rate",
      "tool-ups-capacity",
      "tool-ups-backup-time",
    ],
    ["ESS", "배터리", "용량", "DOD"],
    ["ESS sizing", "battery capacity", "depth of discharge"],
    "ESS 선정은 kWh 수지입니다. PCS·보호·화재·BMS 제한은 별도입니다.",
    "E_load = P × t. E_nom ≈ E_load / (DOD × η_path). 배터리 용량 계산기: E = P t / (η_inv η_batt k_aging DOD).",
    "10 kW × 4 h = 40 kWh. η_path=0.9, DOD=0.8 → E_nom = 40/(0.9×0.8) ≈ 55.56 kWh(η_inv=1·노화=1일 때 계산기와 동일).",
    [
      {
        heading: "적용 범위",
        paragraphs: [
          "태양 연계·피크 저감·비상 백업 등에서 «몇 kWh 배터리가 필요한가»의 1차 에너지 수지를 정리합니다.",
          "UPS 백업 시간 글은 UPS 문자와 런타임 곡선에 가깝고, 여기서는 ESS 정격 kWh와 사용 가능 에너지 구분에 초점을 둡니다.",
        ],
      },
      {
        heading: "용어",
        paragraphs: [
          "정격 에너지: 명판 kWh/Ah. 사용 가능 에너지: DOD·운전 SOC 창 안에서 실제 쓸 수 있는 양.",
          "방전 경로 효율: PCS·케이블·변환 손실을 하나 또는 여러 계수로 나눈 값. 왕복 효율과 단방향 방전 효율을 혼동하지 않습니다.",
          "C-rate: 정격 Ah 대비 전류 크기; 제조사 최대 전류·시간과 별도로 Ah/kWh 수지를 먼저 맞춥니다.",
        ],
      },
      {
        heading: "에너지 수지 예제",
        paragraphs: [
          "부하 P = 10 kW, t = 4 h → E_load = 40 kWh.",
          "사용 가능 DOD = 80%, 방전 경로 효율 90%(단일 계수) → E_nom = 40 / (0.8 × 0.9) = 55.555… kWh.",
          "배터리 용량 계산기에 10 000 W, 4 h, η_inv=1, η_batt=0.9, aging=1, DOD=0.8을 넣으면 필요 에너지 약 55.56 kWh로 동일합니다.",
          "왕복 충·방전을 한 번에 %로 넣지 마세요. 충전 측 PCS 손실과 방전 측 손실은 목적에 맞게 분리합니다.",
        ],
      },
      {
        heading: "실무 적용",
        paragraphs: [
          "1) 부하 프로파일·운전 시간 → 2) SOC 창·DOD → 3) 단방향 효율·노화 여유 → 4) Ah/kWh 및 C-rate·PCS 정격 제조사 확인.",
          "C-rate·왕복효율 계산기로 전류·손실을 교차 검토합니다.",
        ],
      },
      {
        heading: "점검 체크리스트",
        paragraphs: [
          "□ 축전지 화학·온도·설치 형식에 맞는 DOD 한도 확인",
          "□ PCS·인버터 정격 kW/kVA와 배터리 출력 제한",
          "□ BMS·보호·소방·적용 규정 별도 검토",
          "□ 제조사 방전곡선으로 고율 방전 보정",
        ],
      },
    ],
    [
      "단순 kWh로 제품·PCS·보호·소방 적합을 단정하지 않습니다.",
      "Peukert·온도 보정은 계산기 기본 모드에 없을 수 있습니다.",
    ],
    [
      "Sandia SAND2016-3078R 공개 PDF — 에너지 경계·시험 맥락(절차 전체 아님)",
      "DOE Office of Electricity 에너지 저장 개요(공개 페이지)",
    ],
    [
      { question: "왕복효율 90%를 DOD와 같이 나누나요?", answer: "이 글의 단방향 예제는 방전 경로만 봅니다. 왕복은 충·방 각각 또는 왕복효율 계산기를 쓰세요." },
      { question: "UPS용량과 같은가요?", answer: "UPS kVA는 전류 용량, 이 글은 저장 kWh 수지입니다. 둘 다 필요할 수 있습니다." },
    ],
    "2026-12-06",
    ["art-ups-sizing"],
  ),
];