/** Curated next steps, limited to the calculation's actual subject. No URL aliases. */
export const ENGINEERING_RELATED_SLUGS: Record<string, readonly string[]> = {
  'data-center-pue': ['server-rack-power', 'ups-capacity', 'chiller-cop', 'energy-intensity', 'energy-cost'],
  'server-rack-power': ['data-center-pue', 'ups-capacity', 'three-phase-current', 'chiller-cop', 'energy-cost'],
  'tons-refrigeration-to-kw': ['chiller-cop', 'chilled-water-flow', 'kw-kva-hp', 'vacuum-pressure-converter'],
  'chiller-cop': ['tons-refrigeration-to-kw', 'chilled-water-flow', 'data-center-pue', 'energy-cost', 'vacuum-pressure-converter'],
  'chilled-water-flow': ['tons-refrigeration-to-kw', 'chiller-cop', 'vacuum-pressure-converter', 'energy-cost'],
  'battery-capacity': ['battery-round-trip-efficiency', 'battery-c-rate', 'ups-backup-time', 'ups-capacity', 'ev-charging-time'],
  'battery-round-trip-efficiency': ['battery-capacity', 'battery-c-rate', 'energy-cost', 'monthly-energy'],
  'battery-c-rate': ['battery-capacity', 'battery-round-trip-efficiency', 'ev-charging-time', 'ups-backup-time'],
  'ups-capacity': ['server-rack-power', 'ups-backup-time', 'battery-capacity', 'kw-kva-hp'],
  'ups-backup-time': ['ups-capacity', 'battery-capacity', 'battery-c-rate', 'energy-cost'],
  'ev-charging-time': ['ev-charging-cost', 'ev-charger-amperage', 'battery-capacity', 'battery-c-rate'],
  'ev-charging-cost': ['ev-charging-time', 'ev-charger-amperage', 'energy-cost', 'monthly-energy'],
  'ev-charger-amperage': ['ev-charging-time', 'ev-charging-cost', 'single-phase-current', 'three-phase-current', 'voltage-drop'],
  'vacuum-pressure-converter': ['tons-refrigeration-to-kw', 'chiller-cop', 'chilled-water-flow'],
};
