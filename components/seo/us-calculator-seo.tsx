import { Breadcrumb } from '@/components/ui/breadcrumb';
import { JsonLd } from './json-ld';
import { breadcrumbJsonLd } from '@/lib/seo';
import { usCalculatorBreadcrumbItems, usCalculatorJsonLd, type UsSchemaTool } from '@/lib/us/seo-calculator';

/** Only actual page text is supplied. No inferred FAQ or publication approval. */
export function UsCalculatorSeo({ title, description = '', path, domain, faqs = [], showBreadcrumb = false, application = true }: {
  title: string; description?: string; path: string; domain: 'electrical' | 'facility';
  faqs?: UsSchemaTool['faqs']; showBreadcrumb?: boolean; application?: boolean;
}) {
  const tool = { pageHeading: title, description, href: path, domain, faqs };
  const crumbs = usCalculatorBreadcrumbItems(tool);
  return <>
    {showBreadcrumb ? <div className="mx-auto max-w-3xl"><Breadcrumb items={crumbs.map((c, i) => ({ label: c.name, ...(i < crumbs.length - 1 ? { href: c.href } : {}) }))} compact /></div> : null}
    <JsonLd data={application ? usCalculatorJsonLd(tool) : breadcrumbJsonLd(crumbs)} />
  </>;
}
