import { allContentMappings } from '@/lib/us/content-mapping';
import { US_CALCULATOR_CATALOG } from '@/lib/us/calculator-catalog';
import { getPublishedTools } from '@/lib/data/tools';
import { getRegionalSwitchTarget } from './switch';
import type { RegionCode } from './config';

/** Project routing on the server; never ship calculator schemas/engines to the header. */
export function regionalSwitchTargets(region: RegionCode): Record<string, string> {
  const paths = new Set(['/', '/us']);
  for (const slug of ['data-center', 'hvac-cooling', 'ev-charging']) {
    paths.add(`/tools/categories/${slug}`);
    paths.add(`/us/tools/categories/${slug}`);
  }
  for (const slug of ['data-center-pue', 'server-rack-power','tons-refrigeration-to-kw','chiller-cop','chilled-water-flow','battery-round-trip-efficiency','battery-c-rate','ev-charging-time','ev-charger-amperage','ev-charging-cost','vacuum-pressure-converter']) {
    paths.add(`/tools/facility/${slug}`);
    paths.add(`/us/tools/facility/${slug}`);
  }
  for (const pair of allContentMappings()) { paths.add(pair.krPath); paths.add(pair.usPath); }
  for (const tool of getPublishedTools()) paths.add(tool.href);
  for (const entry of US_CALCULATOR_CATALOG) for (const domain of ['electrical', 'facility']) {
    paths.add(`/tools/${domain}/${entry.krSlug}`);
    paths.add(`/us/tools/${domain}/${entry.usSlug}`);
  }
  const target = region === 'KR' ? 'US' : 'KR';
  return Object.fromEntries([...paths].filter(p => region === 'US' ? p.startsWith('/us') : !p.startsWith('/us')).map(p => [p, getRegionalSwitchTarget(p, target)]));
}
