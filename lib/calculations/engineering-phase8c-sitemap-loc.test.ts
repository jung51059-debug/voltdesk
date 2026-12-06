import { afterEach, describe, expect, it, vi } from "vitest";
import { sitemapEntries } from "@/lib/seo";
import { usSitemapIndexablePaths } from "@/lib/us/release-seo";

/** US sitemap loc 집계: `/us` 루트는 `/us/` 접두사 필터에 포함되지 않음 */
export function usPathsFromSitemapEntries(entries: string[]): string[] {
  return entries.filter((path) => path === "/us" || path.startsWith("/us/"));
}

describe("Phase 8C sitemap US loc consistency", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("matches policy paths: 225 total, 149 KR, 76 US (Phase 4 +3 KR guides)", () => {
    vi.stubEnv("VERCEL", "0");
    vi.stubEnv("AMPORY_US_LOCAL_MODE", "public");
    vi.stubEnv("AMPORY_US_BUILD_MODE", "public");
    const all = sitemapEntries();
    const usPolicy = usSitemapIndexablePaths();
    const usFromAll = usPathsFromSitemapEntries(all);
    const phase4Guides = [
      "/references/ups-redundancy-n-plus-one-2n",
      "/references/absolute-gauge-vacuum-pressure-guide",
      "/references/ess-battery-capacity-sizing-guide",
    ];
    expect(all).toHaveLength(225);
    expect(new Set(all).size).toBe(225);
    expect(all.filter((p) => !p.startsWith("/us") && p !== "/us")).toHaveLength(149);
    for (const path of phase4Guides) expect(all).toContain(path);
    expect(usPolicy).toHaveLength(76);
    expect(usFromAll).toHaveLength(76);
    expect(new Set(usFromAll)).toEqual(new Set(usPolicy));
    expect(usPolicy).toContain("/us");
  });
});