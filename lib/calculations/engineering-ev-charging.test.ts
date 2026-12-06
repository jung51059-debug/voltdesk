import {it,expect} from 'vitest';
import {calculateEvTime as time,calculateEvSessionCost as cost,calculateEvAmperage as amps,evMoney,type EvTimeInput,type EvCostInput,type EvAmperageInput} from './engineering-ev-charging';
const battery={capacity:60,capacityUnit:'kWh' as const,capacityBasis:'usable' as const,startPercent:20,targetPercent:80};
const t:EvTimeInput={...battery,mode:'rated',charging:'AC',chargerPower:7,powerUnit:'kW',efficiencyPercent:90};
const c:EvCostInput={mode:'billed',billedEnergy:40,energyUnit:'kWh',currency:'KRW',energyRate:300,tariff:'energy',billingBoundary:'AC meter'};
const a:EvAmperageInput={circuit:'ac1',direction:'current',voltage:220,value:7,powerUnit:'kW',powerBasis:'input',powerFactor:1};
it('matches independently derived time and energy examples at declared boundaries',()=>{
  const r=time(t);expect(r.storedKwh).toBe(36);expect(r.supplyKwh).toBe(40);expect(r.lossKwh).toBe(4);expect(r.batteryKw).toBe(6.3);expect(r.hours).toBeCloseTo(5.714285714,8);
  const vehicle=time({...t,capacity:75,startPercent:10,chargerPower:11,vehiclePower:7.4});expect(vehicle.storedKwh).toBe(52.5);expect(vehicle.supplyKw).toBe(7.4);expect(vehicle.batteryKw).toBeCloseTo(6.66,12);expect(vehicle.hours).toBeCloseTo(7.882882883,8);expect(vehicle.limiter).toBe('vehicle');
  const dc=time({...t,capacity:80,charging:'DC',chargerPower:150,vehiclePower:100,efficiencyPercent:95});expect(dc.storedKwh).toBe(48);expect(dc.batteryKw).toBe(95);expect(dc.hours).toBeCloseTo(.505263158,8);expect(dc.minutes).toBeCloseTo(30.315789474,8);
  const avg=time({...battery,capacity:80,charging:'DC',mode:'average',averageBatteryPower:60,powerUnit:'kW'});expect(avg.hours).toBe(.8);expect(avg.minutes).toBe(48);expect(avg.supplyKwh).toBeNull();expect(avg.efficiency).toBeNull();expect(avg.lossKwh).toBeNull();
});
it('applies vehicle limits, unit conversions and equal SOC without hidden factors',()=>{
  expect(time({...t,capacity:60000,capacityUnit:'Wh',chargerPower:7000,powerUnit:'W'})).toMatchObject({hours:36/6.3,limiter:'charger-assumed'});
  expect(time({...t,vehiclePower:11}).limiter).toBe('charger');expect(time({...t,vehiclePower:7}).limiter).toBe('equal');
  expect(time({...t,targetPercent:20})).toMatchObject({hours:0,minutes:0,storedKwh:0,supplyKwh:0,lossKwh:0});expect(time({...t,capacityBasis:'nominal'}).nominalApproximation).toBe(true);
});
it('matches independent KRW/USD costs and monthly totals, including zero tariffs',()=>{
  expect(cost(c).total).toBe(12000);expect(cost({...c,mode:'soc',battery,efficiencyPercent:90,energyRate:350})).toMatchObject({storedKwh:36,billedKwh:40,total:14000});
  expect(cost({...c,energyRate:350,sessionFee:1000,tariff:'additional-time',billedTime:30,timeUnit:'min',timeRate:50,rateUnit:'min'})).toMatchObject({energyCost:14000,timeCost:1500,total:16500});
  const r=cost({...c,currency:'USD',energyRate:.35,sessionFee:1,tariff:'additional-time',billedTime:30,timeUnit:'min',timeRate:.1,rateUnit:'min',monthlySessions:8});expect(r).toMatchObject({energyCost:14,timeCost:3,total:18,monthlyCost:144});
  expect(cost({...c,energyRate:0}).total).toBe(0);expect(cost({...c,billedEnergy:0,monthlySessions:0})).toMatchObject({total:0,monthlyCost:0});
});
it('normalizes time and rate units independently and makes time-only billing exclusive',()=>{
  const x:EvCostInput={...c,tariff:'additional-time',billedTime:.5,timeUnit:'h',timeRate:3000,rateUnit:'h'};expect(cost(x).timeCost).toBe(1500);
  expect(cost({...x,tariff:'time-only',energyRate:'invalid'})).toMatchObject({energyCost:0,timeCost:1500,total:1500});
  expect(cost({...c,billingBoundary:'DC meter'}).billedKwh).toBe(40);expect(cost({...c,mode:'soc',battery,efficiencyPercent:100,billingBoundary:'DC meter'}).billedKwh).toBe(36);
  expect(evMoney(12000,'KRW')).toContain('12,000');expect(evMoney(18,'USD')).toBe('$18.00');expect(evMoney(.0000001,'USD')).toContain('e-7');
});
it.each([[7,220,1,31.818181818],[7.2,240,1,30]])('AC single phase %s kW / %s V / PF %s', (value,voltage,powerFactor,expected)=>expect(amps({...a,value,voltage,powerFactor}).currentA).toBeCloseTo(expected,8));
it.each([[11,380,1,16.71277095],[22,400,.95,33.4255419]])('balanced three-phase %s kW / %s VLL / PF %s',(value,voltage,powerFactor,expected)=>expect(amps({...a,circuit:'ac3',value,voltage,powerFactor}).currentA).toBeCloseTo(expected,6));
it('converts output once, leaves known input alone, and reverses current to power',()=>{
  const r=amps({...a,powerBasis:'output',efficiencyPercent:90});expect(r.circuitKw).toBeCloseTo(7.777777778,8);expect(r.currentA).toBeCloseTo(35.353535354,8);expect(r.outputKw).toBeCloseTo(7,12);expect(amps({...a,efficiencyPercent:0}).currentA).toBe(7000/220);
  expect(amps({...a,direction:'power',value:32,voltage:240}).circuitKw).toBe(7.68);
  expect(amps({...a,direction:'power',value:32,voltage:240,powerBasis:'output',efficiencyPercent:90}).outputKw).toBeCloseTo(6.912,12);
});
it.each([[400,375],[800,187.5]])('DC actual voltage %s V, without PF or AC loss',(voltage,expected)=>{
  const i:EvAmperageInput={circuit:'dc',direction:'current',voltage,value:150,powerUnit:'kW'};expect(amps(i)).toMatchObject({currentA:expected,circuitKw:150,powerFactor:null,efficiency:null});expect(amps({...i,direction:'power',value:expected}).circuitKw).toBe(150);
});
it.each(['',' ','-1','NaN','Infinity','1,000','0x10','1_000','1e309','1e-400','5e-324'])('rejects malformed, negative and out-of-range values %j',value=>{
  expect(()=>time({...t,capacity:value})).toThrow();expect(()=>cost({...c,billedEnergy:value})).toThrow();expect(()=>amps({...a,value})).toThrow();
});
it('rejects invalid denominators, SOC, percentages and fractional/unsafe sessions',()=>{
  for(const i of [{capacity:0},{chargerPower:0},{vehiclePower:0},{efficiencyPercent:0},{efficiencyPercent:101},{startPercent:101},{targetPercent:19}])expect(()=>time({...t,...i})).toThrow();
  for(const i of [{voltage:0},{powerFactor:0},{powerFactor:1.01},{powerBasis:'output' as const,efficiencyPercent:0}])expect(()=>amps({...a,...i})).toThrow();
  for(const n of [-1,.5,'9007199254740992'])expect(()=>cost({...c,monthlySessions:n})).toThrow();
  expect(amps({...a,value:0}).currentA).toBe(0);expect(amps({...a,direction:'power',value:0}).circuitKw).toBe(0);
});
it('checks intermediate overflow and underflow instead of returning Infinity or false zero',()=>{
  expect(()=>time({...t,capacity:'1e308'})).toThrow('range');expect(()=>time({...t,chargerPower:'1e-300',efficiencyPercent:'1e-20'})).toThrow('range');
  expect(()=>cost({...c,energyRate:'1e308'})).toThrow('range');expect(()=>cost({...c,billedEnergy:'1e-300',energyRate:'1e-30'})).toThrow('range');
  expect(()=>amps({...a,value:'1e308'})).toThrow('range');expect(()=>amps({...a,voltage:'1e308',value:'1e-300'})).toThrow('range');
  expect(()=>time({...t,targetPercent:'1e-305',startPercent:0,capacity:'1e-100'})).toThrow('range');
});
