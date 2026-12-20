import { afterEach, describe, expect, it, vi } from "vitest";
import { articles, getArticleBySlug } from "@/lib/data/articles";
import { getToolById } from "@/lib/data/tools";
import { sitemapEntries } from "@/lib/seo";
import { krTechnicalGuidesForCalculator } from "@/lib/content/kr-technical-guides";
import { searchCatalog } from "@/lib/search";
import { calculateBatteryAh } from "@/lib/calculations/facility-extra";
import { phase4GuideArticles } from "@/lib/data/articles-guides-phase4";

const PHASE4_SLUGS = [
  "ups-redundancy-n-plus-one-2n",
  "absolute-gauge-vacuum-pressure-guide",
  "ess-battery-capacity-sizing-guide",
] as const;

afterEach(() => vi.unstubAllEnvs());

describe("phase 4 KR reference guides", () => {
  it("registers exactly three new public articles with unique slugs", () => {
    expect(phase4GuideArticles).toHaveLength(3);
    for (const slug of PHASE4_SLUGS) {
      expect(getArticleBySlug(slug)?.href).toBe(`/references/${slug}`);
    }
    const slugs = articles.map((a) => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });

  it("links related tools that exist and are published", () => {
    for (const guide of phase4GuideArticles) {
      for (const toolId of guide.relatedToolIds) {
        const tool = getToolById(toolId);
        expect(tool, toolId).toBeTruthy();
        expect(tool?.status).toBe("published");
      }
    }
  });

  it("adds three paths to local sitemap entries", () => {
    vi.stubEnv('AMPORY_US_BUILD_MODE','public');
    vi.stubEnv('AMPORY_US_LOCAL_MODE','public');
    vi.stubEnv('VERCEL','0');
    const paths = sitemapEntries();
    for (const slug of PHASE4_SLUGS) {
      expect(paths).toContain(`/references/${slug}`);
    }
    expect(paths.length).toBe(233);
  });

  it("ESS guide example matches battery-capacity engine at eta_inv=1", () => {
    const out = calculateBatteryAh(
      {
        loadW: "10000",
        hours: "4",
        dcV: "384",
        etaInv: "1",
        etaBatt: "0.9",
        aging: "1",
        dod: "0.8",
      },
      6,
    );
    expect(out.ok).toBe(true);
    if (out.ok) {
      const kwh = Number(out.metrics.find((m) => m.id === "e")?.value);
      expect(kwh).toBeCloseTo(55.555556, 3);
    }
  });

  it("search finds new guide titles", () => {
    expect(searchCatalog("UPS N+1 2N", 10).some((h) => h.href.includes("ups-redundancy"))).toBe(true);
    expect(searchCatalog("절대압력 게이지", 10).some((h) => h.href.includes("absolute-gauge"))).toBe(true);
    expect(searchCatalog("ESS 배터리 용량", 10).some((h) => h.href.includes("ess-battery"))).toBe(true);
  });

  it("calculator technical guide links include phase 4 ids where configured", () => {
    expect(krTechnicalGuidesForCalculator("vacuum-pressure-converter")[0]?.href).toContain(
      "absolute-gauge-vacuum",
    );
    expect(
      krTechnicalGuidesForCalculator("battery-capacity").some((g) => g.href.includes("ess-battery")),
    ).toBe(true);
  });
});
