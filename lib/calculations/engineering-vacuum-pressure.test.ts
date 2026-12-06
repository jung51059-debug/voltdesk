import {it,expect} from 'vitest';
import independent from './engineering-vacuum-expectations.json';
import {calculateVacuumPressure as calc,convertPressure,PRESSURE_UNITS,PRESSURE_FACTORS_PA,vacuumFormat,type PressureUnit,type VacuumPressureInput} from './engineering-vacuum-pressure';
const ref={reference:'101.325',referenceUnit:'kPa' as const,to:'kPa' as const,from:'kPa' as const};
const relative=(actual:number,expected:number)=>expect(Math.abs(actual-expected)/Math.max(Math.abs(expected),Number.MIN_VALUE)).toBeLessThan(3e-14);
for(const row of independent.matrix)it(`independent conversion and reverse ${row.from} → ${row.to}`,()=>{
  const from=row.from as PressureUnit,to=row.to as PressureUnit,expected=Number(row.expected),actual=convertPressure(row.input,from,to);relative(actual,expected);relative(convertPressure(String(actual),to,from),1);
});
it('keeps all 12 units, SI factors and conventional definitions distinct',()=>{
  expect(PRESSURE_UNITS).toHaveLength(12);for(const [unit,value] of Object.entries(independent.factorsPa))relative(PRESSURE_FACTORS_PA[unit as PressureUnit],Number(value));
  expect(convertPressure(760,'Torr','atm')).toBe(1);expect(convertPressure(1,'Torr','mmHg')).not.toBe(1);expect(convertPressure(500,'micron Hg','mmHg')).toBe(.5);expect(convertPressure(1,'inHg','mmHg')).toBe(25.4);
});
it('matches examples 1–3 and 9 without reference-dependent invented outputs',()=>{
  for(const [value,from,index] of [[100,'Pa',0],[1,'atm',1],[500,'micron Hg',2]] as const){const r=calc({mode:'unit',value,from,to:'Pa'}),expected=independent.cases[index].out!;for(const unit of PRESSURE_UNITS)relative(r.table[unit],Number(expected[unit]));expect(r.referencePa).toBeNull();expect(r.gaugePa).toBeNull();expect(r.vacuumPercent).toBeNull();}
  relative(convertPressure('1e-6','Torr','Pa'),.00013332236842105263);
});
it('matches examples 4 and 5 at explicit reference pressure',()=>{
  const r=calc({...ref,mode:'reference',basis:'absolute',value:20});expect(r).toMatchObject({absolutePa:20000,gaugePa:-81325,vacuumDifferencePa:81325,converted:-81.325,outputBasis:'gauge'});relative(r.vacuumPercent!,80.26153466567974);
  expect(calc({...ref,mode:'reference',basis:'gauge',value:-90})).toMatchObject({absolute:11.325,absolutePa:11325,gaugePa:-90000,vacuumDifferencePa:90000,outputBasis:'absolute'});
});
it('matches examples 6, 7 and 10, including percent inverse and mathematical zero',()=>{
  expect(calc({...ref,reference:90,mode:'vacuum',basis:'percent',value:90})).toMatchObject({absolute:9,gauge:-81,vacuumDifference:81,vacuumPercent:90});
  expect(calc({...ref,mode:'vacuum',basis:'absolute',value:0})).toMatchObject({absolutePa:0,vacuumPercent:100,perfectVacuum:true});
  expect(calc({...ref,mode:'vacuum',basis:'percent',value:100})).toMatchObject({absolutePa:0,vacuumPercent:100,perfectVacuum:true});
  expect(calc({...ref,mode:'vacuum',basis:'absolute',value:101.325})).toMatchObject({gauge:0,vacuumDifference:0,vacuumPercent:0});
  expect(calc({...ref,mode:'vacuum',basis:'difference',value:81.325})).toMatchObject({absolute:20,gauge:-81.325,vacuumDifference:81.325});
  expect(calc({mode:'unit',value:0,from:'Pa',to:'psi'}).converted).toBe(0);
});
it('accepts positive overpressure only in reference mode and rejects impossible vacuum states',()=>{
  expect(calc({...ref,mode:'reference',basis:'absolute',value:110})).toMatchObject({gauge:8.675,aboveReference:true,vacuumPercent:null,vacuumDifferencePa:null});
  expect(()=>calc({...ref,mode:'reference',basis:'gauge',value:-110})).toThrow('absolute');
  for(const [basis,value] of [['absolute',110],['difference',110],['difference',-1],['percent',-1],['percent',101]] as const)expect(()=>calc({...ref,mode:'vacuum',basis,value})).toThrow();
  for(const reference of [0,-1,'','NaN'])expect(()=>calc({...ref,reference,mode:'reference',basis:'absolute',value:20})).toThrow();
});
it('compares close reference values exactly without epsilon clamping or fake negative pressure',()=>{
  expect(calc({...ref,mode:'reference',basis:'absolute',value:100,from:'kPa',reference:.1,referenceUnit:'MPa'})).toMatchObject({gaugePa:0,vacuumPercent:0});
  expect(calc({...ref,mode:'reference',basis:'gauge',value:'-101.32499999999999999'}).absolutePa).toBeCloseTo(1e-14,28);
  expect(()=>calc({...ref,mode:'reference',basis:'gauge',value:'-101.32500000000000001'})).toThrow('absolute');
  const near=calc({...ref,mode:'vacuum',basis:'percent',value:'99.9999999999999999'});expect(near.absolutePa).toBeGreaterThan(0);expect(near.perfectVacuum).toBe(false);
});
it.each(['',' ','-1','NaN','Infinity','1,000','0x10','1_000','--1','-+1','1e309','1e-400','5e-324'])('rejects invalid absolute input %j',value=>expect(()=>convertPressure(value,'Pa','kPa')).toThrow());
it('accepts signed gauge grammar only in the explicit signed conversion and checks intermediate range',()=>{
  expect(convertPressure('-90','kPa','Pa',true)).toBe(-90000);expect(convertPressure('-0','Pa','Torr')).toBe(0);
  expect(()=>convertPressure('1e308','MPa','Pa')).toThrow('range');expect(()=>convertPressure('1e-307','Pa','MPa')).toThrow('range');
  expect(()=>calc({...ref,mode:'reference',basis:'gauge',reference:'1e308',referenceUnit:'Pa',value:'1e308',from:'Pa'})).toThrow('range');
  for(const u of ['pa','torr','micron','µm','psia','psig','toString','Pa '])expect(()=>convertPressure(1,u as PressureUnit,'Pa')).toThrow('unit');
  expect(()=>calc({...ref,mode:'invalid',value:1} as unknown as VacuumPressureInput)).toThrow('mode');
});
it('preserves nonzero very small/large values, with rounding only for presentation',()=>{
  const small=convertPressure('1e-100','Torr','Pa');expect(small).toBeGreaterThan(0);expect(vacuumFormat(small,'KR')).toContain('e-');expect(vacuumFormat(1e100,'US')).toContain('e+');
  expect(vacuumFormat(0,'KR')).toBe('0');expect(vacuumFormat(convertPressure(100,'Pa','Torr'),'US')).not.toBe(vacuumFormat(convertPressure(100,'Pa','mmHg'),'US'));
});
