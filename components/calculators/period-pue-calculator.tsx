'use client';
import {useId,useRef,useState} from 'react';
import {calculatePeriodPue,periodPueDefaults,dataCenterFormat,DataCenterInputError,type PeriodPueInput,type PeriodPueResult} from '@/lib/calculations/engineering-data-center';
import {DataCenterField,dataCenterButton} from './data-center-input';
import {DataCenterActions} from './data-center-actions';
export function PeriodPueCalculator(){
  const [input,setInput]=useState(periodPueDefaults);const [result,setResult]=useState<PeriodPueResult|null>(null);const [error,setError]=useState<{field:string;message:string}|null>(null);
  const errorId=useId(),confirmId=useId(),errorRef=useRef<HTMLParagraphElement>(null);
  const fmt=(n:number)=>dataCenterFormat(n,'KR');
  const change=(patch:Partial<PeriodPueInput>)=>{setInput(p=>({...p,...patch}));setResult(null);setError(null);};
  const labels:Record<string,string>={facility:'전체 시설 에너지',it:'IT 장비 에너지',facilityUnit:'시설 에너지 단위',itUnit:'IT 에너지 단위',start:'측정 시작일',end:'측정 종료일',boundary:'측정 범위',targetPue:'목표 PUE'};
  const messages:Record<string,string>={number:'공백 없이 유한한 숫자를 입력하세요.',positive:'0보다 큰 값을 입력하세요.',range:'범위와 단위를 확인하세요. 시설 에너지는 IT 이상, 목표 PUE는 1 이상이어야 합니다.',period:'실제 날짜를 입력하고 종료일을 시작일 이후로 지정하세요.',boundary:'측정 범위를 입력하고 동일 기간·범위를 확인해 주세요.',overflow:'값이 계산 가능한 수치 범위를 벗어났습니다.'};
  const lines=result?[
    ['PUE',fmt(result.pue)],['전체 시설 에너지',`${fmt(result.facilityKwh)} kWh`],['IT 장비 에너지',`${fmt(result.itKwh)} kWh`],['비IT 설비 에너지',`${fmt(result.nonItKwh)} kWh`],['IT 에너지 비율',`${fmt(result.itSharePercent)} %`],['비IT 에너지 비율',`${fmt(result.nonItSharePercent)} %`],
    ...(result.targetFacilityKwh===undefined?[]:[['목표 시설 에너지',`${fmt(result.targetFacilityKwh)} kWh`],[result.change==='increase'?'예상 에너지 증가량':result.change==='savings'?'예상 에너지 절감량':'예상 에너지 변화량',`${fmt(Math.abs(result.changeKwh!))} kWh`]]),
  ]:[];
  return <section aria-label="PUE 입력과 결과" className="space-y-5">
    <DataCenterActions region="KR" title="데이터센터 PUE 계산기" path="/tools/facility/data-center-pue" toolId="tool-data-center-pue" resultText={result?['데이터센터 PUE',...lines.map(([a,b])=>`${a}: ${b}`),`기간: ${input.start} ~ ${input.end} (종료일 미포함)`,'동일 범위·기간 사용자 확인; ISO 인증 아님'].join('\n'):null}/>
    <form noValidate className="space-y-5 rounded-2xl border border-border bg-card p-4 sm:p-6" onSubmit={e=>{e.preventDefault();try{setResult(calculatePeriodPue(input));setError(null);}catch(e){setResult(null);const f=e instanceof DataCenterInputError?e.field:'facility';setError({field:f,message:`${labels[f]??'입력값'}: ${e instanceof DataCenterInputError?messages[e.code]??'입력값을 확인하세요.':'입력값을 확인하세요.'}`});requestAnimationFrame(()=>errorRef.current?.focus());}}}>
      <div className="grid min-w-0 gap-4 sm:grid-cols-2">{(['facility','it'] as const).map(key=><fieldset key={key} className="min-w-0 space-y-3"><legend className="mb-2 font-semibold">{key==='facility'?'전체 시설':'IT 장비'}</legend><DataCenterField field={key} label={labels[key]} value={input[key]} onChange={v=>change({[key]:v})} invalid={error?.field===key} errorId={errorId}/><DataCenterField field={`${key}Unit`} label="에너지 단위" value={input[`${key}Unit`]} options={['kWh','MWh'].map(v=>({value:v,label:v}))} onChange={v=>change({[`${key}Unit`]:v})}/></fieldset>)}</div>
      <p className="text-sm text-muted">누적 에너지를 입력하세요. 단위 선택은 입력값의 단위를 지정합니다. 1 MWh = 1,000 kWh이며 순간 전력 kW는 사용하지 않습니다.</p>
      <div className="grid gap-4 sm:grid-cols-2">{(['start','end'] as const).map(key=><DataCenterField key={key} field={key} label={labels[key]} date value={input[key]} onChange={v=>change({[key]:v})} invalid={error?.field===key} errorId={errorId}/>)}</div>
      <p className="text-sm text-muted">시작일 포함·종료일 미포함. 시설·IT 두 에너지 모두 이 기간의 값이어야 합니다.</p>
      <DataCenterField field="boundary" label="측정 범위 / 계량 경계 (예: 데이터홀 전체)" text value={input.boundary} onChange={v=>change({boundary:v})} invalid={error?.field==='boundary'} errorId={errorId}/>
      <label htmlFor={confirmId} className="flex items-start gap-3 text-sm leading-6"><input id={confirmId} data-field="confirmed" type="checkbox" className="mt-1 size-5 shrink-0" checked={input.confirmed} onChange={e=>change({confirmed:e.target.checked})} aria-invalid={error?.field==='boundary'} aria-describedby={error?.field==='boundary'?errorId:undefined}/>두 값이 같은 측정 기간·데이터센터 범위이며, IT 에너지가 전체 시설 에너지에 포함됨을 확인합니다.</label>
      <p className="text-sm text-muted">이 확인은 사용자 입력의 일관성 검사이며 실제 계량기 정확성을 검증하지 않습니다.</p>
      <DataCenterField field="targetPue" label="선택적 목표 PUE (1 이상, IT 에너지·기간·범위 고정)" value={input.targetPue} onChange={v=>change({targetPue:v})} invalid={error?.field==='targetPue'} errorId={errorId}/>
      <div className="flex flex-wrap gap-3"><button className={dataCenterButton} type="submit">PUE 계산</button><button className={dataCenterButton} type="button" onClick={()=>{setInput(periodPueDefaults());setResult(null);setError(null);}}>초기화</button></div>
    </form>
    {error?<p id={errorId} ref={errorRef} tabIndex={-1} role="alert" className="rounded-xl border border-border p-4 text-base">{error.message}</p>:null}
    <div aria-live="polite" aria-atomic="true">{result?<section aria-label="PUE 계산 결과" className="space-y-4 rounded-2xl border border-border bg-card p-4 sm:p-6"><h2 className="text-xl font-semibold">PUE 계산 결과</h2><dl className="grid min-w-0 gap-4 sm:grid-cols-2">{lines.map(([label,value])=><div key={label} className="min-w-0"><dt className="text-sm text-muted">{label}</dt><dd data-output={label} className="mt-1 break-all text-xl font-semibold tabular-nums">{value}</dd></div>)}</dl><p>{result.pue===1?'PUE=1은 비IT 에너지가 0인 이상적인 수학적 경계입니다.':'PUE는 입력한 기간의 시설 에너지가 IT 에너지의 몇 배인지 나타냅니다.'} 연간이 아닌 기간의 결과를 연간 성능 기준으로 단정하지 않습니다.</p><h3 className="font-semibold">계산 과정</h3><ol className="list-decimal space-y-2 break-words pl-5"><li>{fmt(result.facilityKwh)} / {fmt(result.itKwh)} = {fmt(result.pue)}</li><li>{fmt(result.facilityKwh)} − {fmt(result.itKwh)} = {fmt(result.nonItKwh)} kWh (비IT)</li><li>IT 비율 = {fmt(result.itKwh)} / {fmt(result.facilityKwh)} × 100 = {fmt(result.itSharePercent)}%</li>{result.targetFacilityKwh!==undefined?<li>목표 시설 에너지 = {input.targetPue} × {fmt(result.itKwh)} = {fmt(result.targetFacilityKwh)} kWh. 현재와의 차이는 {result.change==='increase'?'증가':result.change==='savings'?'절감':'변화 없음'}입니다.</li>:null}</ol><p className="text-sm text-muted">기간: {input.start} ~ {input.end} (종료일 미포함). site energy 비율이며 ISO 전체 측정·보고 준수, 인증 또는 계량 정확성을 보장하지 않습니다.</p></section>:null}</div>
  </section>;
}
