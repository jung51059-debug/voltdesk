import { phase4a2FileHash } from './seo-keyword-4a2-expectations';
import { expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import approved from './seo-keyword-2b-approved.json';
import approved3b from './seo-keyword-3b-approved.json';
import approved3c from './seo-keyword-3c-approved.json';
import approved2a from './seo-keyword-2ar-approved.json';
import oldTools from './engineering-ev-baseline.json';
import phase2ar from '@/docs/seo-research/2026-12-14/phase-2ar/baseline.json';
import { getToolBySlug } from '@/lib/data/tools';

it('limits Phase 2-B tool snapshot changes to reviewed editorial fields', () => {
  expect(approved.records.map((r) => r.slug).sort()).toEqual(['breaker-current', 'cable-ampacity', 'monthly-energy']);
  const editorial = new Set(['metaTitle', 'metaDescription', 'pageHeading', 'faqs', 'description', 'longDescription', 'relatedToolIds']);
  for (const record of approved.records) {
    const amend2a = approved2a.records.find((r) => r.slug === record.slug);
    const baseline = oldTools.tools.find((t) => t.slug === record.slug)!;
    const beforeObj = amend2a?.after ?? baseline;
    expect(createHash('sha256').update(JSON.stringify(beforeObj)).digest('hex')).toBe(record.beforeHash);
    expect(createHash('sha256').update(JSON.stringify(record.after)).digest('hex')).toBe(record.afterHash);
    expect(getToolBySlug(record.slug)).toEqual(record.after);
    const changed = Object.keys({ ...beforeObj, ...record.after }).filter(
      (key) => JSON.stringify(Reflect.get(beforeObj, key)) !== JSON.stringify(Reflect.get(record.after, key)),
    );
    expect(changed.sort()).toEqual([...record.changedFields].sort());
    for (const field of changed) expect(editorial.has(field), `${record.slug}.${field}`).toBe(true);
    for (const key of Object.keys(beforeObj).filter((key) => !record.changedFields.includes(key))) {
      expect(Reflect.get(record.after, key), `${record.slug}.${key}`).toEqual(Reflect.get(beforeObj, key));
    }
  }
});

it('chains Phase 2-A tool amendments ahead of Phase 2-B', () => {
  for (const slug of ['energy-cost', 'cable-sizing', 'voltage-drop'] as const) {
    const amend2a = approved2a.records.find((r) => r.slug === slug)!;
    expect(getToolBySlug(slug)).toEqual(amend2a.after);
  }
});

it('records before/after hashes for every Phase 2-B touched file', () => {
  const expected = [
    'lib/data/tools.ts',
    'lib/data/tools-extra.ts',
    'lib/data/calculator-guides.ts',
    'lib/us/content/spec-to-content.ts',
    'lib/us/seo-keyword-2b-content.ts',
    'components/calculators/us/us-new-tool-page.tsx',
    'components/seo/us-seo-2a-sections.tsx',
    'app/us/tools/electrical/[slug]/page.tsx',
    'app/us/tools/electrical/solar-panel-calculator/page.tsx',
    'app/us/tools/electrical/electrical-load-estimator/page.tsx',
  ];
  expect(Object.keys(approved.files).sort()).toEqual(expected.sort());
  const hash = (path: string) => createHash('sha256').update(fs.readFileSync(path, 'utf8').replaceAll('\r\n', '\n')).digest('hex');
  for (const path of expected) {
    const amend3b = approved3b.files[path as keyof typeof approved3b.files];
    const amend3c = approved3c.files[path as keyof typeof approved3c.files];
    if ((amend3b && 'before' in amend3b && amend3b.before) || (amend3c && 'before' in amend3c && amend3c.before)) continue;
    const entry = approved.files[path as keyof typeof approved.files];
    expect(phase4a2FileHash(path, entry.after), path).toBe(hash(path));
    const amend2a = approved2a.files[path as keyof typeof approved2a.files];
    if (amend2a && 'before' in entry && entry.before) expect(entry.before, path).toBe(amend2a.after);
    else if ('before' in entry && typeof entry.before === 'string') {
      expect(entry.before, path).toBe(phase2ar.hashes[path as keyof typeof phase2ar.hashes]);
    }
  }
});