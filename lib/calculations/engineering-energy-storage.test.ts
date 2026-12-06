import {describe,it,expect} from 'vitest';
import {calculateEss,calculateRte,calculateCRate,convertStorage,storageNumber,type EssInput,type RteInput,type CRateInput} from './engineering-energy-storage';
const ess:EssInput={power:100,powerUnit:'kW',time:4,timeUnit:'h',dodPercent:80,dischargePercent:95,boundary:'AC load'};
const rte:RteInput={mode:'measured',input:{value:500,unit:'kWh'},output:{value:450,unit:'kWh'},socConfirmed:true,cycleConfirmed:true,boundary:'AC-to-AC'};
const crate:CRateInput={mode:'rate',capacity:100,capacityUnit:'Ah',current:50,currentUnit:'A',direction:'discharge'};
describe('independent ESS energy accounting',()=>{
  it('100 kW for 4 h at 80% DoD and 95% discharge',()=>{const r=calculateEss(ess);expect(r.loadKwh).toBe(400);expect(r.baseNominalKwh).toBeCloseTo(526.3157894736842,10);expect(r.designNominalKwh).toBe(r.baseNominalKwh);expect(r.deliverableKwh).toBeCloseTo(400,10);expect(r.loadPathLossKwh).toBeCloseTo(21.05263157894737,10);});
  it('20% margin and 80% EOL retention are applied once',()=>{const r=calculateEss({...ess,marginPercent:20,sohPercent:80});expect(r.designNominalKwh).toBeCloseTo(789.4736842105264,10);expect(r.baseNominalKwh).toBeCloseTo(526.3157894736842,10);expect(r.deliverableKwh).toBeCloseTo(480,10);});
  it('10 kW / 2 h / 400 V and alternate W/min units',()=>{const a=calculateEss({...ess,power:10,time:2,dischargePercent:90,voltage:400});const b=calculateEss({...ess,power:10000,powerUnit:'W',time:120,timeUnit:'min',dischargePercent:90,voltage:400});expect(a.loadKwh).toBe(20);expect(a.designNominalKwh).toBeCloseTo(27.77777777777778,11);expect(a.nominalAh).toBeCloseTo(69.44444444444444,10);expect(b).toEqual(a);});
  it('MW and optional voltage, DC boundary',()=>{const r=calculateEss({...ess,power:.1,powerUnit:'MW',boundary:'DC load'});expect(r.loadKwh).toBe(400);expect(r.nominalAh).toBeNull();expect(r.boundary).toBe('DC load');});
  for(const patch of [{power:0},{time:0},{dodPercent:0},{dodPercent:101},{dischargePercent:0},{dischargePercent:101},{sohPercent:0},{sohPercent:101},{marginPercent:-1},{voltage:0},{power:''},{sohPercent:''}])it(`rejects ESS ${JSON.stringify(patch)}`,()=>expect(()=>calculateEss({...ess,...patch})).toThrow());
});
describe('round trip measured versus predicted',()=>{
  it('500 in, 450 out',()=>{const r=calculateRte(rte);expect(r.rtePercent).toBe(90);expect(r.lossKwh).toBe(50);expect(r.lossPercent).toBe(10);expect(r.prediction).toBe(false);});
  it('1 MWh in, 850 kWh out',()=>{const r=calculateRte({...rte,input:{value:1,unit:'MWh'},output:{value:850000,unit:'Wh'}});expect(r.rtePercent).toBe(85);expect(r.lossKwh).toBe(150);});
  it('predict required input for 400 kWh at 90%',()=>{const r=calculateRte({mode:'input',output:{value:400,unit:'kWh'},efficiencyPercent:90,boundary:'DC-to-DC'});expect(r.inputKwh).toBeCloseTo(444.44444444444446,10);expect(r.lossKwh).toBeCloseTo(44.44444444444446,10);expect(r.prediction).toBe(true);expect(r.boundary).toBe('DC-to-DC');});
  it('predict output, and ideal 100%',()=>{expect(calculateRte({mode:'output',input:{value:500,unit:'kWh'},efficiencyPercent:90,boundary:'AC-to-AC'}).outputKwh).toBe(450);expect(calculateRte({...rte,output:{value:500,unit:'kWh'}}).lossKwh).toBe(0);});
  it('105% is flagged, not normal efficiency or negative normal loss',()=>{const r=calculateRte({...rte,input:{value:100,unit:'kWh'},output:{value:105,unit:'kWh'}});expect(r.rtePercent).toBe(105);expect(r.anomalous).toBe(true);expect(r.signedBalanceKwh).toBe(-5);expect(r.lossKwh).toBeNull();expect(r.lossPercent).toBeNull();});
  it('measured zero output is valid',()=>{const r=calculateRte({...rte,output:{value:0,unit:'kWh'}});expect(r.rtePercent).toBe(0);expect(r.lossPercent).toBe(100);});
  for(const patch of [{socConfirmed:false},{cycleConfirmed:false},{input:{value:0,unit:'kWh' as const}},{output:{value:-1,unit:'kWh' as const}}])it(`rejects measurement ${JSON.stringify(patch)}`,()=>expect(()=>calculateRte({...rte,...patch})).toThrow());
  for(const efficiencyPercent of [0,-1,101,'',Infinity])it(`rejects predictive efficiency ${efficiencyPercent}`,()=>expect(()=>calculateRte({mode:'output',input:{value:1,unit:'kWh'},efficiencyPercent,boundary:'AC-to-AC'})).toThrow());
});
describe('charge and discharge C-rate',()=>{
  it('100 Ah, 50 A gives 0.5 C and ideal 2 h',()=>{const r=calculateCRate(crate);expect(r.rate).toBe(.5);expect(r.fullHours).toBe(2);});
  it('100 Ah at 2 C gives 200 A, 0.5 h, 30 min',()=>{const r=calculateCRate({mode:'current',capacity:100,capacityUnit:'Ah',rate:2,direction:'charge'});expect(r.currentA).toBe(200);expect(r.fullHours).toBe(.5);expect(r.fullMinutes).toBe(30);});
  it('5000 mAh, 2500 mA gives 0.5 C',()=>{const r=calculateCRate({...crate,capacity:5000,capacityUnit:'mAh',current:2500,currentUnit:'mA'});expect(r.rate).toBe(.5);expect(r.fullHours).toBe(2);});
  it('100 A / 0.5 C = 200 Ah',()=>expect(calculateCRate({mode:'capacity',current:100,currentUnit:'A',rate:.5,direction:'discharge'}).capacityAh).toBe(200));
  it('20–80% SOC and nominal 48 V',()=>{const r=calculateCRate({...crate,soc:{lowPercent:20,highPercent:80},voltage:48});expect(r.socFraction).toBeCloseTo(.6,12);expect(r.socHours).toBeCloseTo(1.2,12);expect(r.socMinutes).toBeCloseTo(72,10);expect(r.nominalKwh).toBe(4.8);expect(r.nominalKw).toBe(2.4);});
  it('zero current or target rate has no finite time, never Infinity',()=>{for(const r of [calculateCRate({...crate,current:0}),calculateCRate({mode:'current',capacity:100,capacityUnit:'Ah',rate:0,direction:'charge'})]){expect(r.idle).toBe(true);expect(r.rate).toBe(0);expect(r.fullHours).toBeNull();expect(r.socHours).toBeNull();}});
  for(const soc of [{lowPercent:20,highPercent:20},{lowPercent:80,highPercent:20},{lowPercent:-1,highPercent:80},{lowPercent:0,highPercent:101}])it(`rejects SOC ${JSON.stringify(soc)}`,()=>expect(()=>calculateCRate({...crate,soc})).toThrow());
  it('inverse capacity requires positive current and rate',()=>{for(const [current,rate] of [[0,.5],[100,0]])expect(()=>calculateCRate({mode:'capacity',current,currentUnit:'A',rate,direction:'charge'})).toThrow();});
  for(const patch of [{capacity:0},{current:-1},{voltage:0},{voltage:''}])it(`rejects C-rate ${JSON.stringify(patch)}`,()=>expect(()=>calculateCRate({...crate,...patch})).toThrow());
});
describe('strict numbers and dimensional conversion',()=>{
  for(const value of ['', ' ', 'NaN','Infinity','-1','0x10','1x','1,000','1e999','1e-999','1e-320'])it(`rejects ${JSON.stringify(value)}`,()=>expect(()=>storageNumber(value)).toThrow());
  for(const [kind,units] of Object.entries({power:['W','kW','MW'],energy:['Wh','kWh','MWh'],time:['min','h'],capacity:['mAh','Ah'],current:['mA','A']}) as [Parameters<typeof convertStorage>[3],string[]][])for(const from of units)for(const to of units)it(`${kind} ${from}/${to} round trip`,()=>expect(convertStorage(convertStorage(12.345,from,to,kind),to,from,kind)).toBeCloseTo(12.345,10));
  it('rejects dimension mismatch',()=>expect(()=>convertStorage(1,'Ah','kWh','energy')).toThrow());
  it('retains small normal numbers',()=>expect(calculateEss({...ess,power:'1e-20'}).loadKwh).toBe(4e-20));
  it('rejects intermediate overflow and underflow',()=>{expect(()=>calculateEss({...ess,power:'1e308',powerUnit:'MW'})).toThrow();expect(()=>calculateEss({...ess,power:'1e-200',time:'1e-200'})).toThrow();expect(()=>calculateCRate({...crate,current:'1e-300',capacity:'1e100'})).toThrow();});
});
