import type { UsGuideRecord } from './types';

export const INTERNAL_SOLAR_PANELS_GUIDE: UsGuideRecord = {
  contentId: 'us-guide-solar-panels-needed',
  slug: 'how-many-solar-panels',
  title: 'How Many Solar Panels Do I Need?',
  description: 'When a peak-sun-hours energy balance is appropriate and what detailed models add.',
  category: 'systems',
  contentType: 'us_new',
  migrationStatus: 'NEW_US_CONTENT',
  publicationStatus: 'review',
  indexable: false,
  verificationStatus: 'VERIFIED',
  sections: [
    {
      heading: 'Start from your own energy and sun data',
      paragraphs: [
        'Use daily or monthly kWh, divide monthly by your stated day count, and supply peak sun hours and either a performance ratio or a loss percentage. The internal Solar Panel Calculator rounds panel count upward.',
        'This is the same energy-balance algebra as the KR solar-pv tool with US presentation. It is not NREL PVWatts and does not fetch weather.',
      ],
    },
  ],
  faqs: [
    { question: 'Does this design my inverter strings?', answer: 'No. String voltage, OCPD and rapid shutdown require separate engineering.' },
  ],
  references: [
    { title: 'NREL PVWatts (reference only — no API)', url: 'https://pvwatts.nrel.gov/', status: 'verified', note: 'Detailed hourly model; not integrated here.' },
  ],
  relatedCalculatorSlugs: ['solar-panel-calculator'],
  relatedGuideSlugs: [],
  sourceIds: [],
};

export const INTERNAL_EV_CHARGING_GUIDE: UsGuideRecord = {
  contentId: 'us-guide-ev-charging-cost',
  slug: 'ev-charging-cost-explained',
  title: 'How Much Does It Cost to Charge an Electric Car?',
  description: 'Battery SOC, charging efficiency, and grid kWh for one session.',
  category: 'practice',
  contentType: 'us_new',
  migrationStatus: 'NEW_US_CONTENT',
  publicationStatus: 'review',
  indexable: false,
  verificationStatus: 'VERIFIED',
  sections: [
    {
      heading: 'Usable capacity and efficiency',
      paragraphs: [
        'Enter usable battery kWh and SOC endpoints. Divide battery energy by charging efficiency to obtain grid energy. Multiply by your entered USD/kWh rate. Regional utility tariffs and public DCFC pricing are not looked up automatically.',
      ],
    },
  ],
  faqs: [{ question: 'Is this a utility bill?', answer: 'No. Demand charges, taxes and time-of-use are excluded unless you model them elsewhere.' }],
  references: [
    { title: 'DOE Alternative Fuels Data Center', url: 'https://afdc.energy.gov/fuels/electricity_stations.html', status: 'verified', note: 'Educational context only.' },
  ],
  relatedCalculatorSlugs: ['ev-charging-cost'],
  relatedGuideSlugs: [],
  sourceIds: [],
};