import powerAmendment from './seo-keyword-4br-tool-approved.json';
import { phase4a2FileHash } from './seo-keyword-4a2-expectations';
import { expect, it } from 'vitest';
import { createHash } from 'node:crypto';
import fs from 'node:fs';
import approved from './seo-keyword-2c-approved.json';
import approved3b from './seo-keyword-3b-approved.json';
import approved3c from './seo-keyword-3c-approved.json';
import approved2b from './seo-keyword-2b-approved.json';
import approved2a from './seo-keyword-2ar-approved.json';
import oldTools from './engineering-ev-baseline.json';
import { getToolBySlug } from '@/lib/data/tools';

it('limits Phase 2-C tool snapshot changes to reviewed editorial fields', () => {
  expect(approved.records.map((r) => r.slug).sort()).toEqual([
    'earth-conductor',
    'three-phase-current',
    'transformer-load',
    'ups-capacity',
  ]);
  const editorial = new Set(['metaTitle', 'metaDescription', 'pageHeading', 'faqs', 'description', 'longDescription', 'relatedToolIds']);
  for (const record of approved.records) {
    const amend2b = approved2b.records.find((r) => r.slug === record.slug);
    const amend2a = approved2a.records.find((r) => r.slug === record.slug);
    const baseline = oldTools.tools.find((t) => t.slug === record.slug)!;
    const beforeObj = amend2b?.after ?? amend2a?.after ?? baseline;
    expect(createHash('sha256').update(JSON.stringify(beforeObj)).digest('hex')).toBe(record.beforeHash);
    expect(createHash('sha256').update(JSON.stringify(record.after)).digest('hex')).toBe(record.afterHash);
    expect(getToolBySlug(record.slug)).toEqual(record.slug === powerAmendment.slug ? powerAmendment.after : record.after);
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

it('records before/after hashes for every Phase 2-C touched file', () => {
  const expected = Object.keys(approved.files).sort();
  const hash = (path: string) => createHash('sha256').update(fs.readFileSync(path, 'utf8').replaceAll('\r\n', '\n')).digest('hex');
  for (const path of expected) {
    const amend3b = approved3b.files[path as keyof typeof approved3b.files];
    const amend3c = approved3c.files[path as keyof typeof approved3c.files];
    if ((amend3b && 'before' in amend3b && amend3b.before) || (amend3c && 'before' in amend3c && amend3c.before)) continue;
    const entry = approved.files[path as keyof typeof approved.files];
    expect(phase4a2FileHash(path, entry.after), path).toBe(hash(path));
    const amend2b = approved2b.files[path as keyof typeof approved2b.files];
    if (amend2b && 'before' in entry && entry.before) expect(entry.before, path).toBe(amend2b.after);
  }
});