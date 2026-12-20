import type { CalcInput } from './parse';
export const isPowerBasisTool = (slug: string) => slug === 'single-phase-current' || slug === 'three-phase-current';
/** Contract v1. An unresolved legacy input must be explicitly resolved before calculation. */
export function resolvePowerBasis(input: CalcInput): string {
  if (input.powerBasis !== undefined) return input.powerBasis;
  const eta = input.efficiency?.trim();
  return !eta || Number(eta) === 1 ? 'electrical-input' : 'legacy-unresolved';
}
export function powerBasisHandoff(input: CalcInput): CalcInput {
  return { ...input, powerBasis: resolvePowerBasis(input), powerBasisVersion: '1' };
}
