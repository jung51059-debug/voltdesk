import { acVoltageDrop, cableImpedance } from '@/lib/calculations/impedance';
import { calculatePathVoltageDrop } from '@/lib/calculations/path-voltage-drop';
import { engines } from '@/lib/calculations/engines';
import { convertArea, convertLength, convertResistanceDensity, convertRealPower, convertEnergy } from '@/lib/us/units';
import { convertWire } from '@/lib/us/new-tools';

export type ValidationField = { id: string; label: string; value: string; min?: number; max?: number; options?: string[]; unit?: string; units?: string[] };
export type ValidationModel = { slug: string; title: string; fields: ValidationField[]; formula: string; scope: string; limitations: string; sourceUrls: string[] };
export type ValidationResult = { values: Record<string, number>; units: Record<string, string> };
const n = (id: string, label: string, value: number, unit = '', min = 0, max = 1e9): ValidationField => ({ id, label, value: String(value), unit, min, max });
const positive = (id: string, label: string, value: number, unit = '') => n(id, label, value, unit, 1e-6);
const fraction = (id: string, label: string, value = 1) => n(id, label, value, 'fraction', 1e-6, 1);
const choice = (id: string, label: string, value: string, options: string[]): ValidationField => ({ id, label, value, options });
const power = (id: string, label: string, value: number): ValidationField => ({ ...positive(id, label, value, 'kW'), units: ['kW', 'W'] });
const NIST = 'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8';
const DOE = 'https://www.energy.gov/sites/default/files/2026-04/DOE-HDBK-1011-92_VOL3.pdf';
const ENERGY = 'https://openstax.org/books/university-physics-volume-2/pages/9-5-electrical-energy-and-power';
const RESISTANCE = 'https://openstax.org/books/university-physics-volume-2/pages/9-3-resistivity-and-resistance';
const cableFields = (): ValidationField[] => [
  choice('connection', 'Load connection', 'single', ['single', '120V line-neutral', '240V split line-line', 'balanced three-phase']),
  positive('voltage', 'Voltage across load (three-phase: line-to-line)', 120, 'V'),
  n('current', 'Total line current', 20, 'A'),
  { ...positive('length', 'One-way length', 100, 'ft'), units: ['ft', 'kft', 'm', 'km'] },
  { ...positive('r', 'User operating-condition resistance density', 0.1, 'Ω/kft'), units: ['Ω/kft', 'Ω/km'] },
  { ...n('x', 'User operating-condition reactance density', 0.02, 'Ω/kft'), units: ['Ω/kft', 'Ω/km'] },
  fraction('pf', 'Power factor', 0.9), choice('direction', 'Power factor direction', 'lagging', ['lagging', 'leading']),
  n('parallel', 'Identical parallel conductors per phase', 1, 'count', 1, 100),
];
const cableLimits = 'User R/X must match the conductor material (copper or aluminum), arrangement, frequency and operating temperature. No automatic temperature correction, factory material constants, skin/proximity calculation, ampacity or NEC acceptance. Nominal area does not specify insulated outside diameter. Parallel paths must have equal impedance. Split-phase shared-neutral imbalance and branching networks are unsupported.';
const batteryFields = (): ValidationField[] => [positive('batteryV', 'Total bank voltage (series voltages add)', 48, 'V'), fraction('efficiency', 'Inverter efficiency (illustrative input)'), fraction('usable', 'Usable DC energy fraction (all battery delivery losses)'), fraction('aging', 'Retained nominal capacity fraction')];
const batteryLimits = 'Constant electrical load and user energy factors only. Values of 1 are ideal illustration inputs, not recommended battery operating settings. Series batteries add voltage, parallel strings add Ah. Usable fraction includes battery delivery losses once; retained capacity models aging once. No chemistry, temperature, discharge-rate, end-voltage, BMS, recharge, or manufacturer runtime curve. No product or installation suitability guarantee.';
const define = (slug: string, title: string, fields: ValidationField[], formula: string, scope: string, limitations: string, sourceUrls: string[]): ValidationModel => ({ slug, title, fields, formula, scope, limitations, sourceUrls });
export const VALIDATED_CALCULATORS: ValidationModel[] = [
  define('cable-resistance', 'Conductor Resistance — User Resistivity', [
    { ...positive('length', 'One-way length', 100, 'ft'), units: ['ft', 'kft', 'm', 'km'] },
    { ...n('area', 'Nominal conductor size (AWG aught: 0, -1, -2, -3)', 12, 'AWG', -3), units: ['AWG', 'kcmil', 'mm²'] },
    positive('rho', 'User resistivity at the stated temperature', 0.01724, 'Ω·mm²/m'),
    n('temperature', 'Resistivity reference temperature (metadata only)', 20, '°C', -273.15, 1000),
  ], 'R = ρ L/A', 'Uniform conductor DC resistance from user resistivity. The sample resistivity is an illustrative rounded value, not a material lookup.', 'Copper/aluminum require their own justified resistivity at the actual temperature. No temperature extrapolation or fixed −50…250°C validity claim. No AC skin/proximity correction.', [NIST, RESISTANCE]),
  ...['cable-impedance', 'cable-parallel', 'voltage-drop', 'path-voltage-drop'].map(slug => define(slug,
    ({ 'cable-impedance': 'Cable Impedance — User R/X', 'cable-parallel': 'Identical Parallel Conductors', 'voltage-drop': 'Voltage Drop — Balanced Circuit', 'path-voltage-drop': 'Path Voltage Drop — User Segment Currents' } as Record<string, string>)[slug],
    [...cableFields(), ...(slug === 'path-voltage-drop' ? [positive('length2', 'Segment 2 one-way length', 100, 'ft'), n('current2', 'Segment 2 user line current', 10, 'A'), fraction('pf2', 'Segment 2 power factor', 0.9), n('r2', 'Segment 2 resistance density', 0.1, 'Ω/kft'), n('x2', 'Segment 2 reactance density', 0.02, 'Ω/kft')] : [])],
    'R = r L/N; X = x L/N; |Z| = hypot(R,X); ΔV = k I (R PF ± X √(1−PF²)); Ploss = m I²R; k=2 or √3; m=2 or3',
    slug === 'path-voltage-drop' ? 'Two successive segments, each with user current, power factor, length and R/X. Both use the same source-voltage reference; not automatic load flow.' : 'Steady-state two-wire or balanced three-phase first-order drop/loss estimate from supplied R/X. For impedance, R/X describe one conductor equivalent per phase.', cableLimits, [NIST, DOE, RESISTANCE])),
  define('ups-capacity', 'UPS W and VA Requirement', [power('load', 'Connected electrical load', 40), fraction('pf', 'Load power factor', 0.8), fraction('ratingPf', 'UPS nameplate W/VA ratio', 0.9), n('margin', 'User growth allowance', 0, 'fraction', 0, 2)], 'Pdesign=P(1+margin); Sload=Pdesign/PFload; Srequired=max(Sload,Pdesign/PFrated)', 'Both UPS real-power W and apparent-power VA nameplate limits must be met.', 'No manufacturer rating list, crest factor, overload duration, bypass, redundancy, battery charging load or temperature derating. Does not select a product or battery bank.', [DOE]),
  define('ups-backup-time', 'UPS Runtime — Ideal Energy Balance', [...batteryFields(), choice('capacityMode', 'Nominal capacity input', 'Ah', ['Ah', 'Wh']), positive('capacity', 'Nominal bank capacity (selected unit)', 100, 'Ah or Wh'), power('load', 'Constant AC electrical load', 1)], 'Enominal=Vbank Ah (or entered Wh); Eusable=Enominal η usable aging; t=Eusable/P', 'Energy estimate, not a manufacturer runtime prediction.', batteryLimits, [ENERGY, 'https://www.se.com/th/en/faqs/FA343240/']),
  define('battery-capacity', 'Battery Nominal Capacity — Energy Balance', [...batteryFields(), power('load', 'Constant AC electrical load', 1), positive('hours', 'Required runtime', 1, 'h')], 'Enominal=P t/(η usable aging); Ah=Enominal/Vbank', 'Inverse of the UPS energy-balance model with the same factor definitions.', batteryLimits, [ENERGY, 'https://www.se.com/th/en/faqs/FA343240/']),
  define('transformer-sizing', 'Transformer Demand kVA — User Margin', [power('load', 'Electrical demand (not shaft output)', 100), fraction('pf', 'Demand power factor', 0.8), n('margin', 'User design margin', 0, 'fraction', 0, 2), choice('phase', 'Current-to-kVA phase', '3', ['1', '3']), positive('voltage', 'Load voltage (three-phase: line-to-line)', 480, 'V'), positive('current', 'Separate current-based capacity scenario', 100, 'A')], 'Sdemand=P/PF×(1+margin); SVI=kVI/1000 (k=1 or √3)', 'Separate electrical-demand and voltage/current kVA scenarios; no automatic nameplate selection.', 'No standard-size table, harmonic K-factor, cooling, altitude, temperature, motor-starting or manufacturer suitability assessment.', [DOE]),
  define('transformer-impedance', 'Transformer Impedance — Selected Side', [positive('kva', 'Total three-phase rated capacity', 750, 'kVA'), positive('voltage', 'Selected-side line-to-line rated voltage', 480, 'V'), positive('otherVoltage', 'Other-side line-to-line rated voltage', 12470, 'V'), choice('mode', 'Known impedance quantity', 'percent', ['percent', 'ohm']), positive('impedance', 'Known %Z or magnitude Ω (selected mode)', 5.75)], 'Zbase=VLL²/(1000 kVA); |Z|=%Z Zbase/100; Zother=Zselected (Vother/Vselected)²', 'Magnitude conversion on explicitly selected primary or secondary voltage side. Total three-phase capacity and line-to-line voltage must use the same base.', 'Magnitude alone cannot determine R and X. No peak current or interrupting-rating compliance. Short-circuit input contract: total kVA, selected-side VLL, %Z, separately provided X/R.', [DOE, 'https://www.eaton.com/content/dam/eaton/products/electrical-circuit-protection/fuses/solution-center/bus-ele-tech-lib-electrical-formulas.pdf']),
  define('motor-starting', 'Motor Starting Current — Nameplate Multiplier', [positive('running', 'Nameplate running line current', 60, 'A'), positive('multiplier', 'User manufacturer/measured starting multiplier', 6, '×')], 'Istart=Inameplate×multiplier', 'Scenario arithmetic from nameplate current and a user-justified multiplier. The example multiplier is not a motor-type recommendation.', 'No automatic DOL, wye-delta, soft-starter or VFD factor; no hp conversion, starting duration, voltage sag or NEC table. Running current and starting current are different quantities.', [DOE]),
  define('short-circuit', 'Three-Phase Bolted Fault — Symmetrical RMS', [positive('voltage', 'Fault-bus line-to-line voltage', 480, 'V'), positive('kva', 'Transformer total three-phase rated capacity', 750, 'kVA'), positive('zPct', 'Transformer nameplate percent impedance', 5.75, '%'), positive('xr', 'User transformer X/R', 8, 'ratio'), choice('source', 'Upstream source model', 'finite source', ['finite source', 'ideal infinite source']), n('sourceR', 'Source R referred to fault-bus voltage', 0.01, 'Ω'), n('sourceX', 'Source X referred to fault-bus voltage', 0.04, 'Ω'), n('cableR', 'Total feeder R per phase to fault', 0.012, 'Ω'), n('cableX', 'Total feeder X per phase to fault', 0.006, 'Ω')], '|Ztr|=(%Z/100)VLL²/S; Rtr=|Ztr|/√(1+(X/R)²); Xtr=Rtr(X/R); Ik=VLL/(√3 hypot(ΣR,ΣX))', 'Transformer secondary/far-end feeder fault, referred to one voltage base; all impedances explicitly supplied. Nominal-voltage factor is fixed to1 as an algebraic assumption, not an IEC factor selection.', 'Only balanced three-phase bolted symmetrical RMS. No SLG/LL/unbalanced fault, motor/generator contribution, DC offset, peak current, arc flash, coordination, interrupting-rating approval or full IEC60909 compliance. Ideal-source mode explicitly neglects upstream impedance.', [DOE, 'https://www.eaton.com/content/dam/eaton/products/electrical-circuit-protection/fuses/solution-center/bus-ele-tech-lib-electrical-formulas.pdf']),
];
export const validationModel = (slug: string) => VALIDATED_CALCULATORS.find(m => m.slug === slug);
export const validationWireArea = (raw: string) => {
  const gauge = Number(raw);
  return convertWire(Number.isInteger(gauge) && gauge <= 0 && gauge >= -3 ? `${1 - gauge}/0` : raw, 'AWG').areaMm2;
};
export const validationDefaults = (m: ValidationModel): Record<string, string> => Object.fromEntries(m.fields.flatMap(f => [[f.id, f.value], ...(f.units ? [[`${f.id}Unit`, f.unit!]] : [])]));

export function convertValidationEntry(value: number, from: string, to: string): number {
  if (['W', 'kW'].includes(from) && ['W', 'kW'].includes(to)) return convertRealPower(value, from as 'W' | 'kW', to as 'W' | 'kW');
  if (['ft', 'kft', 'm', 'km'].includes(from) && ['ft', 'kft', 'm', 'km'].includes(to)) return convertLength(value, from as 'ft', to as 'ft');
  if (['Ω/kft', 'Ω/km'].includes(from) && ['Ω/kft', 'Ω/km'].includes(to)) return convertResistanceDensity(value, from as 'Ω/kft', to as 'Ω/kft');
  if (from === 'AWG' || to === 'AWG') throw new RangeError('Choose an explicit nominal size when selecting AWG.');
  return convertArea(value, from as 'kcmil', to as 'kcmil');
}
export function runValidatedCalculator(slug: string, entries: Record<string, string>): ValidationResult {
  const model = validationModel(slug); if (!model) throw new RangeError('This model remains on technical hold.');
  const v: Record<string, number> = {};
  for (const f of model.fields) {
    const raw = entries[f.id];
    if (f.options) { if (!f.options.includes(raw)) throw new RangeError(`Choose ${f.label}.`); continue; }
    if (!raw?.trim() || !/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(raw.trim())) throw new RangeError(`Enter a finite number for ${f.label}.`);
    const x = Number(raw); if (!Number.isFinite(x) || x < (f.min ?? 0) || x > (f.max ?? 1e9)) throw new RangeError(`Check ${f.label}: ${f.min ?? 0} to ${f.max ?? 1e9}.`);
    v[f.id] = x;
    if (f.units && !f.units.includes(entries[f.id + 'Unit'])) throw new RangeError(`Choose units for ${f.label}.`);
  }
  if (v.parallel && !Number.isInteger(v.parallel)) throw new RangeError('Parallel conductor count must be an integer.');
  const result: ValidationResult = { values: {}, units: {} };
  const add = (id: string, x: number, unit: string) => { if (!Number.isFinite(x)) throw new RangeError('Result is outside the finite numerical range.'); result.values[id] = x; result.units[id] = unit; };
  const fromEngine = (engine: string, input: Record<string, string>, metrics: Record<string, [string, string]>) => {
    const r = engines[engine](input, 10); if (!r.ok) throw new RangeError('Inputs do not satisfy this limited physical model.');
    for (const [id, [label, unit]] of Object.entries(metrics)) { const m = r.metrics.find(m => m.id === id); if (!m) throw new Error(`Missing supported output ${id}`); add(label, Number(String(m.value).replaceAll(',', '')), unit); }
  };
  const loadW = () => convertRealPower(v.load, entries.loadUnit as 'W' | 'kW', 'W');
  if (slug === 'cable-resistance') {
    const area = entries.areaUnit === 'AWG' ? validationWireArea(entries.area) : convertArea(v.area, entries.areaUnit as 'kcmil', 'mm²');
    add('Resistance', v.rho * convertLength(v.length, entries.lengthUnit as 'ft', 'm') / area, 'Ω'); add('Nominal area', area, 'mm²');
  } else if (['cable-impedance', 'cable-parallel', 'voltage-drop', 'path-voltage-drop'].includes(slug)) {
    const phase: '1' | '3' = entries.connection === 'balanced three-phase' ? '3' : '1';
    const length = convertLength(v.length, entries.lengthUnit as 'ft', 'm'), r = convertResistanceDensity(v.r, entries.rUnit as 'Ω/kft', 'Ω/km') / v.parallel, x = convertResistanceDensity(v.x, entries.xUnit as 'Ω/kft', 'Ω/km') / v.parallel;
    const z = cableImpedance({ mode: 'manufacturer', material: 'cu', area: 1, temperature: 20, frequency: 60, inductance: 0, length, resistance: r, reactance: x });
    add('Effective resistance', z.r, 'Ω'); add('Effective reactance', z.x, 'Ω'); add('Impedance magnitude', z.z, 'Ω');
    if (slug === 'cable-parallel') add('Current per identical conductor', v.current / v.parallel, 'A');
    if (slug.includes('voltage-drop')) {
      const a = { phase, voltage: v.voltage, current: v.current, length, r, x, pf: v.pf, direction: entries.direction as 'leading' | 'lagging' };
      const drop = acVoltageDrop(a); let dv = drop.drop, loss = drop.lossW;
      if (slug === 'path-voltage-drop') {
        const segments = [{ id: '1', name: 'Segment1', phase, voltageV: v.voltage, currentA: v.current, pf: v.pf, lengthM: length, mode: 'detailed' as const, rMode: 'ohm' as const, resistanceOhmKm: r, reactanceOhmKm: x, direction: a.direction }, { id: '2', name: 'Segment2', phase, voltageV: v.voltage, currentA: v.current2, pf: v.pf2, lengthM: v.length2 * 0.3048, mode: 'detailed' as const, rMode: 'ohm' as const, resistanceOhmKm: v.r2 / 0.3048 / v.parallel, reactanceOhmKm: v.x2 / 0.3048 / v.parallel, direction: a.direction }];
        // The KR path validator requires positive current. Zero-load segments have exactly zero drop/loss.
        const active = segments.filter(s => s.currentA > 0);
        const p = active.length ? calculatePathVoltageDrop({ startKind: 'custom', startLabel: 'Source', kecReview: false, kecScope: 'utility', kecSupply: '', kecLoad: '', kecDuty: 'normal', segments: active }, 10) : null;
        if (p && !p.ok) throw new RangeError('Segment inputs do not satisfy a common circuit reference.');
        dv = p?.ok ? p.path.totalDropV : 0; loss = p?.ok ? p.path.segments.reduce((s, a) => s + a.lossW, 0) : 0;
        segments.forEach((s, i) => { const a = p?.ok ? p.path.segments.find(a => a.id === s.id) : undefined; add(`Segment ${i + 1} drop`, a?.dropV ?? 0, 'V'); add(`Segment ${i + 1} loss`, a?.lossW ?? 0, 'W'); });
      }
      if (dv >= v.voltage) throw new RangeError('Drop reaches the source voltage; this first-order model is outside its usable range.');
      add('Voltage drop', dv, 'V'); add('Voltage drop percent', dv / v.voltage * 100, '%'); add('Receiving-end voltage estimate', v.voltage - dv, 'V'); add('Conductor power loss', loss, 'W');
    }
  } else if (slug === 'ups-capacity') {
    fromEngine(slug, { loadKw: String(loadW() / 1000), pf: entries.pf, outputPf: entries.ratingPf, growth: entries.margin, mode: 'basic' }, { kw: ['Design real power', 'kW'], loadkva: ['Design load apparent power', 'kVA'], kva: ['Required UPS apparent rating', 'kVA'] });
  } else if (slug === 'ups-backup-time') {
    const wh = entries.capacityMode === 'Ah' ? v.batteryV * v.capacity : convertEnergy(v.capacity, 'Wh', 'Wh');
    fromEngine(slug, { mode: 'energy', energy: String(wh), energyUnit: 'Wh', load: String(loadW()), loadUnit: 'W', efficiency: entries.efficiency, dod: entries.usable, aging: entries.aging }, { min: ['Estimated runtime', 'min'], h: ['Estimated runtime hours', 'h'], usable: ['Usable AC energy', 'kWh'] });
    add('Nominal bank energy', wh, 'Wh');
  } else if (slug === 'battery-capacity') {
    fromEngine(slug, { loadW: String(loadW()), dcV: entries.batteryV, hours: entries.hours, etaInv: entries.efficiency, etaBatt: '1', dod: entries.usable, aging: entries.aging, cellV: '0', moduleAh: '0' }, { ah: ['Required nominal bank capacity', 'Ah'], e: ['Required nominal energy', 'kWh'], t: ['Target runtime', 'h'] });
  } else if (slug === 'transformer-sizing') {
    fromEngine(slug, { demandKw: String(loadW() / 1000), pf: entries.pf, mode: 'detailed', designMargin: entries.margin, futureMargin: '0', distLoss: '0', vPrimary: '0', vSecondary: '0', zPct: '0' }, { need: ['Demand-based capacity', 'kVA'], sload: ['Electrical demand apparent power', 'kVA'] });
    add('Separate voltage-current capacity', (entries.phase === '3' ? Math.sqrt(3) : 1) * v.voltage * v.current / 1000, 'kVA');
  } else if (slug === 'transformer-impedance') {
    fromEngine(slug, { ratedKva: entries.kva, voltage: entries.voltage, voltageUnit: 'V', mode: entries.mode, [entries.mode === 'ohm' ? 'impedance' : 'zPct']: entries.impedance }, { base: ['Selected-side base impedance', 'Ω'], z: ['Selected-side impedance magnitude', 'Ω'], pct: ['Percent impedance', '%'] });
    add('Other-side impedance magnitude', result.values['Selected-side impedance magnitude'] * (v.otherVoltage / v.voltage) ** 2, 'Ω');
  } else if (slug === 'motor-starting') {
    fromEngine(slug, { flc: entries.running, flcMode: 'known', multiplier: entries.multiplier, method: 'dol' }, { istart: ['Estimated starting line current', 'A'], flc: ['Nameplate running line current', 'A'] });
  } else if (slug === 'short-circuit') {
    fromEngine(slug, { voltage: entries.voltage, voltageUnit: 'V', cFactor: '1', includeTr: 'yes', trKva: entries.kva, trZpct: entries.zPct, trXr: entries.xr, includeSource: entries.source === 'finite source' ? 'yes' : 'no', sourceMode: 'rx', sourceR: entries.sourceR, sourceX: entries.sourceX, includeCable: 'yes', cableM: '1000', cableR: entries.cableR, cableX: entries.cableX, includeGen: 'no', includeMotor: 'no' }, { ik: ['Symmetrical RMS fault current', 'A'] });
    // Reconstruct the explicitly supported R/X contract without exposing the engine's unverified peak outputs.
    const z = v.zPct / 100 * v.voltage ** 2 / (v.kva * 1000), rt = z / Math.hypot(1, v.xr), xt = rt * v.xr;
    add('Total series resistance', rt + v.cableR + (entries.source === 'finite source' ? v.sourceR : 0), 'Ω');
    add('Total series reactance', xt + v.cableX + (entries.source === 'finite source' ? v.sourceX : 0), 'Ω');
    add('Total impedance magnitude', Math.hypot(result.values['Total series resistance'], result.values['Total series reactance']), 'Ω');
  }
  return result;
}
