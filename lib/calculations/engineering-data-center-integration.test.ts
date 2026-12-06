import {afterEach,expect,it,vi} from 'vitest';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import baseline from './engineering-data-center-baseline.json';
import discoveryBaseline from './engineering-discovery-baseline.json';
import {getPublishedTools,getToolBySlug} from '@/lib/data/tools';
import {sitemapEntries,toolMetadata} from '@/lib/seo';
import allowlist from '@/lib/us/release-allowlist.json';
import {US_ROUTABLE_SLUGS} from '@/lib/us/us-routable-slugs';
import {buildUsHomeCatalog} from '@/lib/us/home/catalog';
import {usAccessDecision} from '@/lib/us/release-gate';
import {hreflangLanguagesForKrPath,hreflangLanguagesForUsPath} from '@/lib/us/release-seo';
import {buildUsToolPresentation} from '@/lib/us/tool-presentation';
import {getRegionalSwitchTarget} from '@/lib/region/switch';
import {regionalSwitchTargets} from '@/lib/region/switch-targets.server';
import {searchCatalog} from '@/lib/search';
const krPue='/tools/facility/data-center-pue',krRack='/tools/facility/server-rack-power',usPue='/us'+krPue,usRack='/us'+krRack;
afterEach(()=>vi.unstubAllEnvs());
it('preserves every original KR tool, US public/held row and workspace policy',()=>{
  for(const old of baseline.tools)expect(getToolBySlug(old.slug)).toMatchObject(old);
  expect(getPublishedTools()).toHaveLength(82);
  const publicCalculators=allowlist.filter(r=>r.kind==='calculator'&&r.status==='READY_FOR_RELEASE');
  expect(publicCalculators).toHaveLength(59);
  for(const row of baseline.publicCalculators)expect(publicCalculators).toContainEqual(row);
  expect(allowlist.filter(r=>r.kind==='calculator'&&r.status==='BLOCKED_TECHNICAL')).toEqual(baseline.held);
  expect(allowlist.filter(r=>r.kind==='workspace')).toEqual(baseline.workspaces);
  expect(US_ROUTABLE_SLUGS).toHaveLength(74);expect(new Set(US_ROUTABLE_SLUGS).size).toBe(74);
});
it('preserves US PUE engine/UI and policy, with the exact Phase6 SEO page amendment',()=>{
  // Normalize checkout line endings for CI portability. The local audit artifact
  // separately verifies byte-for-byte identity against the starting workspace.
  const hash=(file:string)=>createHash('sha256').update(fs.readFileSync(file,'utf8').replaceAll('\r\n','\n')).digest('hex');
  const phase8PolicyFiles=new Set(['lib/us/release-allowlist.json','lib/us/hreflang-pairs.json','lib/us/sources/formula-review.ts']);
  for(const [file,expected] of Object.entries(baseline.hashes)){
    if(phase8PolicyFiles.has(file))continue;
    const amendment=discoveryBaseline.editorialChanges[file as keyof typeof discoveryBaseline.editorialChanges];
    if(amendment)expect(amendment.before,file+' original expectation').toBe(expected);
    expect(hash(file),file).toBe(amendment?.after??expected);
  }
  expect(hash('components/calculators/us/us-expansion-calculators.tsx')).toBe(baseline.usPueUiHash);
  expect(buildUsToolPresentation('data-center-pue')).toMatchObject({id:'us-tool-data-center-pue',name:'Data Center PUE — Site Energy',href:usPue,categoryId:'cat-facility-ops'});
});
it('registers KR discovery, real category, unique metadata and sitemap',()=>{
  for(const path of [krPue,krRack,'/tools/categories/data-center'])expect(sitemapEntries()).toContain(path);
  expect(searchCatalog('PUE').some(r=>r.href===krPue)).toBe(true);
  expect(searchCatalog('서버랙').some(r=>r.href===krRack)).toBe(true);
  for(const slug of ['data-center-pue','server-rack-power']){
    const tool=getToolBySlug(slug)!;expect(toolMetadata(tool).alternates?.canonical).toBe(tool.href);
  }
});
it('US rack is public with held/workspace policy unchanged',()=>{
  expect(usAccessDecision(usRack,'public').allowed).toBe(true);
  expect(usAccessDecision(usRack,'protected-preview').allowed).toBe(true);
  expect(usAccessDecision(usRack,'disabled').allowed).toBe(false);
  expect(usAccessDecision(usPue,'public').allowed).toBe(true);
  for(const row of [...baseline.held,...baseline.workspaces]){
    expect(usAccessDecision(row.path,'public').allowed).toBe(row.status==='READY_NOINDEX');
    expect(usAccessDecision(row.path,'disabled').allowed).toBe(false);
  }
  vi.stubEnv('AMPORY_US_BUILD_MODE','public');
  expect(buildUsHomeCatalog().calculators.some(t=>t.href===usRack)).toBe(true);
  expect(sitemapEntries()).toContain(usRack);
  expect(hreflangLanguagesForKrPath(krRack)).not.toBeNull();
});
it('protected-preview discovery exposes the pending rack and category without publishing it',()=>{
  vi.stubEnv('AMPORY_US_BUILD_MODE','protected-preview');
  expect(buildUsHomeCatalog().calculators.some(t=>t.href===usRack)).toBe(true);
  expect(buildUsHomeCatalog().categories.some(t=>t.href==='/us/tools/categories/data-center')).toBe(true);
  expect(getRegionalSwitchTarget(krRack,'US')).toBe(usRack);
  expect(regionalSwitchTargets('US')[usRack]).toBe(krRack);
});
it('public PUE and rack pairs have reciprocal hreflang',()=>{
  vi.stubEnv('AMPORY_US_BUILD_MODE','public');
  expect(hreflangLanguagesForKrPath(krPue)).toEqual(hreflangLanguagesForUsPath(usPue));
  expect(hreflangLanguagesForKrPath(krPue)).toEqual({'ko-KR':'https://ampory.vercel.app'+krPue,'en-US':'https://ampory.vercel.app'+usPue});
  expect(hreflangLanguagesForKrPath(krRack)).toEqual(hreflangLanguagesForUsPath(usRack));
  expect(getRegionalSwitchTarget(krRack,'US')).toBe(usRack);
  expect(regionalSwitchTargets('US')[usPue]).toBe(krPue);
});
