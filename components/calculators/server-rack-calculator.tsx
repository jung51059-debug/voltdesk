'use client';
import {useId,useRef,useState} from 'react';
import {calculateRackPower,rackPowerDefaults,rackVoltagePresets,dataCenterFormat,DataCenterInputError,type RackRow,type RackPowerResult,type RackPowerInput} from '@/lib/calculations/engineering-data-center';
import {DataCenterField,dataCenterButton} from './data-center-input';
import {DataCenterActions} from './data-center-actions';
export function ServerRackCalculator({region}:{region:'KR'|'US'}){
  const en=region==='US',t=(ko:string,us:string)=>en?us:ko,fmt=(n:number)=>dataCenterFormat(n,region);
  const defaults=()=>({...rackPowerDefaults(region),utilization:'80',margin:'20'});
  const [input,setInput]=useState(defaults);const [result,setResult]=useState<RackPowerResult|null>(null);const [error,setError]=useState<{field:string;message:string}|null>(null);
  const errorId=useId(),errorRef=useRef<HTMLParagraphElement>(null);
  const clear=()=>{setResult(null);setError(null);};
  const change=(patch:Partial<typeof input>)=>{setInput(p=>({...p,...patch}));clear();};
  const row=(i:number,patch:Partial<RackRow>)=>change({rows:input.rows.map((r,j)=>j===i?{...r,...patch}:r)});
  const field=(key:string,label:string,value:string,fn:(value:string)=>void,options?:{value:string;label:string}[],text=false)=><DataCenterField field={key} label={label} value={value} onChange={fn} options={options} text={text} invalid={error?.field===key} errorId={errorId}/>;
  const mode=input.mode;
  const lines=result?[
    [t('장비 전체 수량','Equipment quantity'),fmt(result.quantity)],
    [t('랙 전체 부하전력','Rack load'),`${fmt(result.loadKw)} kW`],
    [t('랙 피상전력','Apparent load'),`${fmt(result.loadKva)} kVA`],
    [t('실제 부하전류','Actual load current'),`${fmt(result.currentA)} A`],
    [t('설계 필요 용량','Required design capacity'),`${fmt(result.capacityKw)} kW`],
    [t('설계 필요 피상전력','Design apparent capacity'),`${fmt(result.capacityKva)} kVA`],
    [t('설계 용량 기준 전류','Design capacity current'),`${fmt(result.capacityA)} A`],
    [t('예상 예비용량','Capacity reserve'),`${fmt(result.reserveKw)} kW`],
    [t('예상 부하율','Expected utilization'),`${fmt(result.utilizationPercent)} %`],
  ]:[];
  const title=t('서버랙 전력용량 계산기','Server Rack Power Calculator');
  return <section aria-label={t('서버랙 입력과 결과','Rack inputs and results')} className="space-y-5">
    <DataCenterActions region={region} title={title} toolId="tool-server-rack-power" path={`${en?'/us':''}/tools/facility/server-rack-power`} resultText={result?[title,...lines.map(([a,b])=>`${a}: ${b}`),t('전원별 정상 부하','Normal load per feed')+`: ${fmt(result.normalFeedKw)} kW`,...(result.failureFeedKw===undefined?[]:[t('생존 전원 장애 부하','Surviving feed load')+`: ${fmt(result.failureFeedKw)} kW`]),t('상호 배타적 용량 모드, 균형 3상 및 A/B 가정. 최종 장비 선정 아님.','Exclusive capacity modes; balanced three-phase and stated A/B assumptions. Not final equipment sizing.')].join('\n'):null}/>
    <form noValidate className="space-y-6 rounded-2xl border border-border bg-card p-4 sm:p-6" onSubmit={e=>{
      e.preventDefault();try{
        const {mode:chosen,utilization,margin,...common}=input;
        const model:RackPowerInput=chosen==='utilization'?{...common,mode:chosen,utilization}:{...common,mode:chosen,margin};
        setResult(calculateRackPower(model));setError(null);
      }catch(e){
        setResult(null);const f=e instanceof DataCenterInputError?e.field:'rows';
        const message=e instanceof DataCenterInputError&&e.code==='overflow'?t('수치가 계산 가능한 범위를 벗어났습니다.','The result exceeds the finite numerical range.'):e instanceof DataCenterInputError&&e.code==='load'?t('최소 한 행에 양수 전력과 정수 수량을 입력하세요. 최대 100행입니다.','Enter at least one positive equipment load with a whole-number quantity. Maximum 100 rows.'):t('유한한 숫자와 입력 범위를 확인하세요. 전압·역률은 양수, PF는 1 이하, 수량은 0 이상의 정수여야 합니다.','Check numeric values and ranges. Voltage and PF must be positive, PF at most 1, and quantities nonnegative whole numbers.');
        const rowField=/^(watts|quantity)-(\d+)$/.exec(f);
        const fieldNames:Record<string,string>={voltage:t('공급전압','Supply voltage'),pf:t('역률','Power factor'),utilization:t('목표 부하율','Target utilization'),margin:t('설계 여유율','Design margin'),rows:t('장비 부하','Equipment loads'),mode:t('용량 산정 방식','Capacity mode')};
        const fieldName=rowField?`${t('장비','Equipment')} ${Number(rowField[2])+1} ${rowField[1]==='watts'?t('전력','watts'):t('수량','quantity')}`:(fieldNames[f]??t('입력값','Inputs'));
        setError({field:f,message:`${fieldName}: ${message}`});requestAnimationFrame(()=>errorRef.current?.focus());
      }
    }}>
      <fieldset className="min-w-0 space-y-4"><legend className="text-lg font-semibold">{t('장비별 전기 입력 부하','Equipment electrical input loads')}</legend><p className="text-sm text-muted">{t('장비명은 선택 입력이며 서버나 분석 서비스로 전송하지 않습니다. 장비당 W에 수량을 곱합니다.','Equipment names are optional and are not sent to a server or analytics. Enter electrical input watts per device.')}</p>
        {input.rows.map((r,i)=><fieldset key={i} className="min-w-0 space-y-3 rounded-xl border border-border p-3"><legend className="px-1 font-medium">{t('장비','Equipment')} {i+1}</legend><div className="grid min-w-0 gap-3 sm:grid-cols-3">{field(`name-${i}`,t('장비명 (선택)','Name (optional)'),r.name,v=>row(i,{name:v}),undefined,true)}{field(`watts-${i}`,t('장비당 전력 (W)','Watts per device (W)'),r.watts,v=>row(i,{watts:v}))}{field(`quantity-${i}`,t('수량 (정수)','Quantity (whole number)'),r.quantity,v=>row(i,{quantity:v}))}</div><button className={dataCenterButton} type="button" disabled={input.rows.length===1} aria-label={t(`행 삭제: 장비 ${i+1}`,`Remove row: equipment ${i+1}`)} onClick={()=>change({rows:input.rows.filter((_,j)=>i!==j)})}>{t('행 삭제','Remove row')}</button></fieldset>)}
        <button type="button" className={dataCenterButton} disabled={input.rows.length>=100} onClick={()=>change({rows:[...input.rows,{name:'',watts:'0',quantity:'1'}]})}>{t('장비 행 추가','Add equipment row')}</button>
      </fieldset>
      <fieldset className="min-w-0 space-y-3"><legend className="mb-2 text-lg font-semibold">{t('공급전원','Supply')}</legend><div className="grid min-w-0 gap-4 sm:grid-cols-2">
        {field('phase',t('결선','Phase'),input.phase,v=>{const phase=v as 'single'|'three';change({phase,voltage:rackVoltagePresets(region,phase)[0]});},[{value:'single',label:t('단상 AC','Single-phase AC')},{value:'three',label:t('3상 AC (균형 부하)','Three-phase AC (balanced)')}])}
        {field('voltagePreset',t('전압 프리셋','Voltage preset'),rackVoltagePresets(region,input.phase).includes(input.voltage)?input.voltage:'custom',v=>change({voltage:v==='custom'?'':v}),[...rackVoltagePresets(region,input.phase).map(v=>({value:v,label:`${v} V`})),{value:'custom',label:t('사용자 지정','Custom voltage')}])}
        {field('voltage',input.phase==='three'?t('공급 선간전압 (VLL)','Line-to-line voltage (VLL)'):t('부하 양단 전압 (V)','Voltage across load (V)'),input.voltage,v=>change({voltage:v}))}
        {field('pf',t('역률 PF (0 초과, 1 이하)','Power factor (greater than 0, at most 1)'),input.pf,v=>change({pf:v}))}
      </div><p className="text-sm text-muted">{t('3상은 균형 부하를 가정합니다. 프리셋은 계산 편의 값이며 장비 정격전압을 보장하지 않습니다.','Three-phase calculations assume balanced loads and line-to-line voltage. Presets are conveniences, not confirmation of equipment voltage ratings.')}</p></fieldset>
      <fieldset className="min-w-0 space-y-3"><legend className="mb-2 text-lg font-semibold">{t('필요 용량 산정','Capacity planning')}</legend><div className="grid gap-4 sm:grid-cols-2">
        {field('mode',t('용량 산정 방식','Capacity mode'),mode,v=>change({mode:v as 'utilization'|'margin'}),[{value:'utilization',label:t('목표 부하율','Target utilization')},{value:'margin',label:t('설계 여유율','Design margin')}])}
        {mode==='utilization'?field('utilization',t('목표 부하율 (%, 0 초과 100 이하)','Target utilization (%, greater than 0, at most 100)'),input.utilization,v=>change({utilization:v})):field('margin',t('설계 여유율 (%, 0 이상)','Design margin (%, at least 0)'),input.margin,v=>change({margin:v}))}
        {field('feeds',t('전원 구성','Feed arrangement'),input.feeds,v=>change({feeds:v as 'single'|'ab'}),[{value:'single',label:t('단일 전원','Single feed')},{value:'ab',label:t('A/B 이중 전원','A/B redundant feeds')}])}
      </div><p className="text-sm text-muted">{t('목표 부하율과 여유율은 하나만 적용합니다. 5 kW에서 80% 부하율은 6.25 kW, 여유 20%는 6 kW입니다. 예시 비율은 권장 설계값이 아닙니다.','Only one capacity factor is applied: 5 kW at 80% utilization needs 6.25 kW; a 20% margin needs 6 kW. Example factors are not recommended design settings.')}</p></fieldset>
      <div className="flex flex-wrap gap-3"><button type="submit" className={dataCenterButton}>{t('랙 전력 계산','Calculate rack power')}</button><button type="button" className={dataCenterButton} onClick={()=>{setInput(defaults());clear();}}>{t('초기화','Reset inputs')}</button></div>
    </form>
    {error?<p id={errorId} ref={errorRef} tabIndex={-1} role="alert" className="rounded-xl border border-border p-4">{error.message}</p>:null}
    <div aria-live="polite" aria-atomic="true">{result?<section aria-label={t('서버랙 계산 결과','Rack power results')} className="min-w-0 space-y-5 rounded-2xl border border-border bg-card p-4 sm:p-6"><h2 className="text-xl font-semibold">{t('서버랙 계산 결과','Rack power results')}</h2><dl className="grid min-w-0 gap-4 sm:grid-cols-2">{lines.map(([label,value])=><div key={label} className="min-w-0"><dt className="text-sm text-muted">{label}</dt><dd data-output={label} className="mt-1 break-all text-xl font-semibold tabular-nums">{value}</dd></div>)}</dl>
      <table className="w-full table-fixed border-collapse text-left text-sm"><caption className="mb-3 text-left font-semibold">{t('정상·전원 장애 부하 비교','Normal and feed-failure load comparison')}</caption><thead><tr>{[t('상태','State'),t('A 전원','Feed A'),...(input.feeds==='ab'?[t('B 전원','Feed B')]:[])].map(s=><th key={s} scope="col" className="break-words border-b border-border p-2 align-top">{s}</th>)}</tr></thead><tbody><tr><th scope="row" className="break-words p-2 align-top">{t('정상','Normal')}</th><td className="break-all p-2 align-top">{fmt(result.normalFeedKw)} kW<br/>{fmt(result.normalFeedA)} A</td>{input.feeds==='ab'?<td className="break-all p-2 align-top">{fmt(result.normalFeedKw)} kW<br/>{fmt(result.normalFeedA)} A</td>:null}</tr>{input.feeds==='ab'?<><tr><th scope="row" className="break-words p-2 align-top">{t('A 전원 장애','Feed A failed')}</th><td className="p-2 align-top">0 kW</td><td className="break-all p-2 align-top">{fmt(result.failureFeedKw!)} kW<br/>{fmt(result.failureFeedA!)} A</td></tr><tr><th scope="row" className="break-words p-2 align-top">{t('B 전원 장애','Feed B failed')}</th><td className="break-all p-2 align-top">{fmt(result.failureFeedKw!)} kW<br/>{fmt(result.failureFeedA!)} A</td><td className="p-2 align-top">0 kW</td></tr></>:null}</tbody></table>
      <p>{t('각 전원의 필요 설계용량','Required design capacity per feed')}: <strong>{fmt(result.capacityKw)} kW / {fmt(result.capacityKva)} kVA / {fmt(result.capacityA)} A</strong>.</p>
      <p className="text-sm text-muted">{t('A/B는 정상 50:50 분담, 한쪽 장애 시 전량 전환을 가정합니다. 두 전원의 정격 합계가 실제 랙 소비전력은 아닙니다. 실제 이중 PSU·PDU·UPS의 분담과 전환 조건은 제조사 자료로 확인하세요.','A/B assumes 50:50 normal sharing and full transfer to the surviving feed. The sum of feed ratings is not rack consumption. Verify actual PSU, PDU and UPS sharing and failover conditions with the manufacturer.')}</p>
      <h3 className="font-semibold">{t('계산 과정','Calculation steps')}</h3><ol className="list-decimal space-y-2 break-words pl-5"><li>P = Σ(W × n) / 1,000 = {fmt(result.loadKw)} kW</li><li>S = P / PF = {fmt(result.loadKva)} kVA</li><li>{mode==='utilization'?`C = P / (${input.utilization}/100)`:`C = P × (1 + ${input.margin}/100)`} = {fmt(result.capacityKw)} kW</li><li>I = 1,000 P / ({input.phase==='three'?'√3 × ':''}V × PF) = {fmt(result.currentA)} A</li></ol>
      <p>{t('부하전류는 현재 부하, 설계 전류는 선택한 용량 기준입니다. 차단기·전선·PDU·UPS의 최종 선정 결과가 아닙니다.','Actual current describes the connected load; design current describes the selected capacity. Neither is final breaker, conductor, PDU or UPS selection.')}</p>
    </section>:null}</div>
  </section>;
}
