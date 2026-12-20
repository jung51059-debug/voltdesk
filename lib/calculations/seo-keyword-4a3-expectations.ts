import { phase4bFileHash } from './seo-keyword-4b-expectations';
import { expect } from 'vitest';
import approved from './seo-keyword-4a3-approved.json';
export function phase4a3FileHash(path: string, previous: string): string {
 const row = (approved.files as Record<string,{before:string;after:string}>)[path];
 if (!row) return phase4bFileHash(path, previous);
 expect(previous, path + ': Phase 4-A-3 predecessor').toBe(row.before);
 return phase4bFileHash(path, row.after);
}
