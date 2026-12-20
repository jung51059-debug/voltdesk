import type { CalcInput } from './parse';
import type { CalculationOutcome } from '@/lib/types';
import { fail, metric, warning } from './helpers';
import { toWatts, toVolts } from '@/lib/math/units';
import { parseNumber } from '@/lib/math/validate';
import { roundTo } from '@/lib/math/round';
import { resolvePowerBasis } from './power-basis';

function currentPower(input: CalcInput, precision: number, phase: 1 | 3): CalculationOutcome {
  const basis = resolvePowerBasis(input), mechanical = basis === 'mechanical-output';
  if (!['electrical-input', 'mechanical-output'].includes(basis)) return fail({ powerBasis: '전기 입력 전력 또는 기계적 출력 전력을 선택하세요.' });
  if (input.powerBasisVersion && input.powerBasisVersion !== '1') return fail({ powerBasis: '지원하지 않는 전력 기준 버전입니다.' });
  const errors: Record<string, string> = {};
  if (!input.power?.trim()) errors.power = '유한한 전력을 입력하세요.';
  let entered = 0, voltage = 0, pf = 1, eta = 1;
  try { entered = toWatts(parseNumber(input.power, '전력'), input.powerUnit ?? 'kW'); } catch { errors.power = '유한한 전력을 입력하세요.'; }
  try { voltage = toVolts(parseNumber(input.voltage, '전압'), input.voltageUnit ?? 'V'); } catch { errors.voltage = '유한한 양수 전압을 입력하세요.'; }
  try { pf = input.pf?.trim() ? parseNumber(input.pf, 'PF') : 1; } catch { errors.pf = '역률은 0 초과 1 이하여야 합니다.'; }
  if (mechanical) {
    try { eta = parseNumber(input.efficiency, '효율'); } catch { errors.efficiency = '효율은 0 초과 1 이하여야 합니다.'; }
    if (!(eta > 0 && eta <= 1)) errors.efficiency = '효율은 0 초과 1 이하여야 합니다.';
  }
  if (!(pf > 0 && pf <= 1)) errors.pf = '역률은 0 초과 1 이하여야 합니다.';
  if (!Number.isFinite(entered) || entered < 0) errors.power = '전력은 유한한 0 이상이어야 합니다.';
  if (!Number.isFinite(voltage) || voltage <= 0) errors.voltage = '전압은 유한한 양수여야 합니다.';
  if (entered === 0 && /[1-9]/.test(String(input.power ?? '').replace(/,/g, '').split(/[eE]/)[0])) errors.power = '전력 입력이 수치 표현 범위보다 작습니다.';
  if (Object.keys(errors).length) return fail(errors);
  const pin = entered / eta, kw = pin / 1000, kva = kw / pf, factor = phase === 3 ? Math.sqrt(3) : 1;
  let amps = entered === 0 ? 0 : pin / (factor * voltage * pf);
  if (entered > 0 && (!(amps > 0) || !Number.isFinite(amps))) amps = Math.exp(Math.log(entered) - Math.log(eta) - Math.log(factor) - Math.log(voltage) - Math.log(pf));
  const outputKw = entered / 1000;
  if (![pin, kw, kva, amps, outputKw].every(x => Number.isFinite(x) && x >= 0) || (entered > 0 && [kw, kva, amps, outputKw].some(x => x === 0))) return fail({}, '계산 결과가 유한 수치 범위를 벗어났습니다.');
  const describe = (x: number) => { const r = roundTo(x, precision); return !Number.isFinite(r) || (x !== 0 && r === 0) ? x.toExponential(Math.min(precision, 8)) : String(r); };
  const item = (id: string, label: string, x: number, unit: string, primary = false) => {
    const m = metric(id, label, x, unit, precision, { primary });
    if (!Number.isFinite(roundTo(x, precision)) || (x !== 0 && roundTo(x, precision) === 0)) m.value = describe(x);
    return m;
  };
  const basisLabel = mechanical ? '기계적 출력 전력' : '전기 입력 전력';
  return {
    ok: true,
    metrics: [item('current', phase === 3 ? '선전류' : '부하전류', amps, 'A', true), item('kva', '피상전력', kva, 'kVA'), item('kw', '전기 입력 유효전력', kw, 'kW'), ...(mechanical ? [item('mechanicalKw', '기계적 출력', outputKw, 'kW'), item('efficiency', '효율', eta, '')] : [])],
    inputSummary: [{ label: '전력 기준', value: basisLabel }, { label: basisLabel, value: `${describe(outputKw)} kW` }, { label: phase === 3 ? '선간전압' : '전압', value: `${describe(voltage)} V` }, { label: '역률', value: describe(pf) }, ...(mechanical ? [{ label: '효율', value: describe(eta) }] : [])],
    interpretation: `전기 입력 유효전력 ${describe(kw)} kW, 피상전력 ${describe(kva)} kVA에서 ${phase === 3 ? '균형 3상 선전류' : '단상 전류'}는 ${describe(amps)} A입니다.`,
    formulaUsed: `${mechanical ? 'P_in = P_out / η; ' : 'P_in = P_entered; '}S = P_in / PF; I = P_in / (${phase === 3 ? '√3 × V_LL' : 'V'} × PF)`,
    steps: [`${basisLabel} = ${describe(entered)} W`, mechanical ? `P_in = ${describe(entered)} / ${describe(eta)} = ${describe(pin)} W` : `P_in = ${describe(pin)} W (효율 미적용)`, `S = ${describe(pin)} / ${describe(pf)} = ${describe(kva * 1000)} VA`, `I = ${describe(pin)} / (${phase === 3 ? '√3 × ' : ''}${describe(voltage)} × ${describe(pf)}) = ${describe(amps)} A`],
    warnings: [
      ...(phase === 1 && amps > 400 ? [warning('warning', '큰 전류', '400 A를 넘었습니다. 이 400 A는 Ampory의 참고 알림이며 단상 회로의 허용 한도가 아닙니다. 공급 방식과 도체 수는 현장 조건으로 확인하세요.')] : []),
      ...(phase === 3 && voltage < 100 ? [warning('warning', '전압 확인', '선간전압이 매우 낮습니다. 상전압을 넣지 않았는지 확인하세요.')] : []),
      ...(pf < .7 ? [warning('info', '낮은 역률', phase === 3 ? '역률이 낮아 선전류와 필요 kVA가 증가합니다.' : '역률이 낮아 동일 전력 대비 전류가 큽니다.')] : []),
    ],
  };
}
export const calculateSinglePhaseCurrent = (input: CalcInput, precision: number) => currentPower(input, precision, 1);
export const calculateThreePhaseCurrent = (input: CalcInput, precision: number) => currentPower(input, precision, 3);
