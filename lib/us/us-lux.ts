import { calculateLux } from "@/lib/calculations/site-tools";
import { toMeters } from "@/lib/math/units";
import type { CalculationOutcome } from "@/lib/types";

export const LUX_PER_FC = 10.7639104167;
export const FT2_PER_M2 = 1 / 0.09290304;

export function luxToFc(lux: number): number {
  return lux / LUX_PER_FC;
}

export function validateUsLuxInputs(values: Record<string, string>): Record<string, string> {
  const errors: Record<string, string> = {};
  const n = (k: string) => Number((values[k] ?? "").replace(/,/g, ""));
  const length = n("length");
  const width = n("width");
  const lux = n("lux");
  const lumens = n("lumens");
  const uf = values.uf?.trim() ? n("uf") : 0.6;
  const mf = values.mf?.trim() ? n("mf") : 0.8;
  if (!Number.isFinite(length) || length <= 0) errors.length = "Room length must be a finite number greater than zero.";
  if (!Number.isFinite(width) || width <= 0) errors.width = "Room width must be a finite number greater than zero.";
  if (!Number.isFinite(lux) || lux <= 0) errors.lux = "Target illuminance must be a finite lux value greater than zero.";
  if (!Number.isFinite(lumens) || lumens <= 0) errors.lumens = "Luminaire luminous flux must be a finite value greater than zero.";
  if (!Number.isFinite(uf) || uf <= 0 || uf > 1) errors.uf = "Utilization factor must be between 0 and 1.";
  if (!Number.isFinite(mf) || mf <= 0 || mf > 1) errors.mf = "Maintenance factor must be between 0 and 1.";
  return errors;
}

function lengthMeters(values: Record<string, string>): { length: number; width: number } {
  const lenUnit = values.lengthUnit ?? "m";
  const widUnit = values.widthUnit ?? "m";
  const length = toMeters(Number(values.length.replace(/,/g, "")), lenUnit === "ft" ? "ft" : "m");
  const width = toMeters(Number(values.width.replace(/,/g, "")), widUnit === "ft" ? "ft" : "m");
  return { length, width };
}

export function runUsLux(values: Record<string, string>, precision: number): CalculationOutcome {
  const fieldErrors = validateUsLuxInputs(values);
  if (Object.keys(fieldErrors).length) return { ok: false, fieldErrors, formError: "Check the highlighted inputs." };
  const { length, width } = lengthMeters(values);
  const engineIn = { ...values, length: String(length), width: String(width) };
  const out = calculateLux(engineIn, precision);
  if (!out.ok) return out;
  const eMetric = out.metrics.find((m) => m.id === "e");
  const eLux = eMetric ? Number(String(eMetric.value).replace(/,/g, "")) : NaN;
  if (!Number.isFinite(eLux)) {
    return { ok: false, fieldErrors: {}, formError: "Could not compute a finite average illuminance." };
  }
  const fc = luxToFc(eLux);
  return {
    ...out,
    metrics: [
      ...out.metrics,
      {
        id: "e_fc",
        label: "Estimated average illuminance",
        unit: "fc",
        value: fc.toLocaleString("en-US", { maximumFractionDigits: precision }),
      },
    ],
  };
}
