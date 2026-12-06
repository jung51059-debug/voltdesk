import {VacuumPressurePage} from '@/components/calculators/vacuum-pressure-page';
import {VACUUM_COPY} from '@/lib/data/vacuum-pressure-tools';
import {usPageMetadata} from '@/lib/seo-us';
export const metadata=usPageMetadata({title:VACUUM_COPY.en,description:VACUUM_COPY.introEn,path:'/us/tools/facility/vacuum-pressure-converter',indexable:false});
export default function Page(){return <VacuumPressurePage region="US"/>;}
