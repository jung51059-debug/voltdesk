"use client";

import { useState } from "react";
import Link from "next/link";
import { previewUsThreePhaseCurrent, US_QUICK_CURRENT_DEFAULTS, type UsQuickCurrentInput } from "@/lib/us/home/quick-current";

export function UsQuickCurrent() {
  const [inputs, setInputs] = useState<UsQuickCurrentInput>(US_QUICK_CURRENT_DEFAULTS);
  const result = previewUsThreePhaseCurrent(inputs);
  const fields = [{ key: "power", label: "Electrical input power (kW)" }, { key: "voltage", label: "Line-to-line voltage (V)" }, { key: "pf", label: "Power factor (0–1)" }] as const;
  return (
    <section aria-labelledby="us-quick-current-heading" className="rounded-[22px] border border-primary/25 bg-card p-5 shadow-[var(--shadow)] sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><p className="text-sm font-medium text-primary">Quick calculation</p><h2 id="us-quick-current-heading" className="mt-1 text-2xl font-semibold tracking-tight">Three-phase current</h2></div>
        <Link href="/us/tools/electrical/three-phase-current" className="inline-flex min-h-11 items-center text-sm font-semibold text-primary">Open detailed calculator</Link>
      </div>
      <p className="mt-3 max-w-3xl text-base leading-7 text-muted">Estimate balanced three-phase line current from electrical input power. Use the line-to-line voltage across the circuit.</p>
      <div className="mt-5 grid gap-4 md:grid-cols-3">{fields.map(field => <div key={field.key}>
        <label htmlFor={`us-quick-${field.key}`} className="block text-sm font-medium">{field.label}</label>
        <input id={`us-quick-${field.key}`} inputMode="decimal" value={inputs[field.key]} onChange={event => setInputs(current => ({ ...current, [field.key]: event.target.value }))} aria-invalid={!result.ok && !!result.errors[field.key]} aria-describedby={!result.ok && result.errors[field.key] ? `us-quick-${field.key}-error` : undefined} className="mt-2 h-12 w-full min-w-0 rounded-xl border border-border bg-surface px-3 text-base" />
        {!result.ok && result.errors[field.key] ? <p id={`us-quick-${field.key}-error`} className="mt-2 text-sm text-danger-ink">{result.errors[field.key]}</p> : null}
      </div>)}</div>
      <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Common line-to-line voltages">
        <span className="mr-1 text-sm text-muted">Common voltages</span>
        {[208, 240, 480].map(voltage => <button key={voltage} type="button" aria-pressed={inputs.voltage === String(voltage)} onClick={() => setInputs(current => ({ ...current, voltage: String(voltage) }))} className="min-h-11 rounded-full border border-border bg-surface px-4 text-sm font-medium text-primary hover:bg-info">{voltage} V</button>)}
      </div>
      <div role="status" aria-live="polite" aria-atomic="true" className="mt-5 rounded-2xl bg-info p-5">
        {result.ok ? <><p className="text-sm font-medium text-muted">Estimated line current</p><p data-testid="us-home-current" className="mt-1 break-all text-4xl font-semibold tracking-tight text-primary sm:text-5xl">{result.current}<span className="ml-2 text-xl">A</span></p></> : <p className="text-base text-danger-ink">Check the highlighted inputs to calculate line current.</p>}
      </div>
      <p className="mt-4 max-w-4xl text-sm leading-6 text-muted">Uses electrical input kW, so efficiency is 1. For motor shaft power, use the detailed calculator with nameplate efficiency. This estimate does not select conductors or breakers and is not a code FLC determination.</p>
    </section>
  );
}
