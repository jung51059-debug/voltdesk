import { convertEnergy, type EnergyUnit } from './units';
import { finiteInput } from './wire-size-by-drop';

export type PueInput = { facility: string; facilityUnit: 'kWh' | 'MWh'; it: string; itUnit: 'kWh' | 'MWh'; facilityStart: string; facilityEnd: string; itStart: string; itEnd: string; facilityBoundary: string; itBoundary: string; scenario: boolean; constantIt: boolean; targetPue: string; rate: string };
export type PueResult = { pue: number; facilityKWh: number; itKWh: number; nonItKWh: number; itSharePercent: number; nonItSharePercent: number; targetFacilityKWh?: number; energySavingsKWh?: number; costSavingsUSD?: number; change?: 'savings' | 'increase' | 'unchanged' };
export const pueDefaults = (): PueInput => ({ facility: '1500', facilityUnit: 'kWh', it: '1000', itUnit: 'kWh', facilityStart: '2025-01-01', facilityEnd: '2026-01-01', itStart: '2025-01-01', itEnd: '2026-01-01', facilityBoundary: 'Example data-center-only scope', itBoundary: 'Example data-center-only scope', scenario: false, constantIt: false, targetPue: '1.3', rate: '' });
function date(raw: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) throw new RangeError('Use real measurement dates in YYYY-MM-DD format.');
  const d = new Date(raw + 'T00:00:00Z'); if (!Number.isFinite(d.getTime()) || d.toISOString().slice(0, 10) !== raw) throw new RangeError('Use valid calendar dates.'); return d.getTime();
}
const boundary = (raw: string) => raw.trim().replace(/\s+/g, ' ');
export function calculateDataCenterPue(input: PueInput): PueResult {
  if (!['kWh', 'MWh'].includes(input.facilityUnit) || !['kWh', 'MWh'].includes(input.itUnit)) throw new RangeError('Use energy in kWh or MWh, not instantaneous kW.');
  const facilityKWh = convertEnergy(finiteInput(input.facility, 'facility energy', Number.MIN_VALUE), input.facilityUnit as EnergyUnit, 'kWh'), itKWh = convertEnergy(finiteInput(input.it, 'IT energy', Number.MIN_VALUE), input.itUnit as EnergyUnit, 'kWh');
  if (itKWh <= 0 || facilityKWh < itKWh) throw new RangeError('Facility energy must include IT energy and must be at least as large as positive IT energy.');
  const start = date(input.facilityStart), end = date(input.facilityEnd), itStart = date(input.itStart), itEnd = date(input.itEnd);
  if (start >= end || start !== itStart || end !== itEnd) throw new RangeError('Facility and IT readings must cover the same nonempty start-inclusive, end-exclusive period.');
  if (!boundary(input.facilityBoundary) || boundary(input.facilityBoundary).length > 500 || boundary(input.facilityBoundary) !== boundary(input.itBoundary)) throw new RangeError('Use the same data-center scope identifier for facility and IT readings. Meter locations may differ within that scope.');
  const nonItKWh = facilityKWh - itKWh;
  const result: PueResult = { pue: facilityKWh / itKWh, facilityKWh, itKWh, nonItKWh, itSharePercent: itKWh / facilityKWh * 100, nonItSharePercent: nonItKWh / facilityKWh * 100 };
  if (input.scenario) {
    if (!input.constantIt) throw new RangeError('Confirm constant IT energy and the same measurement period for the target scenario.');
    const target = finiteInput(input.targetPue, 'target PUE', 1);
    result.targetFacilityKWh = itKWh * target;
    result.energySavingsKWh = facilityKWh - result.targetFacilityKWh;
    result.change = result.energySavingsKWh > 0 ? 'savings' : result.energySavingsKWh < 0 ? 'increase' : 'unchanged';
    if (input.rate.trim()) result.costSavingsUSD = result.energySavingsKWh * finiteInput(input.rate, 'electricity rate USD/kWh');
  }
  if (Object.values(result).some(v => typeof v === 'number' && !Number.isFinite(v))) throw new RangeError('The calculated ratio or scenario exceeds the finite numerical range.');
  return result;
}
