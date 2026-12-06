import {DataCenterPage} from '@/components/calculators/data-center-page';
import {DATA_CENTER_TOOLS} from '@/lib/data/data-center-tools';
import {toolMetadata} from '@/lib/seo';
export const metadata=toolMetadata(DATA_CENTER_TOOLS[0]);
export default function Page(){return <DataCenterPage kind="pue" region="KR"/>;}
