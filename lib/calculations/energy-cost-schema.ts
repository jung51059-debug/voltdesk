import type { FormSchema } from './schemas';
/** Single source for the existing energy-cost input contract. */
export const energyCostSchema: FormSchema = {
    slug: "energy-cost",
    layout: "complex",
    defaults: {
      mode: "bill",
      kwh: "15000",
      demandKw: "92",
      energyPrice: "",
      demandPrice: "",
      powerKw: "15",
      hoursPerDay: "10",
      daysPerMonth: "22",
      loadFactor: "1",
    },
    fields: [
      {
        id: "mode",
        label: "계산 종류",
        kind: "select",
        options: [
          { value: "bill", label: "검침 kWh 사용량 기반 비용 추정" },
          { value: "operating", label: "운전전력 × 시간 (kWh 수지)" },
        ],
      },
      { id: "kwh", label: "사용량 kWh", kind: "number", min: 0, step: "any", visibleWhen: { field: "mode", values: ["bill"] } },
      { id: "demandKw", label: "최대수요 kW", kind: "number", min: 0, step: "any", visibleWhen: { field: "mode", values: ["bill"] } },
      { id: "demandPrice", label: "기본요금 원/kW (사용자)", kind: "number", min: 0, step: "any", visibleWhen: { field: "mode", values: ["bill"] }, hint: "한전 요금표가 아닙니다. 비우면 0." },
      { id: "powerKw", label: "설비 입력전력 kW", kind: "number", required: true, min: 0, step: "any", visibleWhen: { field: "mode", values: ["operating"] } },
      { id: "hoursPerDay", label: "일 운전시간 h", kind: "number", required: true, min: 0, max: 24, step: "any", visibleWhen: { field: "mode", values: ["operating"] } },
      { id: "daysPerMonth", label: "월 운전일수", kind: "number", required: true, min: 0, max: 31, step: "any", visibleWhen: { field: "mode", values: ["operating"] } },
      { id: "loadFactor", label: "Load Factor", kind: "number", min: 0, max: 1, step: "0.01", visibleWhen: { field: "mode", values: ["operating"] }, hint: "평균/피크. 모르면 1." },
      { id: "energyPrice", label: "전력량 단가 원/kWh (사용자)", kind: "number", min: 0, step: "any", hint: "직접 입력. 기본 단가를 넣지 않습니다. 비우면 사용량만 계산합니다." },
    ],
  };
