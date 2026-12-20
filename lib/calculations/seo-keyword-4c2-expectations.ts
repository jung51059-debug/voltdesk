import { expect } from 'vitest';
import approved from './seo-keyword-4c2-approved.json';
export function phase4c2FileHash(path: string, previous: string): string {
 const row=(approved.files as Record<string,{before:string;after:string}>)[path];
 if(!row)return previous;
 expect(previous,path+':4-C-2 predecessor').toBe(row.before);return row.after;
}
export function phase4c2RawHash(path: string, previous: string): string {
 const row=(approved.raw as Record<string,{before:string;after:string}>)[path];
 if(!row)return previous;
 expect(previous,path+':4-C-2 raw predecessor').toBe(row.before);return row.after;
}
