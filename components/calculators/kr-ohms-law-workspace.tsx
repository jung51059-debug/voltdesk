'use client';
import { useState } from 'react';
import { OHM_PAIRS, type OhmPair } from '@/lib/us/new-tools';
import { solveKrOhm } from '@/lib/calculations/ohms-law';
import { convertUnit, displayNumber, product, readFinite } from '@/lib/calculations/electrical-conversion';
const quantities: Record<string, { label: string; units: Record<string, number>; value: string }> = {
  V: { label: '전압', units: { V: 1, mV: .001, kV: 1000 }, value: '12' }, I: { label: '전류', units: { A: 1, mA: .001, 'μA': .000001 }, value: '2' }, R: { label: '저항', units: { 'Ω': 1, 'kΩ': 1000, 'MΩ': 1e6 }, value: '6' }, P: { label: '전력', units: { W: 1, mW: .001, kW: 1000 }, value: '24' },
};
const field = 'min-h-11 w-full min-w-0 rounded-lg border border-border bg-surface px-3';
export function KrOhmsLawWorkspace() {
  const [pair, setPair] = useState<OhmPair>('V,I');
  const [values, setValues] = useState<Record<string, string>>({ V: '12', I: '2', R: '6', P: '24' });
  const [units, setUnits] = useState<Record<string, string>>({ V: 'V', I: 'A', R: 'Ω', P: 'W' });
  const [result, setResult] = useState<ReturnType<typeof solveKrOhm> | null>(null);
  const [error, setError] = useState('');
  const clear = () => { setResult(null); setError(''); };
  return <div className="rounded-2xl border border-border bg-card p-5"><form className="space-y-4" onSubmit={e => { e.preventDefault(); clear(); try { const [a, b] = pair.split(',').map(q => { const n = readFinite(values[q]); return n === 0 ? 0 : product([n, quantities[q].units[units[q]]]); }); setResult(solveKrOhm(pair, a, b)); } catch (e) { setError((e as Error).message); } }}>
    <label className="block">알고 있는 두 물리량<select className={field} value={pair} onChange={e => { setPair(e.target.value as OhmPair); clear(); }}>{OHM_PAIRS.map(p => <option key={p} value={p}>{p.split(',').map(q => quantities[q].label).join(' + ')}</option>)}</select></label>
    {pair.split(',').map(q => <div key={q} className="flex min-w-0 gap-3"><label className="min-w-0 flex-1">{quantities[q].label} ({q})<input className={field} inputMode="decimal" value={values[q]} onChange={e => { setValues({ ...values, [q]: e.target.value }); clear(); }} /></label><label>{quantities[q].label} 단위<select className={field} value={units[q]} onChange={e => { try { const value = convertUnit(values[q], quantities[q].units[units[q]], quantities[q].units[e.target.value]); setValues({ ...values, [q]: value }); setUnits({ ...units, [q]: e.target.value }); clear(); } catch (e) { setError((e as Error).message); } }}>{Object.keys(quantities[q].units).map(u => <option key={u}>{u}</option>)}</select></label></div>)}
    <button className="min-h-11 rounded-lg bg-primary px-5 text-white">계산하기</button>
  </form>{error && <p role="alert">{error}</p>}{result && <section aria-live="polite" data-testid="conversion-result" className="mt-6 space-y-3 break-words"><h2>계산 결과</h2><p>입력: {pair.split(',').map(q => `${quantities[q].label} ${values[q]} ${units[q]}`).join(', ')}</p><dl>{Object.entries(result).map(([q, n]) => <div key={q}><dt>{quantities[q].label}</dt><dd>{displayNumber(n)} {Object.keys(quantities[q].units)[0]}</dd></div>)}</dl><p>V = I × R; I = V/R; R = V/I; P = V × I = I²R = V²/R</p><p>{displayNumber(result.V)} V = {displayNumber(result.I)} A × {displayNumber(result.R)} Ω</p><p>{displayNumber(result.P)} W = {displayNumber(result.V)} V × {displayNumber(result.I)} A</p></section>}</div>;
}
