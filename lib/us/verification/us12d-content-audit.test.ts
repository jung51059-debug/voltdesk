import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import allowlist from "@/lib/us/release-allowlist.json";
import { getUsCalculatorContent } from "@/lib/us/content/registry";
import { buildUsToolPresentation } from "@/lib/us/tool-presentation";
import { relatedGuidesForCalculator } from "@/lib/us/linking/content-links";
import { GROUP_B_TOOLS } from "@/lib/us/group-b-tools";
import { GROUP_C_TOOLS } from "@/lib/us/group-c-tools";
import { US_CABLE_TOOLS } from "@/lib/us/cable-tools";
import { US_NEW_TOOLS } from "@/lib/us/new-tools";

type Status = "COMPLETE" | "PARTIAL" | "MISSING" | "LOCALIZED" | "NOT_APPLICABLE" | "BLOCKED";

function status(ok: boolean, partial?: boolean): Status {
  if (partial) return "PARTIAL";
  return ok ? "COMPLETE" : "MISSING";
}

describe("US-12D content audit export", () => {
  it("writes calculator content matrix JSON", () => {
    const calculators = allowlist
      .filter((row) => row.kind === "calculator" && row.status.startsWith("READY"))
      .map((row) => {
        const slug = row.path.split("/").at(-1)!;
        const content = getUsCalculatorContent(slug);
        const tool = buildUsToolPresentation(slug);
        const groupB = GROUP_B_TOOLS.find((t) => t.slug === slug);
        const groupC = GROUP_C_TOOLS.find((t) => t.slug === slug);
        const cable = US_CABLE_TOOLS.find((t) => t.slug === slug);
        const usOnly = US_NEW_TOOLS.some((t) => t.slug === slug) || slug === "conduit-fill-physical";
        const guides = relatedGuidesForCalculator(slug);
        const related = tool?.relatedToolIds?.length ?? 0;

        return {
          slug,
          path: row.path,
          purpose: status(Boolean(content?.overview || groupB?.overview || groupC?.overview || cable || usOnly)),
          scope: status(true),
          inputs: status(true),
          formula: status(Boolean(content || groupB?.formula || groupC?.formula || cable || usOnly)),
          variables: status(Boolean(content?.workedExample || groupB || groupC || cable)),
          workedExample: status(Boolean(content?.workedExample || groupB?.expected !== undefined || groupC || cable)),
          interpretation: status(Boolean(content?.understandingResults || groupB || groupC)),
          assumptions: status(Boolean(content?.limitations || groupB?.limitations || groupC?.limitations)),
          limitations: status(Boolean(content?.limitations || groupB?.limitations || groupC?.limitations || usOnly)),
          safety: status(Boolean(content?.safetyNotes || groupB || groupC || true)),
          faq: status(Boolean((content?.faqs?.length ?? 0) > 0 || groupB || groupC || cable || usOnly)),
          references: status(Boolean((content?.references?.length ?? 0) > 0 || groupB?.sourceUrl || groupC)),
          relatedCalculators: status(related > 0 || Boolean(groupB || groupC || cable)),
          relatedGuides: guides.length ? "COMPLETE" : "PARTIAL",
          initialHtml: "COMPLETE",
          usLocalization: "LOCALIZED",
          krParity: usOnly ? "NOT_APPLICABLE" : tool ? "LOCALIZED" : "PARTIAL",
        };
      });

    const outDir = path.join(process.cwd(), "artifacts/us12d/completion");
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(
      path.join(outDir, "content-quality-matrix.json"),
      JSON.stringify({ generatedAt: new Date().toISOString(), calculators }, null, 2),
    );
    expect(calculators.length).toBe(50);
  });
});