'use client';

import { useId, useState } from 'react';
import { UsSeo2aSections } from '@/components/seo/us-seo-2a-sections';
import { usSeo2aContent } from '@/lib/us/seo-keyword-2a-content';
import { JsonLd } from '@/components/seo/json-ld';
import { faqJsonLd } from '@/lib/seo';
import Link from 'next/link';
import dynamic from 'next/dynamic';
import { validationModel, validationDefaults, validationWireArea, runValidatedCalculator, convertValidationEntry, type ValidationResult } from '@/lib/us/validated-calculators';
import { UsResultCopy } from './us-result-copy';
import { UsLimitedModelNotes } from './us-limited-model-notes';
import { usFavoriteToolId, usCalculatorPageUrl } from '@/lib/us/favorite-id';
import { US12D2_EXPECTED } from '@/lib/us/verification/us12d2-fixtures';
import { FavoriteButton } from '@/components/ui/favorite-button';
import { isUsPublicPath } from '@/lib/us/release-gate';
import { usCalculatorPath } from '@/lib/us/us-calculator-path';
const WireSizeByDrop = dynamic(() => import('./us-expansion-calculators').then(module => module.WireSizeByDrop));

/** Held routes never persist favorites/history. This local state is intentionally independent of the public provider. */
export function UsValidatedCalculator({ slug }: { slug: string }) {
  const model = validationModel(slug)!;
  const seo2a = slug === 'voltage-drop' ? usSeo2aContent[slug] : undefined;
  const publicTool = isUsPublicPath(usCalculatorPath(slug));
  const id = useId();
  const [entries, setEntries] = useState(() => validationDefaults(model));
  const [result, setResult] = useState<ValidationResult | null>(null);
  const [error, setError] = useState('');
  const [favorite, setFavorite] = useState(false);
  const [precision, setPrecision] = useState(6);
  const [candidateMode, setCandidateMode] = useState(false);
  const change = (key: string, value: string) => { setEntries(e => ({ ...e, [key]: value })); setResult(null); setError(''); };
  const format = (n: number) => n !== 0 && (Math.abs(n) < 10 ** -precision || Math.abs(n) >= 1e9) ? n.toExponential(precision) : n.toLocaleString('en-US', { maximumFractionDigits: precision });
  const inputClass = 'mt-1 min-h-11 w-full min-w-0 rounded-lg border border-border bg-surface px-3 py-2 text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary';
  const modeControl = slug === 'voltage-drop' ? <nav aria-label="Voltage Drop calculation mode" className="mx-auto mb-6 flex max-w-3xl flex-wrap gap-3"><button type="button" className={inputClass} aria-pressed={!candidateMode} onClick={() => setCandidateMode(false)}>Known-conductor voltage drop</button><button type="button" className={inputClass} aria-pressed={candidateMode} onClick={() => setCandidateMode(true)}>Find from conductor candidates</button></nav> : null;
  if (candidateMode && slug === 'voltage-drop') return <>{modeControl}<WireSizeByDrop /></>;
  return <article className="mx-auto max-w-3xl space-y-6 break-words text-ink" data-validation-model={slug}>
    {modeControl}
    <header><h1 className="text-2xl font-semibold">{seo2a ? 'Voltage Drop Calculator — Balanced AC Circuit' : model.title}</h1><p className="mt-3">{model.scope}</p><p className="mt-2 font-medium">{publicTool ? 'Limited physical model. Review the stated assumptions and limitations.' : 'Limited physical model. Publication remains on hold.'}</p></header>
    {publicTool ? <FavoriteButton toolId={usFavoriteToolId(slug)} toolName={model.title} /> : <><button type="button" className={inputClass} aria-pressed={favorite} data-favorite-id={usFavoriteToolId(slug)} onClick={() => setFavorite(v => !v)}>{favorite ? 'Remove' : 'Add'} {model.title} {favorite ? 'from' : 'to'} local verification favorites</button><p className="text-sm">The verification favorite is temporary and never enters public favorites, search, history or recent tools.</p></>}
    <form aria-describedby={error ? `${id}-error` : undefined} className="grid min-w-0 gap-4 sm:grid-cols-2" onSubmit={event => { event.preventDefault(); try { setResult(runValidatedCalculator(slug, entries)); setError(''); } catch (e) { setResult(null); setError(e instanceof Error ? e.message : 'Check the inputs.'); } }}>
      {model.fields.map(field => <div key={field.id} className="min-w-0"><label className="font-medium" htmlFor={`${id}-${field.id}`}>{field.label}{!field.units && field.unit ? ` (${field.unit})` : ''}</label>
        {field.options ? <select id={`${id}-${field.id}`} className={inputClass} value={entries[field.id]} onChange={e => change(field.id, e.target.value)}>{field.options.map(o => <option key={o}>{o}</option>)}</select> : <input id={`${id}-${field.id}`} data-field={field.id} className={inputClass} inputMode="decimal" value={entries[field.id]} onChange={e => change(field.id, e.target.value)} aria-describedby={`${id}-${field.id}-range`} />}
        {!field.options ? <p id={`${id}-${field.id}-range`} className="mt-1 text-sm">Numerical input range: {field.min ?? 0} to {field.max ?? 1e9}. This range is a numerical guard, not a material or equipment rating.</p> : null}
        {field.units ? <><label className="sr-only" htmlFor={`${id}-${field.id}-unit`}>{field.label} units</label><select id={`${id}-${field.id}-unit`} className={inputClass} value={entries[field.id + 'Unit']} onChange={e => {
          const unit = e.target.value, old = entries[field.id + 'Unit'], raw = entries[field.id];
          if (unit === 'AWG' || old === 'AWG') {
            // A discrete nominal gauge must be selected explicitly, never silently round a physical size.
            try { change(field.id, unit === 'AWG' ? '12' : String(convertValidationEntry(validationWireArea(raw), 'mm²', unit))); } catch { setError('Enter a valid AWG before changing units.'); return; }
          } else if (raw.trim() && Number.isFinite(Number(raw))) change(field.id, String(convertValidationEntry(Number(raw), old, unit)));
          change(field.id + 'Unit', unit);
        }}>{field.units.map(u => <option key={u}>{u}</option>)}</select>{field.id === 'area' ? <p className="text-sm">AWG is a discrete nominal size; switching to AWG explicitly selects 12 AWG. Use custom mm²/kcmil to preserve another area.</p> : null}</> : null}
      </div>)}
      <div className="flex flex-wrap gap-3 sm:col-span-2"><button className="min-h-11 rounded-lg bg-primary px-5 text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary" type="submit">Calculate</button><button className="min-h-11 rounded-lg border border-border px-5 focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary" type="button" onClick={() => { setEntries(validationDefaults(model)); setResult(null); setError(''); setPrecision(6); }}>Reset inputs</button></div>
    </form>
    {error ? <p id={`${id}-error`} role="alert" className="rounded-lg border border-border p-3">{error}</p> : null}
    <div aria-live="polite" aria-atomic="true">{result ? <section className="min-w-0 rounded-xl border border-border bg-card p-4" aria-label="Calculation results"><h2 className="text-xl font-semibold">Results</h2><label htmlFor={`${id}-precision`}>Decimal places</label><select id={`${id}-precision`} className={inputClass} value={precision} onChange={e => setPrecision(Number(e.target.value))}>{[2, 4, 6, 8].map(n => <option key={n}>{n}</option>)}</select><dl className="mt-3 space-y-3">{Object.entries(result.values).map(([label, value]) => <div key={label} className="min-w-0"><dt>{label}</dt><dd data-output={label} className="break-all font-semibold">{format(value)} {result.units[label]}</dd></div>)}</dl><UsResultCopy mode="plain" title={model.title} pageUrl={usCalculatorPageUrl(slug)} inputs={model.fields.map(f => ({ label: f.label, value: `${entries[f.id]} ${entries[f.id + 'Unit'] ?? f.unit ?? ''}` }))} results={Object.entries(result.values).map(([label, value]) => ({ label, value: `${format(value)} ${result.units[label]}` }))} notes={[model.formula, model.scope, model.limitations]} /><p className="mt-3">Interpretation: results describe the stated assumptions only. Check each unit and the model limits before comparing equipment data.</p></section> : null}</div>
    <section><h2 className="text-xl font-semibold">Formula and variables</h2><p className="mt-2 break-words font-mono">{model.formula}</p><ul className="mt-2 space-y-1">{model.fields.map(f => <li key={f.id}><strong>{f.id}</strong>: {f.label} ({f.units?.join(' / ') ?? f.unit ?? 'selected condition'}).</li>)}</ul></section>
    <section><h2 className="text-xl font-semibold">Worked example</h2><p>Defaults are illustrative inputs, not recommended design conditions. {model.fields.map(f => `${f.label}: ${f.value} ${f.unit ?? ''}`).join('; ')}.</p><p className="mt-2 break-words">Expected outputs: {Object.entries(US12D2_EXPECTED[slug]).map(([key, value]) => `${key}: ${value.toPrecision(7)}`).join('; ')}. These expectations are independently derived from the displayed formula.</p></section>
    <section><h2 className="text-xl font-semibold">Assumptions, limitations and safety</h2><p>{model.limitations}</p><p className="mt-3">No code compliance or protective-device selection. Qualified engineering review and manufacturer data remain necessary for actual equipment decisions.</p></section>
    <section><h2 className="text-xl font-semibold">References</h2><ul className="space-y-2">{model.sourceUrls.map(url => <li key={url}><a className="break-all underline focus-visible:outline" href={url}>{url}</a></li>)}</ul><p>Formula and unit references only; no manufacturer datasets or regulatory tables are reproduced.</p></section>
    <UsLimitedModelNotes slug={slug} />
    {seo2a ? <><UsSeo2aSections slug={slug} /><section><h2 className="text-xl font-semibold">FAQ</h2>{seo2a.faqs.map(faq => <details key={faq.question} className="mt-3"><summary className="cursor-pointer font-medium">{faq.question}</summary><p className="mt-2 leading-7">{faq.answer}</p></details>)}</section><JsonLd data={faqJsonLd(seo2a.faqs)} /></> : null}
    <nav aria-label="Related public calculators" className="flex flex-wrap gap-4">{seo2a ? seo2a.links.map(link => <Link key={link.href} className="underline" href={link.href}>{link.label}</Link>) : <><Link className="underline" href="/us/tools/electrical/three-phase-current">Three-phase running current</Link><Link className="underline" href="/us/tools/electrical/wire-size-converter">Nominal wire area converter</Link></>}</nav>
  </article>;
}
