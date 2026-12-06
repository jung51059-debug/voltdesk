/** Pure energy accounting. No equipment ratings, chemistry model or code thresholds. */
export type StorageNumber = string | number;
export type StorageQuantity = 'power' | 'energy' | 'time' | 'capacity' | 'current';
const factors:Record<StorageQuantity,Record<string,number>>={power:{W:0.001,kW:1,MW:1000},energy:{Wh:0.001,kWh:1,MWh:1000},time:{min:1/60,h:1},capacity:{mAh:0.001,Ah:1},current:{mA:0.001,A:1}};
const minNormal=2**-1022;
function finite(n:number):number {if(!Number.isFinite(n)||n!==0&&Math.abs(n)<minNormal)throw Error('range');return n;}
export function storageNumber(raw:StorageNumber,positive=false):number {
  const s=String(raw).trim();if(!/^[+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(s))throw Error('number');
  const n=finite(Number(s));if(n===0&&/[1-9]/.test(s.split(/e/i)[0]))throw Error('range');if(positive&&n===0)throw Error('positive');return n;
}
function mul(a:number,b:number):number {const n=finite(a*b);if(a!==0&&b!==0&&n===0)throw Error('range');return n;}
function div(a:number,b:number):number {if(b<=0)throw Error('positive');const n=finite(a/b);if(a!==0&&n===0)throw Error('range');return n;}
function quantity(raw:StorageNumber,unit:string,kind:StorageQuantity):number {const factor=factors[kind][unit];if(factor===undefined)throw Error('unit');return mul(storageNumber(raw),factor);}
export function convertStorage(raw:StorageNumber,from:string,to:string,kind:StorageQuantity):number {const factor=factors[kind][to];if(factor===undefined)throw Error('unit');return div(quantity(raw,from,kind),factor);}
function percent(raw:StorageNumber,positive=true):number {const n=storageNumber(raw,positive);if(n>100)throw Error('percent');return div(n,100);}
export type StorageBoundary='AC load'|'DC load';
export type EssInput={power:StorageNumber;powerUnit:'W'|'kW'|'MW';time:StorageNumber;timeUnit:'min'|'h';dodPercent:StorageNumber;dischargePercent:StorageNumber;marginPercent?:StorageNumber;sohPercent?:StorageNumber;voltage?:StorageNumber;boundary:StorageBoundary};
export function calculateEss(input:EssInput) {
  const powerKw=quantity(input.power,input.powerUnit,'power'),hours=quantity(input.time,input.timeUnit,'time');storageNumber(powerKw,true);storageNumber(hours,true);
  const dod=percent(input.dodPercent),efficiency=percent(input.dischargePercent),soh=percent(input.sohPercent??100),margin=div(storageNumber(input.marginPercent??0),100);
  const loadKwh=mul(powerKw,hours),pathFactor=mul(dod,efficiency),baseNominalKwh=div(loadKwh,pathFactor),designNominalKwh=div(mul(loadKwh,finite(1+margin)),mul(pathFactor,soh));
  const usableStoredKwh=mul(mul(designNominalKwh,soh),dod),deliverableKwh=mul(usableStoredKwh,efficiency),loadPathLossKwh=finite(div(loadKwh,efficiency)-loadKwh);
  const voltage=input.voltage===undefined?null:storageNumber(input.voltage,true),nominalAh=voltage===null?null:div(mul(designNominalKwh,1000),voltage);
  return {powerKw,hours,loadKwh,baseNominalKwh,designNominalKwh,usableStoredKwh,deliverableKwh,loadPathLossKwh,voltage,nominalAh,dod,efficiency,soh,margin,boundary:input.boundary};
}
type EnergyEntry={value:StorageNumber;unit:'Wh'|'kWh'|'MWh'};
export type RteInput={boundary:'AC-to-AC'|'DC-to-DC'} & (
  {mode:'measured';input:EnergyEntry;output:EnergyEntry;socConfirmed:boolean;cycleConfirmed:boolean}|
  {mode:'output';input:EnergyEntry;efficiencyPercent:StorageNumber}|
  {mode:'input';output:EnergyEntry;efficiencyPercent:StorageNumber}
);
export function calculateRte(input:RteInput) {
  let inputKwh:number,outputKwh:number;
  if(input.mode==='measured'){
    if(!input.socConfirmed||!input.cycleConfirmed)throw Error('conditions');
    inputKwh=quantity(input.input.value,input.input.unit,'energy');storageNumber(inputKwh,true);outputKwh=quantity(input.output.value,input.output.unit,'energy');
  }else if(input.mode==='output') {inputKwh=quantity(input.input.value,input.input.unit,'energy');storageNumber(inputKwh,true);outputKwh=mul(inputKwh,percent(input.efficiencyPercent));}
  else {outputKwh=quantity(input.output.value,input.output.unit,'energy');storageNumber(outputKwh,true);inputKwh=div(outputKwh,percent(input.efficiencyPercent));}
  const ratio=div(outputKwh,inputKwh),rtePercent=mul(ratio,100),signedBalanceKwh=finite(inputKwh-outputKwh),anomalous=outputKwh>inputKwh;
  return {inputKwh,outputKwh,rtePercent,signedBalanceKwh,lossKwh:anomalous?null:signedBalanceKwh,lossPercent:anomalous?null:mul(div(signedBalanceKwh,inputKwh),100),anomalous,boundary:input.boundary,prediction:input.mode!=='measured'};
}
export type CRateInput={direction:'charge'|'discharge';soc?:{lowPercent:StorageNumber;highPercent:StorageNumber};voltage?:StorageNumber} & (
  {mode:'rate';capacity:StorageNumber;capacityUnit:'mAh'|'Ah';current:StorageNumber;currentUnit:'mA'|'A'}|
  {mode:'current';capacity:StorageNumber;capacityUnit:'mAh'|'Ah';rate:StorageNumber}|
  {mode:'capacity';current:StorageNumber;currentUnit:'mA'|'A';rate:StorageNumber}
);
export function calculateCRate(input:CRateInput) {
  let capacityAh:number,currentA:number,rate:number;
  if(input.mode==='rate'){capacityAh=quantity(input.capacity,input.capacityUnit,'capacity');storageNumber(capacityAh,true);currentA=quantity(input.current,input.currentUnit,'current');rate=div(currentA,capacityAh);}
  else if(input.mode==='current'){capacityAh=quantity(input.capacity,input.capacityUnit,'capacity');storageNumber(capacityAh,true);rate=storageNumber(input.rate);currentA=mul(rate,capacityAh);}
  else {currentA=quantity(input.current,input.currentUnit,'current');storageNumber(currentA,true);rate=storageNumber(input.rate,true);capacityAh=div(currentA,rate);}
  let socFraction=1;if(input.soc){const low=percent(input.soc.lowPercent,false),high=percent(input.soc.highPercent,false);socFraction=finite(high-low);if(socFraction<=0)throw Error('soc-order');}
  const idle=rate===0,fullHours=idle?null:div(1,rate),socHours=idle?null:div(socFraction,rate),voltage=input.voltage===undefined?null:storageNumber(input.voltage,true);
  return {capacityAh,currentA,rate,idle,fullHours,fullMinutes:fullHours===null?null:mul(fullHours,60),socFraction,socHours,socMinutes:socHours===null?null:mul(socHours,60),voltage,nominalKwh:voltage===null?null:div(mul(voltage,capacityAh),1000),nominalKw:voltage===null?null:div(mul(voltage,currentA),1000),direction:input.direction};
}
