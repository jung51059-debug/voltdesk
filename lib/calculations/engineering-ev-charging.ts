import {storageNumber,convertStorage,type StorageNumber as N} from './engineering-energy-storage';
/** Pure arithmetic at explicitly declared boundaries. No tariffs, curves or code ratings. */
const minNormal=2**-1022;
function finite(n:number){if(!Number.isFinite(n)||(n!==0&&Math.abs(n)<minNormal))throw Error('range');return n;}
function mul(a:number,b:number){const n=finite(a*b);if(a!==0&&b!==0&&n===0)throw Error('range');return n;}
function div(a:number,b:number){if(b<=0)throw Error('positive');const n=finite(a/b);if(a!==0&&n===0)throw Error('range');return n;}
function pct(n:N,positive=true){const v=storageNumber(n,positive);if(v>100)throw Error('percent');return div(v,100);}
function choice(v:string,values:string[]){if(!values.includes(v))throw Error('mode');}
export type EvBattery={capacity:N;capacityUnit:'Wh'|'kWh';capacityBasis:'usable'|'nominal';startPercent:N;targetPercent:N};
export function evStoredEnergy(i:EvBattery){
  choice(i.capacityUnit,['Wh','kWh']);choice(i.capacityBasis,['usable','nominal']);
  const capacityKwh=convertStorage(i.capacity,i.capacityUnit,'kWh','energy');storageNumber(capacityKwh,true);
  // Validate both percentages before subtracting; equal SOC is a legitimate zero.
  const startPercent=storageNumber(i.startPercent),targetPercent=storageNumber(i.targetPercent);if(startPercent>100||targetPercent>100||targetPercent<startPercent)throw Error('soc');
  const socFraction=div(finite(targetPercent-startPercent),100),storedKwh=mul(capacityKwh,socFraction);
  return {capacityKwh,socFraction,storedKwh,nominalApproximation:i.capacityBasis==='nominal'};
}
export type EvTimeInput=EvBattery & {charging:'AC'|'DC'} & (
  {mode:'rated';chargerPower:N;vehiclePower?:N;powerUnit:'W'|'kW';efficiencyPercent:N}|
  {mode:'average';averageBatteryPower:N;powerUnit:'W'|'kW'}
);
export function calculateEvTime(i:EvTimeInput){
  choice(i.charging,['AC','DC']);choice(i.mode,['rated','average']);choice(i.powerUnit,['W','kW']);const energy=evStoredEnergy(i);
  let supplyKw:number|null=null,batteryKw:number,efficiency:number|null=null,supplyKwh:number|null=null,lossKwh:number|null=null,limiter:string;
  if(i.mode==='average'){
    batteryKw=convertStorage(i.averageBatteryPower,i.powerUnit,'kW','power');storageNumber(batteryKw,true);limiter='battery-average';
  }else{
    const chargerKw=convertStorage(i.chargerPower,i.powerUnit,'kW','power');storageNumber(chargerKw,true);
    const vehicleKw=i.vehiclePower===undefined?null:convertStorage(i.vehiclePower,i.powerUnit,'kW','power');if(vehicleKw!==null)storageNumber(vehicleKw,true);
    supplyKw=vehicleKw===null?chargerKw:Math.min(chargerKw,vehicleKw);limiter=vehicleKw===null?'charger-assumed':chargerKw===vehicleKw?'equal':chargerKw<vehicleKw?'charger':'vehicle';
    efficiency=pct(i.efficiencyPercent);batteryKw=mul(supplyKw,efficiency);supplyKwh=div(energy.storedKwh,efficiency);lossKwh=finite(supplyKwh-energy.storedKwh);
  }
  const hours=div(energy.storedKwh,batteryKw),minutes=mul(hours,60);
  return {...energy,supplyKw,batteryKw,efficiency,supplyKwh,lossKwh,hours,minutes,limiter,charging:i.charging,mode:i.mode};
}
export type EvCostInput={currency:'KRW'|'USD';tariff:'energy'|'additional-time'|'time-only';energyRate?:N;sessionFee?:N;monthlySessions?:N;billingBoundary:'AC meter'|'DC meter'} & (
  {mode:'billed';billedEnergy:N;energyUnit:'Wh'|'kWh'}|
  {mode:'soc';battery:EvBattery;efficiencyPercent:N}
) & {billedTime?:N;timeUnit?:'min'|'h';timeRate?:N;rateUnit?:'min'|'h'};
export function calculateEvSessionCost(i:EvCostInput){
  choice(i.currency,['KRW','USD']);choice(i.tariff,['energy','additional-time','time-only']);choice(i.mode,['billed','soc']);choice(i.billingBoundary,['AC meter','DC meter']);
  let billedKwh:number,storedKwh:number|null=null,efficiency:number|null=null,nominalApproximation=false;
  if(i.mode==='billed'){choice(i.energyUnit,['Wh','kWh']);billedKwh=convertStorage(i.billedEnergy,i.energyUnit,'kWh','energy');}
  else{const e=evStoredEnergy(i.battery);storedKwh=e.storedKwh;nominalApproximation=e.nominalApproximation;efficiency=pct(i.efficiencyPercent);billedKwh=div(storedKwh,efficiency);}
  const energyRate=i.tariff==='time-only'?0:storageNumber(i.energyRate??''),energyCost=mul(billedKwh,energyRate);
  let billedHours=0,timeRatePerHour=0;
  if(i.tariff!=='energy'){
    choice(i.timeUnit??'',['min','h']);choice(i.rateUnit??'',['min','h']);
    billedHours=convertStorage(i.billedTime??'',i.timeUnit!,'h','time');timeRatePerHour=mul(storageNumber(i.timeRate??''),i.rateUnit==='min'?60:1);
  }
  const timeCost=mul(billedHours,timeRatePerHour),sessionFee=storageNumber(i.sessionFee??0),total=finite(finite(energyCost+timeCost)+sessionFee);
  const monthlySessions=i.monthlySessions===undefined?null:storageNumber(i.monthlySessions);if(monthlySessions!==null&&!Number.isSafeInteger(monthlySessions))throw Error('sessions');
  const monthlyCost=monthlySessions===null?null:mul(total,monthlySessions);
  return {billedKwh,storedKwh,efficiency,energyRate,energyCost,billedHours,timeRatePerHour,timeCost,sessionFee,total,monthlySessions,monthlyCost,currency:i.currency,billingBoundary:i.billingBoundary,nominalApproximation};
}
export type EvAmperageInput={direction:'current'|'power';voltage:N;value:N;powerUnit:'W'|'kW'} & (
  {circuit:'ac1'|'ac3';powerBasis:'input'|'output';powerFactor:N;efficiencyPercent?:N}|
  {circuit:'dc'}
);
export function calculateEvAmperage(i:EvAmperageInput){
  choice(i.direction,['current','power']);choice(i.circuit,['ac1','ac3','dc']);choice(i.powerUnit,['W','kW']);
  const voltage=storageNumber(i.voltage,true);let powerFactor:number|null=null,efficiency:number|null=null,factor=voltage;
  if(i.circuit!=='dc'){
    choice(i.powerBasis,['input','output']);powerFactor=storageNumber(i.powerFactor,true);if(powerFactor>1)throw Error('pf');
    factor=mul(mul(voltage,i.circuit==='ac3'?Math.sqrt(3):1),powerFactor);
    if(i.powerBasis==='output')efficiency=pct(i.efficiencyPercent??'');
  }
  let circuitKw:number,currentA:number;
  if(i.direction==='current'){
    const specifiedKw=convertStorage(i.value,i.powerUnit,'kW','power');circuitKw=efficiency===null?specifiedKw:div(specifiedKw,efficiency);currentA=div(mul(circuitKw,1000),factor);
  }else{currentA=storageNumber(i.value);circuitKw=div(mul(factor,currentA),1000);}
  const outputKw=efficiency===null?null:mul(circuitKw,efficiency);
  return {currentA,circuitKw,outputKw,voltage,powerFactor,efficiency,circuit:i.circuit,direction:i.direction};
}
/** Currency rounding is presentation only; very small nonzero amounts remain visible. */
export function evMoney(value:number,currency:'KRW'|'USD'){
  const digits=currency==='KRW'?0:2;
  if(value!==0&&(Math.abs(value)<10**-digits/2||Math.abs(value)>=1e15))return value.toExponential(6)+' '+currency;
  return new Intl.NumberFormat(currency==='KRW'?'ko-KR':'en-US',{style:'currency',currency,minimumFractionDigits:digits,maximumFractionDigits:digits}).format(value);
}
