'use client';
import { useId, useState, type ReactNode } from 'react';
import { energyTime, type EnergyDirection, type TimeBasis } from '@/lib/calculations/energy-time';
import { readFinite, checked, product, convertUnit, displayNumber } from '@/lib/calculations/electrical-conversion';

const field = 'mt-1 min-h-11 w-full min-w-0 rounded-lg border border-border bg-surface px-3';
export function EnergyCostOperatingMode({ billing, us = false }: { billing: ReactNode; us?: boolean }) {
  const [mode, setMode] = useState('bill');
  return <div className="space-y-5"><label className="block">{us ? 'Energy cost calculation mode' : '전기요금 계산 모드'}<select className={field} value={mode} onChange={e => setMode(e.target.value)}><option value="bill">{us ? 'Existing metered energy and cost estimate' : '기존 사용량 및 요금 추정'}</option><option value="operating">{us ? 'Operating energy: W ↔ kWh with time' : '운전 전력량: 시간 기반 W ↔ kWh'}</option></select></label><div hidden={mode !== 'bill'}>{billing}</div><div hidden={mode !== 'operating'}>{mode === 'operating' && <h1 className="mb-5 text-2xl font-semibold">{us ? 'Operating Energy Calculator — W ↔ kWh with Time' : '시간 기반 전력량 계산'}</h1>}<EnergyTimeWorkspace us={us} /></div></div>;
}

export function EnergyTimeWorkspace({ us = false }: { us?: boolean }) {
  const id = useId(), t = (kr: string, en: string) => us ? en : kr;
  const [direction, setDirection] = useState<EnergyDirection>('power-to-energy');
  const [basis, setBasis] = useState<TimeBasis>('total');
  const [power, setPower] = useState('1000'), [powerUnit, setPowerUnit] = useState('W');
  const [energy, setEnergy] = useState('2'), [energyUnit, setEnergyUnit] = useState('kWh');
  const [times, setTimes] = useState({ total: { value: '1', unit: 'hours' }, daily: { value: '5', unit: 'hours' } });
  const [days, setDays] = useState('30');
  const [result, setResult] = useState<ReturnType<typeof energyTime> | null>(null), [error, setError] = useState('');
  const clear = () => { setResult(null); setError(''); };
  const time = times[basis];
  function changeTimeUnit(unit: string) {
    try { const value = convertUnit(time.value, time.unit === 'minutes' ? 1 / 60 : 1, unit === 'minutes' ? 1 / 60 : 1); setTimes({ ...times, [basis]: { value, unit } }); clear(); }
    catch (e) { setError((e as Error).message); }
  }
  return <section className="rounded-2xl border border-border bg-card p-5 space-y-5" aria-label={t('시간 기반 전력량 변환', 'Time-based energy conversion')}>
    <h2 className="text-xl font-semibold">{t('시간 기반 W↔kWh 변환', 'W ↔ kWh with operating time')}</h2>
    <p>{t('전력과 전력량은 다릅니다. 일정한 전력 또는 기간 평균 전력을 기준으로 사용시간과 함께 계산합니다. 기존 사용자 입력 단가와 요금 추정 계산은 바꾸지 않습니다.', 'Power and energy are different quantities. Use duration with constant or period-average power. Existing user-entered rates and cost estimates remain separate.')}</p>
    <form className="space-y-4" onSubmit={e => { e.preventDefault(); clear(); try {
      const raw = readFinite(direction === 'power-to-energy' ? power : energy); checked(raw, false);
      const scale = direction === 'power-to-energy' ? (powerUnit === 'kW' ? 1000 : 1) : (energyUnit === 'Wh' ? .001 : 1);
      const amount = raw === 0 ? 0 : product([raw, scale]);
      const duration = readFinite(time.value); checked(duration, false);
      const hours = duration === 0 ? 0 : product([duration, time.unit === 'minutes' ? 1 / 60 : 1]);
      setResult(energyTime(direction, amount, hours, basis, basis === 'daily' ? readFinite(days) : 1));
    } catch (e) { setError((e as Error).message); } }}>
      <label className="block" htmlFor={`${id}-direction`}>{t('변환 방향', 'Conversion direction')}<select id={`${id}-direction`} className={field} value={direction} onChange={e => { setDirection(e.target.value as EnergyDirection); clear(); }}><option value="power-to-energy">{t('전력 + 시간 → 전력량', 'Power + time → energy')}</option><option value="energy-to-power">{t('전력량 + 시간 → 평균 전력', 'Energy + time → average power')}</option></select></label>
      {direction === 'power-to-energy' ? <div className="flex min-w-0 gap-3"><label className="min-w-0 flex-1">{t('소비전력', 'Operating power')}<input className={field} inputMode="decimal" value={power} onChange={e => { setPower(e.target.value); clear(); }} /></label><label>{t('전력 단위', 'Power unit')}<select className={field} value={powerUnit} onChange={e => { try { setPower(convertUnit(power, powerUnit === 'kW' ? 1000 : 1, e.target.value === 'kW' ? 1000 : 1)); setPowerUnit(e.target.value); clear(); } catch (e) { setError((e as Error).message); } }}><option>W</option><option>kW</option></select></label></div> : <div className="flex min-w-0 gap-3"><label className="min-w-0 flex-1">{t('전력량', 'Energy amount')}<input className={field} inputMode="decimal" value={energy} onChange={e => { setEnergy(e.target.value); clear(); }} /></label><label>{t('전력량 단위', 'Energy unit')}<select className={field} value={energyUnit} onChange={e => { try { setEnergy(convertUnit(energy, energyUnit === 'Wh' ? .001 : 1, e.target.value === 'Wh' ? .001 : 1)); setEnergyUnit(e.target.value); clear(); } catch (e) { setError((e as Error).message); } }}><option>Wh</option><option>kWh</option></select></label></div>}
      <label className="block">{t('시간 입력 방식', 'Time basis')}<select className={field} value={basis} onChange={e => { setBasis(e.target.value as TimeBasis); clear(); }}><option value="total">{t('총 사용시간', 'Total duration')}</option><option value="daily">{t('하루 사용시간 × 사용일수', 'Daily duration × days')}</option></select></label>
      <div className="flex min-w-0 gap-3"><label className="min-w-0 flex-1">{basis === 'daily' ? t('하루 사용시간', 'Daily duration') : t('총 사용시간', 'Total duration')}<input className={field} inputMode="decimal" value={time.value} onChange={e => { setTimes({ ...times, [basis]: { ...time, value: e.target.value } }); clear(); }} /></label><label>{t('시간 단위', 'Time unit')}<select className={field} value={time.unit} onChange={e => changeTimeUnit(e.target.value)}><option value="hours">{t('시간 (h)', 'Hours (h)')}</option><option value="minutes">{t('분 (min)', 'Minutes (min)')}</option></select></label></div>
      {basis === 'daily' && <label className="block">{t('사용일수', 'Days')}<input className={field} inputMode="decimal" value={days} onChange={e => { setDays(e.target.value); clear(); }} /></label>}
      <p className="text-sm text-muted">{t('일별 사용시간만 하루 24시간 이하입니다. 총 사용시간에는 이 제한을 적용하지 않습니다. 역산하려면 총 사용시간이 0보다 커야 합니다.', 'Only daily duration is limited to 24 hours. Total duration can exceed 24 hours. Reverse calculation requires positive total duration.')}</p>
      <button className="min-h-11 rounded-lg bg-primary px-5 text-white">{t('전력량 변환 계산', 'Calculate energy conversion')}</button>
    </form>
    {error && <p role="alert">{error}</p>}
    {result && <section aria-live="polite" data-testid="energy-time-result" className="space-y-2 break-words"><h3>{t('변환 결과', 'Conversion results')}</h3><p>{displayNumber(result.kwh)} kWh</p><p>{displayNumber(result.watts)} W / {displayNumber(result.kw)} kW</p><p>{result.formula}</p><p>{t('총 사용시간', 'Total duration')}: {displayNumber(result.totalHours)} h{basis === 'daily' ? ` (${time.value} ${time.unit} × ${days})` : ''}</p><p>{direction === 'power-to-energy' ? `${displayNumber(result.watts)} × ${displayNumber(result.totalHours)} / 1000 = ${displayNumber(result.kwh)} kWh` : `${displayNumber(result.kwh)} × 1000 / ${displayNumber(result.totalHours)} = ${displayNumber(result.watts)} W`}</p></section>}
    <p>{t('100W × 5h/일 × 30일 = 15kWh. 60W × 30분 = 0.03kWh. 2kWh ÷ 4h = 평균 500W. 요금표·누진구간·세금·연료비 조정·실제 청구액은 계산하지 않습니다.', '100W × 5h/day × 30 days = 15kWh. 60W × 30min = 0.03kWh. 2kWh / 4h = 500W average. No tariff schedule, taxes, fixed fees or automatic bill calculation is added.')}</p>
    <details><summary>{t('시간 없이 W를 kWh로 바꿀 수 있나요?', 'Can watts be converted to kWh without time?')}</summary><p>{t('아니요. 전력은 에너지 사용 속도이므로 사용시간이 필요합니다. 역산한 전력은 기간 평균값이며 기기의 순간 최대 소비전력이 아닙니다.', 'No. Power is the rate of energy use, so duration is required. Reverse conversion gives period-average power, not peak device power.')}</p></details>
  </section>;
}
