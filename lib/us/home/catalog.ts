import allowlist from "@/lib/us/release-allowlist.json";
import { US_SEARCH_INDEX } from "@/lib/us/search-index";
import { US_PUBLISHED_GUIDES } from "@/lib/us/guides/published-guides";
import { US_WORKSPACES } from "@/lib/us/workspaces/inventory";
import { buildUsToolPresentation } from "@/lib/us/tool-presentation";
import { GROUP_C_TOOLS } from "@/lib/us/group-c-tools";
import { getHubCategories } from "@/lib/data/categories";
import { STORAGE_KEYS_US } from "@/lib/storage/region-keys";
import type { UsHomeSearchItem } from "./search";
import { US_DISCOVERY_ALIASES } from "./search";
import { cache } from "react";
import { usBuildMode } from '@/lib/us/release-gate';

export type UsHomeCard = {
  id: string; slug: string; title: string; description: string; href: string;
  category: string; categoryId?: string; icon: string; featured: boolean; guideHrefs: string[]; scope?: string;
};

const publicPaths = new Set(allowlist.filter(row => row.status === "READY_FOR_RELEASE" || row.status === "READY_NOINDEX").map(row => row.path));
const heldSlugs = new Set(allowlist.filter(row => row.status === "BLOCKED_TECHNICAL").map(row => row.path.split("/").at(-1)!));
const featuredSlugs = ["three-phase-current", "single-phase-current", "kw-kva-hp", "power-factor", "motor-current", "transformer-current"];
const homeSummaries: Record<string, string> = {
  "three-phase-current": "Estimate balanced line current from electrical input kW, line-to-line voltage, and power factor.",
  "single-phase-current": "Convert electrical input power to current using the actual load voltage and power factor.",
  "kw-kva-hp": "Relate kW, kVA, and HP using your stated power factor and the tool’s horsepower convention.",
  "power-factor": "Find power factor from real and apparent power or the supported circuit inputs.",
  "motor-current": "Estimate running current from motor shaft power, voltage, power factor, and efficiency.",
  "transformer-current": "Calculate primary and secondary rated line current from nameplate kVA and line-to-line voltages.",
  "wire-size-converter": "Convert nominal AWG, circular mils, kcmil, and mm². This is a geometry conversion.",
  "cable-ampacity": "Compare design current with a tabulated ampacity after applying your correction factors.",
  "conduit-fill-physical": "Find the physical fill percentage from raceway and insulated-conductor areas that you enter.",
  "energy-cost": "Estimate energy and demand charges using your own rates and operating data.",
  "monthly-energy": "Compare two electricity-meter periods on a common 30-day basis.",
  "generator-fuel": "Estimate fuel consumption from a manufacturer fuel rate and operating hours.",
};
const categorySummaries: Record<string, string> = {
  "electrical-basics": "Single- and three-phase current, power relationships, and unit conversions.",
  cable: "Nominal wire geometry, user-supplied ampacity, busbars, and physical conduit fill.",
  transformer: "Rated line current, loading, and losses from nameplate and operating data.",
  motor: "Running current, synchronous speed, slip, and acceleration.",
  protection: "Current- and voltage-transformer ratios for instrumentation.",
  "power-quality": "Power factor, reactive-power correction, and the power triangle.",
  lighting: "Lighting power per floor area from your load and area inputs.",
  generator: "Generator loading and fuel estimates from your equipment data.",
  "facility-ops": "Energy reporting, operating ratios, costs, and maintenance intervals.",
  "field-verify": "Measured-versus-design comparisons and trend summaries.",
};

/** Filter in every build mode, independently of the preview navigation view. */
export function isPublicUsHomePath(path: string) {
  return path.startsWith("/us") && publicPaths.has(path);
}

export function buildUsHomeCatalog() {
  const categories = getHubCategories();
  // Private preview discovery only; never expands the production allowlist.
  const preview = usBuildMode() === 'protected-preview';
  const publicRecords = US_SEARCH_INDEX.filter(item => isPublicUsHomePath(item.href) || preview && ['server-rack-power','tons-refrigeration-to-kw','chiller-cop','chilled-water-flow','battery-round-trip-efficiency','battery-c-rate','ev-charging-time','ev-charger-amperage','vacuum-pressure-converter'].some(slug=>item.href === '/us/tools/facility/'+slug));
  const guides: UsHomeCard[] = US_PUBLISHED_GUIDES.filter(guide => isPublicUsHomePath(`/us/references/${guide.slug}`)).map(guide => ({
    id: guide.contentId, slug: guide.slug, title: guide.title, description: guide.description,
    href: `/us/references/${guide.slug}`, category: "Technical guide", icon: "BookOpen", featured: false, guideHrefs: [],
  }));
  const calculators: UsHomeCard[] = publicRecords.filter(item => item.type === "calculator").map(item => {
    const slug = item.href.split("/").at(-1)!;
    const presentation = buildUsToolPresentation(slug);
    const categoryId = ({ "ohms-law": "cat-electrical-basics", "wire-size-converter": "cat-cable", "conduit-fill-physical": "cat-cable" } as Record<string, string>)[slug] ?? presentation?.categoryId;
    const category = categories.find(category => category.id === categoryId);
    const groupC = GROUP_C_TOOLS.find(tool => tool.slug === slug);
    return {
      id: item.id, slug, href: item.href, title: groupC?.title ?? item.title,
      description: homeSummaries[slug] ?? groupC?.overview ?? item.description,
      category: category?.nameEn ?? "Electrical tools", categoryId,
      icon: category?.icon ?? (slug === "ohms-law" ? "Zap" : "Cable"), featured: featuredSlugs.includes(slug),
      guideHrefs: US_PUBLISHED_GUIDES.filter(guide => isPublicUsHomePath(`/us/references/${guide.slug}`) && guide.relatedCalculatorSlugs.includes(slug)).map(guide => `/us/references/${guide.slug}`),
    };
  });
  const select = (slugs: string[]) => slugs.flatMap(slug => calculators.filter(tool => tool.slug === slug));
  const scopes: Record<string, string> = {
    "wire-size-converter": "Nominal conductor area conversion. Does not determine ampacity or insulated wire size.",
    "cable-ampacity": "Uses the ampacity and correction factors you supply. No NEC table is included.",
    "conduit-fill-physical": "Adds user-supplied insulated conductor areas. Does not apply NEC allowable fill limits.",
  };
  const wires = select(Object.keys(scopes)).map(tool => ({ ...tool, scope: scopes[tool.slug] }));
  const workspaces = US_WORKSPACES.filter(workspace => isPublicUsHomePath(workspace.href)).map(workspace => ({
    id: workspace.contentId, slug: workspace.slug, href: workspace.href, title: workspace.titleEn,
    description: workspace.descriptionEn, category: "Browser-local workspace", icon: workspace.slug === "sld" ? "Network" : "Table",
    featured: false, guideHrefs: [], scope: workspace.limitationEn, partial: workspace.status === "PARTIAL",
  }));
  // One public membership contract serves home, directory and category routes.
  const browseCategories = categories.flatMap(category => {
    const members = calculators.filter(tool => tool.categoryId === category.id);
    const href = `/us/tools/categories/${category.slug}`;
    return members.length && (isPublicUsHomePath(href) || preview && ['cat-data-center','cat-hvac','cat-ev-charging'].includes(category.id)) ? [{
      id: category.id, title: category.nameEn, href, icon: category.icon, count: members.length,
      description: categorySummaries[category.slug] ?? members.slice(0, 3).map(tool => tool.title).join(" · "),
    }] : [];
  });
  const titles = new Map(calculators.map(tool => [tool.href, tool.title]));
  const searchItems: UsHomeSearchItem[] = publicRecords.filter(item => item.type !== "hub").map(item => ({
    id: item.id, title: titles.get(item.href) ?? item.title,
    description: item.href.endsWith('/motor-current') ? "Motor running-current estimate using power, voltage, power factor and efficiency; not an NEC table FLC lookup." : item.description, href: item.href,
    kind: item.type === "guide" ? "Guide" : item.type === "workspace" ? "Workspace" : "Calculator", publication: isPublicUsHomePath(item.href) ? 'approved' : 'pending', terms: item.keywords.filter(term => !heldSlugs.has(term)), aliases: [...item.aliases, ...(US_DISCOVERY_ALIASES[item.href.split('/').at(-1)!] ?? [])].filter(term => !heldSlugs.has(term)),
  }));
  return {
    preview, calculators, featured: select(featuredSlugs), categories: browseCategories, wires,
    facility: select(["energy-cost", "monthly-energy", "generator-fuel"]), workspaces, guides, searchItems,
    storage: { region: "US" as const, keys: STORAGE_KEYS_US, eligibleIds: [...calculators, ...workspaces].map(item => item.id) },
    counts: { calculators: calculators.length, guides: guides.length, workspaces: workspaces.length, publicPages: publicPaths.size },
  };
}

/** Share the same projection between the US layout and page within a request. */
export const getUsDiscoveryCatalog = cache(buildUsHomeCatalog);
