import { usSeo3cContent } from "@/lib/us/seo-keyword-3c-content";
import Link from "next/link";
import { isUsPublicPath } from "@/lib/us/release-gate";

export function UsSeo3cSections({ slug }: { slug: string }) {
  const content = usSeo3cContent[slug];
  if (!content) return null;
  const links = content.links.filter((l) => isUsPublicPath(l.href));
  return (
    <>
      {content.sections.map((section) => (
        <section key={section.title}>
          <h2 className="text-lg font-semibold">{section.title}</h2>
          <p className="mt-2 leading-7">{section.text}</p>
        </section>
      ))}
      {links.length ? (
        <section>
          <h2 className="text-lg font-semibold">Related public calculators</h2>
          <ul className="mt-2 list-disc space-y-1 pl-5">
            {links.map((link) => (
              <li key={link.href}>
                <Link className="text-primary underline" href={link.href}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </>
  );
}
