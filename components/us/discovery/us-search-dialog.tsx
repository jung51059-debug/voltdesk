"use client";
import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { describeUsSearchCatalog, searchUsHome, type UsHomeSearchItem } from "@/lib/us/home/search";

export default function UsSearchDialog({ items, onClose }: { items: UsHomeSearchItem[]; onClose: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null), input = useRef<HTMLInputElement>(null), router = useRouter();
  const [query, setQuery] = useState(""), [active, setActive] = useState(0);
  const hits = searchUsHome(items, query, 12), selected = Math.min(active, Math.max(0, hits.length - 1));
  useEffect(() => { const element = dialog.current!, overflow = document.documentElement.style.overflow; element.showModal(); input.current?.focus(); document.documentElement.style.overflow = "hidden"; return () => { element.close(); document.documentElement.style.overflow = overflow; }; }, []);
  useEffect(() => { document.getElementById(`us-search-option-${selected}`)?.scrollIntoView({ block: "nearest" }); }, [selected]);
  return <dialog ref={dialog} id="us-global-search-dialog" aria-labelledby="us-search-title" onCancel={event => { event.preventDefault(); onClose(); }} onClick={event => { if (event.target === event.currentTarget) onClose(); }} style={{ width: "min(42rem, calc(100% - 2rem))" }} className="fixed inset-0 m-auto max-h-[85dvh] flex-col overflow-hidden open:flex rounded-2xl border border-border bg-card p-5 text-ink shadow-[var(--shadow)] backdrop:bg-black/50">
    <div className="flex shrink-0 items-center justify-between gap-4"><h2 id="us-search-title" className="text-xl font-semibold">Search US tools</h2><button type="button" aria-label="Close search" onClick={onClose} className="min-h-11 rounded-lg border border-border px-3 text-sm">Close</button></div>
    <label htmlFor="us-global-query" className="mt-4 block shrink-0 text-sm font-medium">Calculator, guide, or workspace</label>
    <input ref={input} id="us-global-query" role="combobox" aria-autocomplete="list" aria-expanded="true" aria-controls="us-search-options" aria-activedescendant={hits.length ? `us-search-option-${selected}` : undefined} autoComplete="off" maxLength={120} value={query} onChange={event => { setQuery(event.target.value); setActive(0); }} onKeyDown={event => {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") { event.preventDefault(); setActive(index => hits.length ? (index + (event.key === "ArrowDown" ? 1 : -1) + hits.length) % hits.length : 0); }
      if (event.key === "Enter" && hits.length) { event.preventDefault(); const href = hits[selected].href; onClose(); router.push(href); }
    }} placeholder="Three phase, motor FLA, AWG…" className="mt-2 h-12 w-full min-w-0 shrink-0 rounded-xl border border-border bg-surface px-3 text-base" />
    <p role="status" className="mt-3 shrink-0 text-sm text-muted">{!query.trim() ? describeUsSearchCatalog(items) : hits.length ? `${hits.length} matching suggestions` : (items.some(item=>item.publication==='pending')?'No preview tools match. Try current, motor, or AWG.':'No published tools match. Try current, motor, or AWG.')}</p>
    <ul id="us-search-options" role="listbox" aria-label="US search results" className="mt-3 min-h-0 flex-1 space-y-2 overflow-y-auto overscroll-contain">{hits.map((hit, index) => <li key={hit.id} role="presentation"><Link id={`us-search-option-${index}`} role="option" aria-selected={selected === index} href={hit.href} tabIndex={-1} onClick={onClose} className={`block min-h-11 rounded-xl border p-3 ${selected === index ? "border-primary bg-info" : "border-border"}`}><span className="text-base font-semibold text-primary">{hit.title}</span><span className="ml-2 text-sm text-muted">{hit.kind}</span><p className="mt-1 text-sm leading-6 text-muted">{hit.description}</p></Link></li>)}</ul>
    <Link href={`/us/search?q=${encodeURIComponent(query.trim())}`} onClick={onClose} className="mt-4 inline-flex min-h-11 shrink-0 items-center text-sm font-semibold text-primary">Open full search</Link>
    <p className="mt-2 shrink-0 text-sm text-muted">Use ↑/↓ and Enter to open a result. Escape closes search.</p>
  </dialog>;
}
