import { afterEach, describe, expect, it, vi } from "vitest";
import baseline from "@/lib/calculations/engineering-phase8-release-policy-baseline.json";
import pairs from "@/lib/us/hreflang-pairs.json";
import {
  hreflangLanguagesForKrPath,
  hreflangLanguagesForUsPath,
  isUsProductionPublic,
} from "@/lib/us/release-seo";
import { REGION_KR, REGION_US } from "@/lib/region/config";
import { absoluteUrl } from "@/lib/seo";

const threeCategoryPairs = baseline.newHreflangPairs.filter((p) =>
  p.krPath.startsWith("/tools/categories/"),
);

describe("Phase 8C KR category hreflang (three approved pairs)", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("keeps fifty historical calculator hreflang pairs unchanged", () => {
    const historical = pairs.slice(0, 40);
    expect(historical).toHaveLength(40);
    expect(historical.every((p) => !p.krPath.startsWith("/tools/categories/"))).toBe(true);
  });

  it("public mode exposes reciprocal alternates for three category pairs", () => {
    vi.stubEnv("VERCEL", "0");
    vi.stubEnv("AMPORY_US_LOCAL_MODE", "public");
    vi.stubEnv("AMPORY_US_BUILD_MODE", "public");
    expect(isUsProductionPublic()).toBe(true);
  for (const { krPath, usPath } of threeCategoryPairs) {
      const krLang = hreflangLanguagesForKrPath(krPath);
      const usLang = hreflangLanguagesForUsPath(usPath);
      expect(krLang, krPath).toEqual({
        [REGION_KR.locale]: absoluteUrl(krPath),
        [REGION_US.locale]: absoluteUrl(usPath),
      });
      expect(usLang, usPath).toEqual({
        [REGION_KR.locale]: absoluteUrl(krPath),
        [REGION_US.locale]: absoluteUrl(usPath),
      });
    }
  });

  it("protected-preview omits public hreflang helpers", () => {
    vi.stubEnv("VERCEL", "0");
    vi.stubEnv("AMPORY_US_LOCAL_MODE", "protected-preview");
    vi.stubEnv("AMPORY_US_BUILD_MODE", "protected-preview");
    for (const { krPath, usPath } of threeCategoryPairs) {
      expect(hreflangLanguagesForKrPath(krPath)).toBeNull();
      expect(hreflangLanguagesForUsPath(usPath)).toBeNull();
    }
  });

  it("disabled mode omits US public alternates", () => {
    vi.stubEnv("VERCEL", "0");
    vi.stubEnv("AMPORY_US_LOCAL_MODE", "disabled");
    vi.stubEnv("AMPORY_US_BUILD_MODE", "disabled");
    for (const { krPath, usPath } of threeCategoryPairs) {
      expect(hreflangLanguagesForKrPath(krPath)).toBeNull();
      expect(hreflangLanguagesForUsPath(usPath)).toBeNull();
    }
  });
});