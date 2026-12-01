import {afterEach,expect,it,vi} from 'vitest';
import {usBuildMode,usRuntimeMode,usAccessDecision} from '@/lib/us/release-gate';

const project='prj_yiJVIAEYHjzA3PALYFjtdfSRFW7a';
const keys=['VERCEL','VERCEL_ENV','VERCEL_PROJECT_ID','AMPORY_US_BUILD_MODE','AMPORY_US_LOCAL_MODE','AMPORY_US_PUBLIC_ACCESS','AMPORY_US_PREVIEW_PROTECTED'];
afterEach(()=>vi.unstubAllEnvs());
const cases:[string,Record<string,string>,string][]=[
 ['missing',{},'disabled'],
 ['local public',{AMPORY_US_LOCAL_MODE:'public'},'public'],
 ['local preview',{AMPORY_US_LOCAL_MODE:'protected-preview'},'protected-preview'],
 ['local explicit disabled',{AMPORY_US_LOCAL_MODE:'disabled',AMPORY_US_BUILD_MODE:'public'},'disabled'],
 ['local baked fallback',{AMPORY_US_BUILD_MODE:'public'},'public'],
 ['invalid local',{AMPORY_US_LOCAL_MODE:'invalid'},'disabled'],
 ['production missing authorization',{VERCEL:'1',VERCEL_ENV:'production',VERCEL_PROJECT_ID:project,AMPORY_US_BUILD_MODE:'public'},'disabled'],
 ['wrong project',{VERCEL:'1',VERCEL_ENV:'production',VERCEL_PROJECT_ID:'wrong',AMPORY_US_BUILD_MODE:'public',AMPORY_US_LOCAL_MODE:'protected-preview'},'disabled'],
 ['authorized public with conflicting local mode',{VERCEL:'1',VERCEL_ENV:'production',VERCEL_PROJECT_ID:project,AMPORY_US_PUBLIC_ACCESS:'true',AMPORY_US_BUILD_MODE:'public',AMPORY_US_LOCAL_MODE:'protected-preview'},'public'],
 ['private artifact promotion',{VERCEL:'1',VERCEL_ENV:'production',VERCEL_PROJECT_ID:project,AMPORY_US_PUBLIC_ACCESS:'true',AMPORY_US_BUILD_MODE:'protected-preview'},'disabled'],
 ['protected preview',{VERCEL:'1',VERCEL_ENV:'preview',VERCEL_PROJECT_ID:project,AMPORY_US_PREVIEW_PROTECTED:'true',AMPORY_US_BUILD_MODE:'protected-preview'},'protected-preview'],
 ['preview missing protection',{VERCEL:'1',VERCEL_ENV:'preview',VERCEL_PROJECT_ID:project,AMPORY_US_BUILD_MODE:'protected-preview',AMPORY_US_LOCAL_MODE:'protected-preview'},'disabled'],
 ['preview wrong project',{VERCEL:'1',VERCEL_ENV:'preview',VERCEL_PROJECT_ID:'wrong',AMPORY_US_PREVIEW_PROTECTED:'true',AMPORY_US_BUILD_MODE:'protected-preview'},'disabled'],
 ['invalid production flag',{VERCEL:'1',VERCEL_ENV:'production',VERCEL_PROJECT_ID:project,AMPORY_US_PUBLIC_ACCESS:'TRUE',AMPORY_US_BUILD_MODE:'public'},'disabled'],
];
for(const [name,env,expected] of cases)it('completion gate: '+name,()=>{
 for(const key of keys)vi.stubEnv(key,env[key]??'');
 expect(usRuntimeMode()).toBe(expected);
 if(expected!=='protected-preview')expect(usAccessDecision('/us/tools/electrical/short-circuit',usRuntimeMode()).allowed).toBe(false);
});
it('deployment build mode does not fall back when preview protection is absent',()=>{
 for(const key of keys)vi.stubEnv(key,'');
 vi.stubEnv('VERCEL','1');vi.stubEnv('VERCEL_ENV','preview');vi.stubEnv('VERCEL_PROJECT_ID',project);vi.stubEnv('AMPORY_US_BUILD_MODE','protected-preview');
 expect(usBuildMode()).toBe('disabled');
});
