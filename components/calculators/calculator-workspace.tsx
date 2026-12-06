"use client";

import { useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { AlertTriangle } from "lucide-react";
import { CalculatorExplain } from "@/components/calculators/calculator-explain";
import { ShareDialog } from "@/components/calculators/dialogs";
import { RelatedResources } from "@/components/calculators/related-resources";
import { RelatedBlogReadingForCalculator } from "@/components/content/related-blog-reading";
import { RelatedTechnicalGuidesKr } from "@/components/content/related-technical-guides";
import { krTechnicalGuidesForCalculator } from "@/lib/content/kr-technical-guides";
import { ResultPanel } from "@/components/calculators/result-panel";
import { ResultHandoff } from "@/components/calculators/result-handoff";
import { TechnicalDisclosure } from "@/components/calculators/technical-disclosure";
import { getCalculatorGuide } from "@/lib/data/calculator-guides";
import { WarningPanel } from "@/components/calculators/warning-panel";
import { FavoriteButton } from "@/components/ui/favorite-button";
import { useModalFocus } from "@/components/ui/use-modal-focus";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { PowerStripLoadEditor } from "@/components/calculators/power-strip-loads";
import { formSchemas, type FieldDef } from "@/lib/calculations/schemas";
import { contractPowerVoltageSuggestion, engines } from "@/lib/calculations/engines";
import { buildHandoffHref, parseHandoff } from "@/lib/calculations/handoff";
import { usePreferences } from "@/components/providers/preferences-provider";
import { pushRecentTool } from "@/lib/storage/local";
import type { CalculatorTool, CalculationOutcome, FormulaDefinition, ReferenceArticle } from "@/lib/types";
import { SITE } from "@/lib/types";
import { getCategoryById } from "@/lib/data/categories";
import { getStandardBasisBySlug } from "@/lib/data/standard-basis";
import { StandardStatusBadge, StandardStatusNote } from "@/components/calculators/standard-badge";
import { TrackCalculatorView } from "@/components/analytics/track-calculator-view";
import { GA_EVENT, trackGaEvent } from "@/lib/analytics/ga-events";

function visible(field: FieldDef, values: Record<string, string>) {
  if (!field.visibleWhen) return true;
  return field.visibleWhen.values.includes(values[field.visibleWhen.field] ?? "");
}

function isBasicDetailedToggle(field: FieldDef) {
  return (
    field.id === "mode" &&
    Boolean(field.options?.some((option) => option.value === "basic")) &&
    Boolean(field.options?.some((option) => option.value === "detailed"))
  );
}

function renderField(
  field: FieldDef,
  values: Record<string, string>,
  setField: (id: string, value: string) => void,
  formId: string,
  error?: string,
) {
  const inputId = `${formId}-${field.id}`;
  const errorId = `${inputId}-error`;
  return (
    <div key={field.id}>
      <label htmlFor={inputId} className="text-sm font-medium">
        {field.label}
        {field.required ? <span className="text-danger-ink"> *</span> : null}
      </label>
      {field.hint ? <p className="mt-1 text-xs text-muted">{field.hint}</p> : null}
      {field.kind === "select" ? (
        <select
          id={inputId}
          className="mt-1.5 h-11 w-full rounded-lg border border-border bg-surface px-3 text-sm"
          value={values[field.id] ?? ""}
          onChange={(event) => setField(field.id, event.target.value)}
        >
          {field.options?.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      ) : field.kind === "textarea" ? (
        <textarea
          id={inputId}
          rows={4}
          placeholder={field.placeholder}
          value={values[field.id] ?? ""}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className="mt-1.5 w-full rounded-lg border border-border bg-surface px-3 py-2 text-base"
          onChange={(event) => setField(field.id, event.target.value)}
        />
      ) : field.kind === "text" ? (
        <input
          id={inputId}
          type="text"
          enterKeyHint="done"
          placeholder={field.placeholder}
          value={values[field.id] ?? ""}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className="mt-1.5 h-11 w-full rounded-lg border border-border bg-surface px-3 text-base"
          onChange={(event) => setField(field.id, event.target.value)}
        />
      ) : (
        <div className="mt-1.5 flex gap-2">
          <input
            id={inputId}
            inputMode="decimal"
            enterKeyHint="done"
            type="text"
            min={field.min}
            max={field.max}
            step={field.step}
            placeholder={field.placeholder}
            value={values[field.id] ?? ""}
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
            className="h-11 min-w-0 flex-1 rounded-lg border border-border bg-surface px-3 text-base"
            onChange={(event) => setField(field.id, event.target.value)}
          />
          {field.unitField && field.units ? (
            <select
              aria-label={`${field.label} 단위`}
              className="h-11 w-[88px] rounded-lg border border-border bg-surface px-2 text-sm"
              value={values[field.unitField] ?? field.units[0]?.value}
              onChange={(event) => setField(field.unitField!, event.target.value)}
            >
              {field.units.map((unit) => (
                <option key={unit.value} value={unit.value}>
                  {unit.label}
                </option>
              ))}
            </select>
          ) : null}
        </div>
      )}
      {error ? (
        <p id={errorId} className="mt-1 flex items-center gap-1 text-sm text-danger-ink">
          <AlertTriangle className="size-3.5" aria-hidden />
          {error}
        </p>
      ) : null}
    </div>
  );
}

export function CalculatorWorkspace({
  tool,
  formula,
  related,
  articles,
}: {
  tool: CalculatorTool;
  formula: FormulaDefinition;
  related: CalculatorTool[];
  articles: ReferenceArticle[];
}) {
  const technicalGuides = useMemo(() => krTechnicalGuidesForCalculator(tool.slug), [tool.slug]);
  const relatedArticles = useMemo(() => {
    const inGuides = new Set(technicalGuides.map((g) => g.href));
    return articles.filter((a) => !inGuides.has(a.href));
  }, [articles, technicalGuides]);
  const schema = formSchemas[tool.slug];
  const { prefs } = usePreferences();
  const [values, setValues] = useState<Record<string, string>>(() => {
    const defaults = { ...(schema?.defaults ?? {}) };
    if (tool.slug.includes("current") && tool.slug !== "contract-power-current") {
      defaults.voltage = String(prefs.defaultVoltage);
    }
    return defaults;
  });
  const [dirty, setDirty] = useState(false);
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [outcome, setOutcome] = useState<CalculationOutcome | null>(null);
  const [shareOpen, setShareOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const resetDialogRef = useModalFocus(confirmReset, () => setConfirmReset(false));
  const formId = useId();
  const category = getCategoryById(tool.categoryId);
  const basis = getStandardBasisBySlug(tool.slug);
  const complex = schema?.layout === "complex";

  useEffect(() => {
    pushRecentTool(tool.id);
  }, [tool.id]);

  useEffect(() => {
    const incoming = parseHandoff(new URLSearchParams(window.location.search));
    if (Object.keys(incoming).length === 0) return;
    queueMicrotask(() => {
      setValues((current) => {
        const next = { ...current, ...incoming };
        if (incoming.mode === "detailed") setShowAdvanced(true);
        const engine = engines[tool.slug];
        if (engine) setOutcome(engine(next, prefs.precision));
        return next;
      });
    });
  }, [tool.slug, prefs.precision]);

  const fields = useMemo(() => schema?.fields ?? [], [schema]);
  const modeField = fields.find(isBasicDetailedToggle);
  const basicFields = fields.filter((field) => !field.advanced && !isBasicDetailedToggle(field));
  const advancedFields = fields.filter((field) => field.advanced);

  function setField(id: string, value: string) {
    setDirty(true);
    if (tool.slug === "transformer-impedance") {
      setOutcome(engines[tool.slug]({ ...values, [id]: value }, prefs.precision));
      setDirty(false);
    }
    setValues((current) => {
      const next = { ...current, [id]: value };
      if ((tool.slug === "contract-power-current" || tool.slug === "amp-to-kw") && id === "phase") {
        const suggested = contractPowerVoltageSuggestion(value, current.voltage ?? "", current.voltageUnit ?? "V");
        if (suggested) next.voltage = suggested;
      }
      return next;
    });
    if (id === "mode") setShowAdvanced(value === "detailed");
  }

  function calculate() {
    const engine = engines[tool.slug];
    if (!engine) return;
    const next = engine(values, prefs.precision);
    setOutcome(next);
    if (!next.ok) {
      const field = Object.keys(next.fieldErrors)[0];
      requestAnimationFrame(() => {
        const input = document.getElementById(`${formId}-${field}`)
          ?? document.getElementById(`${formId}-error-summary`);
        for (let parent = input?.parentElement; parent; parent = parent.parentElement) {
          if (parent instanceof HTMLDetailsElement) parent.open = true;
        }
        input?.focus();
      });
    }
    if (next.ok) {
      trackGaEvent(GA_EVENT.calculationRun, {
        tool_slug: tool.slug,
        ...(category ? { category: category.slug } : {}),
      });
    }
  }

  function reset() {
    if (schema) setValues(schema.defaults);
    setOutcome(null);
    setDirty(false);
    setShowAdvanced(false);
    setConfirmReset(false);
  }

  const crumbs = [
    { href: "/", label: "홈" },
    {
      href: tool.domain === "facility" ? "/tools/facility" : "/tools/electrical",
      label: tool.domain === "facility" ? "시설" : "전기",
    },
    ...(category ? [{ href: `/tools/categories/${category.slug}`, label: category.name }] : []),
    { label: tool.pageHeading ?? tool.name },
  ];

  const shareHref = buildHandoffHref(tool.href, values);
  const shareSummary =
    outcome && outcome.ok
      ? outcome.metrics.map((metric) => `${metric.label}: ${metric.value}${metric.unit ? ` ${metric.unit}` : ""}`).join("\n")
      : tool.description;

  if (!schema) {
    return <p>이 계산기의 입력 정의가 없습니다.</p>;
  }

  function fieldNode(field: FieldDef) {
    if (!visible(field, values)) return null;
    const error = outcome && !outcome.ok ? outcome.fieldErrors[field.id] : undefined;
    return renderField(field, values, setField, formId, error);
  }

  function fieldGroup(fieldsToRender: FieldDef[]) {
    const nodes: ReactNode[] = [];
    let lastSection: string | undefined;
    for (const field of fieldsToRender) {
      const node = fieldNode(field);
      if (!node) continue;
      if (field.section && field.section !== lastSection) {
        nodes.push(
          <p key={`section-${field.section}`} className="pt-1 text-xs font-semibold tracking-wide text-primary">
            {field.section}
          </p>,
        );
        lastSection = field.section;
      }
      nodes.push(node);
    }
    return nodes;
  }

  const actions = (
    <div className="mt-6 space-y-2">
      {outcome && !outcome.ok ? (
        <div id={`${formId}-error-summary`} tabIndex={-1}>
          <WarningPanel warnings={[{ level: "error", title: "계산 불가", message: outcome.formError || Object.values(outcome.fieldErrors).join(" ") }]} />
        </div>
      ) : null}
      <button type="submit" className="h-12 w-full rounded-lg bg-primary text-base font-semibold text-white shadow-sm dark:text-ink">
        계산하기
      </button>
      <button
        type="button"
        className="h-10 w-full text-sm text-muted hover:text-ink"
        onClick={() => (dirty ? setConfirmReset(true) : reset())}
      >
        입력 초기화
      </button>
    </div>
  );

  const resultBlock =
    outcome?.ok ? (
      <ResultPanel
        keepNumbersTogether={tool.slug === "transformer-impedance"}
        result={outcome}
        split={complex}
        actions={
          <ResultHandoff
            result={outcome}
            title={tool.name}
            pageUrl={`${SITE.url}${tool.href}`}
            toolSlug={tool.slug}
            category={category?.slug}
          />
        }
      />
    ) : (
      <div
        className={
          complex
            ? "mt-6 border-t border-border pt-5 text-sm leading-6 text-muted lg:mt-0 lg:border-t-0 lg:pt-0"
            : "mt-6 border-t border-border pt-5 text-sm leading-6 text-muted"
        }
      >
        값을 입력한 뒤 계산하기를 누르면 결과가 여기에 표시됩니다.
      </div>
    );

  return (
    <div className={complex ? "mx-auto w-full max-w-5xl" : "mx-auto w-full max-w-[840px]"}>
      <TrackCalculatorView toolSlug={tool.slug} category={category?.slug} />
      <Breadcrumb items={crumbs} compact />
      <header className="mb-6 flex items-start justify-between gap-3">
        <div>
          {category ? <p className="text-xs font-medium text-muted">{category.name}</p> : null}
          <h1 className="mt-1 text-2xl font-semibold tracking-tight">{tool.pageHeading ?? tool.name}</h1>
          {basis ? (
            <div className="mt-2 space-y-1.5">
              <StandardStatusBadge status={basis.standardStatus} />
              {basis.standardStatus === "manufacturer-data-required" ||
              basis.standardStatus === "verification-required" ||
              basis.standardStatus === "verified-kec" ||
              basis.standardStatus === "kec-related" ? (
                <StandardStatusNote status={basis.standardStatus} />
              ) : null}
            </div>
          ) : null}
          <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">{tool.description}</p>
          {tool.longDescription && tool.longDescription !== tool.description ? (
            <p className="mt-2 max-w-2xl text-sm leading-6">{tool.longDescription}</p>
          ) : null}
        </div>
        <FavoriteButton toolId={tool.id} toolName={tool.name} />
      </header>

      <form
        className={`rounded-[16px] border border-border bg-card p-5 sm:p-6 ${complex ? "lg:grid lg:grid-cols-2 lg:gap-10" : ""}`}
        onSubmit={(event) => {
          event.preventDefault();
          calculate();
        }}
      >
        <div>
          {modeField ? (
            <div className="mb-4 grid grid-cols-2 gap-2" role="group" aria-label="계산 모드">
              {modeField.options?.map((option) => {
                const active = (values.mode ?? "basic") === option.value;
                return (
                  <button
                    key={option.value}
                    type="button"
                    className={`h-11 rounded-xl text-sm font-medium ${
                      active ? "bg-primary text-white dark:text-ink" : "border border-border bg-surface"
                    }`}
                    onClick={() => setField("mode", option.value)}
                  >
                    {option.label}
                  </button>
                );
              })}
            </div>
          ) : null}
          <div className="space-y-3.5">{fieldGroup(basicFields)}</div>
          {tool.slug === "power-strip-capacity" ? (
            <PowerStripLoadEditor
              raw={values.loads ?? ""}
              errors={outcome && !outcome.ok ? outcome.fieldErrors : {}}
              onChange={(next) => setField("loads", next)}
            />
          ) : null}
          {advancedFields.length > 0 ? (
            <details
              className="mt-4 rounded-xl border border-border bg-surface px-3 py-2"
              open={modeField ? values.mode === "detailed" : showAdvanced}
              onToggle={(event) => {
                const open = (event.target as HTMLDetailsElement).open;
                setShowAdvanced(open);
                if (!modeField) return;
                const next = open ? "detailed" : "basic";
                if ((values.mode ?? "basic") !== next) setField("mode", next);
              }}
            >
              <summary className="cursor-pointer py-2 text-sm font-medium text-primary">상세 조건 펼치기</summary>
              <div className="space-y-3.5 pb-2 pt-1">{fieldGroup(advancedFields)}</div>
            </details>
          ) : null}
          {actions}
        </div>
        <div>{resultBlock}</div>
      </form>

      <CalculatorExplain slug={tool.slug} formula={formula} />

      <TechnicalDisclosure formula={formula} slug={tool.slug} variant={getCalculatorGuide(tool.slug) ? "compact" : "full"} />

      {tool.faqs.length > 0 ? (
        <section className="mt-8 border-t border-border pt-6">
          <h2 className="text-lg font-semibold">FAQ</h2>
          <dl className="mt-3 space-y-4">
            {tool.faqs.map((faq) => (
              <div key={faq.question}>
                <dt className="text-sm font-medium">{faq.question}</dt>
                <dd className="mt-1 text-sm leading-6 text-muted">{faq.answer}</dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      <RelatedResources
        related={related}
        articles={relatedArticles}
        sourceToolSlug={tool.slug}
        category={category?.slug}
        share={
          <button type="button" className="text-muted hover:text-primary" onClick={() => setShareOpen(true)}>
            공유
          </button>
        }
      />

      <RelatedTechnicalGuidesKr guides={technicalGuides} />

      <RelatedBlogReadingForCalculator region="KR" calculatorSlug={tool.slug} />

      <ShareDialog
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        title={tool.name}
        summary={shareSummary}
        shareUrl={typeof window === "undefined" ? shareHref : `${window.location.origin}${shareHref}`}
      />

      {confirmReset ? (
        <div ref={resetDialogRef} className="fixed inset-0 z-50 flex items-center justify-center" role="dialog" aria-modal="true" aria-label="초기화 확인">
          <button type="button" tabIndex={-1} className="absolute inset-0 bg-ink/40" onClick={() => setConfirmReset(false)} aria-label="취소" />
          <div className="relative w-[min(400px,calc(100%-1.5rem))] rounded-2xl bg-card p-5">
            <h2 className="text-lg font-semibold">입력값을 지울까요?</h2>
            <p className="mt-2 text-sm text-muted">작성 중인 숫자가 모두 기본 예제값으로 돌아갑니다.</p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button type="button" className="h-11 rounded-xl border border-border" onClick={() => setConfirmReset(false)}>
                취소
              </button>
              <button type="button" className="h-11 rounded-xl bg-primary text-white dark:text-ink" onClick={reset}>
                초기화
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
