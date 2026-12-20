import type { CalculationOutcome } from '@/lib/types';
import type { FormSchema } from './schemas';
import { resistorNetwork, readFinite, displayNumber } from './electrical-conversion';
import { solveKrOhm } from './ohms-law';
import type { OhmPair } from '@/lib/us/new-tools';
const result = (values: Record<string, number>): CalculationOutcome => ({ ok: true, metrics: Object.entries(values).map(([id, value], i) => ({ id, label: id, value: displayNumber(value), unit: id === 'Req' || id === 'R' ? 'Ω' : id === 'I' ? 'A' : id === 'P' ? 'W' : 'V', primary: i === 0 })), inputSummary: [], interpretation: '이상적인 저항성 회로', warnings: [], formulaUsed: 'V=IR; P=VI; Req=ΣRi; 1/Req=Σ(1/Ri)' });
export const calculateResistorNetwork = (input: Record<string, string | undefined>): CalculationOutcome => {
  try {
    if (!['series', 'parallel'].includes(input.mode ?? '')) throw new RangeError('연결 방식을 선택하세요.');
    const values: unknown = JSON.parse(input.resistances ?? '');
    if (!Array.isArray(values) || !values.every(v => typeof v === 'number')) throw new RangeError('저항 목록을 확인하세요.');
    return result({ Req: resistorNetwork(input.mode as 'series' | 'parallel', values) });
  } catch (e) { return { ok: false, fieldErrors: {}, formError: (e as Error).message }; }
};
export const calculateKrOhm = (input: Record<string, string | undefined>): CalculationOutcome => {
  try { return result(solveKrOhm(input.pair as OhmPair, readFinite(input.a ?? ''), readFinite(input.b ?? ''))); }
  catch (e) { return { ok: false, fieldErrors: {}, formError: (e as Error).message }; }
};
export const electricalPhase4a2Schemas: Record<string, FormSchema> = {
  'resistor-network': { slug: 'resistor-network', layout: 'simple', defaults: { mode: 'series', resistances: '[100,220,330]' }, fields: [{ id: 'mode', label: '연결 방식', kind: 'select', options: [{ value: 'series', label: '직렬' }, { value: 'parallel', label: '병렬' }] }, { id: 'resistances', label: '저항 목록 (Ω)', kind: 'textarea', required: true }] },
  'ohms-law': { slug: 'ohms-law', layout: 'simple', defaults: { pair: 'V,I', a: '12', b: '2' }, fields: [{ id: 'pair', label: '물리량 조합', kind: 'select', options: ['V,I', 'V,R', 'V,P', 'I,R', 'I,P', 'R,P'].map(value => ({ value, label: value })) }, { id: 'a', label: '첫 번째 값 (SI)', kind: 'number', required: true }, { id: 'b', label: '두 번째 값 (SI)', kind: 'number', required: true }] },
};
