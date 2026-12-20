import { afterEach, expect, it, vi } from 'vitest';
import baseline from './engineering-phase8-release-policy-baseline.json';
import dcBaseline from './engineering-data-center-baseline.json';
import allowlist from '@/lib/us/release-allowlist.json';
import pairs from '@/lib/us/hreflang-pairs.json';
import { formulaReviewFor } from '@/lib/us/sources/formula-review';
import { sitemapEntries } from '@/lib/seo';
import { buildUsHomeCatalog } from '@/lib/us/home/catalog';
import { describeUsSearchCatalog } from '@/lib/us/home/search';
import { buildUsSearchIndex } from '@/lib/us/search-index';
import { usSitemapIndexablePaths } from '@/lib/us/release-seo';

afterEach(() => vi.unstubAllEnvs());

function mode(value: 'public' | 'protected-preview') {
  vi.stubEnv('VERCEL', '0');
  vi.stubEnv('AMPORY_US_LOCAL_MODE', value);
  vi.stubEnv('AMPORY_US_BUILD_MODE', value === 'public' ? 'public' : 'protected-preview');
}

it('records Phase 8B approval scope and before/after inventory targets', () => {
  expect(baseline.scenario).toBe('B');
  expect(baseline.priorSourceDigest).toBe('fe265807b3603cd59285f4bf73e7f4c1444b200c9f10bab3d5708374dcd16e8f');
  expect(baseline.newCalculatorPaths).toHaveLength(9);
  expect(baseline.newCategoryPaths).toHaveLength(3);
  expect(baseline.newHreflangPairs).toHaveLength(13);
  expect(baseline.counts.after.usPublicCalculators).toBe(64);
  expect(baseline.counts.after.usHreflangPairs).toBe(58);
});

it('preserves the historical fifty public calculator rows exactly', () => {
  const current = allowlist.filter((r) => r.kind === 'calculator' && r.status === 'READY_FOR_RELEASE');
  expect(current).toHaveLength(64);
  for (const row of dcBaseline.publicCalculators) {
    expect(current).toContainEqual(row);
  }
});

it('preserves historical forty hreflang pairs as an ordered prefix', () => {
  expect(pairs).toHaveLength(59);
  const historical = pairs.slice(0, 40);
  expect(historical[0]).toEqual({
    usPath: '/us/tools/facility/data-center-pue',
    krPath: '/tools/facility/data-center-pue',
  });
  for (const pair of historical) {
    expect(pair.usPath === '/us' || pair.usPath.startsWith('/us/')).toBe(true);
    expect(pair.krPath).toMatch(/^\//);
  }
  for (const pair of baseline.newHreflangPairs) {
    expect(pairs).toContainEqual(pair);
  }
});

it('marks nine formula reviews VERIFIED without changing held or workspace rows', () => {
  for (const path of baseline.newCalculatorPaths) {
    const slug = path.split('/').at(-1)!;
    expect(formulaReviewFor(slug)?.status).toBe('VERIFIED');
  }
  expect(allowlist.filter((r) => r.kind === 'calculator' && r.status === 'BLOCKED_TECHNICAL')).toHaveLength(10);
  expect(allowlist.filter((r) => r.kind === 'workspace')).toHaveLength(4);
  for (const path of baseline.heldCalculatorPathsUnchanged) {
    const row = allowlist.find((r) => r.path === path);
    expect(row?.status).toBe('BLOCKED_TECHNICAL');
  }
});

it('matches public-mode discovery and sitemap counts for scenario B', () => {
  mode('public');
  expect(buildUsSearchIndex()).toHaveLength(98);
  const catalog = buildUsHomeCatalog();
  expect(catalog.calculators).toHaveLength(64);
  expect(catalog.searchItems).toHaveLength(75);
  expect(catalog.searchItems.filter((i) => i.publication === 'pending')).toHaveLength(0);
  expect(describeUsSearchCatalog(catalog.searchItems)).toBe(
    'Search 64 published calculators, 8 guides, and 3 workspaces.',
  );
  expect(sitemapEntries()).toHaveLength(233);
  expect(usSitemapIndexablePaths()).toHaveLength(81);
  for (const path of baseline.newCalculatorPaths) {
    expect(sitemapEntries()).toContain(path);
  }
  for (const path of baseline.newCategoryPaths) {
    expect(sitemapEntries()).toContain(path);
  }
});