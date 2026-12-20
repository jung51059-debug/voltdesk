import type { CalculatorTool } from '@/lib/types';

const makeTool = (slug: string, name: string, description: string, faqs: CalculatorTool['faqs']): CalculatorTool => ({
  id: `tool-${slug}`, slug, name, nameEn: slug === 'ohms-law' ? "Ohm's Law Calculator" : 'Series and Parallel Resistance Calculator',
  href: `/tools/electrical/${slug}`, domain: 'electrical', categoryId: 'cat-electrical-basics',
  description, longDescription: description, pageHeading: name, metaTitle: `${name} — 공식과 계산 과정`, metaDescription: `${description} 입력 조건과 수치 결과를 확인하세요.`,
  formulaId: `formula-${slug}`, tags: ['전압', '전류', '저항', '전력'], synonyms: [name, slug],
  relatedToolIds: ['tool-amp-to-kw', 'tool-cable-resistance', 'tool-rlc-impedance'], relatedArticleIds: ['art-kw-vs-kva'],
  complexity: 'basic', featured: false, recentlyAdded: true, status: 'published', updatedAt: '2026-12-17', faqs,
});
export const electricalPhase4a2Tools = [
  makeTool('resistor-network', '저항 직렬·병렬 계산기 — 합성저항 계산', '저항 2~50개를 직렬 또는 병렬로 연결한 합성저항을 계산합니다. Ω, kΩ, MΩ 개별 입력과 계산 과정을 지원합니다.', [
    { question: '직렬 저항과 병렬 저항은 어떻게 계산하나요?', answer: '직렬은 저항값의 합입니다. 병렬은 역수의 합을 다시 역수로 바꿉니다. 100Ω 두 개의 병렬 합성저항은 50Ω입니다.' },
    { question: '0Ω이나 혼합 직병렬 회로도 지원하나요?', answer: '양의 유한 저항을 가진 순수 직렬 또는 순수 병렬 연결만 지원합니다. 0Ω 단락, 혼합 회로, 정격전력, 허용오차와 발열은 계산하지 않습니다.' },
    { question: '전선 저항 계산기와 무엇이 다른가요?', answer: '이 계산기는 입력한 저항 소자를 합성합니다. 전선 길이와 단면적에 따른 저항은 전선 저항 계산기를 이용하세요.' },
  ]),
  makeTool('ohms-law', '옴의 법칙 계산기 — 전압·전류·저항·전력', 'V, I, R, P 중 두 물리량으로 나머지를 계산합니다. DC 및 이상적인 저항성 부하 모델로 여섯 입력 조합과 단위 변환을 지원합니다.', [
    { question: '어떤 두 값을 입력할 수 있나요?', answer: 'V+I, V+R, V+P, I+R, I+P, R+P를 지원합니다. 12V, 2A는 6Ω, 24W입니다.' },
    { question: '0을 입력할 수 있나요?', answer: '양의 저항과 0V·0A·0W는 무부하 해를 반환합니다. 양의 전류와 0V·0Ω·0W는 이상적인 0Ω 해를 반환합니다. I+R은 두 값이 모두 0이어도 V=0, P=0으로 결정됩니다. 나머지 두 값 모두 0인 조합과 해가 정해지지 않는 조합은 오류입니다. 실제 단락전류나 설비 안전은 판단하지 않습니다.' },
    { question: 'AC 임피던스와 역률도 계산하나요?', answer: '이 계산기는 DC 및 이상적인 저항성 부하의 비음수 크기 모델입니다. 위상차·리액턴스를 포함한 AC 해석은 RLC 임피던스 계산기를 사용하세요. 부품 정격과 온도는 별도 검토가 필요합니다.' },
  ]),
];

export const powerConversionFaqs = [
  { question: '와트에서 암페어로 어떻게 바꾸나요?', answer: 'DC는 I=P/V, 단상 AC는 I=P/(V×PF), 균형 3상은 I=P/(√3×VLL×PF)를 사용합니다. 240V, 1500W, PF1의 단상 전류는 6.25A입니다.' },
  { question: 'W와 kW는 어떻게 바꾸나요?', answer: '1kW는 1000W입니다. 전력 입력 단위를 바꾸면 동일한 물리량으로 환산합니다. 전류→전력의 기존 kW 결과도 함께 표시합니다.' },
  { question: 'DC와 AC의 역률은 어떻게 적용하나요?', answer: 'DC에는 역률을 적용하지 않습니다. AC는 RMS 값과 0 초과 1 이하 역률을 사용합니다. 3상은 균형 부하의 선간전압입니다. 효율은 적용하지 않습니다.' },
];
