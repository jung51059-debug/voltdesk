import { beforeEach, describe, expect, it, vi } from "vitest";
import { OFFICIAL_BLOG_HOME } from "./config";
import {
  relatedBlogReadingForCalculator,
  relatedBlogReadingForGuide,
} from "./resolve";
import { US_BLOCKED_CALCULATOR_SLUGS_FOR_BLOG, VERIFIED_US_BLOGGER_POSTS } from "./verified-posts";

describe("official blog phase 1", () => {
  beforeEach(() => {
    vi.stubEnv("AMPORY_US_BUILD_MODE", "public");
  });

  it("keeps regional home URLs separate", () => {
    expect(OFFICIAL_BLOG_HOME.KR.url).toContain("blog.naver.com");
    expect(OFFICIAL_BLOG_HOME.US.url).toContain("blogspot.com");
    expect(OFFICIAL_BLOG_HOME.KR.url).not.toContain("blogspot");
    expect(OFFICIAL_BLOG_HOME.US.url).not.toContain("naver");
  });

  it("does not attach blogger posts to KR calculators", () => {
    expect(relatedBlogReadingForCalculator("KR", "kw-kva-hp")).toEqual([]);
    expect(relatedBlogReadingForCalculator("KR", "ev-charging-cost")).toEqual([]);
  });

  it("maps public US calculators with verified URLs only", () => {
    const ev = relatedBlogReadingForCalculator("US", "ev-charging-cost");
    expect(ev).toHaveLength(1);
    expect(ev[0]?.url).toMatch(/^https:\/\/ampory\.blogspot\.com\//);
  });

  it("returns empty for calculators without mapping", () => {
    expect(relatedBlogReadingForCalculator("US", "pm-interval")).toEqual([]);
  });

  it("does not map blocked calculator slugs in registry data", () => {
    for (const slug of US_BLOCKED_CALCULATOR_SLUGS_FOR_BLOG) {
      expect(VERIFIED_US_BLOGGER_POSTS.some((p) => p.usCalculatorSlugs.includes(slug))).toBe(false);
    }
  });

  it("limits to at most two links per page", () => {
    const items = relatedBlogReadingForCalculator("US", "kw-kva-hp");
    expect(items.length).toBeLessThanOrEqual(2);
  });

  it("does not show blog blocks on held US guides", () => {
    expect(relatedBlogReadingForGuide("US", "voltage-drop-basics")).toEqual([]);
  });

  it("shows blog block on public US guides when mapped", () => {
    const items = relatedBlogReadingForGuide("US", "kw-vs-kva");
    expect(items.length).toBeGreaterThan(0);
  });
});