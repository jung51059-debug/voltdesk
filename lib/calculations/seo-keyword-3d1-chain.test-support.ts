import { phase4a2FileHash } from './seo-keyword-4a2-expectations';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
import b from './seo-keyword-3b-approved.json';
import c from './seo-keyword-3c-approved.json';
import d from './seo-keyword-3d1-approved.json';
import final from './seo-keyword-3d1-final-approved.json';
type Entry={before?:string;after:string};
type Manifest={files:Record<string,Entry>};
export const finalAmendment=final as Manifest;
export function assertFinalApprovedPath(path:string,fallback:string){
 assert.ok(fs.existsSync(path),`approved file missing: ${path}`);
 let expected=fallback;
 for(const m of [b,c,d] as Manifest[]){if(m.files[path])expected=m.files[path].after;}
 const amendment=finalAmendment.files[path];
 if(amendment){
  const predecessor=([b,c,d] as Manifest[]).map(m=>m.files[path]).filter(Boolean).at(-1);
  if(predecessor&&amendment.before)assert.equal(amendment.before,predecessor.after,`${path}: final predecessor`);
  expected=amendment.after;
 }
 const actual=createHash('sha256').update(fs.readFileSync(path,'utf8').replaceAll('\r\n','\n')).digest('hex');
 assert.equal(actual,phase4a2FileHash(path,expected),`${path}: final approved bytes`);
}
