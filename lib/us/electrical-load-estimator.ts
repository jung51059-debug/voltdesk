import { SQRT_3 } from '@/lib/math/units';
import { finiteInput } from '@/lib/us/wire-size-by-drop';

export type LoadRowInput = { label: string; quantity: string; powerW: string };
export type ElectricalLoadInput = {
  rows: LoadRowInput[];
  demandFactor: string;
  voltage: string;
  phase: 'single' | 'three';
  pf: string;
  operatingHours: string;
};

export type ElectricalLoadResult = {
  connectedKw: number;
  demandKw: number;
  apparentKva: number;
  connectedCurrentA: number;
  demandCurrentA: number;
  energyKwh?: number;
};

export const electricalLoadDefaults = (): ElectricalLoadInput => ({
  rows: [
    { label: 'Equipment A', quantity: '2', powerW: '1500' },
    { label: 'Equipment B', quantity: '1', powerW: '1000' },
  ],
  demandFactor: '0.8',
  voltage: '240',
  phase: 'single',
  pf: '1',
  operatingHours: '',
});

function rowWatts(rows: LoadRowInput[]): number {
  let sum = 0;
  for (const row of rows) {
    const qty = finiteInput(row.quantity, 'equipment quantity', 0, 1e6);
    if (!Number.isInteger(qty)) throw new RangeError('Quantity must be a whole number.');
    const w = finiteInput(row.powerW, 'input power', 0, 1e12);
    sum += qty * w;
  }
  if (sum <= 0) throw new RangeError('Enter at least one equipment line with positive power.');
  return sum;
}

export function calculateElectricalLoad(input: ElectricalLoadInput): ElectricalLoadResult {
  const connectedW = rowWatts(input.rows);
  const df = finiteInput(input.demandFactor, 'demand factor', 0, 1);
  const v = finiteInput(input.voltage, 'voltage', Number.MIN_VALUE);
  const pf = finiteInput(input.pf, 'power factor', Number.MIN_VALUE, 1);
  if (pf <= 0) throw new RangeError('Power factor must be greater than 0.');

  const connectedKw = connectedW / 1000;
  const demandKw = connectedKw * df;
  const apparentKva = demandKw / pf;

  const demandW = demandKw * 1000;
  let demandCurrentA: number;
  let connectedCurrentA: number;
  if (input.phase === 'three') {
    connectedCurrentA = (connectedW) / (SQRT_3 * v * pf);
    demandCurrentA = demandW / (SQRT_3 * v * pf);
  } else {
    connectedCurrentA = connectedW / (v * pf);
    demandCurrentA = demandW / (v * pf);
  }

  const result: ElectricalLoadResult = {
    connectedKw,
    demandKw,
    apparentKva,
    connectedCurrentA,
    demandCurrentA,
  };

  if (input.operatingHours.trim()) {
    const h = finiteInput(input.operatingHours, 'operating hours', 0, 8760);
    result.energyKwh = demandKw * h;
  }

  if (Object.values(result).some((v) => typeof v === 'number' && !Number.isFinite(v))) {
    throw new RangeError('Result exceeds the finite numerical range.');
  }
  return result;
}