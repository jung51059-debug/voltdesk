import { calculateThd } from "@/lib/calculations/power-quality";
import type { CalculationOutcome } from "@/lib/types";

/** US-only numeric guard for THD inputs (shared KR engine unchanged). */
export const US_THD_MAX_RMS = 1e12;
/** Software domain bound to avoid square-sum underflow, not a regulatory limit. */
export const US_THD_MIN_NONZERO_RMS = 1e-100;
export const US_THD_MAX_HARMONIC_TERMS = 64;

function parseHarmonicMagnitudes(raw: string): number[] | { error: string } {
  const parts = raw
    .split(/[,;\s]+/)
    .map((s) => s.trim())
    .filter(Boolean)
    .map((s) => Number(s.replace(/,/g, "")));
  if (parts.length === 0) {
    return { error: "Enter one or more non-negative harmonic RMS magnitudes, separated by commas or spaces." };
  }
  if (parts.length > US_THD_MAX_HARMONIC_TERMS) {
    return { error: `Enter at most ${US_THD_MAX_HARMONIC_TERMS} harmonic magnitudes.` };
  }
  if (parts.some((n) => !Number.isFinite(n) || n < 0)) {
    return { error: "Each harmonic magnitude must be a finite number ≥ 0." };
  }
  if (parts.some((n) => n > US_THD_MAX_RMS)) {
    return { error: `Each harmonic magnitude must be ≤ ${US_THD_MAX_RMS.toExponential(0)} (finite RMS guard).` };
  }
  if (parts.some((n) => n > 0 && n < US_THD_MIN_NONZERO_RMS)) {
    return { error: `Nonzero harmonic RMS must be at least ${US_THD_MIN_NONZERO_RMS.toExponential(0)}; rescale all magnitudes consistently.` };
  }
  return parts;
}

export function validateUsThdInputs(values: Record<string, string>): Record<string, string> {
  const errors: Record<string, string> = {};
  const fundRaw = (values.fundamental ?? "").trim();
  if (!fundRaw) {
    errors.fundamental = "Enter the fundamental RMS magnitude.";
    return errors;
  }
  const fund = Number(fundRaw.replace(/,/g, ""));
  if (!Number.isFinite(fund) || fund <= 0) {
    errors.fundamental = "Fundamental RMS must be a finite number greater than zero.";
  } else if (fund > US_THD_MAX_RMS) {
    errors.fundamental = `Fundamental RMS must be ≤ ${US_THD_MAX_RMS.toExponential(0)}.`;
  }
  if (fund > 0 && fund < US_THD_MIN_NONZERO_RMS) {
    errors.fundamental = `Fundamental RMS must be at least ${US_THD_MIN_NONZERO_RMS.toExponential(0)}; rescale all magnitudes consistently.`;
  }
  const harmRaw = (values.harmonics ?? "").trim();
  if (!harmRaw) {
    errors.harmonics = "Enter harmonic RMS magnitudes.";
    return errors;
  }
  const parsed = parseHarmonicMagnitudes(harmRaw);
  if ("error" in parsed) errors.harmonics = parsed.error;
  return errors;
}

/** Run THD with US guards; never return ok:true with non-finite THD. */
export function runUsThd(values: Record<string, string>, precision: number): CalculationOutcome {
  const fieldErrors = validateUsThdInputs(values);
  if (Object.keys(fieldErrors).length) {
    return { ok: false, fieldErrors, formError: "Check the highlighted inputs." };
  }
  const out = calculateThd(values, precision);
  if (!out.ok) return out;
  const thdMetric = out.metrics.find((m) => m.id === "thd");
  const thdNum = Number(String(thdMetric?.value ?? "").replace(/,/g, ""));
  if (!Number.isFinite(thdNum)) {
    return {
      ok: false,
      fieldErrors: {},
      formError: "Inputs are out of the numerical range for a stable THD result. Reduce magnitudes and try again.",
    };
  }
  return out;
}
