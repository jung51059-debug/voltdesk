import powerAmendment from './seo-keyword-4br-tool-approved.json';
import { phase4a2FileHash } from './seo-keyword-4a2-expectations';
import { expect } from 'vitest';
import approved2a from './seo-keyword-2ar-approved.json';
import approved2b from './seo-keyword-2b-approved.json';
import approved2c from './seo-keyword-2c-approved.json';
import approved3b from './seo-keyword-3b-approved.json';
import approved3c from './seo-keyword-3c-approved.json';
import approved3d1 from './seo-keyword-3d1-approved.json';
import finalApproved from './seo-keyword-3d1-final-approved.json';

export function approvedSeoTool(slug: string, previousAfter?: object) {
  if (slug === powerAmendment.single.slug) return powerAmendment.single.after;
  const amend2c = approved2c.records.find((record) => record.slug === slug);
  if (amend2c) return slug === powerAmendment.slug ? powerAmendment.after : amend2c.after;
  const amend2b = approved2b.records.find((record) => record.slug === slug);
  if (amend2b) return amend2b.after;
  const amend2a = approved2a.records.find((record) => record.slug === slug);
  if (amend2a) return amend2a.after;
  return previousAfter;
}

export function approvedSeoToolHash(slug: string, previous: string): string {
  if (slug === powerAmendment.single.slug) { expect(previous).toBe(powerAmendment.single.beforeHash); return powerAmendment.single.afterHash; }
  let chained = previous;
  const amend2a = approved2a.records.find((record) => record.slug === slug);
  if (amend2a && chained !== amend2a.afterHash) {
    expect(chained, `${slug}: Phase 2-A chain`).toBe(amend2a.beforeHash);
    chained = amend2a.afterHash;
  }
  const amend2b = approved2b.records.find((record) => record.slug === slug);
  if (amend2b) {
    expect(chained, `${slug}: Phase 2-B chain`).toBe(amend2b.beforeHash);
    chained = amend2b.afterHash;
  }
  const amend2c = approved2c.records.find((record) => record.slug === slug);
  if (amend2c) {
    expect(chained, `${slug}: Phase 2-C chain`).toBe(amend2c.beforeHash);
    return slug === powerAmendment.slug ? powerAmendment.afterHash : amend2c.afterHash;
  }
  return chained;
}

export function approvedSeoFileHash(file: string, previous: string): string {
  let chained = previous;
  const amend2a = Object.entries(approved2a.files).find(([path]) => path === file)?.[1];
  if (amend2a && chained !== amend2a.after) {
    expect(chained, `${file}: Phase 2-A file chain`).toBe(amend2a.before);
    chained = amend2a.after;
  }
  const amend2b = Object.entries(approved2b.files).find(([path]) => path === file)?.[1];
  if (amend2b) {
    if ('before' in amend2b && amend2b.before) expect(chained, `${file}: Phase 2-B file chain`).toBe(amend2b.before);
    chained = amend2b.after;
  }
  const amend2c = Object.entries(approved2c.files).find(([path]) => path === file)?.[1];
  if (amend2c) {
    if ('before' in amend2c && amend2c.before) expect(chained, `${file}: Phase 2-C file chain`).toBe(amend2c.before);
    chained = amend2c.after;
  }
  const amend3b = Object.entries(approved3b.files).find(([path]) => path === file)?.[1];
  if (amend3b) {
    if ('before' in amend3b && amend3b.before)
      expect(chained, `${file}: Phase 3-B file chain`).toBe(amend3b.before);
    chained = amend3b.after;
  }
  const amend3c = Object.entries(approved3c.files).find(([path]) => path === file)?.[1];
  if (amend3c) {
    if ('before' in amend3c && amend3c.before)
      expect(chained, `${file}: Phase 3-C file chain`).toBe(amend3c.before);
    chained = amend3c.after;
  }
  const amend3d1 = Object.entries(approved3d1.files).find(([path]) => path === file)?.[1];
  if (amend3d1) {
    if ('before' in amend3d1 && amend3d1.before)
      expect(chained, `${file}: Phase 3-D-1 file chain`).toBe(amend3d1.before);
    chained = amend3d1.after;
  }
  const final = Object.entries(finalApproved.files).find(([path]) => path === file)?.[1];
  if (final) {
    if ('before' in final && final.before) expect(chained, `${file}: final amendment chain`).toBe(final.before);
    chained = final.after;
  }
  return phase4a2FileHash(file, chained);
}
