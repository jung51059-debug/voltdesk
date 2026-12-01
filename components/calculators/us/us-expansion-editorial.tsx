import {UsGuidePanel} from './us-guide-panel';
import {JsonLd} from '@/components/seo/json-ld';
import {faqJsonLd} from '@/lib/seo';
import {getUsCalculatorContent} from '@/lib/us/content/registry';
import {buildUsToolPresentation} from '@/lib/us/tool-presentation';
import {usCalculatorJsonLd} from '@/lib/us/seo-calculator';

/** Existing reviewed text belongs in server HTML, beside the already implemented calculator. */
export function UsExpansionEditorial({slug}:{slug:string}) {
 const content=getUsCalculatorContent(slug),tool=buildUsToolPresentation(slug);
 if(!content||!tool)return null;
 return <section aria-label={`${tool.name} guidance`} className="mx-auto max-w-3xl min-w-0 break-words">
  <UsGuidePanel content={content}/>
  <section className="mt-8 space-y-3">
   <h2 className="text-lg font-semibold">FAQ</h2>
   {content.faqs.map(faq=><details key={faq.question} className="rounded-lg border border-border px-3">
    <summary className="min-h-11 cursor-pointer py-3 font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">{faq.question}</summary>
    <p className="pb-3 text-sm leading-7 text-muted">{faq.answer}</p>
   </details>)}
  </section>
  <JsonLd data={usCalculatorJsonLd(tool)}/>
  <JsonLd data={faqJsonLd(content.faqs)}/>
 </section>;
}
