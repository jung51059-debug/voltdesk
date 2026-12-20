import { ElectricalPhase4a2Page } from '@/components/calculators/electrical-phase4a2-page';
import { PowerConversionWorkspace } from '@/components/calculators/power-conversion-workspace';
import { getToolBySlug } from '@/lib/data/tools';
import { toolMetadata } from '@/lib/seo';
export function generateMetadata() { return toolMetadata({ ...getToolBySlug('amp-to-kw')!, metaTitle: '와트 암페어 계산기 — W↔A 변환과 A→kW', metaDescription: '와트 암페어 계산기로 전력 W/kW와 전류 A를 양방향 변환합니다. DC, 단상 AC, 균형 3상 AC의 전압·역률·계산 과정과 기존 A→kW 결과를 확인하세요.' }); }
export default function Page() { return <ElectricalPhase4a2Page slug="amp-to-kw"><PowerConversionWorkspace /></ElectricalPhase4a2Page>; }
