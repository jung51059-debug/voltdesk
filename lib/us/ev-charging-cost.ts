import { finiteInput } from '@/lib/us/wire-size-by-drop';

export type EvChargingInput = {
  batteryKwh: string;
  currentSoc: string;
  targetSoc: string;
  chargingEfficiency: string;
  electricityRateUsd: string;
  chargerInputKw: string;
  sessionsPerMonth: string;
  sessionFeeUsd: string;
};

export type EvChargingResult = {
  batteryEnergyKwh: number;
  gridEnergyKwh: number;
  chargingCostUsd: number;
  estimatedHours?: number;
  monthlyGridKwh?: number;
  monthlyCostUsd?: number;
};

export const evChargingDefaults = (): EvChargingInput => ({
  batteryKwh: '75',
  currentSoc: '20',
  targetSoc: '80',
  chargingEfficiency: '90',
  electricityRateUsd: '0.16',
  chargerInputKw: '7.2',
  sessionsPerMonth: '',
  sessionFeeUsd: '',
});

export function calculateEvChargingCost(input: EvChargingInput): EvChargingResult {
  const capacity = finiteInput(input.batteryKwh, 'usable battery capacity', Number.MIN_VALUE);
  const soc0 = finiteInput(input.currentSoc, 'current state of charge', 0, 100);
  const soc1 = finiteInput(input.targetSoc, 'target state of charge', 0, 100);
  if (soc1 < soc0) throw new RangeError('Target state of charge must be at least the current state of charge.');
  const effPct = finiteInput(input.chargingEfficiency, 'charging efficiency', Number.MIN_VALUE, 100);
  const eff = effPct / 100;
  if (eff <= 0) throw new RangeError('Charging efficiency must be greater than 0.');
  const rate = finiteInput(input.electricityRateUsd, 'electricity rate', 0);

  const batteryEnergyKwh = capacity * ((soc1 - soc0) / 100);
  const gridEnergyKwh = soc1 === soc0 ? 0 : batteryEnergyKwh / eff;
  const chargingCostUsd = gridEnergyKwh * rate;

  const result: EvChargingResult = { batteryEnergyKwh, gridEnergyKwh, chargingCostUsd };

  if (input.chargerInputKw.trim()) {
    const chargerKw = finiteInput(input.chargerInputKw, 'charger AC input power', Number.MIN_VALUE);
    result.estimatedHours = soc1 === soc0 ? 0 : gridEnergyKwh / chargerKw;
  }

  if (input.sessionsPerMonth.trim()) {
    const sessions = finiteInput(input.sessionsPerMonth, 'sessions per month', 0, 1e6);
    if (!Number.isInteger(sessions)) throw new RangeError('Sessions per month must be a whole number.');
    result.monthlyGridKwh = gridEnergyKwh * sessions;
    const fee = input.sessionFeeUsd.trim() ? finiteInput(input.sessionFeeUsd, 'session fee', 0) : 0;
    result.monthlyCostUsd = result.monthlyGridKwh * rate + sessions * fee;
  }

  if (Object.values(result).some((v) => typeof v === 'number' && !Number.isFinite(v))) {
    throw new RangeError('Result exceeds the finite numerical range.');
  }
  return result;
}