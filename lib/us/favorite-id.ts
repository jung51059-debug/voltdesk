import { SITE } from "@/lib/types";
import { usCalculatorPath } from "@/lib/us/us-calculator-path";
import { buildUsToolPresentation } from "@/lib/us/tool-presentation";

/** Favorite IDs must match getUsDiscoveryCatalog / US_SEARCH_INDEX (us-tool-* for US-only tools). */
export function usFavoriteToolId(slug: string): string {
  const presentation = buildUsToolPresentation(slug);
  return presentation?.id ?? `us-tool-${slug}`;
}

export function usCalculatorPageUrl(slug: string): string {
  return `${SITE.url}${usCalculatorPath(slug)}`;
}