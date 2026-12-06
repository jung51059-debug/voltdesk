"use client";

import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { searchUsHome, type UsHomeSearchItem } from "@/lib/us/home/search";

export function UsHomeSearch({ items }: { items: UsHomeSearchItem[] }) {
  const [query, setQuery] = useState("");
  const hits = searchUsHome(items, query);
  const visibility = items.some(item => item.publication === 'pending') ? 'preview' : 'published';
  return (
    <section aria-label="Find a US tool" className="min-w-0">
      <form action="/us/search" className="space-y-3">
        <label htmlFor="us-home-search" className="block text-sm font-semibold">What do you need to calculate?</label>
        <div className="flex min-w-0 flex-col gap-2 sm:flex-row">
          <div className="relative min-w-0 flex-1">
            <Search aria-hidden className="pointer-events-none absolute left-4 top-4 size-5 text-muted" />
            <input id="us-home-search" name="q" type="search" maxLength={120} value={query} onChange={event => setQuery(event.target.value)} onKeyDown={event => { if (event.key === "Escape") setQuery(""); }} autoComplete="off" placeholder="Current, motor, AWG, kVA…" aria-describedby="us-home-search-help" className="h-14 w-full min-w-0 rounded-2xl border border-border-strong bg-card pl-12 pr-4 text-base shadow-[var(--shadow)]" />
          </div>
          <button type="submit" className="min-h-14 rounded-2xl bg-primary px-6 text-base font-semibold text-white">Search tools</button>
        </div>
        <p id="us-home-search-help" className="text-sm leading-6 text-muted">Search the {visibility} US calculators, guides, and planning workspaces. Press Escape to clear.</p>
      </form>
      {query.trim() ? <div className="mt-4 rounded-2xl border border-border bg-card p-4">
        <p role="status" className="text-sm text-muted">{hits.length ? `${hits.length} matching suggestions` : `No ${visibility} tools match “${query.trim()}”. Try current, motor, or AWG.`}</p>
        {hits.length ? <ul className="mt-2 divide-y divide-border">{hits.map(hit => <li key={hit.id}><Link href={hit.href} className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 gap-y-1 rounded-lg py-3 text-base font-medium text-primary"><span>{hit.title}</span><span className="text-sm font-normal text-muted">{hit.kind}</span></Link></li>)}</ul> : null}
        <Link href={`/us/search?q=${encodeURIComponent(query.trim())}`} className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-primary">Open full search</Link>
      </div> : null}
    </section>
  );
}
