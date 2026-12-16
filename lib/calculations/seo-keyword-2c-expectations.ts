import { expect } from 'vitest';
import approved2a from './seo-keyword-2ar-approved.json';
import approved2b from './seo-keyword-2b-approved.json';
import approved2c from './seo-keyword-2c-approved.json';

export function approvedSeoTool(slug: string, previousAfter?: object) {
  const amend2c = approved2c.records.find((record) => record.slug === slug);
  if (amend2c) return amend2c.after;
  const amend2b = approved2b.records.find((record) => record.slug === slug);
  if (amend2b) return amend2b.after;
  const amend2a = approved2a.records.find((record) => record.slug === slug);
  if (amend2a) return amend2a.after;
  return previousAfter;
}

export function approvedSeoToolHash(slug: string, previous: string): string {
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
    return amend2c.afterHash;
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
    return amend2c.after;
  }
  return chained;
}
