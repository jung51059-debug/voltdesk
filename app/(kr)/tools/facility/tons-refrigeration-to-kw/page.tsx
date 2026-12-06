import {HvacPage} from '@/components/calculators/hvac-page';
import {HVAC_TOOLS} from '@/lib/data/hvac-tools';
import {toolMetadata} from '@/lib/seo';
export const metadata=toolMetadata(HVAC_TOOLS[0]);
export default function Page(){return <HvacPage kind="tons-refrigeration-to-kw" region="KR"/>;}
