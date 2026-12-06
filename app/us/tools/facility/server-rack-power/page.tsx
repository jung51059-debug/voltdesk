import {DataCenterPage} from '@/components/calculators/data-center-page';
import {US_RACK_DESCRIPTION} from '@/lib/data/data-center-tools';
import {usPageMetadata} from '@/lib/seo-us';
export const metadata=usPageMetadata({title:'Server Rack Power Calculator',description:US_RACK_DESCRIPTION,path:'/us/tools/facility/server-rack-power',indexable:false});
export default function Page(){return <DataCenterPage kind="rack" region="US"/>;}
