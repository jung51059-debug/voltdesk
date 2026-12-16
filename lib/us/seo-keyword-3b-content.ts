/** Phase 3-B editorial for two held US calculators (no allowlist change). */
export type Seo3bBlock = {
  pageTitle?: string;
  metaDescription?: string;
  sections: { title: string; text: string }[];
  faqs: { question: string; answer: string }[];
  links: { href: string; label: string }[];
};

export const usSeo3bContent: Record<string, Seo3bBlock> = {
  "phase-unbalance": {
    pageTitle: "Voltage Unbalance Calculator — Three-Phase RMS Line Voltages",
    metaDescription:
      "Compute voltage unbalance % from three simultaneous RMS line-to-line voltages using the arithmetic mean deviation method. Not VUF, not current unbalance, no pass/fail limits.",
    sections: [
      {
        title: "What is voltage unbalance?",
        text: "Voltage unbalance describes how far the three line-to-line RMS voltages deviate from their arithmetic average. This calculator uses the average-deviation percentage: 100 × (maximum absolute deviation from the mean) ÷ (mean line voltage). It is a scalar screening metric from three magnitude readings taken at the same time and under the same measurement conditions.",
      },
      {
        title: "Calculation formula",
        text: "Vavg = (VAB + VBC + VCA) ÷ 3. Unbalance % = 100 × max(|VAB − Vavg|, |VBC − Vavg|, |VCA − Vavg|) ÷ Vavg. Permuting the three inputs does not change the result. Scaling all three voltages by the same positive factor scales Vavg and the deviations equally, so the percentage is unchanged.",
      },
      {
        title: "Worked example",
        text: "Balanced 480 V lines: 480, 480, 480 → 0%. Slight imbalance: 480, 483, 477 → Vavg = 480 V, max deviation = 3 V → 0.625%. Larger spread: 460, 470, 480 → Vavg ≈ 470 V, max deviation = 10 V → about 2.12766%.",
      },
      {
        title: "Line-to-line voltage measurements",
        text: "Enter three RMS line-to-line voltages (AB, BC, CA) from the same observation. Line-to-neutral readings, phase angles, and sequence components are not used in this mode.",
      },
      {
        title: "Voltage vs current unbalance",
        text: "This page focuses on voltage magnitude unbalance from three line-line RMS values. Current unbalance on individual phases is a different quantity and is not inferred here. Negative-sequence voltage factor (VUF) requires phasor data and is not calculated in the avg-dev method.",
      },
      {
        title: "Calculation limitations",
        text: "The tool does not apply NEMA, IEC, or utility acceptance limits, does not predict motor heating or torque pulsation, and does not certify safe operation. When results are abnormal or equipment is sensitive to unbalance, use qualified metering, a phasor study, and manufacturer guidance.",
      },
    ],
    faqs: [
      {
        question: "Is this the same as negative-sequence VUF?",
        answer: "No. VUF uses symmetrical components and phase angles. This calculator only uses three line-line RMS magnitudes and the arithmetic mean deviation percentage.",
      },
      {
        question: "Does a low percentage guarantee motor safety?",
        answer: "No. The result is descriptive arithmetic only. Equipment impact depends on load, design, duty, and applicable standards reviewed by qualified personnel.",
      },
      {
        question: "What if my meter shows current unbalance instead?",
        answer: "Use measurements that match the quantity you need. This tool expects three simultaneous RMS line-to-line voltages in volts.",
      },
    ],
    links: [
      { href: "/us/tools/electrical/three-phase-current", label: "Three-phase current (balanced)" },
      { href: "/us/tools/electrical/transformer-load", label: "Transformer load ratio" },
      { href: "/us/tools/facility/energy-cost", label: "Electricity cost estimator" },
      { href: "/us/tools/electrical/power-factor", label: "Power factor triangle" },
    ],
  },
  thd: {
    pageTitle: "THD Calculator — RMS Harmonic Components",
    metaDescription:
      "Calculate total harmonic distortion (THD-F style) from a fundamental RMS magnitude and user-entered harmonic RMS magnitudes. Not a power-quality meter, not IEEE 519 compliance, not TDD.",
    sections: [
      {
        title: "What is total harmonic distortion?",
        text: "For the RMS magnitudes you enter, THD here means 100 × √(Σ Hn²) ÷ H₁, where H₁ is the fundamental RMS and Hn are higher-harmonic RMS magnitudes you supply. Harmonic order labels are not inferred; only the numeric RMS values you type are used.",
      },
      {
        title: "RMS harmonic calculation",
        text: "Harmonics are combined as the root-sum-square of their RMS magnitudes, then divided by the fundamental RMS and multiplied by 100 for a percentage. Reordering the harmonic list does not change the result. Voltage THD and current THD use the same formula; choose the quantity that matches your data.",
      },
      {
        title: "Fundamental component",
        text: "The fundamental must be a finite RMS value greater than zero. It represents H₁ in the denominator. Triplen, even, and odd harmonics are treated only as the magnitudes you enter—no automatic spectrum is assumed.",
      },
      {
        title: "Worked example",
        text: "Fundamental 100, harmonics 0 → 0%. Fundamental 100, harmonic 10 → 10%. Fundamental 100, harmonics 3 and 4 → √(9+16)=5 → 5%. Fundamental 100, harmonics 10 and 10 → √(200)≈14.14214 → about 14.14214%.",
      },
      {
        title: "Voltage and current THD",
        text: "Select voltage or current to label the result. The mathematics is identical; units follow your selection (V or A). Do not mix voltage harmonics with a current fundamental or vice versa.",
      },
      {
        title: "THD vs TDD",
        text: "THD is relative to the fundamental at the measurement point. Total demand distortion (TDD) relates harmonics to a demand current at a point of common coupling and is not calculated here.",
      },
      {
        title: "Measurement and calculation limitations",
        text: "This is an arithmetic calculator for supplied RMS numbers—not an FFT analyzer, not a power-quality recorder, and not an IEEE 519 compliance engine. Meter window, bandwidth, and harmonic orders must match the values you enter. Values above about 1e12 RMS are rejected to keep results numerically stable.",
      },
    ],
    faqs: [
      {
        question: "Does this apply IEEE 519 limits?",
        answer: "No. IEEE 519 limits depend on system voltage, PCC definition, and study scope. This tool does not fetch or compare regulatory limits.",
      },
      {
        question: "THD above 100%—is that an error?",
        answer: "Not automatically. Mathematically, harmonics can exceed the fundamental RMS you entered. Very large entries are blocked for numerical stability, not as a physics judgment.",
      },
      {
        question: "Why might my meter disagree?",
        answer: "Meters may exclude certain orders, use different windows, or report TDD. Enter only the RMS components that match your instrument export.",
      },
    ],
    links: [
      { href: "/us/tools/electrical/power-factor", label: "Power factor and triangle" },
      { href: "/us/tools/electrical/three-phase-current", label: "Three-phase current" },
      { href: "/us/tools/facility/energy-cost", label: "Facility electricity cost" },
    ],
  },
};