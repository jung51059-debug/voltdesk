import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { buildUsHomeCatalog, isPublicUsHomePath } from "@/lib/us/home/catalog";
import { searchUsHome } from "@/lib/us/home/search";
import allowlist from "@/lib/us/release-allowlist.json";
const home = buildUsHomeCatalog();
export const discoveryQueries = [
  ["three phase current", "three-phase-current"], ["3 phase amps", "three-phase-current"], ["480V current", "three-phase-current"],
  ["single phase amps", "single-phase-current"], ["amps to kW", "amp-to-kw"], ["kVA to kW", "kw-kva-hp"],
  ["horsepower", "kw-kva-hp"], ["motor current", "motor-current"], ["motor FLA", "motor-current"],
  ["transformer amps", "transformer-current"], ["power factor", "power-factor"], ["AWG", "wire-size-converter"],
  ["kcmil", "wire-size-converter"], ["wire gauge", "wire-size-converter"], ["ampacity", "cable-ampacity"],
  ["conduit fill", "conduit-fill-physical"], ["ohms law", "ohms-law"], ["CT ratio", "ct-ratio"], ["PT ratio", "pt-ratio"],
  ["energy cost", "energy-cost"], ["generator fuel", "generator-fuel"], ["load schedule", "load-schedule"],
  ["cable schedule", "cable-schedule"], ["single line diagram", "sld"],
] as const;
describe("US discovery contract", () => {
  it("does not serialize held calculator identifiers through guide keywords", () => {
    const held = new Set(allowlist.filter(row => row.status === "BLOCKED_TECHNICAL").map(row => row.path.split('/').at(-1)));
    for (const item of home.searchItems) for (const term of [...item.terms, ...(item.aliases ?? [])]) expect(held.has(term)).toBe(false);
  });
  it("assigns public calculators exactly once and reconciles home category totals", () => {
    expect(home.calculators.every(tool => home.categories.some(category => category.id === tool.categoryId))).toBe(true);
    expect(home.categories.reduce((sum, category) => sum + category.count, 0)).toBe(home.calculators.length);
    expect(home.calculators.length).toBe(50);
    expect(home.searchItems.length).toBeGreaterThanOrEqual(43);
  });
  it.each(discoveryQueries)("ranks %s for the corresponding public model %s", (query, slug) => {
    expect(searchUsHome(home.searchItems, query, 43)[0]?.href.endsWith('/'+slug)).toBe(true);
  });
  it.each(["short circuit", "cable sizing", "arc flash", "load flow", "NEC breaker sizing", "grounding electrode"])("does not turn held intent %s into a negative-disclaimer recommendation", query => {
    const results = searchUsHome(home.searchItems, query, 50);
    expect(results.every(item => isPublicUsHomePath(item.href))).toBe(true);
    expect(results).toEqual([]);
  });
  it("resolves activated cable intents to public calculators", () => {
    const vd = searchUsHome(home.searchItems, "voltage drop", 50);
    expect(vd.some((item) => item.href.includes("voltage-drop"))).toBe(true);
    const ups = searchUsHome(home.searchItems, "UPS sizing", 50);
    expect(ups.some((item) => item.href.includes("ups-capacity"))).toBe(true);
  });
  it("normalizes punctuation and keeps the motor FLA model limitation", () => {
    expect(searchUsHome(home.searchItems, "  THREE-PHASE Current ")[0].href).toBe('/us/tools/electrical/three-phase-current');
    expect(searchUsHome(home.searchItems, "motor FLA")[0].description).toContain("not an NEC table FLC lookup");
    expect(searchUsHome(home.searchItems, "ohm's law")[0].href).toBe('/us/tools/electrical/ohms-law');
  });
});

describe("US library storage resilience", () => {
  let data: Map<string, string>;
  beforeEach(() => { vi.resetModules(); data = new Map(); const fake = Object.assign(new EventTarget(), { localStorage: { getItem: (key: string) => data.get(key) ?? null, setItem: (key: string, value: string) => data.set(key, value) } }); vi.stubGlobal("window", fake); });
  afterEach(() => vi.unstubAllGlobals());
  it("deduplicates legacy favorites while preserving unknown IDs and KR data", async () => {
    const store = await import('./library-storage'); data.set('voltdesk:favorites', '["kr-keep"]'); data.set('voltdesk:favorites:us', '["old-id","old-id","held-id"]');
    expect(store.readUsFavoriteIds()).toEqual(['old-id', 'held-id']); store.toggleUsFavorite('new-id');
    expect(data.get('voltdesk:favorites')).toBe('["kr-keep"]'); expect(store.readUsFavoriteIds()).toEqual(['new-id', 'old-id', 'held-id']);
    store.toggleUsFavorite('new-id'); expect(store.readUsFavoriteIds()).toEqual(['old-id', 'held-id']);
  });
  it.each(['not-json', '{"wrong":true}', '[1,null,"valid-id"]'])("handles damaged data %s without automatic overwrite", async raw => {
    const store = await import('./library-storage'); data.set('voltdesk:favorites:us', raw); expect(() => store.readUsFavoriteIds()).not.toThrow(); expect(data.get('voltdesk:favorites:us')).toBe(raw);
    store.toggleUsFavorite('new-id'); expect(data.get('voltdesk:favorites:us:recovery')).toBe(raw); expect(store.readUsFavoriteIds()).toContain('new-id');
  });
  it("caps recent calculators at12, deduplicates, filters stale IDs and clears onlyUS", async () => {
    const store = await import('./library-storage'), ids = home.calculators.slice(0, 15).map(tool => tool.id); data.set('voltdesk:recent-tools', '["kr-recent"]'); data.set('voltdesk:recent-tools:us', '["stale-id"]');
    for (const id of ids) store.recordUsRecent(id, ids); store.recordUsRecent(ids[0], ids); store.recordUsRecent('held-id', ids);
    expect(store.readUsRecentIds()).toHaveLength(12); expect(store.readUsRecentIds()[0]).toBe(ids[0]); expect(new Set(store.readUsRecentIds()).size).toBe(12);
    store.clearUsRecent(); expect(store.readUsRecentIds()).toEqual([]); expect(data.get('voltdesk:recent-tools')).toBe('["kr-recent"]');
  });
  it("continues in memory when localStorage access is unavailable", async () => {
    Object.defineProperty(window, 'localStorage', { get() { throw new Error('Denied'); }, configurable: true });
    const store = await import('./library-storage'); expect(store.readUsFavoriteIds()).toEqual([]); expect(store.toggleUsFavorite('public-id')).toBe(true); expect(store.readUsFavoriteIds()).toEqual(['public-id']);
    store.recordUsRecent('public-id', ['public-id']); expect(store.readUsRecentIds()).toEqual(['public-id']); store.clearUsRecent(); expect(store.readUsRecentIds()).toEqual([]);
  });
});
