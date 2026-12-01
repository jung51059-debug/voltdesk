import { describe, expect, it } from "vitest";
import { engines } from "@/lib/calculations/engines";
import { localizeMetricUnit, localizeOutcome } from "@/lib/us/messages-en";

describe("US metric unit localization (US-12E D-R01)", () => {
  it("maps Korean physical units instead of generic fallback sentences", () => {
    expect(localizeMetricUnit("극")).toBe("poles");
    expect(localizeMetricUnit("회/h")).toBe("starts/h");
    expect(localizeMetricUnit("원")).toBe("KRW/yr est.");
    expect(localizeMetricUnit("r/min")).toBe("rpm");
  });

  it("motor-slip poles metric uses short English unit", () => {
    const out = engines["motor-slip"](
      { calcMode: "from-rpm", poles: "4", freqPreset: "60", frequency: "60", rpm: "1750" },
      2,
    );
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    const localized = localizeOutcome(out);
    expect(localized?.ok).toBe(true);
    if (!localized?.ok) return;
    const poles = localized.metrics.find((m) => m.id === "poles");
    expect(poles?.unit).toBe("poles");
    expect(poles?.unit).not.toMatch(/Engineering estimate/i);
  });
});