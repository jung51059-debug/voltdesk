import { getArticleById, getArticlesForTool } from "@/lib/data/articles";
import { getToolBySlug } from "@/lib/data/tools";

export type KrTechnicalGuideLink = {
  href: string;
  title: string;
  summary: string;
};

/** 계산기별 추가 기술 가이드(참고 글). tool.relatedArticleIds보다 우선 병합하지 않고 보강만 합니다. */
const EXTRA_ARTICLE_IDS: Record<string, string[]> = {
  "data-center-pue": ["art-ups-redundancy-n-plus-one-2n", "art-ups-sizing", "art-transformer-load"],
  "server-rack-power": ["art-ups-redundancy-n-plus-one-2n", "art-single-vs-three", "art-kw-vs-kva"],
  "battery-capacity": ["art-ess-battery-capacity-sizing", "art-ups-sizing"],
  "battery-round-trip-efficiency": ["art-ess-battery-capacity-sizing", "art-ups-sizing"],
  "battery-c-rate": ["art-ess-battery-capacity-sizing", "art-ups-sizing"],
  "ups-capacity": ["art-ups-redundancy-n-plus-one-2n", "art-ups-sizing", "art-ups-vs-generator"],
  "ups-backup-time": ["art-ups-redundancy-n-plus-one-2n", "art-ups-sizing", "art-ups-on-generator"],
  "vacuum-pressure-converter": ["art-absolute-gauge-vacuum-pressure"],
  "ev-charger-amperage": ["art-cable-sizing-guide", "art-voltage-drop-guide", "art-breaker-and-cable"],
  "ev-charging-time": ["art-kw-vs-kva"],
  "ev-charging-cost": ["art-kw-vs-kva"],
  "voltage-drop": ["art-voltage-drop-guide", "art-cable-sizing-guide"],
  "path-voltage-drop": ["art-voltage-drop-guide", "art-cable-sizing-guide"],
  "motor-current": ["art-motor-kw-input", "art-motor-start-dip"],
  "transformer-sizing": ["art-transformer-sizing", "art-transformer-load"],
  "single-phase-current": ["art-single-vs-three"],
  "three-phase-current": ["art-single-vs-three", "art-phase-unbalance-neutral"],
  "power-factor": ["art-power-factor-poor", "art-pfc-location"],
};

const RELEVANCE: Record<string, string> = {
  "art-ups-redundancy-n-plus-one-2n": "N·N+1·2N 모듈 대수와 전원 경로를 부하 kW와 분리해 볼 때 참고합니다.",
  "art-absolute-gauge-vacuum-pressure": "절대·게이지·진공 단위와 기준 대기압을 해석할 때 참고합니다.",
  "art-ess-battery-capacity-sizing": "ESS kWh 수지와 DOD·방전 효율 경계를 볼 때 참고합니다.",
  "art-ups-sizing": "랙·시설 전력과 UPS kVA·배터리 시간을 같은 에너지 경계로 볼 때 참고합니다.",
  "art-ups-vs-generator": "시설 비상 전원 구성과 부하 역할을 구분할 때 참고합니다.",
  "art-ups-on-generator": "UPS 출력과 발전기가 보는 입력 부하가 다를 수 있음을 볼 때 참고합니다.",
  "art-transformer-load": "시설 전력 집계와 변압기·간선 용량 맥락을 볼 때 참고합니다.",
  "art-single-vs-three": "랙·부하 전류를 단상·3상 식으로 옮길 때 참고합니다.",
  "art-kw-vs-kva": "kW와 kVA·역률 관계를 확인할 때 참고합니다.",
  "art-cable-sizing-guide": "충전기·간선 전류 이후 케이블·보호 검토 순서를 볼 때 참고합니다.",
  "art-voltage-drop-guide": "길이가 긴 충전·분전 경로의 구간 전압강하를 볼 때 참고합니다.",
  "art-breaker-and-cable": "차단기·보호와 전선 선정을 분리해 볼 때 참고합니다.",
  "art-motor-kw-input": "축출력·효율과 전기 입력 전류 관계를 볼 때 참고합니다.",
  "art-motor-start-dip": "기동 시 전압강하와 구간 합산을 볼 때 참고합니다.",
  "art-transformer-sizing": "변압기 kVA를 수요에서 역산할 때 참고합니다.",
  "art-phase-unbalance-neutral": "3상 불평형과 중성선 전류를 볼 때 참고합니다.",
  "art-power-factor-poor": "역률·무효전력과 설비 용량 관계를 볼 때 참고합니다.",
  "art-pfc-location": "역률 개선 위치와 전력 삼각을 볼 때 참고합니다.",
};

function articleToLink(id: string): KrTechnicalGuideLink | undefined {
  const article = getArticleById(id);
  if (!article) return undefined;
  return {
    href: article.href,
    title: article.title,
    summary: RELEVANCE[id] ?? article.summary.slice(0, 120),
  };
}

/** 공개 참고 글만, 최대 3건, 자기 링크 없음. */
export function krTechnicalGuidesForCalculator(slug: string, max = 3): KrTechnicalGuideLink[] {
  const tool = getToolBySlug(slug);
  const ids = [
    ...(tool?.relatedArticleIds ?? []),
    ...(EXTRA_ARTICLE_IDS[slug] ?? []),
    ...getArticlesForTool(`tool-${slug}`).map((a) => a.id),
  ];
  const seen = new Set<string>();
  const links: KrTechnicalGuideLink[] = [];
  for (const id of ids) {
    if (seen.has(id)) continue;
    const link = articleToLink(id);
    if (!link) continue;
    seen.add(id);
    links.push(link);
    if (links.length >= max) break;
  }
  return links;
}