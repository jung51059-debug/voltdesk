import { approvedSeoTool, approvedSeoFileHash } from './seo-keyword-2c-expectations';
import {it,expect,vi,afterEach} from 'vitest';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import baseline from './engineering-energy-storage-baseline.json';
import discoveryBaseline from './engineering-discovery-baseline.json';
import {STORAGE_SLUGS} from '@/lib/data/energy-storage-tools';
import {getPublishedTools,getToolBySlug} from '@/lib/data/tools';
import {getCategoryById} from '@/lib/data/categories';
import {US_ROUTABLE_SLUGS} from '@/lib/us/us-routable-slugs';
import {usAccessDecision} from '@/lib/us/release-gate';
import {buildUsHomeCatalog} from '@/lib/us/home/catalog';
import {getRegionalSwitchTarget} from '@/lib/region/switch';
import {sitemapEntries,toolMetadata} from '@/lib/seo';
import {hreflangLanguagesForKrPath} from '@/lib/us/release-seo';
import {searchCatalog} from '@/lib/search';
import {searchUsHome} from '@/lib/us/home/search';
import {formSchemas} from './schemas';
import {engines} from './engines';
import {runValidatedCalculator,validationModel,validationDefaults} from '@/lib/us/validated-calculators';
import {usFavoriteToolId} from '@/lib/us/favorite-id';
import allowlist from '@/lib/us/release-allowlist.json';
afterEach(()=>vi.unstubAllEnvs());
it('preserves all Phase 1/2 identities and immutable engines, existing battery models and SEO',()=>{
  // Phase 4A-1 explicitly restores only the damaged HVAC metadata. The original
  // snapshot stays intact; engineering-ev-metadata.test.ts verifies the exact diff.
  for(const old of baseline.tools){const hvac=['tons-refrigeration-to-kw','chiller-cop','chilled-water-flow'].includes(old.slug)?{...old,metaTitle:old.name+' — 공식·단위·예제',metaDescription:old.longDescription+' 입력 단위와 경계를 확인하고 계산 예제를 비교하세요.'}:old;expect(getToolBySlug(old.slug)).toMatchObject(approvedSeoTool(old.slug,hvac)!);}
  const phase8PolicyFiles=new Set(['lib/us/release-allowlist.json','lib/us/hreflang-pairs.json','lib/us/sources/formula-review.ts']);
  for(const [file,expected] of Object.entries(baseline.hashes))if(file!=='lib/data/hvac-tools.ts'&&!phase8PolicyFiles.has(file)){
    const amendment=discoveryBaseline.editorialChanges[file as keyof typeof discoveryBaseline.editorialChanges];
    if(amendment)expect(amendment.before,file+' original expectation').toBe(expected);
    expect(createHash('sha256').update(fs.readFileSync(file,'utf8').replaceAll('\r\n','\n')).digest('hex'),file).toBe(approvedSeoFileHash(file,amendment?.after??expected));
  }
  const battery=getToolBySlug('battery-capacity')!;expect(battery.id).toBe('tool-battery-capacity');expect(battery.href).toBe('/tools/facility/battery-capacity');expect(toolMetadata(battery).alternates?.canonical).toBe(battery.href);expect(usFavoriteToolId('battery-capacity')).toBe('tool-battery-capacity');
  const kr=engines['battery-capacity'](formSchemas['battery-capacity'].defaults,6);expect(kr.ok).toBe(true);if(kr.ok){const expectedAh=5000*.25/(384*.92*.9*.8*.8);expect(Number(kr.metrics.find(m=>m.id==='ah')?.value)).toBeCloseTo(expectedAh,5);expect(kr.metrics.map(m=>m.id)).toEqual(['ah','e','t','series','parallel','total']);}
  const us=runValidatedCalculator('battery-capacity',validationDefaults(validationModel('battery-capacity')!));expect(us.values['Required nominal bank capacity']).toBeCloseTo(1000/48,5);expect(us.values['Required nominal energy']).toBe(1);expect(us.values['Target runtime']).toBe(1);
});
it('extends the existing UPS category with Phase 8B public storage calculators',()=>{
  expect(getPublishedTools()).toHaveLength(82);expect(US_ROUTABLE_SLUGS).toHaveLength(74);expect(getCategoryById('cat-ups')?.slug).toBe('ups');expect(getCategoryById('cat-ups')?.name).toContain('ESS');
  expect(allowlist.filter(r=>r.kind==='calculator'&&r.status==='READY_FOR_RELEASE')).toHaveLength(59);expect(allowlist.filter(r=>r.kind==='calculator'&&r.status==='BLOCKED_TECHNICAL')).toHaveLength(15);expect(allowlist.filter(r=>r.kind==='workspace')).toHaveLength(4);
  expect(searchCatalog('ESS 저장용량').some(t=>t.href==='/tools/facility/battery-capacity')).toBe(true);
  vi.stubEnv('AMPORY_US_BUILD_MODE','public');expect(searchUsHome(buildUsHomeCatalog().searchItems,'BESS sizing calculator',20).some(t=>t.href==='/us/tools/facility/battery-capacity')).toBe(true);
});
for(const slug of STORAGE_SLUGS)it(`publishes new US storage calculators with KR discovery: ${slug}`,()=>{
  const kr='/tools/facility/'+slug,us='/us'+kr;expect(getToolBySlug(slug)?.categoryId).toBe('cat-ups');expect(usAccessDecision(us,'public').allowed).toBe(true);expect(usAccessDecision(us,'disabled').allowed).toBe(false);expect(usAccessDecision(us,'protected-preview').allowed).toBe(true);
  vi.stubEnv('AMPORY_US_BUILD_MODE','public');expect(sitemapEntries()).toContain(kr);expect(sitemapEntries()).toContain(us);expect(hreflangLanguagesForKrPath(kr)).not.toBeNull();expect(buildUsHomeCatalog().calculators.some(t=>t.href===us)).toBe(true);expect(getRegionalSwitchTarget(kr,'US')).toBe(us);
  vi.stubEnv('AMPORY_US_BUILD_MODE','protected-preview');expect(buildUsHomeCatalog().calculators.some(t=>t.href===us)).toBe(true);expect(getRegionalSwitchTarget(kr,'US')).toBe(us);
});
