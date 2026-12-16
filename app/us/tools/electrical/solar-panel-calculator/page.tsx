import type { Metadata } from 'next';
import { SolarPanelCalculatorUs } from '@/components/calculators/us/us-f12-search-demand';
import { internalCalculatorBySlug } from '@/lib/us/internal-calculators';
import { getUsCalculatorContent } from '@/lib/us/content/registry';
import { usPageMetadata } from '@/lib/seo-us';
import { UsExpansionEditorial } from '@/components/calculators/us/us-expansion-editorial';

const tool = internalCalculatorBySlug('solar-panel-calculator')!;
export async function generateMetadata(): Promise<Metadata> {
  const overview = getUsCalculatorContent('solar-panel-calculator')?.overview ?? 'Peak-sun-hours PV size and output estimator.';
  return usPageMetadata({
    title: 'Solar Panel Calculator — Peak Sun Hours & Output Estimate',
    description: overview,
    path: tool.href,
  });
}
export default function SolarPanelCalculatorPage() {
  return <><SolarPanelCalculatorUs /><UsExpansionEditorial slug="solar-panel-calculator" /></>;
}
