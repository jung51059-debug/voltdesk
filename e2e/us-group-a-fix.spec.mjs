// @ts-check
import { test, expect } from "@playwright/test";

const viewports = [
  { width: 360, height: 640 },
  { width: 390, height: 844 },
  { width: 768, height: 1024 },
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
];

const calculators = [
  { slug: "single-phase-current", path: "/us/tools/electrical/single-phase-current", calc: "Calculate" },
  { slug: "three-phase-current", path: "/us/tools/electrical/three-phase-current", calc: "Calculate" },
  { slug: "amp-to-kw", path: "/us/tools/electrical/amp-to-kw", calc: "Calculate" },
  { slug: "kw-kva-hp", path: "/us/tools/electrical/kw-kva-hp", calc: "Calculate" },
  { slug: "power-factor", path: "/us/tools/electrical/power-factor", calc: "Calculate" },
  { slug: "power-triangle", path: "/us/tools/electrical/power-triangle", calc: "Calculate" },
  { slug: "power-factor-correction", path: "/us/tools/electrical/power-factor-correction", calc: "Calculate" },
  { slug: "thd", path: "/us/tools/electrical/thd", calc: "Calculate" },
  { slug: "harmonic-filter", path: "/us/tools/electrical/harmonic-filter", calc: "Calculate" },
  { slug: "motor-slip", path: "/us/tools/electrical/motor-slip", calc: "Calculate" },
  { slug: "motor-acceleration", path: "/us/tools/electrical/motor-acceleration", calc: "Calculate" },
  { slug: "transformer-load", path: "/us/tools/electrical/transformer-load", calc: "Calculate" },
  { slug: "transformer-current", path: "/us/tools/electrical/transformer-current", calc: "Calculate" },
  { slug: "transformer-loss", path: "/us/tools/electrical/transformer-loss", calc: "Calculate" },
  { slug: "transformer-parallel", path: "/us/tools/electrical/transformer-parallel", calc: "Calculate" },
  { slug: "transformer-impedance", path: "/us/tools/electrical/transformer-impedance", calc: "Calculate" },
  { slug: "rlc-impedance", path: "/us/tools/electrical/rlc-impedance", calc: "Calculate impedance" },
  { slug: "ct-ratio", path: "/us/tools/electrical/ct-ratio", calc: "Calculate" },
  { slug: "pt-ratio", path: "/us/tools/electrical/pt-ratio", calc: "Calculate" },
  { slug: "busbar", path: "/us/tools/electrical/busbar", calc: "Calculate" },
  { slug: "lux", path: "/us/tools/electrical/lux", calc: "Calculate" },
  { slug: "lighting-density", path: "/us/tools/electrical/lighting-density", calc: "Calculate" },
  { slug: "solar-pv", path: "/us/tools/electrical/solar-pv", calc: "Calculate" },
  { slug: "soil-resistivity", path: "/us/tools/electrical/soil-resistivity", calc: "Calculate" },
  { slug: "field-compare", path: "/us/tools/facility/field-compare", calc: "Calculate" },
  { slug: "duty-cycle", path: "/us/tools/facility/duty-cycle", calc: "Calculate" },
  { slug: "trend-analysis", path: "/us/tools/facility/trend-analysis", calc: "Analyze trend" },
  { slug: "retrofit-compare", path: "/us/tools/facility/retrofit-compare", calc: "Calculate" },
  { slug: "equipment-load", path: "/us/tools/facility/equipment-load", calc: "Calculate" },
  { slug: "energy-intensity", path: "/us/tools/facility/energy-intensity", calc: "Calculate" },
];

const HANGUL = /[\u3131-\uD79D]/;

for (const calc of calculators) {
  for (const vp of viewports) {
    test(`${calc.slug} @ ${vp.width}px`, async ({ page }) => {
      await page.setViewportSize(vp);
      const errors = [];
      page.on("console", (msg) => {
        if (msg.type() === "error") errors.push(msg.text());
      });
      await page.goto(calc.path);
      await expect(page.locator("html")).toHaveAttribute("lang", "en-US");
      const robots = await page.locator('meta[name="robots"]').getAttribute("content");
      expect(robots ?? "").toMatch(/noindex/i);
      const bodyText = await page.locator("body").innerText();
      expect(HANGUL.test(bodyText)).toBe(false);
      const btn = page.getByRole("button", { name: new RegExp(calc.calc, "i") }).first();
      await btn.click();
      await page.waitForTimeout(400);
      const after = await page.locator("body").innerText();
      expect(HANGUL.test(after)).toBe(false);
      expect(errors.filter((e) => !e.includes("favicon"))).toHaveLength(0);
    });
  }
}

test("KR home vs US home lang", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("lang", "ko");
  await page.goto("/us");
  await expect(page.locator("html")).toHaveAttribute("lang", "en-US");
});