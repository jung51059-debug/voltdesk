import { phase4a3FileHash } from './seo-keyword-4a3-expectations';
import { expect } from 'vitest';
import approved from './seo-keyword-4a2-approved.json';
export function phase4a2FileHash(path: string, previous: string): string {
 const row = (approved.files as Record<string,{before:string;after:string}>)[path];
 if (!row) return phase4a3FileHash(path, previous);
 expect(previous, path + ': Phase 4-A-2 frozen before').toBe(row.before);
 return phase4a3FileHash(path, row.after);
}
