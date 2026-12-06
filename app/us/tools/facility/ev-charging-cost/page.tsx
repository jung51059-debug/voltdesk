import type { Metadata } from 'next';
import { EvChargingCostUs } from '@/components/calculators/us/us-f12-search-demand';
import { internalCalculatorBySlug } from '@/lib/us/internal-calculators';
import { getUsCalculatorContent } from '@/lib/us/content/registry';
import { usPageMetadata } from '@/lib/seo-us';
import { UsExpansionEditorial } from '@/components/calculators/us/us-expansion-editorial';
import {EvCostModes} from '@/components/calculators/ev-cost-modes';
import {EvCostSupplement} from '@/components/calculators/ev-charging-page';

const tool = internalCalculatorBySlug('ev-charging-cost')!;
export async function generateMetadata(): Promise<Metadata> {
  const overview = getUsCalculatorContent('ev-charging-cost')?.overview ?? 'EV charging energy and cost from state-of-charge span.';
  return usPageMetadata({ title: tool.title, description: overview, path: tool.href });
}
export default function EvChargingCostPage() {
  return <><EvCostModes><EvChargingCostUs /><UsExpansionEditorial slug="ev-charging-cost" /></EvCostModes><EvCostSupplement/></>;
}
