import {expect,it,vi,afterEach} from 'vitest';
import {buildUsHomeCatalog} from '@/lib/us/home/catalog';
import {usCalculatorPath,usCalculatorDomain} from '@/lib/us/us-calculator-path';
import {usFavoriteToolId} from '@/lib/us/favorite-id';
import {buildUsToolPresentation} from '@/lib/us/tool-presentation';
afterEach(()=>vi.unstubAllEnvs());
for(const [slug,domain] of [['data-center-pue','facility'],['solar-panel-calculator','electrical'],['ev-charging-cost','facility'],['electrical-load-estimator','electrical']] as const)it('completion discovery: '+slug,()=>{
 vi.stubEnv('AMPORY_US_LOCAL_MODE','public');vi.stubEnv('VERCEL','0');
 const href=`/us/tools/${domain}/${slug}`,catalog=buildUsHomeCatalog(),record=catalog.calculators.find(t=>t.slug===slug);
 expect(record?.href).toBe(href);expect(catalog.searchItems.find(t=>t.href===href)?.kind).toBe('Calculator');
 expect(record?.id).toBe(usFavoriteToolId(slug));expect(record?.categoryId).toBeTruthy();
 expect(usCalculatorPath(slug)).toBe(href);expect(usCalculatorDomain(slug)).toBe(domain);expect(buildUsToolPresentation(slug)?.href).toBe(href);
});
it('completion public catalog contains all50 allowed calculators and no Short Circuit',()=>{
 vi.stubEnv('AMPORY_US_LOCAL_MODE','public');vi.stubEnv('VERCEL','0');
 const catalog=buildUsHomeCatalog();expect(catalog.calculators).toHaveLength(50);expect(catalog.guides).toHaveLength(8);
 expect(catalog.calculators.some(t=>t.slug==='short-circuit')).toBe(false);
});
