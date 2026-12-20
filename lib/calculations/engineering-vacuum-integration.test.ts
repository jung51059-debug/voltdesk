import {it,expect,vi,afterEach} from 'vitest';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import baseline from './engineering-vacuum-baseline.json';
import discoveryBaseline from './engineering-discovery-baseline.json';
import { approvedSeoToolHash, approvedSeoFileHash } from './seo-keyword-2c-expectations';
import {getToolBySlug,getPublishedTools,tools} from '@/lib/data/tools';
import {getCategoryById} from '@/lib/data/categories';
import {US_ROUTABLE_SLUGS} from '@/lib/us/us-routable-slugs';
import {US_CALCULATOR_CATALOG} from '@/lib/us/calculator-catalog';
import {US_SEARCH_INDEX} from '@/lib/us/search-index';
import {searchCatalog} from '@/lib/search';
import {buildUsHomeCatalog} from '@/lib/us/home/catalog';
import {usAccessDecision} from '@/lib/us/release-gate';
import {sitemapEntries,toolMetadata} from '@/lib/seo';
import {hreflangLanguagesForKrPath} from '@/lib/us/release-seo';
import {getRegionalSwitchTarget} from '@/lib/region/switch';
import {regionalSwitchTargets} from '@/lib/region/switch-targets.server';
import {formulaReviewFor} from '@/lib/us/sources/formula-review';
import {getUsCalculatorContent} from '@/lib/us/content/registry';
import allowlist from '@/lib/us/release-allowlist.json';
import { join } from 'node:path';
const slug='vacuum-pressure-converter',kr='/tools/facility/'+slug,us='/us'+kr;
const PHASE4_GUIDE_PATHS = [
  '/references/ups-redundancy-n-plus-one-2n',
  '/references/absolute-gauge-vacuum-pressure-guide',
  '/references/ess-battery-capacity-sizing-guide',
] as const;
const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
afterEach(()=>vi.unstubAllEnvs());
it('preserves all 81 old tool fields and code, with exact Phase6 editorial-link amendments',()=>{
  for(const old of baseline.tools)expect(hash(JSON.stringify(getToolBySlug(old.slug))),old.slug).toBe(approvedSeoToolHash(old.slug,old.sha256));
  const phase8PolicyFiles=new Set(['lib/us/release-allowlist.json','lib/us/hreflang-pairs.json','lib/us/sources/formula-review.ts']);
  for(const [file,expected] of Object.entries(baseline.hashes)){
    if(phase8PolicyFiles.has(file))continue;
    const amendment=discoveryBaseline.editorialChanges[file as keyof typeof discoveryBaseline.editorialChanges];
    if(amendment)expect(amendment.before,file+' original Phase5 expectation').toBe(expected);
    expect(hash(fs.readFileSync(file,'utf8').replaceAll('\r\n','\n')),file).toBe(approvedSeoFileHash(file,amendment?.after??expected));
  }
});
it('registers 82/83 KR and 74 US with existing facility category and migration registry',()=>{
  expect(getPublishedTools()).toHaveLength(85);expect(tools).toHaveLength(86);expect(US_ROUTABLE_SLUGS).toHaveLength(74);expect(new Set(US_ROUTABLE_SLUGS).size).toBe(74);expect(US_CALCULATOR_CATALOG).toHaveLength(71);expect(US_SEARCH_INDEX).toHaveLength(114);
  expect(getToolBySlug(slug)).toMatchObject({href:kr,domain:'facility',categoryId:'cat-facility-ops'});expect(getCategoryById('cat-facility-ops')?.slug).toBe('facility-ops');
  expect(allowlist.filter(r=>r.kind==='calculator'&&r.status==='READY_FOR_RELEASE')).toHaveLength(64);expect(allowlist.filter(r=>r.kind==='calculator'&&r.status==='BLOCKED_TECHNICAL')).toHaveLength(10);expect(allowlist.filter(r=>r.kind==='workspace')).toHaveLength(4);
});
it('publishes US vacuum with VERIFIED formula review and reciprocal hreflang',()=>{
  expect(usAccessDecision(us,'public').allowed).toBe(true);expect(usAccessDecision(us,'disabled').allowed).toBe(false);expect(usAccessDecision(us,'protected-preview').allowed).toBe(true);expect(formulaReviewFor(slug)?.status).toBe('VERIFIED');
  vi.stubEnv('AMPORY_US_BUILD_MODE','public');
  const sitemap=sitemapEntries();
  expect(sitemap).toHaveLength(233);
  const phase8fSnapshot=JSON.parse(fs.readFileSync(join(process.cwd(),'artifacts/engineering-phase8f-final-operation/url-inventory.json'),'utf8')) as {sitemapAll:string[]};
  const prior=new Set(phase8fSnapshot.sitemapAll);
  const added=sitemap.filter((p)=>!prior.has(p));
  const US_3D1_RELEASE_PATHS = [
    '/us/tools/facility/phase-unbalance',
    '/us/tools/electrical/thd',
    '/us/tools/facility/generator-load-test',
    '/us/tools/electrical/lux',
    '/us/tools/electrical/soil-resistivity',
  ] as const;
  expect(added.sort()).toEqual([...PHASE4_GUIDE_PATHS, ...US_3D1_RELEASE_PATHS, '/tools/electrical/resistor-network', '/tools/electrical/ohms-law', '/tools/electrical/resistor-color-code'].sort());
  expect(sitemap).toContain(kr);expect(sitemap).toContain(us);expect(hreflangLanguagesForKrPath(kr)).not.toBeNull();expect(buildUsHomeCatalog().searchItems.some(r=>r.href===us)).toBe(true);expect(getRegionalSwitchTarget(kr,'US')).toBe(us);
  vi.stubEnv('AMPORY_US_BUILD_MODE','protected-preview');expect(buildUsHomeCatalog().calculators.some(r=>r.href===us)).toBe(true);expect(getRegionalSwitchTarget(kr,'US')).toBe(us);expect(regionalSwitchTargets('KR')[kr]).toBe(us);expect(regionalSwitchTargets('US')[us]).toBe(kr);
});
it('provides unique intact KR metadata, English content and discoverable unit keywords',()=>{
  const tool=getToolBySlug(slug)!;expect(toolMetadata(tool).alternates?.canonical).toBe(kr);expect((tool.metaTitle??'')+(tool.metaDescription??'')).not.toMatch(/\?\?|\uFFFD/);expect(getUsCalculatorContent(slug)?.overview).toContain('absolute pressure');
  for(const query of ['진공도','Torr Pa','미크론'])expect(searchCatalog(query).some(r=>r.href===kr)).toBe(true);
});
