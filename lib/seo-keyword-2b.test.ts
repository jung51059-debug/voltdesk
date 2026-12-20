import { expect, it, vi } from 'vitest';
import { formSchemas } from './calculations/schemas';
import { engines } from './calculations/engines';
import { GROUP_B_TOOLS, groupBDefaults, runGroupB } from './us/group-b-tools';
import { calculateSolarPanel, solarPanelDefaults } from './us/solar-panel-calculator';
import { calculateElectricalLoad, electricalLoadDefaults } from './us/electrical-load-estimator';
import { usSeo2bContent } from './us/seo-keyword-2b-content';
import allowlist from './us/release-allowlist.json';
import pairs from './us/hreflang-pairs.json';
import phase2a from '@/docs/seo-research/2026-12-14/phase-4a3/public-baseline.json';
import { getPublishedTools } from './data/tools';
import { sitemapEntries } from './seo';
import type { CalculationOutcome } from './types';

const target2aKr = new Set(['energy-cost', 'cable-sizing', 'voltage-drop']);

function value(out: CalculationOutcome, id: string) {
  expect(out.ok).toBe(true);
  if (!out.ok) throw new Error(out.formError);
  const metric = out.metrics.find((m) => m.id === id);
  expect(metric).toBeDefined();
  return Number(String(metric!.value).replaceAll(',', ''));
}

it('keeps publication inventory aligned with Phase 2-A baseline', () => {
  vi.stubEnv('AMPORY_US_BUILD_MODE', 'public');
  expect(getPublishedTools().length).toBe(85);
  expect(allowlist.filter((r) => r.kind === 'calculator' && r.status === 'READY_FOR_RELEASE' && r.proposedIndex)).toHaveLength(64);
  expect(allowlist.filter((r) => r.kind === 'calculator' && r.status.startsWith('BLOCKED'))).toHaveLength(10);
  expect(pairs).toHaveLength(59);
  expect(sitemapEntries().sort()).toEqual(phase2a.sitemap);
  for (const slug of target2aKr) {
    const key = slug as keyof typeof phase2a.inputs;
    expect(formSchemas[slug]).toEqual(phase2a.inputs[key]);
    expect(engines[slug](formSchemas[slug].defaults, 6)).toEqual(phase2a.krResults[key]);
  }
  vi.unstubAllEnvs();
});

it('reproduces Korean cable ampacity guide example', () => {
  const out = engines['cable-ampacity'](
    { designCurrent: '120', iz: '145', kTemp: '0.91', kGroup: '0.7', kOther: '1' },
    2,
  );
  expect(value(out, 'izp')).toBe(92.37);
  expect(value(out, 'ratio')).toBeCloseTo(1.299, 3);
});

it('reproduces Korean breaker reference margin example', () => {
  const out = engines['breaker-current'](formSchemas['breaker-current'].defaults, 2);
  expect(value(out, 'min')).toBe(108.75);
});

it('reproduces Korean monthly energy guide rows', () => {
  const raw = engines['monthly-energy'](
    { energy1: '8600', days1: '30', energy2: '7900', days2: '30', normalize: 'no', price: '0', demand1: '0', demand2: '0' },
    2,
  );
  expect(value(raw, 'delta')).toBe(-700);
  expect(value(raw, 'pct')).toBe(-8.14);
  const scaled = engines['monthly-energy'](
    { energy1: '22000', days1: '31', energy2: '24100', days2: '28', normalize: 'yes', price: '150', demand1: '0', demand2: '0' },
    2,
  );
  expect(value(scaled, 'delta')).toBe(4531.11);
});

it('reproduces US monthly-energy group B default delta', () => {
  const spec = GROUP_B_TOOLS.find((t) => t.slug === 'monthly-energy')!;
  const out = runGroupB(spec, groupBDefaults(spec), 4);
  expect(value(out, 'delta')).toBeCloseTo((15000 / 28) * 30 - (12000 / 31) * 30, 2);
});

it('reproduces US solar panel size-mode example', () => {
  const result = calculateSolarPanel(solarPanelDefaults());
  expect(result.requiredSystemKw).toBeCloseTo(7.5, 1);
  expect(result.requiredPanels).toBe(19);
  expect(result.expectedDailyKwh).toBeCloseTo(30.4, 1);
});

it('reproduces US electrical load demand example', () => {
  const result = calculateElectricalLoad(electricalLoadDefaults());
  expect(result.demandKw).toBeCloseTo(3.2, 2);
});

it('exposes only public US links in Phase 2-B editorial records', () => {
  expect(Object.keys(usSeo2bContent)).toEqual(['wire-size-converter']);
  for (const content of Object.values(usSeo2bContent)) {
    for (const link of content.links) {
      expect(link.href.startsWith('/us/')).toBe(true);
      expect(allowlist.find((row) => row.path === link.href)).toMatchObject({
        status: 'READY_FOR_RELEASE',
        proposedIndex: true,
      });
    }
  }
});