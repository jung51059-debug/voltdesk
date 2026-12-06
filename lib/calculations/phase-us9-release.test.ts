import { describe, expect, it, vi } from "vitest";
import { sitemapEntries } from "@/lib/seo";
import inventory from "@/lib/us/release-allowlist.json";
import hreflangPairs from "@/lib/us/hreflang-pairs.json";
import { usSitemapIndexablePaths, isUsPathSearchIndexable } from "@/lib/us/release-seo";
import fs from "node:fs";

describe("US-9 public release SEO (build-time flag required)", () => {
  it("non-public builds keep the legacy KR-only sitemap (37 guides / 149 locs)", () => {
    vi.stubEnv("VERCEL", "0");
    vi.stubEnv("AMPORY_US_LOCAL_MODE", "disabled");
    vi.stubEnv("AMPORY_US_BUILD_MODE", "disabled");
    try {
      expect(sitemapEntries()).toHaveLength(149);
      expect(sitemapEntries().some((path) => path.startsWith("/us"))).toBe(false);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("public builds expose US-12G indexable URLs and KR+US sitemap totals", () => {
    vi.stubEnv("VERCEL", "0");
    vi.stubEnv("AMPORY_US_LOCAL_MODE", "public");
    vi.stubEnv("AMPORY_US_BUILD_MODE", "public");
    try {
      const usIndexable = usSitemapIndexablePaths();
      expect(usIndexable).toHaveLength(76);
      for (const path of usIndexable) expect(isUsPathSearchIndexable(path)).toBe(true);
      expect(sitemapEntries()).toHaveLength(149 + 76);
      const krOnly = sitemapEntries().filter((path) => !path.startsWith("/us"));
      expect(krOnly).toHaveLength(149);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("public build source omits legacy preview marketing phrases in US shell", () => {
    const footer = fs.readFileSync("components/layout/us-footer.tsx", "utf8");
    const home = fs.readFileSync("app/us/page.tsx", "utf8");
    expect(footer).toContain("isUsProductionPublic");
    expect(home).toContain("Browse calculator catalog");
    expect(home).toContain("isUsProductionPublic()");
  });

  it("hreflang pairs stay within indexable allowlist and omit workspaces hub", () => {
    vi.stubEnv("AMPORY_US_BUILD_MODE", "public");
    try {
      const indexable = new Set(usSitemapIndexablePaths());
      expect(hreflangPairs).toHaveLength(53);
      for (const pair of hreflangPairs) {
        expect(indexable.has(pair.usPath), pair.usPath).toBe(true);
        expect(isUsPathSearchIndexable(pair.usPath)).toBe(true);
        expect(pair.usPath).not.toBe("/us/workspaces");
      }
      const ready = inventory.filter((r) => r.status.startsWith("READY_"));
      expect(ready).toHaveLength(104);
      expect(ready.filter((r) => r.proposedIndex)).toHaveLength(76);
    } finally {
      vi.unstubAllEnvs();
    }
  });
});
