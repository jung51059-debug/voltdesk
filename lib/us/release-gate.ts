import inventory from './release-allowlist.json';
import { resolveUsReleaseMode } from './release-environment.mjs';

export type UsReleaseMode='disabled'|'protected-preview'|'public';
const allowed=new Set(inventory.filter(r=>r.status==='READY_FOR_RELEASE'||r.status==='READY_NOINDEX').map(r=>r.path));
function resolvedMode(env:Record<string,string|undefined>):UsReleaseMode {
 const mode=resolveUsReleaseMode(env);
 return mode==='public'||mode==='protected-preview'?mode:'disabled';
}

/** Align runtime proxy with next.config build resolver; keep AMPORY_US_BUILD_MODE for baked server env. */
export function usBuildMode():UsReleaseMode {
 const resolved=resolvedMode(process.env);
 // Deployment authorization must never fall back to a baked or local-only mode.
 if(process.env.VERCEL==='1')return resolved;
 if(['public','protected-preview','disabled'].includes(process.env.AMPORY_US_LOCAL_MODE??''))return resolved;
 const mode=process.env.AMPORY_US_BUILD_MODE;
 return mode==='public'||mode==='protected-preview'?mode:'disabled';
}
export function isUsPublicPath(path:string){return allowed.has(path.replace(/\/$/,'')||'/');}
/** Static review inventories remain complete; only the public navigation view is filtered. */
export function isUsNavigationVisible(path:string,mode:UsReleaseMode=usBuildMode()) {return mode!=='public'||isUsPublicPath(path);}
export function usNavigationTarget(path:string,mode:UsReleaseMode=usBuildMode()) {
 if(!path.startsWith('/us')||isUsNavigationVisible(path,mode))return path;
 return path.startsWith('/us/references/')?'/us/references':path.startsWith('/us/workspaces/')?'/us/workspaces':path.startsWith('/us/tools/')?'/us/tools':'/us';
}
export function usAccessDecision(rawPath:string,mode:UsReleaseMode=usBuildMode()) {
 let path=rawPath;
 try{for(let i=0;i<3;i++){const decoded=decodeURIComponent(path);if(decoded===path)break;path=decoded;}}catch{return {isUs:rawPath.startsWith('/us'),allowed:false};}
 path=path.replaceAll('\\','/').replace(/\/{2,}/g,'/');
 const isUs=path==='/us'||path.startsWith('/us/');
 if(!isUs)return {isUs:false,allowed:true};
 if(path!==rawPath)return {isUs:true,allowed:false};
 return {isUs:true,allowed:mode==='protected-preview'||mode==='public'&&isUsPublicPath(path)};
}
export function usRuntimeMode(env:Record<string,string|undefined>=process.env):UsReleaseMode {
 if(env.VERCEL==='1') {
  // Inspect the artifact's baked mode before resolving current deployment flags.
  if(process.env.AMPORY_US_BUILD_MODE==='protected-preview'&&env.VERCEL_ENV!=='preview')return 'disabled';
  return resolvedMode(env);
 }
 return usBuildMode();
}
