import type { CalculatorTool, FormulaDefinition } from '@/lib/types';
import type { CalculatorGuide } from './calculator-guides';
import type { StandardBasis } from './standard-basis';
export const resistorColorTool: CalculatorTool = {
  id: 'tool-resistor-color-code', slug: 'resistor-color-code', href: '/tools/electrical/resistor-color-code', domain: 'electrical', categoryId: 'cat-electrical-basics',
  name: '저항 색띠 계산기', nameEn: 'Resistor Color Code Calculator', pageHeading: '저항 색띠 계산기 — 4색띠·5색띠 읽는 법', metaTitle: '저항 색띠 계산기 — 4색띠·5색띠 저항값과 허용오차',
  description: '4색띠·5색띠 저항의 색상으로 공칭 저항과 허용오차 범위를 계산합니다.', longDescription: '색상 이름과 숫자로 각 색띠를 선택해 저항값·허용오차·최소 및 최대 저항을 확인합니다. 검증한 제조사 표의 색띠 → 저항값 방향을 지원합니다.', metaDescription: '저항 색띠 읽는 법과 4색띠·5색띠 저항 색상 계산. 유효숫자·승수·허용오차를 선택해 Ω·kΩ·MΩ와 최소·최대 저항 및 계산 과정을 확인하세요.',
  formulaId: 'formula-resistor-color-code', tags: ['저항', '색띠', '색상', '허용오차'], synonyms: ['저항 색상 계산기', '저항 색띠 읽는 법', '4색띠 저항', '5색띠 저항'],
  relatedToolIds: ['tool-resistor-network', 'tool-ohms-law', 'tool-cable-resistance'], relatedArticleIds: ['art-kw-vs-kva'], complexity: 'basic', featured: false, recentlyAdded: true, status: 'published', updatedAt: '2026-12-18',
  faqs: [
    { question: '4색띠와 5색띠는 무엇이 다른가요?', answer: '4색띠는 유효숫자 2개·승수·허용오차이고, 5색띠는 유효숫자 3개·승수·허용오차입니다. 갈색·검정·빨강·금색은 1kΩ ±5%, 범위는 950~1050Ω입니다.' },
    { question: '금색과 은색은 숫자 색띠로 쓸 수 있나요?', answer: '아니요. 금색과 은색은 승수 또는 허용오차로만 선택합니다. 금색 승수는 ×0.1, 금색 허용오차는 ±5%입니다. 본 계산기는 첫 숫자 0을 지원하지 않는 보수적인 표기 범위로 제한합니다.' },
    { question: '6색띠와 온도계수도 계산하나요?', answer: '이번에는 4색띠·5색띠만 지원합니다. 제조사별 온도계수 표기와 특수 색띠를 하나의 표로 합치지 않았으며 6색띠는 보류했습니다. 부품 데이터시트를 확인하세요.' },
    { question: '이 결과로 정격전력이나 안전을 판단할 수 있나요?', answer: '저항값과 허용오차만 해독합니다. 정격전력·최대전압·발열·안전 적합성, SMD 마킹, 저항값에서 색띠로의 역변환은 지원하지 않습니다. 전선 길이·단면적 계산은 전선 저항 계산기와 구분하세요.' },
  ],
};
export const resistorColorFormula: FormulaDefinition = {
  id: resistorColorTool.formulaId, title: '저항 색띠의 저항값과 허용오차', formula: 'Rnom = digits × multiplier; Rmin = Rnom × (1 − tolerance/100); Rmax = Rnom × (1 + tolerance/100)',
  variables: [{ symbol: 'R', name: '공칭 저항', unit: 'Ω', description: '색띠 유효숫자와 승수의 곱' }], units: ['Ω', 'kΩ', 'MΩ', '%'], assumptions: ['검증한 제조사 색상 표의 4색띠·5색띠만 지원합니다.'], warnings: ['색상 이름과 띠 위치를 함께 확인하세요.'], limitations: ['6색띠·온도계수·SMD·정격전력·발열·규격 적합성 판정은 지원하지 않습니다.'],
  example: { title: '갈색·검정·빨강·금색', given: '숫자 10, 승수 100, 허용오차 5%', steps: ['10 × 100 = 1000Ω', '1000 × 0.95 = 950Ω', '1000 × 1.05 = 1050Ω'], result: '1kΩ ±5%, 950~1050Ω' },
  referenceSources: [{ id: 'src-vishay-49411', title: 'Vishay Five Color Band Resistor, VMN-WB0794', publisher: 'Vishay Intertechnology', url: 'https://www.vishay.com/docs/49411/resistor_color_code_calculator.pdf', note: '유효숫자·승수·허용오차 표를 확인했습니다. IEC 규격 전문 적합성 검증은 아닙니다.' }, { id: 'src-vishay-49617', title: 'Vishay Resistor Color Card', publisher: 'Vishay Draloric/Beyschlag/BCcomponents', url: 'https://www.vishay.com/docs/49617/_color_code_card_draloric_resistors_vmn_ms6212_1501.pdf', note: '대표 첫 유효숫자와 제조사별 특수 표기를 대조했습니다. 서로 다른 허용오차·온도계수 표는 통합하지 않았습니다.' }],
};
export const resistorColorGuide: CalculatorGuide = { slug: resistorColorTool.slug, whenToUse: ['4색띠·5색띠 저항의 색상 이름으로 공칭값과 허용오차를 확인할 때'], inputMeaning: [{ label: '색띠 위치', text: '유효숫자·승수·허용오차를 역할에 맞게 선택합니다.' }], interpretation: ['공칭값과 허용오차 범위이며 실제 측정값은 아닙니다.'], cautions: ['제품별 표기와 정격은 제조사 데이터시트에서 확인하세요.'] };
export const resistorColorBasis: StandardBasis = { slug: resistorColorTool.slug, formulaId: resistorColorTool.formulaId, standardStatus: 'general-engineering', kinds: ['manufacturer'], method: 'engineering', usedInCalculation: '유효숫자 × 승수 및 허용오차 범위', sourceDataStatus: 'user-input', methodNote: 'Vishay 색상 표의 검증한 범위만 해독합니다.', limits: ['IEC 60062 전문 적합성·온도계수·설비 안전성 검증은 포함하지 않습니다.'], amporyScope: '4색띠·5색띠 → 저항값 산술 해독' };
