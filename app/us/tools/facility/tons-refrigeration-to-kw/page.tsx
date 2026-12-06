import {HvacPage} from '@/components/calculators/hvac-page';
import {HVAC_COPY} from '@/lib/data/hvac-tools';
import {usPageMetadata} from '@/lib/seo-us';
const copy=HVAC_COPY['tons-refrigeration-to-kw'];
export const metadata=usPageMetadata({title:copy.en,description:copy.introEn,path:'/us/tools/facility/tons-refrigeration-to-kw',indexable:false});
export default function Page(){return <HvacPage kind="tons-refrigeration-to-kw" region="US"/>;}
