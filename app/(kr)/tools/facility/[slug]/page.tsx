import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CalculatorWorkspace } from "@/components/calculators/calculator-workspace";
import { JsonLd } from "@/components/seo/json-ld";
import { getRelatedArticles } from "@/lib/data/articles";
import { getFormulaById } from "@/lib/data/formulas";
import { getPublishedTools, getRelatedTools, getToolBySlug, isFacilityWorkspaceTool } from "@/lib/data/tools";
import { breadcrumbJsonLd, calculatorBreadcrumbItems, calculatorJsonLd, faqJsonLd, toolMetadata } from "@/lib/seo";
import {BatteryCapacityModes} from '@/components/calculators/battery-capacity-modes';
import {BatteryStorageSupplement} from '@/components/calculators/energy-storage-page';

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getPublishedTools()
    .filter(isFacilityWorkspaceTool)
    .filter(tool => tool.slug !== "energy-cost")
    .map((tool) => ({ slug: tool.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool || !isFacilityWorkspaceTool(tool)) return {};
  return toolMetadata(tool);
}

export default async function FacilityToolPage({ params }: Props) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);
  if (!tool || !isFacilityWorkspaceTool(tool)) notFound();
  const formula = getFormulaById(tool.formulaId);
  if (!formula) notFound();
  const calculator=<CalculatorWorkspace tool={tool} formula={formula} related={getRelatedTools(tool)} articles={getRelatedArticles(tool.relatedArticleIds)}/>;

  return (
    <>
      <JsonLd data={breadcrumbJsonLd(calculatorBreadcrumbItems(tool))} />
      <JsonLd data={calculatorJsonLd(tool)} />
      <JsonLd data={faqJsonLd(tool.faqs)} />
      {slug==='battery-capacity'?<><BatteryCapacityModes region="KR" heading={tool.pageHeading??tool.name}>{calculator}</BatteryCapacityModes><BatteryStorageSupplement region="KR" heading={tool.pageHeading??tool.name}/></>:calculator}
    </>
  );
}
