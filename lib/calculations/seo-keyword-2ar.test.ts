import { phase4a2FileHash } from './seo-keyword-4a2-expectations';
import {assertFinalApprovedPath,finalAmendment} from './seo-keyword-3d1-chain.test-support';
import { afterEach, expect, it, vi } from 'vitest';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import approved from './seo-keyword-2ar-approved.json';
import approved2b from './seo-keyword-2b-approved.json';
import beforeTools from './engineering-ev-baseline.json';
import phase2a from '@/docs/seo-research/2026-12-14/phase-4a3/public-baseline.json';
import phase2ar from '@/docs/seo-research/2026-12-14/phase-2ar/baseline.json';
import approved2c from './seo-keyword-2c-approved.json';
import { approvedSeoFileHash } from './seo-keyword-2c-expectations';
import { sitemapEntries, toolMetadata } from '@/lib/seo';
import { usPageMetadata } from '@/lib/seo-us';
import { articles } from '@/lib/data/articles';
import { getHubCategories } from '@/lib/data/categories';
import { getPublishedTools, getToolBySlug } from '@/lib/data/tools';
import allowlist from '@/lib/us/release-allowlist.json';
import pairs from '@/lib/us/hreflang-pairs.json';
import { isUsPathSearchIndexable } from '@/lib/us/release-seo';

afterEach(()=>vi.unstubAllEnvs());
const setMode=(mode:string)=>{vi.stubEnv('VERCEL','0');vi.stubEnv('AMPORY_US_LOCAL_MODE',mode);vi.stubEnv('AMPORY_US_BUILD_MODE',mode);};
const sha=(text:string)=>createHash('sha256').update(text).digest('hex');

it('limits the approved tool snapshot changes to reviewed editorial fields',()=>{
  expect(approved.records.map(r=>r.slug).sort()).toEqual(['cable-sizing','energy-cost','voltage-drop']);
  for(const record of approved.records){
    const before=beforeTools.tools.find(t=>t.slug===record.slug)!;
    expect(sha(JSON.stringify(before))).toBe(record.beforeHash);
    expect(sha(JSON.stringify(record.after))).toBe(record.afterHash);
    expect(getToolBySlug(record.slug)).toEqual(record.after);
    const changed=Object.keys({...before,...record.after}).filter(key=>JSON.stringify(Reflect.get(before,key))!==JSON.stringify(Reflect.get(record.after,key)));
    expect(changed).toEqual(record.changedFields);
    for(const field of changed)expect(['metaTitle','metaDescription','pageHeading','faqs']).toContain(field);
    for(const key of Object.keys(before).filter(key=>!record.changedFields.includes(key))) expect(Reflect.get(record.after,key),`${record.slug}.${key}`).toEqual(Reflect.get(before,key));
  }
});

it('validates every public sitemap URL against frozen inventory and publication provenance',()=>{
  setMode('public');
  const paths=sitemapEntries();
  expect(paths).toHaveLength(233);
  expect(new Set(paths).size).toBe(233);
  expect([...paths].sort()).toEqual(phase2a.sitemap);
  const staticPaths=['/','/about','/tools','/tools/electrical','/tools/facility','/references','/privacy','/terms','/contact','/sources','/resources/electrical-qr-card'];
  const krSources=[...staticPaths,...getHubCategories().map(c=>`/tools/categories/${c.slug}`),...getPublishedTools().map(t=>t.href),...articles.map(a=>a.href)];
  const usSources=allowlist.filter(r=>r.status==='READY_FOR_RELEASE'&&r.proposedIndex).map(r=>r.path);
  expect([...krSources,...usSources].sort()).toEqual([...paths].sort());
  expect(getPublishedTools()).toHaveLength(85);
  expect(articles).toHaveLength(37);
  expect(allowlist.filter(r=>r.kind==='calculator'&&r.status==='READY_FOR_RELEASE'&&r.proposedIndex)).toHaveLength(64);
  expect(allowlist.filter(r=>r.kind==='calculator'&&r.status==='BLOCKED_TECHNICAL')).toHaveLength(10);
  expect(pairs).toHaveLength(59);
  for(const row of allowlist){
    expect(paths.includes(row.path),row.path).toBe(row.status==='READY_FOR_RELEASE'&&row.proposedIndex);
    if(!paths.includes(row.path))continue;
    expect(isUsPathSearchIndexable(row.path)).toBe(true);
    const meta=usPageMetadata({title:'Publication audit',description:'Publication audit',path:row.path});
    expect(meta.alternates?.canonical).toBe(row.path);
    expect(meta.robots).toMatchObject({index:true,follow:true});
  }
  for(const tool of getPublishedTools())expect(toolMetadata(tool).alternates?.canonical).toBe(tool.href);
});

it('keeps disabled and protected-preview sitemaps to the exact approved 149 KR URLs',()=>{
  const expected=phase2a.sitemap.filter(path=>!path.startsWith('/us'));
  expect(expected).toHaveLength(152);
  for(const mode of ['disabled','protected-preview']){
    setMode(mode);
    const paths=sitemapEntries();
    expect([...paths].sort()).toEqual(expected);
    expect(new Set(paths).size).toBe(152);
    for(const row of allowlist)expect(isUsPathSearchIndexable(row.path)).toBe(false);
  }
});

it('preserves Phase 2A/2B approved product file hashes against the frozen chain',()=>{
  const hash=(path:string)=>createHash('sha256').update(fs.readFileSync(path,'utf8').replaceAll('\r\n','\n')).digest('hex');
  const approved3b=require('./seo-keyword-3b-approved.json') as {files:Record<string,{before?:string;after:string}>};
  const approved3c=require('./seo-keyword-3c-approved.json') as {files:Record<string,{before?:string;after:string}>};
  const approved3d1=require('./seo-keyword-3d1-approved.json') as {files:Record<string,{before?:string;after:string}>};
  const diskAmend=Object.keys({...approved3b.files,...approved3c.files,...approved3d1.files}).filter((p)=>p.endsWith('.ts')||p.endsWith('.tsx')||p.endsWith('.json'));
  const tracked=new Set([...Object.keys(approved.files),...Object.keys(approved2b.files),...Object.keys(approved2c.files),...diskAmend]);
  for(const path of tracked){
    const phaseBefore=phase2ar.hashes[path as keyof typeof phase2ar.hashes];
    const amend2b=approved2b.files[path as keyof typeof approved2b.files];
    const amend2cEntry=approved2c.files[path as keyof typeof approved2c.files];
    const amend2bBefore=amend2b&&'before'in amend2b?amend2b.before:undefined;
    const amend2cBefore=amend2cEntry&&'before'in amend2cEntry?amend2cEntry.before:undefined;
    const amend3bEntry=approved3b.files[path as keyof typeof approved3b.files];
    const amend3cEntry=approved3c.files[path as keyof typeof approved3c.files];
    const amend3d1Entry=approved3d1.files[path as keyof typeof approved3d1.files];
    const amend3d1Changed=
      amend3d1Entry && 'before' in amend3d1Entry && amend3d1Entry.before && amend3d1Entry.before !== amend3d1Entry.after;
    const amend3cChanged=
      amend3cEntry && 'before' in amend3cEntry && amend3cEntry.before && amend3cEntry.before !== amend3cEntry.after;
    const amend3bChanged=
      amend3bEntry && 'before' in amend3bEntry && amend3bEntry.before && amend3bEntry.before !== amend3bEntry.after;
    const amend2cChanged=
      amend2cBefore && amend2cEntry && 'before' in amend2cEntry && amend2cEntry.before !== amend2cEntry.after;
    const before=amend3d1Changed
      ? (amend3d1Entry!.before as string)
      : amend3cChanged
      ? (amend3cEntry!.before as string)
      : amend3bChanged
      ? (amend3bEntry!.before as string)
      : amend2cChanged
      ? amend2cBefore
      : amend2bBefore ?? approved.files[path as keyof typeof approved.files]?.before ?? phaseBefore;
    const onDisk=hash(path);
    if(finalAmendment.files[path]) { assertFinalApprovedPath(path,finalAmendment.files[path].after); continue; }
    if(amend3d1Changed){
      expect(onDisk).toBe(phase4a2FileHash(path, amend3d1Entry!.after));
      const chainRoot=phaseBefore ?? approved.files[path as keyof typeof approved.files]?.before;
      if(chainRoot) expect(approvedSeoFileHash(path,chainRoot)).toBe(phase4a2FileHash(path,amend3d1Entry!.after));
    }else if(amend3cChanged){
      expect(onDisk).toBe(phase4a2FileHash(path, amend3cEntry!.after));
      const chainRoot=phaseBefore ?? approved.files[path as keyof typeof approved.files]?.before;
      if(chainRoot) expect(approvedSeoFileHash(path,chainRoot)).toBe(phase4a2FileHash(path,amend3cEntry!.after));
    }else if(amend3bChanged){
      expect(onDisk).toBe(phase4a2FileHash(path, amend3bEntry!.after));
      const chainRoot=phaseBefore ?? approved.files[path as keyof typeof approved.files]?.before;
      if(chainRoot) expect(approvedSeoFileHash(path,chainRoot)).toBe(phase4a2FileHash(path,amend3bEntry!.after));
    }else if(before){
      expect(onDisk).toBe(approvedSeoFileHash(path,before));
    }else{
      const expectedAfter=amend3d1Entry?.after??amend3cEntry?.after??amend3bEntry?.after??amend2cEntry?.after??amend2b?.after;
      expect(expectedAfter,`${path}: new Phase amendment file`).toBe(onDisk);
    }
  }
  for (const path of ['lib/us/release-allowlist.json', 'lib/us/hreflang-pairs.json', 'package.json', 'package-lock.json']) {
    const frozen = Object.entries(phase2ar.hashes).find(([key]) => key === path)![1];
    const onDisk = createHash('sha256')
      .update(fs.readFileSync(path, 'utf8').replaceAll('\r\n', '\n'))
      .digest('hex');
    expect(onDisk, path).toBe(approvedSeoFileHash(path, frozen));
  }
  // tsconfig.json: deploy 30 제외·업로드 시 HEAD 복원 — 로컬/격리 Vitest용 복사본은 제품 바이트 검증 대상이 아님 (phase-2d-final-tsconfig-scope.test.ts).
});
