import {EvChargingPage} from '@/components/calculators/ev-charging-page';
import {EV_TOOLS} from '@/lib/data/ev-charging-tools';
import {toolMetadata} from '@/lib/seo';
export const metadata=toolMetadata(EV_TOOLS.find(t=>t.slug==='ev-charging-time')!);
export default function Page(){return <EvChargingPage kind="ev-charging-time" region="KR"/>;}
