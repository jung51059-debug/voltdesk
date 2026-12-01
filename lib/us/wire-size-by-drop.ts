import { acVoltageDrop } from '@/lib/calculations/impedance';
import { convertArea, convertLength, convertResistanceDensity, type LengthUnit, type ResistanceDensityUnit } from './units';
import { convertWire } from './new-tools';

export type ConductorCandidate = { label: string; size: string; sizeUnit: 'AWG' | 'kcmil' | 'mm²'; resistance: string; reactance: string; densityUnit: 'Ω/kft' | 'Ω/km' };
export type WireSearchInput = { connection: 'single' | '120V line-neutral' | '240V split line-line' | 'balanced three-phase'; voltage: string; current: string; length: string; lengthUnit: 'ft' | 'kft' | 'm' | 'km'; pf: string; direction: 'lagging' | 'leading'; parallel: string; target: string; targetUnit: '%' | 'V'; candidates: ConductorCandidate[] };
export type CandidateEvaluation = { label: string; size: string; sizeUnit: string; areaMm2: number; resistanceOhm: number; reactanceOhm: number; dropV: number; dropPercent: number; receivingV: number; lossW: number; status: 'TARGET_MET' | 'TARGET_NOT_MET' | 'VOLTAGE_RISE' | 'OUTSIDE_MODEL' };
export type WireSearchResult = { evaluated: CandidateEvaluation[]; smallest: CandidateEvaluation | null; duplicateCount: number; targetV: number };
export const wireSearchDefaults = (): WireSearchInput => ({ connection: 'single', voltage: '120', current: '20', length: '100', lengthUnit: 'ft', pf: '1', direction: 'lagging', parallel: '1', target: '0.75', targetUnit: 'V', candidates: [
  { label: 'Illustrative A', size: '12', sizeUnit: 'AWG', resistance: '0.2', reactance: '0.02', densityUnit: 'Ω/kft' },
  { label: 'Illustrative B', size: '10', sizeUnit: 'AWG', resistance: '0.1', reactance: '0.03', densityUnit: 'Ω/kft' },
  { label: 'Illustrative C', size: '8', sizeUnit: 'AWG', resistance: '0.3', reactance: '0.01', densityUnit: 'Ω/kft' },
] });
export function finiteInput(raw: string, label: string, min = 0, max = Number.MAX_VALUE): number {
  if (typeof raw !== 'string' || !raw.trim() || !/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(raw.trim())) throw new RangeError(`Enter a finite number for ${label}.`);
  const value = Number(raw); if (!Number.isFinite(value) || value < min || value > max) throw new RangeError(`Check ${label}: a finite value from ${min} to ${max} is required.`); return value;
}
function nominalArea(c: ConductorCandidate): number {
  if (!['AWG', 'kcmil', 'mm²'].includes(c.sizeUnit)) throw new RangeError('Choose AWG, kcmil or mm².');
  if (c.sizeUnit === 'AWG') {
    if (!/^(?:[1-4]\/0|[1-9]|[1-3][0-9]|40)$/.test(c.size.trim())) throw new RangeError('AWG must be 1–40 or 1/0–4/0.');
    return convertWire(c.size.trim(), 'AWG').areaMm2;
  }
  return convertArea(finiteInput(c.size, 'nominal area', 1e-9, 1e6), c.sizeUnit, 'mm²');
}
export function searchWireByDrop(input: WireSearchInput): WireSearchResult {
  if (!['single', '120V line-neutral', '240V split line-line', 'balanced three-phase'].includes(input.connection) || !['lagging', 'leading'].includes(input.direction)) throw new RangeError('Choose a supported connection and power-factor direction.');
  if (!['ft', 'kft', 'm', 'km'].includes(input.lengthUnit) || !['%', 'V'].includes(input.targetUnit)) throw new RangeError('Choose supported length and target units.');
  const voltage = finiteInput(input.voltage, 'load voltage', 1e-6, 1e9), current = finiteInput(input.current, 'line current', 0, 1e9), length = convertLength(finiteInput(input.length, 'one-way length', 1e-6, 1e7), input.lengthUnit as LengthUnit, 'm'), pf = finiteInput(input.pf, 'power factor', 1e-6, 1), parallel = finiteInput(input.parallel, 'parallel conductor count', 1, 100);
  if (length > 1e7 || length < 1e-9 || !Number.isInteger(parallel)) throw new RangeError('Length must be within the numerical model range and parallel count must be an integer.');
  const target = finiteInput(input.target, 'maximum nonnegative voltage drop', 0, 1e9), targetV = input.targetUnit === '%' ? target / 100 * voltage : target;
  if (!Number.isFinite(targetV)) throw new RangeError('The target conversion is outside the finite range.');
  if (!Array.isArray(input.candidates) || input.candidates.length < 1 || input.candidates.length > 100) throw new RangeError('Enter 1 to 100 conductor candidates.');
  const phase = input.connection === 'balanced three-phase' ? '3' : '1';
  const evaluations = input.candidates.map(c => {
    if (!c.label?.trim() || c.label.trim().length > 100 || !['Ω/kft', 'Ω/km'].includes(c.densityUnit)) throw new RangeError('Each candidate needs a short label and supported R/X units.');
    const areaMm2 = nominalArea(c), r = convertResistanceDensity(finiteInput(c.resistance, `${c.label} resistance`, 1e-9, 1e9), c.densityUnit as ResistanceDensityUnit, 'Ω/km') / parallel, x = convertResistanceDensity(finiteInput(c.reactance, `${c.label} reactance`, 0, 1e9), c.densityUnit as ResistanceDensityUnit, 'Ω/km') / parallel;
    // D-2 uses this same shared formula and canonical density adapter. Length and N are applied exactly once.
    const drop = acVoltageDrop({ phase, voltage, current, length, r, x, pf, direction: input.direction });
    const status: CandidateEvaluation['status'] = drop.drop < 0 ? 'VOLTAGE_RISE' : drop.drop >= voltage ? 'OUTSIDE_MODEL' : drop.drop <= targetV ? 'TARGET_MET' : 'TARGET_NOT_MET';
    return { label: c.label.trim(), size: c.size.trim(), sizeUnit: c.sizeUnit, areaMm2, resistanceOhm: r * length / 1000, reactanceOhm: x * length / 1000, dropV: drop.drop, dropPercent: drop.percent, receivingV: drop.loadVoltage, lossW: drop.lossW, status };
  });
  // Evaluate everything; R/X need not be monotone in conductor area. Stable ties do not depend on input order.
  const compareText = (a: string, b: string) => a < b ? -1 : a > b ? 1 : 0;
  evaluations.sort((a, b) => a.areaMm2 - b.areaMm2 || a.resistanceOhm - b.resistanceOhm || a.reactanceOhm - b.reactanceOhm || compareText(a.label, b.label) || compareText(a.sizeUnit, b.sizeUnit) || compareText(a.size, b.size));
  const unique = new Map<string, CandidateEvaluation>();
  for (const e of evaluations) {
    const key = JSON.stringify([e.areaMm2.toPrecision(15), e.resistanceOhm.toPrecision(15), e.reactanceOhm.toPrecision(15)]);
    if (!unique.has(key)) unique.set(key, e);
  }
  const evaluated = [...unique.values()];
  return { evaluated, smallest: evaluated.find(e => e.status === 'TARGET_MET') ?? null, duplicateCount: evaluations.length - evaluated.length, targetV };
}
