"use client";

import { createContext, useContext, useEffect, useId, useState, type ReactNode } from 'react';
import { energyCostSchema } from '@/lib/calculations/energy-cost-schema';
import { calculateEstimatedEnergyCost } from '@/lib/calculations/estimated-energy-cost';
import { buildHandoffHref, parseHandoff } from '@/lib/calculations/handoff';
import { usePreferences } from '@/components/providers/preferences-provider';
import { useModalFocus } from '@/components/ui/use-modal-focus';
import { pushRecentTool } from '@/lib/storage/local';
import { GA_EVENT, trackGaEvent } from '@/lib/analytics/ga-events';
import { SITE, type CalculatorTool, type CalculationOutcome } from '@/lib/types';
import { renderCalculationField } from './calculation-field';
import { ResultPanel } from './result-panel';
import { ResultHandoff } from './result-handoff';
import { WarningPanel } from './warning-panel';
import { ShareDialog } from './dialogs';

const ShareContext = createContext<(() => void) | null>(null);
export function EnergyShareTrigger() {
  const open = useContext(ShareContext);
  return <button type="button" className="text-muted hover:text-primary" onClick={() => open?.()}>공유</button>;
}

/** Route-specific controller. Formula/schema and the field renderer have one shared source. */
export function EnergyCostClient({ tool, categorySlug, header, content, operatingSupplement }: {
  tool: Pick<CalculatorTool, 'id' | 'slug' | 'name' | 'href' | 'description'>;
  categorySlug?: string;
  header: ReactNode;
  content: ReactNode;
  operatingSupplement?: ReactNode;
}) {
  const { prefs } = usePreferences();
  const [values, setValues] = useState<Record<string, string>>(() => ({ ...energyCostSchema.defaults }));
  const [outcome, setOutcome] = useState<CalculationOutcome | null>(null);
  const [dirty, setDirty] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const dialogRef = useModalFocus(confirmReset, () => setConfirmReset(false));
  const formId = useId();
  useEffect(() => { pushRecentTool(tool.id); }, [tool.id]);
  useEffect(() => {
    const incoming = parseHandoff(new URLSearchParams(window.location.search));
    if (!Object.keys(incoming).length) return;
    queueMicrotask(() => setValues(current => {
      const next = { ...current, ...incoming };
      setOutcome(calculateEstimatedEnergyCost(next, prefs.precision));
      return next;
    }));
  }, [prefs.precision]);
  function setField(id: string, value: string) {
    setDirty(true);
    setValues(current => ({ ...current, [id]: value }));
  }
  function calculate() {
    const next = calculateEstimatedEnergyCost(values, prefs.precision);
    setOutcome(next);
    if (!next.ok) {
      const field = Object.keys(next.fieldErrors)[0];
      requestAnimationFrame(() => (document.getElementById(`${formId}-${field}`) ?? document.getElementById(`${formId}-error-summary`))?.focus());
    } else trackGaEvent(GA_EVENT.calculationRun, { tool_slug: tool.slug, ...(categorySlug ? { category: categorySlug } : {}) });
  }
  function reset() {
    setValues(energyCostSchema.defaults);
    setOutcome(null);
    setDirty(false);
    setConfirmReset(false);
  }
  const shareHref = buildHandoffHref(tool.href, values);
  const summary = outcome?.ok ? outcome.metrics.map(m => `${m.label}: ${m.value}${m.unit ? ` ${m.unit}` : ''}`).join('\n') : tool.description;
  return <ShareContext.Provider value={() => setShareOpen(true)}>
    <div className="mx-auto w-full max-w-5xl">
      {header}
      <form className="rounded-[16px] border border-border bg-card p-5 sm:p-6 lg:grid lg:grid-cols-2 lg:gap-10" onSubmit={event => { event.preventDefault(); calculate(); }}>
        <div>
          <div className="space-y-3.5">{energyCostSchema.fields.filter(field => !field.visibleWhen || field.visibleWhen.values.includes(values[field.visibleWhen.field] ?? '')).map(field => renderCalculationField(field, values, setField, formId, outcome && !outcome.ok ? outcome.fieldErrors[field.id] : undefined))}</div>
          <div className="mt-6 space-y-2">
            {outcome && !outcome.ok ? <div id={`${formId}-error-summary`} tabIndex={-1}><WarningPanel warnings={[{level:'error',title:'계산 불가',message:outcome.formError || Object.values(outcome.fieldErrors).join(' ')}]} /></div> : null}
            <button type="submit" className="h-12 w-full rounded-lg bg-primary text-base font-semibold text-white shadow-sm dark:text-ink">계산하기</button>
            <button type="button" className="h-10 w-full text-sm text-muted hover:text-ink" onClick={() => dirty ? setConfirmReset(true) : reset()}>입력 초기화</button>
          </div>
        </div>
        <div>{outcome?.ok ? <ResultPanel result={outcome} split actions={<ResultHandoff result={outcome} title={tool.name} pageUrl={`${SITE.url}${tool.href}`} toolSlug={tool.slug} category={categorySlug} />} /> : <div className="mt-6 border-t border-border pt-5 text-sm leading-6 text-muted lg:mt-0 lg:border-t-0 lg:pt-0">값을 입력한 뒤 계산하기를 누르면 결과가 여기에 표시됩니다.</div>}</div>
      </form>
      {values.mode === 'operating' ? operatingSupplement : null}
      {content}
      <ShareDialog open={shareOpen} onClose={() => setShareOpen(false)} title={tool.name} summary={summary} shareUrl={typeof window === 'undefined' ? shareHref : `${window.location.origin}${shareHref}`} />
      {confirmReset ? <div ref={dialogRef} className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true" aria-label="초기화 확인">
        <button type="button" tabIndex={-1} className="absolute inset-0 bg-ink/40" onClick={() => setConfirmReset(false)} aria-label="취소" />
        <div className="relative w-[min(400px,calc(100%-1.5rem))] rounded-2xl bg-card p-5">
          <h2 className="text-lg font-semibold">입력값을 지울까요?</h2><p className="mt-2 text-sm text-muted">작성 중인 숫자가 모두 기본 예제값으로 돌아갑니다.</p>
          <div className="mt-4 grid grid-cols-2 gap-2"><button type="button" className="h-11 rounded-xl border border-border" onClick={() => setConfirmReset(false)}>취소</button><button type="button" className="h-11 rounded-xl bg-primary text-white dark:text-ink" onClick={reset}>초기화</button></div>
        </div>
      </div> : null}
    </div>
  </ShareContext.Provider>;
}
