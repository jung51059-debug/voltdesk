import { describe, expect, it } from 'vitest';
import { articles } from '@/lib/data/articles';
import { getPublishedTools } from '@/lib/data/tools';
import { sitemapEntries } from '@/lib/seo';
import { US_GUIDE_SLUGS } from '@/lib/us/guides/published-guides';
import { KO_REFERENCE_ANALYSIS } from '@/lib/us/guides/ko-reference-inventory';
import { usRoutableCount } from '@/lib/us/us-routable-slugs';
import { isNecTableEmbedAllowed } from '@/lib/us/regulation/guard';

describe('US-5 acceptance', () => {
  it('KR baseline with Phase 4 guides (local policy)', () => {
    expect(getPublishedTools()).toHaveLength(82);
    const krSitemap = sitemapEntries().filter((p) => p !== '/us' && !p.startsWith('/us'));
    expect(krSitemap).toHaveLength(149);
    expect(articles).toHaveLength(37);
    expect(articles.map((a) => a.href)).toEqual(
      expect.arrayContaining([
        '/references/ups-redundancy-n-plus-one-2n',
        '/references/absolute-gauge-vacuum-pressure-guide',
        '/references/ess-battery-capacity-sizing-guide',
      ]),
    );
  });

  it('US routable calculators', () => {
    expect(usRoutableCount()).toBe(74);
  });

  it('US guides preview', () => {
    expect(US_GUIDE_SLUGS.length).toBeGreaterThanOrEqual(8);
    expect(KO_REFERENCE_ANALYSIS).toHaveLength(34);
  });

  it('Type 3 NEC disabled', () => {
    expect(isNecTableEmbedAllowed('2023')).toBe(false);
  });
});