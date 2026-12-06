import { describe, expect, it } from "vitest";
import { krTechnicalGuidesForCalculator } from "./kr-technical-guides";
import { relatedGuidesForCalculator, validateInternalLink } from "@/lib/us/linking/content-links";
import { getRelatedTools, getToolBySlug } from "@/lib/data/tools";
import { ENGINEERING_RELATED_SLUGS } from "@/lib/discovery/engineering-related";
import { isUsNavigationVisible } from "@/lib/us/release-gate";
import { usCalculatorPath } from "@/lib/us/us-calculator-path";

const KR_REPRESENTATIVE = [
  "voltage-drop",
  "single-phase-current",
  "three-phase-current",
  "power-factor",
  "transformer-sizing",
  "motor-current",
  "data-center-pue",
  "server-rack-power",
  "chiller-cop",
  "battery-capacity",
  "ev-charging-time",
  "vacuum-pressure-converter",
] as const;

describe("phase 3 internal guide links", () => {
  it("KR technical guides resolve to public /references paths only", () => {
    for (const slug of KR_REPRESENTATIVE) {
      const guides = krTechnicalGuidesForCalculator(slug);
      for (const g of guides) {
        expect(g.href.startsWith("/references/")).toBe(true);
        expect(g.title.length).toBeGreaterThan(0);
      }
      expect(new Set(guides.map((g) => g.href)).size).toBe(guides.length);
    }
  });

  it("US related guides stay on public navigation paths", () => {
    const usSlugs = [
      "data-center-pue",
      "ev-charging-cost",
      "voltage-drop",
      "motor-current",
      "wire-size-converter",
    ] as const;
    for (const slug of usSlugs) {
      for (const guideSlug of relatedGuidesForCalculator(slug)) {
        const href = `/us/references/${guideSlug}`;
        expect(validateInternalLink(href)).toBe("ok");
        expect(isUsNavigationVisible(href)).toBe(true);
      }
    }
  });

  it("engineering related tools avoid self and duplicates", () => {
    for (const slug of Object.keys(ENGINEERING_RELATED_SLUGS)) {
      const tool = getToolBySlug(slug)!;
      const related = getRelatedTools(tool);
      expect(related.every((t) => t.slug !== slug)).toBe(true);
      expect(new Set(related.map((t) => t.id)).size).toBe(related.length);
      for (const r of related) {
        expect(r.status).toBe("published");
      }
    }
  });

  it("no held US calculator links from public guide helper", () => {
    const guides = relatedGuidesForCalculator("three-phase-current");
    for (const g of guides) {
      expect(g).not.toMatch(/held|blocked/i);
    }
    for (const slug of ["data-center-pue", "ev-charging-time"] as const) {
      for (const calc of relatedGuidesForCalculator(slug)) {
        void calc;
      }
      const calcSlugs = relatedGuidesForCalculator(slug);
      for (const guideSlug of calcSlugs) {
        const href = `/us/references/${guideSlug}`;
        expect(isUsNavigationVisible(href)).toBe(true);
      }
    }
    const pueHref = usCalculatorPath("data-center-pue");
    expect(isUsNavigationVisible(pueHref)).toBe(true);
  });
});