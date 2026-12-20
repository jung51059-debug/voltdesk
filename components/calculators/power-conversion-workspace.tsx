'use client';
import { useState } from 'react';
import { convertPower, convertUnit, displayNumber, readFinite, product, type PowerMode, type PowerDirection } from '@/lib/calculations/electrical-conversion';

const field = 'mt-1 min-h-11 w-full min-w-0 rounded-lg border border-border bg-surface px-3';
export function PowerConversionWorkspace({ us = false }: { us?: boolean }) {
  const [mode, setMode] = useState<PowerMode>('1');
  const [direction, setDirection] = useState<PowerDirection>('a-to-w');
  const [voltage, setVoltage] = useState(us ? '480' : '220');
  const [voltageUnit, setVoltageUnit] = useState('V');
  const [current, setCurrent] = useState('20');
  const [power, setPower] = useState('1500');
  const [unit, setUnit] = useState('W');
  const [pf, setPf] = useState('1');
  const [result, setResult] = useState<ReturnType<typeof convertPower> | null>(null);
  const [error, setError] = useState('');
  const clear = () => { setResult(null); setError(''); };
  const t = (kr: string, en: string) => us ? en : kr;
  return <div className="rounded-2xl border border-border bg-card p-5"><form className="space-y-4" onSubmit={e => {
    e.preventDefault(); clear();
    try {
      const entered = readFinite(direction === 'a-to-w' ? current : power);
      const amount = direction === 'w-to-a' && unit === 'kW' && entered !== 0 ? product([entered, 1000]) : entered;
      const volts = product([readFinite(voltage), voltageUnit === 'kV' ? 1000 : 1]);
      setResult(convertPower(mode, direction, volts, amount, mode === 'dc' ? 1 : readFinite(pf)));
    } catch (e) { setError(e instanceof Error ? e.message : 'Invalid input'); }
  }}>
    <label className="block">{t('계산 방향', 'Calculation direction')}<select className={field} value={direction} onChange={e => { setDirection(e.target.value as PowerDirection); clear(); }}>
      <option value="a-to-w">{t('전류(A) → 전력(W/kW)', 'Amps to Watts')}</option><option value="w-to-a">{t('전력(W/kW) → 전류(A)', 'Watts to Amps')}</option>
    </select></label>
    <label className="block">{t('전원 방식', 'Power supply')}<select className={field} value={mode} onChange={e => { setMode(e.target.value as PowerMode); clear(); }}><option value="dc">DC</option><option value="1">{t('단상 AC', 'Single-phase AC')}</option><option value="3">{t('균형 3상 AC', 'Balanced three-phase AC')}</option></select></label>
    <label className="block">{mode === '3' ? t('선간전압 VLL', 'Line-to-line voltage VLL') : t('전압', 'Voltage')} ({voltageUnit}{mode !== 'dc' ? ' RMS' : ''})<input className={field} inputMode="decimal" value={voltage} onChange={e => { setVoltage(e.target.value); clear(); }} /></label>
    <label className="block">{t('전압 단위', 'Voltage unit')}<select className={field} value={voltageUnit} onChange={e => { try { setVoltage(convertUnit(voltage, voltageUnit === 'kV' ? 1000 : 1, e.target.value === 'kV' ? 1000 : 1)); setVoltageUnit(e.target.value); clear(); } catch (e) { setError((e as Error).message); } }}><option>V</option><option>kV</option></select></label>
    {direction === 'a-to-w' ? <label className="block">{t('전류 (A)', 'Current (A)')}<input className={field} inputMode="decimal" value={current} onChange={e => { setCurrent(e.target.value); clear(); }} /></label> : <>
      <label className="block">{t('유효전력', 'Real power')}<input className={field} inputMode="decimal" value={power} onChange={e => { setPower(e.target.value); clear(); }} /></label>
      <label className="block">{t('전력 단위', 'Power unit')}<select className={field} value={unit} onChange={e => { try { setPower(convertUnit(power, unit === 'kW' ? 1000 : 1, e.target.value === 'kW' ? 1000 : 1)); setUnit(e.target.value); clear(); } catch (e) { setError((e as Error).message); } }}><option>W</option><option>kW</option></select></label>
    </>}
    {mode !== 'dc' && <label className="block">{t('역률 PF', 'Power factor PF')}<input className={field} inputMode="decimal" value={pf} onChange={e => { setPf(e.target.value); clear(); }} /></label>}
    <button className="min-h-11 rounded-lg bg-primary px-5 text-white">{t('계산하기', 'Calculate')}</button>
  </form>
    <p className="mt-4 text-sm text-muted">{t('AC는 RMS 값입니다. 3상은 균형 부하의 선간전압을 사용합니다. W는 유효전력이며 피상전력 VA와 다릅니다. 효율은 적용하지 않습니다.', 'AC uses RMS values. Three-phase voltage is line-to-line for a balanced load. W is real power, distinct from apparent power VA. No efficiency factor is applied.')}</p>
    {error && <p className="mt-4" role="alert">{error}</p>}
    {result && <section aria-live="polite" data-testid="conversion-result" className="mt-6 space-y-3 break-words"><h2>{t('계산 결과', 'Results')}</h2><dl>{[[t('전류', 'Current'), result.amps, 'A'], [t('전력', 'Power'), result.watts, 'W'], [t('전력', 'Power'), result.kw, 'kW']].map(([label, value, u]) => <div key={u}><dt>{label} ({u})</dt><dd>{displayNumber(Number(value))} {u}</dd></div>)}</dl><p>{result.formula}</p><p>{mode} · {voltage} {voltageUnit} · {result.amps} A{mode !== 'dc' ? ` · PF ${pf}` : ''}</p><p>{displayNumber(result.watts)} W ÷ 1000 = {displayNumber(result.kw)} kW</p><p>{t('차단기·전선 선정 및 설비 안전을 결정하는 값이 아닙니다.', 'This does not select breakers, wire sizes or establish installation safety.')}</p></section>}
  </div>;
}
