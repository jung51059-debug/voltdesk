import {EvChargingPage} from '@/components/calculators/ev-charging-page';
import {EV_COPY} from '@/lib/data/ev-charging-tools';
import {usPageMetadata} from '@/lib/seo-us';
const c=EV_COPY['ev-charger-amperage'];
export const metadata=usPageMetadata({title:c.en,description:c.introEn,path:'/us/tools/facility/ev-charger-amperage',indexable:false});
export default function Page(){return <EvChargingPage kind="ev-charger-amperage" region="US"/>;}
