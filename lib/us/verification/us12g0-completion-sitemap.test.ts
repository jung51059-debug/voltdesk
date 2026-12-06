import {afterEach,expect,it,vi} from 'vitest';
import sitemap from '@/app/sitemap';
afterEach(()=>vi.unstubAllEnvs());
it('completion sitemap has 222 public URLs and serializes 53 reciprocal approved language pairs',()=>{
 vi.stubEnv('AMPORY_US_LOCAL_MODE','public');vi.stubEnv('VERCEL','0');
 const entries=sitemap(),pairs=new Map<string,number>();expect(entries).toHaveLength(222);
 for(const e of entries){const languages=e.alternates?.languages;if(!languages)continue;const key=JSON.stringify(languages);pairs.set(key,(pairs.get(key)??0)+1)}
 expect(pairs.size).toBe(53);expect([...pairs.values()].every(n=>n===2)).toBe(true);
 for(const slug of ['solar-panel-calculator','electrical-load-estimator'])expect(entries.filter(e=>e.url.endsWith('/'+slug)).every(e=>!e.alternates)).toBe(true);
 expect(entries.filter(e=>e.url.endsWith('/ev-charging-cost')).every(e=>e.alternates?.languages)).toBe(true);
 expect(entries.some(e=>new URL(e.url).pathname==='/us/tools/electrical/short-circuit')).toBe(false);
});
it('completion disabled sitemap remains KR-only without foreign alternates',()=>{
 vi.stubEnv('AMPORY_US_LOCAL_MODE','disabled');vi.stubEnv('AMPORY_US_BUILD_MODE','public');vi.stubEnv('VERCEL','0');
 const entries=sitemap();expect(entries).toHaveLength(146);expect(entries.every(e=>!e.alternates&&!e.url.includes('/us'))).toBe(true);
});
