import type { UsCalculatorContent, UsContentReference } from './types';
import { GROUP_B_TOOLS } from '@/lib/us/group-b-tools';
import { GROUP_C_TOOLS } from '@/lib/us/group-c-tools';
import { US_CABLE_TOOLS } from '@/lib/us/cable-tools';
import { US_NEW_TOOLS } from '@/lib/us/new-tools';
import { sourcesForCalculator } from '@/lib/us/sources/technical-sources';
import { US_ELECTRICAL_SAFETY_NOTE } from '@/lib/us/sources/electrical-safety';
import { PUE_EXAMPLE_EXPECTED } from '@/lib/us/verification/us12d3-fixtures';
import { DATA_CENTER_SOURCES } from '@/lib/data/data-center-tools';


const TYPE2_NOTE =
  'You supply table ampacity and correction factors from your adopted code document or manufacturer data. This site does not ship NEC ampacity tables.';

function refsFor(slug: string, extra: UsContentReference[] = []): UsContentReference[] {
  const sources=sourcesForCalculator(slug).map(s=>({title:s.documentTitle,url:s.sourceUrl,sourceId:s.sourceId,status:s.verificationStatus==='VERIFIED'?'verified' as const:s.verificationStatus==='PARTIAL'?'partial' as const:'pending' as const,note:`${s.verifiedClaim}. Scope: ${s.limitation}`}));
  return [...sources,...extra.map(r=>({...r,status:'pending' as const}))].filter((r,i,all)=>all.findIndex(x=>x.url===r.url)===i);
}

function fromGroupB(spec: (typeof GROUP_B_TOOLS)[number]): UsCalculatorContent {
  const primary = spec.metrics.find((m) => m.id === spec.checkMetric);
  const exampleFields = spec.fields.map((f) => `${f.label} = ${f.value} ${f.unit}`).join('; ');
  return {
    overview: spec.overview,
    howToUse: [
      'Confirm the measurement basis matches your equipment nameplate or test report.',
      `Enter ${spec.fields.map((f) => f.label.toLowerCase()).join(', ')} with consistent units.`,
      'Select alternate units on fields that support hp, kW, ft, or US gallons per hour where shown.',
      'Calculate and read each output metric in the units displayed.',
      'Compare results with manufacturer curves or your internal design checklist — not with an automatic code pass/fail.',
    ],
    workedExample: {
      title: `${spec.title} — default scenario`,
      narrative: `${exampleFields}. ${spec.formula}. Expected ${primary?.label}: ${Number(spec.expected.toFixed(6))} ${primary?.unit}.`,
      expectedMetricLabel: primary?.label ?? spec.checkMetric,
      expectedValueContains: String(Number(spec.expected.toFixed(4))),
    },
    understandingResults: spec.metrics.map((m) => `${m.label} is reported in ${m.unit}.`).join(' '),
    practicalApplications: spec.application,
    commonMistakes: `Check the basis of ${spec.fields.slice(0,2).map(f=>f.label.toLowerCase()).join(' and ')} before substituting data from another operating condition. ${spec.limitations}`,
    limitations: `${spec.limitations} Results are engineering estimates only — not NEC compliance, licensed design, or equipment approval.`,
    safetyNotes:
      US_ELECTRICAL_SAFETY_NOTE,
    codeAndJurisdictionNotes:
      'No National Electrical Code edition is applied inside this calculator. Where code tables are required, use Type 2 user-supplied values on the related Group C tools or your own documentation.',
    faqs: [
      {
        question: `How should I specify ${spec.fields[0].label.toLowerCase()}?`,
        answer: spec.fields.map((f) => `${f.label} (${f.units?.join('/') ?? f.unit})`).join('; '),
      },
      {
        question: `What does ${primary?.label.toLowerCase()} represent?`,
        answer: `${spec.formula}. With the example inputs the result is ${spec.expected.toFixed(4)} ${primary?.unit}. ${spec.application}`,
      },
      {
        question: 'What are the main limitations?',
        answer: spec.limitations,
      },
    ],
    references: refsFor(spec.slug, [
      {
        title: 'Group B technical note',
        url: spec.sourceUrl,
        status: spec.sourceStatus,
        note: 'Calculator-specific scope; confirm against manufacturer data.',
      },
    ]),
    relatedCalculatorSlugs: [],
    relatedGuideSlugs: [],
  };
}

function fromGroupC(spec: (typeof GROUP_C_TOOLS)[number]): UsCalculatorContent {
  const primary = spec.metrics.find((m) => m.id === spec.checkMetric);
  const type2 = spec.implType === 'TYPE2_USER_SUPPLIED';
  return {
    overview: spec.overview,
    howToUse: [
      'Read the implementation type in the dev banner: engineering physics or user-supplied code values.',
      'Enter only quantities you can defend with drawings, nameplates, or documents you already verified.',
      type2 ? TYPE2_NOTE : 'Do not treat symmetric fault current as interrupting rating approval.',
      'Calculate and export mentally to your study — this page does not certify coordination.',
    ],
    workedExample: {
      title: spec.title,
      narrative: `${spec.fields.map((f) => `${f.id}=${f.value}`).join(', ')}. ${spec.formula}. Expected ${primary?.label}: ${Number(spec.expected.toFixed(4))} ${primary?.unit}.`,
      expectedMetricLabel: primary?.label ?? spec.checkMetric,
      expectedValueContains: String(Number(spec.expected.toFixed(4))),
    },
    understandingResults: spec.codeNotes,
    practicalApplications: spec.application,
    commonMistakes: type2
      ? 'Entering AWG size alone as ampacity, or copying table values you have not licensed for reuse on this site.'
      : 'Using symmetrical short-circuit current as arc-flash energy or breaker shipment approval.',
    limitations: spec.limitations,
    safetyNotes:
      'Protection, fault, and ampacity studies affect personnel safety. Qualified personnel must review utility data and manufacturer curves.',
    codeAndJurisdictionNotes: spec.codeNotes,
    faqs: [
      {
        question: 'Does this tool apply NEC automatically?',
        answer: 'No. Type 3 code-table automation is disabled until NFPA data rights are verified. This page is Type 1 or Type 2 only.',
      },
      {
        question: 'What jurisdiction applies?',
        answer: 'Unspecified. Confirm the edition adopted by your authority having jurisdiction before using any user-entered table value.',
      },
    ],
    references: refsFor(spec.slug),
    relatedCalculatorSlugs: [],
    relatedGuideSlugs: type2 ? ['understanding-wire-ampacity-user-input'] : [],
  };
}

const CABLE_OVERVIEW: Record<string, string> = {
  'cable-impedance': 'Series impedance of a conductor segment from resistance, reactance, or theoretical size data at operating temperature.',
  'cable-resistance': 'DC and AC resistance estimates from material, cross-section, and temperature coefficients you select.',
  'voltage-drop': 'Voltage drop and loss for a single segment using your length in feet or meters and conductor data.',
  'path-voltage-drop': 'Accumulated drop across multiple segments with a user-defined path — no utility or code pass/fail.',
  'cable-parallel': 'Equivalent resistance for parallel conductors carrying the same current share.',
};

function fromCable(slug: string, title: string): UsCalculatorContent {
  return {
    overview: CABLE_OVERVIEW[slug] ?? title,
    howToUse: [
      'Choose phase, connection, and load voltage (120 V, 240 V split, or three-phase line-to-line as labeled).',
      'Enter one-way length in ft or m and nominal conductor area in mm² or via AWG converter.',
      'Use manufacturer R/X per kft or Ω/kft when available; theoretical mode uses resistivity models only.',
      'Calculate drop in volts and percent — compare to your project limit, not an embedded code table.',
    ],
    workedExample: {
      title: 'Default 100 ft copper segment',
      narrative:
        '100 ft one-way, 3.31 mm² copper, 20 A, 0.9 PF, 120 V single-phase — run the calculator with defaults and read accumulated drop.',
      expectedMetricLabel: 'Voltage drop',
      expectedValueContains: 'engine-default',
    },
    understandingResults: 'Drop is returned in volts and percent of the voltage basis you selected.',
    practicalApplications: 'Feeder checks, tie-in studies, and teaching I×Z relationships with explicit units.',
    commonMistakes:
      'Using AWG nominal copper area as insulated outside diameter, mixing split-phase line-to-neutral voltage with three-phase formulas, or enabling KEC review modes on the US site.',
    limitations: 'No NEC Chapter 9 table lookup. Harmonic derating and ambient temperature factors beyond the form are excluded.',
    safetyNotes: 'Voltage drop does not predict shock or arc-flash hazard. Verify qualified installation practices on site.',
    codeAndJurisdictionNotes: 'Optional code review flags for Korea are disabled for en-US routes.',
    faqs: [
      {
        question: 'Feet or meters?',
        answer: 'Select one-way length units per segment. Internal geometry uses SI; the UI converts for you.',
      },
      {
        question: 'Where do R and X values come from?',
        answer: 'Manufacturer data sheets or theoretical resistivity — never from an unverified NEC table copy on this site.',
      },
    ],
    references: refsFor(slug),
    relatedCalculatorSlugs: ['wire-size-converter', 'voltage-drop'],
    relatedGuideSlugs: ['voltage-drop-basics', 'awg-and-kcmil-explained'],
  };
}

function fromConduitPhysical(): UsCalculatorContent {
  return {
    overview:
      'Physical raceway fill using insulated conductor cross-sectional areas you supply. No NEC Chapter 9 table is embedded.',
    howToUse: [
      'Enter raceway internal area from manufacturer data or field measurement.',
      'Add each conductor group with area in mm² and count.',
      'Read fill percentage and compare to limits from your own code document.',
    ],
    workedExample: {
      title: '178 mm² raceway, two conductor groups',
      narrative: '178 mm² conduit; 3×3.31 mm² + 1×5.26 mm² ⇒ about 8.53 % fill.',
      expectedMetricLabel: 'Fill',
      expectedValueContains: '8.53',
    },
    understandingResults: 'Percentage is physical area sum ÷ raceway area only.',
    practicalApplications: 'Drafting tray-fill checks when actual insulation OD is known.',
    commonMistakes: 'Using bare AWG cross-section as insulated area, or assuming this percent equals NEC compliance.',
    limitations: 'Allowable fill percentages and conduit trade sizes from NEC are not applied automatically.',
    safetyNotes: 'Overfilled raceways affect pulling tension and heat dissipation — verify in the field.',
    codeAndJurisdictionNotes: 'Type 1 physical only; see conduit-fill-physical guide for terminology.',
    faqs: [
      {
        question: 'Can I enter conduit trade size?',
        answer: 'Not in this US-4 pilot — enter measured internal area only.',
      },
      {
        question: 'Is this NEC approved fill?',
        answer: 'No automatic approval. You compare the percent to your own code reference.',
      },
    ],
    references: refsFor('conduit-fill-physical'),
    relatedCalculatorSlugs: [],
    relatedGuideSlugs: ['conduit-fill-physical-explained'],
  };
}

function fromNew(slug: string): UsCalculatorContent {
  if (slug === 'ohms-law') {
    return {
      overview: 'Ohm’s law and DC power for a passive resistive element: solve for V, I, R, or P from any two independent positives.',
      howToUse: [
        'Pick the pair of known quantities (V–I, V–R, I–R, or power pairs).',
        'Enter positive finite values only.',
        'Calculate V, I, R, and P consistently.',
      ],
      workedExample: {
        title: '12 V and 2 A',
        narrative: 'V=12 V, I=2 A ⇒ R=6 Ω, P=24 W.',
        expectedMetricLabel: 'Power',
        expectedValueContains: '24',
      },
      understandingResults: 'All four quantities are tied by V=IR and P=VI.',
      practicalApplications: 'Bench checks, training, and quick validation of instrument readings.',
      commonMistakes: 'Entering zero or negative values, or applying the resistive model to motor windings under load.',
      limitations: 'DC resistive model only — no impedance or power factor.',
      safetyNotes: US_ELECTRICAL_SAFETY_NOTE,
      faqs: [
        {
          question: 'Why must inputs be positive?',
          answer: 'The passive resistor sign convention fixes one quadrant only.',
        },
        {
          question: 'AC circuits?',
          answer: 'Use RLC or motor tools with explicit reactance — not this page.',
        },
      ],
      references: refsFor(slug, [
        {
          title: 'OpenStax — Electrical energy and power',
          url: 'https://openstax.org/books/university-physics-volume-2/pages/9-5-electrical-energy-and-power',
          status: 'verified',
          note: 'P=IV verified for DC resistive loads.',
        },
      ]),
      relatedCalculatorSlugs: ['single-phase-current', 'amp-to-kw', 'power-factor', 'voltage-drop'],
      relatedGuideSlugs: [],
    };
  }
  return {
    overview: 'Convert between AWG, kcmil, circular mil, and mm² using nominal cross-section definitions used for communication — not ampacity.',
    howToUse: [
      'Enter a size in AWG, kcmil, or mm².',
      'Read equivalent areas in all supported units.',
      'Compare with manufacturer insulated outside diameters separately for conduit fill.',
      'Do not treat converted mm² as NEC ampacity.',
    ],
    workedExample: {
      title: '12 AWG',
      narrative: '12 AWG nominal conductor area ≈ 3.31 mm².',
      expectedMetricLabel: 'Area',
      expectedValueContains: '3.31',
    },
    understandingResults: 'Output includes mm², kcmil, and cmil for the same nominal conductor.',
    practicalApplications: 'Translate data sheets when mixing metric and US customary projects.',
    commonMistakes: 'Treating converted mm² as NEC ampacity or as insulated outside diameter.',
    limitations: 'Does not select overcurrent protection or conduit fill.',
    faqs: [
      {
        question: 'Is AWG the same as cross-section in code tables?',
        answer: 'AWG names a wire size class; ampacity still depends on insulation, ambient, and code tables you verify elsewhere.',
      },
      {
        question: '4/0 AWG?',
        answer: 'Enter as 4/0 in the AWG field for kcmil-class sizes.',
      },
    ],
    references: refsFor(slug),
    relatedCalculatorSlugs: ['voltage-drop'],
    relatedGuideSlugs: ['awg-and-kcmil-explained'],
  };
}

const F12_SLUGS = new Set([
  'data-center-pue',
  'solar-panel-calculator',
  'ev-charging-cost',
  'electrical-load-estimator',
]);

function fromF12Expansion(slug: string): UsCalculatorContent {
  const sharedLimit =
    'Results are planning estimates only — not licensed design, utility interconnection approval, or NEC service sizing.';
  if (slug === 'data-center-pue') {
    return {
      overview:
        'Power Usage Effectiveness (PUE) as same-period facility energy divided by IT equipment energy, with explicit metering boundaries you describe.',
      howToUse: [
        'Enter facility and IT energy for the same calendar period (start inclusive, end exclusive).',
        'Keep identical scope labels for facility and IT readings (e.g. data-hall-only vs whole-building).',
        'Use kWh or MWh consistently — not kW snapshots.',
        'Optionally model a target PUE with constant IT energy and a USD/kWh rate for rough savings.',
      ],
      workedExample: {
        title: '1.5 PUE over one year',
        narrative:
          '1500 kWh facility energy, 1000 kWh IT energy over 2025-01-01…2026-01-01 with matched boundaries ⇒ PUE = 1.5, 500 kWh non-IT overhead.',
        expectedMetricLabel: 'PUE',
        expectedValueContains: String(PUE_EXAMPLE_EXPECTED.pue),
      },
      understandingResults:
        'PUE ≥ 1. All overhead appears in non-IT kWh. IT share and non-IT share are percentages of facility energy for the same period.',
      practicalApplications: 'Capacity planning, efficiency reviews, and comparing like-scoped readings across sites.',
      commonMistakes:
        'Mixing partial-month IT reads with annual facility totals, using source energy instead of site energy, or comparing meters with different boundaries.',
      limitations:
        'Not source-energy PUE, ENERGY STAR score, or carbon-adjusted intensity. Scenario savings assume constant IT energy and a flat rate.',
      safetyNotes: US_ELECTRICAL_SAFETY_NOTE,
      codeAndJurisdictionNotes: 'No code edition is applied; confirm organizational PUE definitions before external reporting.',
      faqs: [
        {
          question: 'What PUE is “good”?',
          answer:
            'Interpretation depends on climate, redundancy tier, and measurement boundary. This tool only evaluates the arithmetic ratio you enter.',
        },
        {
          question: 'Can IT exceed facility energy?',
          answer: 'No — facility energy must be at least IT energy for the same scope and period.',
        },
      ],
      references: [
        ...refsFor(slug),
        {
          title: DATA_CENTER_SOURCES.grid.title,
          url: DATA_CENTER_SOURCES.grid.url,
          sourceId: 'green-grid-pue-overview',
          status: 'partial' as const,
          note: DATA_CENTER_SOURCES.grid.note ?? '',
        },
        {
          title: DATA_CENTER_SOURCES.iso.title,
          url: DATA_CENTER_SOURCES.iso.url,
          sourceId: 'iso-30134-2-listing',
          status: 'partial' as const,
          note: DATA_CENTER_SOURCES.iso.note ?? '',
        },
      ].filter((r, i, all) => all.findIndex((x) => x.url === r.url) === i),
      relatedCalculatorSlugs: ['energy-cost', 'energy-intensity'],
      relatedGuideSlugs: ['data-center-pue-explained'],
    };
  }
  if (slug === 'solar-panel-calculator') {
    return {
      overview:
        'Solar panel calculator: estimate required DC capacity or daily/monthly kWh generation from user-supplied peak sun hours, panel wattage and performance ratio or loss percent. Not PVWatts, weather lookup or payback.',
      howToUse: [
        'Mode A (size): enter daily or monthly kWh target, PSH, performance ratio or loss %, and panel rated watts.',
        'Mode B (output): enter installed panel count and the same performance inputs.',
        'Optional tariff fields estimate bill impact — they do not model net metering rules.',
        'Treat PSH as a site average, not an hourly production guarantee.',
      ],
      workedExample: {
        title: '30 kWh/day with 5 PSH',
        narrative:
          '30 kWh/day, 5 peak sun hours, PR 0.8, 400 W panels ⇒ about 7.5 kW system (19 panels, 7.6 kW installed) and ~30.4 kWh/day expected.',
        expectedMetricLabel: 'Required system kW',
        expectedValueContains: '7.5',
      },
      understandingResults:
        'Required kW divides daily energy by (PSH × PR). Panel count rounds up to whole modules; installed kW may exceed the minimum.',
      practicalApplications: 'Early rooftop screening, owner education, and cross-checking contractor proposals.',
      commonMistakes:
        'Using nameplate kW instead of kWh targets, ignoring inverter clipping, or assuming PSH from a distant weather station.',
      limitations:
        'Simple PSH model — no regional irradiance API, hourly weather, battery sizing, install cost, payback or guaranteed savings. Not PVWatts, shading analysis, or NEC Article 690 conductor design.',
      safetyNotes: US_ELECTRICAL_SAFETY_NOTE,
      faqs: [
        {
          question: 'Performance ratio vs system loss?',
          answer:
            'Enter either PR (0–1) or a loss percent. They are inverses in the default form — do not combine both.',
        },
        {
          question: 'Does this size breakers or feeders?',
          answer: 'No. Use qualified design tools and the authority having jurisdiction for interconnection.',
        },
        {
          question: 'Does it fetch local sun hours automatically?',
          answer: 'No. Enter your own average peak sun hours per day. Real output varies with climate, tilt, azimuth, shading and equipment losses.',
        },
      ],
      references: refsFor(slug),
      relatedCalculatorSlugs: ['energy-cost', 'monthly-energy'],
      relatedGuideSlugs: ['how-many-solar-panels'],
    };
  }
  if (slug === 'ev-charging-cost') {
    return {
      overview:
        'EV charging cost calculator: battery kWh and SOC span to grid kWh, multiply by your USD/kWh. Optional Level-2 input kW estimates charge duration — not public station pricing, TOU schedules or tax.',
      howToUse: [
        'Enter usable battery capacity and current/target SOC (%).',
        'Set charging efficiency on the AC-to-battery path (not DC fast-charge curves).',
        'Add USD/kWh for session cost; optional level-2 input kW estimates charge duration.',
        'Monthly session counts apply the same per-session energy — not time-of-use schedules.',
      ],
      workedExample: {
        title: '20% → 80% on a 75 kWh pack',
        narrative:
          '75 kWh usable, 20%→80% SOC, 90% efficiency, $0.16/kWh ⇒ 45 kWh to battery, 50 kWh from grid, about $8.00 session cost.',
        expectedMetricLabel: 'Grid energy',
        expectedValueContains: '50',
      },
      understandingResults:
        'Battery kWh is capacity × SOC span. Grid kWh divides by charging efficiency. Equal SOC yields zero energy.',
      practicalApplications: 'Fleet budgeting, home charger planning, and comparing efficiency assumptions.',
      commonMistakes:
        'Using gross battery capacity instead of usable, ignoring efficiency, or treating charger nameplate kW as sustained input.',
      limitations:
        'No charging curve taper, demand charges, session fees beyond optional flat fee, or battery thermal limits.',
      safetyNotes: US_ELECTRICAL_SAFETY_NOTE,
      faqs: [
        {
          question: 'Why is grid energy higher than battery energy?',
          answer: 'AC charging losses and on-board conversion appear as efficiency below 100%.',
        },
        {
          question: 'Can I model DC fast charging?',
          answer: 'Not in this form — efficiency and power assumptions differ from sustained AC input.',
        },
      ],
      references: refsFor(slug),
      relatedCalculatorSlugs: [],
      relatedGuideSlugs: ['ev-charging-cost-explained'],
    };
  }
  return {
    overview:
      'Electrical load calculator: sum connected watts from equipment rows, apply your demand factor for planning kW, and estimate current at user voltage and power factor — not NEC Article 220 residential service sizing.',
    howToUse: [
      'Enter quantity and nameplate watts for each of the two equipment lines.',
      'Enter demand factor (0–1] applied to connected kW for planning demand.',
      'Choose single- or three-phase and line voltage for current estimates at your stated power factor.',
      'Optional hours multiply demand kW into kWh — not a 8760 h annual profile.',
    ],
    workedExample: {
      title: 'Two 1500 W + one 1000 W at 0.8 demand',
      narrative:
        '2×1500 W + 1×1000 W connected ⇒ 4.0 kW; demand factor 0.8 ⇒ 3.2 kW demand at 240 V single-phase, PF 1.',
      expectedMetricLabel: 'Demand kW',
      expectedValueContains: '3.2',
    },
    understandingResults:
      'Connected kW sums nameplate × qty. Demand kW multiplies by the factor. Current uses real power and user PF — not NEC Table demand loads.',
    practicalApplications: 'Panel schedules, small facility planning, and teaching load factor effects.',
    commonMistakes:
      'Treating nameplate as measured demand, using line-to-line voltage on single-phase without checking connection, or PF 1 on motor-heavy lists.',
    limitations: `${sharedLimit} Not NEC Article 220 service or feeder sizing.`,
    safetyNotes: US_ELECTRICAL_SAFETY_NOTE,
    codeAndJurisdictionNotes: 'No automatic demand load tables — you supply the factor from your study.',
    faqs: [
      {
        question: 'Why not sum kVA with vectors?',
        answer:
          'This tool uses scalar watts and one global PF. Diverse loads with leading/lagging mix need a detailed study.',
      },
      {
        question: 'Can demand exceed connected?',
        answer: 'No — demand factor must be positive and not greater than 1.',
      },
      {
        question: 'Is this a NEC residential load calculation?',
        answer:
          'No. You supply one demand factor for connected kW. It does not apply NEC Table 220 demand loads, service neutral sizing or automatic feeder approval.',
      },
    ],
    references: refsFor(slug),
    relatedCalculatorSlugs: ['single-phase-current', 'three-phase-current', 'power-factor', 'energy-cost'],
    relatedGuideSlugs: [],
  };
}

export function contentFromSpec(slug: string): UsCalculatorContent | undefined {
  const b = GROUP_B_TOOLS.find((t) => t.slug === slug);
  if (b) return fromGroupB(b);
  const c = GROUP_C_TOOLS.find((t) => t.slug === slug);
  if (c) return fromGroupC(c);
  const cable = US_CABLE_TOOLS.find((t) => t.slug === slug);
  if (cable) return fromCable(cable.slug, cable.title);
  if (slug === 'conduit-fill-physical') return fromConduitPhysical();
  const nw = US_NEW_TOOLS.find((t) => t.slug === slug);
  if (nw) return fromNew(nw.slug);
  if (F12_SLUGS.has(slug)) return fromF12Expansion(slug);
  return undefined;
}
