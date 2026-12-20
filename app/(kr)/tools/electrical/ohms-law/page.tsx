import { ElectricalPhase4a2Page } from '@/components/calculators/electrical-phase4a2-page';
import { KrOhmsLawWorkspace } from '@/components/calculators/kr-ohms-law-workspace';
import { getToolBySlug } from '@/lib/data/tools';
import { toolMetadata } from '@/lib/seo';
export function generateMetadata() { return toolMetadata(getToolBySlug('ohms-law')!); }
export default function Page() { return <ElectricalPhase4a2Page slug="ohms-law"><KrOhmsLawWorkspace /></ElectricalPhase4a2Page>; }
