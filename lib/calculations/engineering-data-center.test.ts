import {describe,expect,it} from 'vitest';
import {calculatePeriodPue,calculateRackPower,periodPueDefaults,rackPowerDefaults,rackVoltagePresets,dataCenterFormat,type RackPowerInput} from './engineering-data-center';
import {calculateDataCenterPue,pueDefaults} from '@/lib/us/data-center-pue';
const pue=()=>({...periodPueDefaults(),boundary:'data hall',confirmed:true});
describe('Period energy PUE, independent reference examples',()=>{
  it('1500/1000 and mixed units; no engine-derived oracle',()=>{
    expect(calculatePeriodPue(pue())).toMatchObject({pue:1.5,nonItKwh:500});
    expect(calculatePeriodPue(pue()).itSharePercent).toBeCloseTo(66.6666666666667,10);
    expect(calculatePeriodPue({...pue(),facility:'1.5',facilityUnit:'MWh'})).toEqual(calculatePeriodPue(pue()));
  });
  it('allows the ideal PUE=1 boundary',()=>expect(calculatePeriodPue({...pue(),facility:'1000'})).toMatchObject({pue:1,nonItKwh:0,itSharePercent:100}));
  it('target savings and increase have distinct signs',()=>{
    expect(calculatePeriodPue({...pue(),targetPue:'1.3'})).toMatchObject({targetFacilityKwh:1300,changeKwh:200,change:'savings'});
    expect(calculatePeriodPue({...pue(),targetPue:'1.8'})).toMatchObject({targetFacilityKwh:1800,changeKwh:-300,change:'increase'});
    expect(calculatePeriodPue({...pue(),targetPue:'1.5'}).change).toBe('unchanged');
  });
  it.each(['',' ','NaN','Infinity','1e309','1x','0','-1','1e-999'])('rejects invalid IT %s',itValue=>expect(()=>calculatePeriodPue({...pue(),it:itValue})).toThrow());
  it('rejects over-total IT, invalid dates, mismatched declaration and kW',()=>{
    for(const patch of [{it:'1600'},{end:'2025-01-01'},{start:'2025-02-30'},{start:' '},{confirmed:false},{boundary:' '},{targetPue:'.99'},{facility:'1e308',facilityUnit:'MWh' as const}])expect(()=>calculatePeriodPue({...pue(),...patch})).toThrow();
    expect(()=>calculatePeriodPue({...pue(),facilityUnit:'kW' as 'kWh'})).toThrow();
  });
  it('supports small nonzero and large finite energy without display loss',()=>{
    expect(calculatePeriodPue({...pue(),facility:'1.5e-20',it:'1e-20'}).pue).toBeCloseTo(1.5,12);
    expect(calculatePeriodPue({...pue(),facility:'1.5e200',it:'1e200'}).pue).toBeCloseTo(1.5,12);
    expect(dataCenterFormat(1e-20,'KR')).toBe('1.000000e-20');
  });
});
describe('Rack power and A/B model',()=>{
  it('KR 5kW/220V; 80% means 6.25kW',()=>{
    const r=calculateRackPower(rackPowerDefaults('KR'));
    expect(r).toMatchObject({quantity:10,loadKw:5,loadKva:5,capacityKw:6.25,reserveKw:1.25,utilizationPercent:80,normalFeedKw:2.5,failureFeedKw:5});
    expect(r.currentA).toBeCloseTo(22.7272727272727,10);expect(r.capacityA).toBeCloseTo(28.4090909090909,10);
  });
  it('US 5kW/208V independent decimals',()=>{
    const r=calculateRackPower(rackPowerDefaults('US'));expect(r.currentA).toBeCloseTo(24.0384615384615,10);expect(r.capacityA).toBeCloseTo(30.0480769230769,10);
    expect(r.normalFeedA*2).toBeCloseTo(r.failureFeedA!,12);
  });
  it('3phase 12kW/480V/PF.95',()=>{
    const r=calculateRackPower({...rackPowerDefaults('US'),rows:[{name:'',watts:'1000',quantity:'12'}],phase:'three',voltage:'480',pf:'.95'});
    // Hand-derived: 12000/(sqrt(3)*480*.95) = 15.1934281365691 A.
    expect(r.currentA).toBeCloseTo(15.1934281365691,10);
  });
  it('20% margin is 6kW, not the 80%-utilization 6.25kW',()=>{
    const {utilization,...rest}=rackPowerDefaults('KR');void utilization;
    expect(calculateRackPower({...rest,mode:'margin',margin:'20'}).capacityKw).toBe(6);
    expect(()=>calculateRackPower({...rackPowerDefaults('KR'),margin:'20'} as unknown as RackPowerInput)).toThrow();
  });
  it('adds quantities and equipment watts; single feed has no failure scenario',()=>{
    const result=calculateRackPower({...rackPowerDefaults('KR'),feeds:'single',rows:[{name:'private',watts:'500',quantity:'2'},{name:'',watts:'1000',quantity:'1'}]});
    expect(result).toMatchObject({quantity:3,loadKw:2,normalFeedKw:2});
    expect(result).not.toHaveProperty('failureFeedKw');
  });
  it.each(['',' ','NaN','Infinity','1e309','-1','1e-999'])('rejects invalid voltage %s',voltage=>expect(()=>calculateRackPower({...rackPowerDefaults('US'),voltage})).toThrow());
  it('rejects zero-load, fractional quantities, invalid factors and overflow',()=>{
    for(const patch of [{rows:[]},{rows:[{name:'',watts:'0',quantity:'2'}]},{rows:[{name:'',watts:'500',quantity:'.5'}]},{rows:[{name:'',watts:'1e308',quantity:'10'}]},{rows:[{name:'',watts:' ',quantity:'10'}]},{pf:'0'},{pf:'1.1'},{utilization:'0'},{utilization:'101'},{voltage:'1e-320'}])expect(()=>calculateRackPower({...rackPowerDefaults('KR'),...patch} as RackPowerInput)).toThrow();
  });
  it('presets follow phase/region and small finite loads remain nonzero',()=>{
    expect(rackVoltagePresets('KR','single')).toEqual(['220']);expect(rackVoltagePresets('US','three')).toEqual(['208','480']);
    expect(calculateRackPower({...rackPowerDefaults('KR'),rows:[{name:'',watts:'1e-20',quantity:'1'}]}).loadKw).toBeGreaterThan(0);
  });
});
describe('Existing US PUE contract stays intact',()=>{
  it('defaults, mixed units, savings and increase',()=>{
    expect(pueDefaults()).toMatchObject({facility:'1500',it:'1000',scenario:false,constantIt:false,targetPue:'1.3'});
    expect(calculateDataCenterPue(pueDefaults())).toMatchObject({pue:1.5,nonItKWh:500});
    expect(calculateDataCenterPue({...pueDefaults(),facility:'1.5',facilityUnit:'MWh'}).pue).toBe(1.5);
    expect(calculateDataCenterPue({...pueDefaults(),scenario:true,constantIt:true})).toMatchObject({targetFacilityKWh:1300,energySavingsKWh:200,change:'savings'});
    expect(calculateDataCenterPue({...pueDefaults(),scenario:true,constantIt:true,targetPue:'1.8'})).toMatchObject({energySavingsKWh:-300,change:'increase'});
  });
  it('preserves scope/date/number/scenario errors',()=>{
    for(const patch of [{it:'0'},{it:'1600'},{it:' '},{it:'Infinity'},{itStart:'2025-02-01'},{itBoundary:'different'},{scenario:true,constantIt:false},{facilityEnd:'2025-02-30'}])expect(()=>calculateDataCenterPue({...pueDefaults(),...patch})).toThrow(RangeError);
  });
});
