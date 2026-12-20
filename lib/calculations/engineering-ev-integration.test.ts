import { approvedSeoTool, approvedSeoFileHash } from './seo-keyword-2c-expectations';
import {it,expect,vi,afterEach} from 'vitest';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import baseline from './engineering-ev-baseline.json';
import discoveryBaseline from './engineering-discovery-baseline.json';
import {EV_SLUGS} from '@/lib/data/ev-charging-tools';
import {getToolBySlug,getPublishedTools,tools} from '@/lib/data/tools';
import {getCategoryById} from '@/lib/data/categories';
import {US_ROUTABLE_SLUGS} from '@/lib/us/us-routable-slugs';
import {getUsCalculatorContent} from '@/lib/us/content/registry';
import {buildUsToolPresentation} from '@/lib/us/tool-presentation';
import {buildUsHomeCatalog} from '@/lib/us/home/catalog';
import {usAccessDecision} from '@/lib/us/release-gate';
import {sitemapEntries} from '@/lib/seo';
import {hreflangLanguagesForKrPath} from '@/lib/us/release-seo';
import {getRegionalSwitchTarget} from '@/lib/region/switch';
import {searchCatalog} from '@/lib/search';
import {usFavoriteToolId} from '@/lib/us/favorite-id';
import {calculateEvChargingCost,evChargingDefaults} from '@/lib/us/ev-charging-cost';
import allowlist from '@/lib/us/release-allowlist.json';
afterEach(()=>vi.unstubAllEnvs());
it('preserves every old tool field except explicitly approved HVAC metadata and immutable engines/UIs',()=>{
  for(const old of baseline.tools){const hvac=['tons-refrigeration-to-kw','chiller-cop','chilled-water-flow'].includes(old.slug)?{...old,metaTitle:old.name+' — 공식·단위·예제',metaDescription:old.longDescription+' 입력 단위와 경계를 확인하고 계산 예제를 비교하세요.'}:old;expect(getToolBySlug(old.slug)).toMatchObject(approvedSeoTool(old.slug,hvac)!);}
  const phase8PolicyFiles=new Set(['lib/us/release-allowlist.json','lib/us/hreflang-pairs.json','lib/us/sources/formula-review.ts']);
  for(const [f,hash] of Object.entries(baseline.hashes)){
    if(phase8PolicyFiles.has(f))continue;
    const amendment=discoveryBaseline.editorialChanges[f as keyof typeof discoveryBaseline.editorialChanges];
    if(amendment)expect(amendment.before,f+' original expectation').toBe(hash);
    expect(createHash('sha256').update(fs.readFileSync(f,'utf8').replaceAll('\r\n','\n')).digest('hex'),f).toBe(approvedSeoFileHash(f,amendment?.after??hash));
  }
});
it('preserves US legacy identity, defaults, monthly contract and API session fee behavior',()=>{
  expect(buildUsToolPresentation('ev-charging-cost')).toMatchObject({id:'us-tool-ev-charging-cost',name:'EV Charging Cost Calculator',href:'/us/tools/facility/ev-charging-cost',categoryId:'cat-facility-ops'});expect(usFavoriteToolId('ev-charging-cost')).toBe('us-tool-ev-charging-cost');
  vi.stubEnv('AMPORY_US_BUILD_MODE','public');expect(getRegionalSwitchTarget('/tools/facility/ev-charging-cost','US')).toBe('/us/tools/facility/ev-charging-cost');expect(getRegionalSwitchTarget('/us/tools/facility/ev-charging-cost','KR')).toBe('/tools/facility/ev-charging-cost');
  expect(calculateEvChargingCost(evChargingDefaults())).toMatchObject({batteryEnergyKwh:45,gridEnergyKwh:50,chargingCostUsd:8});
  expect(calculateEvChargingCost({...evChargingDefaults(),sessionsPerMonth:'8'})).toMatchObject({monthlyGridKwh:400,monthlyCostUsd:64});expect(calculateEvChargingCost({...evChargingDefaults(),sessionsPerMonth:'8',sessionFeeUsd:'1'})).toMatchObject({chargingCostUsd:8,monthlyCostUsd:72});
});
it('reaches 82 published KR / 83 registered / 74 US routes with Phase 8B public EV tools',()=>{
  expect(getPublishedTools()).toHaveLength(85);expect(tools).toHaveLength(86);expect(US_ROUTABLE_SLUGS).toHaveLength(74);expect(new Set(US_ROUTABLE_SLUGS).size).toBe(74);expect(US_ROUTABLE_SLUGS.filter(s=>s==='ev-charging-cost')).toHaveLength(1);
  expect(getCategoryById('cat-ev-charging')).toMatchObject({domain:'facility',slug:'ev-charging',nameEn:'EV Charging'});
  expect(allowlist.filter(r=>r.kind==='calculator'&&r.status==='READY_FOR_RELEASE')).toHaveLength(64);expect(allowlist.filter(r=>r.kind==='calculator'&&r.status==='BLOCKED_TECHNICAL')).toHaveLength(10);expect(allowlist.filter(r=>r.kind==='workspace')).toHaveLength(4);
  for(const s of EV_SLUGS){expect(searchCatalog(getToolBySlug(s)!.name).some(r=>r.href==='/tools/facility/'+s)).toBe(true);expect(sitemapEntries()).toContain('/tools/facility/'+s);}
});
for(const slug of ['ev-charging-time','ev-charger-amperage'])it('publishes US EV calculators with reciprocal hreflang in public mode: '+slug,()=>{
  const kr='/tools/facility/'+slug,us='/us'+kr;
  expect(getUsCalculatorContent(slug)?.overview).toBeTruthy();expect(usAccessDecision(us,'public').allowed).toBe(true);expect(usAccessDecision(us,'disabled').allowed).toBe(false);expect(usAccessDecision(us,'protected-preview').allowed).toBe(true);
  vi.stubEnv('AMPORY_US_BUILD_MODE','public');expect(sitemapEntries()).toContain(us);expect(hreflangLanguagesForKrPath(kr)).not.toBeNull();expect(buildUsHomeCatalog().searchItems.some(r=>r.href===us)).toBe(true);expect(getRegionalSwitchTarget(kr,'US')).toBe(us);
  vi.stubEnv('AMPORY_US_BUILD_MODE','protected-preview');expect(buildUsHomeCatalog().calculators.some(r=>r.href===us)).toBe(true);expect(getRegionalSwitchTarget(kr,'US')).toBe(us);
});
