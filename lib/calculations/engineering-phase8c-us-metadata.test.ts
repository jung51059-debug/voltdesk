import { afterEach, describe, expect, it, vi } from "vitest";
import fs from "node:fs";
import { usPageMetadata } from "@/lib/seo-us";
import { usBuildMode, usAccessDecision } from "@/lib/us/release-gate";
import baseline from "@/lib/calculations/engineering-phase8-release-policy-baseline.json";

const ninePaths = baseline.newCalculatorPaths as string[];

const ninePageFiles = [
  "app/us/tools/facility/server-rack-power/page.tsx",
  "app/us/tools/facility/tons-refrigeration-to-kw/page.tsx",
  "app/us/tools/facility/chiller-cop/page.tsx",
  "app/us/tools/facility/chilled-water-flow/page.tsx",
  "app/us/tools/facility/battery-round-trip-efficiency/page.tsx",
  "app/us/tools/facility/battery-c-rate/page.tsx",
  "app/us/tools/facility/ev-charging-time/page.tsx",
  "app/us/tools/facility/ev-charger-amperage/page.tsx",
  "app/us/tools/facility/vacuum-pressure-converter/page.tsx",
];

describe("Phase 8C US calculator page metadata", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });
  it("does not hard-code indexable:false on the nine approved calculators", () => {
    for (const file of ninePageFiles) {
      const body = fs.readFileSync(file, "utf8");
      expect(body, file).not.toMatch(/indexable\s*:\s*false/);
    }
  });

  it("public mode allows index and hreflang for nine calculators via usPageMetadata defaults", () => {
    vi.stubEnv("AMPORY_US_BUILD_MODE", "public");
    try {
      for (const path of ninePaths) {
        const meta = usPageMetadata({
          title: "Test",
          description: "Test description for metadata gate.",
          path,
        });
        expect(meta.robots, path).toEqual({ index: true, follow: true });
        expect(meta.alternates?.languages, path).toBeTruthy();
      }
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("protected-preview is not production-public for sitemap indexability helpers", () => {
    vi.stubEnv("VERCEL", "1");
    vi.stubEnv("VERCEL_PROJECT_ID", "prj_yiJVIAEYHjzA3PALYFjtdfSRFW7a");
    vi.stubEnv("VERCEL_ENV", "preview");
    vi.stubEnv("AMPORY_US_PREVIEW_PROTECTED", "true");
    try {
      expect(usBuildMode()).toBe("protected-preview");
      for (const path of ninePaths) {
        const meta = usPageMetadata({ title: "T", description: "D", path });
        expect(meta.robots).toEqual({ index: false, follow: false });
      }
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("disabled mode blocks public US paths", () => {
    vi.stubEnv("VERCEL", "0");
    vi.stubEnv("AMPORY_US_LOCAL_MODE", "disabled");
    try {
      expect(usBuildMode()).toBe("disabled");
      expect(usAccessDecision("/us/tools/facility/server-rack-power", "disabled").allowed).toBe(false);
    } finally {
      vi.unstubAllEnvs();
    }
  });

  it("ev-charging-cost page does not hard-code indexable:false", () => {
    const body = fs.readFileSync("app/us/tools/facility/ev-charging-cost/page.tsx", "utf8");
    expect(body).not.toMatch(/indexable\s*:\s*false/);
  });

  it("ev-charging-cost metadata is indexable in public mode", () => {
    vi.stubEnv("AMPORY_US_BUILD_MODE", "public");
    try {
      const meta = usPageMetadata({
        title: "EV Charging Cost Calculator",
        description: "Energy from state-of-charge span on the vehicle battery.",
        path: "/us/tools/facility/ev-charging-cost",
      });
      expect(meta.robots).toEqual({ index: true, follow: true });
    } finally {
      vi.unstubAllEnvs();
    }
  });
});