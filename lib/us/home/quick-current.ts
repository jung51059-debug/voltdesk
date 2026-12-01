import { calculateThreePhaseCurrent } from "@/lib/calculations/engines";

export type UsQuickCurrentInput = { power: string; voltage: string; pf: string };
export const US_QUICK_CURRENT_DEFAULTS: UsQuickCurrentInput = { power: "30", voltage: "480", pf: "0.90" };

/** English range checks only; the unchanged engine owns the formula. */
export function previewUsThreePhaseCurrent(input: UsQuickCurrentInput): { ok: true; current: string } | { ok: false; errors: Partial<Record<keyof UsQuickCurrentInput, string>> } {
  const errors: Partial<Record<keyof UsQuickCurrentInput, string>> = {};
  const ranges = { power: { max: 1e9, label: "Electrical input power", unit: "kW" }, voltage: { max: 1e6, label: "Line-to-line voltage", unit: "V" }, pf: { max: 1, label: "Power factor", unit: "" } };
  for (const key of ["power", "voltage", "pf"] as const) {
    const number = Number(input[key]);
    const range = ranges[key];
    if (!/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(input[key].trim()) || !Number.isFinite(number) || number <= 0 || number > range.max) {
      errors[key] = `${range.label} must be a finite number greater than 0 and no more than ${range.max.toLocaleString("en-US")}${range.unit ? ` ${range.unit}` : ""}.`;
    }
  }
  if (Object.keys(errors).length) return { ok: false, errors };
  const result = calculateThreePhaseCurrent({ ...input, powerUnit: "kW", voltageUnit: "V", efficiency: "1" }, 2);
  const current = result.ok ? String(result.metrics.find(metric => metric.id === "current")?.value ?? "") : "";
  if (!current || !Number.isFinite(Number(current.replaceAll(",", "")))) return { ok: false, errors: { power: "These inputs exceed the supported numerical range. Check the power, voltage, and power factor." } };
  return { ok: true, current };
}
