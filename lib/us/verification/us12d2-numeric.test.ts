import { describe, expect, it } from 'vitest';
import { VALIDATED_CALCULATORS, runValidatedCalculator, validationDefaults, convertValidationEntry, validationModel } from '../validated-calculators';
import { US12D2_EXPECTED } from './us12d2-fixtures';

describe('US12D2 independent limited-model verification', () => {
  for (const model of VALIDATED_CALCULATORS) {
    it(`${model.slug}: every displayed output vs independent hand algebra`, () => {
      const got = runValidatedCalculator(model.slug, validationDefaults(model)).values, expected = US12D2_EXPECTED[model.slug];
      expect(Object.keys(got).sort()).toEqual(Object.keys(expected).sort());
      for (const [key, value] of Object.entries(expected)) expect(Math.abs(got[key] - value)).toBeLessThanOrEqual(Math.max(1e-7, Math.abs(value) * 2e-8));
    });
    for (const invalid of ['', 'NaN', 'Infinity', '-Infinity', 'invalid', '-1e99']) it(`${model.slug}: rejects ${JSON.stringify(invalid)}`, () => {
      const field = model.fields.find(f => !f.options)!;
      expect(() => runValidatedCalculator(model.slug, { ...validationDefaults(model), [field.id]: invalid })).toThrow();
    });
    for (const f of model.fields.filter(f => !f.options && f.min !== undefined && f.min > 0)) it(`${model.slug}: zero/negative ${f.id}`, () => {
      for (const value of ['0', '-1']) expect(() => runValidatedCalculator(model.slug, { ...validationDefaults(model), [f.id]: value })).toThrow();
    });
    it(`${model.slug}: selectable units preserve every physical result`, () => {
      const initial = validationDefaults(model), first = runValidatedCalculator(model.slug, initial).values;
      for (const f of model.fields.filter(f => f.units && f.id !== 'area')) for (const unit of f.units!) {
        const converted = { ...initial, [f.id]: String(convertValidationEntry(Number(initial[f.id]), initial[f.id + 'Unit'], unit)), [f.id + 'Unit']: unit };
        const actual = runValidatedCalculator(model.slug, converted).values;
        for (const key of Object.keys(first)) expect(actual[key]).toBeCloseTo(first[key], 6);
        expect(convertValidationEntry(Number(converted[f.id]), unit, initial[f.id + 'Unit'])).toBeCloseTo(Number(initial[f.id]), 9);
      }
    });
  }
  it('drop: independent single/three-phase, 208/240/480/custom, leading and parallel factors', () => {
    const initial = validationDefaults(validationModel('voltage-drop')!);
    for (const connection of ['single', '120V line-neutral', '240V split line-line', 'balanced three-phase']) for (const voltage of [120, 208, 240, 480, 690]) for (const direction of ['lagging', 'leading']) for (const parallel of [1, 2, 4]) {
      const actual = runValidatedCalculator('voltage-drop', { ...initial, connection, voltage: String(voltage), direction, parallel: String(parallel) }).values;
      const factor = connection === 'balanced three-phase' ? Math.sqrt(3) : 2;
      const expected = factor * 20 * (0.01 * 0.9 + (direction === 'leading' ? -1 : 1) * 0.002 * Math.sqrt(0.19)) / parallel;
      expect(actual['Voltage drop']).toBeCloseTo(expected, 8);
      expect(actual['Voltage drop percent']).toBeCloseTo(expected / voltage * 100, 8);
      expect(actual['Conductor power loss']).toBeCloseTo((connection === 'balanced three-phase' ? 3 : 2) * 400 * 0.01 / parallel, 8);
    }
  });
  it('path: each current, PF, R/X and length is used, no hidden downstream summation', () => {
    const initial = validationDefaults(validationModel('path-voltage-drop')!);
    const a = runValidatedCalculator('path-voltage-drop', { ...initial, current2: '0' }).values;
    expect(a['Segment 2 drop']).toBe(0); expect(a['Segment 2 loss']).toBe(0);
    expect(a['Voltage drop']).toBeCloseTo(US12D2_EXPECTED['voltage-drop']['Voltage drop'], 8);
    expect(() => runValidatedCalculator('path-voltage-drop', { ...initial, voltage: '0.01' })).toThrow();
  });
  it('battery capacity/runtime are exact inverses using identical energy factors', () => {
    const capacity = { ...validationDefaults(validationModel('battery-capacity')!), load: '2.5', hours: '2', batteryV: '48', efficiency: '0.92', usable: '0.8', aging: '0.85' };
    const required = runValidatedCalculator('battery-capacity', capacity).values;
    const runtime = runValidatedCalculator('ups-backup-time', { ...validationDefaults(validationModel('ups-backup-time')!), ...capacity, capacityMode: 'Ah', capacity: String(required['Required nominal bank capacity']) }).values;
    expect(runtime['Estimated runtime hours']).toBeCloseTo(2, 7);
    const series = runValidatedCalculator('ups-backup-time', { ...validationDefaults(validationModel('ups-backup-time')!), batteryV: '96', capacity: '100' }).values;
    const parallel = runValidatedCalculator('ups-backup-time', { ...validationDefaults(validationModel('ups-backup-time')!), batteryV: '48', capacity: '200' }).values;
    expect(series['Nominal bank energy']).toBe(parallel['Nominal bank energy']);
    const wh = runValidatedCalculator('ups-backup-time', { ...validationDefaults(validationModel('ups-backup-time')!), capacityMode: 'Wh', capacity: '4800' }).values;
    expect(wh['Estimated runtime']).toBe(288);
  });
  it('UPS W/VA limiting paths differ with rated output ratio', () => {
    const e = validationDefaults(validationModel('ups-capacity')!);
    const a = runValidatedCalculator('ups-capacity', { ...e, ratingPf: '0.5' }).values;
    expect(a['Required UPS apparent rating']).toBe(80);
    const b = runValidatedCalculator('ups-capacity', { ...e, margin: '0.2' }).values;
    expect(b['Design real power']).toBe(48); expect(b['Required UPS apparent rating']).toBe(60);
  });
  it('transformer impedance inverse and other-side reference', () => {
    const d = validationDefaults(validationModel('transformer-impedance')!);
    const a = runValidatedCalculator('transformer-impedance', d).values;
    const b = runValidatedCalculator('transformer-impedance', { ...d, mode: 'ohm', impedance: String(a['Selected-side impedance magnitude']) }).values;
    expect(b['Percent impedance']).toBeCloseTo(5.75, 7);
    const c = runValidatedCalculator('transformer-impedance', { ...d, voltage: '12470', otherVoltage: '480' }).values;
    expect(c['Other-side impedance magnitude']).toBeCloseTo(a['Selected-side impedance magnitude'], 8);
  });
  it('fault: finite versus explicitly ideal source and arbitrary X/R', () => {
    const d = validationDefaults(validationModel('short-circuit')!);
    const finite = runValidatedCalculator('short-circuit', d).values;
    const ideal = runValidatedCalculator('short-circuit', { ...d, source: 'ideal infinite source' }).values;
    expect(ideal['Symmetrical RMS fault current']).toBeGreaterThan(finite['Symmetrical RMS fault current']);
    for (const xr of [0.1, 1, 10, 100]) {
      const a = runValidatedCalculator('short-circuit', { ...d, xr: String(xr) }).values;
      const z = 0.0575 * 480 * 480 / 750000, r = z / Math.sqrt(1 + xr * xr) + 0.022, x = z * xr / Math.sqrt(1 + xr * xr) + 0.046;
      expect(a['Symmetrical RMS fault current']).toBe(Math.round(480 / (Math.sqrt(3) * Math.sqrt(r * r + x * x))));
      expect(Object.keys(a).join()).not.toMatch(/peak|asymmetric|IEC/i);
    }
  });
  it('held source/model gates cannot be run', () => {
    expect(() => runValidatedCalculator('lux', {})).toThrow(); expect(() => runValidatedCalculator('generator-sizing', {})).toThrow();
  });
  it('explicit numeric boundaries and supported dimensionless endpoints', () => {
    const d = validationDefaults(validationModel('voltage-drop')!);
    const zero = runValidatedCalculator('voltage-drop', { ...d, current: '0', pf: '1', parallel: '100' }).values;
    expect(zero['Voltage drop']).toBe(0); expect(zero['Conductor power loss']).toBe(0);
    expect(() => runValidatedCalculator('voltage-drop', { ...d, parallel: '1.5' })).toThrow();
    expect(() => runValidatedCalculator('voltage-drop', { ...d, parallel: '101' })).toThrow();
    expect(() => runValidatedCalculator('voltage-drop', { ...d, pf: '1.00001' })).toThrow();
    const u = validationDefaults(validationModel('ups-capacity')!);
    expect(runValidatedCalculator('ups-capacity', { ...u, load: '0.000001', pf: '1', ratingPf: '1', margin: '2' }).values['Design real power']).toBeCloseTo(0.000003, 10);
    expect(() => runValidatedCalculator('ups-capacity', { ...u, load: '1000000001' })).toThrow();
    expect(() => runValidatedCalculator('ups-capacity', { ...u, margin: '2.001' })).toThrow();
    const r = validationDefaults(validationModel('cable-resistance')!);
    for (const area of ['0','-1','-2','-3']) expect(runValidatedCalculator('cable-resistance', { ...r, area }).values['Nominal area']).toBeGreaterThan(50);
    expect(() => runValidatedCalculator('cable-resistance', { ...r, area: '100' })).toThrow();
    const large = runValidatedCalculator('motor-starting', { running: '1000000000', multiplier: '1000000000' }).values;
    expect(large['Estimated starting line current']).toBe(1e18);
  });
});
