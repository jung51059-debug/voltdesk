import { usSeo2aContent } from '@/lib/us/seo-keyword-2a-content';
import { usSeo2bContent } from '@/lib/us/seo-keyword-2b-content';
import { usSeo2cContent } from '@/lib/us/seo-keyword-2c-content';

export function UsSeo2aSections({ slug }: { slug: string }) {
  const content = usSeo2aContent[slug] ?? usSeo2bContent[slug] ?? usSeo2cContent[slug];
  if (!content) return null;
  return <>{content.sections.map(section => <section key={section.title}>
    <h2 className="text-lg font-semibold">{section.title}</h2>
    <p className="mt-2 leading-7">{section.text}</p>
  </section>)}</>;
}
