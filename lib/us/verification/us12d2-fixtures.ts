/** Independent algebraic expectations: never import a production calculator here. */
const area12 = Math.PI / 4 * (0.127 * 92 ** (24 / 39)) ** 2;
const d1 = 2 * 20 * (0.01 * 0.9 + 0.002 * Math.sqrt(0.19));
const d2 = 2 * 10 * (0.01 * 0.9 + 0.002 * Math.sqrt(0.19));
const impedance = { 'Effective resistance': 0.01, 'Effective reactance': 0.002, 'Impedance magnitude': Math.sqrt(0.01 ** 2 + 0.002 ** 2) };
const ztr = 0.0575 * 480 ** 2 / 750000;
const totalR = ztr / Math.sqrt(65) + 0.01 + 0.012;
const totalX = ztr * 8 / Math.sqrt(65) + 0.04 + 0.006;
export const US12D2_EXPECTED: Record<string, Record<string, number>> = {
  'cable-resistance': { Resistance: 0.01724 * 30.48 / area12, 'Nominal area': area12 },
  'cable-impedance': impedance,
  'cable-parallel': { ...impedance, 'Current per identical conductor': 20 },
  'voltage-drop': { ...impedance, 'Voltage drop': d1, 'Voltage drop percent': d1 / 120 * 100, 'Receiving-end voltage estimate': 120 - d1, 'Conductor power loss': 8 },
  'path-voltage-drop': { ...impedance, 'Segment 1 drop': d1, 'Segment 1 loss': 8, 'Segment 2 drop': d2, 'Segment 2 loss': 2, 'Voltage drop': d1 + d2, 'Voltage drop percent': (d1 + d2) / 120 * 100, 'Receiving-end voltage estimate': 120 - d1 - d2, 'Conductor power loss': 10 },
  'ups-capacity': { 'Design real power': 40, 'Design load apparent power': 50, 'Required UPS apparent rating': 50 },
  'ups-backup-time': { 'Estimated runtime': 288, 'Estimated runtime hours': 4.8, 'Usable AC energy': 4.8, 'Nominal bank energy': 4800 },
  'battery-capacity': { 'Required nominal bank capacity': 1000 / 48, 'Required nominal energy': 1, 'Target runtime': 1 },
  'transformer-sizing': { 'Demand-based capacity': 125, 'Electrical demand apparent power': 125, 'Separate voltage-current capacity': Math.sqrt(3) * 480 * 100 / 1000 },
  'transformer-impedance': { 'Selected-side base impedance': 480 ** 2 / 750000, 'Selected-side impedance magnitude': ztr, 'Percent impedance': 5.75, 'Other-side impedance magnitude': ztr * (12470 / 480) ** 2 },
  'motor-starting': { 'Estimated starting line current': 360, 'Nameplate running line current': 60 },
  'short-circuit': { 'Symmetrical RMS fault current': Math.round(480 / Math.sqrt(3) / Math.sqrt(totalR ** 2 + totalX ** 2)), 'Total series resistance': totalR, 'Total series reactance': totalX, 'Total impedance magnitude': Math.sqrt(totalR ** 2 + totalX ** 2) },
};
