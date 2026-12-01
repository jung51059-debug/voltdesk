import { resultLines } from "@/lib/calculators/result-sheet";
import type { CalculationResult } from "@/lib/types";

export type UsCopyLine = { label: string; value: string };

export function usResultCopyText(input: {
  title: string;
  pageUrl: string;
  inputs: UsCopyLine[];
  results: UsCopyLine[];
  formula?: string;
  assumptions?: string[];
  limitations?: string[];
  notes?: string[];
}): string {
  const formula = input.formula?.trim() ?? "";
  const lines = [input.title, "", "Inputs", ...input.inputs.map((row) => `${row.label}: ${row.value}`), "", "Results", ...input.results.map((row) => `${row.label}: ${row.value}`)];
  if (input.assumptions?.length) {
    lines.push("", "Assumptions", ...input.assumptions);
  }
  if (formula) {
    const label = formula.includes("=") ? "Formula" : "Calculation basis";
    lines.push("", `${label}:`, formula);
  }
  if (input.limitations?.length) {
    lines.push("", "Limitations", ...input.limitations);
  }
  if (input.notes?.length) {
    lines.push("", "Notes", ...input.notes);
  }
  lines.push("", "Ampory (US calculators)", input.pageUrl);
  return lines.join("\n");
}

export function usCopyTextFromResult(result: CalculationResult, title: string, pageUrl: string): string {
  const limitations = result.warnings?.map((item) => (item.title ? `${item.title}: ${item.message}` : item.message)).filter(Boolean);
  return usResultCopyText({
    title,
    pageUrl,
    inputs: result.inputSummary,
    results: resultLines(result),
    formula: result.formulaUsed,
    assumptions: result.assumptionsUsed,
    limitations: limitations?.length ? limitations : undefined,
    notes: result.interpretation ? [result.interpretation] : undefined,
  });
}

export function usPlainResultCopyText(title: string, pageUrl: string, inputs: UsCopyLine[], results: UsCopyLine[], notes?: string[]): string {
  return usResultCopyText({ title, pageUrl, inputs, results, notes });
}