import { REGION_US } from "@/lib/region/config";
import { usPageMetadata } from "@/lib/seo-us";
import { SITE } from "@/lib/types";
import type { UsToolPresentation } from "@/lib/us/tool-presentation";
import { breadcrumbJsonLd, faqJsonLd } from '@/lib/seo';

export function usCalculatorMetadata(tool: UsToolPresentation) {
  return usPageMetadata({
    title: tool.pageHeading,
    description: tool.metaDescription,
    path: tool.href,
  });
}

export type UsSchemaTool = Pick<UsToolPresentation, 'pageHeading' | 'description' | 'href' | 'domain' | 'faqs'>;

export function usCalculatorBreadcrumbItems(tool: Pick<UsSchemaTool, 'pageHeading' | 'href' | 'domain'>) {
  return [
    { name: 'Home', href: '/us' },
    { name: tool.domain === 'facility' ? 'Facility' : 'Electrical', href: `/us/tools/${tool.domain}` },
    { name: tool.pageHeading, href: tool.href },
  ];
}

export function usCalculatorJsonLd(tool: UsSchemaTool) {
  const application = {
    "@context": "https://schema.org",
    "@type": ["SoftwareApplication", "WebApplication"],
    name: tool.pageHeading,
    description: tool.description,
    applicationCategory: "EngineeringApplication",
    operatingSystem: "Web",
    url: `${SITE.url}${tool.href}`,
    inLanguage: REGION_US.jsonLdInLanguage,
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
  };
  return {
    '@context': 'https://schema.org',
    '@graph': [application, breadcrumbJsonLd(usCalculatorBreadcrumbItems(tool)), ...(tool.faqs.length ? [faqJsonLd(tool.faqs)] : [])],
  };
}
