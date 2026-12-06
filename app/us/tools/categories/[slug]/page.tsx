import { getUsDiscoveryCatalog } from "@/lib/us/home/catalog";
import { UsHomeCard } from "@/components/us/home/us-home-card";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { UsDevBanner } from "@/components/us/dev-banner";
import { getCategoryBySlug, getHubCategories } from "@/lib/data/categories";
import { usPageMetadata } from "@/lib/seo-us";
import Link from 'next/link';
import { usCategoryDescription } from '@/lib/us/search-aliases';
import { isUsProductionPublic } from "@/lib/us/release-seo";

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return getHubCategories().map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const category = getCategoryBySlug(slug);
  if (!category) return {};
  const title = isUsProductionPublic() ? category.nameEn : `${category.nameEn} (US preview)`;
  return usPageMetadata({
    title,
    description: usCategoryDescription(category.slug,category.nameEn),
    path: `/us/tools/categories/${slug}`,
  });
}

export default async function UsCategoryPage({params}:Props) {
 const {slug}=await params;const category=getCategoryBySlug(slug);if(!category||category.order>=90)notFound();const home=getUsDiscoveryCatalog(),tools=home.calculators.filter(t=>t.categoryId===category.id),summary=home.categories.find(c=>c.id===category.id);
 return <div className="space-y-6"><UsDevBanner/><nav aria-label="Breadcrumb" className="flex flex-wrap gap-2 text-sm text-muted"><Link href="/us">Home</Link><span aria-hidden="true">/</span><Link href="/us/tools">All calculators</Link><span aria-hidden="true">/</span><span aria-current="page">{category.nameEn}</span></nav>
 <h1 className="text-3xl font-semibold">{category.nameEn}</h1><p className="max-w-3xl text-base leading-7 text-muted">{summary?.description??'Browse the published US library for practical electrical tools and planning workspaces.'}</p><p className="text-sm font-medium text-primary">{tools.length} {home.preview ? 'preview' : 'published'} {tools.length===1?'calculator':'calculators'}</p>
 {tools.length?<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{tools.map(item=><UsHomeCard key={item.id} item={item} headingLevel={2}/>)}</div>:<div className="rounded-2xl border border-border bg-card p-5"><h2 className="text-xl font-semibold">No {home.preview?'preview':'published'} calculators in this category</h2><p className="mt-2 text-base text-muted">Explore all calculators or choose a {home.preview?'preview':'published'} topic below.</p></div>}
 {['schedule','advanced'].includes(slug)?<section><h2 className="text-xl font-semibold">Published planning workspaces</h2><ul className="mt-3 flex flex-wrap gap-4">{home.workspaces.filter(w=>slug==='advanced'?w.slug==='sld':w.slug!=='sld').map(w=><li key={w.id}><Link href={w.href} className="inline-flex min-h-11 items-center text-primary">{w.title}</Link></li>)}</ul></section>:null}
 <Link href="/us/tools" className="inline-flex min-h-11 items-center text-base font-semibold text-primary">Back to all calculators</Link><section><h2 className="text-xl font-semibold">Other {home.preview?'preview':'published'} topics</h2><nav aria-label={home.preview?'Related preview categories':'Related published categories'} className="mt-3 flex flex-wrap gap-3">{home.categories.filter(c=>c.id!==category.id).slice(0,4).map(c=><Link key={c.id} href={c.href} className="inline-flex min-h-11 items-center rounded-xl border border-border px-4 text-sm text-primary">{c.title} ({c.count})</Link>)}</nav></section></div>;
}
