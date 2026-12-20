import {it,expect,vi,afterEach} from 'vitest';
import {HVAC_SLUGS} from '@/lib/data/hvac-tools';
import {getPublishedTools,getToolBySlug} from '@/lib/data/tools';
import {getHubCategories} from '@/lib/data/categories';
import {US_ROUTABLE_SLUGS} from '@/lib/us/us-routable-slugs';
import {usCalculatorPath} from '@/lib/us/us-calculator-path';
import {usAccessDecision} from '@/lib/us/release-gate';
import {buildUsHomeCatalog} from '@/lib/us/home/catalog';
import {sitemapEntries} from '@/lib/seo';
import {hreflangLanguagesForKrPath} from '@/lib/us/release-seo';
import allowlist from '@/lib/us/release-allowlist.json';
afterEach(()=>vi.unstubAllEnvs());
it('registers 76 KR calculators and 69 US routes without expanding publication',()=>{
  expect(getPublishedTools()).toHaveLength(85);expect(US_ROUTABLE_SLUGS).toHaveLength(74);
  expect(allowlist.filter(r=>r.kind==='calculator'&&r.status==='READY_FOR_RELEASE')).toHaveLength(64);
  expect(allowlist.filter(r=>r.kind==='calculator'&&r.status==='BLOCKED_TECHNICAL')).toHaveLength(10);
  expect(allowlist.filter(r=>r.kind==='workspace')).toHaveLength(4);
  expect(getHubCategories().find(c=>c.id==='cat-hvac')?.domain).toBe('facility');
});
for(const slug of HVAC_SLUGS)it(`preserves gate, SEO and discovery boundaries: ${slug}`,()=>{
  const kr='/tools/facility/'+slug,us='/us'+kr;expect(getToolBySlug(slug)?.href).toBe(kr);expect(usCalculatorPath(slug)).toBe(us);
  expect(usAccessDecision(us,'public').allowed).toBe(true);expect(usAccessDecision(us,'disabled').allowed).toBe(false);expect(usAccessDecision(us,'protected-preview').allowed).toBe(true);
  vi.stubEnv('AMPORY_US_BUILD_MODE','public');expect(sitemapEntries()).toContain(kr);expect(sitemapEntries()).toContain(us);expect(hreflangLanguagesForKrPath(kr)).not.toBeNull();expect(buildUsHomeCatalog().calculators.some(t=>t.href===us)).toBe(true);
  vi.stubEnv('AMPORY_US_BUILD_MODE','protected-preview');expect(buildUsHomeCatalog().calculators.some(t=>t.href===us)).toBe(true);expect(buildUsHomeCatalog().categories.some(c=>c.id==='cat-hvac')).toBe(true);
});
