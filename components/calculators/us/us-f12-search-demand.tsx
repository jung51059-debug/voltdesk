'use client';

import { useId, useState } from 'react';
import { UsResultCopy } from './us-result-copy';
import { SITE } from '@/lib/types';
import { internalCalculatorBySlug } from '@/lib/us/internal-calculators';
import { FavoriteButton } from '@/components/ui/favorite-button';
import { isUsPublicPath } from '@/lib/us/release-gate';
import {
  calculateSolarPanel,
  solarPanelDefaults,
  type SolarPanelInput,
  type SolarPanelResult,
} from '@/lib/us/solar-panel-calculator';
import {
  calculateEvChargingCost,
  evChargingDefaults,
  type EvChargingInput,
  type EvChargingResult,
} from '@/lib/us/ev-charging-cost';
import {
  calculateElectricalLoad,
  electricalLoadDefaults,
  type ElectricalLoadInput,
  type ElectricalLoadResult,
  type LoadRowInput,
} from '@/lib/us/electrical-load-estimator';

const control =
  'mt-1 min-h-11 w-full min-w-0 rounded-lg border border-border bg-surface px-3 py-2 text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
const button =
  'min-h-11 rounded-lg border border-border bg-surface px-4 py-2 text-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary';
const show = (n: number) =>
  n !== 0 && (Math.abs(n) < 1e-5 || Math.abs(n) >= 1e9)
    ? n.toExponential(6)
    : n.toLocaleString('en-US', { maximumFractionDigits: 6 });

type FieldProps = {
  label: string;
  field: string;
  value: string;
  set: (v: string) => void;
  options?: string[];
};
function Field({ label, field, value, set, options }: FieldProps) {
  const id = useId();
  return (
    <div className="min-w-0">
      <label htmlFor={id} className="font-medium">
        {label}
      </label>
      {options ? (
        <select id={id} data-field={field} className={control} value={value} onChange={(e) => set(e.target.value)}>
          {options.map((o) => (
            <option key={o}>
              {o}
            </option>
          ))}
        </select>
      ) : (
        <input
          id={id}
          data-field={field}
          type="text"
          inputMode="decimal"
          className={control}
          value={value}
          onChange={(e) => set(e.target.value)}
        />
      )}
    </div>
  );
}

function InternalShell({
  slug,
  intro,
  children,
  formula,
  limits,
}: {
  slug: string;
  intro: string;
  children: React.ReactNode;
  formula: string;
  limits: string;
}) {
  const reg = internalCalculatorBySlug(slug)!;
  return (
    <article className="mx-auto max-w-3xl min-w-0 space-y-6 break-words" data-expansion={slug}>
      <header>
        <h1 className="text-2xl font-semibold">{reg.title}</h1>
        <p className="mt-2">{intro}</p>
        {isUsPublicPath(reg.href) ? <FavoriteButton toolId={reg.id} toolName={reg.title} /> : <p className="mt-2 text-sm">Unpublished internal calculator (noindex). Not in public search or sitemap.</p>}
      </header>
      {children}
      <section>
        <h2 className="text-xl font-semibold">Formula</h2>
        <p>{formula}</p>
      </section>
      <section>
        <h2 className="text-xl font-semibold">Limitations</h2>
        <p>{limits}</p>
      </section>
    </article>
  );
}

export function SolarPanelCalculatorUs() {
  const errorId = useId();
  const reg = internalCalculatorBySlug('solar-panel-calculator')!;
  const [input, setInput] = useState<SolarPanelInput>(solarPanelDefaults);
  const [result, setResult] = useState<SolarPanelResult | null>(null);
  const [error, setError] = useState('');
  const change = (v: Partial<SolarPanelInput>) => {
    setInput((x) => ({ ...x, ...v }));
    setResult(null);
    setError('');
  };
  const rows = result
    ? [
        ...(result.requiredSystemKw != null
          ? [
              { label: 'Required system size', value: `${show(result.requiredSystemKw)} kW` },
              { label: 'Required panels (rounded up)', value: String(result.requiredPanels) },
            ]
          : []),
        { label: 'Installed DC capacity', value: `${show(result.installedKw)} kW` },
        { label: 'Estimated daily generation', value: `${show(result.expectedDailyKwh)} kWh` },
        { label: 'Estimated monthly generation', value: `${show(result.expectedMonthlyKwh)} kWh (${result.monthlyDaysUsed} d)` },
        { label: 'Estimated annual generation', value: `${show(result.expectedAnnualKwh)} kWh` },
        ...(result.estimatedValueUsd != null
          ? [{ label: 'Illustrative daily energy value', value: `${show(result.estimatedValueUsd)} USD` }]
          : []),
      ]
    : [];
  return (
    <InternalShell
      slug="solar-panel-calculator"
      intro="Estimate required PV size or generation from user-supplied peak sun hours and performance ratio. This is a simple energy-balance model, not NREL PVWatts or NEC Article 690 design."
      formula="DailyEnergy = Monthly/Days; PR = 1 − loss% OR user PR; Required kW = Daily/(PSH×PR); Panels = ceil(kW×1000/W); Generation = Installed kW × PSH × PR."
      limits="User-entered PSH only; no roof azimuth, shading, temperature, inverter clipping, battery off-grid design, or guaranteed savings."
    >
      <form
        aria-describedby={error ? errorId : undefined}
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          try {
            setResult(calculateSolarPanel(input));
            setError('');
          } catch (err) {
            setResult(null);
            setError(err instanceof Error ? err.message : 'Check inputs.');
          }
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field
            field="mode"
            label="Calculation mode"
            value={input.mode === 'size' ? 'Required system size' : 'Panel output'}
            options={['Required system size', 'Panel output']}
            set={(v) => change({ mode: v.startsWith('Required') ? 'size' : 'output' })}
          />
          <Field
            field="energyBasis"
            label="Energy input basis"
            value={input.energyBasis === 'daily' ? 'Daily kWh' : 'Monthly kWh'}
            options={['Daily kWh', 'Monthly kWh']}
            set={(v) => change({ energyBasis: v.startsWith('Daily') ? 'daily' : 'monthly' })}
          />
          {input.energyBasis === 'daily' ? (
            <Field field="dailyKwh" label="Daily electricity use (kWh/day)" value={input.dailyKwh} set={(v) => change({ dailyKwh: v })} />
          ) : (
            <>
              <Field field="monthlyKwh" label="Monthly electricity (kWh)" value={input.monthlyKwh} set={(v) => change({ monthlyKwh: v })} />
              <Field field="daysPerMonth" label="Days in billing period" value={input.daysPerMonth} set={(v) => change({ daysPerMonth: v })} />
            </>
          )}
          {input.mode === 'output' ? (
            <Field field="panelCount" label="Number of panels" value={input.panelCount} set={(v) => change({ panelCount: v })} />
          ) : null}
          <Field field="peakSunHours" label="Peak sun hours (h/day)" value={input.peakSunHours} set={(v) => change({ peakSunHours: v })} />
          <Field field="panelWatts" label="Panel rated power (W)" value={input.panelWatts} set={(v) => change({ panelWatts: v })} />
          <Field
            field="performanceInput"
            label="Loss model"
            value={input.performanceInput === 'pr' ? 'Performance ratio' : 'Loss percent'}
            options={['Performance ratio', 'Loss percent']}
            set={(v) => change({ performanceInput: v.startsWith('Performance') ? 'pr' : 'loss' })}
          />
          {input.performanceInput === 'pr' ? (
            <Field field="performanceRatio" label="System performance ratio (0–1)" value={input.performanceRatio} set={(v) => change({ performanceRatio: v })} />
          ) : (
            <Field field="lossPercent" label="System loss (%)" value={input.lossPercent} set={(v) => change({ lossPercent: v })} />
          )}
          <Field field="electricityRateUsd" label="Optional energy value (USD/kWh)" value={input.electricityRateUsd} set={(v) => change({ electricityRateUsd: v })} />
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="submit" className={button}>
            Calculate
          </button>
          <button type="button" className={button} onClick={() => { setInput(solarPanelDefaults()); setResult(null); setError(''); }}>
            Reset
          </button>
        </div>
      </form>
      {error ? <p id={errorId} role="alert" className="rounded-lg border border-border p-3">{error}</p> : null}
      {result ? (
        <section aria-live="polite" aria-atomic="true" aria-label="Solar results" className="space-y-3 rounded-xl border border-border bg-card p-4">
          <h2 className="text-xl font-semibold">Results</h2>
          <dl className="space-y-2">
            {rows.map((r) => (
              <div key={r.label}>
                <dt>{r.label}</dt>
                <dd className="font-semibold">{r.value}</dd>
              </div>
            ))}
          </dl>
          <UsResultCopy
            mode="plain"
            title={reg.title}
            pageUrl={SITE.url + reg.href}
            inputs={Object.entries(input).map(([label, value]) => ({ label, value: String(value) }))}
            results={rows}
            notes={['Simple PSH model; not PVWatts API.']}
          />
        </section>
      ) : null}
    </InternalShell>
  );
}

export function EvChargingCostUs() {
  const errorId = useId();
  const reg = internalCalculatorBySlug('ev-charging-cost')!;
  const [input, setInput] = useState<EvChargingInput>(evChargingDefaults);
  const [result, setResult] = useState<EvChargingResult | null>(null);
  const [error, setError] = useState('');
  const change = (v: Partial<EvChargingInput>) => {
    setInput((x) => ({ ...x, ...v }));
    setResult(null);
    setError('');
  };
  const rows = result
    ? [
        { label: 'Battery energy to charge', value: `${show(result.batteryEnergyKwh)} kWh` },
        { label: 'Grid energy (AC meter)', value: `${show(result.gridEnergyKwh)} kWh` },
        { label: 'Charging electricity cost', value: `${show(result.chargingCostUsd)} USD` },
        ...(result.estimatedHours != null ? [{ label: 'Estimated charging time', value: `${show(result.estimatedHours)} h` }] : []),
        ...(result.monthlyCostUsd != null
          ? [
              { label: 'Monthly grid energy', value: `${show(result.monthlyGridKwh!)} kWh` },
              { label: 'Monthly charging cost', value: `${show(result.monthlyCostUsd)} USD` },
            ]
          : []),
      ]
    : [];
  return (
    <InternalShell
      slug="ev-charging-cost"
      intro="Estimate grid energy and electricity cost to charge from one state-of-charge to another using usable battery capacity and charging efficiency."
      formula="E_battery = Capacity×(SOC₂−SOC₁)/100; E_grid = E_battery/η; Cost = E_grid×rate; time = E_grid/P_charger."
      limits="Constant charger input power; no DC fast-charge taper, demand charges, time-of-use tariffs, or breaker sizing."
    >
      <form
        aria-describedby={error ? errorId : undefined}
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          try {
            setResult(calculateEvChargingCost(input));
            setError('');
          } catch (err) {
            setResult(null);
            setError(err instanceof Error ? err.message : 'Check inputs.');
          }
        }}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field field="batteryKwh" label="Usable battery capacity (kWh)" value={input.batteryKwh} set={(v) => change({ batteryKwh: v })} />
          <Field field="currentSoc" label="Current SOC (%)" value={input.currentSoc} set={(v) => change({ currentSoc: v })} />
          <Field field="targetSoc" label="Target SOC (%)" value={input.targetSoc} set={(v) => change({ targetSoc: v })} />
          <Field field="chargingEfficiency" label="Charging efficiency (%)" value={input.chargingEfficiency} set={(v) => change({ chargingEfficiency: v })} />
          <Field field="electricityRateUsd" label="Electricity rate (USD/kWh)" value={input.electricityRateUsd} set={(v) => change({ electricityRateUsd: v })} />
          <Field field="chargerInputKw" label="Charger AC input power (kW)" value={input.chargerInputKw} set={(v) => change({ chargerInputKw: v })} />
          <Field field="sessionsPerMonth" label="Optional sessions per month" value={input.sessionsPerMonth} set={(v) => change({ sessionsPerMonth: v })} />
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="submit" className={button}>Calculate</button>
          <button type="button" className={button} onClick={() => { setInput(evChargingDefaults()); setResult(null); setError(''); }}>Reset</button>
        </div>
      </form>
      {error ? <p id={errorId} role="alert" className="rounded-lg border border-border p-3">{error}</p> : null}
      {result ? (
        <section aria-live="polite" aria-atomic="true" className="space-y-3 rounded-xl border border-border bg-card p-4">
          <h2 className="text-xl font-semibold">Results</h2>
          <dl className="space-y-2">{rows.map((r) => <div key={r.label}><dt>{r.label}</dt><dd className="font-semibold">{r.value}</dd></div>)}</dl>
          <UsResultCopy mode="plain" title={reg.title} pageUrl={SITE.url + reg.href} inputs={Object.entries(input).map(([k, v]) => ({ label: k, value: String(v) }))} results={rows} notes={['Usable capacity basis; grid-side energy.']} />
        </section>
      ) : null}
    </InternalShell>
  );
}

export function ElectricalLoadEstimatorUs() {
  const errorId = useId();
  const reg = internalCalculatorBySlug('electrical-load-estimator')!;
  const [input, setInput] = useState<ElectricalLoadInput>(electricalLoadDefaults);
  const [result, setResult] = useState<ElectricalLoadResult | null>(null);
  const [error, setError] = useState('');
  const change = (v: Partial<ElectricalLoadInput>) => {
    setInput((x) => ({ ...x, ...v }));
    setResult(null);
    setError('');
  };
  const updateRow = (index: number, patch: Partial<LoadRowInput>) => {
    change({ rows: input.rows.map((r, i) => (i === index ? { ...r, ...patch } : r)) });
  };
  const rows = result
    ? [
        { label: 'Connected load', value: `${show(result.connectedKw)} kW` },
        { label: 'Estimated demand load', value: `${show(result.demandKw)} kW` },
        { label: 'Apparent power (demand)', value: `${show(result.apparentKva)} kVA` },
        { label: 'Connected current', value: `${show(result.connectedCurrentA)} A` },
        { label: 'Estimated demand current', value: `${show(result.demandCurrentA)} A` },
        ...(result.energyKwh != null ? [{ label: 'Energy (operating hours)', value: `${show(result.energyKwh)} kWh` }] : []),
      ]
    : [];
  return (
    <InternalShell
      slug="electrical-load-estimator"
      intro="Sum equipment real power with a user demand factor under one voltage and phase configuration. Not NEC Article 220 service calculation."
      formula="P_conn = Σ(qty×W); P_demand = P_conn×DF; S = P/PF; I_1φ = P/(V×PF); I_3φ = P/(√3×V_LL×PF)."
      limits="Single voltage and phase for all lines; no neutral imbalance, harmonic, or breaker/wire approval."
    >
      <form
        aria-describedby={error ? errorId : undefined}
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          try {
            setResult(calculateElectricalLoad(input));
            setError('');
          } catch (err) {
            setResult(null);
            setError(err instanceof Error ? err.message : 'Check inputs.');
          }
        }}
      >
        {input.rows.map((row, i) => (
          <fieldset key={i} className="grid gap-3 rounded-xl border border-border p-3 sm:grid-cols-3">
            <legend className="px-1 font-medium">Line {i + 1}</legend>
            <Field field={`label-${i}`} label="Label" value={row.label} set={(v) => updateRow(i, { label: v })} />
            <Field field={`qty-${i}`} label="Quantity" value={row.quantity} set={(v) => updateRow(i, { quantity: v })} />
            <Field field={`w-${i}`} label="Input power (W)" value={row.powerW} set={(v) => updateRow(i, { powerW: v })} />
          </fieldset>
        ))}
        <div className="grid gap-4 sm:grid-cols-2">
          <Field field="demandFactor" label="Demand factor (user)" value={input.demandFactor} set={(v) => change({ demandFactor: v })} />
          <Field field="voltage" label="Voltage (V)" value={input.voltage} set={(v) => change({ voltage: v })} />
          <Field
            field="phase"
            label="Phase"
            value={input.phase === 'single' ? 'Single-phase' : 'Three-phase balanced'}
            options={['Single-phase', 'Three-phase balanced']}
            set={(v) => change({ phase: v.startsWith('Single') ? 'single' : 'three' })}
          />
          <Field field="pf" label="Power factor" value={input.pf} set={(v) => change({ pf: v })} />
          <Field field="operatingHours" label="Optional operating hours" value={input.operatingHours} set={(v) => change({ operatingHours: v })} />
        </div>
        <div className="flex flex-wrap gap-3">
          <button type="submit" className={button}>Calculate</button>
          <button type="button" className={button} onClick={() => { setInput(electricalLoadDefaults()); setResult(null); setError(''); }}>Reset</button>
        </div>
      </form>
      {error ? <p id={errorId} role="alert" className="rounded-lg border border-border p-3">{error}</p> : null}
      {result ? (
        <section aria-live="polite" aria-atomic="true" className="space-y-3 rounded-xl border border-border bg-card p-4">
          <h2 className="text-xl font-semibold">Results</h2>
          <dl className="space-y-2">{rows.map((r) => <div key={r.label}><dt>{r.label}</dt><dd className="font-semibold">{r.value}</dd></div>)}</dl>
          <UsResultCopy mode="plain" title={reg.title} pageUrl={SITE.url + reg.href} inputs={[{ label: 'rows', value: JSON.stringify(input.rows) }, ...Object.entries(input).filter(([k]) => k !== 'rows').map(([k, v]) => ({ label: k, value: String(v) }))]} results={rows} notes={['General load estimate only.']} />
        </section>
      ) : null}
    </InternalShell>
  );
}
