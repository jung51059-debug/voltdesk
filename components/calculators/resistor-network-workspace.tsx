'use client';
import { useState } from 'react';
import { resistorNetwork, readFinite, product, convertUnit, displayNumber, RESISTOR_LIMIT } from '@/lib/calculations/electrical-conversion';
const units: Record<string, number> = { 'Ω': 1, 'kΩ': 1000, 'MΩ': 1000000 };
const field = 'min-h-11 w-full min-w-0 rounded-lg border border-border bg-surface px-3';
export function ResistorNetworkWorkspace() {
  const [mode, setMode] = useState<'series' | 'parallel'>('series');
  const [rows, setRows] = useState([{ value: '100', unit: 'Ω' }, { value: '220', unit: 'Ω' }, { value: '330', unit: 'Ω' }]);
  const [result, setResult] = useState<{ value: number; inputs: number[] } | null>(null);
  const [error, setError] = useState('');
  const clear = () => { setResult(null); setError(''); };
  return <div className="rounded-2xl border border-border bg-card p-5"><form className="space-y-4" onSubmit={e => { e.preventDefault(); clear(); try { const inputs = rows.map(r => product([readFinite(r.value), units[r.unit]])); setResult({ value: resistorNetwork(mode, inputs), inputs }); } catch (e) { setError((e as Error).message); } }}>
    <label className="block">연결 방식<select className={field} value={mode} onChange={e => { setMode(e.target.value as typeof mode); clear(); }}><option value="series">직렬</option><option value="parallel">병렬</option></select></label>
    <p>양의 유한 저항 2~50개. 0Ω 단락과 혼합 회로는 지원하지 않습니다.</p>
    {rows.map((r, i) => <fieldset key={i} className="flex min-w-0 flex-wrap items-end gap-2"><legend>저항 {i + 1}</legend><label className="min-w-0 flex-1">저항 {i + 1} 값<input className={field} inputMode="decimal" value={r.value} onChange={e => { setRows(rows.map((row, j) => j === i ? { ...row, value: e.target.value } : row)); clear(); }} /></label><label>저항 {i + 1} 단위<select className={field} value={r.unit} onChange={e => { try { const value = convertUnit(r.value, units[r.unit], units[e.target.value]); setRows(rows.map((row, j) => j === i ? { value, unit: e.target.value } : row)); clear(); } catch (e) { setError((e as Error).message); } }}>{Object.keys(units).map(u => <option key={u}>{u}</option>)}</select></label><button type="button" className="min-h-11 px-3" aria-label={`저항 ${i + 1} 삭제`} disabled={rows.length <= 2} onClick={() => { setRows(rows.filter((_, j) => j !== i)); clear(); }}>삭제</button></fieldset>)}
    <div className="flex flex-wrap gap-3"><button type="button" className="min-h-11 rounded-lg border border-border px-4" disabled={rows.length >= RESISTOR_LIMIT} onClick={() => { setRows([...rows, { value: '100', unit: 'Ω' }]); clear(); }}>저항 추가</button><button className="min-h-11 rounded-lg bg-primary px-5 text-white">계산하기</button></div>
  </form>{error && <p role="alert">{error}</p>}{result && <section aria-live="polite" data-testid="conversion-result" className="mt-6 space-y-3 break-words"><h2>합성저항</h2><p>{displayNumber(result.value >= 1e6 ? result.value / 1e6 : result.value >= 1e3 ? result.value / 1e3 : result.value)} {result.value >= 1e6 ? 'MΩ' : result.value >= 1e3 ? 'kΩ' : 'Ω'}</p><p>{displayNumber(result.value)} Ω</p><p>{mode === 'series' ? 'Req = R1 + R2 + … + Rn' : '1/Req = 1/R1 + 1/R2 + … + 1/Rn'}</p><p>{result.inputs.map(n => `${displayNumber(n)} Ω`).join(mode === 'series' ? ' + ' : ' ∥ ')} = {displayNumber(result.value)} Ω</p>{mode === 'parallel' && <p>수치 계산: Rmin / Σ(Rmin/Ri)</p>}</section>}</div>;
}
