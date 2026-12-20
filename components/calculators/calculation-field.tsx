import { AlertTriangle } from 'lucide-react';
import type { FieldDef } from '@/lib/calculations/schemas';

export function renderCalculationField(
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
