import {EnergyStoragePage} from '@/components/calculators/energy-storage-page';
import {STORAGE_COPY} from '@/lib/data/energy-storage-tools';
import {usPageMetadata} from '@/lib/seo-us';
const copy=STORAGE_COPY['battery-c-rate'];
export const metadata=usPageMetadata({title:copy.en,description:copy.introEn,path:'/us/tools/facility/battery-c-rate',indexable:false});
export default function Page(){return <EnergyStoragePage kind="battery-c-rate" region="US"/>;}
