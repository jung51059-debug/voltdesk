import { energyIntentSeo } from '@/lib/data/seo-phase4b';
import { Phase4bIntentSection } from '@/components/seo/phase4b-sections';
import { EnergyCostPage } from '@/components/calculators/energy-cost-page';
import { EnergyTimeWorkspace } from '@/components/calculators/energy-time-workspace';
import { getToolBySlug, getRelatedTools } from '@/lib/data/tools';
import { getRelatedArticles } from '@/lib/data/articles';
import { getFormulaById } from '@/lib/data/formulas';
import { JsonLd } from '@/components/seo/json-ld';
import { toolMetadata, calculatorJsonLd, faqJsonLd, breadcrumbJsonLd, calculatorBreadcrumbItems } from '@/lib/seo';
const originalTool = getToolBySlug('energy-cost')!;
const tool = { ...originalTool, metaTitle: energyIntentSeo.kr.title, metaDescription: energyIntentSeo.kr.description, faqs: [...originalTool.faqs, ...energyIntentSeo.kr.faqs] };
export function generateMetadata() { return toolMetadata(tool); }
export default function Page() { return <><JsonLd data={calculatorJsonLd(tool)} /><JsonLd data={faqJsonLd(tool.faqs)} /><JsonLd data={breadcrumbJsonLd(calculatorBreadcrumbItems(tool))} /><EnergyCostPage tool={tool} formula={getFormulaById(tool.formulaId)!} related={getRelatedTools(tool)} articles={getRelatedArticles(tool.relatedArticleIds)} operatingSupplement={<EnergyTimeWorkspace />} /><Phase4bIntentSection kind="energy" /></>; }
