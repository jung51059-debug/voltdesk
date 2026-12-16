import { engines } from '@/lib/calculations/engines';
import { runUsGeneratorLoadTest } from '@/lib/us/us-generator-load-test';
import type { CalculationOutcome, EngineeringWarning } from '@/lib/types';
import { convertRealPower, convertEnergy, convertFlow, type RealPowerUnit, type EnergyUnit, type FlowUnit } from './units';

export type UsField = {id:string;label:string;value:string;unit:string;units?:string[];min?:number;max?:number;integer?:boolean;kind?:'power'|'energy'|'flow'};
export type UsMetric = {id:string;label:string;unit:string};
export type GroupBTool = {
  slug:string;title:string;domain:'electrical'|'facility';fields:UsField[];fixed:Record<string,string>;
  metrics:UsMetric[];formula:string;overview:string;limitations:string;application:string;
  expected:number;checkMetric:string;sourceUrl:string;sourceStatus:'pending'|'verified';
};
const f=(id:string,label:string,value:number,unit:string,min=0,max=1e12):UsField=>({id,label,value:String(value),unit,min,max});
const p=(id:string,label:string,value:number,unit:RealPowerUnit='kW'):UsField=>({...f(id,label,value,unit),units:['hp','kW','W','MW'],kind:'power'});
const e=(id:string,label:string,value:number):UsField=>({...f(id,label,value,'kWh'),units:['kWh','MWh','Wh'],kind:'energy'});
const fraction=(id:string,label:string,value:number):UsField=>f(id,label,value,'fraction',0.000001,1);
const m=(id:string,label:string,unit:string):UsMetric=>({id,label,unit});
const sourceUrl='https://openstax.org/books/university-physics-volume-2/pages/15-4-power-in-an-ac-circuit';
const spec=(v:Omit<GroupBTool,'sourceStatus'|'sourceUrl'>):GroupBTool=>({...v,sourceStatus:'pending',sourceUrl});

export const GROUP_B_TOOLS:GroupBTool[]=[
  spec({slug:'motor-current',title:'Motor Running Current Calculator',domain:'electrical',
    fields:[p('power','Mechanical shaft output',50,'hp'),f('voltage','Load line-to-line voltage',480,'V',1),fraction('pf','Running power factor',0.85),fraction('efficiency','Motor efficiency',0.92)],fixed:{phase:'3',powerUnit:'kW',voltageUnit:'V'},
    metrics:[m('flc','Estimated running current','A'),m('pin','Electrical input power','kW'),m('kva','Apparent input power','kVA')],formula:'I = Pshaft/(√3 VLL PF η)',expected:50*745.6998715822702/(Math.sqrt(3)*480*0.85*0.92),checkMetric:'flc',
    overview:'Estimate balanced three-phase motor current from shaft power, line-to-line voltage, running power factor and efficiency. Mechanical hp converts to watts before the shared current engine runs.',
    limitations:'This is running current, not locked-rotor current or a nameplate FLA table. Starting current, conductor ampacity, breaker selection, duty, altitude, cooling and overload protection require separate manufacturer and code review.',application:'Compare a pump or fan nameplate with a steady-state electrical power estimate.'}),
  spec({slug:'motor-starting',title:'Motor Starting Current Calculator',domain:'electrical',fields:[f('flc','Nameplate running current',60,'A',0.000001),f('multiplier','User supplied starting multiplier',6,'× FLC',0.000001)],fixed:{flcMode:'known',method:'dol'},metrics:[m('istart','Estimated starting current','A'),m('flc','Running current','A')],formula:'Istart = Irunning × kstart',expected:360,checkMetric:'istart',overview:'Estimate motor starting current using a measured or manufacturer supplied multiplier. The multiplier is a user assumption and is not selected from a regulatory table.',limitations:'Starting method alone does not determine the multiplier. Verify locked-rotor data, starting time, source stiffness and protection curves. This current-only estimate does not calculate terminal voltage sag.',application:'Prepare a starting-current scenario for a generator or drive supplier.'}),
  spec({slug:'transformer-sizing',title:'Transformer Demand Capacity Calculator',domain:'electrical',fields:[p('demandKw','Maximum electrical demand',720),fraction('pf','Demand power factor',0.9),f('designMargin','Design margin',0.1,'fraction',0,10),f('futureMargin','Future growth margin',0.15,'fraction',0,10),f('distLoss','Distribution loss allowance',0.03,'fraction',0,10)],fixed:{mode:'detailed',zPct:'0',vPrimary:'12470',vSecondary:'480'},metrics:[m('need','Required apparent capacity before nameplate selection','kVA'),m('sload','Demand including loss allowance','kVA')],formula:'Sneed = P (1+loss) (1+design) (1+growth)/PF',expected:720*1.03/0.9*1.1*1.15,checkMetric:'need',overview:'Calculate a demand-based transformer kVA requirement with explicit loss and growth assumptions. Capacity is calculated continuously before selecting a manufacturer nameplate rating.',limitations:'No automatic commercial rating or regulatory sizing is offered. Check cooling class, temperature, altitude, harmonic K-factor, impedance, future demand and actual manufacturer offerings.',application:'Document the assumptions behind a transformer request for quotation.'}),
  spec({slug:'soft-starter',title:'Soft Starter Current and Duty Estimate',domain:'electrical',fields:[f('flc','Motor nameplate running current',60,'A',0.000001),f('startMult','Starting current multiplier',3.5,'× FLC',0.000001),f('startSec','Starting duration',8,'s',0.000001),f('startsPerHour','Starts per hour',4,'starts/h',0.000001)],fixed:{},metrics:[m('istart','Starting current setting scenario','A'),m('duty','Relative thermal duty index','relative index')],formula:'Istart = k FLC; relative index = k² (tseconds/3600) startsPerHour',expected:210,checkMetric:'istart',overview:'Calculate a starting-current scenario and a relative repeated-start index from your own nameplate and duty data.',limitations:'The index is a relative comparison, not a manufacturer thermal model. Device heat capacity, bypass arrangement, starts-per-hour rating and ambient temperature govern actual selection.',application:'Compare two starting schedules before checking the device thermal curves.'}),
  spec({slug:'ups-backup-time',title:'UPS Backup Time Calculator',domain:'facility',fields:[f('batteryV','Total DC string voltage',384,'V',0.000001),f('ah','Parallel bank capacity at rated discharge',100,'Ah',0.000001),p('load','Electrical load',20),fraction('efficiency','Inverter efficiency',0.92),fraction('dod','Usable depth of discharge',0.8),fraction('aging','Retained capacity factor',1)],fixed:{mode:'battery',loadUnit:'kW'},metrics:[m('min','Estimated runtime','min'),m('usable','Usable electrical energy','kWh')],formula:'tmin = 60 VDC Ah η DOD aging / Pload,W',expected:60*384*100*0.92*0.8/20000,checkMetric:'min',overview:'Estimate UPS runtime from DC string voltage and Ah using a simple energy balance. Capacity is the bank Ah, not the sum of Ah for series-connected batteries.',limitations:'Peukert behavior, discharge-rate curves, end voltage, temperature and battery management cutoff are not modeled. Use manufacturer runtime curves for acceptance and procurement.',application:'Check whether a runtime estimate is plausible before consulting the battery discharge curves.'}),
  spec({slug:'ups-capacity',title:'UPS Load Capacity Calculator',domain:'facility',fields:[p('loadKw','Connected electrical load',40),fraction('pf','Load power factor',0.9),f('growth','Growth allowance',0.2,'fraction',0,10),fraction('outputPf','UPS rated output kW/kVA',0.9)],fixed:{mode:'basic'},metrics:[m('kva','Required UPS apparent capacity','kVA'),m('kw','Design real power','kW')],formula:'Pdesign=Pload(1+growth); Sneed=max(Pdesign/PFload, Pdesign/PFrated)',expected:48/0.9,checkMetric:'kva',overview:'Check both real-power and apparent-power requirements for a UPS. User supplied growth and output power-factor ratings remain explicit assumptions.',limitations:'This load-capacity mode does not select a battery bank. Check overload duration, crest factor, bypass, redundancy, harmonics, battery charging and manufacturer derating separately.',application:'Compare the kW and kVA ratings on two UPS proposals.'}),
  spec({slug:'battery-capacity',title:'Battery Bank Capacity Calculator',domain:'facility',fields:[p('loadW','AC load',5),f('dcV','DC bank voltage',384,'V',0.000001),f('hours','Required backup time',0.25,'h',0.000001),fraction('etaInv','Inverter efficiency',0.92),fraction('etaBatt','Battery delivery efficiency',0.9),fraction('aging','Retained capacity',0.8),fraction('dod','Depth of discharge',0.8)],fixed:{cellV:'0',moduleAh:'0'},metrics:[m('ah','Required bank capacity','Ah'),m('e','Required nominal stored energy','kWh')],formula:'Ah = Pload,W t/(VDC ηinv ηbattery aging DOD)',expected:5000*0.25/(384*0.92*0.9*0.8*0.8),checkMetric:'ah',overview:'Calculate nominal battery-bank Ah and stored energy from an AC load and a DC voltage. Efficiency, usable depth and aging are supplied individually.',limitations:'Series batteries add voltage rather than Ah. Discharge rate, chemistry, temperature, BMS cutoff, recharge time and end-of-life criteria need manufacturer validation. No battery model is automatically selected.',application:'Prepare an energy-balance requirement for a battery vendor.'}),
  spec({slug:'generator-load',title:'Generator Loading Calculator',domain:'facility',fields:[p('ratedKw','Applicable nameplate real-power rating',500),p('loadKw','Measured real load',320),fraction('pf','Nameplate kW/kVA ratio',0.8)],fixed:{ratedMode:'kw',ratingType:'prime'},metrics:[m('ratio','Load relative to entered rating','%'),m('spare','Arithmetic real-power headroom','kW'),m('kva','Rating converted using supplied power factor','kVA')],formula:'Loading = Pload/Prated × 100; headroom=Prated−Pload',expected:64,checkMetric:'ratio',overview:'Compare a measured real-power load with the applicable generator nameplate kW rating. Choose the correct prime or standby rating before entering the value.',limitations:'Arithmetic headroom does not establish motor-starting capability or allowable continuous duty. Low-load operation, wet stacking, ambient conditions, altitude and manufacturer operating limits still apply.',application:'Summarize a generator load-bank observation against the selected duty rating.'}),
  spec({slug:'generator-fuel',title:'Generator Fuel Consumption Calculator',domain:'facility',fields:[p('loadKw','Average real load',320),f('hours','Operating duration',8,'h',0.000001),{...f('lPerHour','Manufacturer fuel rate at this load',24,'US gal/h',0.000001),kind:'flow',units:['US gal/h','L/h']}],fixed:{mode:'datasheet'},metrics:[m('total','Estimated fuel volume','L'),m('lph','Fuel rate','L/h')],formula:'Vfuel = manufacturer flow rate × operating hours',expected:24*3.785411784*8,checkMetric:'total',overview:'Multiply a manufacturer fuel rate at the actual operating load by operating hours. Select US gallons per hour or liters per hour.',limitations:'Use the rate for this engine, fuel and load. Consumption changes with load, maintenance and ambient conditions. Tank sizing also needs unusable fuel, reserve, spill control and applicable project requirements.',application:'Estimate fuel for a planned generator exercise using its manufacturer data sheet.'}),
  spec({slug:'monthly-energy',title:'Monthly Energy Comparison Calculator',domain:'facility',fields:[e('energy1','Baseline month energy',12000),f('days1','Baseline observation days',31,'days',1,31),e('energy2','Comparison month energy',15000),f('days2','Comparison observation days',28,'days',1,31)],fixed:{normalize:'yes',price:'0',demand1:'0',demand2:'0'},metrics:[m('delta','Difference after 30-day normalization','kWh'),m('pct','Change from normalized baseline','%'),m('n1','Baseline normalized to 30 days','kWh'),m('n2','Comparison normalized to 30 days','kWh')],formula:'E30 = E/days × 30; Δ=E30,comparison−E30,baseline; change=Δ/E30,baseline ×100',expected:15000/28*30-12000/31*30,checkMetric:'delta',overview:'Compare two electricity-meter periods on a common 30-day basis. Energy units can change without changing the physical amount.',limitations:'Day normalization does not adjust weather, occupancy, production, holidays or reporting boundaries. A zero baseline has no defined percentage change.',application:'Separate a short billing period from an actual change in daily electricity use.'}),
  spec({slug:'yoy-energy',title:'Year-over-Year Energy Comparison',domain:'facility',fields:[e('thisKwh','Current reporting period',14200),e('lastKwh','Comparable prior-year period',12800)],fixed:{thisDemand:'0',lastDemand:'0'},metrics:[m('d','Energy difference','kWh'),m('pct','Change from prior-year period','%')],formula:'ΔE = Ecurrent−Eprevious; percent=ΔE/Eprevious ×100',expected:1400,checkMetric:'d',overview:'Compare electricity use for equivalent reporting periods in consecutive years. Enter the same scope and measurement basis for both periods.',limitations:'Weather, production, occupancy and meter-boundary changes are not normalized. Percentage change is undefined for a zero prior-year baseline.',application:'Document the raw energy change before a weather-normalized performance study.'}),
  spec({slug:'energy-cost',title:'Electricity Cost Calculator',domain:'facility',fields:[e('kwh','Metered energy',15000),p('demandKw','Billed demand scenario',92),f('energyPrice','User energy rate',0.15,'USD/kWh'),f('demandPrice','User demand rate',12,'USD/kW')],fixed:{mode:'bill'},metrics:[m('total','Estimated energy plus demand charges','USD'),m('e','Energy charge estimate','USD'),m('d','Demand charge estimate','USD')],formula:'Cost = energy,kWh × user USD/kWh + demand,kW × user USD/kW',expected:15000*0.15+92*12,checkMetric:'total',overview:'Estimate electricity cost from kWh and your USD/kWh rate, with an optional user-entered demand charge. Utility rates, taxes and fixed fees are not added automatically.',limitations:'This is not a utility bill forecast. Time-of-use periods, ratchets, minimum charges, riders, taxes, power-factor penalties and customer class rules are excluded.',application:'Compare two user-defined price scenarios with the same metered usage.'}),
  spec({slug:'pm-interval',title:'Preventive Maintenance Hour Interval',domain:'facility',fields:[f('runHours','Cumulative hours since the schedule origin',1850,'h'),f('intervalHours','Manufacturer maintenance interval',500,'h',0.000001)],fixed:{},metrics:[m('due','Hours to next scheduled multiple','h'),m('count','Completed interval multiples','intervals')],formula:'Remaining = interval − (runtime mod interval)',expected:150,checkMetric:'due',overview:'Track operating-hour milestones using a manufacturer specified maintenance interval and a known counter origin.',limitations:'This arithmetic schedule is not condition monitoring or a statutory inspection schedule. At an exact multiple, the shared engine reports a full interval to the next multiple; the milestone just reached still requires checking.',application:'Maintain an hour-based service checklist alongside the equipment maintenance manual.'}),
  spec({slug:'phase-unbalance',title:'Voltage Unbalance Calculator',domain:'facility',fields:[f('vr','Voltage AB, RMS line-to-line',480,'V',0.000001),f('vs','Voltage BC, RMS line-to-line',483,'V',0.000001),f('vt','Voltage CA, RMS line-to-line',477,'V',0.000001)],fixed:{unbalanceMethod:'avg-dev',ir:'',is:'',it:'',tolerancePct:''},metrics:[m('vunb','Maximum deviation from average','%'),m('vavg','Average line voltage','V'),m('vdev','Maximum voltage deviation','V')],formula:'Vavg=(VAB+VBC+VCA)/3; unbalance%=100×max|VLL−Vavg|/Vavg',expected:3/480*100,checkMetric:'vunb',overview:'Calculate voltage unbalance percentage from three simultaneous RMS line-to-line measurements using the arithmetic mean deviation method (screening only).',limitations:'Not negative-sequence VUF, not current unbalance, and not a NEMA/IEC/utility pass-fail test. Phase angles and line-neutral readings are out of scope.',application:'Screen three line-line RMS readings from one observation before a phasor or equipment study.'}),
  spec({slug:'generator-load-test',title:'Generator Load Percentage Calculator',domain:'facility',fields:[f('ratedKva','Applicable apparent-power nameplate rating',625,'kVA',0.000001),p('ratedKw','Applicable real-power rating',500),f('voltage','Measured line-to-line RMS voltage',480,'V',0.000001),f('current','Measured balanced line current',420,'A',0),fraction('pf','Measured power factor',0.8),f('hours','Test duration',1,'h',0.000001)],fixed:{phase:'3',meterStart:'',meterEnd:'',frequency:'60'},metrics:[m('s','Measured apparent power estimate','kVA'),m('kvapct','Apparent loading relative to nameplate','%'),m('p','Measured real power estimate','kW'),m('kwpct','Real-power loading relative to rated kW','%')],formula:'S=√3 VLL Iline/1000; P=S×PF; kVA load%=100×S/Srated; kW load%=100×P/Prated (same units only)',expected:Math.sqrt(3)*480*420/1000,checkMetric:'s',overview:'Compute balanced three-phase kVA and kW from RMS line-to-line voltage, line current and power factor, then compare to the nameplate ratings you enter. Not generator sizing.',limitations:'Arithmetic summary only—not NFPA 110 compliance, load-bank acceptance, commissioning approval, emergency power certification, engine thermal limits, transient response, frequency recovery or exhaust limits. Over-100% loading is a math result, not permission to run overloaded.',application:'Document measured electrical loading during a supervised test before a detailed manufacturer review.'}),
  spec({slug:'vfd-sizing',title:'VFD Drive Size Review',domain:'electrical',
    fields:[p('motorKw','Motor electrical input (kW)',30,'kW'),f('motorA','Motor line current if known',60,'A',0),f('voltage','Line-to-line voltage',480,'V',1),fraction('margin','Design margin',0.1),fraction('derate','Manufacturer derating factor',1)],
    fixed:{loadType:'variable',voltageUnit:'V',motorKwUnit:'kW'},
    metrics:[m('s','Recommended drive size (max of paths)','kVA'),m('sp','From motor kW path (not kVA)','kW'),m('si','From current path','kVA')],
    formula:'S_P = P×(1+m)/k;  S_I = √3 V I (1+m) / 1000 / k;  pick max',
    expected:Math.max(30*1.1,Math.sqrt(3)*480*60*1.1/1000),checkMetric:'s',
    overview:'Review variable-frequency drive sizing from motor kW and/or line current, margin and a user-supplied derating factor. Apparent power from the current path uses √3 V_ll I; the kW path is a separate heuristic without an implicit power factor.',
    limitations:'Not an EMC, cable, braking, harmonic or duty-class study. Manufacturer overload duty and kW-rated drives may differ from this kVA review. Korean engine formulas are unchanged; US labels separate kW-path and kVA-path results.',
    application:'Compare nameplate motor data with a drive supplier checklist.'}),
  spec({slug:'generator-sizing',title:'Generator Sizing Review',domain:'facility',
    fields:[p('staticKw','Continuous static load',120),p('motorKw','Motor shaft load total',55),p('upsKw','UPS real load',40),p('nonlinKw','Other non-linear load',15),fraction('pf','Load power factor',0.8),fraction('diversity','Diversity factor',0.85),fraction('margin','Design margin',0.15),f('motorStartK','Motor start multiplier',3,'×',0)],
    fixed:{mode:'detailed',demand:'1',ratedKw:'',largestMotorKw:'',startMethod:'dol'},
    metrics:[m('prun','Running real load','kW'),m('pk','Generator size review (kW)','kW'),m('s','Generator size review (kVA)','kVA')],
    formula:'P_run=ΣP×diversity; P_need=(P_run+P_start)×(1+margin); S=P/PF',
    expected:((120+55+40+15)*1*0.85+55*(3-1)*1*0.85)*(1+0.15),checkMetric:'pk',
    overview:'Estimate running and starting-influenced generator kW/kVA using user diversity, start multiplier and margin.',
    limitations:'Motor starting kVA curves are not embedded. Prime vs standby duty and manufacturer overload must be checked separately.',
    application:'Prepare an internal sizing memo before requesting generator quotes.'}),
  spec({slug:'generator-start-vd',title:'Generator Motor Start Voltage Dip',domain:'facility',
    fields:[f('genKva','Generator kVA',500,'kVA',0),fraction('xd','Subtransient reactance (pu)',0.2),f('motorKva','Starting apparent power',180,'kVA',0)],
    fixed:{},
    metrics:[m('dv','Estimated voltage dip','%')],formula:'ΔV% ≈ (X_d × S_motor/S_gen)×100',
    expected:7.2,checkMetric:'dv',
    overview:'Simple impedance ratio estimate of voltage dip when a motor starting kVA is applied to a generator.',
    limitations:'No cable, AVR, transient or frequency response. Not a load-study acceptance test.',
    application:'Screen whether a starting duty is worth a detailed manufacturer study.'}),
  spec({slug:'grounding-rod',title:'Vertical Ground Rod Resistance Estimate',domain:'electrical',
    fields:[f('rho','Soil resistivity',100,'Ω·m',0),f('length','Rod length',2.4384,'m',0),f('diameter','Rod diameter',0.014,'m',0),f('rods','Parallel rods',2,'count',1),f('spaceFactor','User parallel spacing factor',1.2,'factor',0)],
    fixed:{},
    metrics:[m('r','Combined resistance estimate','Ω'),m('r1','Single-rod resistance','Ω')],
    formula:'R = ρ/(2πL) ln(4L/d); parallel: (R1/n)×k',
    expected:((100/(2*Math.PI*2.4384))*Math.log((4*2.4384)/0.014)/2)*1.2,checkMetric:'r',
    overview:'Dwight-style vertical rod formula with a user parallel spacing factor.',
    limitations:'Not IEEE 80 grid design or NEC grounding compliance. Soil layering and connection resistance are ignored.',
    application:'Order-of-magnitude check before field measurement.'}),
];

{
  const phaseUnbalance = GROUP_B_TOOLS.find((t) => t.slug === "phase-unbalance");
  if (phaseUnbalance) {
    phaseUnbalance.sourceUrl =
      "https://www.itl.nist.gov/div898/handbook/eda/section3/eda351.htm";
    phaseUnbalance.sourceStatus = "verified";
  }
  const genLoad = GROUP_B_TOOLS.find((t) => t.slug === "generator-load-test");
  if (genLoad) {
    genLoad.sourceUrl =
      "https://www.energy.gov/sites/default/files/2026-04/DOE-HDBK-1011-92_VOL3.pdf";
    genLoad.sourceStatus = "verified";
  }
}

export function groupBDefaults(spec:GroupBTool) {
  return Object.fromEntries(spec.fields.flatMap(f=>[[f.id,f.value],[`${f.id}Unit`,f.unit]]));
}
export function canonicalGroupBInput(spec:GroupBTool,values:Record<string,string>) {
  const input={...spec.fixed};
  for(const field of spec.fields) {
    const raw=values[field.id]; const value=raw?.trim()===''?NaN:Number(raw);
    if(!Number.isFinite(value)||value<(field.min??0)||value>(field.max??1e12)) throw new RangeError(`Check ${field.label}: enter a finite number from ${field.min??0} to ${field.max??1e12}.`);
    let canonical=value;
    if(field.kind==='power') canonical=convertRealPower(value,values[`${field.id}Unit`] as RealPowerUnit,field.id==='loadW'?'W':'kW');
    if(field.kind==='energy') canonical=convertEnergy(value,values[`${field.id}Unit`] as EnergyUnit,'kWh');
    if(field.kind==='flow') canonical=convertFlow(value,values[`${field.id}Unit`] as FlowUnit,'L/h');
    input[field.id]=String(canonical);
  }
  if(spec.slug==='monthly-energy'&&Number(input.energy1)===0) throw new RangeError('A nonzero baseline is required for percentage comparison.');
  if(spec.slug==='yoy-energy'&&Number(input.lastKwh)===0) throw new RangeError('A nonzero prior-year baseline is required for percentage comparison.');
  if (spec.slug === 'phase-unbalance') {
    const vab = Number(input.vr);
    const vbc = Number(input.vs);
    const vca = Number(input.vt);
    const vAvg = (vab + vbc + vca) / 3;
    if (!Number.isFinite(vAvg) || vAvg <= 0) {
      throw new RangeError('Average line voltage must be a finite positive value. Check all three RMS line-to-line inputs.');
    }
  }
  return input;
}
export function runGroupB(spec:GroupBTool,values:Record<string,string>,precision=4):CalculationOutcome {
  try {
    const input=canonicalGroupBInput(spec,values);
    const engineValues={...spec.fixed,...input,pf:values.pf??'',ratedKw:input.ratedKw??values.ratedKw??'',hours:values.hours??'',meterStart:values.meterStart??'',meterEnd:values.meterEnd??'',frequency:values.frequency??spec.fixed.frequency??''};
    const out=
      spec.slug==='generator-load-test'
        ? runUsGeneratorLoadTest(engineValues,Math.max(precision,6))
        : engines[spec.slug](input,Math.max(precision,6));
    if(!out.ok) return {ok:false,fieldErrors:{},formError:'These values do not satisfy the calculation conditions. Check the inputs and limitations.'};
    const metrics=spec.metrics.flatMap((definition,i)=>{
      const found=out.metrics.find(m=>m.id===definition.id);
      if(!found) return [];
      const value=Number(String(found.value).replace(/,/g,''));
      if(!Number.isFinite(value)) throw new RangeError('The result is outside the numerical range.');
      let unit=definition.unit;
      if(spec.slug==='vfd-sizing'&&definition.id==='sp') unit='kW';
      return [{id:definition.id,label:definition.label,unit,value:value.toLocaleString('en-US',{maximumFractionDigits:precision}),primary:i===0}];
    });
    if(!metrics.length) throw new RangeError('No supported physical result was produced.');
    const warnings:EngineeringWarning[]=[{level:'warning',title:'Model limits and manufacturer review',message:spec.limitations}];
    return {ok:true,metrics,inputSummary:spec.fields.map(f=>({label:f.label,value:`${values[f.id]} ${values[`${f.id}Unit`]}`})),formulaUsed:spec.formula,interpretation:spec.overview,warnings};
  }catch(error){return {ok:false,fieldErrors:{},formError:error instanceof Error?error.message:'Check your inputs.'};}
}
