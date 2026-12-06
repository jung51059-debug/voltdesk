/** Serializable projection of the public US index; no KR registry in the client. */
export type UsHomeSearchItem = {
  id: string;
  title: string;
  description: string;
  href: string;
  kind: "Calculator" | "Guide" | "Workspace";
  terms: string[];
  aliases?: string[];
  publication?: 'approved' | 'pending';
};

export function describeUsSearchCatalog(items: UsHomeSearchItem[]) {
  const count = (kind: UsHomeSearchItem['kind']) => items.filter(item => item.kind === kind).length;
  const visibility = items.some(item => item.publication === 'pending') ? 'preview' : 'published';
  return `Search ${count('Calculator')} ${visibility} calculators, ${count('Guide')} guides, and ${count('Workspace')} workspaces.`;
}

export const normalizeUsQuery = (value: string) => value.toLowerCase().replace(/[^a-z0-9]/g, "");

export const US_DISCOVERY_ALIASES: Record<string, string[]> = {
  "three-phase-current": ["three phase current", "3 phase amps", "480V current"],
  "single-phase-current": ["single phase amps"], "amp-to-kw": ["amps to kW"],
  "kw-kva-hp": ["kVA to kW", "horsepower"], "motor-current": ["motor current", "motor FLA", "horsepower"],
  "transformer-current": ["transformer amps"], "power-factor": ["power factor"],
  "wire-size-converter": ["AWG", "kcmil", "wire gauge"], "cable-ampacity": ["ampacity"],
  "conduit-fill-physical": ["conduit fill"], "ohms-law": ["ohms law"], "ct-ratio": ["CT ratio"],
  "pt-ratio": ["PT ratio"], "energy-cost": ["energy cost"], "generator-fuel": ["generator fuel"],
  "load-schedule": ["load schedule"], "cable-schedule": ["cable schedule"], "sld": ["single line diagram"],
  "voltage-drop": ["voltage drop", "voltage loss"],
  "ups-capacity": ["ups sizing", "UPS sizing"],
  "solar-panel-calculator": ["solar panels", "pv size"],
  "ev-charging-cost": ["ev charging cost"],
};

export function searchUsHome(items: UsHomeSearchItem[], query: string, limit = 6) {
  const needle = normalizeUsQuery(query.trim());
  if (!needle) return [];
  // Negative safety disclaimers are not search recommendations for held models.
  if (["shortcircuit", "cablesizing", "arcflash", "loadflow", "necbreakersizing", "groundingelectrode"].includes(needle)) {
    return [];
  }
  return items.map(item => {
    const title = normalizeUsQuery(item.title), terms = item.terms.map(normalizeUsQuery), aliases = (item.aliases ?? []).map(normalizeUsQuery);
    const score = title === needle ? 1000 : aliases.includes(needle) ? 900 : title.startsWith(needle) ? 700 : title.includes(needle) ? 600 : terms.includes(needle) ? 500 : aliases.some(term => term.includes(needle)) ? 400 : terms.some(term => term.includes(needle)) ? 300 : normalizeUsQuery(item.description).includes(needle) ? 200 : 0;
    return { item, score };
  }).filter(hit => hit.score > 0).sort((a, b) => b.score - a.score || a.item.title.localeCompare(b.item.title, "en")).slice(0, limit).map(hit => hit.item);
}
