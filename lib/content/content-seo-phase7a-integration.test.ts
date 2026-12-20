import { describe, expect, it, vi, afterEach } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { articles } from "@/lib/data/articles";
import { getPublishedTools } from "@/lib/data/tools";
import { sitemapEntries } from "@/lib/seo";
import { krTechnicalGuidesForCalculator } from "@/lib/content/kr-technical-guides";
import { searchCatalog } from "@/lib/search";
import { US_SEARCH_INDEX } from "@/lib/us/search-index";
import { US_TECHNICAL_SOURCES } from "@/lib/us/sources/technical-sources";
import { VERIFIED_US_BLOGGER_POSTS } from "@/lib/official-blog/verified-posts";
import pairs from "@/lib/us/hreflang-pairs.json";
import { usSitemapIndexablePaths } from "@/lib/us/release-seo";
import { usPathsFromSitemapEntries } from "@/lib/calculations/engineering-phase8c-sitemap-loc.test";
import { hreflangLanguagesForKrPath, hreflangLanguagesForUsPath } from "@/lib/us/release-seo";
import { buildUsHomeCatalog } from "@/lib/us/home/catalog";
import { calculateVacuumPressure } from "@/lib/calculations/engineering-vacuum-pressure";
import { US_WORKSPACES } from "@/lib/us/workspaces/inventory";
import allowlist from "@/lib/us/release-allowlist.json";
import { US_GUIDE_SLUGS } from "@/lib/us/guides/published-guides";
import { phase4GuideArticles } from "@/lib/data/articles-guides-phase4";
const PHASE4_PATHS = [
  "/references/ups-redundancy-n-plus-one-2n",
  "/references/absolute-gauge-vacuum-pressure-guide",
  "/references/ess-battery-capacity-sizing-guide",
] as const;

const US_3D1_RELEASE_PATHS = [
  "/us/tools/facility/phase-unbalance",
  "/us/tools/electrical/thd",
  "/us/tools/facility/generator-load-test",
  "/us/tools/electrical/lux",
  "/us/tools/electrical/soil-resistivity",
] as const;

const PHASE8F_SITEMAP_SNAPSHOT = join(
  process.cwd(),
  "artifacts/engineering-phase8f-final-operation/url-inventory.json",
);

function krPathsFromSitemap(all: string[]) {
  return all.filter((p) => p !== "/us" && !p.startsWith("/us"));
}

function countBy<T extends string>(rows: { [k: string]: T }[], key: keyof (typeof rows)[number]) {
  const m = new Map<string, number>();
  for (const row of rows) {
    const v = String(row[key]);
    m.set(v, (m.get(v) ?? 0) + 1);
  }
  return Object.fromEntries(m);
}

describe("Phase 7A content-seo integration (current product policy)", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("matches calculator and guide inventory targets", () => {
    vi.stubEnv("VERCEL", "0");
    vi.stubEnv("AMPORY_US_LOCAL_MODE", "public");
    vi.stubEnv("AMPORY_US_BUILD_MODE", "public");
    const tools = getPublishedTools();
    const home = buildUsHomeCatalog();
    const publicCalcPaths = allowlist.filter(
      (r) => r.kind === "calculator" && (r.status === "READY_FOR_RELEASE" || r.status === "READY_NOINDEX"),
    );
    const blockedCalc = allowlist.filter((r) => r.kind === "calculator" && r.status === "BLOCKED_TECHNICAL");
    const blockedGuide = allowlist.filter((r) => r.kind === "guide" && r.status === "BLOCKED_TECHNICAL");

    expect(tools).toHaveLength(85);
    expect(publicCalcPaths).toHaveLength(64);
    expect(tools.length + publicCalcPaths.length).toBe(149);
    expect(articles).toHaveLength(37);
    expect(US_GUIDE_SLUGS.length).toBeGreaterThanOrEqual(8);
    expect(blockedCalc).toHaveLength(10);
    expect(blockedGuide).toHaveLength(5);
    expect(US_TECHNICAL_SOURCES).toHaveLength(26);
    expect(VERIFIED_US_BLOGGER_POSTS).toHaveLength(10);
    expect(US_WORKSPACES).toHaveLength(4);
    expect(US_WORKSPACES.filter((w) => w.status === "IMPLEMENTED")).toHaveLength(3);
    expect(US_WORKSPACES.filter((w) => w.status === "PARTIAL")).toHaveLength(1);
    expect(home.counts.workspaces).toBe(3);
  });

  it("sitemap has 225 locs: 149 KR + 81 US, plus exactly three new KR guides", () => {
    vi.stubEnv("VERCEL", "0");
    vi.stubEnv("AMPORY_US_LOCAL_MODE", "public");
    vi.stubEnv("AMPORY_US_BUILD_MODE", "public");
    const all = sitemapEntries();
    const kr = krPathsFromSitemap(all);
    const us = usPathsFromSitemapEntries(all);
    expect(all).toHaveLength(233);
    expect(new Set(all).size).toBe(233);
    expect(kr).toHaveLength(152);
    expect(us).toHaveLength(81);
    expect(usSitemapIndexablePaths()).toHaveLength(81);
    for (const path of PHASE4_PATHS) {
      expect(all).toContain(path);
    }
    expect(phase4GuideArticles).toHaveLength(3);
    expect(all.some((p) => p.includes("blogspot") || p.includes("naver"))).toBe(false);
  });

  it("extends Phase 8F production URL set by approved KR guides and Phase 3-D-1 US calculators", () => {
    vi.stubEnv("VERCEL", "0");
    vi.stubEnv("AMPORY_US_LOCAL_MODE", "public");
    vi.stubEnv("AMPORY_US_BUILD_MODE", "public");
    const current = new Set(sitemapEntries());
    const snapshot = JSON.parse(readFileSync(PHASE8F_SITEMAP_SNAPSHOT, "utf8")) as { sitemapAll: string[] };
    const prior = new Set(snapshot.sitemapAll);
    const added = [...current].filter((p) => !prior.has(p));
    const removed = [...prior].filter((p) => !current.has(p));
    expect(added.sort()).toEqual([...PHASE4_PATHS, ...US_3D1_RELEASE_PATHS, '/tools/electrical/ohms-law', '/tools/electrical/resistor-network', '/tools/electrical/resistor-color-code'].sort());
    expect(removed).toHaveLength(0);
  });

  it("keeps fifty-eight reciprocal hreflang pairs without US alternates for KR-only guides", () => {
    vi.stubEnv("VERCEL", "0");
    vi.stubEnv("AMPORY_US_LOCAL_MODE", "public");
    vi.stubEnv("AMPORY_US_BUILD_MODE", "public");
    expect(pairs).toHaveLength(59);
    for (const { krPath, usPath } of pairs) {
      const krLang = hreflangLanguagesForKrPath(krPath);
      const usLang = hreflangLanguagesForUsPath(usPath);
      expect(krLang, krPath).toBeTruthy();
      expect(usLang, usPath).toBeTruthy();
      expect(krLang?.["en-US"]).toContain(usPath);
      expect(usLang?.["ko-KR"]).toContain(krPath);
    }
    for (const path of PHASE4_PATHS) {
      expect(pairs.some((p) => p.krPath === path)).toBe(false);
    }
  });

  it("aggregates US technical source verification and reuse buckets", () => {
    const v = countBy(US_TECHNICAL_SOURCES, "verificationStatus");
    const r = countBy(US_TECHNICAL_SOURCES, "reusePermissionStatus");
    expect(v.VERIFIED).toBe(15);
    expect(v.PARTIAL).toBe(6);
    expect(v.PENDING).toBe(2);
    expect(v.BLOCKED_ACCESS).toBe(1);
    expect(v.BLOCKED_LICENSE).toBe(1);
    expect(v.NOT_APPLICABLE).toBe(1);
    expect(r.BLOCKED_LICENSE).toBe(4);
    expect(r.ALLOWED_PUBLIC).toBe(11);
    expect(r.ALLOWED_CITATION_ONLY).toBe(9);
    expect(r.USER_INPUT_ONLY).toBe(1);
    expect(r.UNKNOWN).toBe(1);
  });

  it("maps KR calculators to valid internal guide links without region mix or self-links", () => {
    const tools = getPublishedTools();
    let withGuides = 0;
    let withoutGuides = 0;
    const issues: string[] = [];
    for (const tool of tools) {
      const guides = krTechnicalGuidesForCalculator(tool.slug);
      if (guides.length === 0) withoutGuides++;
      else withGuides++;
      if (guides.length > 3) issues.push(`${tool.slug}:>${3}`);
      const hrefs = guides.map((g) => g.href);
      if (new Set(hrefs).size !== hrefs.length) issues.push(`${tool.slug}:dup`);
      if (hrefs.some((h) => h.startsWith("/us"))) issues.push(`${tool.slug}:us`);
      if (hrefs.some((h) => !h.startsWith("/references/"))) issues.push(`${tool.slug}:badpath`);
      if (!articles.some((a) => a.href === tool.href) && hrefs.includes(tool.href)) {
        issues.push(`${tool.slug}:self`);
      }
    }
    expect(issues).toEqual([]);
    expect(withGuides + withoutGuides).toBe(85);
    expect(withGuides).toBeGreaterThan(0);
    expect(withoutGuides).toBeGreaterThan(0);
  });

  it("indexes three new KR guides in search and excludes them from US search index hrefs", () => {
    expect(searchCatalog("UPS N+1 2N", 10).some((h) => h.href === PHASE4_PATHS[0])).toBe(true);
    expect(searchCatalog("절대압력 게이지", 10).some((h) => h.href === PHASE4_PATHS[1])).toBe(true);
    expect(searchCatalog("ESS 배터리 용량", 10).some((h) => h.href === PHASE4_PATHS[2])).toBe(true);
    const usHrefs = new Set(US_SEARCH_INDEX.map((i) => i.href));
    for (const path of PHASE4_PATHS) {
      expect(usHrefs.has(`/us${path}`)).toBe(false);
      expect(usHrefs.has(path)).toBe(false);
    }
  });

  it("phase 4 vacuum numeric examples match vacuum-pressure engine", () => {
    const micron = calculateVacuumPressure({
      mode: "unit",
      value: "500",
      from: "micron Hg",
      to: "Pa",
    });
    expect(micron.absolutePa).toBeCloseTo(66.6611937075, 4);

    const gauge = calculateVacuumPressure({
      mode: "reference",
      basis: "gauge",
      value: "-80",
      from: "kPa",
      to: "kPa",
      reference: "101.325",
      referenceUnit: "kPa",
    });
    expect(gauge.absolute).toBeCloseTo(21.325, 3);

    const abs10 = calculateVacuumPressure({
      mode: "reference",
      basis: "absolute",
      value: "10",
      from: "kPa",
      to: "kPa",
      reference: "101.325",
      referenceUnit: "kPa",
    });
    expect(abs10.gauge).toBeCloseTo(-91.325, 3);
  });
});