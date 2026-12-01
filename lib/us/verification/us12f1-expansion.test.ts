import { describe, expect, it } from 'vitest';
import { calculateSolarPanel, solarPanelDefaults } from '@/lib/us/solar-panel-calculator';
import { calculateEvChargingCost, evChargingDefaults } from '@/lib/us/ev-charging-cost';
import { calculateElectricalLoad, electricalLoadDefaults } from '@/lib/us/electrical-load-estimator';
import { convertWire } from '@/lib/us/new-tools';
import { isUsPublicPath, usAccessDecision } from '@/lib/us/release-gate';
import { INTERNAL_US_CALCULATORS } from '@/lib/us/internal-calculators';

/** Independent closure — not copied from engine output. */
const SOLAR_INDEPENDENT = {
  requiredSystemKw: 7.5,
  requiredPanels: 19,
  installedKw: 7.6,
  expectedDailyKwh: 30.4,
  expectedAnnualKwh: 11096,
};
const EV_INDEPENDENT = {
  batteryEnergyKwh: 45,
  gridEnergyKwh: 50,
  chargingCostUsd: 8,
  estimatedHours: 50 / 7.2,
};
const LOAD_INDEPENDENT = {
  connectedKw: 4,
  demandKw: 3.2,
  connectedCurrentA: 16.666667,
  demandCurrentA: 13.333333,
};

describe('US-12F-1 expansion engines', () => {
  it('solar panel size mode matches independent fixture', () => {
    const r = calculateSolarPanel({
      ...solarPanelDefaults(),
      mode: 'size',
      energyBasis: 'daily',
      dailyKwh: '30',
      peakSunHours: '5',
      performanceInput: 'pr',
      performanceRatio: '0.8',
      panelWatts: '400',
    });
    expect(r.requiredSystemKw).toBeCloseTo(SOLAR_INDEPENDENT.requiredSystemKw, 8);
    expect(r.requiredPanels).toBe(SOLAR_INDEPENDENT.requiredPanels);
    expect(r.installedKw).toBeCloseTo(SOLAR_INDEPENDENT.installedKw, 8);
    expect(r.expectedDailyKwh).toBeCloseTo(SOLAR_INDEPENDENT.expectedDailyKwh, 8);
    expect(r.expectedAnnualKwh).toBeCloseTo(SOLAR_INDEPENDENT.expectedAnnualKwh, 6);
  });

  it('EV charging independent fixture', () => {
    const r = calculateEvChargingCost(evChargingDefaults());
    expect(r.batteryEnergyKwh).toBeCloseTo(EV_INDEPENDENT.batteryEnergyKwh, 8);
    expect(r.gridEnergyKwh).toBeCloseTo(EV_INDEPENDENT.gridEnergyKwh, 8);
    expect(r.chargingCostUsd).toBeCloseTo(EV_INDEPENDENT.chargingCostUsd, 8);
    expect(r.estimatedHours).toBeCloseTo(EV_INDEPENDENT.estimatedHours, 8);
  });

  it('equal SOC allows zero energy', () => {
    const r = calculateEvChargingCost({ ...evChargingDefaults(), currentSoc: '50', targetSoc: '50' });
    expect(r.batteryEnergyKwh).toBe(0);
    expect(r.gridEnergyKwh).toBe(0);
    expect(r.chargingCostUsd).toBe(0);
  });

  it('electrical load independent fixture', () => {
    const r = calculateElectricalLoad(electricalLoadDefaults());
    expect(r.connectedKw).toBeCloseTo(LOAD_INDEPENDENT.connectedKw, 8);
    expect(r.demandKw).toBeCloseTo(LOAD_INDEPENDENT.demandKw, 8);
    expect(r.connectedCurrentA).toBeCloseTo(LOAD_INDEPENDENT.connectedCurrentA, 6);
    expect(r.demandCurrentA).toBeCloseTo(LOAD_INDEPENDENT.demandCurrentA, 6);
  });

  it('wire-size converter supports AWG 12 and 4/0 (reuse, no duplicate calc)', () => {
    const twelve = convertWire('12', 'AWG');
    expect(twelve.areaMm2).toBeGreaterThan(0);
    const fourO = convertWire('4/0', 'AWG');
    expect(fourO.kcmil).toBeGreaterThan(twelve.kcmil);
    const mm = convertWire('2.5', 'mm²');
    expect(mm.areaMm2).toBeCloseTo(2.5, 6);
  });

  it('US-12G activated F-1 routes are public-allowlisted', () => {
    for (const t of INTERNAL_US_CALCULATORS) {
      expect(isUsPublicPath(t.href)).toBe(true);
      expect(usAccessDecision(t.href, 'public').allowed).toBe(true);
    }
    expect(usAccessDecision('/us/tools/electrical/short-circuit', 'public').allowed).toBe(false);
  });

  it('rejects invalid solar loss', () => {
    expect(() =>
      calculateSolarPanel({
        ...solarPanelDefaults(),
        performanceInput: 'loss',
        lossPercent: '100',
      }),
    ).toThrow();
  });
});