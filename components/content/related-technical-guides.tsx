import Link from "next/link";
import type { KrTechnicalGuideLink } from "@/lib/content/kr-technical-guides";
import { guidePath, relatedGuidesForCalculator } from "@/lib/us/linking/content-links";
import { getUsGuide } from "@/lib/us/guides/published-guides";

export function RelatedTechnicalGuidesKr({ guides }: { guides: KrTechnicalGuideLink[] }) {
  if (guides.length === 0) return null;
  return (
    <nav className="mt-6 border-t border-border pt-6" aria-label="관련 실무 가이드">
      <h2 className="text-lg font-semibold">관련 실무 가이드</h2>
      <ul className="mt-3 space-y-4">
        {guides.map((item) => (
          <li key={item.href} className="text-sm leading-6">
            <Link href={item.href} className="font-medium text-primary hover:underline">
              {item.title}
            </Link>
            <p className="mt-1 text-muted">{item.summary}</p>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function RelatedTechnicalGuidesUs({ calculatorSlug }: { calculatorSlug: string }) {
  const slugs = relatedGuidesForCalculator(calculatorSlug).slice(0, 3);
  if (slugs.length === 0) return null;
  return (
    <nav className="mt-6 border-t border-border pt-6" aria-label="Related technical guides">
      <h2 className="text-lg font-semibold">Related Technical Guides</h2>
      <ul className="mt-3 space-y-4">
        {slugs.map((guideSlug) => {
          const guide = getUsGuide(guideSlug);
          if (!guide) return null;
          return (
            <li key={guideSlug} className="text-sm leading-6">
              <Link href={guidePath(guideSlug)} className="font-medium text-primary hover:underline">
                {guide.title}
              </Link>
              <p className="mt-1 text-muted">{guide.description}</p>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}