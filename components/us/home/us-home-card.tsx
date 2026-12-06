import Link from "next/link";
import { CategoryIcon } from "@/components/ui/category-icon";
import { FavoriteButton } from "@/components/ui/favorite-button";
import type { UsHomeCard as Card } from "@/lib/us/home/catalog";

export function UsHomeCard({ item, favorite = true, partial = false, headingLevel = 3 }: { item: Card; favorite?: boolean; partial?: boolean; headingLevel?: 2 | 3 }) {
  const Heading = headingLevel === 2 ? "h2" : "h3";
  const action = item.category === "Technical guide" ? "Read guide" : item.category === "Browser-local workspace" ? "Open workspace" : "Open calculator";
  return <article className="flex h-full min-w-0 flex-col rounded-[20px] border border-border bg-card p-5 transition-colors hover:border-border-strong">
    <div className="flex items-start justify-between gap-3"><span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-info text-primary"><CategoryIcon name={item.icon} className="size-5" /></span>{favorite ? <FavoriteButton toolId={item.id} toolName={item.title} /> : null}</div>
    <p className="mt-4 text-sm font-medium text-primary">{item.category}{partial ? " · Partial draft tool" : ""}</p>
    <Heading className="mt-2 text-lg font-semibold leading-7 tracking-tight"><Link href={item.href} className="rounded-sm hover:text-primary">{item.title}</Link></Heading>
    <p className="mt-2 flex-1 text-base leading-7 text-muted">{item.description}</p>
    {item.scope ? <p className="mt-4 border-t border-border pt-3 text-sm leading-6 text-muted">{item.scope}</p> : null}
    <Link href={item.href} aria-label={`${action}: ${item.title}`} className="mt-4 inline-flex min-h-11 items-center self-start rounded-lg text-sm font-semibold text-primary">{action}</Link>
  </article>;
}
