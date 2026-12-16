import { calculateSoilResistivity } from "@/lib/calculations/site-tools";
import { toMeters } from "@/lib/math/units";
import type { CalculationOutcome } from "@/lib/types";

export const OHM_M_PER_OHM_FT = 3.280839895;

export function validateUsSoilResistivityInputs(values: Record<string, string>): Record<string, string> {
  const errors: Record<string, string> = {};
  const spacing = Number((values.spacing ?? "").replace(/,/g, ""));
  const resistance = Number((values.resistance ?? "").replace(/,/g, ""));
  if (!Number.isFinite(spacing) || spacing <= 0) errors.spacing = "Electrode spacing must be a finite number greater than zero.";
  if (!Number.isFinite(resistance) || resistance <= 0) errors.resistance = "Measured resistance must be a finite number greater than zero.";
  return errors;
}

export function runUsSoilResistivity(values: Record<string, string>, precision: number): CalculationOutcome {
  const fieldErrors = validateUsSoilResistivityInputs(values);
  if (Object.keys(fieldErrors).length) return { ok: false, fieldErrors, formError: "Check the highlighted inputs." };
  const unit = values.spacingUnit ?? "m";
  const spacingM = toMeters(Number(values.spacing.replace(/,/g, "")), unit === "ft" ? "ft" : "m");
  const out = calculateSoilResistivity({ ...values, spacing: String(spacingM) }, precision);
  if (!out.ok) return out;
  const rhoM = Number(String(out.metrics.find((m) => m.id === "rho")?.value ?? "").replace(/,/g, ""));
  if (!Number.isFinite(rhoM)) {
    return { ok: false, fieldErrors: {}, formError: "Could not compute a finite resistivity." };
  }
  const rhoFt = rhoM * OHM_M_PER_OHM_FT;
  return {
    ...out,
    metrics: [
      ...out.metrics,
      {
        id: "rho_ft",
        label: "Apparent soil resistivity",
        unit: "Ω·ft",
        value: rhoFt.toLocaleString("en-US", { maximumFractionDigits: precision }),
      },
    ],
  };
}
