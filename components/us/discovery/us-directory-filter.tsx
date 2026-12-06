"use client";
import { useState, type ReactNode } from "react";
import { searchUsHome, type UsHomeSearchItem } from "@/lib/us/home/search";
export function UsDirectoryFilter({ items, categories, cards }: { items: UsHomeSearchItem[]; categories: { id: string; title: string }[]; cards: { id: string; categoryId: string; node: ReactNode }[] }) {
  const [query, setQuery] = useState(""), [category, setCategory] = useState("");
  const ranked = query.trim() ? searchUsHome(items, query, items.length).flatMap(hit => cards.filter(card => card.id === hit.id)) : cards;
  const shown = ranked.filter(card => !category || card.categoryId === category);
  const preview = items.some(item => item.publication === 'pending');
  const visibility = preview ? 'preview' : 'published';
  return <section aria-label={preview ? 'Preview calculator directory' : 'Published calculator directory'}>
    <div className="mb-5 grid gap-4 sm:grid-cols-2"><label className="text-sm font-medium" htmlFor="us-directory-query">Search calculators<input id="us-directory-query" value={query} onChange={event => setQuery(event.target.value)} type="search" className="mt-2 h-12 w-full rounded-xl border border-border bg-card px-3 text-base" /></label><label className="text-sm font-medium" htmlFor="us-directory-category">Category<select id="us-directory-category" value={category} onChange={event => setCategory(event.target.value)} className="mt-2 h-12 w-full rounded-xl border border-border bg-card px-3 text-base"><option value="">All categories</option>{categories.map(item => <option key={item.id} value={item.id}>{item.title}</option>)}</select></label></div>
    <p role="status" className="mb-4 text-sm text-muted">{shown.length} of {cards.length} {visibility} calculators</p>
    {shown.length ? <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{shown.map(card => <div key={card.id} data-discovery-id={card.id} className="min-w-0">{card.node}</div>)}</div> : <p className="rounded-xl border border-border bg-card p-5 text-base text-muted">No {visibility} calculators match these filters.</p>}
  </section>;
}
