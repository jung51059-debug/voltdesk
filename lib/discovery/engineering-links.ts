import { getRelatedTools, getToolBySlug } from '@/lib/data/tools';
import { buildUsToolPresentation } from '@/lib/us/tool-presentation';
import { US_ROUTABLE_SLUGS } from '@/lib/us/us-routable-slugs';
import { isUsPublicPath, usBuildMode, type UsReleaseMode } from '@/lib/us/release-gate';

export function engineeringRelatedLinks(slug: string, region: 'KR' | 'US', mode: UsReleaseMode = usBuildMode()) {
  const tool = getToolBySlug(slug);
  if (!tool) return [];
  return getRelatedTools(tool).flatMap(related => {
    if (region === 'KR') return [{ href: related.href, label: related.name }];
    if (!US_ROUTABLE_SLUGS.includes(related.slug)) return [];
    const us = buildUsToolPresentation(related.slug);
    if (!us || !(isUsPublicPath(us.href) || mode === 'protected-preview')) return [];
    return [{ href: us.href, label: us.name }];
  });
}
