import type { UsGuideRecord } from './types';

/** Internal editorial candidate only. Never added to public discovery or the allowlist. */
export const INTERNAL_PUE_GUIDE: UsGuideRecord = {
  contentId: 'us-guide-data-center-pue', slug: 'data-center-pue-explained',
  title: 'Data Center PUE: Energy Boundaries and Interpretation',
  description: 'Understand a period site-energy ratio, matching metering scope, and the limits of constant-IT target scenarios.',
  category: 'systems', contentType: 'us_new', migrationStatus: 'NEW_US_CONTENT',
  publicationStatus: 'review', indexable: false, verificationStatus: 'VERIFIED',
  sections: [
    { heading: 'Use PUE to ask an infrastructure question', paragraphs: ['Site-energy PUE divides total facility energy by IT equipment energy for the same data center and measurement interval. Facility energy includes IT and supporting infrastructure within the declared boundary. Use it to examine infrastructure overhead; it does not measure the useful computing work performed.', 'Unlike energy intensity, the denominator is IT energy rather than floor area or production. Unlike electricity cost, PUE does not depend on the energy price. The Data Center PUE calculator estimates this site-energy ratio for a matching period and measurement boundary.'] },
    { heading: 'Define the measurement before doing the division', paragraphs: ['Record a common start-inclusive, end-exclusive interval and one data-center scope identifier for both inputs. The two meter locations differ, but the IT measurement must describe the IT subset of the same facility scope. A shared building needs an independently justified allocation; matching text identifiers cannot prove that allocation is correct.', 'Both energies must be positive and facility energy must be at least IT energy in this model. The calculator converts kWh and MWh to kWh before division: 1 MWh = 1000 kWh. Enter accumulated period energy, not an instantaneous kW reading. A shorter-period calculation is a period estimate, not an annual benchmark.'] },
    { heading: 'Worked example: ratio, overhead and shares', paragraphs: ['Use synthetic readings of 1500 kWh facility energy and 1000 kWh IT energy for 2025-01-01 through 2026-01-01, end exclusive, with the same declared data-center scope. Divide 1500 by 1000: PUE = 1.5. Subtract 1000 from 1500: non-IT energy = 500 kWh.', 'IT share is 1000/1500 × 100 = 66.666667%; non-IT share is 33.333333% at six displayed decimal places. PUE = 1 means the readings contain zero non-IT energy arithmetically. It does not establish error-free measurement or comprehensive environmental efficiency.'] },
    { heading: 'A target scenario holds IT energy constant', paragraphs: ['With the same 1000 kWh IT energy, an illustrative target PUE of 1.3 gives target facility energy 1000 × 1.3 = 1300 kWh. The difference from 1500 kWh is 200 kWh. At an entered flat 0.10 USD/kWh, estimated electricity cost difference is 20 USD. These numbers are synthetic, not recommendations or industry averages.', 'If the target exceeds the starting PUE, the model reports an energy increase. The comparison assumes IT energy, period and boundary stay unchanged; it cannot infer a savings project or predict a changing IT workload. Flat-rate multiplication excludes demand charges, taxes, schedules and contract conditions.'] },
    { heading: 'Know what this ratio leaves out', paragraphs: ['DOE distinguishes site energy from source energy; ENERGY STAR Portfolio Manager uses source-energy PUE in its evaluation context. This site-energy calculator does not reproduce that score, source conversion factors, ISO measurement procedures or certification.', 'Carbon emissions require energy-source and emissions-factor information. Water consumption requires water measurements. IT productivity requires a measure of useful computing output. A lower PUE alone cannot establish improvement in any of those outcomes. Compare similar boundaries and periods before interpreting trends.', 'The app checks input consistency only. It cannot verify meter accuracy, omitted loads, the truth of your scope declaration or the quality of an allocation. Preserve your measurement evidence for an independent technical review.'] },
  ],
  faqs: [
    { question: 'Can a low PUE certify an efficient IT workload?', answer: 'No. PUE compares facility and IT energy; it does not measure useful computing output or certify environmental performance.' },
    { question: 'Why must facility and IT periods match?', answer: 'The numerator and denominator must describe the same observation. Mismatched periods can change the ratio without any infrastructure change.' },
    { question: 'Where can I calculate electricity cost now?', answer: 'The public Energy Cost calculator estimates an energy-only cost from your inputs. It does not calculate the internal PUE measurement or a complete utility bill.' },
  ],
  references: [
    { title: 'DOE Best Practices Guide for Energy-Efficient Data Center Design', url: 'https://www.energy.gov/sites/default/files/2024-07/best-practice-guide-data-center-design.pdf', status: 'verified', note: 'Revised July 2024, printed p. 29: annual site-energy PUE and source-energy distinction; no benchmark tables reproduced.' },
    { title: 'ENERGY STAR Portfolio Manager Help', url: 'https://portfoliomanager.energystar.gov/pm/help', status: 'verified', note: 'PUE glossary: source-energy evaluation context; not implemented here.' },
  ],
  relatedCalculatorSlugs: ['data-center-pue', 'energy-cost', 'energy-intensity'],
  relatedGuideSlugs: [],
  sourceIds: ['doe-pue-2024', 'epa-pue'],
};
