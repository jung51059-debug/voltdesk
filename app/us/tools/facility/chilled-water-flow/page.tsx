import {HvacPage} from '@/components/calculators/hvac-page';
import {HVAC_COPY} from '@/lib/data/hvac-tools';
import {usPageMetadata} from '@/lib/seo-us';
const copy=HVAC_COPY['chilled-water-flow'];
export const metadata=usPageMetadata({title:copy.en,description:copy.introEn,path:'/us/tools/facility/chilled-water-flow',indexable:false});
export default function Page(){return <HvacPage kind="chilled-water-flow" region="US"/>;}
