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

  it("matches policy US paths (76) including /us root", () => {
    vi.stubEnv("VERCEL", "0");
    vi.stubEnv("AMPORY_US_LOCAL_MODE", "public");
    vi.stubEnv("AMPORY_US_BUILD_MODE", "public");
    const all = sitemapEntries();
    const usPolicy = usSitemapIndexablePaths();
    const usFromAll = usPathsFromSitemapEntries(all);
    expect(all).toHaveLength(222);
    expect(all.filter((p) => !p.startsWith("/us") && p !== "/us")).toHaveLength(146);
    expect(usPolicy).toHaveLength(76);
    expect(usFromAll).toHaveLength(76);
    expect(new Set(usFromAll)).toEqual(new Set(usPolicy));
    expect(usPolicy).toContain("/us");
  });
});