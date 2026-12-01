/** Page metadata for US-12F-1 tools now on the public allowlist; registry is not a publication gate. */
export const INTERNAL_US_CALCULATORS = [
  { id: 'us-tool-data-center-pue', slug: 'data-center-pue', href: '/us/tools/facility/data-center-pue', title: 'Data Center PUE — Site Energy', status: 'READY_FOR_RELEASE' },
  {
    id: 'us-tool-solar-panel-calculator',
    slug: 'solar-panel-calculator',
    href: '/us/tools/electrical/solar-panel-calculator',
    title: 'Solar Panel Calculator',
    status: 'READY_FOR_RELEASE',
  },
  {
    id: 'us-tool-ev-charging-cost',
    slug: 'ev-charging-cost',
    href: '/us/tools/facility/ev-charging-cost',
    title: 'EV Charging Cost Calculator',
    status: 'READY_FOR_RELEASE',
  },
  {
    id: 'us-tool-electrical-load-estimator',
    slug: 'electrical-load-estimator',
    href: '/us/tools/electrical/electrical-load-estimator',
    title: 'Electrical Load Estimator',
    status: 'READY_FOR_RELEASE',
  },
] as const;

export function internalCalculatorBySlug(slug: string) {
  return INTERNAL_US_CALCULATORS.find((t) => t.slug === slug);
}