/** Editorial only. No calculation, input contract or publication changes. */
export const energyIntentSeo = {
  kr: {
    title: '전기요금 계산기 — 사용량·단가 추정과 kWh 변환',
    description: '사용량과 사용자 입력 단가로 전기요금을 추정하고, W/kW·사용시간으로 kWh 또는 전력량·시간으로 평균 W/kW를 계산합니다. Wh/kWh, 분/시간, 총시간·일별 사용시간을 지원하며 공식 청구액 자동 계산은 아닙니다.',
    faqs: [
      { question: '소비전력과 사용시간으로 전력량을 계산할 수 있나요?', answer: '계산 종류에서 운전전력 × 시간 모드를 선택하면 시간 기반 W↔kWh 변환을 사용할 수 있습니다. W/kW, Wh/kWh, 분/시간을 지원합니다. E(kWh)=P(W)×t(h)/1000이며, 총시간 또는 하루 사용시간×사용일수를 선택합니다.' },
      { question: 'kWh를 W로 역산하면 순간 소비전력인가요?', answer: '아니요. P(W)=E(kWh)×1000/t(h)는 입력한 사용시간의 평균 전력입니다. 시간 없이 변환할 수 없고 역산 시간은 0보다 커야 합니다. 하루 사용시간만 24시간 이하이며 총시간에는 이 제한이 없습니다.' },
    ],
  },
  us: {
    title: 'Electricity Cost Calculator — kWh and Watts Conversion',
    description: 'Estimate electricity cost using your rates, or calculate kWh from watts and time and average watts from kWh. Supports W/kW, Wh/kWh, minutes/hours and total or daily duration. No automatic utility tariff or bill calculation.',
    faqs: [
      { question: 'Can this calculate kWh from watts and operating time?', answer: 'Yes. Select Operating energy in the calculation mode menu. E(kWh)=P(W)×t(h)/1000. Choose W/kW, Wh/kWh and minutes/hours, with either total duration or daily duration multiplied by days.' },
      { question: 'Does kWh to watts conversion give peak appliance power?', answer: 'No. P(W)=E(kWh)×1000/t(h) gives average power during the entered operating period. Reverse conversion requires positive time. The 24-hour limit applies only to daily duration, not total duration. Entered utility rates remain separate from this conversion.' },
    ],
  },
};
