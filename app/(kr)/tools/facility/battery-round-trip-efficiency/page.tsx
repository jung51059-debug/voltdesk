import {EnergyStoragePage} from '@/components/calculators/energy-storage-page';
import {STORAGE_TOOLS} from '@/lib/data/energy-storage-tools';
import {toolMetadata} from '@/lib/seo';
export const metadata=toolMetadata(STORAGE_TOOLS[0]);
export default function Page(){return <EnergyStoragePage kind="battery-round-trip-efficiency" region="KR"/>;}
