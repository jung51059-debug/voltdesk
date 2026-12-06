import { getToolById } from "@/lib/data/tools";
import {isUsPublicPath, usBuildMode} from './release-gate';
import {ENGINEERING_RELATED_SLUGS} from '@/lib/discovery/engineering-related';
import {US_ROUTABLE_SLUGS} from './us-routable-slugs';
import { getUsCalculatorByKrSlug } from "@/lib/us/calculator-catalog";
import { isUsCalculatorRoutable } from "@/lib/us/publication";
import { buildUsToolPresentation, type UsToolPresentation } from "@/lib/us/tool-presentation";

export function getUsRelatedPresentations(tool: UsToolPresentation): UsToolPresentation[] {
  const out: UsToolPresentation[] = [];
  const ids = ENGINEERING_RELATED_SLUGS[tool.slug]?.map(slug => `tool-${slug}`) ?? tool.relatedToolIds;
  for (const id of ids) {
    const kr = getToolById(id);
    if (!kr) continue;
    const entry = getUsCalculatorByKrSlug(kr.slug);
    if (!(entry ? isUsCalculatorRoutable(entry) : US_ROUTABLE_SLUGS.includes(kr.slug))) continue;
    const pres = buildUsToolPresentation(kr.slug);
    if (pres && (isUsPublicPath(pres.href) || usBuildMode() === 'protected-preview')) out.push(pres);
  }
  return out;
}
