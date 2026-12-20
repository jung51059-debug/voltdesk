'use client';
import { useState } from 'react';
import { RESISTOR_COLORS, COLOR_CODE_PRESETS, colorsForRole, bandRole, bandMeaning, decodeResistorColors, type BandCount, type ResistorColor } from '@/lib/calculations/resistor-color-code';
import { displayNumber } from '@/lib/calculations/electrical-conversion';
const field = 'mt-1 min-h-11 w-full min-w-0 rounded-lg border border-border bg-surface px-3';
const roles = { 'first-digit': '유효숫자 1', digit: '유효숫자', multiplier: '승수', tolerance: '허용오차' };
export function resistanceText(value: number) { return value >= 1e6 ? `${displayNumber(value / 1e6)} MΩ` : value >= 1000 ? `${displayNumber(value / 1000)} kΩ` : `${displayNumber(value)} Ω`; }
export function ResistorColorCodeWorkspace() {
  const [count, setCount] = useState<BandCount>(4);
  const [patterns, setPatterns] = useState<Record<BandCount, ResistorColor[]>>({ 4: [...COLOR_CODE_PRESETS[4]], 5: [...COLOR_CODE_PRESETS[5]] });
  const [result, setResult] = useState<ReturnType<typeof decodeResistorColors> | null>(null), [error, setError] = useState('');
  const bands = patterns[count];
  const clear = () => { setResult(null); setError(''); };
  return <section className="rounded-2xl border border-border bg-card p-5 space-y-5">
    <label className="block">색띠 개수<select className={field} value={count} onChange={e => { setCount(Number(e.target.value) as BandCount); clear(); }}><option value="4">4색띠 — 숫자 2개·승수·허용오차</option><option value="5">5색띠 — 숫자 3개·승수·허용오차</option></select></label>
    <p className="text-sm text-muted">모드별 입력을 별도로 보관합니다. 색띠 개수를 바꿔도 승수를 숫자나 허용오차로 재해석하지 않습니다.</p>
    <div role="img" aria-label={`${count}색띠 저항: ${bands.map(c => RESISTOR_COLORS[c].name).join(', ')}`} className="flex min-h-20 items-center justify-center">
      <div className="h-1 w-8 bg-slate-400" /><div className="flex h-14 max-w-full items-stretch gap-3 rounded-2xl border border-slate-400 bg-amber-100 px-5 py-0">{bands.map((c, i) => <span key={i} className={`block w-3 border-x border-black/20 ${i === count - 1 ? 'ml-3' : ''}`} style={{ backgroundColor: RESISTOR_COLORS[c].hex }} />)}</div><div className="h-1 w-8 bg-slate-400" />
    </div>
    <form className="space-y-4" onSubmit={e => { e.preventDefault(); clear(); try { setResult(decodeResistorColors(bands)); } catch (e) { setError((e as Error).message); } }}>
      {bands.map((color, i) => { const role = bandRole(count, i); return <label className="block" key={`${count}-${i}`}>{i + 1}번 색띠 — {roles[role]}<select className={field} value={color} onChange={e => { const value = e.target.value as ResistorColor; setPatterns({ ...patterns, [count]: bands.map((c, j) => i === j ? value : c) }); clear(); }}>{colorsForRole(role).map(c => <option value={c} key={c}>{RESISTOR_COLORS[c].name} — {bandMeaning(role, c)}</option>)}</select></label>; })}
      <button className="min-h-11 rounded-lg bg-primary px-5 text-white">저항 색띠 계산</button>
    </form>
    <p className="text-sm text-muted">첫 유효숫자는 1~9만 지원합니다. 금색·은색은 승수 또는 허용오차 위치에서만 선택할 수 있습니다. 이 계산기는 검증한 제조사 표의 범위만 지원합니다.</p>
    {error && <p role="alert">{error}</p>}
    {result && <section data-testid="resistor-color-result" aria-live="polite" className="space-y-3 break-words"><h2 className="text-lg font-semibold">저항 색띠 계산 결과</h2><dl><dt>공칭 저항</dt><dd>{resistanceText(result.nominal)} ({displayNumber(result.nominal)} Ω)</dd><dt>허용오차</dt><dd>±{result.tolerance}%</dd><dt>최소 저항</dt><dd>{resistanceText(result.minimum)} ({displayNumber(result.minimum)} Ω)</dd><dt>최대 저항</dt><dd>{resistanceText(result.maximum)} ({displayNumber(result.maximum)} Ω)</dd></dl><p>{result.digits} × {result.multiplier} = {displayNumber(result.nominal)} Ω</p><p>Rmin = {displayNumber(result.nominal)} × (1 − {result.tolerance}/100) = {displayNumber(result.minimum)} Ω</p><p>Rmax = {displayNumber(result.nominal)} × (1 + {result.tolerance}/100) = {displayNumber(result.maximum)} Ω</p><ol>{result.bands.map((b, i) => <li key={i}>{i + 1}번: {RESISTOR_COLORS[b.color].name} / {roles[b.role]} / {b.meaning}</li>)}</ol></section>}
  </section>;
}
