import { describe, expect, it } from "vitest";
import allowlist from "@/lib/us/release-allowlist.json";
import { buildUsHomeCatalog, isPublicUsHomePath } from "./catalog";
import { searchUsHome } from "./search";
import { previewUsThreePhaseCurrent, US_QUICK_CURRENT_DEFAULTS } from "./quick-current";

describe("US homepage public data contract", () => {
  const home = buildUsHomeCatalog();
  it("preserves the approved public inventory and excludes every blocked route", () => {
    expect(home.counts).toEqual({ calculators: 59, guides: 8, workspaces: 3, publicPages: 104 });
    const all = [...home.calculators, ...home.guides, ...home.workspaces, ...home.categories, ...home.searchItems];
    const blocked = new Set(allowlist.filter(row => row.status === "BLOCKED_TECHNICAL").map(row => row.path));
    for (const item of all) {
      expect(isPublicUsHomePath(item.href), item.href).toBe(true);
      expect(blocked.has(item.href), item.href).toBe(false);
      expect(item.title).not.toMatch(/[\u3131-\uD79D]/);
      expect(item.description).not.toMatch(/[\u3131-\uD79D]/);
    }
  });
  it("selects six editorial tools and three distinct wire models", () => {
    expect(home.featured.map(item => item.slug)).toEqual(["three-phase-current", "single-phase-current", "kw-kva-hp", "power-factor", "motor-current", "transformer-current"]);
    expect(home.wires.map(item => item.slug)).toEqual(["wire-size-converter", "cable-ampacity", "conduit-fill-physical"]);
    expect(home.wires.every(item => item.scope)).toBe(true);
    expect(home.workspaces.find(item => item.slug === "sld")?.partial).toBe(true);
  });
  it("offers only nonempty categories, approved related guides and region-separated storage", () => {
    expect(home.categories.length).toBeGreaterThan(0);
    expect(home.categories.every(category => category.count > 0)).toBe(true);
    for (const tool of home.calculators) for (const href of tool.guideHrefs) expect(home.guides.some(guide => guide.href === href)).toBe(true);
    expect(home.storage.keys.favorites).toBe("voltdesk:favorites:us");
    expect(home.storage.keys.recentTools).toBe("voltdesk:recent-tools:us");
    expect(home.storage.eligibleIds).toHaveLength(62);
    expect(new Set(home.storage.eligibleIds).size).toBe(62);
  });
  it.each(["AWG", "motor", "transformer", "three phase", "kVA"])("searches published US content for %s", query => {
    const hits = searchUsHome(home.searchItems, query);
    expect(hits.length).toBeGreaterThan(0);
    expect(hits.every(hit => isPublicUsHomePath(hit.href))).toBe(true);
  });
  it("returns no fabricated results; activated cable tools appear in search", () => {
    expect(searchUsHome(home.searchItems, "zzzz-no-such-tool")).toEqual([]);
    expect(searchUsHome(home.searchItems, "")).toEqual([]);
    const vd = searchUsHome(home.searchItems, "voltage drop");
    expect(vd.some((hit) => hit.href === "/us/tools/electrical/voltage-drop")).toBe(true);
    expect(searchUsHome(home.searchItems, "short circuit")).toEqual([]);
  });
});

describe("US home quick current adapter", () => {
  it.each([[30, 480, 0.9], [30, 208, 0.9], [30, 240, 0.9], [10, 277, 1], [60, 480, 0.9]])("matches independent electrical-input current for %s kW / %s V / PF %s", (power, voltage, pf) => {
    const result = previewUsThreePhaseCurrent({ power: String(power), voltage: String(voltage), pf: String(pf) });
    expect(result.ok).toBe(true);
    if (result.ok) expect(Math.abs(Number(result.current.replaceAll(",", "")) - power * 1000 / (Math.sqrt(3) * voltage * pf))).toBeLessThanOrEqual(0.00501);
  });
  it("uses efficiency1 for the 30 kW / 480 V / 0.9 example", () => {
    expect(previewUsThreePhaseCurrent(US_QUICK_CURRENT_DEFAULTS)).toEqual({ ok: true, current: "40.09" });
  });
  it.each(["", " ", "0", "-1", "NaN", "Infinity", "abc", "0x10", "1e309", "1e10"])("rejects abnormal power %j", power => {
    expect(previewUsThreePhaseCurrent({ ...US_QUICK_CURRENT_DEFAULTS, power }).ok).toBe(false);
  });
  it.each(["", "0", "-480", "Infinity", "1000001"])("rejects invalid voltage %j", voltage => {
    expect(previewUsThreePhaseCurrent({ ...US_QUICK_CURRENT_DEFAULTS, voltage }).ok).toBe(false);
  });
  it.each(["", "0", "-0.9", "1.01", "NaN", "Infinity"])("rejects invalid PF %j", pf => {
    expect(previewUsThreePhaseCurrent({ ...US_QUICK_CURRENT_DEFAULTS, pf }).ok).toBe(false);
  });
});
