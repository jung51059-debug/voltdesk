import type { Metadata } from 'next';
import { UsReferenceGuidePage } from '@/components/us/us-reference-guide-page';
import { getUsGuide } from '@/lib/us/guides/published-guides';
import { usPageMetadata } from '@/lib/seo-us';
import { notFound } from 'next/navigation';

const slug = 'data-center-pue-explained';
export async function generateMetadata(): Promise<Metadata> {
  const guide = getUsGuide(slug);
  if (!guide) return {};
  return usPageMetadata({ title: guide.title, description: guide.description, path: `/us/references/${slug}` });
}
export default function InternalPueGuidePage() {
  const active = getUsGuide(slug);
  if (!active) notFound();
  return <UsReferenceGuidePage guide={active} />;
}