import { afterAll, afterEach, describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { energyTime } from './energy-time';
import { convertPower, convertUnit, readFinite } from './electrical-conversion';
import { calculateThreePhaseCurrent, engines } from './engines';
import { formSchemas } from './schemas';
import { decodeResistorColors, colorsForRole, bandRole, COLOR_CODE_PRESETS, type BandCount } from './resistor-color-code';
import { getPublishedTools } from '@/lib/data/tools';
import { sitemapEntries } from '@/lib/seo';
import { hreflangLanguagesForKrPath } from '@/lib/us/release-seo';
import { US_CALCULATOR_CATALOG } from '@/lib/us/calculator-catalog';
import { usFavoriteToolId } from '@/lib/us/favorite-id';
import allowlist from '@/lib/us/release-allowlist.json';
import baseline from '@/docs/seo-research/2026-12-14/phase-4a3/baseline-sha256.json';

const results: object[] = [];
const sha = (file: string) => createHash('sha256').update(fs.readFileSync(file)).digest('hex');
afterEach(() => vi.unstubAllEnvs());
afterAll(() => fs.writeFileSync('docs/seo-research/2026-12-14/phase-4a3/NUMERIC-REGRESSION-RESULTS.json', JSON.stringify(results, null, 2)));
describe('W/kWh time arithmetic', () => {
  it.each([
    ['power-to-energy', 1000, 1, 'total', 1, 1, 1000],
    ['power-to-energy', 100, 10, 'total', 1, 1, 100],
    ['power-to-energy', 1500, 2, 'total', 1, 3, 1500],
    ['energy-to-power', 2, 4, 'total', 1, 2, 500],
    ['power-to-energy', 100, 5, 'daily', 30, 15, 100],
    ['power-to-energy', 60, .5, 'total', 1, .03, 60],
  ] as const)('%s %s over %sh', (direction, amount, time, basis, days, expectedKwh, expectedWatts) => {
    const actual = energyTime(direction, amount, time, basis, days);
    expect(actual.kwh).toBeCloseTo(expectedKwh, 12); expect(actual.watts).toBeCloseTo(expectedWatts, 12);
    results.push({ kind: 'energy-time', direction, amount, time, basis, days, expectedKwh, expectedWatts, actual });
  });
  it('distinguishes total duration and daily duration', () => {
    expect(energyTime('power-to-energy', 1000, 48).kwh).toBe(48);
    expect(() => energyTime('power-to-energy', 1000, 25, 'daily', 1)).toThrow();
    expect(energyTime('power-to-energy', 1000, 24, 'daily', 2).kwh).toBe(48);
    expect(energyTime('energy-to-power', 48, 24, 'daily', 2).watts).toBe(1000);
  });
  it('handles defined zeros and rejects a reverse zero denominator', () => {
    expect(energyTime('power-to-energy', 0, 1).kwh).toBe(0);
    expect(energyTime('power-to-energy', 1000, 0).kwh).toBe(0);
    expect(energyTime('power-to-energy', 1000, 1, 'daily', 0).kwh).toBe(0);
    expect(energyTime('energy-to-power', 0, 1).watts).toBe(0);
    expect(() => energyTime('energy-to-power', 0, 0)).toThrow();
    expect(() => energyTime('energy-to-power', 1, 1, 'daily', 0)).toThrow();
  });
  it.each([-1, NaN, Infinity, -Infinity])('rejects invalid amount or time %s', n => {
    for (const direction of ['power-to-energy', 'energy-to-power'] as const) {
      expect(() => energyTime(direction, n, 1)).toThrow(); expect(() => energyTime(direction, 1, n)).toThrow();
    }
    expect(() => energyTime('power-to-energy', 1, 1, 'daily', n)).toThrow();
  });
  it('rejects numerical overflow/underflow without arbitrary caps', () => {
    expect(energyTime('power-to-energy', 1e200, 1e-100).kwh).toBeCloseTo(1e97, -83);
    expect(() => energyTime('power-to-energy', 1e300, 1e300)).toThrow();
    expect(() => energyTime('power-to-energy', 1e-200, 1e-200)).toThrow();
    expect(() => energyTime('energy-to-power', 1e300, 1e-300)).toThrow();
    expect(() => energyTime('energy-to-power', 1e-300, 1e300)).toThrow();
  });
  it('preserves unit quantities and round trips', () => {
    expect(convertUnit('1500', 1, 1000)).toBe('1.5');
    expect(convertUnit('2', 1, .001)).toBe('2000');
    expect(convertUnit('1', 1, 1 / 60)).toBe('60');
    expect(convertUnit('30', 1 / 60, 1)).toBe('0.5');
    for (const [power, time] of [[100, .5], [1500, 2], [1000, 48]]) expect(energyTime('energy-to-power', energyTime('power-to-energy', power, time).kwh, time).watts).toBeCloseTo(power, 9);
    for (const raw of ['', ' ', 'NaN', 'Infinity', '1e400', '1e-400']) expect(() => readFinite(raw)).toThrow();
  });
  it('preserves existing billing and daily operating examples', () => {
    const bill = engines['energy-cost']({ ...formSchemas['energy-cost'].defaults, mode: 'bill', kwh: '60', energyPrice: '200', demandKw: '0', demandPrice: '0' }, 6);
    expect(bill.ok && bill.metrics.find(m => m.id === 'total')?.value).toBe('12,000');
    const old = engines['energy-cost']({ ...formSchemas['energy-cost'].defaults, mode: 'operating', powerKw: '.1', hoursPerDay: '5', daysPerMonth: '30', loadFactor: '1' }, 6);
    expect(old.ok && Number(String(old.metrics.find(m => m.id === 'mon')?.value))).toBe(15);
  });
});
describe('Existing balanced three-phase functionality', () => {
  it.each([[380, 10, .8, 6.581793068761733, 5.265434455009387], [480, 100, .8, 83.1384387633061, 66.51075101064488]] as const)('%sV %sA', (v, amps, pf, expectedKva, expectedKw) => {
    const power = convertPower('3', 'a-to-w', v, amps, pf);
    expect(power.kw).toBeCloseTo(expectedKw, 9);
    const out = calculateThreePhaseCurrent({ power: String(power.watts), powerUnit: 'W', voltage: String(v), pf: String(pf), efficiency: '1' }, 9);
    expect(out.ok).toBe(true); if (!out.ok) return;
    expect(Number(String(out.metrics.find(m => m.id === 'current')?.value).replaceAll(',', ''))).toBeCloseTo(amps, 7);
    expect(Number(String(out.metrics.find(m => m.id === 'kva')?.value).replaceAll(',', ''))).toBeCloseTo(expectedKva, 7);
    results.push({ kind: 'three-phase-existing', v, amps, pf, expectedKva, expectedKw, actual: out });
  });
  it('validates PF, zero power and arithmetic range without changing normal defaults', () => {
    const base = { power: '1', powerUnit: 'W', voltage: '380', pf: '1', efficiency: '1' };
    expect(calculateThreePhaseCurrent({ ...base, power: '0' }, 6).ok).toBe(true);
    for (const pf of ['0', '-1', '1.1', 'NaN', 'Infinity']) expect(calculateThreePhaseCurrent({ ...base, pf }, 6).ok).toBe(false);
    for (const voltage of ['0', '-1', 'NaN', 'Infinity']) expect(calculateThreePhaseCurrent({ ...base, voltage }, 6).ok).toBe(false);
    expect(calculateThreePhaseCurrent({ ...base, power: '1e308', voltage: '1e-300' }, 6).ok).toBe(false);
    expect(calculateThreePhaseCurrent({ ...base, power: '1e-400' }, 6).ok).toBe(false);
    expect(convertPower('3', 'a-to-w', 380, 0, 1).watts).toBe(0);
    expect(() => convertPower('3', 'w-to-a', 0, 0, 1)).toThrow();
    const huge = calculateThreePhaseCurrent({ ...base, power: '1e308', voltage: '1e308' }, 6);
    expect(huge.ok).toBe(true); expect(JSON.stringify(huge)).not.toMatch(/Infinity|∞|NaN|—/);
  });
});
describe('Verified four/five-band color decoding', () => {
  it.each([
    [['brown', 'black', 'red', 'gold'], 1000, 5, 950, 1050],
    [['yellow', 'violet', 'brown', 'gold'], 470, 5, 446.5, 493.5],
    [['brown', 'black', 'black', 'red', 'brown'], 10000, 1, 9900, 10100],
    [['red', 'red', 'gold', 'gold'], 2.2, 5, 2.09, 2.31],
    [['brown', 'black', 'silver', 'silver'], .1, 10, .09, .11],
  ] as const)('%j', (bands, nominal, tolerance, minimum, maximum) => {
    const actual = decodeResistorColors(bands);
    expect(actual.nominal).toBeCloseTo(nominal, 10); expect(actual.tolerance).toBe(tolerance); expect(actual.minimum).toBeCloseTo(minimum, 10); expect(actual.maximum).toBeCloseTo(maximum, 10);
    results.push({ kind: 'resistor-color', bands, expected: { nominal, tolerance, minimum, maximum }, actual });
  });
  const digitColors = ['black', 'brown', 'red', 'orange', 'yellow', 'green', 'blue', 'violet', 'gray', 'white'];
  const toleranceColors = ['brown', 'red', 'green', 'blue', 'violet', 'gray', 'gold', 'silver'];
  for (const count of [4, 5] as BandCount[]) for (let position = 0; position < count; position++) {
    const expected = position === 0 ? digitColors.slice(1) : position === count - 1 ? toleranceColors : position === count - 2 ? [...digitColors, 'gold', 'silver'] : digitColors;
    it(`${count} bands position ${position + 1} exact verified color set`, () => {
      expect(colorsForRole(bandRole(count, position))).toEqual(expected);
      for (const color of expected) { const bands: string[] = [...COLOR_CODE_PRESETS[count]]; bands[position] = color; expect(decodeResistorColors(bands).nominal).toBeGreaterThan(0); }
      for (const color of [...digitColors, 'gold', 'silver', 'pink', 'none', 'unknown'].filter(c => !expected.includes(c))) {
        const bands: string[] = [...COLOR_CODE_PRESETS[count]]; bands[position] = color; expect(() => decodeResistorColors(bands)).toThrow();
      }
    });
  }
  it('rejects unsupported counts and positions', () => {
    for (const bands of [[], ['red'], ['red', 'red', 'red'], ['brown', 'black', 'black', 'red', 'brown', 'red']]) expect(() => decodeResistorColors(bands)).toThrow();
    expect(() => bandRole(4, -1)).toThrow(); expect(() => bandRole(4, 4)).toThrow();
  });
});
describe('4-A-2 preservation and isolated policy', () => {
  it('preserves 4-A-2 arithmetic sources, legacy contracts and the signed-off manifest', () => {
    for (const file of ['lib/calculations/electrical-conversion.ts', 'lib/calculations/ohms-law.ts', 'lib/calculations/amp-to-kw.ts', 'lib/us/new-tools.ts', 'lib/data/electrical-phase4a2.ts', 'components/calculators/power-conversion-workspace.tsx', 'components/calculators/resistor-network-workspace.tsx', 'components/calculators/kr-ohms-law-workspace.tsx', 'docs/seo-research/2026-12-14/phase-4a2/APPROVED-CHANGE-MANIFEST.json']) expect(sha(file), file).toBe(baseline.files.find(r => r.path === file)!.rawSha256);
    const before = fs.readFileSync('artifacts/seo-phase-4a3/baseline-files/lib/calculations/electrical-phase4a2.test.ts', 'utf8');
    const after = fs.readFileSync('lib/calculations/electrical-phase4a2.test.ts', 'utf8');
    const policy = "  it('checks candidate policy";
    expect(after.slice(0, after.indexOf(policy))).toBe(before.slice(0, before.indexOf(policy)));
    expect(usFavoriteToolId('ohms-law')).toBe('us-tool-ohms-law');
  });
  it('adds just one KR candidate and no US counterpart or alternate', () => {
    vi.stubEnv('VERCEL', '0'); vi.stubEnv('AMPORY_US_LOCAL_MODE', 'public');
    expect(getPublishedTools()).toHaveLength(85); expect(sitemapEntries()).toHaveLength(233);
    expect(sitemapEntries()).toContain('/tools/electrical/resistor-color-code');
    expect(sitemapEntries()).not.toContain('/us/tools/electrical/resistor-color-code');
    expect(hreflangLanguagesForKrPath('/tools/electrical/resistor-color-code')).toBeNull();
    expect(US_CALCULATOR_CATALOG.some(t => t.krSlug === 'resistor-color-code')).toBe(false);
    expect(allowlist.filter(r => r.kind === 'calculator' && r.status === 'READY_FOR_RELEASE')).toHaveLength(64);
    expect(allowlist.filter(r => r.kind === 'calculator' && r.status === 'BLOCKED_TECHNICAL')).toHaveLength(10);
    vi.stubEnv('AMPORY_US_LOCAL_MODE', 'protected-preview'); expect(sitemapEntries()).toHaveLength(152);
  });
});
