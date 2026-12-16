import { REGION_US } from "@/lib/region/config";

/** US-specific default field values without mutating KR schema defaults. */
export function usCalculatorDefaults(slug: string, defaults: Record<string, string>): Record<string, string> {
  const next = { ...defaults };
  if(slug==='single-phase-current') next.voltage='120';
  if(slug==='three-phase-current') next.voltage='208';
  if(['amp-to-kw','power-factor-correction','harmonic-filter'].includes(slug)) next.voltage='480';
  if (slug === "transformer-current") {
    next.ratedKva = "750";
    next.vPrimary = "12470";
    next.vPrimaryUnit = "V";
    next.vSecondary = "480";
    next.vSecondaryUnit = "V";
  }
  if (slug.includes("phase") && slug.includes("current")) {
    next.frequency = next.frequency || String(REGION_US.defaultFrequencyHz);
  }
  if (defaults.frequency === "50" && slug !== "motor-slip") {
    next.frequency = String(REGION_US.defaultFrequencyHz);
  }
  if (slug === "thd") {
    next.fundamental = "100";
    next.harmonics = "3, 4";
  }
  if (slug === "lux") {
    next.lengthUnit = "m";
    next.widthUnit = "m";
    next.length = "10";
    next.width = "10";
    next.lux = "144";
    next.lumens = "3000";
    next.uf = "0.6";
    next.mf = "0.8";
  }
  if (slug === "soil-resistivity") {
    next.spacingUnit = "m";
    next.spacing = "5";
    next.resistance = "10";
  }
  return next;
}
