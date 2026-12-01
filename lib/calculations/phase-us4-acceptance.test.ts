import { describe, expect, it } from 'vitest';
import { GROUP_C_TOOLS } from '@/lib/us/group-c-tools';
import { GROUP_B_TOOLS } from '@/lib/us/group-b-tools';
import { US_CABLE_TOOLS } from '@/lib/us/cable-tools';
import { US_NEW_TOOLS } from '@/lib/us/new-tools';
import { GROUP_A_SLUGS } from '@/lib/us/group-a-slugs';
import { US_ROUTABLE_SLUGS } from '@/lib/us/us-routable-slugs';
import { sitemapEntries } from '@/lib/seo';
import { getPublishedTools } from '@/lib/data/tools';

describe('US-4 acceptance inventory', () => {
  it('KR baseline unchanged', () => {
    expect(getPublishedTools()).toHaveLength(71);
    expect(new Set(sitemapEntries()).size).toBe(132);
  });

  it('US routable after US-4 pilots', () => {
    const baseline =
      30 + GROUP_B_TOOLS.length + US_CABLE_TOOLS.length + US_NEW_TOOLS.length + GROUP_C_TOOLS.length + 1;
    expect(baseline).toBe(61);
    expect(US_ROUTABLE_SLUGS).toHaveLength(65);
    expect(GROUP_A_SLUGS).toHaveLength(30);
  });
});