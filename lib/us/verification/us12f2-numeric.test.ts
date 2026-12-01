import { describe, expect, it } from 'vitest';
import { calculateSolarPanel, solarPanelDefaults } from '@/lib/us/solar-panel-calculator';
import { calculateEvChargingCost, evChargingDefaults } from '@/lib/us/ev-charging-cost';
import { calculateElectricalLoad, electricalLoadDefaults } from '@/lib/us/electrical-load-estimator';
import { calculateSolarPv } from '@/lib/calculations/site-tools';

describe('US-12F-2 numeric expansion', () => {
  const baseSolar = () =>
    calculateSolarPanel({
      ...solarPanelDefaults(),
      mode: 'size',
      energyBasis: 'daily',
      dailyKwh: '30',
      peakSunHours: '5',
      performanceInput: 'pr',
      performanceRatio: '0.8',
      panelWatts: '400',
    });

  it('solar mode B output', () => {
    const r = calculateSolarPanel({
      ...solarPanelDefaults(),
      mode: 'output',
      panelCount: '19',
      peakSunHours: '5',
      performanceInput: 'pr',
      performanceRatio: '0.8',
      panelWatts: '400',
    });
    expect(r.installedKw).toBeCloseTo(7.6, 8);
    expect(r.expectedDailyKwh).toBeCloseTo(30.4, 8);
  });

  it('solar monthly basis uses stated days', () => {
    const r = calculateSolarPanel({
      ...solarPanelDefaults(),
      mode: 'size',
      energyBasis: 'monthly',
      monthlyKwh: '900',
      daysPerMonth: '30',
      peakSunHours: '5',
      performanceInput: 'pr',
      performanceRatio: '0.8',
      panelWatts: '400',
    });
    expect(r.requiredPanels).toBe(19);
  });

  it('solar loss percent converts to PR without double apply', () => {
    const r = calculateSolarPanel({
      ...solarPanelDefaults(),
      mode: 'size',
      dailyKwh: '30',
      peakSunHours: '5',
      performanceInput: 'loss',
      lossPercent: '20',
      panelWatts: '400',
    });
    expect(r.performanceRatio).toBeCloseTo(0.8, 8);
    expect(r.requiredPanels).toBe(baseSolar().requiredPanels);
  });

  it('KR solar-pv engine unchanged for shared fixture', () => {
    const kr = calculateSolarPv({ mode: 'grid', dailyKwh: '24', psh: '3.8', panelW: '450', efficiency: '0.78' }, 2);
    if (!('metrics' in kr)) throw new Error('expected success outcome');
    const n = kr.metrics.find((m: { id: string }) => m.id === 'n')?.value;
    expect(n).toBe('18');
  });

  it('EV rejects target SOC below current', () => {
    expect(() => calculateEvChargingCost({ ...evChargingDefaults(), currentSoc: '80', targetSoc: '20' })).toThrow();
  });

  it('EV SOC 0 to 100', () => {
    const r = calculateEvChargingCost({
      ...evChargingDefaults(),
      currentSoc: '0',
      targetSoc: '100',
      chargingEfficiency: '100',
    });
    expect(r.batteryEnergyKwh).toBeCloseTo(75, 8);
    expect(r.gridEnergyKwh).toBeCloseTo(75, 8);
  });

  it('load three-phase current', () => {
    const r = calculateElectricalLoad({
      ...electricalLoadDefaults(),
      phase: 'three',
      voltage: '208',
      pf: '0.9',
    });
    expect(r.demandCurrentA).toBeGreaterThan(0);
  });

  it('load rejects empty equipment', () => {
    expect(() =>
      calculateElectricalLoad({
        ...electricalLoadDefaults(),
        rows: [{ label: 'x', quantity: '0', powerW: '0' }],
      }),
    ).toThrow();
  });
});