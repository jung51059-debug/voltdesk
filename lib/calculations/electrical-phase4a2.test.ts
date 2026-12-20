import { describe, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import { convertPower, resistorNetwork, readFinite, convertUnit, displayNumber } from './electrical-conversion';
import { solveKrOhm } from './ohms-law';
import { solveOhm, OHM_PAIRS } from '@/lib/us/new-tools';
import { ampToWatts, calculateAmpToKw } from './amp-to-kw';
import { getPublishedTools } from '@/lib/data/tools';
import { sitemapEntries } from '@/lib/seo';
import { hreflangLanguagesForKrPath } from '@/lib/us/release-seo';
import allowlist from '@/lib/us/release-allowlist.json';

const numeric: object[] = [];
describe('Phase 4-A-2 independent numerical examples', () => {
  it.each([
    ['dc', 'a-to-w', 12, 5, 1, 60, 5], ['dc', 'w-to-a', 12, 60, 1, 60, 5],
    ['1', 'a-to-w', 220, 10, 1, 2200, 10], ['1', 'w-to-a', 240, 1500, 1, 1500, 6.25],
    ['1', 'a-to-w', 230, 10, .8, 1840, 10], ['3', 'a-to-w', 380, 10, .8, 5265.434455009387, 10],
    ['3', 'a-to-w', 480, 100, .8, 66510.75101064488, 100], ['3', 'w-to-a', 480, 66510.75, .8, 66510.75, 99.99999848047893],
  ] as const)('%s %s %sV %s', (mode, direction, voltage, amount, pf, watts, amps) => {
    const out = convertPower(mode, direction, voltage, amount, pf);
    expect(out.watts).toBeCloseTo(watts, 6); expect(out.amps).toBeCloseTo(amps, 6);
    numeric.push({ kind: 'power', mode, direction, voltage, amount, pf, expected: { watts, amps }, actual: out });
  });
  it.each(['dc', '1', '3'] as const)('%s round trips and zero', mode => {
    const out = convertPower(mode, 'a-to-w', 220, 20, .8);
    expect(convertPower(mode, 'w-to-a', 220, out.watts, .8).amps).toBeCloseTo(20, 12);
    expect(convertPower(mode, 'a-to-w', 220, 0, .8).watts).toBe(0);
    expect(convertPower(mode, 'w-to-a', 220, 0, .8).amps).toBe(0);
  });
  it('preserves legacy results and rejects true overflow/underflow', () => {
    for (const mode of ['1', '3'] as const) expect(convertPower(mode, 'a-to-w', 380, 20, .9).watts).toBeCloseTo(ampToWatts(mode, 380, 20, .9), 8);
    expect(calculateAmpToKw({ phase: '1', voltage: '220', current: '20', pf: '1' }, 2).ok).toBe(true);
    expect(convertPower('dc', 'a-to-w', 1e200, 1e-100, NaN).watts).toBe(1e100);
    expect(convertPower('dc', 'w-to-a', 1e200, 1e300, 1).amps).toBe(1e100);
    expect(() => convertPower('dc', 'a-to-w', 1e300, 1e300, 1)).toThrow();
    expect(() => convertPower('dc', 'a-to-w', 1e-300, 1e-300, 1)).toThrow();
    expect(() => convertPower('dc', 'w-to-a', 1e300, 1e-300, 1)).toThrow();
  });
  it.each([0, -1, Infinity, NaN])('rejects voltage %s', v => expect(() => convertPower('1', 'a-to-w', v, 1, 1)).toThrow());
  it.each([0, -1, 1.1, Infinity, NaN])('rejects AC PF %s even at no load', pf => expect(() => convertPower('1', 'a-to-w', 220, 0, pf)).toThrow());
  it.each(['', ' ', 'NaN', 'Infinity', '1e400', '1e-400'])('rejects raw %s', raw => expect(() => readFinite(raw)).toThrow());
  it('preserves unit quantities and displays tiny nonzero values', () => {
    expect(convertUnit('1500', 1, 1000)).toBe('1.5'); expect(convertUnit('1.5', 1000, 1)).toBe('1500');
    expect(convertUnit('1', 1e6, 1)).toBe('1000000'); expect(convertUnit('5', .001, 1)).toBe('0.005');
    expect(displayNumber(1e-100)).not.toBe('0');
  });
  it.each([
    ['series', [100, 220, 330], 650], ['parallel', [100, 100], 50], ['parallel', [100, 200], 200 / 3],
    ['series', [1000, 500], 1500], ['parallel', [1000, 1000], 500], ['parallel', [1000, 1000000], 1000000 / 1001],
  ] as const)('%s resistor example %j', (mode, values, expected) => {
    const actual = resistorNetwork(mode, [...values]); expect(actual).toBeCloseTo(expected, 10);
    expect(resistorNetwork(mode, [...values].reverse())).toBe(actual);
    expect(resistorNetwork(mode, values.map(n => n * 1000)) / 1000).toBeCloseTo(actual, 10);
    numeric.push({ kind: 'resistors', mode, values, expected, actual });
  });
  it('enforces resistor bounds and remains stable with subnormals', () => {
    expect(resistorNetwork('parallel', [1e-310, 1e-310])).toBe(5e-311);
    expect(resistorNetwork('series', Array(50).fill(1))).toBe(50);
    for (const values of [[], [1], Array(51).fill(1), [0, 1], [-1, 1], [Infinity, 1], [NaN, 1], [Number.MAX_VALUE, Number.MAX_VALUE]]) expect(() => resistorNetwork('series', values)).toThrow();
    expect(() => resistorNetwork('parallel', [Number.MIN_VALUE, Number.MIN_VALUE])).toThrow();
    expect(resistorNetwork('parallel', [100, 1e8])).toBeLessThan(100);
  });
  it.each(OHM_PAIRS)('all six %s Ohm pairs and unchanged US results', pair => {
    const values = { V: 12, I: 2, R: 6, P: 24 };
    const [a, b] = pair.split(',').map(q => values[q as keyof typeof values]);
    const actual = solveKrOhm(pair, a, b); expect(actual).toEqual(values); expect(actual).toEqual(solveOhm(pair, a, b));
    numeric.push({ kind: 'ohm', pair, a, b, expected: values, actual });
  });
  it('Ohm examples, determinate zeros and extreme square roots', () => {
    expect(solveKrOhm('V,R', 5, 1000)).toEqual({ V: 5, I: .005, R: 1000, P: .025 });
    expect(solveKrOhm('V,I', 24, 2)).toEqual({ V: 24, I: 2, R: 12, P: 48 });
    expect(solveKrOhm('R,P', 100, 1)).toEqual({ V: 10, I: .1, R: 100, P: 1 });
    for (const [pair, a, b] of [['V,R', 0, 6], ['I,R', 0, 6], ['R,P', 6, 0]] as const) expect(solveKrOhm(pair, a, b)).toEqual({ V: 0, I: 0, R: 6, P: 0 });
    for (const [pair, a, b] of [['V,I', 0, 2], ['I,R', 2, 0], ['I,P', 2, 0]] as const) expect(solveKrOhm(pair, a, b)).toEqual({ V: 0, I: 2, R: 0, P: 0 });
    for (const pair of OHM_PAIRS.filter(p => p !== 'I,R')) expect(() => solveKrOhm(pair, 0, 0)).toThrow();
    expect(solveKrOhm('I,R', 0, 0)).toEqual({ V: 0, I: 0, R: 0, P: 0 });
    for (const pair of OHM_PAIRS) for (const n of [-1, NaN, Infinity]) expect(() => solveKrOhm(pair, n, 1)).toThrow();
    const extreme = solveKrOhm('R,P', 1e-200, 1e200); expect(extreme.I).toBe(1e200); expect(extreme.V).toBe(1);
    expect(() => solveOhm('R,P', 1e-200, 1e200)).toThrow();
  });
  it('checks candidate policy without US resistor route or false alternates', () => {
    vi.stubEnv('VERCEL', '0'); vi.stubEnv('AMPORY_US_LOCAL_MODE', 'public');
    expect(getPublishedTools()).toHaveLength(85); expect(sitemapEntries()).toHaveLength(233);
    expect(allowlist.filter(r => r.kind === 'calculator' && r.status === 'READY_FOR_RELEASE')).toHaveLength(64);
    expect(allowlist.filter(r => r.kind === 'calculator' && r.status === 'BLOCKED_TECHNICAL')).toHaveLength(10);
    expect(sitemapEntries()).not.toContain('/us/tools/electrical/resistor-network');
    expect(hreflangLanguagesForKrPath('/tools/electrical/resistor-network')).toBeNull();
    vi.unstubAllEnvs();
    fs.writeFileSync('docs/seo-research/2026-12-14/phase-4a2/NUMERIC-REGRESSION-RESULTS.json', JSON.stringify(numeric, null, 2));
  });
});
