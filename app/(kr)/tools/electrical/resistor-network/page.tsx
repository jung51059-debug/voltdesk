import { ElectricalPhase4a2Page } from '@/components/calculators/electrical-phase4a2-page';
import { ResistorNetworkWorkspace } from '@/components/calculators/resistor-network-workspace';
import { getToolBySlug } from '@/lib/data/tools';
import { toolMetadata } from '@/lib/seo';
export function generateMetadata() { return toolMetadata(getToolBySlug('resistor-network')!); }
export default function Page() { return <ElectricalPhase4a2Page slug="resistor-network"><ResistorNetworkWorkspace /></ElectricalPhase4a2Page>; }
