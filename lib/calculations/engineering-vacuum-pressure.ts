import {storageNumber,type StorageNumber} from './engineering-energy-storage';

export const PRESSURE_UNITS=['Pa','kPa','MPa','hPa','bar','mbar','atm','Torr','mmHg','micron Hg','inHg','psi'] as const;
export type PressureUnit=typeof PRESSURE_UNITS[number];
type R={n:bigint;d:bigint};
const Z=BigInt(0),O=BigInt(1),TEN=BigInt(10),MIN_NORMAL=2**-1022;
function gcd(a:bigint,b:bigint):bigint {a=a<Z?-a:a;while(b!==Z){const t=a%b;a=b;b=t;}return a;}
function q(n:bigint,d=O):R {if(d<=Z)throw Error('denominator');if(n===Z)return {n:Z,d:O};const g=gcd(n,d);return {n:n/g,d:d/g};}
const integer=(n:number)=>q(BigInt(n));
function number(r:R):number {
  if(r.n===Z)return 0;
  const n=(r.n<Z?-r.n:r.n).toString(),d=r.d.toString();
  // Scientific conversion avoids Infinity/Infinity for representable rational values.
  const nm=Number(n[0]+'.'+n.slice(1,18)),dm=Number(d[0]+'.'+d.slice(1,18));
  const numerator=Number(r.n),denominator=Number(r.d);
  const v=Number.isFinite(numerator)&&Number.isFinite(denominator)?numerator/denominator:(r.n<Z?-1:1)*Number((nm/dm).toPrecision(17)+'e'+(n.length-d.length));
  if(!Number.isFinite(v)||v===0||Math.abs(v)<MIN_NORMAL)throw Error('range');return v;
}
function valid(r:R):R {number(r);return r;}
const mul=(a:R,b:R)=>valid(q(a.n*b.n,a.d*b.d));
function div(a:R,b:R):R {if(b.n<=Z)throw Error('denominator');return valid(q(a.n*b.d,a.d*b.n));}
const sub=(a:R,b:R)=>valid(q(a.n*b.d-b.n*a.d,a.d*b.d));
const add=(a:R,b:R)=>valid(q(a.n*b.d+b.n*a.d,a.d*b.d));
const compare=(a:R,b:R)=>a.n*b.d-b.n*a.d;
const HUNDRED=integer(100);
/** Decimal input is retained as a rational through reference subtraction.
 * No epsilon clamp: an actual negative absolute pressure remains invalid.
 * The existing numeric grammar/range parser validates the input magnitude first.
 */
function parse(raw:StorageNumber):R {
  const s=String(raw).trim();if(s.length>1024||!/^[-+]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(s))throw Error('number');
  const negative=s[0]==='-',unsigned=s.replace(/^[-+]/,'');storageNumber(unsigned);
  const [m,e='0']=unsigned.toLowerCase().split('e'),point=m.indexOf('.');let n=BigInt(m.replace('.',''));if(negative)n=-n;if(n===Z)return integer(0);
  const exponent=Number(e)-(point<0?0:m.length-point-1);if(!Number.isSafeInteger(exponent)||Math.abs(exponent)>2048)throw Error('range');
  return exponent>=0?q(n*TEN**BigInt(exponent)):q(n,TEN**BigInt(-exponent));
}
// Conventional mmHg: WMO registry 133.322387415 Pa. inHg uses exactly
// 25.4 conventional mmHg; micron Hg uses 0.001 conventional mmHg.
// psi = (0.45359237 kg × 9.80665 m/s²)/(0.0254 m)².
const factors:Record<PressureUnit,R>={Pa:integer(1),kPa:integer(1000),MPa:integer(1000000),hPa:integer(100),bar:integer(100000),mbar:integer(100),atm:integer(101325),Torr:q(BigInt(101325),BigInt(760)),mmHg:q(BigInt('133322387415'),BigInt('1000000000')),'micron Hg':q(BigInt('133322387415'),BigInt('1000000000000')),inHg:q(BigInt('3386388640341'),BigInt('1000000000')),psi:q(BigInt('44482216152605')*BigInt('100000000'),BigInt('10000000000000')*BigInt(64516))};
function factor(unit:PressureUnit):R {if(!PRESSURE_UNITS.includes(unit))throw Error('unit');return factors[unit];}
export const PRESSURE_FACTORS_PA=Object.freeze(Object.fromEntries(PRESSURE_UNITS.map(u=>[u,number(factors[u])])) as Record<PressureUnit,number>);
function pressure(raw:StorageNumber,unit:PressureUnit,signed=false):R {const r=parse(raw);if(!signed&&r.n<Z)throw Error('absolute');return mul(r,factor(unit));}
export function convertPressure(raw:StorageNumber,from:PressureUnit,to:PressureUnit,signed=false):number {return number(div(pressure(raw,from,signed),factor(to)));}
export type VacuumPressureInput=
  {mode:'unit';value:StorageNumber;from:PressureUnit;to:PressureUnit}|
  {mode:'reference';basis:'absolute'|'gauge';value:StorageNumber;from:PressureUnit;to:PressureUnit;reference:StorageNumber;referenceUnit:PressureUnit}|
  {mode:'vacuum';basis:'absolute'|'difference'|'percent';value:StorageNumber;from:PressureUnit;to:PressureUnit;reference:StorageNumber;referenceUnit:PressureUnit};
export function calculateVacuumPressure(i:VacuumPressureInput){
  if(!['unit','reference','vacuum'].includes(i.mode))throw Error('mode');factor(i.to);
  let absolute:R,reference:R|null=null,gauge:R|null=null,difference:R|null=null,percent:R|null=null,inputPa:R|null=null;
  const outputBasis=i.mode==='reference'&&i.basis==='absolute'?'gauge':'absolute';
  if(i.mode==='unit'){inputPa=pressure(i.value,i.from);absolute=inputPa;}
  else{
    reference=pressure(i.reference,i.referenceUnit);if(reference.n<=Z)throw Error('reference');
    if(i.mode==='reference'){
      if(!['absolute','gauge'].includes(i.basis))throw Error('mode');inputPa=pressure(i.value,i.from,i.basis==='gauge');absolute=i.basis==='gauge'?add(inputPa,reference):inputPa;
    }else{
      if(!['absolute','difference','percent'].includes(i.basis))throw Error('mode');
      if(i.basis==='percent') {const p=parse(i.value);if(p.n<Z||compare(p,HUNDRED)>Z)throw Error('percent');absolute=mul(reference,div(sub(HUNDRED,p),HUNDRED));}
      else{inputPa=pressure(i.value,i.from);if(i.basis==='difference'&&compare(inputPa,reference)>Z)throw Error('vacuum');absolute=i.basis==='difference'?sub(reference,inputPa):inputPa;}
    }
    if(absolute.n<Z)throw Error('absolute');gauge=sub(absolute,reference);
    if(compare(absolute,reference)<=Z){difference=sub(reference,absolute);percent=mul(div(difference,reference),HUNDRED);}
    else if(i.mode==='vacuum')throw Error('vacuum');
  }
  const out=factor(i.to),table=Object.fromEntries(PRESSURE_UNITS.map(u=>[u,number(div(absolute,factor(u)))])) as Record<PressureUnit,number>;
  return {mode:i.mode,outputBasis,converted:number(div(outputBasis==='gauge'?gauge!:absolute,out)),absolutePa:number(absolute),absolute:number(div(absolute,out)),inputPa:inputPa===null?null:number(inputPa),referencePa:reference===null?null:number(reference),reference:reference===null?null:number(div(reference,out)),gaugePa:gauge===null?null:number(gauge),gauge:gauge===null?null:number(div(gauge,out)),vacuumDifferencePa:difference===null?null:number(difference),vacuumDifference:difference===null?null:number(div(difference,out)),vacuumPercent:percent===null?null:number(percent),perfectVacuum:absolute.n===Z,aboveReference:reference===null?null:compare(absolute,reference)>Z,outputUnit:i.to,table};
}
export function vacuumFormat(value:number,region:'KR'|'US'){
  if(!Number.isFinite(value))throw Error('range');if(value===0)return '0';const a=Math.abs(value);
  return a<1e-6||a>=1e12?value.toExponential(11):new Intl.NumberFormat(region==='KR'?'ko-KR':'en-US',{maximumSignificantDigits:12}).format(value);
}
