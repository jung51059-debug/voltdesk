import type { Metadata } from 'next';
import { DataCenterPue } from '@/components/calculators/us/us-expansion-calculators';
import { internalCalculatorBySlug } from '@/lib/us/internal-calculators';
import { getUsCalculatorContent } from '@/lib/us/content/registry';
import { usPageMetadata } from '@/lib/seo-us';
import { UsCalculatorSeo } from '@/components/seo/us-calculator-seo';
import { EngineeringRelatedLinks } from '@/components/calculators/engineering-related-links';

const tool = internalCalculatorBySlug('data-center-pue')!;
export async function generateMetadata(): Promise<Metadata> {
  const overview = getUsCalculatorContent('data-center-pue')?.overview ?? 'Same-period site-energy PUE with explicit metering boundaries.';
  return usPageMetadata({ title: tool.title, description: overview, path: tool.href });
}
export default function InternalDataCenterPuePage() {
  const faqs = [
    { question: 'Can I mix kWh and MWh?', answer: 'Yes. Each energy input is converted to kWh; changing units preserves the entered amount.' },
    { question: 'Is this the ENERGY STAR PUE score?', answer: 'No. That evaluation uses source energy and additional measurement requirements. This calculator is a site-energy ratio estimate.' },
    { question: 'Does the scenario use my utility tariff?', answer: 'No. It multiplies energy change by an optional user rate and does not include demand, taxes or contract charges.' },
  ];
  return <><UsCalculatorSeo title={tool.title} description={getUsCalculatorContent('data-center-pue')!.overview} path={tool.href} domain="facility" faqs={faqs} showBreadcrumb /><DataCenterPue /><div className="mx-auto mt-8 max-w-3xl"><EngineeringRelatedLinks slug="data-center-pue" region="US" /></div></>;
}
