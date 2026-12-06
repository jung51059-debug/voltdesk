import {DataCenterPage} from '@/components/calculators/data-center-page';
import {DATA_CENTER_TOOLS} from '@/lib/data/data-center-tools';
import {toolMetadata} from '@/lib/seo';
export const metadata=toolMetadata(DATA_CENTER_TOOLS[1]);
export default function Page(){return <DataCenterPage kind="rack" region="KR"/>;}
