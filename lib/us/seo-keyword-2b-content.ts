/** Editorial supplements for Phase 2-B US pages; no calculation tables or engines. */
export const usSeo2bContent: Record<
  string,
  {
    pageTitle?: string;
    metaDescription: string;
    sections: { title: string; text: string }[];
    faqs: { question: string; answer: string }[];
    links: { href: string; label: string }[];
  }
> = {
  'wire-size-converter': {
    pageTitle: 'Wire Size Converter — AWG, kcmil and mm²',
    metaDescription:
      'Convert nominal bare-conductor area between AWG, circular mils, kcmil and mm². Nearest-gauge lookup only; not wire ampacity, NEC sizing or insulated cable diameter.',
    sections: [
      {
        title: 'AWG, circular mil and kcmil',
        text: 'American Wire Gauge (AWG) labels nominal solid round-conductor diameter on a fixed geometric progression. A circular mil is the area of a circle one mil (0.001 in) in diameter; one kcmil is 1,000 circular mils (often written MCM). This page converts among AWG designations and SI area — it does not look up ampacity or approve a substitute conductor in service.',
      },
      {
        title: 'Bidirectional conversion and rounding',
        text: 'You can enter AWG (including 1/0–4/0), mm², circular mils or kcmil. AWG is discrete: the tool reports the nearest nominal area and the adjacent smaller and larger gauges when available. Custom mm² or kcmil values round for display but do not imply a code-selected wire size.',
      },
      {
        title: 'Worked example: 12 AWG',
        text: 'For 12 AWG the nominal area is about 3.308773 mm² (roughly 6.529947 kcmil). Entering 3.5 mm² shows 12 AWG as nearest and smaller, with 11 AWG as the next larger nominal area. These are geometry conversions from NIST circular-mil definitions — not interchangeability for ampacity or voltage drop.',
      },
    ],
    faqs: [
      {
        question: 'Is this a wire ampacity or NEC wire size calculator?',
        answer:
          'No. It converts nominal conductor cross-section only. Use the Wire Ampacity Calculator for user-supplied ampacity and factors, and a full design study for NEC conductor selection.',
      },
      {
        question: 'Can I convert mm² to AWG both ways?',
        answer:
          'Yes. Pick the input unit, enter a value, and read AWG and other units on output. AWG steps are fixed; arbitrary mm² maps to the closest gauge plus adjacent sizes.',
      },
      {
        question: 'Does matching mm² mean the same allowable current?',
        answer:
          'No. Equal nominal area does not guarantee the same ampacity, insulation, material, temperature rating or installation approval.',
      },
    ],
    links: [
      { href: '/us/tools/electrical/cable-ampacity', label: 'Wire Ampacity Calculator' },
      { href: '/us/tools/electrical/voltage-drop', label: 'Voltage Drop Calculator' },
      { href: '/us/references/awg-and-kcmil-explained', label: 'AWG and kcmil explained' },
    ],
  },
};
