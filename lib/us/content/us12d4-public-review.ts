import type { UsCalculatorContent } from './types';

const guides: Record<string, string[]> = {
  'single-phase-current': ['kw-vs-kva'], 'three-phase-current': ['kw-vs-kva'],
  'amp-to-kw': ['kw-vs-kva'], 'kw-kva-hp': ['kw-vs-kva'],
  'power-factor': ['kw-vs-kva'], 'power-triangle': ['kw-vs-kva'], 'power-factor-correction': ['kw-vs-kva'],
  'motor-current': ['motor-horsepower-and-current'], 'motor-acceleration': ['motor-horsepower-and-current'],
  'transformer-load': ['kw-vs-kva'], 'transformer-current': ['kw-vs-kva'],
  'busbar': ['awg-and-kcmil-explained'], 'wire-size-converter': ['awg-and-kcmil-explained'],
  'cable-ampacity': ['understanding-wire-ampacity-user-input'],
  'conduit-fill-physical': ['conduit-fill-physical-explained', 'awg-and-kcmil-explained'],
  'contract-power-current': ['kw-vs-kva'],
  'data-center-pue': ['data-center-pue-explained'],
  'server-rack-power': ['data-center-pue-explained'],
  'ev-charging-time': ['ev-charging-cost-explained'],
  'ev-charger-amperage': ['ev-charging-cost-explained'],
  'ev-charging-cost': ['ev-charging-cost-explained'],
  'solar-panel-calculator': ['how-many-solar-panels'],
  'voltage-drop': ['voltage-drop-basics', 'awg-and-kcmil-explained'],
  'path-voltage-drop': ['voltage-drop-basics'],
};
const notes: Record<string, Partial<UsCalculatorContent>> = {
  'single-phase-current': { commonMistakes: 'Use the voltage across the actual two-wire load: 120 V line-to-neutral and 240 V split-phase line-to-line are different input scenarios. Neither uses √3. Efficiency is 1 for electrical input power; divide by efficiency only when the entered power represents useful output. This model does not calculate shared-neutral imbalance.' },
  'three-phase-current': { commonMistakes: 'Enter total balanced three-phase power and line-to-line voltage. For a nominal 208Y/120 source use 208 V for this balanced three-phase calculation, not 120 V. For 480Y/277 use 480 V. A 240 V delta example also uses line-to-line voltage; it does not establish a neutral. Use efficiency 1 for an electrical-input power basis.' },
  'motor-current': { commonMistakes: 'Power is mechanical shaft output, even when entered in kW. This tool always divides by motor efficiency to estimate electrical input. Do not enter measured electrical input kW here and divide by efficiency again; use a general current calculator with efficiency 1 for that basis.' },
  'energy-cost': { commonMistakes: 'Enter accumulated kWh and an energy rate in USD/kWh for the same scenario. An energy-only estimate omits demand charges, taxes, tiered or time-dependent tariffs and contract terms. Do not enter instantaneous kW as though it were kWh.' },
  'generator-fuel': { commonMistakes: 'A gallon field uses US liquid gallons, not Imperial gallons. Use the actual product fuel-consumption rate at the relevant electrical load; no universal generator fuel curve is supplied.' },
  'monthly-energy': { commonMistakes: 'Distinguish kW from kWh and check whether operating hours describe one day or the whole period. Do not multiply period hours by the number of days a second time.' },
  'ct-ratio': { limitations: 'Ideal current-ratio arithmetic only. Burden, saturation, accuracy class, polarity and safe installation are not evaluated. Never use this calculator as an instruction to open an energized CT secondary.' },
  'busbar': { commonMistakes: 'The cross-section is width × thickness × number of identical bars in mm²; current density is A/mm². A lower calculated current density does not establish thermal ampacity, enclosure cooling, terminal capability or fault withstand.' },
  'conduit-fill-physical': { commonMistakes: 'Use insulated outside cable area and actual raceway internal area in the same units. Nominal AWG metal area and conduit trade size are different quantities. The synthetic default areas are geometry examples, not manufacturer dimensions.' },
};

export function reviewUs12d4PublicContent(slug: string, content: UsCalculatorContent | undefined): UsCalculatorContent | undefined {
  if (!content) return content;
  return { ...content, ...notes[slug], relatedGuideSlugs: [...new Set([...(content.relatedGuideSlugs ?? []), ...(guides[slug] ?? [])])] };
}
