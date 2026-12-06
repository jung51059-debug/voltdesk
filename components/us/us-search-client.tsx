"use client";
import { useState } from "react";
import Link from "next/link";
import { describeUsSearchCatalog, searchUsHome, type UsHomeSearchItem } from "@/lib/us/home/search";
export function UsSearchClient({initialQuery="",items}:{initialQuery?:string;items:UsHomeSearchItem[]}) {
 const [query,setQuery]=useState(initialQuery),hits=searchUsHome(items,query,items.length);
 const visibility=items.some(item=>item.publication==='pending')?'preview':'published';
 return <div className="space-y-5"><form action="/us/search" className="flex min-w-0 flex-col gap-3 sm:flex-row"><label htmlFor="us-page-query" className="sr-only">Search US catalog</label><input id="us-page-query" name="q" type="search" maxLength={120} value={query} onChange={event=>setQuery(event.target.value)} placeholder="Current, motor, AWG, load schedule…" className="h-12 min-w-0 flex-1 rounded-xl border border-border bg-card px-3 text-base"/><button type="submit" className="min-h-12 rounded-xl bg-primary px-5 text-base font-semibold text-white">Search</button></form><p role="status" className="text-sm text-muted">{!query.trim()?describeUsSearchCatalog(items):hits.length?`${hits.length} ${visibility} results`:`No results for “${query.trim()}”.`}</p>{hits.length?<ul className="space-y-3">{hits.map(hit=><li key={hit.id} className="rounded-2xl border border-border bg-card p-5"><Link href={hit.href} className="inline-flex min-h-11 items-center text-lg font-semibold text-primary">{hit.title}</Link><p className="text-sm font-medium text-primary">{hit.kind}</p><p className="mt-2 text-base leading-7 text-muted">{hit.description}</p></li>)}</ul>:null}</div>;
}
