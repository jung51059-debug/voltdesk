import type { Metadata } from 'next';
import { ElectricalLoadEstimatorUs } from '@/components/calculators/us/us-f12-search-demand';
import { internalCalculatorBySlug } from '@/lib/us/internal-calculators';
import { getUsCalculatorContent } from '@/lib/us/content/registry';
import { usPageMetadata } from '@/lib/seo-us';
import { UsExpansionEditorial } from '@/components/calculators/us/us-expansion-editorial';

const tool = internalCalculatorBySlug('electrical-load-estimator')!;
export async function generateMetadata(): Promise<Metadata> {
  const overview = getUsCalculatorContent('electrical-load-estimator')?.overview ?? 'Connected and demand load from equipment rows.';
  return usPageMetadata({
    title: 'Electrical Load Calculator — Connected & Demand kW',
    description: overview,
    path: tool.href,
  });
}
export default function ElectricalLoadEstimatorPage() {
  return <><ElectricalLoadEstimatorUs /><UsExpansionEditorial slug="electrical-load-estimator" /></>;
}
