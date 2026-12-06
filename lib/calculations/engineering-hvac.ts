/** Thermal power is distinct from electrical input power. IT calorie convention. */
export const BTU_IT_J = 1055.05585262;
export const RT_KW = 12000 * BTU_IT_J / 3600 / 1000;
export const KCAL_IT_J = 4186.8;
export const US_GALLON_L = 3.785411784;
export type ThermalUnit = 'RT' | 'TR' | 'kW' | 'W' | 'Btu_IT/h' | 'kcal_IT/h';
export type FlowUnit = 'L/min' | 'm³/h' | 'L/s' | 'US GPM';
export type Numeric = string | number;
const MIN_NORMAL = 2 ** -1022;
export function finite(value: number): number {
  if (!Number.isFinite(value) || value !== 0 && Math.abs(value) < MIN_NORMAL) throw Error('range');
  return value;
}
export function numeric(raw: Numeric, positive = false): number {
  const text = String(raw).trim();
  if (!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(text)) throw Error('number');
  const n = finite(Number(text));
  if (n === 0 && /[1-9]/.test(text.split(/e/i)[0])) throw Error('range');
  if (n < 0 || positive && n === 0) throw Error('positive');
  return n;
}
function signed(raw: Numeric): number {
  const text=String(raw).trim();
  if(!/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(text))throw Error('number');
  const n=finite(Number(text));
  if(n===0 && /[1-9]/.test(text.split(/e/i)[0]))throw Error('range');
  return n;
}
function multiply(a:number,b:number):number {const v=finite(a*b);if(a!==0&&b!==0&&v===0)throw Error('range');return v;}
function divide(a:number,b:number):number {if(b===0)throw Error('positive');const v=finite(a/b);if(a!==0&&v===0)throw Error('range');return v;}
const thermalFactors: Record<ThermalUnit,number> = {'RT':RT_KW,'TR':RT_KW,'kW':1,'W':0.001,'Btu_IT/h':BTU_IT_J/3600000,'kcal_IT/h':KCAL_IT_J/3600000};
export function thermalKw(raw:Numeric,unit:ThermalUnit):number {if(!(unit in thermalFactors))throw Error('unit');return multiply(numeric(raw),thermalFactors[unit]);}
export function convertThermal(raw:Numeric,from:ThermalUnit,to:ThermalUnit):number {if(!(to in thermalFactors))throw Error('unit');return divide(thermalKw(raw,from),thermalFactors[to]);}
export const flowFactors: Record<FlowUnit,number> = {'L/min':1/60000,'m³/h':1/3600,'L/s':0.001,'US GPM':US_GALLON_L/60000};
export function temperatureC(raw:Numeric,unit:'C'|'F'):number {const n=signed(raw);return unit==='C'?n:divide(finite(n-32)*5,9);}
export function deltaK(supply:Numeric,returning:Numeric,unit:'C'|'F'):number {
  // Subtract before conversion: a Fahrenheit difference has no 32 degree offset.
  const difference=finite(signed(returning)-signed(supply));
  const delta=unit==='F'?divide(multiply(difference,5),9):difference;
  if(delta<=0)throw Error('temperature-order');return delta;
}
export type CopInput = {boundary:'chiller'|'plant'} & (
  {mode:'cop';cooling:Numeric;unit:ThermalUnit;electrical:Numeric} |
  {mode:'electrical';cooling:Numeric;unit:ThermalUnit;cop:Numeric} |
  {mode:'cooling';electrical:Numeric;cop:Numeric}
);
export function calculateCop(input:CopInput) {
  let coolingKw:number,electricalKw:number,cop:number;
  if(input.mode==='cop') {coolingKw=thermalKw(input.cooling,input.unit);numeric(coolingKw,true);electricalKw=numeric(input.electrical,true);cop=divide(coolingKw,electricalKw);}
  else if(input.mode==='electrical') {coolingKw=thermalKw(input.cooling,input.unit);numeric(coolingKw,true);cop=numeric(input.cop,true);electricalKw=divide(coolingKw,cop);}
  else {electricalKw=numeric(input.electrical,true);cop=numeric(input.cop,true);coolingKw=multiply(electricalKw,cop);}
  return {coolingKw,electricalKw,cop,rt:divide(coolingKw,RT_KW),kwPerRt:divide(RT_KW,cop),boundary:input.boundary};
}
export type WaterInput = {circuit:'chilled'|'condenser';fluid:'water'|'glycol';density:Numeric;cp:Numeric;supply:Numeric;returning:Numeric;temperatureUnit:'C'|'F'} & (
  {mode:'flow';load:Numeric;loadUnit:ThermalUnit} | {mode:'load';flow:Numeric;flowUnit:FlowUnit}
);
export function calculateWater(input:WaterInput) {
  const density=numeric(input.density,true),cp=numeric(input.cp,true),delta=deltaK(input.supply,input.returning,input.temperatureUnit);
  const heatCapacity=multiply(multiply(density,cp),delta);
  const loadKw=input.mode==='flow'?thermalKw(input.load,input.loadUnit):multiply(multiply(numeric(input.flow),flowFactors[input.flowUnit]),heatCapacity);
  const m3s= input.mode==='flow'?divide(loadKw,heatCapacity):multiply(numeric(input.flow),flowFactors[input.flowUnit]);
  const flows=Object.fromEntries(Object.entries(flowFactors).map(([unit,factor])=>[unit,divide(m3s,factor)])) as Record<FlowUnit,number>;
  return {loadKw,delta,massKgS:multiply(density,m3s),m3s,flows,density,cp,circuit:input.circuit,fluid:input.fluid};
}
