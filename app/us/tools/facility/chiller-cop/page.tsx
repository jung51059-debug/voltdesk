import {HvacPage} from '@/components/calculators/hvac-page';
import {HVAC_COPY} from '@/lib/data/hvac-tools';
import {usPageMetadata} from '@/lib/seo-us';
const copy=HVAC_COPY['chiller-cop'];
export const metadata=usPageMetadata({title:copy.en,description:copy.introEn,path:'/us/tools/facility/chiller-cop',indexable:false});
export default function Page(){return <HvacPage kind="chiller-cop" region="US"/>;}
