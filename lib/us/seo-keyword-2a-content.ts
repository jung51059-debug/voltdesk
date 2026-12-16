/** Editorial content for the three Phase 2-A pages; no calculation or code tables. */
export const usSeo2aContent: Record<string, {
  sections: { title: string; text: string }[];
  faqs: { question: string; answer: string }[];
  links: { href: string; label: string }[];
}> = {
  'energy-cost': {
    sections: [
      { title: 'Appliance electricity cost: watts to kilowatt-hours', text: 'Watts (W) and kilowatts (kW) measure power; 1,000 W = 1 kW. Energy in kWh = watts ÷ 1,000 × operating hours. This calculator accepts metered energy in kWh, Wh or MWh, rather than appliance watts and hours. Convert your appliance usage first, then enter the energy for the period you want to estimate.' },
      { title: 'Daily and monthly cost example', text: 'Assume a 1,000 W appliance draws 1 kW for 2 hours per day: 2 kWh per day or 60 kWh over 30 days. At an illustrative user rate of $0.50/kWh, enter 2 kWh for $1 per day, or 60 kWh for $30 per month. Set billed demand and the demand rate to zero in both cases. These are two separate calculations; the calculator does not automatically convert daily use into monthly use. Cycling appliances need measured or average power.' },
      { title: 'Utility rates and bill estimate limits', text: 'Enter your own energy rate in USD/kWh. There is no single nationwide rate. Cost = kWh × USD/kWh + billed demand kW × USD/kW. A demand charge is included only when you supply both demand and its rate; the tool does not determine billing demand. The current cost output rounds to whole dollars, so small daily charges may lose cent precision. Fixed customer charges, taxes, time-of-use schedules, tiered rates and utility billing rules are not added automatically.' },
    ],
    faqs: [
      { question: 'Can I enter appliance watts directly?', answer: 'No. Convert watts to kW by dividing by 1,000, multiply by operating hours, and enter the resulting kWh. Use measured consumption when the appliance cycles on and off.' },
      { question: 'Does the result include my full electricity bill?', answer: 'It includes the energy charge and the optional user-entered demand charge only. Obtain rates from your utility; fixed charges, taxes, tiered and time-of-use billing are excluded.' },
      { question: 'How do I compare daily and monthly electricity costs?', answer: 'Run the calculator separately with daily kWh and monthly kWh, using the same assumed energy rate. Use the actual number of operating days for the monthly estimate.' },
    ],
    links: [
      { href: '/us/tools/facility/monthly-energy', label: 'Monthly Energy Comparison Calculator' },
      { href: '/us/tools/facility/energy-intensity', label: 'Energy Intensity Calculator' },
    ],
  },
  'cable-ampacity': {
    sections: [
      { title: 'Wire ampacity versus wire sizing', text: 'Ampacity is the current a conductor can carry under specified conditions. This calculator multiplies your tabulated ampacity by temperature, bundling and other correction factors, then compares it with your entered design current. It does not look up an AWG size, choose a conductor or size a breaker.' },
      { title: 'AWG, kcmil, material and temperature rating', text: 'AWG and kcmil describe conductor size. This form has no size, copper/aluminum or insulation-temperature selector. Choose the appropriate ampacity and factors from your verified document for the actual conductor material, insulation, terminals and installation. A conductor temperature rating is different from ambient temperature; the tool does not select either rating or a correction factor for you.' },
      { title: 'Reading the worked example', text: 'With design current 92 A, user tabulated ampacity 110 A, temperature factor 0.94, bundling factor 0.8 and other factor 1, corrected ampacity is 82.72 A. The ratio 92 ÷ 82.72 is approximately 1.1122. The entered design current exceeds the corrected ampacity; this comparison does not establish code compliance.' },
      { title: 'NEC edition and installation scope', text: 'No NEC table or edition is built into this comparison. Verify the edition adopted in your jurisdiction and the conditions behind every supplied value. Continuous-load treatment, terminal limits, overcurrent protection and voltage drop need separate review. The entered current is used as supplied; no automatic continuous-load multiplier is applied.' },
    ],
    faqs: [
      { question: 'Is this a wire size calculator or an NEC table lookup?', answer: 'No. It checks user-supplied ampacity and factors. It does not select AWG/kcmil, retrieve NEC tables or certify a complete conductor design.' },
      { question: 'Can I check copper or aluminum conductors?', answer: 'Only through the ampacity and factors you obtain for that material and installation. There is no material selector or automatic material correction in this form.' },
      { question: 'Are temperature and bundling factors automatic?', answer: 'No. Enter the verified factors yourself. Corrected ampacity equals tabulated ampacity multiplied by all three supplied factors.' },
    ],
    links: [
      { href: '/us/tools/electrical/voltage-drop', label: 'Voltage Drop Calculator' },
      { href: '/us/tools/electrical/wire-size-converter', label: 'Wire Size Converter' },
      { href: '/us/references/understanding-wire-ampacity-user-input', label: 'Understanding user-supplied wire ampacity' },
    ],
  },
  'voltage-drop': {
    sections: [
      { title: 'Voltage drop in volts and percent', text: 'Voltage drop is the estimated reduction along a circuit. Drop percent = ΔV ÷ reference voltage × 100. Enter one-way length in feet, kft, meters or km; do not double it. Two-wire single-phase uses factor 2. Balanced three-phase uses √3 and line-to-line voltage. Split-phase is limited to a two-wire line-to-line load or an individual line-to-neutral branch; shared-neutral imbalance is not modeled.' },
      { title: 'AC voltage drop formula and resistance-only assumptions', text: 'ΔV = k I ℓkm (r PF ± x √(1−PF²)), with r and x in Ω/km after unit conversion. Use + for lagging and − for leading power factor. Identical parallel conductors divide the supplied resistance and reactance by the parallel count. This is a steady-state AC approximation. There is no dedicated DC selector or basic/detailed mode. Setting PF=1 and X=0 gives a resistance-only two-wire estimate, rather than a separate DC solver.' },
      { title: 'Conductor material, AWG and kcmil', text: 'Known-conductor mode takes operating-condition R/X directly, not conductor size or a copper/aluminum selector. Supply values appropriate to the material, arrangement, temperature and frequency; no temperature correction or automatic material constants are applied. Find from conductor candidates accepts your nominal AWG, kcmil or mm² candidates with their own R/X. It compares only the entered candidates against your drop target, without an ampacity table or complete wire sizing approval.' },
      { title: 'Worked example: supplied operating R/X', text: 'For a two-wire 120 V circuit, 20 A, 100 ft one-way, R=0.1 Ω/kft, X=0.02 Ω/kft, PF=0.9 lagging and one conductor per phase, the effective R is 0.01 Ω and X is 0.002 Ω. Voltage drop is 0.394871 V, or 0.329059%, receiving-end voltage is 119.605129 V, and conductor power loss is 8 W at six decimal places. These R/X values are illustrative inputs, not wire specifications.' },
      { title: 'NEC and circuit limitations', text: 'No NEC acceptance threshold is applied. Check the adopted edition, circuit-specific rules and project requirements separately; a general design recommendation is not a universal legal requirement. The balanced model does not solve neutral imbalance, shared-neutral multiwire circuits, nonlinear loads or faults, and it does not certify ampacity or protective-device coordination.' },
    ],
    faqs: [
      { question: 'Does this voltage drop calculator have a DC mode?', answer: 'No dedicated DC mode is provided. PF=1 and X=0 reduce the two-wire formula to a resistance-only estimate; the normal model uses operating R/X and AC power factor.' },
      { question: 'Where do I enter AWG, kcmil, copper or aluminum?', answer: 'Known-conductor mode takes R/X directly. Find from conductor candidates accepts your nominal sizes and supplied R/X. Use data matching your actual material and installation; size alone does not supply ampacity or resistance.' },
      { question: 'Does a result meet the NEC automatically?', answer: 'No. The calculation applies no NEC acceptance limit. Verify the code edition adopted in your jurisdiction, the actual circuit conditions and the project requirements.' },
    ],
    links: [
      { href: '/us/tools/electrical/cable-ampacity', label: 'Wire Ampacity Calculator — User-Supplied Values' },
      { href: '/us/tools/electrical/wire-size-converter', label: 'Wire Size Converter' },
      { href: '/us/tools/electrical/path-voltage-drop', label: 'Multi-Segment Voltage Drop Calculator' },
    ],
  },
};
