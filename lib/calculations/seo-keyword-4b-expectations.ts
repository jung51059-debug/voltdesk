import { phase4brFileHash } from './seo-keyword-4br-expectations';
import { expect } from 'vitest';
import approved from './seo-keyword-4b-approved.json';
export function phase4bFileHash(path: string, previous: string): string {
 const row = (approved.files as Record<string,{before:string;after:string}>)[path];
 if (!row) return phase4brFileHash(path, previous);
 expect(previous, path + ': Phase 4-B predecessor').toBe(row.before);
 return phase4brFileHash(path, row.after);
}
