import { describe, expect, it } from "vitest";
import { FACILITY_PUBLIC_REFERENCES, publicReferencesForSlug } from "./facility-public-references";
import { getStandardBasisBySlug } from "./standard-basis";
import { US_TECHNICAL_SOURCES } from "@/lib/us/sources/technical-sources";
import { formulaReviewFor } from "@/lib/us/sources/formula-review";

const PRIORITY_A = [
  "data-center-pue",
  "server-rack-power",
  "tons-refrigeration-to-kw",
  "chiller-cop",
  "chilled-water-flow",
  "battery-round-trip-efficiency",
  "battery-c-rate",
  "battery-capacity",
  "ev-charging-time",
  "ev-charging-cost",
  "ev-charger-amperage",
  "vacuum-pressure-converter",
] as const;

describe("phase 2 facility public references", () => {
  it("covers all priority-A facility slugs", () => {
    for (const slug of PRIORITY_A) {
      expect(publicReferencesForSlug(slug).length).toBeGreaterThan(0);
    }
  });

  it("uses https URLs without duplicates per slug", () => {
    for (const slug of PRIORITY_A) {
      const urls = publicReferencesForSlug(slug).map((r) => r.url);
      expect(new Set(urls).size).toBe(urls.length);
      for (const url of urls) {
        expect(url.startsWith("https://")).toBe(true);
      }
    }
  });

  it("attaches public references to KR standard basis rows", () => {
    for (const slug of PRIORITY_A) {
      const basis = getStandardBasisBySlug(slug);
      expect(basis?.publicReferences?.length).toBe(FACILITY_PUBLIC_REFERENCES[slug]?.length);
    }
  });

  it("adds US facility sourceIds without changing formula-review VERIFIED status", () => {
    for (const slug of ["data-center-pue", "chiller-cop", "ev-charging-time"] as const) {
      const review = formulaReviewFor(slug);
      expect(review?.status).toBe("VERIFIED");
    }
    expect(US_TECHNICAL_SOURCES.some((s) => s.sourceId === "green-grid-pue-overview")).toBe(true);
    expect(US_TECHNICAL_SOURCES.some((s) => s.sourceId === "doe-afdc-ev-charging")).toBe(true);
  });
});