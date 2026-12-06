import {EnergyStoragePage} from '@/components/calculators/energy-storage-page';
import {STORAGE_TOOLS} from '@/lib/data/energy-storage-tools';
import {toolMetadata} from '@/lib/seo';
export const metadata=toolMetadata(STORAGE_TOOLS[1]);
export default function Page(){return <EnergyStoragePage kind="battery-c-rate" region="KR"/>;}
