/** Pure arithmetic only. No storage, analytics, locale or publication decisions. */
export class DataCenterInputError extends RangeError {
  constructor(public readonly field: string, public readonly code: 'number' | 'positive' | 'range' | 'period' | 'boundary' | 'load' | 'mode' | 'overflow') {
    super(`${field}: ${code}`);
    this.name = 'DataCenterInputError';
  }
}

function finite(value: number, field: string): number {
  if (!Number.isFinite(value)) throw new DataCenterInputError(field, 'overflow');
  return value;
}

export function dataCenterNumber(raw: string, field: string, min = 0, max = Number.MAX_VALUE): number {
  if (typeof raw !== 'string' || !/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(raw.trim())) throw new DataCenterInputError(field, 'number');
  const value = Number(raw);
  if (!Number.isFinite(value)) throw new DataCenterInputError(field, 'number');
  if (value < min || value > max) throw new DataCenterInputError(field, min > 0 && value <= 0 ? 'positive' : 'range');
  return value;
}

export type PeriodPueInput = {
  facility: string; facilityUnit: 'kWh' | 'MWh'; it: string; itUnit: 'kWh' | 'MWh';
  start: string; end: string; boundary: string; confirmed: boolean; targetPue: string;
};
export type PeriodPueResult = {
  pue: number; facilityKwh: number; itKwh: number; nonItKwh: number; itSharePercent: number; nonItSharePercent: number;
  targetFacilityKwh?: number; changeKwh?: number; change?: 'savings' | 'increase' | 'unchanged';
};
export const periodPueDefaults = (): PeriodPueInput => ({facility:'1500',facilityUnit:'kWh',it:'1000',itUnit:'kWh',start:'2025-01-01',end:'2026-01-01',boundary:'',confirmed:false,targetPue:''});
function calendarDate(raw: string, field: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raw)) throw new DataCenterInputError(field, 'period');
  const date = new Date(raw + 'T00:00:00Z');
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0,10) !== raw) throw new DataCenterInputError(field, 'period');
  return date.getTime();
}
export function calculatePeriodPue(input: PeriodPueInput): PeriodPueResult {
  for(const key of ['facilityUnit','itUnit'] as const) if(!['kWh','MWh'].includes(input[key])) throw new DataCenterInputError(key,'range');
  const facilityKwh=finite(dataCenterNumber(input.facility,'facility',Number.MIN_VALUE)*(input.facilityUnit==='MWh'?1000:1),'facility');
  const itKwh=finite(dataCenterNumber(input.it,'it',Number.MIN_VALUE)*(input.itUnit==='MWh'?1000:1),'it');
  if(facilityKwh<itKwh)throw new DataCenterInputError('it','range');
  if(calendarDate(input.end,'end')<=calendarDate(input.start,'start'))throw new DataCenterInputError('end','period');
  if(!input.confirmed || !input.boundary.trim() || input.boundary.trim().length>500)throw new DataCenterInputError('boundary','boundary');
  const nonItKwh=facilityKwh-itKwh;
  const result:PeriodPueResult={pue:finite(facilityKwh/itKwh,'it'),facilityKwh,itKwh,nonItKwh,itSharePercent:itKwh/facilityKwh*100,nonItSharePercent:nonItKwh/facilityKwh*100};
  if(input.targetPue.trim()){
    const target=dataCenterNumber(input.targetPue,'targetPue',1);
    result.targetFacilityKwh=finite(itKwh*target,'targetPue');
    result.changeKwh=facilityKwh-result.targetFacilityKwh;
    result.change=result.changeKwh>0?'savings':result.changeKwh<0?'increase':'unchanged';
  }
  return result;
}

export type RackRow = {name:string;watts:string;quantity:string};
type RackCommon={rows:RackRow[];phase:'single'|'three';voltage:string;pf:string;feeds:'single'|'ab'};
/** The unselected capacity factor does not exist in the calculation contract. */
export type RackPowerInput=RackCommon & ({mode:'utilization';utilization:string;margin?:never}|{mode:'margin';margin:string;utilization?:never});
export type RackPowerResult={
  quantity:number;loadKw:number;loadKva:number;currentA:number;capacityKw:number;capacityKva:number;capacityA:number;
  reserveKw:number;utilizationPercent:number;normalFeedKw:number;normalFeedA:number;failureFeedKw?:number;failureFeedA?:number;
};
export const rackPowerDefaults=(region:'KR'|'US'):RackPowerInput=>({rows:[{name:'',watts:'500',quantity:'10'}],phase:'single',voltage:region==='KR'?'220':'208',pf:'1',feeds:'ab',mode:'utilization',utilization:'80'});
export const rackVoltagePresets=(region:'KR'|'US',phase:'single'|'three'):string[]=>region==='KR'?(phase==='single'?['220']:['380']):(phase==='single'?['120','208','240']:['208','480']);
export function calculateRackPower(input:RackPowerInput):RackPowerResult{
  if(!['single','three'].includes(input.phase))throw new DataCenterInputError('phase','range');
  if(!['single','ab'].includes(input.feeds))throw new DataCenterInputError('feeds','range');
  if(!Array.isArray(input.rows)||input.rows.length===0||input.rows.length>100)throw new DataCenterInputError('rows','load');
  let watts=0,quantity=0;
  input.rows.forEach((row,index)=>{
    const w=dataCenterNumber(row.watts,`watts-${index}`);
    const n=dataCenterNumber(row.quantity,`quantity-${index}`,0,Number.MAX_SAFE_INTEGER);
    if(!Number.isSafeInteger(n))throw new DataCenterInputError(`quantity-${index}`,'range');
    const product=finite(w*n,`watts-${index}`);
    if(w>0&&n>0&&product===0)throw new DataCenterInputError(`watts-${index}`,'overflow');
    watts=finite(watts+product,'rows');quantity+=n;
    if(!Number.isSafeInteger(quantity))throw new DataCenterInputError('rows','range');
  });
  if(watts<=0)throw new DataCenterInputError('rows','load');
  const voltage=dataCenterNumber(input.voltage,'voltage',Number.MIN_VALUE),pf=dataCenterNumber(input.pf,'pf',Number.MIN_VALUE,1);
  const loadKw=watts/1000;
  if(loadKw===0)throw new DataCenterInputError('rows','overflow');
  let capacityKw:number;
  if(input.mode==='utilization'){
    if(input.margin!==undefined)throw new DataCenterInputError('mode','mode');
    const u=dataCenterNumber(input.utilization,'utilization',Number.MIN_VALUE,100)/100;
    if(u===0)throw new DataCenterInputError('utilization','positive');
    capacityKw=finite(loadKw/u,'utilization');
  }else if(input.mode==='margin'){
    if(input.utilization!==undefined)throw new DataCenterInputError('mode','mode');
    capacityKw=finite(loadKw*(1+dataCenterNumber(input.margin,'margin')/100),'margin');
  }else throw new DataCenterInputError('mode','mode');
  const multiplier=input.phase==='three'?Math.sqrt(3):1;
  // Divide in stages to avoid an overflowing V*PF denominator accepting a zero current.
  const currentA=finite(watts/voltage/pf/multiplier,'voltage');
  const capacityA=finite((capacityKw/voltage)*1000/pf/multiplier,'voltage');
  if(currentA===0||capacityA===0)throw new DataCenterInputError('voltage','overflow');
  const dual=input.feeds==='ab';
  const result:RackPowerResult={quantity,loadKw,loadKva:finite(loadKw/pf,'pf'),currentA,capacityKw,capacityKva:finite(capacityKw/pf,'pf'),capacityA,reserveKw:capacityKw-loadKw,utilizationPercent:loadKw/capacityKw*100,normalFeedKw:dual?loadKw/2:loadKw,normalFeedA:dual?currentA/2:currentA};
  if(dual){result.failureFeedKw=loadKw;result.failureFeedA=currentA;}
  for(const value of Object.values(result))finite(value,'result');
  return result;
}

export function dataCenterFormat(value:number,region:'KR'|'US'):string{
  if(!Number.isFinite(value))throw new DataCenterInputError('result','overflow');
  return value!==0&&(Math.abs(value)<1e-6||Math.abs(value)>=1e12)?value.toExponential(6):new Intl.NumberFormat(region==='KR'?'ko-KR':'en-US',{maximumFractionDigits:6}).format(value);
}
