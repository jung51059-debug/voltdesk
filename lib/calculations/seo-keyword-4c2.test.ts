import { afterAll, expect, it } from 'vitest';
import fs from 'node:fs';
import { calculateEstimatedEnergyCost as before } from '../../artifacts/seo-phase-4c2/baseline-files/lib/calculations/facility-extra';
import { extraFormSchemas as beforeSchemas } from '../../artifacts/seo-phase-4c2/baseline-files/lib/calculations/schemas-extra';
import { calculateEstimatedEnergyCost } from './estimated-energy-cost';
import { calculateEstimatedEnergyCost as legacyExport } from './facility-extra';
import { energyCostSchema } from './energy-cost-schema';
import { formSchemas } from './schemas';
import { engines } from './engines';
import { previewUsThreePhaseCurrent as beforePreview } from '../../artifacts/seo-phase-4c2/baseline-files/lib/us/home/quick-current';
import { previewUsThreePhaseCurrent } from '@/lib/us/home/quick-current';
import { calculateThreePhaseCurrent } from './current-power';
import { parseHandoff } from './handoff';
const cases: Record<string,string>[]=[{}, {mode:'bill',kwh:'60',energyPrice:'200',demandKw:'0',demandPrice:'0'}, {mode:'bill',energyPrice:'',demandPrice:'5'}, {mode:'operating'}, {mode:'operating',powerKw:'1',hoursPerDay:'2',daysPerMonth:'30',energyPrice:'200'}, {mode:'operating',hoursPerDay:'25'}, {mode:'operating',daysPerMonth:'32'}, {mode:'operating',loadFactor:'2'}, {kwh:''}, {kwh:'-1'}, {kwh:'NaN'}, {kwh:'Infinity'}];const evidence:object[]=[];
it.each(cases.map((input,i)=>({input,i})))('C1 B0 full outcome parity case $i',({input})=>{const values={...beforeSchemas['energy-cost'].defaults,...input};for(const precision of [0,2,6]){const old=before(values,precision),now=calculateEstimatedEnergyCost(values,precision);expect(now).toEqual(old);expect(engines['energy-cost'](values,precision)).toEqual(old);evidence.push({values,precision,outcome:now});}});
it('C1 keeps one canonical schema, engine and exact legacy input renderer',()=>{
 expect(energyCostSchema).toEqual(beforeSchemas['energy-cost']);expect(formSchemas['energy-cost']).toBe(energyCostSchema);expect(legacyExport).toBe(calculateEstimatedEnergyCost);
 const old=fs.readFileSync('artifacts/seo-phase-4c2/baseline-files/components/calculators/calculator-workspace.tsx','utf8'),now=fs.readFileSync('components/calculators/calculation-field.tsx','utf8');const body=old.slice(old.indexOf('function renderField('),old.indexOf('\nexport function CalculatorWorkspace')).trim().replace('function renderField(', 'export function renderCalculationField(');expect(now.trim().endsWith(body)).toBe(true);
});
it.each([{power:'30',voltage:'480',pf:'.9'},{power:'45',voltage:'380',pf:'.85'},{power:'45',voltage:'208',pf:'.85'},{power:'0',voltage:'480',pf:'1'},{power:'NaN',voltage:'480',pf:'1'},{power:'1e10',voltage:'480',pf:'1'},{power:'30',voltage:'0',pf:'1'},{power:'30',voltage:'480',pf:'2'}])('C2 preserves original US preview validation/output: $power/$voltage/$pf',input=>expect(previewUsThreePhaseCurrent(input)).toEqual(beforePreview(input)));
it('C2 uses the identical registered 4BR function and explicitly carries only the supported power basis',()=>{
 expect(engines['three-phase-current']).toBe(calculateThreePhaseCurrent);
 for(const p of ['components/home/quick-current-preview.tsx','components/us/home/us-quick-current.tsx']){
  const source=fs.readFileSync('artifacts/seo-phase-4c2/B2-files/'+p,'utf8'),href=source.match(/href="([^"]*three-phase-current\?[^"]+)"/)![1],input=parseHandoff(new URL(href,'https://test.local').searchParams);
  expect(input).toEqual({powerBasis:'electrical-input',powerBasisVersion:'1'});
  const values={...input,power:'45',voltage:'380',pf:'.85',efficiency:'.92'};
  expect(calculateThreePhaseCurrent(values,9)).toEqual(calculateThreePhaseCurrent({...values,efficiency:'1'},9));
 }
 for(const path of ['components/home/quick-current-preview.tsx','components/us/home/us-quick-current.tsx','lib/us/home/quick-current.ts'])expect(fs.readFileSync(path,'utf8')).toBe(fs.readFileSync('artifacts/seo-phase-4c2/baseline-files/'+path,'utf8'));
 const core=fs.readFileSync('lib/calculations/current-power.ts','utf8');expect(core).toBe(fs.readFileSync('artifacts/seo-phase-4c2/baseline-files/lib/calculations/current-power.ts','utf8'));
});
afterAll(()=>fs.writeFileSync('docs/seo-research/2026-12-14/phase-4c2/C1-RESULT-CONTRACT.json',JSON.stringify(evidence,null,2)));
