import {assertFinalApprovedPath,finalAmendment} from './seo-keyword-3d1-chain.test-support';
import { createHash } from "node:crypto";
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import approved3b from "./seo-keyword-3b-approved.json";
import approved3c from "./seo-keyword-3c-approved.json";
import approved3d1 from "./seo-keyword-3d1-approved.json";
import { GROUP_B_TOOLS, groupBDefaults, runGroupB } from "@/lib/us/group-b-tools";
import { runUsThd, US_THD_MAX_RMS } from "@/lib/us/us-thd";
import { calculateThd } from "@/lib/calculations/power-quality";
import { engines } from "@/lib/calculations/engines";

const phaseSpec = GROUP_B_TOOLS.find((t) => t.slug === "phase-unbalance")!;

function vunb(values: Record<string, string>) {
  const out = runGroupB(phaseSpec, values, 8);
  expect(out.ok).toBe(true);
  const m = out.ok ? out.metrics.find((x) => x.id === "vunb") : undefined;
  return Number(String(m?.value).replace(/,/g, ""));
}

describe("Phase SEO-Keyword 3-B — manifest", () => {
  const hash = (path: string) =>
    createHash("sha256").update(fs.readFileSync(path, "utf8").replaceAll("\r\n", "\n")).digest("hex");
  it("records on-disk hashes for approved Phase 3b paths", () => {
    for(const [path,entry] of Object.entries(approved3b.files)) assertFinalApprovedPath(path,entry.after);
  });
});

describe("Phase SEO-Keyword 3-B — phase-unbalance US layer", () => {
  it("matches independent examples", () => {
    expect(vunb({ ...groupBDefaults(phaseSpec), vr: "480", vs: "480", vt: "480" })).toBeCloseTo(0, 8);
    expect(vunb({ ...groupBDefaults(phaseSpec), vr: "480", vs: "483", vt: "477" })).toBeCloseTo(0.625, 8);
    expect(vunb({ ...groupBDefaults(phaseSpec), vr: "460", vs: "470", vt: "480" })).toBeCloseTo(2.12765957, 6);
  });

  it("is invariant to input order and uniform voltage scale", () => {
    const a = vunb({ ...groupBDefaults(phaseSpec), vr: "483", vs: "477", vt: "480" });
    const b = vunb({ ...groupBDefaults(phaseSpec), vr: "477", vs: "480", vt: "483" });
    expect(a).toBeCloseTo(b, 8);
    const scaled = vunb({ ...groupBDefaults(phaseSpec), vr: "960", vs: "966", vt: "954" });
    expect(scaled).toBeCloseTo(a, 8);
  });

  it("rejects zero average and invalid numerics at US adapter", () => {
    const zero = runGroupB(phaseSpec, { ...groupBDefaults(phaseSpec), vr: "0", vs: "0", vt: "0" });
    expect(zero.ok).toBe(false);
    const neg = runGroupB(phaseSpec, { ...groupBDefaults(phaseSpec), vr: "-1", vs: "480", vt: "480" });
    expect(neg.ok).toBe(false);
    const nan = runGroupB(phaseSpec, { ...groupBDefaults(phaseSpec), vr: "abc", vs: "480", vt: "480" });
    expect(nan.ok).toBe(false);
  });

  it("KR engine baseline unchanged for default KR-style inputs", () => {
    const kr = engines["phase-unbalance"](
      { unbalanceMethod: "avg-dev", vr: "380", vs: "383", vt: "377", ir: "", is: "", it: "", tolerancePct: "" },
      4,
    );
    expect(kr.ok).toBe(true);
    if (kr.ok) {
      const v = Number(String(kr.metrics.find((m) => m.id === "vunb")?.value).replace(/,/g, ""));
      expect(v).toBeCloseTo(0.7895, 4);
    }
  });
});

describe("Phase SEO-Keyword 3-B — THD US layer", () => {
  const base = { kind: "voltage", fundamental: "100", harmonics: "3, 4" };

  it("matches independent RMS examples", () => {
    expect(thd("0")).toBeCloseTo(0, 8);
    expect(thd("10")).toBeCloseTo(10, 8);
    expect(thd("3, 4")).toBeCloseTo(5, 8);
    expect(thd("10, 10")).toBeCloseTo(14.14213562, 6);
  });

  it("rejects overflow-scale finite inputs without ok:true", () => {
    const huge = runUsThd({ kind: "voltage", fundamental: "1e308", harmonics: "1e308" }, 4);
    expect(huge.ok).toBe(false);
    const engineOnly = calculateThd({ kind: "voltage", fundamental: "1e308", harmonics: "1e308" }, 4);
    expect(engineOnly.ok).toBe(true);
    if (engineOnly.ok) {
      const n = Number(String(engineOnly.metrics.find((m) => m.id === "thd")?.value));
      expect(Number.isFinite(n)).toBe(false);
    }
  });

  it("rejects out-of-range US guard without mutating shared engine", () => {
    const over = runUsThd({ kind: "voltage", fundamental: String(US_THD_MAX_RMS * 10), harmonics: "1" }, 4);
    expect(over.ok).toBe(false);
    expect(!over.ok && over.fieldErrors.fundamental).toBeTruthy();
  });

  it("allows THD above 100% when mathematically valid", () => {
    const out = runUsThd({ kind: "voltage", fundamental: "10", harmonics: "15" }, 6);
    expect(out.ok).toBe(true);
    if (out.ok) {
      const n = Number(String(out.metrics.find((m) => m.id === "thd")?.value).replace(/,/g, ""));
      expect(n).toBeGreaterThan(100);
    }
  });

  function thd(harmonics: string) {
    const out = runUsThd({ ...base, harmonics }, 8);
    expect(out.ok).toBe(true);
    return Number(String(out.ok && out.metrics.find((m) => m.id === "thd")?.value).replace(/,/g, ""));
  }
});