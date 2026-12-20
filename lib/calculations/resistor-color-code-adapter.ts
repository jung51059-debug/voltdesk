import type { CalculationOutcome } from '@/lib/types';
import type { FormSchema } from './schemas';
import { decodeResistorColors } from './resistor-color-code';
import { displayNumber } from './electrical-conversion';
export function calculateResistorColorCode(input: Record<string, string | undefined>): CalculationOutcome {
  try {
    const bands: unknown = JSON.parse(input.bands ?? '');
    if (!Array.isArray(bands) || !bands.every(c => typeof c === 'string')) throw new RangeError('색띠 목록을 확인하세요.');
    const out = decodeResistorColors(bands);
    return { ok: true, metrics: [{ id: 'resistance', label: '공칭 저항', value: displayNumber(out.nominal), unit: 'Ω', primary: true }, { id: 'tolerance', label: '허용오차', value: out.tolerance, unit: '%' }], inputSummary: [{ label: '색띠', value: bands.join(', ') }], interpretation: '색띠에 표시된 공칭값과 허용오차입니다.', warnings: [], formulaUsed: 'R = 유효숫자 × 승수', steps: [`${out.digits} × ${out.multiplier} = ${out.nominal}Ω`, `${out.minimum}~${out.maximum}Ω`] };
  } catch (e) { return { ok: false, fieldErrors: {}, formError: (e as Error).message }; }
}
export const resistorColorSchema: FormSchema = { slug: 'resistor-color-code', layout: 'simple', defaults: { bands: '["brown","black","red","gold"]' }, fields: [{ id: 'bands', label: '색띠 목록', kind: 'textarea', required: true }] };
