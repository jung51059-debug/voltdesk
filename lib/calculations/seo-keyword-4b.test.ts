import { phase4brRawHash } from './seo-keyword-4br-expectations';
import { afterAll, expect, it, vi } from 'vitest';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { Phase4bIntentSection } from '@/components/seo/phase4b-sections';
import { energyIntentSeo } from '@/lib/data/seo-phase4b';
import { calculateLegacyThreePhaseCurrent as calculateThreePhaseCurrent, calculateLegacySinglePhaseCurrent as calculateSinglePhaseCurrent } from './engines';
import { formSchemas } from './schemas';
import { sitemapEntries } from '@/lib/seo';
import { getPublishedTools } from '@/lib/data/tools';
import pairs from '@/lib/us/hreflang-pairs.json';
import allowlist from '@/lib/us/release-allowlist.json';
import before from '@/docs/seo-research/2026-12-14/phase-4b/baseline-sha256.json';
const records: object[] = [];
const sha = (f: string) => createHash('sha256').update(fs.readFileSync(f)).digest('hex');
afterAll(() => fs.writeFileSync('docs/seo-research/2026-12-14/phase-4b/NUMERIC-REGRESSION-RESULTS.json', JSON.stringify({ status: 'UNCHANGED_ENGINE_WITH_REPRODUCED_HOLD', records }, null, 2)));
it('preserves every calculation implementation and input schema byte', () => {
  const runtime = before.files.filter(r => r.path.startsWith('lib/calculations/') && r.path.endsWith('.ts') && !/\.test\.ts$|expectations|test-support|test-fixture/.test(r.path));
  expect(runtime.length).toBeGreaterThan(20);
  for (const row of runtime) expect(sha(row.path), row.path).toBe(phase4brRawHash(row.path, row.rawSha256));
  for (const path of ['lib/us/new-tools.ts', 'lib/us/group-b-tools.ts', 'lib/us/validated-calculators.ts', 'package.json', 'package-lock.json', 'lib/us/release-allowlist.json', 'lib/us/hreflang-pairs.json']) expect(sha(path), path).toBe(before.files.find(r => r.path === path)!.rawSha256);
});
it('preserves both previous manifests and their immutable approval JSON', () => {
  for (const row of before.priorManifests) expect(sha(row.path)).toBe(row.rawSha256);
  for (const path of ['lib/calculations/seo-keyword-4a2-approved.json', 'lib/calculations/seo-keyword-4a3-approved.json']) expect(sha(path)).toBe(before.files.find(r => r.path === path)!.rawSha256);
});
it.each([1, 3])('reproduces the phase %s efficiency power-basis mismatch without changing it', phase => {
  const input = { power: '45', powerUnit: 'kW', voltage: phase === 3 ? '380' : '220', voltageUnit: 'V', pf: '.85', efficiency: '.92' };
  const out = (phase === 3 ? calculateThreePhaseCurrent : calculateSinglePhaseCurrent)(input, 9);
  expect(out.ok).toBe(true); if (!out.ok) return;
  const value = (id: string) => Number(String(out.metrics.find(m => m.id === id)?.value).replaceAll(',', ''));
  const expectedInputKw = 45 / .92, expectedInputKva = expectedInputKw / .85;
  expect(value('kw')).toBe(45); expect(value('kva')).toBeCloseTo(45 / .85, 7);
  expect(value('current')).toBeCloseTo(45000 / ((phase === 3 ? Math.sqrt(3) : 1) * Number(input.voltage) * .85 * .92), 7);
  expect(value('kva')).not.toBeCloseTo(expectedInputKva, 4);
  records.push({ phase, input, actual: out, ifMechanicalOutput: { expectedInputKw, expectedInputKva }, ifElectricalInput: { expectedCurrent: 45000 / ((phase === 3 ? Math.sqrt(3) : 1) * Number(input.voltage) * .85) }, decision: 'HOLD — separate numerical-fix approval required, not corrected by prose' });
});
it('keeps efficiency-one current examples consistent', () => {
  for (const phase of [1, 3]) {
    const out = (phase === 3 ? calculateThreePhaseCurrent : calculateSinglePhaseCurrent)({ power: '3', powerUnit: 'kW', voltage: '220', pf: '1', efficiency: '1' }, 9);
    expect(out.ok).toBe(true); if (!out.ok) continue;
    const current = Number(String(out.metrics[0].value).replaceAll(',', ''));
    expect(current).toBeCloseTo(3000 / ((phase === 3 ? Math.sqrt(3) : 1) * 220), 7);
  }
  expect(formSchemas['three-phase-current'].defaults.efficiency).toBe('0.92');
});
it('uses static editorial sections and real same-locale links', () => {
  for (const us of [false, true]) for (const kind of ['energy', 'monthly', 'single'] as const) {
    const html = renderToStaticMarkup(createElement(Phase4bIntentSection, { kind, us }));
    expect(html).not.toContain('<input');
    for (const href of [...html.matchAll(/href="([^"]+)"/g)].map(m => m[1])) {
      expect(href.startsWith('/us/')).toBe(us);
      if (us) expect(allowlist.some(r => r.path === href && r.status === 'READY_FOR_RELEASE')).toBe(true);
      else expect(getPublishedTools().some(t => t.href === href)).toBe(true);
    }
  }
  expect(energyIntentSeo.kr.title).toContain('전기요금'); expect(energyIntentSeo.us.title).toContain('Electricity Cost');
});
it('keeps candidate counts, exact sitemap paths and all alternates unchanged', () => {
  vi.stubEnv('VERCEL', '0'); vi.stubEnv('AMPORY_US_LOCAL_MODE', 'public');
  expect(getPublishedTools()).toHaveLength(85); expect(pairs).toHaveLength(59); expect(sitemapEntries()).toHaveLength(233);
  expect(allowlist.filter(r => r.kind === 'calculator' && r.status === 'READY_FOR_RELEASE')).toHaveLength(64);
  expect(allowlist.filter(r => r.kind === 'calculator' && r.status === 'BLOCKED_TECHNICAL')).toHaveLength(10);
  vi.stubEnv('AMPORY_US_LOCAL_MODE', 'protected-preview'); expect(sitemapEntries()).toHaveLength(152); vi.unstubAllEnvs();
});
