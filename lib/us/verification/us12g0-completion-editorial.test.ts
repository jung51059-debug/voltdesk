import {createElement} from 'react';
import {renderToStaticMarkup} from 'react-dom/server';
import {afterEach,expect,it,vi} from 'vitest';
import {UsExpansionEditorial} from '@/components/calculators/us/us-expansion-editorial';
import {INTERNAL_PUE_GUIDE} from '@/lib/us/guides/internal-pue-guide';
import {buildUsHomeCatalog} from '@/lib/us/home/catalog';
import {describeUsSearchCatalog} from '@/lib/us/home/search';
import {UsSearchClient} from '@/components/us/us-search-client';
import UsSearchDialog from '@/components/us/discovery/us-search-dialog';
import UsAboutPage from '@/app/us/about/page';
vi.mock('next/navigation',()=>({useRouter:()=>({push:vi.fn()})}));
afterEach(()=>vi.unstubAllEnvs());
it('search and About descriptions derive the current public counts from the catalog',()=>{
 vi.stubEnv('AMPORY_US_LOCAL_MODE','public');vi.stubEnv('VERCEL','0');
 const items=buildUsHomeCatalog().searchItems;
 const description='Search 64 published calculators, 8 guides, and 3 workspaces.';
 expect(describeUsSearchCatalog(items)).toBe(description);
 expect(renderToStaticMarkup(createElement(UsSearchClient,{items}))).toContain(description);
 expect(renderToStaticMarkup(createElement(UsSearchDialog,{items,onClose:()=>{}}))).toContain(description);
 const about=renderToStaticMarkup(createElement(UsAboutPage)).replace(/<!-- -->/g,'');
 expect(about).toContain('64 calculators, 8 guides, and 3 browser-local planning tools');
});
it('PUE guide describes the published calculator without a stale publication hold',()=>{
 const text=INTERNAL_PUE_GUIDE.sections.flatMap(section=>section.paragraphs).join(' ');
 expect(text).toContain('The Data Center PUE calculator estimates this site-energy ratio');
 expect(text).not.toMatch(/remains unpublished|internal calculator/i);
});
for(const slug of ['solar-panel-calculator','ev-charging-cost','electrical-load-estimator'])it('completion publishes existing worked example/FAQ/references in server HTML: '+slug,()=>{
 vi.stubEnv('AMPORY_US_LOCAL_MODE','public');vi.stubEnv('VERCEL','0');
 const html=renderToStaticMarkup(createElement(UsExpansionEditorial,{slug}));
 const body=html.replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi,'');
 for(const label of ['Worked example','How to use','FAQ','References'])expect(body).toContain(label);
 for(const schema of ['FAQPage','SoftwareApplication'])expect(html).toContain(schema);
 expect(body.match(/<summary\b/g)).toHaveLength(slug === 'ev-charging-cost' ? 2 : 3);
 const question=slug==='solar-panel-calculator'?'Performance ratio vs system loss?':slug==='ev-charging-cost'?'Why is grid energy higher than battery energy?':'Why not sum kVA with vectors?';
 expect(body).toContain(question);expect(body).not.toContain('Unpublished internal');
 if(slug==='electrical-load-estimator'){expect(body).toContain('two equipment lines');expect(body).not.toContain('Add rows with quantity');}
});
