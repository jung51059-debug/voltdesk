/** Finite IEEE-754 calculations. No equipment rating or motor efficiency model. */
export function readFinite(raw: string): number {
  if (!raw.trim()) throw new RangeError('값을 입력하세요. / Enter a value.');
  const n = Number(raw);
  if (!Number.isFinite(n)) throw new RangeError('유한한 숫자를 입력하세요. / Enter a finite number.');
  if (n === 0 && /[1-9]/.test(raw.trim().split(/[eE]/)[0])) throw new RangeError('입력값이 수치 표현 범위보다 작습니다. / Input underflow.');
  return n;
}

export function checked(n: number, positive = true): number {
  if (!Number.isFinite(n) || (positive ? n <= 0 : n < 0))
    throw new RangeError('수치 표현 범위를 벗어났습니다. / Outside the numerical range.');
  return n;
}

/** Order factors to avoid unnecessary intermediate overflow/underflow. */
export function product(values: number[]): number {
  const sorted = [...values].sort((a, b) => a - b);
  let n = 1;
  while (sorted.length) {
    n = checked(n * (n >= 1 ? sorted.shift()! : sorted.pop()!));
  }
  return n;
}

export type PowerMode = 'dc' | '1' | '3';
export type PowerDirection = 'a-to-w' | 'w-to-a';
export function convertPower(mode: PowerMode, direction: PowerDirection, voltage: number, amount: number, pf: number) {
  if (!['dc', '1', '3'].includes(mode) || !['a-to-w', 'w-to-a'].includes(direction)) throw new RangeError('지원하지 않는 모드 / Unsupported mode');
  checked(voltage); checked(amount, false);
  if (mode !== 'dc' && (!Number.isFinite(pf) || pf <= 0 || pf > 1)) throw new RangeError('AC 역률은 0 초과 1 이하 / AC power factor must be > 0 and ≤ 1.');
  const factor = mode === '3' ? Math.sqrt(3) : 1;
  const powerFactor = mode === 'dc' ? 1 : pf;
  let watts = 0, amps = 0;
  if (amount !== 0) {
    if (direction === 'a-to-w') { amps = amount; watts = product([factor, voltage, amount, powerFactor]); }
    else {
      watts = amount;
      // Divide in logarithmic space only when direct arithmetic is outside its range.
      const denominator = factor * voltage * powerFactor;
      amps = watts / denominator;
      if (!(denominator > 0 && Number.isFinite(denominator) && amps > 0 && Number.isFinite(amps)))
        amps = Math.exp(Math.log(watts) - Math.log(factor) - Math.log(voltage) - Math.log(powerFactor));
      checked(amps);
    }
  }
  const kw = watts === 0 ? 0 : checked(watts / 1000);
  const formula = mode === 'dc' ? 'P = V × I; I = P / V' : mode === '1' ? 'P = V × I × PF; I = P / (V × PF)' : 'P = √3 × VLL × I × PF; I = P / (√3 × VLL × PF)';
  return { amps, watts, kw, formula };
}

export const RESISTOR_LIMIT = 50;
export function resistorNetwork(mode: 'series' | 'parallel', resistances: number[]): number {
  if (!['series', 'parallel'].includes(mode) || resistances.length < 2 || resistances.length > RESISTOR_LIMIT) throw new RangeError('저항을 2~50개 입력하세요.');
  resistances.forEach(r => checked(r));
  const sorted = [...resistances].sort((a, b) => a - b);
  if (mode === 'series') return checked(sorted.reduce((sum, r) => sum + r, 0));
  // Scaling by the minimum avoids reciprocals of subnormal resistances.
  const min = sorted[0];
  return checked(min / sorted.reduce((sum, r) => sum + min / r, 0));
}

export function convertUnit(raw: string, oldFactor: number, newFactor: number): string {
  if (!raw.trim()) return raw;
  const n = readFinite(raw);
  if (n === 0) return '0';
  return String(product([checked(n), oldFactor, 1 / newFactor]));
}

export function displayNumber(n: number): string {
  if (n !== 0 && (Math.abs(n) < 0.000001 || Math.abs(n) >= 1e12)) return n.toExponential(8);
  return n.toLocaleString('en-US', { maximumSignificantDigits: 12 });
}
