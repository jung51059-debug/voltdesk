import { FieldBag, metric, ok, review, roundTo, warning, type CalcInput } from './parse';
import { followUp } from './handoff';
import type { CalculationOutcome } from '@/lib/types';
import { calculateOperatingEnergy } from './field-verify';

export function calculateEstimatedEnergyCost(input: CalcInput, precision: number): CalculationOutcome {
  if ((input.mode ?? "bill") === "operating") {
    return calculateOperatingEnergy(input, precision);
  }
  const fields = new FieldBag(input);
  const kwh = fields.num("kwh", "사용량 kWh");
  const demand = fields.optional("demandKw", 0, "최대수요");
  const energyPrice = fields.optional("energyPrice", 0, "전력량 단가");
  const demandPrice = fields.optional("demandPrice", 0, "기본요금 원/kW");
  fields.requireNonNegative("kwh", "사용량", kwh);
  if (fields.failed()) return fields.fail();
  const energy = kwh * energyPrice;
  const demandC = demand * demandPrice;
  const total = energy + demandC;
  const metrics = [metric("e", "전력량분", energy, "원", 0)];
  if (demandPrice > 0) metrics.push(metric("d", "기본요금분", demandC, "원", 0));
  if (energyPrice > 0 || demandPrice > 0) {
    metrics.unshift(metric("total", "사용량 기반 비용 추정", total, "원", 0, { primary: true }));
  } else {
    metrics.unshift(metric("kwh", "사용량", kwh, "kWh", precision, { primary: true }));
  }
  return ok({
    metrics,
    inputSummary: [{ label: "단가", value: energyPrice > 0 ? `${energyPrice} 원/kWh (사용자)` : "미입력" }],
    interpretation:
      energyPrice > 0
        ? `사용자 단가 × 사용량으로 약 ${roundTo(total, 0)} 원입니다. 한전 청구 예상액이 아닙니다.`
        : "단가가 없어 사용량만 표시합니다. 기본 요금표를 넣지 않습니다.",
    warnings: [
      warning("error", "한전 청구 아님", "기후환경요금, 연료비, 역률, 계절·시간대, 부가세를 포함하지 않습니다."),
    ],
    formulaUsed: "비용 추정 ≈ kWh × 사용자단가 + kW × 사용자 기본단가",
    steps: [
      `사용량분 = ${kwh} × ${energyPrice} = ${roundTo(energy, 0)} 원`,
      `수요분 = ${demand} × ${demandPrice} = ${roundTo(demandC, 0)} 원`,
    ],
    reviewStatus: review("check", "사용량 기반 단순 에너지 비용 추정입니다."),
    followUps: [followUp("개선 전후 비교", "/tools/facility/retrofit-compare", {})],
  });
}
