import {describe,it,expect} from 'vitest';
import {BTU_IT_J,RT_KW,convertThermal,numeric,calculateCop,calculateWater,deltaK,temperatureC,type ThermalUnit,type WaterInput} from './engineering-hvac';
describe('HVAC independent definitions and energy balances',()=>{
  it('uses IT Btu, IT kcal, refrigeration ton, not electrical consumption',()=>{
    expect(BTU_IT_J).toBe(1055.05585262);expect(RT_KW).toBeCloseTo(3.516852842066667,12);
    expect(convertThermal(1,'RT','Btu_IT/h')).toBeCloseTo(12000,8);
    expect(convertThermal(1,'kcal_IT/h','W')).toBeCloseTo(1.163,12);
    expect(convertThermal(0,'RT','kW')).toBe(0);
  });
  const units:ThermalUnit[]=['RT','TR','kW','W','Btu_IT/h','kcal_IT/h'];
  for(const from of units)for(const to of units)it(`${from} to ${to} round trip`,()=>expect(convertThermal(convertThermal('12.345',from,to),to,from)).toBeCloseTo(12.345,10));
  for(const raw of ['', ' ', 'NaN','Infinity','-1','1x','1,000','1e999','1e-999','1e-320'])it(`rejects ${JSON.stringify(raw)}`,()=>expect(()=>numeric(raw)).toThrow());
  it('retains small normal numbers',()=>expect(convertThermal('1e-20','kW','W')).toBeCloseTo(1e-17,30));
  it('rejects intermediate overflow and underflow',()=>{
    expect(()=>convertThermal('1e308','RT','W')).toThrow();expect(()=>convertThermal('1e-300','W','Btu_IT/h')).not.toThrow();
    expect(()=>calculateCop({mode:'cooling',electrical:'1e-200',cop:'1e-200',boundary:'chiller'})).toThrow();
  });
  it('100 RT and 70 electrical kW',()=>{const r=calculateCop({mode:'cop',cooling:100,unit:'RT',electrical:70,boundary:'chiller'});expect(r.coolingKw).toBeCloseTo(351.6852842066667,10);expect(r.cop).toBeCloseTo(5.024075488666667,12);expect(r.kwPerRt).toBeCloseTo(.7,12);});
  it('100 RT at COP 5 and inverse mode',()=>{expect(calculateCop({mode:'electrical',cooling:100,unit:'TR',cop:5,boundary:'plant'}).electricalKw).toBeCloseTo(70.33705684133333,10);const r=calculateCop({mode:'cooling',electrical:50,cop:6,boundary:'plant'});expect(r.coolingKw).toBe(300);expect(r.kwPerRt).toBeCloseTo(.5861421403444444,12);expect(r.boundary).toBe('plant');});
  for(const value of [0,-1,'',Infinity])it(`rejects COP input ${value}`,()=>expect(()=>calculateCop({mode:'electrical',cooling:100,unit:'RT',cop:value,boundary:'chiller'})).toThrow());
  const base:WaterInput={mode:'flow',load:100,loadUnit:'kW',circuit:'chilled',fluid:'water',density:1000,cp:4.186,supply:7,returning:12,temperatureUnit:'C'};
  it('100 kW at 5 K independently calculated',()=>{const r=calculateWater(base);expect(r.delta).toBe(5);expect(r.massKgS).toBeCloseTo(4.777830865,8);expect(r.flows['L/min']).toBeCloseTo(286.6698518872432,9);expect(r.flows['m³/h']).toBeCloseTo(17.2001911132346,10);expect(r.flows['US GPM']).toBeCloseTo(75.73016312226,8);});
  it('Fahrenheit differences use 5/9 without offset',()=>{expect(deltaK(44.6,53.6,'F')).toBe(5);expect(temperatureC(44.6,'F')).toBeCloseTo(7,12);expect(calculateWater({...base,supply:44.6,returning:53.6,temperatureUnit:'F'}).loadKw).toBe(100);});
  for(const flowUnit of ['L/min','m³/h','L/s','US GPM'] as const)it(`reverse ${flowUnit}`,()=>{const r=calculateWater(base);expect(calculateWater({...base,mode:'load',flow:r.flows[flowUnit],flowUnit}).loadKw).toBeCloseTo(100,10);});
  it('condenser is a distinct user-entered load, supports custom fluid',()=>{const r=calculateWater({...base,circuit:'condenser',fluid:'glycol',density:1030,cp:3.7,supply:30,returning:35});expect(r.flows['L/min']).toBeCloseTo(6000000/19055,8);});
  it('zero is a true zero flow/load',()=>{expect(calculateWater({...base,load:0}).massKgS).toBe(0);expect(calculateWater({...base,mode:'load',flow:0,flowUnit:'US GPM'}).loadKw).toBe(0);});
  it('100 RT water example uses independently expanded unit definitions',()=>{const expected=100*12000*1055.05585262/3600000*60000/(1000*4.186*5);expect(calculateWater({...base,load:100,loadUnit:'RT'}).flows['L/min']).toBeCloseTo(expected,9);});
  it('rejects unsupported thermal units',()=>expect(()=>convertThermal(1,'bogus' as ThermalUnit,'kW')).toThrow());
  for(const patch of [{returning:7},{returning:6},{density:0},{cp:0},{density:''},{load:-1},{cp:'1e-999'}])it(`rejects invalid fluid/order ${JSON.stringify(patch)}`,()=>expect(()=>calculateWater({...base,...patch})).toThrow());
});
