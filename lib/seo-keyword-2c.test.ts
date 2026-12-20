import { expect, it, vi } from 'vitest';
import { formSchemas } from './calculations/schemas';
import { engines } from './calculations/engines';
import { solveOhm } from './us/new-tools';
import { calculateEvChargingCost, evChargingDefaults } from './us/ev-charging-cost';
import { usSeo2cContent } from './us/seo-keyword-2c-content';
import allowlist from './us/release-allowlist.json';
import phase2a from '@/docs/seo-research/2026-12-14/phase-4a3/public-baseline.json';
import { buildUsToolPresentation } from './us/tool-presentation';
import { sitemapEntries } from './seo';
import type { CalculationOutcome } from './types';

function value(out: CalculationOutcome, id: string) {
  expect(out.ok).toBe(true);
  if (!out.ok) throw new Error(out.formError);
  const metric = out.metrics.find((m) => m.id === id);
  expect(metric).toBeDefined();
  return Number(String(metric!.value).replaceAll(',', ''));
}

it('keeps public sitemap aligned with Phase 2-A baseline', () => {
  vi.stubEnv('AMPORY_US_BUILD_MODE', 'public');
  expect(sitemapEntries().sort()).toEqual(phase2a.sitemap);
  vi.unstubAllEnvs();
});

it('reproduces Korean three-phase 30 kW example', () => {
  const out = engines['three-phase-current'](
    { power: '30', powerUnit: 'kW', voltage: '380', voltageUnit: 'V', pf: '0.9', efficiency: '1' },
    2,
  );
  expect(value(out, 'current')).toBeCloseTo(50.64, 2);
});

it('reproduces Korean earth conductor adiabatic example', () => {
  const out = engines['earth-conductor']({ faultA: '5000', time: '0.5', kFactor: '143' }, 2);
  expect(value(out, 's')).toBeCloseTo(24.72, 2);
});

it('reproduces Korean transformer load ratio example', () => {
  const out = engines['transformer-load'](
    { ratedKva: '500', loadMode: 'kw', loadKw: '300', pf: '0.8' },
    2,
  );
  expect(value(out, 'ratio')).toBeCloseTo(75, 2);
});

it('reproduces Korean UPS capacity editorial example kVA', () => {
  const out = engines['ups-capacity'](
    { loadKw: '40', pf: '0.8', growth: '0.25', outputPf: '0.9', mode: 'basic' },
    2,
  );
  expect(value(out, 'kva')).toBeCloseTo(62.5, 2);
});

it('reproduces US Ohm law 12 V 2 A example', () => {
  const v = solveOhm('V,I', 12, 2);
  expect(v.R).toBeCloseTo(6, 4);
  expect(v.P).toBeCloseTo(24, 4);
});

it('reproduces US power factor 100 kW 111 kVA', () => {
  const out = engines['power-factor'](
    { mode: 'from-power', kw: '100', kva: '111', phase: '3', voltage: '480', voltageUnit: 'V', current: '120' },
    4,
  );
  expect(value(out, 'pf')).toBeCloseTo(0.9009, 3);
});

it('reproduces US amps-to-kW three-phase example', () => {
  const out = engines['amp-to-kw']({ phase: '3', current: '100', voltage: '480', voltageUnit: 'V', pf: '0.88' }, 2);
  expect(value(out, 'kw')).toBeCloseTo(73.16, 2);
});

it('reproduces US EV charging default session cost', () => {
  const r = calculateEvChargingCost(evChargingDefaults());
  expect(r.batteryEnergyKwh).toBeCloseTo(45, 2);
  expect(r.gridEnergyKwh).toBeCloseTo(50, 2);
  expect(r.chargingCostUsd).toBeCloseTo(8, 2);
});

it('applies Phase 2-C US SEO metadata for catalog calculators', () => {
  for (const slug of ['amp-to-kw', 'power-factor'] as const) {
    const pres = buildUsToolPresentation(slug)!;
    expect(pres.pageHeading).toBe(usSeo2cContent[slug].pageTitle);
    expect(pres.metaDescription).toBe(usSeo2cContent[slug].metaDescription);
  }
});

it('exposes only public US links in Phase 2-C editorial records', () => {
  for (const content of Object.values(usSeo2cContent)) {
    for (const link of content.links ?? []) {
      expect(link.href.startsWith('/us/')).toBe(true);
      expect(allowlist.find((row) => row.path === link.href)).toMatchObject({
        status: 'READY_FOR_RELEASE',
        proposedIndex: true,
      });
    }
  }
});