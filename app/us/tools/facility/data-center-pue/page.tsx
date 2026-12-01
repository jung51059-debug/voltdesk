import type { Metadata } from 'next';
import { DataCenterPue } from '@/components/calculators/us/us-expansion-calculators';
import { internalCalculatorBySlug } from '@/lib/us/internal-calculators';
import { getUsCalculatorContent } from '@/lib/us/content/registry';
import { usPageMetadata } from '@/lib/seo-us';

const tool = internalCalculatorBySlug('data-center-pue')!;
export async function generateMetadata(): Promise<Metadata> {
  const overview = getUsCalculatorContent('data-center-pue')?.overview ?? 'Same-period site-energy PUE with explicit metering boundaries.';
  return usPageMetadata({ title: tool.title, description: overview, path: tool.href });
}
export default function InternalDataCenterPuePage() {
  return <DataCenterPue />;
}