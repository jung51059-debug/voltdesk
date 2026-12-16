import type { Seo3bBlock } from "./seo-keyword-3b-content";

export type Seo3cBlock = Seo3bBlock;

export const usSeo3cContent: Record<string, Seo3cBlock> = {
  "generator-load-test": {
    pageTitle: "Generator Load Percentage Calculator — Balanced Three-Phase Measurements",
    metaDescription:
      "Compute generator kVA, kW and load percentage from RMS line voltage, line current and power factor. Measurement arithmetic only—not NFPA 110 acceptance or load-bank approval.",
    sections: [
      {
        title: "What this calculator does",
        text: "It summarizes balanced three-phase apparent power (kVA) and, when you enter power factor, real power (kW) from measured line-to-line voltage and line current. Load percentage compares measured kVA to rated kVA (and kW to rated kW when provided)—never kW against kVA.",
      },
      {
        title: "Calculation formulas",
        text: "S (kVA) = √3 × VLL × Iline ÷ 1000. P (kW) = S × PF when PF is supplied. Apparent load % = 100 × S ÷ Srated,kVA. Real-power load % = 100 × P ÷ Prated,kW only when both use kW.",
      },
      {
        title: "Worked examples",
        text: "Phase 3-A reference: 480 V, 420 A, PF 0.8, 625 kVA nameplate → ≈349.18 kVA, ≈55.87% apparent load, ≈279.35 kW. Second check: 480 V, 100 A, PF 0.8 → ≈83.138 kVA and ≈66.511 kW; vs a 100 kVA nameplate that is ≈83.14% apparent load.",
      },
      {
        title: "Balanced three-phase assumption",
        text: "The model assumes one line current and line-to-line voltage represent a balanced load. Unbalanced currents, neutral current and per-phase power are not reconstructed.",
      },
      {
        title: "What this is not",
        text: "Not NFPA 110 compliance, not load-bank test acceptance, not commissioning sign-off, not emergency power certification, and not engine thermal or transient evaluation. Over-100% load is a numeric comparison—not permission to operate beyond nameplate.",
      },
    ],
    faqs: [
      {
        question: "Is this the same as generator sizing?",
        answer: "No. Generator sizing tools estimate required capacity from loads and starting assumptions. This page only converts measurements you already have into kVA, kW and percentages.",
      },
      {
        question: "Can load percentage exceed 100%?",
        answer: "Yes, mathematically, when measured kVA exceeds the nameplate you enter. That does not certify safe operation—check manufacturer limits and test procedures separately.",
      },
      {
        question: "Does zero amperes mean the test passed?",
        answer: "Zero current yields zero calculated kW/kVA. It is not a no-load test approval—follow your test plan and manufacturer requirements.",
      },
    ],
    links: [
      { href: "/us/tools/facility/generator-load", label: "Generator loading (rated vs measured kW)" },
      { href: "/us/tools/electrical/three-phase-current", label: "Three-phase current" },
      { href: "/us/tools/electrical/power-factor", label: "Power factor" },
      { href: "/us/tools/facility/generator-fuel", label: "Generator fuel consumption" },
    ],
  },
  lux: {
    pageTitle: "Lux Calculator — Lumen Method Fixture Count",
    metaDescription:
      "Estimate average illuminance and luminaire count with the lumen method (UF, MF). Room dimensions in m or ft; results in lux with foot-candle equivalent—not photometric layout or code compliance.",
    sections: [
      {
        title: "Average illuminance (lumen method)",
        text: "Given target illuminance E (lux), floor area A (m²), lumens per luminaire Φ, utilization UF and maintenance MF, required fixtures N = ceil(E × A ÷ (Φ × UF × MF)). Installed average illuminance Eest = N × Φ × UF × MF ÷ A.",
      },
      {
        title: "Worked example",
        text: "10 luminaires × 3,000 lm, UF 0.6, MF 0.8, area 100 m² → E ≈ 144 lux (about 13.38 fc). The default US example uses a 10 m × 10 m room with target 144 lux to match this scenario.",
      },
      {
        title: "US units",
        text: "Room length and width accept meters or feet (converted internally). Target illuminance is entered in lux; the result panel includes an approximate foot-candle equivalent. There is no separate fc input field.",
      },
      {
        title: "Technical limits",
        text: "Not point-by-point photometrics, glare analysis, emergency lighting compliance or uniformity assessment. IES or OSHA space-by-space limits are not auto-judged.",
      },
    ],
    faqs: [
      {
        question: "Does this include a foot-candle unit selector?",
        answer: "You enter target lux. Foot-candles are shown as a converted result (1 fc ≈ 10.764 lux). Room size can be ft or m.",
      },
      {
        question: "Why is fixture count rounded up?",
        answer: "The engine uses ceil() so partial luminaires are not counted—document rounding when comparing to manufacturer layouts.",
      },
      {
        question: "Can this replace photometric software?",
        answer: "No. It is a single-zone average check only.",
      },
    ],
    links: [
      { href: "/us/tools/electrical/lighting-density", label: "Lighting power density" },
      { href: "/us/tools/facility/energy-cost", label: "Electricity cost estimator" },
      { href: "/us/tools/electrical/power-factor", label: "Power factor" },
    ],
  },
  "soil-resistivity": {
    pageTitle: "Soil Resistivity Calculator — Wenner Four-Electrode",
    metaDescription:
      "Apparent soil resistivity from equal Wenner spacing and measured resistance (ρ = 2πaR). Spacing in m or ft; Ω·m and Ω·ft shown. Not ground grid design or safety approval.",
    sections: [
      {
        title: "Wenner model",
        text: "For equal electrode spacing a and measured resistance R, apparent resistivity ρ = 2π a R with a in meters and R in ohms, giving Ω·m. This matches the shallow, uniform-soil form in the shared engine.",
      },
      {
        title: "Worked example",
        text: "a = 5 m, R = 10 Ω → ρ ≈ 314.16 Ω·m (≈1,030.7 Ω·ft). Entering equivalent spacing in feet after conversion yields the same resistivity.",
      },
      {
        title: "US units",
        text: "Electrode spacing accepts meters or feet. Results show Ω·m primary with an Ω·ft equivalent (1 Ω·m ≈ 3.28084 Ω·ft).",
      },
      {
        title: "Limits and safety scope",
        text: "Not ground rod resistance, touch/step voltage, grid design approval or IEEE 81 field procedure. Layered soils, depth corrections and electrode embedment are not modeled. UNVERIFIED: full IEEE Std 81-2012/2024 clause review beyond the elementary formula.",
      },
    ],
    faqs: [
      {
        question: "Is this apparent or true resistivity?",
        answer: "Apparent (bulk) resistivity from one spacing. Interpret with soil layering and seasonal moisture with qualified field methods.",
      },
      {
        question: "Can I size grounding rods here?",
        answer: "No. Use grounding studies and electrode tools appropriate to your design—this only converts R and spacing to ρ.",
      },
      {
        question: "Does this certify IEEE 81 compliance?",
        answer: "No. Follow instrument manuals and qualified procedures for electrode placement, testing and safety on site.",
      },
    ],
    links: [
      { href: "/us/tools/electrical/grounding-rod", label: "Grounding rod estimate (separate tool)" },
      { href: "/us/tools/electrical/earth-conductor", label: "Earth conductor sizing" },
      { href: "/us/tools/electrical/resistance", label: "Resistance calculator" },
    ],
  },
};
