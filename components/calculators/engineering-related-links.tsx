import Link from 'next/link';
import { engineeringRelatedLinks } from '@/lib/discovery/engineering-links';

export function EngineeringRelatedLinks({ slug, region }: { slug: string; region: 'KR' | 'US' }) {
  const links = engineeringRelatedLinks(slug, region);
  if (!links.length) return null;
  const title = region === 'US' ? 'Related calculators' : '관련 계산기';
  return <nav aria-label={title} data-engineering-related={slug}>
    <h2 className="text-xl font-semibold">{title}</h2>
    <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
      {links.map(link => <li key={link.href}><Link href={link.href} prefetch={false} className="inline-flex min-h-11 items-center text-primary underline underline-offset-4">{link.label}</Link></li>)}
    </ul>
  </nav>;
}
