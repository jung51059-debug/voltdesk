import {assertFinalApprovedPath,finalAmendment} from './seo-keyword-3d1-chain.test-support';
import { createHash } from "node:crypto";
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import approved3c from "./seo-keyword-3c-approved.json";
import approved3d1 from "./seo-keyword-3d1-approved.json";
import { runGroupB, GROUP_B_TOOLS, groupBDefaults } from "@/lib/us/group-b-tools";
import { threePhaseKvaFromVI, runUsGeneratorLoadTest } from "@/lib/us/us-generator-load-test";
import { runUsLux, luxToFc } from "@/lib/us/us-lux";
import { runUsSoilResistivity, OHM_M_PER_OHM_FT } from "@/lib/us/us-soil-resistivity";
import { engines } from "@/lib/calculations/engines";

const genSpec = GROUP_B_TOOLS.find((t) => t.slug === "generator-load-test")!;

describe("Phase SEO-Keyword 3-C manifest", () => {
  const hash = (path: string) =>
    createHash("sha256").update(fs.readFileSync(path, "utf8").replaceAll("\r\n", "\n")).digest("hex");
  it("records on-disk hashes for approved Phase 3c paths", () => {
    for(const [path,entry] of Object.entries(approved3c.files)) assertFinalApprovedPath(path,entry.after);
  });
});

describe("generator-load-test US layer", () => {
  it("reproduces Phase 3-A reference arithmetic", () => {
    const values = { ...groupBDefaults(genSpec), voltage: "480", current: "420", pf: "0.8", ratedKva: "625", ratedKw: "500" };
    const out = runGroupB(genSpec, values, 8);
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    const s = Number(String(out.metrics.find((m) => m.id === "s")?.value).replace(/,/g, ""));
    const pct = Number(String(out.metrics.find((m) => m.id === "kvapct")?.value).replace(/,/g, ""));
    const p = Number(String(out.metrics.find((m) => m.id === "p")?.value).replace(/,/g, ""));
    expect(s).toBeCloseTo(349.18144281, 6);
    expect(pct).toBeCloseTo(55.86903085, 6);
    expect(p).toBeCloseTo(279.34515424, 6);
  });

  it("matches 480V 100A 0.8 PF example", () => {
    const s = threePhaseKvaFromVI(480, 100);
    expect(s).toBeCloseTo(83.13843982, 5);
    const values = { ...groupBDefaults(genSpec), voltage: "480", current: "100", pf: "0.8", ratedKva: "100", ratedKw: "80" };
    const out = runGroupB(genSpec, values, 6);
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    expect(Number(String(out.metrics.find((m) => m.id === "s")?.value).replace(/,/g, ""))).toBeCloseTo(s, 5);
    expect(Number(String(out.metrics.find((m) => m.id === "kvapct")?.value).replace(/,/g, ""))).toBeCloseTo(83.13843982, 4);
  });

  it("allows 0 A as no-load arithmetic", () => {
    const values = { ...groupBDefaults(genSpec), current: "0", pf: "0.8" };
    const out = runUsGeneratorLoadTest({ phase: "3", ...values }, 4);
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    expect(Number(String(out.metrics.find((m) => m.id === "kvapct")?.value).replace(/,/g, ""))).toBe(0);
  });
});

describe("lux US layer", () => {
  it("matches 144 lux example and fc conversion", () => {
    const out = runUsLux({ length: "10", width: "10", lengthUnit: "m", widthUnit: "m", lux: "144", lumens: "3000", uf: "0.6", mf: "0.8" }, 4);
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    const n = Number(String(out.metrics.find((m) => m.id === "n")?.value).replace(/,/g, ""));
    const e = Number(String(out.metrics.find((m) => m.id === "e")?.value).replace(/,/g, ""));
    expect(n).toBe(10);
    expect(e).toBeCloseTo(144, 2);
    expect(luxToFc(e)).toBeCloseTo(13.378, 2);
  });

  it("KR engine unchanged for default schema inputs", () => {
    const kr = engines.lux({ length: "12", width: "8", lux: "300", lumens: "3200", uf: "0.55", mf: "0.8" }, 2);
    expect(kr.ok).toBe(true);
    if (kr.ok) {
      const n = Number(String(kr.metrics.find((m) => m.id === "n")?.value).replace(/,/g, ""));
      expect(n).toBe(21);
    }
  });
});

describe("soil-resistivity US layer", () => {
  it("matches 5m 10 ohm example", () => {
    const out = runUsSoilResistivity({ spacing: "5", spacingUnit: "m", resistance: "10" }, 6);
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    const rho = Number(String(out.metrics.find((m) => m.id === "rho")?.value).replace(/,/g, ""));
    expect(rho).toBeCloseTo(314.159265, 4);
    const rhoFt = Number(String(out.metrics.find((m) => m.id === "rho_ft")?.value).replace(/,/g, ""));
    expect(rhoFt).toBeCloseTo(314.159265 * OHM_M_PER_OHM_FT, 3);
  });

  it("matches ft spacing after conversion", () => {
    const outM = runUsSoilResistivity({ spacing: "5", spacingUnit: "m", resistance: "10" }, 6);
    const outFt = runUsSoilResistivity({ spacing: String(5 / 0.3048), spacingUnit: "ft", resistance: "10" }, 6);
    expect(outM.ok && outFt.ok).toBe(true);
    if (!outM.ok || !outFt.ok) return;
    const r1 = Number(String(outM.metrics.find((m) => m.id === "rho")?.value).replace(/,/g, ""));
    const r2 = Number(String(outFt.metrics.find((m) => m.id === "rho")?.value).replace(/,/g, ""));
    expect(r1).toBeCloseTo(r2, 4);
  });
});

describe("Phase 3-B regression guard", () => {
  it("still imports 3-B manifest", () => {
    const approved3b = JSON.parse(fs.readFileSync("lib/calculations/seo-keyword-3b-approved.json", "utf8"));
    expect(approved3b.targets).toContain("phase-unbalance");
    expect(approved3b.targets).toContain("thd");
  });
});
