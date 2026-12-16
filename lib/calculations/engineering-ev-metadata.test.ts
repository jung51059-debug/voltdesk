import {it,expect} from 'vitest';
import fs from 'node:fs';
import baseline from './engineering-ev-baseline.json';
import {HVAC_TOOLS} from '@/lib/data/hvac-tools';
import sourceAmendments from './seo-keyword-2ar-hvac-amendments.json';
it('restores exactly two approved HVAC metadata expressions; preserves all other bytes and FAQ punctuation',()=>{
  let expected=baseline.hvacSource.replace('c.ko+" |".replace(" |"," ? ????????")',"c.ko+' — 공식·단위·예제'").replace('c.introKo+" ?? ??? ??? ???? ?? ??? ?????."',"c.introKo+' 입력 단위와 경계를 확인하고 계산 예제를 비교하세요.'");
  for (const amendment of sourceAmendments) {
    expect(expected.split(amendment.before), amendment.authority).toHaveLength(2);
    expected=expected.replace(amendment.before,amendment.after);
  }
  expect(fs.readFileSync('lib/data/hvac-tools.ts','utf8').replaceAll('\r\n','\n')).toBe(expected);
  for(const t of HVAC_TOOLS){expect(t.metaTitle).toBe(t.name+' — 공식·단위·예제');expect(t.metaDescription).toBe(t.longDescription+' 입력 단위와 경계를 확인하고 계산 예제를 비교하세요.');expect((t.metaTitle??'')+(t.metaDescription??'')).not.toMatch(/[?\uFFFD]/);expect(t.faqs?.some(f=>f.question.endsWith('?'))).toBe(true);}
});
