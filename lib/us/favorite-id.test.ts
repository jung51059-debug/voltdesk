import { describe, expect, it } from "vitest";
import { buildUsHomeCatalog } from "@/lib/us/home/catalog";
import { usFavoriteToolId } from "@/lib/us/favorite-id";

describe("usFavoriteToolId", () => {
  it("matches discovery catalog IDs for every public calculator", () => {
    const home = buildUsHomeCatalog();
    const bySlug = new Map(home.calculators.map((tool) => [tool.slug, tool.id]));
    for (const slug of bySlug.keys()) {
      expect(usFavoriteToolId(slug)).toBe(bySlug.get(slug));
    }
  });

  it("uses us-tool-* for US-only calculators", () => {
    expect(usFavoriteToolId("ohms-law")).toBe("us-tool-ohms-law");
    expect(usFavoriteToolId("conduit-fill-physical")).toBe("us-tool-conduit-fill-physical");
  });
});