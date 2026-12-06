import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { UsDevBanner } from "@/components/us/dev-banner";
import { JsonLd } from "@/components/seo/json-ld";
import { usPageMetadata, usWebSiteJsonLd } from "@/lib/seo-us";
import { isUsProductionPublic } from "@/lib/us/release-seo";
import { getUsDiscoveryCatalog as buildUsHomeCatalog } from "@/lib/us/home/catalog";
import { UsHomeSearch } from "@/components/us/home/us-home-search";
import { UsQuickCurrent } from "@/components/us/home/us-quick-current";
import { UsHomeCard } from "@/components/us/home/us-home-card";
import { UsPersonalLibrary } from "@/components/us/discovery/us-personal-library";
import { CategoryIcon } from "@/components/ui/category-icon";

const description =
  "Electrical power, wire geometry, motors, and energy calculators with worked examples, practical limits, and browser-local planning tools.";

export const metadata: Metadata = usPageMetadata({
  title: "Electrical engineering calculators and guides", description, path: "/us",
});

function HomeSection({ id, title, description, href, linkLabel, children }: { id: string; title: string; description: string; href: string; linkLabel: string; children: ReactNode }) {
  return <section aria-labelledby={id}>
    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <div className="max-w-3xl"><h2 id={id} className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h2><p className="mt-2 text-base leading-7 text-muted">{description}</p></div>
      <Link href={href} className="inline-flex min-h-11 items-center text-sm font-semibold text-primary">{linkLabel}</Link>
    </div>
    {children}
  </section>;
}

export default function UsHomePage() {
  const home = buildUsHomeCatalog();
  const catalogCta = isUsProductionPublic() ? "Browse calculator catalog" : "Browse tool catalog (preview)";
  const cards = "grid min-w-0 gap-4 sm:grid-cols-2 lg:grid-cols-3";
  return (
    <div className="min-w-0 space-y-12 sm:space-y-16">
      <JsonLd data={usWebSiteJsonLd(description)} />
      <UsDevBanner />
      <section aria-labelledby="us-home-heading" className="max-w-5xl pt-2 sm:pt-5">
        <p className="text-sm font-semibold tracking-wide text-primary">AMPORY · UNITED STATES</p>
        <h1 id="us-home-heading" className="mt-4 max-w-4xl text-4xl font-semibold leading-tight tracking-tight sm:text-5xl lg:text-6xl">Electrical Calculators &amp; Engineering Tools</h1>
        <p className="mt-5 max-w-3xl text-lg leading-8 text-muted">Practical electrical calculators, technical guides, and planning tools for electricians, engineers, technicians, and facility professionals.</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
          <Link href="/us/tools" className="inline-flex min-h-12 items-center rounded-xl bg-primary px-5 text-base font-semibold text-white">{catalogCta}</Link>
          <p className="text-sm leading-6 text-muted">{home.counts.calculators} calculators · {home.counts.guides} guides · {home.counts.workspaces} planning workspaces</p>
        </div>
      </section>
      <UsHomeSearch items={home.searchItems} />
      <UsQuickCurrent />
      <HomeSection id="us-featured-heading" title="Featured calculators" description="An editorial selection of practical starting points for current, power, motors, and transformers." href="/us/tools" linkLabel="View all calculators">
        <div className={cards}>{home.featured.map(item => <UsHomeCard key={item.id} item={item} />)}</div>
      </HomeSection>
      <HomeSection id="us-categories-heading" title="Browse by category" description={home.preview ? 'Choose a topic in this private preview. Counts include calculators awaiting publication review.' : 'Choose a topic with published calculators. Counts reflect the tools listed in each category.'} href="/us/tools/electrical" linkLabel="Explore electrical tools">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{home.categories.map(category => <Link key={category.id} href={category.href} className="min-w-0 rounded-2xl border border-border bg-card p-5 hover:border-border-strong">
          <span className="flex items-center gap-3"><span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-info text-primary"><CategoryIcon name={category.icon} className="size-5" /></span><span className="text-lg font-semibold">{category.title}</span></span>
          <p className="mt-3 text-sm font-medium text-primary">{category.count} {home.preview ? 'preview' : 'published'} {category.count === 1 ? "calculator" : "calculators"}</p>
          <p className="mt-2 text-base leading-7 text-muted">{category.description}</p>
        </Link>)}</div>
      </HomeSection>
      <HomeSection id="us-wire-heading" title="Wire and conduit tools" description="Keep nominal wire geometry, user-supplied ampacity, and physical raceway fill separate." href="/us/tools/electrical" linkLabel="Explore electrical tools">
        <div className={cards}>{home.wires.map(item => <UsHomeCard key={item.id} item={item} />)}</div>
      </HomeSection>
      <HomeSection id="us-facility-heading" title="Facility and energy tools" description="Work with your operating records, electricity rates, and manufacturer fuel data." href="/us/tools/facility" linkLabel="View facility tools">
        <div className={cards}>{home.facility.map(item => <UsHomeCard key={item.id} item={item} />)}</div>
      </HomeSection>
      <HomeSection id="us-workspaces-heading" title="Engineering workspaces" description="Organize loads, feeders, and diagram drafts in this browser. No account or cloud synchronization is required." href="/us/workspaces" linkLabel="View workspaces">
        <div className={cards}>{home.workspaces.map(item => <UsHomeCard key={item.id} item={item} partial={item.partial} />)}</div>
      </HomeSection>
      <HomeSection id="us-guides-heading" title="Technical guides" description="Understand the quantities, units, examples, and limits behind the calculations." href="/us/references" linkLabel="View all guides">
        <div className={cards}>{home.guides.map(item => <UsHomeCard key={item.id} item={item} favorite={false} />)}</div>
      </HomeSection>
      <section aria-label="Your US library" className="rounded-2xl border border-border bg-card p-5 sm:p-7"><UsPersonalLibrary items={home.searchItems} /></section>
      <section aria-labelledby="us-trust-heading" className="border-t border-border pt-8">
        <h2 id="us-trust-heading" className="text-2xl font-semibold tracking-tight">Clear assumptions. Practical limits.</h2>
        <p className="mt-3 max-w-4xl text-base leading-7 text-muted">Results are engineering estimates. Check inputs, equipment data, the adopted code, and local requirements before making design decisions. These tools do not establish NEC compliance or replace licensed engineering review.</p>
        <nav aria-label="About these tools" className="mt-4 flex flex-wrap gap-x-6 gap-y-1 text-sm font-semibold text-primary">{[["About", "/us/about"], ["Sources", "/us/sources"], ["Disclaimer", "/us/disclaimer"], ["Privacy", "/us/privacy"]].map(([label, href]) => <Link key={href} href={href} className="inline-flex min-h-11 items-center">{label}</Link>)}</nav>
      </section>
    </div>
  );
}
