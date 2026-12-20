import type { ReactNode } from 'react';
import type { CalculatorTool, FormulaDefinition, ReferenceArticle } from '@/lib/types';
import { getCategoryById } from '@/lib/data/categories';
import { getStandardBasisBySlug } from '@/lib/data/standard-basis';
import { getCalculatorGuide } from '@/lib/data/calculator-guides';
import { krTechnicalGuidesForCalculator } from '@/lib/content/kr-technical-guides';
import { Breadcrumb } from '@/components/ui/breadcrumb';
import { FavoriteButton } from '@/components/ui/favorite-button';
import { TrackCalculatorView } from '@/components/analytics/track-calculator-view';
import { RelatedBlogReadingForCalculator } from '@/components/content/related-blog-reading';
import { RelatedTechnicalGuidesKr } from '@/components/content/related-technical-guides';
import { StandardStatusBadge, StandardStatusNote } from './standard-badge';
import { CalculatorExplain } from './calculator-explain';
import { TechnicalDisclosure } from './technical-disclosure';
import { RelatedResources } from './related-resources';
import { EnergyCostClient, EnergyShareTrigger } from './energy-cost-client';

/** Static content stays on the server; only the route's serializable identity crosses the client boundary. */
export function EnergyCostPage({ tool, formula, related, articles, operatingSupplement }: {
  tool: CalculatorTool; formula: FormulaDefinition; related: CalculatorTool[]; articles: ReferenceArticle[]; operatingSupplement?: ReactNode;
}) {
  const category = getCategoryById(tool.categoryId), basis = getStandardBasisBySlug(tool.slug), technicalGuides = krTechnicalGuidesForCalculator(tool.slug);
  const inGuides = new Set(technicalGuides.map(g => g.href)), relatedArticles = articles.filter(a => !inGuides.has(a.href));
  const crumbs = [{href:'/',label:'홈'},{href:'/tools/facility',label:'시설'},...(category ? [{href:`/tools/categories/${category.slug}`,label:category.name}] : []),{label:tool.pageHeading ?? tool.name}];
  const header = <>
    <TrackCalculatorView toolSlug={tool.slug} category={category?.slug} /><Breadcrumb items={crumbs} compact />
    <header className="mb-6 flex items-start justify-between gap-3"><div>
      {category ? <p className="text-xs font-medium text-muted">{category.name}</p> : null}
      <h1 className="mt-1 text-2xl font-semibold tracking-tight">{tool.pageHeading ?? tool.name}</h1>
      {basis ? <div className="mt-2 space-y-1.5"><StandardStatusBadge status={basis.standardStatus} />{['manufacturer-data-required','verification-required','verified-kec','kec-related'].includes(basis.standardStatus) ? <StandardStatusNote status={basis.standardStatus} /> : null}</div> : null}
      <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{tool.description}</p>
      {tool.longDescription && tool.longDescription !== tool.description ? <p className="mt-2 max-w-2xl text-sm leading-6">{tool.longDescription}</p> : null}
    </div><FavoriteButton toolId={tool.id} toolName={tool.name} /></header>
  </>;
  const content = <>
    <CalculatorExplain slug={tool.slug} formula={formula} />
    <TechnicalDisclosure formula={formula} slug={tool.slug} variant={getCalculatorGuide(tool.slug) ? 'compact' : 'full'} />
    {tool.faqs.length ? <section className="mt-8 border-t border-border pt-6"><h2 className="text-lg font-semibold">FAQ</h2><dl className="mt-3 space-y-4">{tool.faqs.map(faq => <div key={faq.question}><dt className="text-sm font-medium">{faq.question}</dt><dd className="mt-1 text-sm leading-6 text-muted">{faq.answer}</dd></div>)}</dl></section> : null}
    <RelatedResources related={related} articles={relatedArticles} sourceToolSlug={tool.slug} category={category?.slug} share={<EnergyShareTrigger />} />
    <RelatedTechnicalGuidesKr guides={technicalGuides} />
    <RelatedBlogReadingForCalculator region="KR" calculatorSlug={tool.slug} />
  </>;
  return <EnergyCostClient tool={{id:tool.id,slug:tool.slug,name:tool.name,href:tool.href,description:tool.description}} categorySlug={category?.slug} header={header} content={content} operatingSupplement={operatingSupplement} />;
}
