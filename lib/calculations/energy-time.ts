import { checked, product } from './electrical-conversion';

export type EnergyDirection = 'power-to-energy' | 'energy-to-power';
export type TimeBasis = 'total' | 'daily';

/** W, kWh and hours. Forward zero duration is defined; reverse zero duration is not. */
export function energyTime(direction: EnergyDirection, amount: number, hours: number, basis: TimeBasis = 'total', days = 1) {
  if (!['power-to-energy', 'energy-to-power'].includes(direction) || !['total', 'daily'].includes(basis)) throw new RangeError('계산 방향과 시간 방식을 확인하세요. / Choose a supported mode.');
  checked(amount, false);
  checked(hours, false);
  if (basis === 'daily') {
    checked(days, false);
    if (hours > 24) throw new RangeError('하루 사용시간은 24시간 이하여야 합니다. / Daily duration must not exceed 24 hours.');
  }
  const totalHours = basis === 'daily' ? (hours === 0 || days === 0 ? 0 : product([hours, days])) : hours;
  let watts = amount, kwh = amount;
  if (direction === 'power-to-energy') kwh = amount === 0 || totalHours === 0 ? 0 : product([amount, totalHours, .001]);
  else {
    checked(totalHours);
    if (amount === 0) watts = 0;
    else {
      watts = amount / totalHours * 1000;
      if (!(watts > 0 && Number.isFinite(watts))) watts = Math.exp(Math.log(amount) + Math.log(1000) - Math.log(totalHours));
      checked(watts);
    }
  }
  const kw = watts === 0 ? 0 : checked(watts / 1000);
  return { watts, kw, kwh, totalHours, formula: direction === 'power-to-energy' ? 'E(kWh) = P(W) × t(h) / 1000' : 'P(W) = E(kWh) × 1000 / t(h)' };
}
