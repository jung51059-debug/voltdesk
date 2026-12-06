/**
 * Phase 1에서 HTTP·본문으로 확인한 Blogger 게시글만 등록합니다.
 * 네이버 개별 글 URL은 Phase 0 미확보로 포함하지 않습니다.
 */
export type VerifiedOfficialBlogPost = {
  /** Blogger 퍼머링크 (확인됨) */
  url: string;
  title: string;
  /** Ampory Blog — 외부 출처 라벨용 */
  sourceLabel: string;
  relevanceEn: string;
  verifiedAt: string;
  usCalculatorSlugs: string[];
  usGuideSlugs: string[];
};

export const VERIFIED_US_BLOGGER_POSTS: VerifiedOfficialBlogPost[] = [
  {
    url: "https://ampory.blogspot.com/2026/11/how-to-calculate-ev-charging-cost.html",
    title: "How to Calculate EV Charging Cost: Home and Public Charging Guide",
    sourceLabel: "Ampory Blog",
    relevanceEn: "Session energy, $/kWh, and efficiency context for the EV charging cost calculator.",
    verifiedAt: "2026-12-06",
    usCalculatorSlugs: ["ev-charging-cost"],
    usGuideSlugs: ["ev-charging-cost-explained"],
  },
  {
    url: "https://ampory.blogspot.com/2026/11/awg-to-mm2-wire-size-conversion.html",
    title: "AWG to mm² Conversion Chart: American Wire Gauge to Metric Wire Size",
    sourceLabel: "Ampory Blog",
    relevanceEn: "AWG and metric conductor size relationships used with the wire size converter.",
    verifiedAt: "2026-12-06",
    usCalculatorSlugs: ["wire-size-converter"],
    usGuideSlugs: ["awg-and-kcmil-explained"],
  },
  {
    url: "https://ampory.blogspot.com/2026/11/how-to-calculate-voltage-drop.html",
    title: "How to Calculate Voltage Drop: Formula and Examples",
    sourceLabel: "Ampory Blog",
    relevanceEn: "Worked voltage-drop examples aligned with user-entered R/X models on the calculators.",
    verifiedAt: "2026-12-06",
    usCalculatorSlugs: ["voltage-drop", "path-voltage-drop"],
    usGuideSlugs: [],
  },
  {
    url: "https://ampory.blogspot.com/2026/11/data-center-pue-calculation.html",
    title: "How to Calculate Data Center PUE: Formula, Examples and Energy Efficiency",
    sourceLabel: "Ampory Blog",
    relevanceEn: "PUE definition, facility vs IT energy boundaries, and interpretation notes.",
    verifiedAt: "2026-12-06",
    usCalculatorSlugs: ["data-center-pue"],
    usGuideSlugs: ["data-center-pue-explained"],
  },
  {
    url: "https://ampory.blogspot.com/2026/11/kw-vs-kva-difference.html",
    title: "kW vs. kVA: What's the Difference? Formulas and Examples",
    sourceLabel: "Ampory Blog",
    relevanceEn: "Real vs apparent power and power-factor relationships.",
    verifiedAt: "2026-12-06",
    usCalculatorSlugs: ["kw-kva-hp", "power-factor"],
    usGuideSlugs: ["kw-vs-kva"],
  },
  {
    url: "https://ampory.blogspot.com/2026/11/electrical-load-calculation-kw-kva-amps.html",
    title: "Electrical Load Calculation: How to Calculate Electrical Load in kW, kVA, and Amps",
    sourceLabel: "Ampory Blog",
    relevanceEn: "Converting between kW, kVA, and amperes for equipment loads.",
    verifiedAt: "2026-12-06",
    usCalculatorSlugs: ["electrical-load-estimator", "three-phase-current", "motor-current"],
    usGuideSlugs: ["motor-horsepower-and-current"],
  },
  {
    url: "https://ampory.blogspot.com/2026/11/transformer-kva-full-load-current-calculation.html",
    title: "How to Calculate Transformer kVA and Full Load Current: Single-Phase and Three-Phase",
    sourceLabel: "Ampory Blog",
    relevanceEn: "kVA ratings and full-load current estimates for transformers.",
    verifiedAt: "2026-12-06",
    usCalculatorSlugs: ["transformer-sizing", "transformer-current", "transformer-load"],
    usGuideSlugs: [],
  },
  {
    url: "https://ampory.blogspot.com/2026/11/how-to-convert-amps-to-watts.html",
    title: "How to Convert Amps to Watts: Formula, Chart, and Examples",
    sourceLabel: "Ampory Blog",
    relevanceEn: "Amps, volts, power factor, and wattage for the amp–kW tools.",
    verifiedAt: "2026-12-06",
    usCalculatorSlugs: ["amp-to-kw", "single-phase-current"],
    usGuideSlugs: [],
  },
  {
    url: "https://ampory.blogspot.com/2026/11/how-to-calculate-conduit-fill.html",
    title: "How to Calculate Conduit Fill: NEC Rules, Formula, and Examples",
    sourceLabel: "Ampory Blog",
    relevanceEn: "Conduit occupancy concepts alongside the physical fill calculator.",
    verifiedAt: "2026-12-06",
    usCalculatorSlugs: ["conduit-fill-physical"],
    usGuideSlugs: ["conduit-fill-physical-explained"],
  },
  {
    url: "https://ampory.blogspot.com/2026/11/ev-charger-breaker-wire-size.html",
    title: "EV Charger Breaker and Wire Size: NEC Requirements and Calculations",
    sourceLabel: "Ampory Blog",
    relevanceEn: "Branch-circuit context for EV charger amperage inputs (not automatic NEC compliance).",
    verifiedAt: "2026-12-06",
    usCalculatorSlugs: ["ev-charger-amperage"],
    usGuideSlugs: [],
  },
];

/** US 보류·비공개 slug에 매핑이 붙지 않았는지 테스트·검토용 */
export const US_BLOCKED_CALCULATOR_SLUGS_FOR_BLOG = [
  "grounding-rod",
  "short-circuit",
  "voltage-drop-basics",
] as const;