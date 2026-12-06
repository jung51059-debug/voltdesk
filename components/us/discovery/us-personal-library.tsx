"use client";
import { useEffect, useSyncExternalStore } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useFavorites } from "@/components/providers/favorite-provider";
import { clearUsRecent, readUsRecentIds, recordUsRecent, subscribeUsLibrary } from "@/lib/us/discovery/library-storage";
import type { UsHomeSearchItem } from "@/lib/us/home/search";

/** 서버·첫 페인트와 localStorage 기반 UI가 어긋나며 푸터가 밀리는 CLS를 줄입니다. */
function useClientMounted() {
  return useSyncExternalStore(() => () => {}, () => true, () => false);
}

const snapshot = () => JSON.stringify(readUsRecentIds());
export function UsVisitTracker({ items }: { items: UsHomeSearchItem[] }) {
  const path = usePathname();
  useEffect(() => { const tool = items.find(item => item.kind === "Calculator" && item.href === path); if (tool) recordUsRecent(tool.id, items.filter(item => item.kind === "Calculator").map(item => item.id)); }, [path, items]);
  return null;
}
export function UsPersonalLibrary({ items, favoritesOnly = false }: { items: UsHomeSearchItem[]; favoritesOnly?: boolean }) {
  const mounted = useClientMounted();
  const { favorites, toggle } = useFavorites();
  const recentRaw = useSyncExternalStore(subscribeUsLibrary, snapshot, () => "[]");
  const recent = mounted ? (JSON.parse(recentRaw) as string[]) : [];
  const eligible = items.filter(item => item.kind !== "Guide"), map = new Map(eligible.map(item => [item.id, item]));
  const saved = mounted ? [...new Set(favorites)].flatMap(id => map.has(id) ? [map.get(id)!] : []) : [];
  const recents = mounted ? [...new Set(recent)].flatMap(id => map.get(id)?.kind === "Calculator" ? [map.get(id)!] : []).slice(0, 12) : [];
  return <div className="space-y-7">
    <section aria-label="Saved US tools"><h2 className="text-xl font-semibold">{favoritesOnly ? "Your saved tools" : "Keep your tools close"}</h2>
      <p className="mt-2 text-sm leading-6 text-muted">Your US favorites stay in this browser, separate from Korea.</p>
      {saved.length ? <ul className="mt-3 grid gap-3 sm:grid-cols-2">{saved.map(item => <li key={item.id} className="flex min-w-0 flex-wrap items-center justify-between gap-2 rounded-xl border border-border bg-card p-4"><Link className="min-h-11 py-2 text-base font-medium text-primary" href={item.href}>{item.title}</Link><button type="button" aria-label={`Remove ${item.title} from favorites`} aria-pressed="true" className="min-h-11 rounded-lg border border-border px-3 text-sm" onClick={() => toggle(item.id)}>Remove</button></li>)}</ul> : <p className="mt-3 text-base text-muted">No favorites yet. Use a star on a calculator or workspace card.</p>}
      {!favoritesOnly ? <Link href="/us/favorites" className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-primary">Open your favorites</Link> : null}
    </section>
    <section aria-label="Recently used calculators"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-xl font-semibold">Recently used calculators</h2>{recents.length ? <button type="button" className="min-h-11 rounded-lg border border-border px-3 text-sm" onClick={clearUsRecent}>Clear recent calculators</button> : null}</div>
      {recents.length ? <ol className="mt-3 flex flex-wrap gap-2">{recents.map(item => <li key={item.id}><Link href={item.href} className="inline-flex min-h-11 items-center rounded-xl border border-border bg-card px-4 py-2 text-sm font-medium text-primary">{item.title}</Link></li>)}</ol> : <p className="mt-3 text-base text-muted">No recent calculators yet. Open a {items.some(item=>item.publication==='pending')?'preview':'published'} calculator to start your local history.</p>}
      <p className="mt-3 text-sm text-muted">Up to 12 calculators, most recent first. Guides and workspaces are not included.</p>
    </section>
  </div>;
}
