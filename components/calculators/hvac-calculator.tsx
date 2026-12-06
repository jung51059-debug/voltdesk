'use client';
import {useId,useRef,useState} from 'react';
import {DataCenterField as Field,dataCenterButton} from './data-center-input';
import {DataCenterActions} from './data-center-actions';
import {dataCenterFormat} from '@/lib/calculations/engineering-data-center';
import {calculateCop,calculateWater,convertThermal,numeric,type ThermalUnit,type FlowUnit,type CopInput,type WaterInput} from '@/lib/calculations/engineering-hvac';
import {HVAC_COPY,type HvacKind} from '@/lib/data/hvac-tools';
type Draft=Record<string,string>;
function initial(kind:HvacKind,en:boolean):Draft {return {mode:kind==='chiller-cop'?'cop':'flow',value:'100',from:en?'TR':'RT',to:'kW',cooling:'100',thermalUnit:en?'TR':'RT',electrical:'70',cop:'5',boundary:'chiller',circuit:'chilled',fluid:'water',density:'1000',cp:'4.186',supply:en?'44.6':'7',returning:en?'53.6':'12',temperatureUnit:en?'F':'C',load:'100',loadUnit:'kW',flow:'75.73016312226',flowUnit:en?'US GPM':'L/min'};}
export function HvacCalculator({kind,region}:{kind:HvacKind;region:'KR'|'US'}) {
  const en=region==='US',t=(ko:string,us:string)=>en?us:ko;
  const format=(n:number)=>dataCenterFormat(n,region);
  const [d,setD]=useState<Draft>(()=>initial(kind,en)),[result,setResult]=useState<{rows:[string,string][];steps:string[]}|null>(null),[error,setError]=useState('');
  const errorId=useId(),errorRef=useRef<HTMLDivElement>(null);
  const units:ThermalUnit[]=en?['TR','Btu_IT/h','kW','W','kcal_IT/h']:['RT','kW','W','Btu_IT/h','kcal_IT/h'];
  const thermal=units.map(value=>({value,label:value})),flowUnits:FlowUnit[]=en?['US GPM','L/min','m³/h','L/s']:['L/min','m³/h','L/s','US GPM'];
  function update(key:string,value:string) {
    setResult(null);setError('');
    setD(old=>{
      const next={...old,[key]:value};
      if(key==='circuit'){next.load='';next.flow='';const cold=value==='chilled'?7:30;next.supply=String(old.temperatureUnit==='F'?cold*9/5+32:cold);next.returning=String(old.temperatureUnit==='F'?(cold+5)*9/5+32:cold+5);}
      if(key==='fluid'){next.density=value==='water'?'1000':'';next.cp=value==='water'?'4.186':'';}
      if(key==='temperatureUnit')for(const field of ['supply','returning']){const raw=old[field].trim();if(raw!==''&&Number.isFinite(Number(raw)))next[field]=String(value==='F'?Number(raw)*9/5+32:(Number(raw)-32)*5/9);}
      // Preserve a valid physical amount when its unit is changed; invalid text remains invalid.
      const related:Record<string,string>={from:'value',thermalUnit:'cooling',loadUnit:'load'};
      if(related[key])try{next[related[key]]=String(convertThermal(old[related[key]],old[key] as ThermalUnit,value as ThermalUnit));}catch{}
      return next;
    });
  }
  const field=(key:string,label:string,options?:{value:string;label:string}[])=><Field key={key} field={key} label={label} value={d[key]} onChange={v=>update(key,v)} options={options} invalid={!!error&&!options} errorId={errorId}/>;
  const opts=(values:[string,string][])=>values.map(([value,label])=>({value,label}));
  function calculate(e:React.FormEvent) {
    e.preventDefault();setResult(null);setError('');
    try {
      if(kind==='tons-refrigeration-to-kw'){
        const value=numeric(d.value),rows:[string,string][]=units.map(unit=>[unit,format(convertThermal(value,d.from as ThermalUnit,unit))]);
        const selected=convertThermal(value,d.from as ThermalUnit,d.to as ThermalUnit);
        setResult({rows:[[t('선택 변환','Selected conversion'),`${format(value)} ${d.from} = ${format(selected)} ${d.to}`],...rows],steps:[HVAC_COPY[kind].formula,t('표는 같은 열출력을 서로 다른 단위로 표시합니다.','The table expresses the same thermal power in each unit.')]});
      }else if(kind==='chiller-cop'){
        const common={boundary:d.boundary as 'chiller'|'plant'};
        const input:CopInput=d.mode==='cop'?{...common,mode:'cop',cooling:d.cooling,unit:d.thermalUnit as ThermalUnit,electrical:d.electrical}:d.mode==='electrical'?{...common,mode:'electrical',cooling:d.cooling,unit:d.thermalUnit as ThermalUnit,cop:d.cop}:{...common,mode:'cooling',electrical:d.electrical,cop:d.cop};
        const r=calculateCop(input);
        setResult({rows:[['COP',format(r.cop)],[t('냉방 열출력','Cooling capacity'),format(r.coolingKw)+' kW (thermal)'],[en?'TR':'RT',format(r.rt)],[t('전기 입력','Electrical input'),format(r.electricalKw)+' kW (electrical)'],[en?'kW/TR':'kW/RT',format(r.kwPerRt)],[t('경계','Boundary'),r.boundary==='chiller'?t('냉동기 단독','Chiller only'):t('플랜트: 펌프·냉각탑·보조기기 포함','Plant: pumps, towers and auxiliaries included')]],steps:[`${format(r.coolingKw)} / ${format(r.electricalKw)} = ${format(r.cop)} (COP)`,`3.516852842066667 / ${format(r.cop)} = ${format(r.kwPerRt)} kW/${en?'TR':'RT'}`]});
      }else{
        const common={circuit:d.circuit as 'chilled'|'condenser',fluid:d.fluid as 'water'|'glycol',density:d.density,cp:d.cp,supply:d.supply,returning:d.returning,temperatureUnit:d.temperatureUnit as 'C'|'F'};
        const input:WaterInput=d.mode==='flow'?{...common,mode:'flow',load:d.load,loadUnit:d.loadUnit as ThermalUnit}:{...common,mode:'load',flow:d.flow,flowUnit:d.flowUnit as FlowUnit};
        const r=calculateWater(input);
        setResult({rows:[[t('열부하','Heat load'),format(r.loadKw)+' kW (thermal)'],['ΔT',format(r.delta)+' K'],[t('질량유량','Mass flow'),format(r.massKgS)+' kg/s'],...flowUnits.map(unit=>[unit,format(r.flows[unit])] as [string,string]),['ρ',format(r.density)+' kg/m³'],['cp',format(r.cp)+' kJ/(kg·K)']],steps:[`ΔT = (${d.returning} − ${d.supply})${d.temperatureUnit==='F'?' × 5/9':''} = ${format(r.delta)} K`,`V̇ = ${format(r.loadKw)} / (${format(r.density)} × ${format(r.cp)} × ${format(r.delta)}) = ${format(r.m3s)} m³/s`,`ṁ = ${format(r.density)} × ${format(r.m3s)} = ${format(r.massKgS)} kg/s`]});
      }
    }catch(err){const code=err instanceof Error?err.message:'';setError(code==='temperature-order'?t('환수 온도는 공급 온도보다 높아야 합니다. 회로의 공급·환수 정의를 확인하세요.','Return temperature must exceed supply temperature. Check the circuit definitions.'):code==='range'?t('입력 또는 계산값이 표현 가능한 범위를 벗어났습니다. 단위와 지수를 확인하세요.','An input or calculation is outside the supported numeric range. Check units and exponents.'):t('현재 모드의 입력을 확인하세요. 빈칸·문자·음수는 사용할 수 없으며 COP·전기 입력·밀도·비열은 0보다 커야 합니다.','Check the current mode inputs. Blank, malformed and negative values are invalid; COP, electrical input, density and specific heat must be positive.'));requestAnimationFrame(()=>errorRef.current?.focus());}
  }
  const title=en?HVAC_COPY[kind].en:HVAC_COPY[kind].ko,path=(en?'/us':'')+'/tools/facility/'+kind;
  return <section className="min-w-0 space-y-5 rounded-2xl border border-border bg-surface p-4 sm:p-6" aria-label={title} data-hvac={kind}>
    <form onSubmit={calculate} noValidate className="space-y-5">
      {error?<div id={errorId} ref={errorRef} tabIndex={-1} role="alert" className="rounded-lg border border-red-500 p-3">{error}</div>:null}
      <div className="grid min-w-0 gap-4 sm:grid-cols-2">
        {kind==='tons-refrigeration-to-kw'?<>{field('value',t('열출력 값','Thermal power value'))}{field('from',t('입력 단위','Input unit'),thermal)}{field('to',t('출력 단위','Output unit'),thermal)}</>:null}
        {kind==='chiller-cop'?<>
          {field('mode',t('계산 모드','Solve for'),opts([['cop','COP'],['electrical',t('전기 입력','Electrical input')],['cooling',t('냉방 열출력','Cooling capacity')]]))}
          {field('boundary',t('전기 입력 경계','Electrical input boundary'),opts([['chiller',t('냉동기 단독','Chiller only')],['plant',t('플랜트 전체','Whole plant')]]))}
          {d.mode!=='cooling'?<>{field('cooling',t('냉방 열출력','Cooling capacity'))}{field('thermalUnit',t('열출력 단위','Cooling capacity unit'),thermal)}</>:null}
          {d.mode!=='electrical'?field('electrical',t('전기 입력 (kW)','Electrical input (kW)')):null}
          {d.mode!=='cop'?field('cop','COP'):null}
        </>:null}
        {kind==='chilled-water-flow'?<>
          {field('mode',t('계산 모드','Solve for'),opts([['flow',t('열부하 → 유량','Heat load → flow')],['load',t('유량 → 열부하','Flow → heat load')]]))}
          {field('circuit',t('회로','Circuit'),opts([['chilled',t('냉수 (증발기)','Chilled water (evaporator)')],['condenser',t('응축기 냉각수','Condenser water')]]))}
          {d.mode==='flow'?<>{field('load',d.circuit==='chilled'?t('냉방 열부하','Evaporator cooling load'):t('응축기 방열량','Condenser heat rejection'))}{field('loadUnit',t('열부하 단위','Heat load unit'),thermal.filter(o=>['RT','TR','kW','Btu_IT/h'].includes(o.value)))}</>:<>{field('flow',t('체적유량','Volumetric flow'))}{field('flowUnit',t('유량 단위','Flow unit'),flowUnits.map(value=>({value,label:value})))}</>}
          {field('temperatureUnit',t('온도 단위','Temperature unit'),opts([['C','°C'],['F','°F']]))}
          {field('supply',t('공급 온도','Supply temperature'))}{field('returning',t('환수 온도','Return temperature'))}
          {field('fluid',t('유체','Fluid'),opts([['water',t('물 (근사 기본값)','Water (approximate defaults)')],['glycol',t('글리콜 (물성 직접 입력)','Glycol (custom properties)')]]))}
          {field('density',t('밀도 ρ (kg/m³)','Density ρ (kg/m³)'))}{field('cp',t('비열 cp (kJ/(kg·K))','Specific heat cp (kJ/(kg·K))'))}
        </>:null}
      </div>
      {kind==='chilled-water-flow'?<div className="space-y-2 text-sm leading-6 text-muted"><p>{d.circuit==='chilled'?t('공급: 냉동기에서 나가는 찬 냉수. 환수: 냉동기로 돌아오는 따뜻한 물.','Supply: cold water leaving the chiller. Return: warm water entering the chiller.'):t('공급: 냉각탑에서 응축기로 가는 찬 물. 환수: 응축기에서 냉각탑으로 돌아가는 따뜻한 물.','Supply: cold water from the tower entering the condenser. Return: warm water leaving the condenser for the tower.')}</p><p>{t('환수 > 공급. 회로 변경 시 열부하·유량을 다시 입력하세요. 물 기본값은 근사치입니다. 글리콜 농도 보간은 제공하지 않습니다.','Return > supply. Re-enter load/flow after changing circuits. Water defaults are approximate. Glycol concentration interpolation is not provided.')}</p></div>:null}
      {kind==='chiller-cop'?<p className="text-sm leading-6 text-muted">{t('냉동기 단독은 해당 장비 입력, 플랜트는 펌프·냉각탑·보조기기까지 포함한 입력입니다. 같은 시간·운전 조건을 사용하세요.','Chiller input covers the equipment; plant input also includes pumps, towers and auxiliaries. Use the same operating condition and period.')}</p>:null}
      <div className="flex flex-wrap gap-3"><button type="submit" className={dataCenterButton}>{t('계산하기','Calculate')}</button><button type="button" className={dataCenterButton} onClick={()=>{setD(initial(kind,en));setError('');setResult(null);}}>{t('초기화','Reset')}</button></div>
    </form>
    <div aria-live="polite" aria-atomic="true" className="min-w-0" data-hvac-result>{result?<div className="space-y-4"><h2 className="text-xl font-semibold">{t('계산 결과','Results')}</h2><dl className="grid min-w-0 gap-3 sm:grid-cols-2">{result.rows.map(([label,value])=><div key={label} className="min-w-0 rounded-lg border border-border p-3"><dt className="text-sm text-muted">{label}</dt><dd className="mt-1 break-all font-semibold tabular-nums">{value}</dd></div>)}</dl><ol className="list-decimal space-y-2 break-words pl-5 text-sm">{result.steps.map(s=><li key={s}>{s}</li>)}</ol><p className="text-sm text-muted">{en?HVAC_COPY[kind].limitsEn:HVAC_COPY[kind].limitsKo}</p></div>:<p className="text-sm text-muted">{t('현재 입력으로 계산하면 결과가 표시됩니다.','Calculate the current inputs to see results.')}</p>}</div>
    <DataCenterActions region={region} title={title} path={path} toolId={'tool-'+kind} resultText={result?[title,...result.rows.map(r=>r.join(': ')),...result.steps].join('\n'):''}/>
  </section>;
}
