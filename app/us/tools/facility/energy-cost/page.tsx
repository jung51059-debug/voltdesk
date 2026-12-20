import { energyIntentSeo } from '@/lib/data/seo-phase4b';
import { Phase4bIntentSection } from '@/components/seo/phase4b-sections';
import { EnergyCostOperatingMode } from '@/components/calculators/energy-time-workspace';
import { UsGroupBPage } from '@/components/calculators/us/us-group-b-page';
import { GROUP_B_TOOLS } from '@/lib/us/group-b-tools';
import { usPageMetadata } from '@/lib/seo-us';
const spec = GROUP_B_TOOLS.find(t => t.slug === 'energy-cost')!;
export function generateMetadata() { return usPageMetadata({title:energyIntentSeo.us.title,description:energyIntentSeo.us.description,path:'/us/tools/facility/energy-cost'}); }
export default function Page() { return <><EnergyCostOperatingMode us billing={<UsGroupBPage spec={spec} extraFaqs={energyIntentSeo.us.faqs} />} /><Phase4bIntentSection kind="energy" us /></>; }
