import type { RegionCode } from "@/lib/region/config";

/** 지역별 공식 블로그 홈 (외부). KR/US URL 혼용 금지. */
export const OFFICIAL_BLOG_HOME = {
  KR: {
    url: "https://blog.naver.com/ampory",
    label: "네이버 블로그",
    description: "전기 기초·계산·실무 정보",
  },
  US: {
    url: "https://ampory.blogspot.com/",
    label: "Ampory Blog",
    description: "Electrical guides and practical examples",
  },
} as const satisfies Record<RegionCode, { url: string; label: string; description: string }>;

export function officialBlogForRegion(region: RegionCode) {
  return OFFICIAL_BLOG_HOME[region];
}