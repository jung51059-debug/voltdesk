/**
 * Phase SEO-Keyword 2-D — sitewide policy smoke (no product changes).
 */
import { describe, expect, it, vi } from 'vitest';
import allowlist from './us/release-allowlist.json';
import pairs from './us/hreflang-pairs.json';
import phase2a from '@/docs/seo-research/2026-12-14/phase-4a3/public-baseline.json';
import { getPublishedTools } from './data/tools';
import { sitemapEntries } from './seo';
import { isUsPathSearchIndexable } from './us/release-seo';

describe('Phase 2-D sitewide SEO policy', () => {
  it('matches Phase 2-C public inventory gates', () => {
    vi.stubEnv('AMPORY_US_BUILD_MODE', 'public');
    expect(getPublishedTools()).toHaveLength(85);
    expect(
      allowlist.filter((r) => r.kind === 'calculator' && r.status === 'READY_FOR_RELEASE' && r.proposedIndex),
    ).toHaveLength(64);
    expect(allowlist.filter((r) => r.kind === 'calculator' && r.status.startsWith('BLOCKED'))).toHaveLength(10);
    expect(pairs).toHaveLength(59);
    const paths = sitemapEntries().sort();
    expect(paths).toEqual(phase2a.sitemap);
    expect(new Set(paths).size).toBe(233);
    vi.unstubAllEnvs();
  });

  it('keeps KR-only disabled sitemap at 149 paths without US indexable URLs', () => {
    vi.stubEnv('AMPORY_US_BUILD_MODE', 'disabled');
    const paths = sitemapEntries();
    expect(paths).toHaveLength(152);
    expect(new Set(paths).size).toBe(152);
    for (const row of allowlist) {
      if (row.path.startsWith('/us/') && row.proposedIndex) {
        expect(isUsPathSearchIndexable(row.path)).toBe(false);
      }
    }
    vi.unstubAllEnvs();
  });
});
