import Link from 'next/link';
import { isUsPublicPath } from '@/lib/us/release-gate';

export function Phase4bIntentSection({ kind, us = false }: { kind: 'energy' | 'monthly' | 'single'; us?: boolean }) {
  const prefix = us ? '/us' : '';
  const links = kind === 'single'
    ? [{ href: `${prefix}/tools/electrical/amp-to-kw`, label: us ? 'Watts to Amps and Amps to Watts' : '와트 암페어 양방향 변환' }]
    : kind === 'monthly'
      ? [{ href: `${prefix}/tools/facility/energy-cost`, label: us ? 'Electricity cost and W ↔ kWh with operating time' : '사용시간에 따른 전력량과 전기요금 추정' }]
      : [];
  return <section className="mx-auto mt-7 max-w-3xl space-y-3 rounded-2xl border border-border bg-card p-5">
    <h2 className="text-lg font-semibold">{kind === 'energy' ? us ? 'kWh Calculator — Watts to kWh and kWh to Watts' : '전기 사용량과 소비전력: 시간 기반 전력량 계산' : kind === 'monthly' ? us ? 'Monthly comparison or appliance energy use?' : '월별 비교와 기기 전력량 계산의 차이' : us ? 'Choose the power and current conversion direction' : '전력과 전류의 계산 방향 선택'}</h2>
    {kind === 'energy' ? <>
      <p>{us ? 'Keep Electricity Cost mode for energy and user-entered demand-rate estimates. Select Operating energy for watts and duration → kWh, or kWh and duration → average watts. This does not determine instantaneous or peak device power.' : '검침 사용량과 사용자 입력 단가로 비용을 추정하는 기존 기능을 유지합니다. 계산 종류의 운전전력 × 시간 모드에서 W·시간 → kWh 또는 kWh·시간 → 평균 W를 선택하세요. 평균 전력은 기기의 순간 최대 소비전력이 아닙니다.'}</p>
      <p>E(kWh) = P(W) × t(h) / 1000; P(W) = E(kWh) × 1000 / t(h)</p>
      <p>{us ? '100W × 5h/day × 30 days = 15kWh. With total duration, enter all operating hours once; with daily duration, enter hours per day and days separately. Minutes/hours, W/kW and Wh/kWh are supported. Time is required for either conversion direction.' : '100W × 하루 5시간 × 30일 = 15kWh입니다. 총시간은 전체 사용시간을 한 번 입력하고, 일별 방식은 하루 시간과 사용일수를 나눠 입력합니다. 분/시간, W/kW, Wh/kWh를 지원하며 시간 조건 없이 W와 kWh를 직접 바꿀 수 없습니다.'}</p>
      <p>{us ? 'Only your supplied energy and optional demand rates are used. Fixed base charges, tiered tariffs, taxes, fuel adjustments and other bill rules are not looked up automatically. For two existing monthly meter totals, use the monthly comparison links already provided on this page.' : '입력한 전력량 단가와 선택 수요 단가만 사용합니다. 공식 고정 기본요금·누진구간·세금·연료비 조정 등 청구 규칙을 자동 적용하지 않습니다. 두 달의 검침값 증감은 이 페이지의 월간 전력사용량 비교 링크를 이용하세요.'}</p>
    </> : <p>{kind === 'monthly' ? us ? 'This page compares energy totals for two months or periods. It does not infer appliance kWh from wattage and running time. Use the linked cost and energy calculator for that separate operating-time calculation.' : '이 페이지는 두 기간의 전력량과 변화율을 비교합니다. 소비전력과 사용시간으로 전력량을 구하는 기능과 구분합니다.' : us ? 'This calculator starts from power and estimates single-phase current using the displayed voltage and load conditions. For current → real electrical power, or bidirectional W/kW and A conversion without a motor-efficiency model, use Watts and Amps.' : '이 계산기는 전력에서 단상 전류를 구합니다. 전류에서 전기 유효전력으로 바꾸거나 모터 효율 모델 없이 W/kW와 A를 양방향 변환하려면 와트 암페어 계산기를 이용하세요.'}</p>}
    {links.length > 0 && <ul>{links.filter(l => !us || isUsPublicPath(l.href)).map(l => <li key={l.href}><Link className="text-primary underline" href={l.href}>{l.label}</Link></li>)}</ul>}
  </section>;
}
