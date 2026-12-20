import { expect, it, vi } from 'vitest';
import powerAmendment from './calculations/seo-keyword-4br-tool-approved.json';
import fs from 'node:fs';
import { getPublishedTools } from './data/tools';
import { calculatorGuides } from './data/calculator-guides';
import { GROUP_B_TOOLS, groupBDefaults, runGroupB } from './us/group-b-tools';
import { GROUP_C_TOOLS, groupCDefaults, runGroupC } from './us/group-c-tools';
import { US_CABLE_TOOLS, cableDefaults, runUsCable } from './us/cable-tools';
import { formSchemas } from './calculations/schemas';
import { engines } from './calculations/engines';
import { sitemapEntries } from './seo';
import { usSeo2aContent } from './us/seo-keyword-2a-content';
import type { CalculationOutcome } from './types';
import { validationModel, validationDefaults, runValidatedCalculator } from './us/validated-calculators';
import allowlist from './us/release-allowlist.json';
import pairs from './us/hreflang-pairs.json';

const dir='docs/seo-research/2026-12-14/phase-4a3';
const target2aKr=new Set(['energy-cost','cable-sizing','voltage-drop']);
const phase2bKr=new Set(['cable-ampacity','breaker-current','monthly-energy']);
const phase2cKr=new Set(['three-phase-current','earth-conductor','transformer-load','ups-capacity']);
const frozenKr=new Set([...target2aKr,...phase2bKr,...phase2cKr]);
const targetUs=new Set(['energy-cost','cable-ampacity','voltage-drop']);
it('captures or compares the actual publication inventory, other records and engine defaults',()=>{
  vi.stubEnv('AMPORY_US_BUILD_MODE','public');
  const kr=getPublishedTools();
  const snapshot={
    krCount:kr.length,
    usCount:allowlist.filter(r=>r.kind==='calculator'&&r.status==='READY_FOR_RELEASE'&&r.proposedIndex).length,
    blocked:allowlist.filter(r=>r.kind==='calculator'&&r.status.startsWith('BLOCKED')).length,
    pairCount:pairs.length,
    sitemap:sitemapEntries().sort(),
    otherKr:kr.filter(t=>!frozenKr.has(t.slug)),
    otherGuides:calculatorGuides.filter(t=>!frozenKr.has(t.slug)),
    otherB:GROUP_B_TOOLS.filter(t=>!targetUs.has(t.slug)),
    otherC:GROUP_C_TOOLS.filter(t=>!targetUs.has(t.slug)),
    otherCable:US_CABLE_TOOLS.filter(t=>!targetUs.has(t.slug)),
    inputs:Object.fromEntries([...target2aKr].map(s=>[s,formSchemas[s]])),
    krResults:Object.fromEntries([...target2aKr].map(s=>[s,engines[s](formSchemas[s].defaults,6)])),
    usResults:{energy:runGroupB(GROUP_B_TOOLS.find(t=>t.slug==='energy-cost')!,groupBDefaults(GROUP_B_TOOLS.find(t=>t.slug==='energy-cost')!),6),ampacity:runGroupC(GROUP_C_TOOLS.find(t=>t.slug==='cable-ampacity')!,groupCDefaults(GROUP_C_TOOLS.find(t=>t.slug==='cable-ampacity')!),6),drop:runUsCable('voltage-drop',cableDefaults(),6)},
  };
  if(process.env.SEO_2A_CAPTURE==='before') fs.writeFileSync(`${dir}/public-baseline.json`,JSON.stringify(snapshot,null,2));
  else {
    const before=JSON.parse(fs.readFileSync(`${dir}/public-baseline.json`,'utf8'));
    // US adapters expose the edited overview/code notes as result prose. Preserve
    // every numerical metric, input summary, success state and formula instead.
    const normalize=(s: typeof snapshot)=>({...s,usResults:Object.fromEntries(Object.entries(s.usResults).map(([key,out])=>[key,out.ok?{ok:out.ok,metrics:out.metrics,inputSummary:out.inputSummary,formulaUsed:out.formulaUsed}:out]))});
    const dropFrozenKr=<T extends {slug:string}>(items:T[])=>items.filter(item=>!frozenKr.has(item.slug));
    const compared={
      ...normalize(snapshot),
      otherKr:dropFrozenKr(normalize(snapshot).otherKr),
      otherGuides:dropFrozenKr(normalize(snapshot).otherGuides),
    };
    const prior={
      ...normalize(before),
      otherKr:dropFrozenKr(normalize(before).otherKr).map((t: {slug:string})=>t.slug===powerAmendment.single.slug?powerAmendment.single.after:t),
      otherGuides:dropFrozenKr(normalize(before).otherGuides),
    };
    expect(compared).toEqual(prior);
  }
  vi.unstubAllEnvs();
});

function value(out: CalculationOutcome,id:string) {
  expect(out.ok).toBe(true);
  if(!out.ok) throw new Error(out.formError);
  const metric=out.metrics.find(m=>m.id===id);
  expect(metric).toBeDefined();
  return Number(String(metric!.value).replaceAll(',',''));
}

it('reproduces the Korean appliance example with the existing operating mode',()=>{
  const out=engines['energy-cost']({...formSchemas['energy-cost'].defaults,mode:'operating',powerKw:'1',hoursPerDay:'2',daysPerMonth:'30',loadFactor:'1',energyPrice:'200'},2);
  expect(value(out,'day')).toBe(2);
  expect(value(out,'mon')).toBe(60);
  expect(value(out,'mcost')).toBe(12000);
});

it('reproduces the documented Korean cable sizing and voltage-drop examples',()=>{
  const cable=engines['cable-sizing'](formSchemas['cable-sizing'].defaults,2);
  expect(value(cable,'ib')).toBe(80.44);
  expect(value(cable,'amin')).toBe(17.11);
  const drop=engines['voltage-drop'](formSchemas['voltage-drop'].defaults,2);
  expect(value(drop,'dv')).toBe(8.06);
  expect(value(drop,'pct')).toBe(2.12);
});

it('reproduces both US appliance scenarios through the public adapter',()=>{
  const spec=GROUP_B_TOOLS.find(t=>t.slug==='energy-cost')!;
  for(const [kwh,cost] of [['2',1],['60',30]] as const) {
    const out=runGroupB(spec,{...groupBDefaults(spec),kwh,energyPrice:'0.5',demandKw:'0',demandPrice:'0'},4);
    expect(value(out,'total')).toBe(cost);
    if(out.ok) expect(out.metrics.find(m=>m.id==='total')?.unit).toBe('USD');
  }
});

it('reproduces corrected US ampacity and flags the numerical shortfall',()=>{
  const spec=GROUP_C_TOOLS.find(t=>t.slug==='cable-ampacity')!;
  const out=runGroupC(spec,groupCDefaults(spec),4);
  expect(value(out,'izp')).toBe(82.72);
  expect(value(out,'ratio')).toBeCloseTo(92/82.72,5);
  expect(value(out,'ratio')).toBeGreaterThan(1);
});

it('reproduces the rendered US drop example and equivalent metric length',()=>{
  const entries=validationDefaults(validationModel('voltage-drop')!);
  const out=runValidatedCalculator('voltage-drop',entries);
  expect(out.values['Voltage drop']).toBeCloseTo(0.3948711915,9);
  expect(out.values['Voltage drop percent'].toFixed(6)).toBe('0.329059');
  expect(out.values['Receiving-end voltage estimate'].toFixed(6)).toBe('119.605129');
  expect(out.values['Conductor power loss']).toBeCloseTo(8,10);
  const metric=runValidatedCalculator('voltage-drop',{...entries,length:'30.48',lengthUnit:'m'});
  expect(metric.values).toEqual(out.values);
});

it('has only public US links in the targeted editorial records',()=>{
  expect(Object.keys(usSeo2aContent).sort()).toEqual(['cable-ampacity','energy-cost','voltage-drop']);
  for(const content of Object.values(usSeo2aContent)) for(const link of content.links) {
    expect(link.href.startsWith('/us/')).toBe(true);
    expect(allowlist.find(row=>row.path===link.href)).toMatchObject({status:'READY_FOR_RELEASE',proposedIndex:true});
  }
});
