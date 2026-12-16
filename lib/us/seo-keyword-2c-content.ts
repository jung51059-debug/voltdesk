/** Editorial supplements for Phase 2-C US pages; no engines or formulas. */
export const usSeo2cContent: Record<
  string,
  {
    pageTitle?: string;
    metaDescription: string;
    sections?: { title: string; text: string }[];
    faqs?: { question: string; answer: string }[];
    links?: { href: string; label: string }[];
  }
> = {
  "ohms-law": {
    pageTitle: "Ohm's Law Calculator — V, I, R & DC Power",
    metaDescription:
      "Solve passive DC resistor relations from any two of V, I, R and P. Positive inputs only; not AC impedance, series/parallel networks or voltage dividers.",
    sections: [
      {
        title: "Resistive DC model",
        text: "Enter any independent pair among voltage, current, resistance and dissipated power. The tool fills V=IR and P=VI. It does not split resistors or compute branch currents.",
      },
    ],
    faqs: [
      {
        question: "Does this compute series or parallel resistance?",
        answer: "No. One ideal resistor at one operating point only.",
      },
      {
        question: "Can I enter power factor?",
        answer: "No. Use power-factor or motor tools for AC loads.",
      },
    ],
    links: [
      { href: "/us/tools/electrical/power-factor", label: "Power Factor Calculator" },
      { href: "/us/tools/electrical/amp-to-kw", label: "Amps to kW Calculator" },
      { href: "/us/tools/electrical/voltage-drop", label: "Voltage Drop Calculator" },
    ],
  },
  "amp-to-kw": {
    pageTitle: "Amps to kW Calculator — Single & Three Phase",
    metaDescription:
      "Convert amps to kilowatts (or the reverse per form mode) at your voltage and power factor. Balanced AC steady state; not utility demand metering or NEC ampacity.",
    links: [
      { href: "/us/tools/electrical/power-factor", label: "Power Factor Calculator" },
      { href: "/us/tools/electrical/electrical-load-estimator", label: "Electrical Load Calculator" },
      { href: "/us/tools/electrical/ohms-law", label: "Ohm's Law Calculator" },
    ],
  },
  "power-factor": {
    pageTitle: "Power Factor Calculator — kW, kVA & kvar",
    metaDescription:
      "Displacement power factor from kW and kVA (or related inputs). Not harmonics/total PF analytics or automatic capacitor kvar sizing.",
    links: [
      { href: "/us/tools/electrical/amp-to-kw", label: "Amps to kW Calculator" },
      { href: "/us/tools/electrical/electrical-load-estimator", label: "Electrical Load Calculator" },
      { href: "/us/tools/electrical/voltage-drop", label: "Voltage Drop Calculator" },
    ],
  },
  "ev-charging-cost": {
    pageTitle: "EV Charging Cost Calculator — SOC & Grid kWh",
    metaDescription:
      "Session cost from battery SOC span, charging efficiency and your USD/kWh. No public charger map, TOU tariffs, taxes or card discounts.",
  },
};
