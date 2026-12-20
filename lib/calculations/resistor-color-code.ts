/** Verified subset of Vishay manufacturer charts; not a claim of complete IEC 60062 conformance. */
export const RESISTOR_COLORS = {
  black: { name: '검정', hex: '#171717', digit: 0 },
  brown: { name: '갈색', hex: '#845032', digit: 1 },
  red: { name: '빨강', hex: '#cc2626', digit: 2 },
  orange: { name: '주황', hex: '#ed7c1a', digit: 3 },
  yellow: { name: '노랑', hex: '#f3ce30', digit: 4 },
  green: { name: '초록', hex: '#26834b', digit: 5 },
  blue: { name: '파랑', hex: '#2859b8', digit: 6 },
  violet: { name: '보라', hex: '#8847aa', digit: 7 },
  gray: { name: '회색', hex: '#858585', digit: 8 },
  white: { name: '흰색', hex: '#f6f6f6', digit: 9 },
  gold: { name: '금색', hex: '#c5a244', digit: null },
  silver: { name: '은색', hex: '#b5bbc4', digit: null },
} as const;
export type ResistorColor = keyof typeof RESISTOR_COLORS;
export type BandCount = 4 | 5;
export type BandRole = 'first-digit' | 'digit' | 'multiplier' | 'tolerance';
export const MULTIPLIERS: Record<ResistorColor, number> = { black: 1, brown: 10, red: 100, orange: 1000, yellow: 10000, green: 100000, blue: 1e6, violet: 1e7, gray: 1e8, white: 1e9, gold: .1, silver: .01 };
export const TOLERANCES: Partial<Record<ResistorColor, number>> = { brown: 1, red: 2, green: .5, blue: .25, violet: .1, gray: .05, gold: 5, silver: 10 };
export const COLOR_CODE_PRESETS: Record<BandCount, ResistorColor[]> = {
  4: ['brown', 'black', 'red', 'gold'],
  5: ['brown', 'black', 'black', 'red', 'brown'],
};

export function bandRole(count: BandCount, index: number): BandRole {
  if (![4, 5].includes(count) || index < 0 || index >= count || !Number.isInteger(index)) throw new RangeError('지원하는 색띠 위치가 아닙니다.');
  return index === count - 1 ? 'tolerance' : index === count - 2 ? 'multiplier' : index === 0 ? 'first-digit' : 'digit';
}
export function colorsForRole(role: BandRole): ResistorColor[] {
  return (Object.keys(RESISTOR_COLORS) as ResistorColor[]).filter(color => role === 'multiplier' || (role === 'tolerance' ? TOLERANCES[color] !== undefined : RESISTOR_COLORS[color].digit !== null && (role !== 'first-digit' || color !== 'black')));
}
export function bandMeaning(role: BandRole, color: ResistorColor): string {
  return role === 'multiplier' ? `× ${MULTIPLIERS[color]}` : role === 'tolerance' ? `±${TOLERANCES[color]}%` : String(RESISTOR_COLORS[color].digit);
}
export function decodeResistorColors(bands: readonly string[]) {
  if (!Array.isArray(bands) || ![4, 5].includes(bands.length)) throw new RangeError('검증된 4색띠 또는 5색띠를 선택하세요.');
  const count = bands.length as BandCount;
  for (let i = 0; i < count; i++) if (!colorsForRole(bandRole(count, i)).includes(bands[i] as ResistorColor)) throw new RangeError(`${i + 1}번 색띠에 허용되지 않는 색상입니다.`);
  const colors = bands as readonly ResistorColor[];
  const digits = colors.slice(0, count - 2).map(c => RESISTOR_COLORS[c].digit).join('');
  const multiplier = MULTIPLIERS[colors[count - 2]], tolerance = TOLERANCES[colors[count - 1]]!;
  const nominal = Number(digits) * multiplier;
  const minimum = nominal * (1 - tolerance / 100), maximum = nominal * (1 + tolerance / 100);
  if (![nominal, minimum, maximum].every(n => Number.isFinite(n) && n > 0)) throw new RangeError('계산 결과가 유효 범위를 벗어났습니다.');
  return { nominal, minimum, maximum, tolerance, digits, multiplier, bands: colors.map((color, i) => ({ color, role: bandRole(count, i), meaning: bandMeaning(bandRole(count, i), color) })) };
}
