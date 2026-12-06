import type { Metadata } from "next";
import Link from "next/link";
import { UsDevBanner } from "@/components/us/dev-banner";
import { usPageMetadata } from "@/lib/seo-us";
import { getUsDiscoveryCatalog } from "@/lib/us/home/catalog";
import { UsHomeCard } from "@/components/us/home/us-home-card";
import { UsDirectoryFilter } from "@/components/us/discovery/us-directory-filter";
import { UsPersonalLibrary } from "@/components/us/discovery/us-personal-library";


export const metadata: Metadata = usPageMetadata({
  title: "Electrical and facility calculators",
  description: "Find electrical power, wire geometry, motor, cable, and energy calculators with formulas, worked examples, and model limits.",
  path: "/us/tools",
});

export default function UsToolsHubPage() {
 const home=getUsDiscoveryCatalog();
 return <div className="space-y-8"><UsDevBanner /><h1 className="text-3xl font-semibold">All calculators</h1><p className="max-w-3xl text-base leading-7 text-muted">Explore all {home.counts.calculators} {home.preview ? 'preview' : 'published'} US calculators by quantity or category. Each tool explains its inputs and limits. Engineering estimates do not establish code compliance.</p><Link href="/us/search" className="inline-flex min-h-11 items-center text-base font-medium text-primary">Search calculators, guides, and workspaces</Link>
 <nav aria-label="Calculator categories" className="flex flex-wrap gap-2">{home.categories.map(c=><Link key={c.id} href={c.href} className="inline-flex min-h-11 items-center rounded-full border border-border bg-card px-4 text-sm text-primary">{c.title} ({c.count})</Link>)}</nav>
 <UsDirectoryFilter items={home.searchItems.filter(item=>item.kind==='Calculator')} categories={home.categories} cards={home.calculators.map(item=>({id:item.id,categoryId:item.categoryId!,node:<UsHomeCard item={item} headingLevel={2}/>}))}/>
 <div className="border-t border-border pt-7"><UsPersonalLibrary items={home.searchItems}/></div></div>;
}
