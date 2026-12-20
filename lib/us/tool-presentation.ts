import { getToolBySlug } from "@/lib/data/tools";
import { regionalPath } from "@/lib/region/config";
import type { CalculatorTool } from "@/lib/types";
import { getUsCalculatorContent } from "@/lib/us/content/registry";
import { GROUP_B_TOOLS } from '@/lib/us/group-b-tools';
import { US_CABLE_TOOLS } from '@/lib/us/cable-tools';
import { internalCalculatorBySlug } from '@/lib/us/internal-calculators';
import { usSeo2cContent } from '@/lib/us/seo-keyword-2c-content';
import { usSeo3bContent } from '@/lib/us/seo-keyword-3b-content';

/** US-facing tool record for rendering (SEO still noindex at layout level). */
export type UsToolPresentation = {
  slug: string;
  id: string;
  name: string;
  pageHeading: string;
  description: string;
  metaDescription: string;
  href: string;
  domain: CalculatorTool["domain"];
  categoryId: string;
  formulaId: string;
  relatedToolIds: string[];
  faqs: { question: string; answer: string }[];
};

export function buildUsToolPresentation(krSlug: string): UsToolPresentation | null {
  if (['ohms-law', 'resistor-network', 'resistor-color-code'].includes(krSlug)) return null;
  const tool = getToolBySlug(krSlug);
  const internal = internalCalculatorBySlug(krSlug);
  // Existing US-only identities/metadata remain stable when a KR twin is added.
  if (internal) {
    const content = getUsCalculatorContent(krSlug);
    const descriptions: Record<string,string> = {
      'data-center-pue': 'Same-period site-energy PUE with explicit metering boundaries.',
      'solar-panel-calculator': 'Peak-sun-hours PV size and output estimator.',
      'ev-charging-cost': 'EV charging energy and cost from state-of-charge span.',
      'electrical-load-estimator': 'Connected and demand load from equipment rows.',
    };
    const seo2c = usSeo2cContent[krSlug];
    const description = content?.overview ?? descriptions[krSlug];
  const metaDescription = seo2c?.metaDescription ?? description.slice(0, 160);
  const pageHeading = seo2c?.pageTitle ?? internal.title;
    return {
      slug: krSlug, id: internal.id, name: internal.title, pageHeading,
      description, metaDescription, href: internal.href,
      domain: internal.href.includes('/facility/') ? 'facility' : 'electrical',
      categoryId: krSlug==='solar-panel-calculator' ? 'cat-solar' : krSlug==='electrical-load-estimator' ? 'cat-electrical-basics' : 'cat-facility-ops',
      formulaId: '', relatedToolIds: [], faqs: seo2c?.faqs ?? content?.faqs ?? [],
    };
  }
  if (!tool) return null;
  const content = getUsCalculatorContent(krSlug);
  const groupB = GROUP_B_TOOLS.find(t=>t.slug===krSlug);
  const cable = US_CABLE_TOOLS.find(t=>t.slug===krSlug);
  const domain = tool.domain;
  const basePath = domain === "facility" ? `/tools/facility/${krSlug}` : `/tools/electrical/${krSlug}`;
  const name = groupB?.title || cable?.title || tool.nameEn?.trim() || tool.name;
  const description = groupB?.overview || (cable ? `${cable.title} using US and SI units with explicit engineering assumptions.` : undefined) || content?.overview || tool.metaDescription || tool.description;
  const seo2c = usSeo2cContent[krSlug];
  const seo3b = usSeo3bContent[krSlug];
  const pageHeading = seo3b?.pageTitle ?? seo2c?.pageTitle ?? name;
  const metaDescription = seo3b?.metaDescription ?? seo2c?.metaDescription ?? description.slice(0, 160);
  return {
    slug: krSlug,
    id: tool.id,
    name,
    pageHeading,
    description,
    metaDescription,
    href: regionalPath("US", basePath),
    domain,
    categoryId: tool.categoryId,
    formulaId: tool.formulaId,
    relatedToolIds: tool.relatedToolIds,
    faqs: seo3b?.faqs?.length ? seo3b.faqs : seo2c?.faqs?.length ? seo2c.faqs : (content?.faqs ?? []),
  };
}

export function usCategoryLabel(categoryId: string): string {
  const map: Record<string, string> = {
    "cat-electrical-basics": "Electrical fundamentals",
    "cat-power-quality": "Power quality",
    "cat-transformer": "Transformers",
    "cat-motor": "Motors",
    "cat-cable": "Conductors",
    "cat-grounding": "Grounding",
    "cat-lighting": "Lighting",
    "cat-renewable": "Renewable",
    "cat-facility-energy": "Facility energy",
    "cat-field-verify": "Field verification",
    "cat-maintenance": "Maintenance",
  };
  return map[categoryId] ?? "Calculators";
}

export function usCategoryHref(categorySlug: string): string {
  return regionalPath("US", `/tools/categories/${categorySlug}`);
}
