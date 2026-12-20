import { ElectricalPhase4a2Page } from '@/components/calculators/electrical-phase4a2-page';
import { PowerConversionWorkspace } from '@/components/calculators/power-conversion-workspace';
import { usPageMetadata } from '@/lib/seo-us';
export function generateMetadata() { return usPageMetadata({title:'Watts to Amps & Amps to Watts Calculator — A to kW',description:'Convert watts and amps in both directions for DC, single-phase AC and balanced three-phase AC. Includes W/kW output, voltage and power factor.',path:'/us/tools/electrical/amp-to-kw'}); }
export default function Page() { return <ElectricalPhase4a2Page slug="amp-to-kw" us><PowerConversionWorkspace us /></ElectricalPhase4a2Page>; }
