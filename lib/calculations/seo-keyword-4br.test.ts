import { afterAll, expect, it } from 'vitest';
import fs from 'node:fs';
import { calculateSinglePhaseCurrent, calculateThreePhaseCurrent, calculateLegacySinglePhaseCurrent, calculateLegacyThreePhaseCurrent, calculateContractPowerCurrent } from './engines';
import { buildHandoffHref, parseHandoff } from './handoff';
import { powerBasisHandoff, resolvePowerBasis } from './power-basis';
import { localizeOutcome, localizeCalculationResult } from '@/lib/us/messages-en';
import { formSchemas } from './schemas';
import { usCalculatorDefaults } from '@/lib/us/defaults';
import { localizeFormSchema } from '@/lib/us/schema-en';
const records: object[] = [], physical: object[] = [];
const number = (out: ReturnType<typeof calculateSinglePhaseCurrent>, id: string) => { expect(out.ok).toBe(true); if (!out.ok) throw new Error(JSON.stringify(out)); return Number(String(out.metrics.find(x=>x.id===id)?.value).replaceAll(',','')); };
const cases = ([1,3] as const).flatMap(phase=>(phase===1?[120,220,240]:[208,380,480]).flatMap(voltage=>[1,.85].flatMap(pf=>[1,.92,.8].flatMap(eta=>['electrical-input','mechanical-output'].map(powerBasis=>({phase,voltage,pf,eta,powerBasis}))))));
it.each(cases)('$phase phase $voltage V PF$pf η$eta $powerBasis: independent physical quantities', c=>{
  const input={power:'45',powerUnit:'kW',voltage:String(c.voltage),voltageUnit:'V',pf:String(c.pf),efficiency:String(c.eta),powerBasis:c.powerBasis,powerBasisVersion:'1'};
  const engine=c.phase===1?calculateSinglePhaseCurrent:calculateThreePhaseCurrent,out=engine(input,9),pin=45000/(c.powerBasis==='mechanical-output'?c.eta:1),s=pin/c.pf,i=s/((c.phase===1?1:Math.sqrt(3))*c.voltage);
  expect(number(out,'current')).toBeCloseTo(i,7);expect(number(out,'kw')).toBeCloseTo(pin/1000,7);expect(number(out,'kva')).toBeCloseTo(s/1000,7);
  if(c.powerBasis==='mechanical-output'){expect(number(out,'mechanicalKw')).toBe(45);expect(number(out,'efficiency')).toBe(c.eta);expect(number(out,'kw')).toBeGreaterThanOrEqual(45);}
  const localized=localizeOutcome(out);expect(JSON.stringify(localized)).not.toMatch(/[가-힣]/);if(localized?.ok){expect(localized.metrics.find(m=>m.id==='kw')?.label).toBe('Electrical Input Real Power');expect(localizeCalculationResult(localized)).toEqual(localized);}
  const pinFromMetrics=number(out,'kw')*1000, currentFromMetrics=number(out,'current'), sFromMetrics=number(out,'kva')*1000;
  const powerResidual=pinFromMetrics-(c.phase===1?1:Math.sqrt(3))*c.voltage*currentFromMetrics*c.pf, apparentResidual=pinFromMetrics-sFromMetrics*c.pf;
  expect(Math.abs(powerResidual)).toBeLessThan(1e-4);expect(Math.abs(apparentResidual)).toBeLessThan(1e-4);
  records.push({input,phase:c.phase,expected:{pin,s,i},actual:out});physical.push({phase:c.phase,...input,powerRelationResidual:powerResidual,apparentPowerResidual:apparentResidual,metricPrecision:9,absoluteToleranceWatts:1e-4,pass:true});
});
it.each([1,3] as const)('phase %s legacy, units, metamorphic properties and boundaries', phase=>{
 const engine=phase===1?calculateSinglePhaseCurrent:calculateThreePhaseCurrent,legacy=phase===1?calculateLegacySinglePhaseCurrent:calculateLegacyThreePhaseCurrent;
 const base={power:'45',powerUnit:'kW',voltage:'380',voltageUnit:'V',pf:'.85',efficiency:'1',powerBasis:'electrical-input'};
 expect(number(engine(base,9),'current')).toBe(number(legacy(base,9),'current'));
 const unset={power:'45',voltage:'380',pf:'.85',efficiency:'.92'};expect(engine(unset,9).ok).toBe(false);expect(resolvePowerBasis(unset)).toBe('legacy-unresolved');expect(engine({...unset,efficiency:'1'},9).ok).toBe(true);expect(engine({power:'45',voltage:'380'},9).ok).toBe(true);
 for(const eta of ['0','-1','2','NaN','Infinity','', '.8'])expect(engine({...base,efficiency:eta},9)).toEqual(engine(base,9));
 const mechanical={...base,powerBasis:'mechanical-output'};const a=engine({...mechanical,efficiency:'.92'},9),b=engine({...mechanical,efficiency:'.8'},9);for(const id of ['current','kw','kva'])expect(number(b,id)).toBeGreaterThan(number(a,id));expect(number(a,'mechanicalKw')).toBe(number(b,'mechanicalKw'));
 expect(number(engine({...base,voltage:'760'},9),'current')).toBeCloseTo(number(engine(base,9),'current')/2,7);expect(number(engine({...base,pf:'.5'},9),'current')).toBeGreaterThan(number(engine(base,9),'current'));
 expect(engine({...base,power:'45000',powerUnit:'W',voltage:'.38',voltageUnit:'kV'},9)).toEqual(engine(base,9));
 for(const powerBasis of ['electrical-input','mechanical-output']){
  const input={...base,powerBasis};expect(number(engine({...input,power:'0'},9),'current')).toBe(0);
  for(const [key,values] of Object.entries({power:['-1','','   ','NaN','Infinity','1e-400'],voltage:['0','-1','','NaN','Infinity'],pf:['0','-1','2','NaN','Infinity']}))for(const value of values)expect(engine({...input,[key]:value},9).ok,key+value).toBe(false);
  if(powerBasis==='mechanical-output')for(const efficiency of ['0','-1','2','','NaN','Infinity'])expect(engine({...input,efficiency},9).ok).toBe(false);
  expect(engine({...input,power:'1e308',voltage:'1e-300',efficiency:'.8'},9).ok).toBe(false);expect(engine({...input,power:'1e-300',voltage:'1e308'},9).ok).toBe(false);
  const huge=engine({...input,power:'1e305',voltage:'1e308',powerUnit:'W'},9);expect(huge.ok).toBe(true);expect(JSON.stringify(huge)).not.toMatch(/Infinity|NaN/);
 }
 const href=buildHandoffHref('/tools/electrical/single-phase-current',powerBasisHandoff({...mechanical,efficiency:'.92'}));const parsed=parseHandoff(new URL(href,'https://test.local').searchParams);expect(parsed.powerBasisVersion).toBe('1');expect(engine(parsed,9)).toEqual(engine({...mechanical,efficiency:'.92',powerBasisVersion:'1'},9));
 expect(calculateContractPowerCurrent({...base,phase:String(phase),efficiency:'.92'},9).ok).toBe(true);
});
it('preserves KR/US voltage defaults and applies the same versioned basis schema',()=>{
 for(const slug of ['single-phase-current','three-phase-current']){const schema=formSchemas[slug];expect(schema.defaults.powerBasis).toBe('electrical-input');expect(schema.defaults.powerBasisVersion).toBe('1');expect(schema.defaults.voltage).toBe(slug==='single-phase-current'?'220':'380');expect(usCalculatorDefaults(slug,schema.defaults).voltage).toBe(slug==='single-phase-current'?'120':'208');const en=localizeFormSchema(slug,schema);expect(en.fields.find(f=>f.id==='powerBasis')?.options?.map(x=>x.label)).toEqual(['Choose the power basis','Electrical Input Power','Mechanical Output Power']);expect(schema.fields.find(f=>f.id==='efficiency')?.visibleWhen).toEqual({field:'powerBasis',values:['mechanical-output']});}
});
afterAll(()=>{const dir='docs/seo-research/2026-12-14/phase-4br/';fs.writeFileSync(dir+'NUMERIC-REGRESSION-RESULTS.json',JSON.stringify({status:'CORRECTED',records},null,2));fs.writeFileSync(dir+'PHYSICAL-CONSISTENCY-TESTS.json',JSON.stringify({status:'PASS',physical},null,2));});
