import { describe, expect, it } from "vitest";
import { usCopyTextFromResult, usResultCopyText } from "@/lib/us/result-copy";
import type { CalculationResult } from "@/lib/types";

const sample: CalculationResult = {
  ok: true,
  metrics: [
    { id: "i", label: "Line current", value: "27.78", unit: "A", primary: true },
    { id: "p", label: "Real power", value: "6", unit: "kW" },
  ],
  inputSummary: [
    { label: "Voltage", value: "240 V" },
    { label: "Power factor", value: "0.9" },
  ],
  interpretation: "Single-phase current at the stated voltage and power factor.",
  formulaUsed: "I = P / (V × PF)",
  assumptionsUsed: ["Balanced sinusoidal steady state."],
  warnings: [{ level: "info", title: "Model scope", message: "Not an NEC ampacity check." }],
};

describe("usResultCopyText", () => {
  it("uses English section labels and includes inputs, results, and URL", () => {
    const text = usCopyTextFromResult(sample, "Single-phase current", "https://example.test/us/tools/electrical/single-phase-current");
    expect(text).toContain("Single-phase current");
    expect(text).toContain("Inputs");
    expect(text).toContain("Voltage: 240 V");
    expect(text).toContain("Results");
    expect(text).toContain("Line current: 27.78 A");
    expect(text).toContain("Formula:");
    expect(text).toContain("Assumptions");
    expect(text).toContain("https://example.test/us/tools/electrical/single-phase-current");
    expect(text).not.toContain("입력값");
  });

  it("builds plain copy blocks for non-engine results", () => {
    const text = usResultCopyText({
      title: "Ohm's Law Calculator",
      pageUrl: "https://example.test/us/tools/electrical/ohms-law",
      inputs: [{ label: "Voltage", value: "12 V" }],
      results: [{ label: "Current", value: "2 A" }],
    });
    expect(text).toMatch(/Ohm's Law Calculator[\s\S]+Current: 2 A/);
  });
});