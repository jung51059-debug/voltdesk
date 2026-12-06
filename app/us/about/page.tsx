import { getUsDiscoveryCatalog } from "@/lib/us/home/catalog";
import type { Metadata } from "next";
import { UsPolicyShell } from "@/components/us/policy-shell";
import { UsOperatorDetails } from "@/components/us/operator-details";
import { usPageMetadata } from "@/lib/seo-us";
import { OFFICIAL_BLOG_HOME } from "@/lib/official-blog/config";

export const metadata: Metadata = usPageMetadata({
  title: "About Ampory US",
  description:
    "Who operates Ampory, how its electrical tools are reviewed, and where their use stops short of professional design or code approval.",
  path: "/us/about",
});

export default function Page() {
  const { counts } = getUsDiscoveryCatalog();
  return (
    <UsPolicyShell title="About Ampory US">
      <p>
        Ampory provides electrical and facility engineering calculators, worked examples, and technical guides. The
        English-language US service explains customary and SI units, nominal wire geometry, horsepower, 60 Hz examples,
        and the difference between load, line-to-line, and line-to-neutral voltage. Use the actual units and connection at
        the equipment terminals.
      </p>
      <UsOperatorDetails />
      <h2 className="mt-6 text-lg font-semibold">Official Blog</h2>
      <p>
        The Ampory Blog provides electrical engineering explanations, calculation examples, and practical facility
        engineering guides.
      </p>
      <p className="mt-2">
        <a
          href={OFFICIAL_BLOG_HOME.US.url}
          target="_blank"
          rel="noopener noreferrer"
          className="font-medium text-primary underline"
        >
          {OFFICIAL_BLOG_HOME.US.label}
        </a>
        <span className="text-sm text-muted"> — {OFFICIAL_BLOG_HOME.US.description}</span>
      </p>
      <h2 className="mt-6 text-lg font-semibold">Tools and review</h2>
      <p>
        The reviewed public scope contains {counts.calculators} calculators, {counts.guides} guides, and{" "}
        {counts.workspaces} browser-local planning tools: load schedules, cable schedules, and single-line diagram
        drafts. The diagram tool is PARTIAL: node lists and a simple SVG preview, without a full drawing canvas or
        certification. Radial load flow and other tools awaiting technical review are outside the public scope.
      </p>
      <p className="mt-3">
        We check numerical examples separately from documentary sources, describe model assumptions, and identify sources
        by document and applicable section. A verified unit conversion does not verify an entire design model. See{" "}
        <a className="text-primary underline" href="/us/sources">
          Sources
        </a>{" "}
        for scopes and access limitations.
      </p>
      <h2 className="mt-6 text-lg font-semibold">Limits and corrections</h2>
      <p>
        Ampory is an information service, not an electrical installation, emergency response, or licensed engineering
        consultancy. No US electrical license, Professional Engineer credential, institutional endorsement, or official
        NEC certification is claimed. The US tools do not apply Korean KEC rules or provide automatic NEC compliance
        decisions.
      </p>
      <p className="mt-3">
        Report a suspected error through the{" "}
        <a className="text-primary underline" href="/us/contact">
          English Contact page
        </a>
        . Include the tool URL, units, assumptions, expected result, and observed behavior; omit confidential facility
        and personal information. Independently verify results before practical use.
      </p>
    </UsPolicyShell>
  );
}