import { solveOhm, type OhmPair } from '@/lib/us/new-tools';
import { checked, product } from './electrical-conversion';

/** Reuse the US positive-input algebra. Extend only determined zero cases for KR. */
export function solveKrOhm(pair: OhmPair, a: number, b: number) {
  checked(a, false); checked(b, false);
  if (a > 0 && b > 0) {
    try { return solveOhm(pair, a, b); }
    catch (error) {
      // sqrt(P/R) can overflow before the square root, although I and V are finite.
      if (pair !== 'R,P') throw error;
      const I = checked(Math.sqrt(b) / Math.sqrt(a));
      const V = product([Math.sqrt(a), Math.sqrt(b)]);
      return { V, I, R: a, P: b };
    }
  }
  if (pair === 'V,R' && a === 0 && b > 0) return { V: 0, I: 0, R: b, P: 0 };
  if (pair === 'I,R' && (a === 0 || b === 0)) return { V: 0, I: a, R: b, P: 0 };
  if (pair === 'R,P' && a > 0 && b === 0) return { V: 0, I: 0, R: a, P: 0 };
  if (pair === 'V,I' && a === 0 && b > 0) return { V: 0, I: b, R: 0, P: 0 };
  if (pair === 'I,P' && a > 0 && b === 0) return { V: 0, I: a, R: 0, P: 0 };
  throw new RangeError('유일한 유한 해가 없습니다. 0 입력은 알려진 저항 또는 전류가 나머지 값을 결정하는 경우에만 지원합니다.');
}
