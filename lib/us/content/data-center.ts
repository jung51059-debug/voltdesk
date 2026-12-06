import type {UsCalculatorContent} from './types';
import {DATA_CENTER_SOURCES,US_RACK_FAQS,US_RACK_DESCRIPTION} from '@/lib/data/data-center-tools';
export const US_RACK_CONTENT:UsCalculatorContent={
  overview:US_RACK_DESCRIPTION,
  howToUse:['Add electrical input watts per device and whole-number quantities.','Select single-phase or balanced three-phase, actual voltage and power factor.','Choose either target utilization or design margin, then single or A/B feeds.','Review normal sharing and the surviving-feed condition separately.'],
  workedExample:{title:'Ten 500 W devices at 208 V',narrative:'500 W × 10 = 5 kW. At 208 V single-phase, PF 1: 24.038462 A. Target utilization 80% needs 6.25 kW capacity and 30.048077 A. Normal A/B feeds each carry 2.5 kW; the survivor carries 5 kW.',expectedMetricLabel:'Rack load',expectedValueContains:'5'},
  understandingResults:'Connected kW describes the actual equipment input. Capacity includes one chosen reserve factor. Each A/B feed is checked against the full design capacity, not half.',
  practicalApplications:'Document rack power consumption, capacity assumptions and A/B feed-loss scenarios before a manufacturer review.',
  commonMistakes:'Adding two feed ratings as consumption, applying both reserve modes, using line-neutral voltage in the balanced three-phase formula, or treating nameplate input as measured demand.',
  limitations:'Equal sharing and full transfer are assumptions. No phase imbalance, transient, ampacity, breaker selection, PDU selection, UPS product sizing or code compliance determination.',
  safetyNotes:'Check actual equipment ratings and manufacturer transfer behavior.',
  codeAndJurisdictionNotes:'No regulatory sizing tables or automatic continuous-load multiplier is applied.',
  faqs:US_RACK_FAQS,
  references:[DATA_CENTER_SOURCES.power,DATA_CENTER_SOURCES.redundancy].map(s=>({...s,status:'verified',note:'Public power/redundancy reference; not proof of equipment suitability.'})),
  relatedCalculatorSlugs:['data-center-pue','ups-capacity','single-phase-current','three-phase-current','energy-cost'],
  relatedGuideSlugs:['data-center-pue-explained'],
};
