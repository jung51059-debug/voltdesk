import { expect } from 'vitest';
import approved from './seo-keyword-2ar-approved.json';

/** Frozen, reviewed Phase 2-A amendments; never read expected values from live data. */
export function approvedSeoTool(old: { slug: string }) {
  return approved.records.find(record => record.slug === old.slug)?.after ?? old;
}

export function approvedSeoToolHash(slug: string, previous: string): string {
  const amendment = approved.records.find(record => record.slug === slug);
  if (!amendment) return previous;
  expect(previous, `${slug}: original snapshot chain`).toBe(amendment.beforeHash);
  return amendment.afterHash;
}

export function approvedSeoFileHash(file: string, previous: string): string {
  const amendment = Object.entries(approved.files).find(([path]) => path === file)?.[1];
  if (!amendment) return previous;
  expect(previous, `${file}: original snapshot chain`).toBe(amendment.before);
  return amendment.after;
}
