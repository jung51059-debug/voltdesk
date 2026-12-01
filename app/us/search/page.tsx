import { getUsDiscoveryCatalog } from "@/lib/us/home/catalog";
import type { Metadata } from "next";
import { UsDevBanner } from "@/components/us/dev-banner";
import { UsSearchClient } from "@/components/us/us-search-client";
import { usPageMetadata } from "@/lib/seo-us";

export const metadata: Metadata = usPageMetadata({
  title: "Search",
  description: "Search US calculators, guides, workspaces, and hubs.",
  path: "/us/search",
});

export default async function UsSearchPage({ searchParams }: { searchParams: Promise<{ q?: string | string[] }> }) {
  const params = await searchParams;
  const query = (Array.isArray(params.q) ? params.q[0] : params.q ?? "").slice(0, 120);
  return (
    <div className="space-y-4">
      <UsDevBanner />
      <h1 className="text-2xl font-semibold">Search</h1>
      <UsSearchClient key={query} initialQuery={query} items={getUsDiscoveryCatalog().searchItems} />
    </div>
  );
}
