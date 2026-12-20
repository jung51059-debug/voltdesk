import { phase4c2FileHash, phase4c2RawHash } from './seo-keyword-4c2-expectations';
import { expect } from 'vitest';
import approved from './seo-keyword-4br-approved.json';
export function phase4brFileHash(path: string, previous: string): string {
  const row = (approved.files as Record<string,{before:string;after:string}>)[path];
  if (!row) return phase4c2FileHash(path, previous);
  expect(previous, path + ': 4-B-R predecessor').toBe(row.before);
  return phase4c2FileHash(path, row.after);
}
export function phase4brRawHash(path: string, previous: string): string {
  const row = (approved.raw as Record<string,{before:string;after:string}>)[path];
  if (!row) return phase4c2RawHash(path, previous);
  expect(previous, path + ': 4-B-R raw predecessor').toBe(row.before);
  return phase4c2RawHash(path, row.after);
}
