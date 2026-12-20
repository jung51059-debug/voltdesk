import type { FormulaDefinition } from '@/lib/types';
import type { CalculatorGuide } from './calculator-guides';
import type { StandardBasis } from './standard-basis';
import { electricalPhase4a2Tools } from './electrical-phase4a2';
export const electricalPhase4a2Formulas: FormulaDefinition[] = electricalPhase4a2Tools.map(t => ({
  id: t.formulaId, title: t.name, formula: t.slug === 'ohms-law' ? 'V=IR; P=VI=I²R=V²/R' : 'Req=ΣRi; 1/Req=Σ(1/Ri)',
  variables: [{ symbol: 'R', name: '저항', unit: 'Ω', description: '양의 유한 저항' }], units: ['V', 'A', 'Ω', 'W'],
  assumptions: ['DC 및 이상적인 저항성 부하 모델입니다.'], warnings: ['부품 정격은 별도 확인하세요.'], limitations: [t.slug === 'ohms-law' ? '일반 AC 임피던스·역률 해석은 지원하지 않습니다.' : '혼합 직병렬 회로·0Ω 단락은 지원하지 않습니다.'],
  example: t.slug === 'ohms-law' ? { title: '12V와 2A', given: 'V=12V, I=2A', steps: ['R=12/2=6Ω', 'P=12×2=24W'], result: '6Ω, 24W' } : { title: '직렬 저항 합성', given: '100Ω, 220Ω, 330Ω', steps: ['100+220+330=650'], result: '650Ω' },
  referenceSources: [{ id: `src-${t.slug}`, title: t.slug === 'ohms-law' ? 'OpenStax 9.5 Electrical Energy and Power' : 'OpenStax 10.2 Resistors in Series and Parallel', publisher: 'OpenStax / Rice University', note: '이상적인 회로 공식의 근거이며 설비 안전 기준 검증이 아닙니다.', url: `https://openstax.org/books/university-physics-volume-2/pages/${t.slug === 'ohms-law' ? '9-5-electrical-energy-and-power' : '10-2-resistors-in-series-and-parallel'}` }],
}));
export const electricalPhase4a2Guides: CalculatorGuide[] = electricalPhase4a2Tools.map(t => ({
  slug: t.slug, whenToUse: [t.description], inputMeaning: [{ label: '입력 단위', text: t.slug === 'ohms-law' ? '두 물리량을 선택한 다음 표시 단위로 입력하세요.' : '각 저항에 Ω, kΩ, MΩ 단위를 지정하세요.' }], interpretation: ['계산 결과는 입력 조건의 이상적인 회로 산술값입니다.'], cautions: ['실제 부품의 정격전력·온도·허용오차는 별도로 확인하세요.'],
}));
export const electricalPhase4a2Bases: StandardBasis[] = electricalPhase4a2Tools.map(t => ({
  slug: t.slug, formulaId: t.formulaId, standardStatus: 'general-engineering', kinds: ['engineering'], method: 'engineering', usedInCalculation: t.slug === 'ohms-law' ? 'V=IR, P=VI' : '직렬 합 및 병렬 역수 합', sourceDataStatus: 'user-input', methodNote: 'OpenStax의 이상적인 회로 공식을 적용합니다.', limits: ['규격 적합성 또는 설비 안전을 판단하지 않습니다.'], amporyScope: '입력값에 대한 회로 산술 계산',
}));
