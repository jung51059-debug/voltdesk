import {VacuumPressurePage} from '@/components/calculators/vacuum-pressure-page';
import {VACUUM_TOOL} from '@/lib/data/vacuum-pressure-tools';
import {toolMetadata} from '@/lib/seo';
export const metadata=toolMetadata(VACUUM_TOOL);
export default function Page(){return <VacuumPressurePage region="KR"/>;}
