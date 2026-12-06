import type { RegionCode } from "@/lib/region/config";
import {
  relatedBlogReadingForCalculator,
  relatedBlogReadingForGuide,
  type RelatedBlogReadingItem,
} from "@/lib/official-blog/resolve";

function RelatedBlogList({ heading, items }: { heading: string; items: RelatedBlogReadingItem[] }) {
  if (items.length === 0) return null;
  return (
    <section className="mt-8 border-t border-border pt-6" aria-label={heading}>
      <h2 className="text-lg font-semibold">{heading}</h2>
      <ul className="mt-3 space-y-4">
        {items.map((item) => (
          <li key={item.url} className="text-sm leading-6">
            <a
              href={item.url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-primary underline underline-offset-4"
            >
              {item.title}
              <span className="sr-only"> (opens in a new tab, {item.sourceLabel})</span>
            </a>
            <p className="mt-1 text-muted">{item.relevance}</p>
            <p className="mt-1 text-xs text-muted">{item.sourceLabel} · external</p>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function RelatedBlogReadingForCalculator({
  region,
  calculatorSlug,
}: {
  region: RegionCode;
  calculatorSlug: string;
}) {
  const heading = region === "US" ? "Related Reading" : "함께 읽으면 좋은 글";
  const items = relatedBlogReadingForCalculator(region, calculatorSlug);
  return <RelatedBlogList heading={heading} items={items} />;
}

export function RelatedBlogReadingForGuide({ region, guideSlug }: { region: RegionCode; guideSlug: string }) {
  const heading = region === "US" ? "Related Reading" : "함께 읽으면 좋은 글";
  const items = relatedBlogReadingForGuide(region, guideSlug);
  return <RelatedBlogList heading={heading} items={items} />;
}