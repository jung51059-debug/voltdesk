import { LIMITED_MODEL_NOTES } from '@/lib/us/content/us12d4-limited-notes';
import { JsonLd } from '@/components/seo/json-ld';

export function UsLimitedModelNotes({ slug }: { slug: string }) {
  const note = LIMITED_MODEL_NOTES[slug];
  if (!note) return null;
  return <div className="space-y-6" data-content-review="us12d4">
    <JsonLd data={{ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: [{ '@type': 'Question', name: note.faq, acceptedAnswer: { '@type': 'Answer', text: note.answer } }] }} />
    <section><h2 className="text-xl font-semibold">Use this model</h2><p className="mt-2">{note.purpose}</p><ol className="mt-3 list-decimal space-y-2 pl-5">{note.steps.map(step => <li key={step}>{step}</li>)}</ol></section>
    <section><h2 className="text-xl font-semibold">Common mistake to avoid</h2><p className="mt-2">{note.mistake}</p><p className="mt-2">The input guards reject certain numerical values. They do not establish an engineering operating envelope or equipment rating.</p></section>
    <section><h2 className="text-xl font-semibold">Model FAQ</h2><details><summary className="cursor-pointer focus-visible:outline focus-visible:outline-2">{note.faq}</summary><p className="mt-2">{note.answer}</p></details></section>
  </div>;
}
