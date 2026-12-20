import { Phase4bIntentSection } from '@/components/seo/phase4b-sections';
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/json-ld";
import { UsCalculatorWorkspace } from "@/components/calculators/us/us-calculator-workspace";
import { UsTrendAnalysisPage } from "@/components/calculators/us/us-trend-page";
import { UsDevBanner } from "@/components/us/dev-banner";
import { getFormulaById } from "@/lib/data/formulas";
import { getToolBySlug } from "@/lib/data/tools";
import { getUsCalculatorByUsSlug, isUsCalculatorPublished } from "@/lib/us/calculator-catalog";
import { buildUsToolPresentation } from "@/lib/us/tool-presentation";
import { usCalculatorJsonLd, usCalculatorMetadata } from "@/lib/us/seo-calculator";
import { GROUP_B_TOOLS } from '@/lib/us/group-b-tools';
import { UsGroupBPage } from '@/components/calculators/us/us-group-b-page';
import { usPageMetadata } from '@/lib/seo-us';
import { validationModel } from '@/lib/us/validated-calculators';
import { UsValidatedCalculator } from '@/components/calculators/us/us-validated-calculator';
import {BatteryCapacityModes} from '@/components/calculators/battery-capacity-modes';
import {BatteryStorageSupplement} from '@/components/calculators/energy-storage-page';
import { UsCalculatorSeo } from '@/components/seo/us-calculator-seo';

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const groupB=GROUP_B_TOOLS.find(tool=>tool.slug===slug&&tool.domain==='facility');
  if(groupB) {
    const { usSeo3bContent } = await import('@/lib/us/seo-keyword-3b-content');
    const { usSeo3cContent } = await import('@/lib/us/seo-keyword-3c-content');
    const seo3b = usSeo3bContent[slug];
    const seo3c = usSeo3cContent[slug];
    return usPageMetadata({title:seo3c?.pageTitle ?? seo3b?.pageTitle ?? groupB.title,description:seo3c?.metaDescription ?? seo3b?.metaDescription ?? groupB.overview,path:`/us/tools/facility/${slug}`});
  }
  const entry = getUsCalculatorByUsSlug(slug);
  const tool = buildUsToolPresentation(slug);
  if (!entry || !tool || !isUsCalculatorPublished(entry)) return { robots: { index: false, follow: false } };
  return usCalculatorMetadata(tool);
}

export async function generateStaticParams() {
  const { US_CALCULATOR_CATALOG } = await import("@/lib/us/calculator-catalog");
  const fromCatalog = US_CALCULATOR_CATALOG.filter((e) => isUsCalculatorPublished(e))
    .filter((e) => getToolBySlug(e.krSlug)?.domain === "facility")
    .map((e) => ({ slug: e.usSlug }));
  const extra = GROUP_B_TOOLS.filter((t) => t.domain === "facility").map((t) => t.slug);
  const seen = new Set(fromCatalog.map((p) => p.slug));
  return [...fromCatalog, ...extra.filter((slug) => !seen.has(slug)).map((slug) => ({ slug }))];
}

export default async function UsFacilityToolPage({ params }: Props) {
  const { slug } = await params;
  if (validationModel(slug)) {
    const calculator=<UsValidatedCalculator key={slug} slug={slug}/>;
    if(slug==='battery-capacity'){const heading=validationModel(slug)!.title;return <><BatteryCapacityModes region="US" heading={heading}>{calculator}</BatteryCapacityModes><BatteryStorageSupplement region="US" heading={heading}/></>;}
    const model = validationModel(slug)!;
    return <><UsCalculatorSeo title={model.title} description={model.scope} path={`/us/tools/facility/${slug}`} domain="facility" showBreadcrumb />{calculator}</>;
  }
  const groupB=GROUP_B_TOOLS.find(tool=>tool.slug===slug&&tool.domain==='facility');
  if(groupB) return <><UsGroupBPage spec={groupB}/>{slug === "monthly-energy" ? <Phase4bIntentSection kind="monthly" us /> : null}</>;
  const entry = getUsCalculatorByUsSlug(slug);
  const kr = getToolBySlug(slug);
  if (!entry || !kr || kr.domain !== "facility" || !isUsCalculatorPublished(entry)) notFound();

  if (slug === "trend-analysis") {
    return (
      <div className="space-y-6">
        <UsDevBanner />
        <UsTrendAnalysisPage />
      </div>
    );
  }

  const tool = buildUsToolPresentation(slug);
  if (!tool) notFound();
  const formula = getFormulaById(tool.formulaId);
  if (!formula) notFound();

  return (
    <div className="space-y-6">
      <UsDevBanner />
      <JsonLd data={usCalculatorJsonLd(tool)} />
      <UsCalculatorWorkspace tool={tool} formula={formula} />
    </div>
  );
}
