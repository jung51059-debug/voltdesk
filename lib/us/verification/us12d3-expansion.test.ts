import { describe, expect, it } from 'vitest';
import { searchWireByDrop, wireSearchDefaults } from '../wire-size-by-drop';
import { calculateDataCenterPue, pueDefaults } from '../data-center-pue';
import { WIRE_EXAMPLE_EXPECTED, PUE_EXAMPLE_EXPECTED, PUE_SCENARIO_EXPECTED } from './us12d3-fixtures';
import { isUsPublicPath, usAccessDecision } from '../release-gate';

describe('US12D3 wire full-evaluation model', () => {
  it('all default comparison outputs match independent calculations, including nonmonotone R', () => {
    const r = searchWireByDrop(wireSearchDefaults()); expect(r.smallest?.label).toBe('Illustrative B'); expect(r.duplicateCount).toBe(0); expect(r.evaluated.length).toBe(3);
    r.evaluated.forEach((a, i) => { for (const [key, value] of Object.entries(WIRE_EXAMPLE_EXPECTED[i])) { if (typeof value === 'number') expect(a[key as keyof typeof a]).toBeCloseTo(value, 9); else expect(a[key as keyof typeof a]).toBe(value); } });
  });
  for (const connection of ['single', '120V line-neutral', '240V split line-line', 'balanced three-phase'] as const) for (const voltage of [120, 208, 240, 480, 690]) for (const parallel of [1, 2, 4]) for (const direction of ['leading', 'lagging'] as const) it(`${connection}/${voltage}V/N${parallel}/${direction}: independent outputs`, () => {
    const d = wireSearchDefaults(); const a = searchWireByDrop({ ...d, connection, voltage: String(voltage), pf: '0.8', direction, parallel: String(parallel) }).evaluated[0];
    const k = connection === 'balanced three-phase' ? Math.sqrt(3) : 2, sign = direction === 'leading' ? -1 : 1;
    const drop = k * 20 * (0.02 * 0.8 + sign * 0.002 * 0.6) / parallel;
    expect(a.dropV).toBeCloseTo(drop, 10); expect(a.dropPercent).toBeCloseTo(drop / voltage * 100, 10); expect(a.receivingV).toBeCloseTo(voltage - drop, 9); expect(a.lossW).toBeCloseTo((connection === 'balanced three-phase' ? 3 : 2) * 400 * 0.02 / parallel, 9);
  });
  it('input order, exact duplicates, equal-area ties and repeated labels cannot change the selection', () => {
    const d = wireSearchDefaults(), a = searchWireByDrop(d);
    expect(searchWireByDrop({ ...d, candidates: [...d.candidates].reverse() })).toEqual(a);
    const b = searchWireByDrop({ ...d, candidates: [d.candidates[1], ...d.candidates] }); expect(b.smallest).toEqual(a.smallest); expect(b.duplicateCount).toBe(1);
    const candidates = [{ ...d.candidates[1], label: 'B' }, { ...d.candidates[1], label: 'A' }];
    expect(searchWireByDrop({ ...d, candidates }).smallest?.label).toBe('A'); expect(searchWireByDrop({ ...d, candidates: candidates.reverse() }).smallest?.label).toBe('A');
  });
  it('multiple passing candidates, no candidate and exact boundary', () => {
    const d = wireSearchDefaults(); expect(searchWireByDrop({ ...d, target: '1' }).smallest?.label).toBe('Illustrative A');
    expect(searchWireByDrop({ ...d, target: '0.1' }).smallest).toBeNull();
    expect(searchWireByDrop({ ...d, target: '0.8' }).smallest?.label).toBe('Illustrative A');
    expect(searchWireByDrop({ ...d, current: '0', target: '0' }).smallest?.dropV).toBe(0);
  });
  for (const gauge of ['1/0', '2/0', '3/0', '4/0']) it(`aught geometry ${gauge}`, () => {
    const d = wireSearchDefaults(), n = 1 - Number(gauge[0]); const r = searchWireByDrop({ ...d, candidates: [{ ...d.candidates[0], size: gauge }] });
    expect(r.evaluated[0].areaMm2).toBeCloseTo(Math.PI / 4 * (0.127 * 92 ** ((36 - n) / 39)) ** 2, 9);
  });
  it('kcmil/mm² and each length/RX unit preserve physics', () => {
    const d = wireSearchDefaults(), one = d.candidates[0];
    for (const [lengthUnit, length] of [['ft', '100'], ['kft', '0.1'], ['m', '30.48'], ['km', '0.03048']] as const) for (const densityUnit of ['Ω/kft', 'Ω/km'] as const) {
      const c = { ...one, size: '250', sizeUnit: 'kcmil' as const, densityUnit, resistance: String(densityUnit === 'Ω/kft' ? 0.2 : 0.2 / 0.3048), reactance: String(densityUnit === 'Ω/kft' ? 0.02 : 0.02 / 0.3048) };
      const a = searchWireByDrop({ ...d, lengthUnit, length, candidates: [c] }).evaluated[0];
      expect(a.areaMm2).toBeCloseTo(250000 * Math.PI * 0.0254 ** 2 / 4, 9); expect(a.dropV).toBeCloseTo(0.8, 10);
      expect(searchWireByDrop({ ...d, candidates: [{ ...c, sizeUnit: 'mm²', size: String(a.areaMm2) }] }).evaluated[0].areaMm2).toBeCloseTo(a.areaMm2, 9);
    }
    expect(searchWireByDrop({ ...d, targetUnit: '%', target: String(0.8 / 120 * 100) }).targetV).toBeCloseTo(0.8, 12);
  });
  it('voltage rise is not a passing voltage drop; outside-model drop is not selected', () => {
    const d = wireSearchDefaults(), c = { ...d.candidates[0], resistance: '0.01', reactance: '1' };
    const r = searchWireByDrop({ ...d, pf: '0.8', direction: 'leading', candidates: [c], target: '1000' }); expect(r.evaluated[0].dropV).toBeLessThan(0); expect(r.evaluated[0].status).toBe('VOLTAGE_RISE'); expect(r.smallest).toBeNull();
    const x = searchWireByDrop({ ...d, current: '100000', target: '1000000' }); expect(x.evaluated.every(r => r.status === 'OUTSIDE_MODEL')).toBe(true); expect(x.smallest).toBeNull();
  });
  for (const invalid of ['', 'NaN', 'Infinity', '-Infinity', '-1', 'oops']) for (const field of ['voltage', 'length', 'pf', 'parallel', 'target'] as const) it(`rejects invalid ${field}=${invalid}`, () => expect(() => searchWireByDrop({ ...wireSearchDefaults(), [field]: invalid })).toThrow());
  it('rejects malformed sizes, missing R/X, empty/huge lists, out-of-range and noninteger N', () => {
    const d = wireSearchDefaults(); for (const size of ['0', '5/0', '41', '1.2', 'AWG12']) expect(() => searchWireByDrop({ ...d, candidates: [{ ...d.candidates[0], size }] })).toThrow();
    for (const resistance of ['', '0', '-1', 'NaN', 'Infinity']) expect(() => searchWireByDrop({ ...d, candidates: [{ ...d.candidates[0], resistance }] })).toThrow();
    expect(() => searchWireByDrop({ ...d, candidates: [{ ...d.candidates[0], reactance: '' }] })).toThrow();
    expect(() => searchWireByDrop({ ...d, candidates: [] })).toThrow(); expect(() => searchWireByDrop({ ...d, candidates: Array(101).fill(d.candidates[0]) })).toThrow();
    for (const parallel of ['0', '1.5', '101']) expect(() => searchWireByDrop({ ...d, parallel })).toThrow();
    expect(() => searchWireByDrop({ ...d, lengthUnit: 'km', length: '10000000' })).toThrow();
  });
});
describe('US12D3 period site-energy PUE', () => {
  it('every base output independently verified', () => { const r = calculateDataCenterPue(pueDefaults()); for (const [key, value] of Object.entries(PUE_EXAMPLE_EXPECTED)) expect(r[key as keyof typeof r]).toBeCloseTo(value, 10); });
  it('every savings-scenario output independently verified', () => { const r = calculateDataCenterPue({ ...pueDefaults(), scenario: true, constantIt: true, rate: '0.1' }); for (const [key, value] of Object.entries(PUE_SCENARIO_EXPECTED)) { if (typeof value === 'number') expect(r[key as keyof typeof r]).toBeCloseTo(value, 10); else expect(r[key as keyof typeof r]).toBe(value); } });
  it('higher target is an increase, equality unchanged and optional/zero rate handled', () => {
    const d = { ...pueDefaults(), scenario: true, constantIt: true };
    const a = calculateDataCenterPue({ ...d, targetPue: '2', rate: '0.1' }); expect(a.targetFacilityKWh).toBe(2000); expect(a.energySavingsKWh).toBe(-500); expect(a.costSavingsUSD).toBe(-50); expect(a.change).toBe('increase');
    expect(calculateDataCenterPue({ ...d, targetPue: '1.5' }).change).toBe('unchanged'); expect(calculateDataCenterPue({ ...d, rate: '0' }).costSavingsUSD).toBe(0); expect(calculateDataCenterPue(d).costSavingsUSD).toBeUndefined();
  });
  for (const facilityUnit of ['kWh', 'MWh'] as const) for (const itUnit of ['kWh', 'MWh'] as const) it(`normalizes ${facilityUnit}/${itUnit}`, () => {
    const r = calculateDataCenterPue({ ...pueDefaults(), facilityUnit, facility: facilityUnit === 'kWh' ? '1500' : '1.5', itUnit, it: itUnit === 'kWh' ? '1000' : '1' }); expect(r).toEqual(calculateDataCenterPue(pueDefaults()));
  });
  it('PUE1 is the ideal arithmetic boundary', () => { const r = calculateDataCenterPue({ ...pueDefaults(), facility: '1000' }); expect(r.pue).toBe(1); expect(r.nonItKWh).toBe(0); expect(r.itSharePercent).toBe(100); expect(r.nonItSharePercent).toBe(0); });
  for (const field of ['facility', 'it'] as const) for (const value of ['0', '-1', '', 'NaN', 'Infinity', 'nope']) it(`invalid ${field}=${value}`, () => expect(() => calculateDataCenterPue({ ...pueDefaults(), [field]: value })).toThrow());
  it('requires ordered matching real calendar periods and identical data-center scope', () => {
    for (const change of [{ facility: '900' }, { itStart: '2025-02-01' }, { itEnd: '2026-02-01' }, { facilityStart: '2025-02-30' }, { facilityStart: '' }, { facilityEnd: '2024-01-01' }, { itBoundary: 'Other scope' }, { facilityBoundary: '' }]) expect(() => calculateDataCenterPue({ ...pueDefaults(), ...change })).toThrow();
  });
  it('rejects unsupported units, invalid target, nonconstant IT, invalid rate and overflow', () => {
    const d = pueDefaults(); expect(() => calculateDataCenterPue({ ...d, facilityUnit: 'kW' } as unknown as typeof d)).toThrow();
    expect(() => calculateDataCenterPue({ ...d, scenario: true })).toThrow();
    for (const targetPue of ['0.9', '-1', '', 'NaN']) expect(() => calculateDataCenterPue({ ...d, scenario: true, constantIt: true, targetPue })).toThrow();
    expect(() => calculateDataCenterPue({ ...d, scenario: true, constantIt: true, rate: '-1' })).toThrow();
    for (const change of [{ facility: '1e308', facilityUnit: 'MWh' as const }, { facility: '1e308', it: '1e-308' }, { facility: '1e308', it: '1e308', scenario: true, constantIt: true, targetPue: '1e308' }]) expect(() => calculateDataCenterPue({ ...d, ...change })).toThrow();
  });
  it('preserves US-12G public activation for D3 expansion routes', () => {
    for (const path of ['/us/tools/electrical/voltage-drop', '/us/tools/facility/data-center-pue']) {
      expect(isUsPublicPath(path)).toBe(true);
      expect(usAccessDecision(path, 'public').allowed).toBe(true);
    }
  });
});
