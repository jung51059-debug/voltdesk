import { Phase4bIntentSection } from '@/components/seo/phase4b-sections';
import { ThreePhasePowerGuide } from '@/components/calculators/three-phase-power-guide';
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/seo/json-ld";
import { UsCalculatorWorkspace } from "@/components/calculators/us/us-calculator-workspace";
import { UsDevBanner } from "@/components/us/dev-banner";
import { getFormulaById } from "@/lib/data/formulas";
import { getUsCalculatorByUsSlug, isUsCalculatorPublished } from "@/lib/us/calculator-catalog";
import { buildUsToolPresentation } from "@/lib/us/tool-presentation";
import { usCalculatorJsonLd, usCalculatorMetadata } from "@/lib/us/seo-calculator";
import { GROUP_B_TOOLS } from '@/lib/us/group-b-tools';
import { UsGroupBPage } from '@/components/calculators/us/us-group-b-page';
import { usPageMetadata } from '@/lib/seo-us';
import { US_CABLE_TOOLS } from '@/lib/us/cable-tools';
import { UsCablePage } from '@/components/calculators/us/us-cable-page';
import { US_NEW_TOOLS } from '@/lib/us/new-tools';
import { UsNewToolPage } from '@/components/calculators/us/us-new-tool-page';
import { GROUP_C_TOOLS } from '@/lib/us/group-c-tools';
import { UsGroupCPage } from '@/components/calculators/us/us-group-c-page';
import { UsConduitFillPage } from '@/components/calculators/us/us-conduit-fill-page';
import { isUsProductionPublic } from '@/lib/us/release-seo';
import { validationModel } from '@/lib/us/validated-calculators';
import { UsValidatedCalculator } from '@/components/calculators/us/us-validated-calculator';
import { UsCalculatorSeo } from '@/components/seo/us-calculator-seo';

const DEDICATED_ROUTES = new Set(["rlc-impedance"]);
const NEW_TOOL_SLUGS = new Set<string>(US_NEW_TOOLS.map((tool) => tool.slug));

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const newTool = US_NEW_TOOLS.find((tool) => tool.slug === slug);
  if (newTool) {
    if (slug === 'wire-size-converter') {
      const { usSeo2bContent } = await import('@/lib/us/seo-keyword-2b-content');
      const seo = usSeo2bContent['wire-size-converter'];
      return usPageMetadata({
        title: seo.pageTitle ?? newTool.title,
        description: seo.metaDescription,
        path: `/us/tools/electrical/${slug}`,
      });
    }
    if (slug === 'ohms-law') {
      const { usSeo2cContent } = await import('@/lib/us/seo-keyword-2c-content');
      const seo = usSeo2cContent['ohms-law'];
      return usPageMetadata({
        title: seo.pageTitle ?? newTool.title,
        description: seo.metaDescription,
        path: `/us/tools/electrical/${slug}`,
      });
    }
    return usPageMetadata({
      title: newTool.title,
      description: isUsProductionPublic()
        ? `${newTool.title} with US customary and SI unit options.`
        : `${newTool.title} with US customary and SI unit options. Review-only US surface; not indexed until launch.`,
      path: `/us/tools/electrical/${slug}`,
    });
  }
  const cable=US_CABLE_TOOLS.find(tool=>tool.slug===slug);
  if(cable) return usPageMetadata({title:cable.title,description:slug === 'voltage-drop' ? 'Calculate single-phase or balanced three-phase voltage drop in volts and percent. Enter operating R/X, power factor and one-way length in feet or meters; compare supplied conductor candidates.' : `${cable.title} with US and SI units, nominal AWG geometry and explicit engineering assumptions.`,path:`/us/tools/electrical/${slug}`});
  const groupB = GROUP_B_TOOLS.find(tool=>tool.slug===slug&&tool.domain==='electrical');
  if(groupB) return usPageMetadata({title:groupB.title,description:groupB.overview,path:`/us/tools/electrical/${slug}`});
  const { usSeo2cContent } = await import('@/lib/us/seo-keyword-2c-content');
  const seo2c = usSeo2cContent[slug];
  if (seo2c && (slug === 'amp-to-kw' || slug === 'power-factor')) {
    return usPageMetadata({ title: seo2c.pageTitle!, description: seo2c.metaDescription, path: `/us/tools/electrical/${slug}` });
  }
  const groupC = GROUP_C_TOOLS.find(tool=>tool.slug===slug);
  if(groupC) return usPageMetadata({title:groupC.title,description:groupC.overview,path:`/us/tools/electrical/${slug}`});
  if(slug==='conduit-fill-physical') return usPageMetadata({title:'Conduit Fill (Physical Areas)',description:'User-supplied raceway and conductor areas only — not NEC table lookup.',path:`/us/tools/electrical/${slug}`});
  if (DEDICATED_ROUTES.has(slug)) return { robots: { index: false, follow: false } };
  const entry = getUsCalculatorByUsSlug(slug);
  const tool = buildUsToolPresentation(slug);
  if (!entry || !tool || !isUsCalculatorPublished(entry)) return { robots: { index: false, follow: false } };
  if (slug === 'thd') {
    const { usSeo3bContent } = await import('@/lib/us/seo-keyword-3b-content');
    const seo3b = usSeo3bContent.thd;
    return usPageMetadata({
      title: seo3b?.pageTitle ?? tool.pageHeading,
      description: seo3b?.metaDescription ?? tool.metaDescription,
      path: `/us/tools/electrical/${slug}`,
    });
  }
  if (slug === 'lux' || slug === 'soil-resistivity') {
    const { usSeo3cContent } = await import('@/lib/us/seo-keyword-3c-content');
    const seo3c = usSeo3cContent[slug];
    return usPageMetadata({
      title: seo3c?.pageTitle ?? tool.pageHeading,
      description: seo3c?.metaDescription ?? tool.metaDescription,
      path: `/us/tools/electrical/${slug}`,
    });
  }
  return usCalculatorMetadata(tool);
}

export async function generateStaticParams() {
  const { US_CALCULATOR_CATALOG } = await import("@/lib/us/calculator-catalog");
  const { getToolBySlug } = await import("@/lib/data/tools");
  const fromCatalog = US_CALCULATOR_CATALOG.filter((e) => isUsCalculatorPublished(e))
    .filter((e) => getToolBySlug(e.krSlug)?.domain === "electrical")
    .filter((e) => !DEDICATED_ROUTES.has(e.usSlug))
    .map((e) => ({ slug: e.usSlug }));
  const extra = [
    ...US_NEW_TOOLS.map((t) => t.slug),
    ...GROUP_B_TOOLS.filter((t) => t.domain === "electrical").map((t) => t.slug),
    ...US_CABLE_TOOLS.map((t) => t.slug),
    ...GROUP_C_TOOLS.map((t) => t.slug),
    'conduit-fill-physical',
  ];
  const seen = new Set(fromCatalog.map((p) => p.slug));
  return [...fromCatalog, ...extra.filter((slug) => !seen.has(slug)).map((slug) => ({ slug }))];
}

export default async function UsElectricalToolPage({ params }: Props) {
  const { slug } = await params;
  const validated = validationModel(slug);
  if (validated) return <><UsCalculatorSeo title={slug === 'voltage-drop' ? 'Voltage Drop Calculator — Balanced AC Circuit' : validated.title} description={validated.scope} path={`/us/tools/electrical/${slug}`} domain="electrical" showBreadcrumb /><UsValidatedCalculator key={slug} slug={slug} /></>;
  if (NEW_TOOL_SLUGS.has(slug)) return <UsNewToolPage slug={slug} />;
  if (slug === 'conduit-fill-physical') return <><UsCalculatorSeo title="Conduit Fill — Physical Areas" description="User-supplied raceway and insulated conductor areas; no NEC table lookup." path="/us/tools/electrical/conduit-fill-physical" domain="electrical" /><UsConduitFillPage /></>;
  if(US_CABLE_TOOLS.some(tool=>tool.slug===slug)) return <UsCablePage slug={slug}/>;
  const groupC = GROUP_C_TOOLS.find((tool) => tool.slug === slug);
  if (groupC) return <><UsCalculatorSeo title={groupC.title} path={`/us/tools/electrical/${slug}`} domain="electrical" application={false} /><UsGroupCPage spec={groupC} /></>;
  const groupB = GROUP_B_TOOLS.find(tool=>tool.slug===slug&&tool.domain==='electrical');
  if(groupB) return <UsGroupBPage spec={groupB}/>;
  if (DEDICATED_ROUTES.has(slug)) notFound();
  const entry = getUsCalculatorByUsSlug(slug);
  const tool = buildUsToolPresentation(slug);
  if (!entry || !tool || tool.domain !== 'electrical' || !isUsCalculatorPublished(entry)) notFound();
  const formula = getFormulaById(tool.formulaId);
  if (!formula) notFound();

  return (
    <div className="space-y-6">
      <UsDevBanner />
      <JsonLd data={usCalculatorJsonLd(tool)} />
      <UsCalculatorWorkspace tool={tool} formula={formula} />
      {slug === "three-phase-current" ? <ThreePhasePowerGuide us /> : null}
      {slug === "single-phase-current" ? <Phase4bIntentSection kind="single" us /> : null}
    </div>
  );
}
