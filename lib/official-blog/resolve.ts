import type { RegionCode } from "@/lib/region/config";
import { guidePath } from "@/lib/us/linking/content-links";
import { isUsPublicPath } from "@/lib/us/release-gate";
import { VERIFIED_US_BLOGGER_POSTS, type VerifiedOfficialBlogPost } from "./verified-posts";

export type RelatedBlogReadingItem = {
  url: string;
  title: string;
  relevance: string;
  sourceLabel: string;
};

const MAX_PER_PAGE = 2;

function usCalculatorPath(slug: string) {
  const facility = new Set([
    "data-center-pue",
    "ev-charging-cost",
    "ev-charging-time",
    "ev-charger-amperage",
    "server-rack-power",
  ]);
  const prefix = facility.has(slug) ? "/us/tools/facility" : "/us/tools/electrical";
  return `${prefix}/${slug}`;
}

function isPublicUsCalculator(slug: string) {
  return isUsPublicPath(usCalculatorPath(slug));
}

function isPublicUsGuide(slug: string) {
  return isUsPublicPath(guidePath(slug));
}

function pickPosts(
  posts: VerifiedOfficialBlogPost[],
  predicate: (post: VerifiedOfficialBlogPost) => boolean,
): RelatedBlogReadingItem[] {
  const selected: RelatedBlogReadingItem[] = [];
  for (const post of posts) {
    if (!predicate(post)) continue;
    selected.push({
      url: post.url,
      title: post.title,
      relevance: post.relevanceEn,
      sourceLabel: post.sourceLabel,
    });
    if (selected.length >= MAX_PER_PAGE) break;
  }
  return selected;
}

/** KR: 네이버 개별 글 미확보 → 항상 빈 배열. US: 공개 계산기만. */
export function relatedBlogReadingForCalculator(region: RegionCode, calculatorSlug: string): RelatedBlogReadingItem[] {
  if (region !== "US") return [];
  if (!isPublicUsCalculator(calculatorSlug)) return [];
  return pickPosts(VERIFIED_US_BLOGGER_POSTS, (p) => p.usCalculatorSlugs.includes(calculatorSlug));
}

export function relatedBlogReadingForGuide(region: RegionCode, guideSlug: string): RelatedBlogReadingItem[] {
  if (region !== "US") return [];
  if (!isPublicUsGuide(guideSlug)) return [];
  return pickPosts(VERIFIED_US_BLOGGER_POSTS, (p) => p.usGuideSlugs.includes(guideSlug));
}