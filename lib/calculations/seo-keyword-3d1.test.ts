import {assertFinalApprovedPath,finalAmendment} from './seo-keyword-3d1-chain.test-support';
import { createHash } from "node:crypto";
import fs from "node:fs";
import { describe, expect, it, vi, afterEach } from "vitest";
import approved3d1 from "./seo-keyword-3d1-approved.json";
import allowlist from "@/lib/us/release-allowlist.json";
import { getUsRelatedPresentations } from "@/lib/us/related-tools";
import { buildUsToolPresentation } from "@/lib/us/tool-presentation";
import { isUsPublicPath } from "@/lib/us/release-gate";

const RELEASE_CANDIDATES = [
  "phase-unbalance",
  "thd",
  "generator-load-test",
  "lux",
  "soil-resistivity",
] as const;

afterEach(() => vi.unstubAllEnvs());

describe("Phase SEO-Keyword 3-D-1 manifest", () => {
  const hash = (path: string) =>
    createHash("sha256").update(fs.readFileSync(path, "utf8").replaceAll("\r\n", "\n")).digest("hex");
  it("records on-disk hashes for approved Phase 3d1 paths", () => {
    for(const [path,entry] of Object.entries(approved3d1.files)) assertFinalApprovedPath(path,entry.after);
  });
});

describe("Phase SEO-Keyword 3-D-1 release policy", () => {
  it("promotes exactly five BLOCKED calculators to READY_FOR_RELEASE", () => {
    for (const slug of RELEASE_CANDIDATES) {
      const row = allowlist.find((r) => r.path.endsWith(`/${slug}`));
      expect(row?.status).toBe("READY_FOR_RELEASE");
      expect(row?.proposedIndex).toBe(true);
    }
    expect(allowlist.filter((r) => r.kind === "calculator" && r.status === "READY_FOR_RELEASE" && r.proposedIndex)).toHaveLength(64);
    expect(allowlist.filter((r) => r.kind === "calculator" && r.status === "BLOCKED_TECHNICAL")).toHaveLength(10);
  });
});

describe("related rail hygiene (public paths only)", () => {
  it("never surfaces BLOCKED calculators in getUsRelatedPresentations", () => {
    vi.stubEnv("AMPORY_US_BUILD_MODE", "public");
    vi.stubEnv("AMPORY_US_LOCAL_MODE", "public");
    for (const slug of ["thd", "soil-resistivity", "lux", "phase-unbalance", "generator-load-test"]) {
      const tool = buildUsToolPresentation(slug);
      expect(tool, slug).toBeTruthy();
      const related = getUsRelatedPresentations(tool!);
      for (const item of related) {
        expect(isUsPublicPath(item.href), `${slug} -> ${item.href}`).toBe(true);
      }
    }
    const thd = buildUsToolPresentation("thd")!;
    const hrefs = getUsRelatedPresentations(thd).map((t) => t.href);
    expect(hrefs.some((h) => h.includes("harmonic-filter"))).toBe(false);
  });
});