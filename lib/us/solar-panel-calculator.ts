import { finiteInput } from '@/lib/us/wire-size-by-drop';

/** Mode A: required size from energy target. Mode B: output from panel count. */
export type SolarPanelInput = {
  mode: 'size' | 'output';
  energyBasis: 'daily' | 'monthly';
  dailyKwh: string;
  monthlyKwh: string;
  daysPerMonth: string;
  panelCount: string;
  peakSunHours: string;
  performanceInput: 'pr' | 'loss';
  performanceRatio: string;
  lossPercent: string;
  panelWatts: string;
  electricityRateUsd: string;
  selfConsumptionPercent: string;
  exportRateUsd: string;
};

export type SolarPanelResult = {
  dailyEnergyKwh: number;
  performanceRatio: number;
  requiredSystemKw?: number;
  requiredPanels?: number;
  installedKw: number;
  expectedDailyKwh: number;
  expectedMonthlyKwh: number;
  expectedAnnualKwh: number;
  estimatedValueUsd?: number;
  monthlyDaysUsed: number;
};

export const solarPanelDefaults = (): SolarPanelInput => ({
  mode: 'size',
  energyBasis: 'daily',
  dailyKwh: '30',
  monthlyKwh: '900',
  daysPerMonth: '30',
  panelCount: '19',
  peakSunHours: '5',
  performanceInput: 'pr',
  performanceRatio: '0.8',
  lossPercent: '20',
  panelWatts: '400',
  electricityRateUsd: '',
  selfConsumptionPercent: '',
  exportRateUsd: '',
});

function resolveDailyEnergy(input: SolarPanelInput): { daily: number; monthDays: number } {
  const monthDays = finiteInput(input.daysPerMonth, 'days per month', 1, 31);
  if (input.energyBasis === 'daily') {
    return { daily: finiteInput(input.dailyKwh, 'daily energy', Number.MIN_VALUE), monthDays };
  }
  const monthly = finiteInput(input.monthlyKwh, 'monthly energy', Number.MIN_VALUE);
  return { daily: monthly / monthDays, monthDays };
}

function resolvePr(input: SolarPanelInput): number {
  if (input.performanceInput === 'pr') {
    const pr = finiteInput(input.performanceRatio, 'performance ratio', Number.MIN_VALUE, 1);
    if (pr <= 0 || pr > 1) throw new RangeError('Performance ratio must be greater than 0 and at most 1.');
    return pr;
  }
  const loss = finiteInput(input.lossPercent, 'system loss percent', 0, 100);
  const pr = 1 - loss / 100;
  if (pr <= 0) throw new RangeError('System loss must be less than 100%.');
  return pr;
}

export function calculateSolarPanel(input: SolarPanelInput): SolarPanelResult {
  const psh = finiteInput(input.peakSunHours, 'peak sun hours', Number.MIN_VALUE);
  const panelW = finiteInput(input.panelWatts, 'panel rated power', Number.MIN_VALUE);
  const pr = resolvePr(input);
  const { daily, monthDays } = resolveDailyEnergy(input);

  let requiredSystemKw: number | undefined;
  let requiredPanels: number | undefined;
  let installedKw: number;

  if (input.mode === 'size') {
    requiredSystemKw = daily / (psh * pr);
    requiredPanels = Math.ceil((requiredSystemKw * 1000) / panelW - 1e-9);
    installedKw = (requiredPanels * panelW) / 1000;
  } else {
    const n = finiteInput(input.panelCount, 'number of panels', 1, 1e6);
    if (!Number.isInteger(n)) throw new RangeError('Panel count must be a whole number.');
    installedKw = (n * panelW) / 1000;
  }

  const expectedDailyKwh = installedKw * psh * pr;
  const expectedAnnualKwh = expectedDailyKwh * 365;
  const expectedMonthlyKwh = expectedDailyKwh * monthDays;

  const result: SolarPanelResult = {
    dailyEnergyKwh: daily,
    performanceRatio: pr,
    requiredSystemKw,
    requiredPanels,
    installedKw,
    expectedDailyKwh,
    expectedMonthlyKwh,
    expectedAnnualKwh,
    monthlyDaysUsed: monthDays,
  };

  if (input.electricityRateUsd.trim()) {
    const rate = finiteInput(input.electricityRateUsd, 'electricity rate', 0);
    const selfPct = input.selfConsumptionPercent.trim()
      ? finiteInput(input.selfConsumptionPercent, 'self-consumption percent', 0, 100)
      : 100;
    const exportRate = input.exportRateUsd.trim()
      ? finiteInput(input.exportRateUsd, 'export rate', 0)
      : rate;
    const selfKwh = expectedDailyKwh * (selfPct / 100);
    const exportKwh = expectedDailyKwh - selfKwh;
    result.estimatedValueUsd = selfKwh * rate + exportKwh * exportRate;
  }

  for (const v of Object.values(result)) {
    if (typeof v === 'number' && !Number.isFinite(v)) throw new RangeError('Result exceeds the finite numerical range.');
  }
  return result;
}