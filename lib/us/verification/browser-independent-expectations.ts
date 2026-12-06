import { GROUP_A_CLOSURE } from '@/lib/us/verification/group-a-closure';
import { GROUP_B_TOOLS } from '@/lib/us/group-b-tools';
import { GROUP_C_TOOLS } from '@/lib/us/group-c-tools';
import { US_CABLE_TOOLS } from '@/lib/us/cable-tools';
import { CABLE_INDEPENDENT } from '@/lib/us/verification/cable-independent';
import { PUE_EXAMPLE_EXPECTED } from '@/lib/us/verification/us12d3-fixtures';

export type BrowserExpectation = {
  value: number;
  metric: string;
  /** Must not be engine-echo; documents independent derivation path. */
  source: string;
};

/** Independent expected values for Playwright numeric comparison (61 calculators). */
export function buildBrowserIndependentExpectations(): Record<string, BrowserExpectation> {
  const hints: Record<string, BrowserExpectation> = {};

  for (const c of GROUP_A_CLOSURE) {
    hints[c.slug] = { value: c.expected, metric: c.metric, source: 'GROUP_A_CLOSURE' };
  }

  for (const spec of GROUP_B_TOOLS) {
    hints[spec.slug] = { value: spec.expected, metric: spec.checkMetric, source: 'GROUP_B_FORMULA_DEFAULTS' };
  }

  for (const spec of GROUP_C_TOOLS) {
    hints[spec.slug] = { value: spec.expected, metric: spec.checkMetric, source: 'GROUP_C_FORMULA_DEFAULTS' };
  }

  for (const tool of US_CABLE_TOOLS) {
    const ref = CABLE_INDEPENDENT[tool.slug];
    hints[tool.slug] = { value: ref.value, metric: ref.metric, source: 'CABLE_HAND_DERIVED' };
  }

  hints['ohms-law'] = { value: 12*2, metric: 'P', source: 'OHMS_LAW_ALGEBRA' };
  hints['wire-size-converter'] = {
    value: Math.PI/4*(0.127*92**(24/39))**2,
    metric: 'areaMm2',
    source: 'AWG_GEOMETRIC_AREA',
  };
  hints['conduit-fill-physical'] = {
    value: (3.31*3+5.26)/178*100,
    metric: 'percent',
    source: 'AREA_SUM_PERCENT',
  };

  hints['data-center-pue'] = {
    value: PUE_EXAMPLE_EXPECTED.pue,
    metric: 'pue',
    source: 'PUE_SAME_PERIOD_RATIO',
  };
  hints['solar-panel-calculator'] = {
    value: 7.5,
    metric: 'requiredSystemKw',
    source: 'PSH_DAILY_BALANCE',
  };
  hints['ev-charging-cost'] = {
    value: 50,
    metric: 'gridEnergyKwh',
    source: 'SOC_SPAN_GRID_ENERGY',
  };
  hints['electrical-load-estimator'] = {
    value: 3.2,
    metric: 'demandKw',
    source: 'DEMAND_FACTOR_SUM',
  };

  hints['server-rack-power'] = {value:5,metric:'loadKw',source:'SUM_TEN_500_W_DIVIDED_BY_1000'};
  hints['tons-refrigeration-to-kw']={value:351.6852842066667,metric:'thermalKw',source:'100_TIMES_12000_TIMES_IT_BTU_DIVIDED_BY_3600000'};
  hints['chiller-cop']={value:5.024075488666667,metric:'cop',source:'351_6852842066667_DIVIDED_BY_70'};
  hints['chilled-water-flow']={value:75.73016312226,metric:'US GPM',source:'100_DIVIDED_BY_1000_4_186_5_THEN_US_GALLON_CONVERSION'};
  hints['battery-round-trip-efficiency']={value:90,metric:'RTE percent',source:'450_DIVIDED_BY_500_TIMES_100'};
  hints['battery-c-rate']={value:0.5,metric:'C-rate',source:'50_AMPERES_DIVIDED_BY_100_AMPERE_HOURS'};

  hints['ev-charging-time']={value:36/6.3,metric:'Estimated charging time',source:'60_TIMES_0_6_DIVIDED_BY_7_TIMES_0_9'};
  hints['ev-charger-amperage']={value:30,metric:'Calculated current',source:'7200_WATTS_DIVIDED_BY_240_VOLTS'};
  hints['vacuum-pressure-converter']={value:100,metric:'Absolute pressure',source:'100_PASCALS_IDENTITY_WITHOUT_ATMOSPHERIC_REFERENCE'};
  return hints;
}
