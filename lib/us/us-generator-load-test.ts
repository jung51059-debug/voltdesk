import { calculateGeneratorLoadTest } from "@/lib/calculations/field-verify";
import type { CalculationOutcome } from "@/lib/types";

const SQRT3 = Math.sqrt(3);

export function threePhaseKvaFromVI(vLine: number, iLine: number): number {
  return (SQRT3 * vLine * iLine) / 1000;
}

export function validateUsGeneratorLoadTestInputs(values: Record<string, string>): Record<string, string> {
  const errors: Record<string, string> = {};
  const num = (key: string) => Number((values[key] ?? "").trim().replace(/,/g, ""));
  const ratedKva = num("ratedKva");
  const voltage = num("voltage");
  const current = num("current");
  const ratedKw = values.ratedKw?.trim() ? num("ratedKw") : 0;
  const pfRaw = (values.pf ?? "").trim();
  if (!Number.isFinite(ratedKva) || ratedKva <= 0) errors.ratedKva = "Enter a finite nameplate kVA greater than zero.";
  if (values.ratedKw?.trim() && (!Number.isFinite(ratedKw) || ratedKw < 0))
    errors.ratedKw = "Rated kW must be zero or a positive finite number.";
  if (!Number.isFinite(voltage) || voltage <= 0) errors.voltage = "Enter a finite line-to-line voltage greater than zero.";
  if (!(values.current ?? "").trim() || !Number.isFinite(current) || current < 0) errors.current = "Line current must be a finite number ≥ 0.";
  if (pfRaw) {
    const pf = num("pf");
    if (!Number.isFinite(pf) || pf <= 0 || pf > 1) errors.pf = "Power factor must be a finite number between 0 and 1.";
  }
  return errors;
}

/** US wrapper: balanced 3φ arithmetic; allows 0 A no-load; never mixes kW/kVA in load %. */
export function runUsGeneratorLoadTest(values: Record<string, string>, precision: number): CalculationOutcome {
  const fieldErrors = validateUsGeneratorLoadTestInputs(values);
  if (Object.keys(fieldErrors).length) {
    return { ok: false, fieldErrors, formError: "Check the highlighted inputs." };
  }
  const current = Number(values.current.replace(/,/g, ""));
  if (current === 0) {
    const ratedKw = values.ratedKw?.trim() ? Number(values.ratedKw.replace(/,/g, "")) : 0;
    const pfRaw = (values.pf ?? "").trim();
    const base = {
      ok: true as const,
      metrics: [
        { id: "s", label: "Measured apparent power estimate", unit: "kVA", value: (0).toLocaleString("en-US", { maximumFractionDigits: precision }), primary: !pfRaw },
        { id: "kvapct", label: "Apparent loading relative to nameplate", unit: "%", value: (0).toLocaleString("en-US", { maximumFractionDigits: precision }) },
      ],
      inputSummary: [],
      formulaUsed: "S = √3 VLL I / 1000; loading% = 100 × S / Srated",
      interpretation:
        "Zero line current yields zero measured kVA and 0% apparent loading. This is arithmetic only—not a no-load test approval.",
      warnings: [
        {
          level: "warning" as const,
          title: "Not a load-test acceptance tool",
          message:
            "NFPA 110 compliance, load-bank acceptance, commissioning sign-off, and thermal limits are not evaluated.",
        },
      ],
    };
    if (pfRaw) {
      base.metrics.unshift({
        id: "p",
        label: "Measured real power estimate",
        unit: "kW",
        value: (0).toLocaleString("en-US", { maximumFractionDigits: precision }),
        primary: true,
      });
      if (ratedKw > 0) {
        base.metrics.push({
          id: "kwpct",
          label: "Real-power loading relative to rated kW",
          unit: "%",
          value: (0).toLocaleString("en-US", { maximumFractionDigits: precision }),
        });
      }
    }
    return base;
  }
  const out = calculateGeneratorLoadTest(values, precision);
  if (!out.ok) return out;
  for (const m of out.metrics) {
    const n = Number(String(m.value).replace(/,/g, ""));
    if (!Number.isFinite(n)) {
      return {
        ok: false,
        fieldErrors: {},
        formError: "Result is outside the numerical range. Check inputs.",
      };
    }
  }
  return out;
}
