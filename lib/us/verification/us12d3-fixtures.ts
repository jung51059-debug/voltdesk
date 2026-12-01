/** Independent algebra and unit constants; never import production calculators. */
export const WIRE_EXAMPLE_EXPECTED = [
  { label: 'Illustrative A', areaMm2: Math.PI / 4 * (0.127 * 92 ** (24 / 39)) ** 2, resistanceOhm: 0.02, reactanceOhm: 0.002, dropV: 0.8, dropPercent: 2 / 3, receivingV: 119.2, lossW: 16, status: 'TARGET_NOT_MET' },
  { label: 'Illustrative B', areaMm2: Math.PI / 4 * (0.127 * 92 ** (26 / 39)) ** 2, resistanceOhm: 0.01, reactanceOhm: 0.003, dropV: 0.4, dropPercent: 1 / 3, receivingV: 119.6, lossW: 8, status: 'TARGET_MET' },
  { label: 'Illustrative C', areaMm2: Math.PI / 4 * (0.127 * 92 ** (28 / 39)) ** 2, resistanceOhm: 0.03, reactanceOhm: 0.001, dropV: 1.2, dropPercent: 1, receivingV: 118.8, lossW: 24, status: 'TARGET_NOT_MET' },
];
export const PUE_EXAMPLE_EXPECTED = { pue: 1.5, facilityKWh: 1500, itKWh: 1000, nonItKWh: 500, itSharePercent: 200 / 3, nonItSharePercent: 100 / 3 };
export const PUE_SCENARIO_EXPECTED = { ...PUE_EXAMPLE_EXPECTED, targetFacilityKWh: 1300, energySavingsKWh: 200, costSavingsUSD: 20, change: 'savings' };
