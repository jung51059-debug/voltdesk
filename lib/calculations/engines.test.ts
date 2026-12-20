import { describe, expect, it } from "vitest";
import {
  calculateBreakerReference,
  calculateCableResistance,
  calculateContractPowerCurrent,
  calculateGeneratorLoad,
  calculateKwKvaHp,
  calculateMonthlyEnergy,
  calculatePowerFactor,
  calculateSinglePhaseCurrent,
  calculateThreePhaseCurrent,
  calculateTransformerLoad,
  calculateUpsBackup,
  calculateUpsCapacity,
  calculateVoltageDrop,
  contractPowerVoltageSuggestion,
} from "@/lib/calculations/engines";
import { SQRT_3, WATTS_PER_HP } from "@/lib/math/units";
import { searchCatalog } from "@/lib/search";
import { calculateMotorAcceleration, calculateMotorCurrent, calculateMotorSlip } from "@/lib/calculations/motor";
import {
  calculateHarmonicFilterReview,
  calculatePowerFactorCorrection,
  calculatePowerTriangle,
} from "@/lib/calculations/power-quality";
import { calculateShortCircuit } from "@/lib/calculations/short-circuit";
import { calculateBusbar, calculateCableAmpacityReview, calculateCableParallel, calculateCableSizing } from "@/lib/calculations/cable-tools";
import {
  calculateTransformerCurrents,
  calculateTransformerLoss,
  calculateTransformerParallel,
  calculateTransformerSizing,
} from "@/lib/calculations/transformer-tools";
import { calculateBatteryAh } from "@/lib/calculations/facility-extra";
import { calculatePhaseUnbalance } from "@/lib/calculations/field-verify";
import { calculatePathVoltageDrop, emptyPathSegment } from "@/lib/calculations/path-voltage-drop";
import { calculateEarthConductor, calculateLux } from "@/lib/calculations/site-tools";
import { calculatorGuides, getCalculatorGuide } from "@/lib/data/calculator-guides";
import { getArticleById, getArticleBySlug } from "@/lib/data/articles";
import { calculateCtRatio, calculatePtRatio, calculateRelayIec, calculateSoftStarter, calculateVfdSizing } from "@/lib/calculations/protection";
import { getFormulaById } from "@/lib/data/formulas";
import { getToolBySlug } from "@/lib/data/tools";
import { sitemapEntries } from "@/lib/seo";
import type { CalculationResult } from "@/lib/types";

function primaryNumber(outcome: ReturnType<typeof calculateSinglePhaseCurrent>): number {
  if (!outcome.ok) throw new Error(outcome.formError ?? "fail");
  const primary = outcome.metrics.find((m) => m.primary);
  return Number(String(primary?.value).replace(/,/g, ""));
}

describe("단상 부하전류", () => {
  it("3 kW / 220 V / PF1 은 약 13.64 A", () => {
    const out = calculateSinglePhaseCurrent(
      { power: "3", powerUnit: "kW", voltage: "220", voltageUnit: "V", pf: "1", efficiency: "1" },
      2,
    );
    expect(out.ok).toBe(true);
    expect(primaryNumber(out)).toBeCloseTo(3000 / 220, 2);
  });

  it("빈 입력은 필드 오류", () => {
    const out = calculateSinglePhaseCurrent({ power: "", voltage: "220" }, 2);
    expect(out.ok).toBe(false);
    if (!out.ok) expect(out.fieldErrors.power).toBeTruthy();
  });

  it("역률 0은 거부", () => {
    const out = calculateSinglePhaseCurrent(
      { power: "3", powerUnit: "kW", voltage: "220", voltageUnit: "V", pf: "0", efficiency: "1" },
      2,
    );
    expect(out.ok).toBe(false);
  });
});

describe("계약전력 예상 부하전류", () => {
  function amps(input: Record<string, string>) {
    return primaryNumber(calculateContractPowerCurrent(input, 2));
  }

  it("5 kW 단상 220 V PF 1은 22.73 A이고 단상 계산기와 같다", () => {
    const input = { power: "5", powerUnit: "kW", voltage: "220", voltageUnit: "V", pf: "1", efficiency: "1", phase: "1" };
    expect(amps(input)).toBeCloseTo(5000 / 220, 2);
    expect(amps(input)).toBeCloseTo(22.73, 2);
    expect(amps(input)).toBe(primaryNumber(calculateSinglePhaseCurrent(input, 2)));
    const out = calculateContractPowerCurrent(input, 2);
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    expect(out.warnings.some((item) => item.message.includes("역률과 효율을 1.0으로 가정한 단순 환산값"))).toBe(true);
    expect(out.metrics.find((item) => item.primary)?.hint).toContain("역률과 효율을 1.0으로 가정");
  });

  it("10 kW 단상 220 V PF 1은 45.45 A", () => {
    expect(amps({ power: "10", powerUnit: "kW", voltage: "220", voltageUnit: "V", pf: "1", efficiency: "1", phase: "1" })).toBeCloseTo(45.45, 2);
  });

  it("5·10·20 kW 3상 380 V PF 0.9 효율 1은 3상 계산기와 같다", () => {
    for (const power of ["5", "10", "20"]) {
      const input = { power, powerUnit: "kW", voltage: "380", voltageUnit: "V", pf: "0.9", efficiency: "1", phase: "3" };
      const current = amps(input);
      expect(current).toBe(primaryNumber(calculateThreePhaseCurrent(input, 2)));
      expect(Number.isFinite(current)).toBe(true);
    }
    expect(amps({ power: "5", powerUnit: "kW", voltage: "380", voltageUnit: "V", pf: "0.9", efficiency: "1", phase: "3" })).toBeCloseTo(8.44, 2);
    expect(amps({ power: "10", powerUnit: "kW", voltage: "380", voltageUnit: "V", pf: "0.9", efficiency: "1", phase: "3" })).toBeCloseTo(16.88, 2);
    expect(amps({ power: "20", powerUnit: "kW", voltage: "380", voltageUnit: "V", pf: "0.9", efficiency: "1", phase: "3" })).toBeCloseTo(33.76, 2);
    const adjusted = calculateContractPowerCurrent(
      { power: "10", powerUnit: "kW", voltage: "380", voltageUnit: "V", pf: "0.9", efficiency: "1", phase: "3" },
      2,
    );
    expect(adjusted.ok).toBe(true);
    if (!adjusted.ok) return;
    expect(adjusted.warnings.some((item) => item.message.includes("1.0으로 가정"))).toBe(false);
  });

  it("0·음수·빈 값·역률 범위·전압 0은 숫자가 되지 않는다", () => {
    const base = { powerUnit: "kW", voltage: "220", voltageUnit: "V", pf: "1", efficiency: "1", phase: "1" };
    for (const power of ["0", "-5", ""]) {
      const out = calculateContractPowerCurrent({ ...base, power }, 2);
      expect(out.ok).toBe(false);
    }
    expect(calculateContractPowerCurrent({ ...base, power: "5", pf: "0" }, 2).ok).toBe(false);
    expect(calculateContractPowerCurrent({ ...base, power: "5", pf: "1.2" }, 2).ok).toBe(false);
    expect(calculateContractPowerCurrent({ ...base, power: "5", voltage: "0" }, 2).ok).toBe(false);
    const huge = calculateContractPowerCurrent({ ...base, power: "1000000" }, 2);
    expect(huge.ok).toBe(true);
    if (huge.ok) {
      const value = primaryNumber(huge);
      expect(Number.isFinite(value)).toBe(true);
      expect(value).not.toBe(Infinity);
    }
  });

  it("안내 표의 암페어는 계산 결과와 같다", () => {
    const guide = getCalculatorGuide("contract-power-current");
    const rows = guide?.lookup?.rows ?? [];
    const cases = [
      { row: "3 kW", phase: "1", voltage: "220", pf: "1" },
      { row: "5 kW", phase: "1", voltage: "220", pf: "1" },
      { row: "10 kW", phase: "1", voltage: "220", pf: "1" },
      { row: "5 kW", phase: "3", voltage: "380", pf: "0.9" },
      { row: "10 kW", phase: "3", voltage: "380", pf: "0.9" },
      { row: "20 kW", phase: "3", voltage: "380", pf: "0.9" },
    ];
    for (const item of cases) {
      const shown = rows.find((row) => row[1] === item.row && row[0].includes(item.phase === "1" ? "단상" : "3상"));
      const out = calculateContractPowerCurrent(
        { power: item.row.replace(" kW", ""), powerUnit: "kW", phase: item.phase, voltage: item.voltage, voltageUnit: "V", pf: item.pf, efficiency: "1" },
        2,
      );
      expect(out.ok).toBe(true);
      if (!out.ok) return;
      const primary = out.metrics.find((metric) => metric.primary);
      expect(shown?.[2]).toBe(`${primary?.value} A`);
      expect(primary?.label).toBe("예상 부하전류");
    }
  });

  it("기본 전압만 단상 220 V와 3상 380 V로 바꾼다", () => {
    expect(contractPowerVoltageSuggestion("3", "220", "V")).toBe("380");
    expect(contractPowerVoltageSuggestion("1", "380", "V")).toBe("220");
    expect(contractPowerVoltageSuggestion("3", "400", "V")).toBeUndefined();
    expect(contractPowerVoltageSuggestion("1", "230", "V")).toBeUndefined();
  });
});

describe("3상 부하전류", () => {
  it("공식 예제와 일치", () => {
    const P = 45000;
    const V = 380;
    const pf = 0.85;
    const eta = 0.92;
    const expected = P / (SQRT_3 * V * pf * eta);
    const out = calculateThreePhaseCurrent(
      { power: "45", powerUnit: "kW", voltage: "380", voltageUnit: "V", pf: "0.85", powerBasis: "mechanical-output", efficiency: "0.92" },
      2,
    );
    expect(primaryNumber(out)).toBeCloseTo(expected, 2);
  });

  it("380V 30kW 역률 0.9 효율 1은 50.64A", () => {
    const out = calculateThreePhaseCurrent(
      { power: "30", powerUnit: "kW", voltage: "380", voltageUnit: "V", pf: "0.9", efficiency: "1" },
      2,
    );
    expect(primaryNumber(out)).toBeCloseTo(50.64, 2);
  });

  it("효율 0.92면 같은 30kW는 55.05A", () => {
    const out = calculateThreePhaseCurrent(
      { power: "30", powerUnit: "kW", voltage: "380", voltageUnit: "V", pf: "0.9", powerBasis: "mechanical-output", efficiency: "0.92" },
      2,
    );
    expect(primaryNumber(out)).toBeCloseTo(55.05, 2);
  });

  it("380V 역률 0.9 효율 1 표가 계산기와 같다", () => {
    const rows = getCalculatorGuide("three-phase-current")?.lookup?.rows ?? [];
    expect(rows.map((row) => row[0])).toEqual(["10 kW", "20 kW", "30 kW", "50 kW", "100 kW"]);
    for (const [power, amps] of rows) {
      const out = calculateThreePhaseCurrent(
        { power: power.replace(" kW", ""), powerUnit: "kW", voltage: "380", voltageUnit: "V", pf: "0.9", efficiency: "1" },
        2,
      );
      expect(`${primaryNumber(out).toFixed(2)} A`).toBe(amps);
    }
  });
});

describe("kW/kVA/HP", () => {
  it("30 kW PF 0.8 = 37.5 kVA", () => {
    const out = calculateKwKvaHp({ mode: "from-kw", power: "30", powerUnit: "kW", pf: "0.8" }, 2);
    expect(out.ok).toBe(true);
    if (out.ok) {
      const kva = out.metrics.find((m) => m.id === "kva");
      expect(Number(kva?.value)).toBeCloseTo(37.5, 2);
      const hp = out.metrics.find((m) => m.id === "hp");
      expect(Number(hp?.value)).toBeCloseTo(30000 / WATTS_PER_HP, 2);
    }
  });

  it("100kW 역률 0.8은 125kVA, 반대는 100kW", () => {
    const forward = calculateKwKvaHp({ mode: "from-kw", power: "100", powerUnit: "kW", pf: "0.8" }, 2);
    expect(forward.ok).toBe(true);
    if (forward.ok) {
      expect(Number(forward.metrics.find((m) => m.id === "kva")?.value)).toBeCloseTo(125, 2);
    }
    const back = calculateKwKvaHp({ mode: "from-kva", kva: "125", pf: "0.8" }, 2);
    expect(back.ok).toBe(true);
    if (back.ok) {
      expect(Number(back.metrics.find((m) => m.id === "kw")?.value)).toBeCloseTo(100, 2);
    }
  });
});

describe("역률", () => {
  it("80 kW / 100 kVA = 0.8, Q=60", () => {
    const out = calculatePowerFactor({ mode: "from-power", kw: "80", kva: "100" }, 2);
    expect(out.ok).toBe(true);
    if (out.ok) {
      expect(Number(out.metrics.find((m) => m.id === "pf")?.value)).toBeCloseTo(0.8, 3);
      expect(Number(out.metrics.find((m) => m.id === "q")?.value)).toBeCloseTo(60, 2);
    }
  });

  it("P > S 거부", () => {
    const out = calculatePowerFactor({ mode: "from-power", kw: "120", kva: "100" }, 2);
    expect(out.ok).toBe(false);
  });
});

describe("변압기 부하율", () => {
  it("800/1000 = 80%", () => {
    const out = calculateTransformerLoad({ ratedKva: "1000", loadMode: "kw", loadKw: "720", pf: "0.9" }, 2);
    expect(primaryNumber(out)).toBeCloseTo(80, 2);
  });

  it("500kVA에 300kW 역률 0.8은 75%", () => {
    const out = calculateTransformerLoad({ ratedKva: "500", loadMode: "kw", loadKw: "300", pf: "0.8" }, 2);
    expect(primaryNumber(out)).toBeCloseTo(75, 2);
    if (out.ok) {
      expect(Number(out.metrics.find((m) => m.id === "load")?.value)).toBeCloseTo(375, 2);
    }
  });

  it("정격 초과를 자동 과부하 판정하지 않는다", () => {
    const out = calculateTransformerLoad({ ratedKva: "100", loadMode: "kva", loadKva: "120" }, 2);
    expect(out.ok).toBe(true);
    expect(primaryNumber(out)).toBeCloseTo(120, 2);
    if (out.ok) expect(out.warnings.some((w) => w.level === "error" || w.title.includes("높은 부하율"))).toBe(false);
  });
});

describe("전압강하", () => {
  it("3상 저항 근사 예제", () => {
    const expected = (SQRT_3 * 80 * 80 * 0.727) / 1000;
    const out = calculateVoltageDrop(
      {
        phase: "3",
        current: "80",
        length: "80",
        lengthUnit: "m",
        voltage: "380",
        voltageUnit: "V",
        rMode: "ohm",
        resistance: "0.727",
        resistanceUnit: "ohm/km",
      },
      2,
    );
    expect(primaryNumber(out)).toBeCloseTo(expected, 2);
    if (out.ok) {
      expect(Number(out.metrics.find((m) => m.id === "dv")?.value)).toBeCloseTo(8.06, 2);
      expect(Number(out.metrics.find((m) => m.id === "pct")?.value)).toBeCloseTo(2.12, 2);
      expect(Number(out.metrics.find((m) => m.id === "vend")?.value)).toBeCloseTo(371.94, 2);
    }
  });
});

describe("도체 저항", () => {
  it("구리 10 mm² 1 km ≈ 1.75 Ω", () => {
    const out = calculateCableResistance({ material: "cu", area: "10", length: "1", lengthUnit: "km" }, 4);
    expect(out.ok).toBe(true);
    if (out.ok) {
      expect(Number(out.metrics.find((m) => m.id === "R")?.value)).toBeCloseTo(1.75, 2);
    }
  });
});

describe("차단기 참고", () => {
  it("여유율 적용", () => {
    const out = calculateBreakerReference({ current: "80", margin: "1.25" }, 2);
    expect(primaryNumber(out)).toBeCloseTo(100, 2);
  });
});

describe("UPS 백업시간", () => {
  it("에너지 수지 예제", () => {
    const minutes = ((384 * 100 * 0.92 * 0.8) / 20000) * 60;
    const out = calculateUpsBackup(
      {
        mode: "battery",
        batteryV: "384",
        ah: "100",
        load: "20",
        loadUnit: "kW",
        powerBasis: "mechanical-output", efficiency: "0.92",
        dod: "0.8",
      },
      1,
    );
    expect(primaryNumber(out)).toBeCloseTo(minutes, 1);
  });
});

describe("UPS 용량", () => {
  it("여유와 역률을 반영", () => {
    const out = calculateUpsCapacity({ loadKw: "40", pf: "0.8", growth: "0.25", outputPf: "0.9" }, 2);
    expect(out.ok).toBe(true);
    const designKw = 40 * 1.25;
    const expected = Math.max(designKw / 0.8, designKw / 0.9);
    expect(primaryNumber(out)).toBeCloseTo(expected, 2);
  });
});

describe("발전기 부하율", () => {
  it("320/500 = 64%", () => {
    const out = calculateGeneratorLoad({
      ratingType: "prime",
      ratedMode: "kw",
      ratedKw: "500",
      pf: "0.8",
      loadKw: "320",
    }, 2);
    expect(primaryNumber(out)).toBeCloseTo(64, 2);
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    expect(out.interpretation).toContain("64%");
    expect(out.interpretation).toContain("제조사 운전 조건");
    expect(out.interpretation).not.toContain("60~80");
    expect(out.interpretation).not.toContain("연속 운전 구간");
    const example = getFormulaById("formula-generator-load")?.example.result ?? "";
    expect(example).toContain("64%");
    expect(example).not.toContain("연속 운전 구간");
    expect(example).not.toContain("60~80");
    const card = getFormulaById("formula-generator-load");
    expect(card?.warnings.join(" ")).toContain("참고 조건");
    expect(card?.warnings.join(" ")).toContain("공통 운전 한계가 아닙니다");
    expect(card?.warnings.join(" ")).not.toContain("대략 30% 미만");
  });

  it("안내 표의 부하율은 계산 결과와 같다", () => {
    const rows = getCalculatorGuide("generator-load")?.lookup?.rows ?? [];
    const cases = [
      { ratedKw: "250", loadKw: "190", ratingType: "prime", label: "프라임 250 kW" },
      { ratedKw: "400", loadKw: "90", ratingType: "standby", label: "스탠바이 400 kW" },
      { ratedKw: "200", loadKw: "40", ratingType: "prime", label: "프라임 200 kW" },
      { ratedKw: "200", loadKw: "230", ratingType: "prime", label: "프라임 200 kW" },
    ];
    for (const item of cases) {
      const out = calculateGeneratorLoad(
        { ratingType: item.ratingType, ratedMode: "kw", ratedKw: item.ratedKw, pf: "0.8", loadKw: item.loadKw },
        2,
      );
      expect(out.ok).toBe(true);
      if (!out.ok) return;
      const primary = out.metrics.find((metric) => metric.primary);
      const shown = rows.find((row) => row[0] === item.label && row[1] === `${item.loadKw} kW`);
      expect(shown?.[2]).toBe(`${primary?.value}%`);
    }
    const fromKva = calculateGeneratorLoad(
      { ratingType: "prime", ratedMode: "kva", ratedKva: "625", pf: "0.8", loadKw: "320" },
      2,
    );
    expect(primaryNumber(fromKva)).toBeCloseTo(64, 2);
  });
});

describe("월간 사용량", () => {
  it("일수 보정 비교", () => {
    const out = calculateMonthlyEnergy(
      {
        energy1: "12000",
        days1: "31",
        energy2: "15000",
        days2: "28",
        price: "140",
        demand1: "0",
        demand2: "0",
        normalize: "yes",
      },
      1,
    );
    expect(out.ok).toBe(true);
    const n1 = (12000 / 31) * 30;
    const n2 = (15000 / 28) * 30;
    if (out.ok) {
      expect(Number(String(out.metrics.find((m) => m.id === "delta")?.value).replace(/,/g, ""))).toBeCloseTo(n2 - n1, 0);
    }
  });
});

function shownMetric(outcome: CalculationResult, id: string): string {
  const found = outcome.metrics.find((item) => item.id === id);
  if (!found) throw new Error(id);
  const value = String(found.value);
  const unit = found.unit ?? "";
  if (unit === "" || unit === "—") return value;
  if (unit === "%") return `${value}%`;
  return `${value} ${unit}`;
}

describe("2차 콘텐츠 안내 예제", () => {
  it("단락 안내 표는 변압기만·케이블 포함 결과와 같다", () => {
    const rows = getCalculatorGuide("short-circuit")?.lookup?.rows ?? [];
    const common = {
      voltage: "380",
      voltageUnit: "V",
      cFactor: "1.05",
      includeTr: "yes",
      trXr: "8",
      includeSource: "no",
      includeGen: "no",
      includeMotor: "no",
    };
    const cases = [
      { trKva: "500", trZpct: "4.5", includeCable: "no", label: "500 kVA · %Z 4.5 · 케이블 제외" },
      {
        trKva: "500",
        trZpct: "4.5",
        includeCable: "yes",
        cableM: "40",
        cableR: "0.193",
        cableX: "0.075",
        label: "같은 변압기 · 케이블 40 m",
      },
      { trKva: "200", trZpct: "4", includeCable: "no", label: "200 kVA · %Z 4 · 케이블 제외" },
    ];
    for (const item of cases) {
      const input: Record<string, string> = { ...common, trKva: item.trKva, trZpct: item.trZpct, includeCable: item.includeCable };
      if (item.cableM && item.cableR && item.cableX) {
        input.cableM = item.cableM;
        input.cableR = item.cableR;
        input.cableX = item.cableX;
      }
      const out = calculateShortCircuit(input, 2);
      expect(out.ok).toBe(true);
      if (!out.ok) return;
      const row = rows.find((entry) => entry[0] === item.label);
      expect(row?.[1]).toBe(shownMetric(out, "ik"));
      expect(row?.[2]).toBe(shownMetric(out, "ip"));
    }
  });

  it("허용전류 안내 표는 입력 Iz와 계수의 곱과 같다", () => {
    const rows = getCalculatorGuide("cable-ampacity")?.lookup?.rows ?? [];
    const cases = [
      { designCurrent: "120", iz: "145", kTemp: "0.91", kGroup: "0.7", kOther: "1", label: "Ib 120 A · Iz 145 A · 0.91×0.7×1" },
      { designCurrent: "64", iz: "98", kTemp: "1", kGroup: "0.85", kOther: "0.96", label: "Ib 64 A · Iz 98 A · 1×0.85×0.96" },
    ];
    for (const item of cases) {
      const out = calculateCableAmpacityReview(item, 2);
      expect(out.ok).toBe(true);
      if (!out.ok) return;
      const row = rows.find((entry) => entry[0] === item.label);
      expect(row?.[1]).toBe(shownMetric(out, "izp"));
      expect(row?.[2]).toBe(shownMetric(out, "ratio"));
    }
  });

  it("도체 저항 안내 표는 20°C 근사와 같다", () => {
    const rows = getCalculatorGuide("cable-resistance")?.lookup?.rows ?? [];
    const cases = [
      { material: "al", area: "70", length: "45", lengthUnit: "m", label: "알루미늄 70 mm² · 45 m" },
      { material: "cu", area: "6", length: "25", lengthUnit: "m", label: "구리 6 mm² · 25 m" },
    ];
    for (const item of cases) {
      const out = calculateCableResistance(item, 2);
      expect(out.ok).toBe(true);
      if (!out.ok) return;
      const row = rows.find((entry) => entry[0] === item.label);
      expect(row?.[1]).toBe(shownMetric(out, "R"));
      expect(row?.[2]).toBe(shownMetric(out, "rkm"));
    }
  });

  it("월간 사용량 안내 표는 원시 차이와 30일 환산과 같다", () => {
    const rows = getCalculatorGuide("monthly-energy")?.lookup?.rows ?? [];
    const raw = calculateMonthlyEnergy(
      { energy1: "8600", days1: "30", energy2: "7900", days2: "30", normalize: "no", price: "0", demand1: "0", demand2: "0" },
      2,
    );
    const scaled = calculateMonthlyEnergy(
      { energy1: "22000", days1: "31", energy2: "24100", days2: "28", normalize: "yes", price: "150", demand1: "0", demand2: "0" },
      2,
    );
    expect(raw.ok && scaled.ok).toBe(true);
    if (!raw.ok || !scaled.ok) return;
    expect(rows[0]?.[1]).toBe(shownMetric(raw, "delta"));
    expect(rows[0]?.[2]).toBe(shownMetric(raw, "pct"));
    expect(rows[1]?.[1]).toBe(shownMetric(scaled, "delta"));
    expect(rows[1]?.[2]).toBe(shownMetric(scaled, "pct"));
    expect(shownMetric(scaled, "cost")).toBe("679,666 원");
    expect(getCalculatorGuide("monthly-energy")?.walkthrough?.lines.join(" ")).toContain("679,666원");
  });

  it("변압기 전류 안내 표는 3상 전부하 전류와 같다", () => {
    const rows = getCalculatorGuide("transformer-current")?.lookup?.rows ?? [];
    const cases = [
      { ratedKva: "750", vPrimary: "6600", vSecondary: "380", label: "750 kVA · 6,600 / 380 V" },
      { ratedKva: "300", vPrimary: "22900", vSecondary: "380", label: "300 kVA · 22,900 / 380 V" },
    ];
    for (const item of cases) {
      const out = calculateTransformerCurrents(item, 2);
      expect(out.ok).toBe(true);
      if (!out.ok) return;
      const row = rows.find((entry) => entry[0] === item.label);
      expect(row?.[1]).toBe(shownMetric(out, "i2"));
      expect(row?.[2]).toBe(shownMetric(out, "i1"));
    }
  });

  it("역률 보상 안내 표는 kvar와 전류 감소와 같다", () => {
    const rows = getCalculatorGuide("power-factor-correction")?.lookup?.rows ?? [];
    const cases = [
      { powerKw: "45", pfNow: "0.72", pfTarget: "0.9", phase: "1", voltage: "220", voltageUnit: "V", label: "45 kW · 0.72→0.90 · 단상 220 V" },
      { powerKw: "80", pfNow: "0.85", pfTarget: "0.98", phase: "3", voltage: "380", voltageUnit: "V", label: "80 kW · 0.85→0.98 · 3상 380 V" },
    ];
    for (const item of cases) {
      const out = calculatePowerFactorCorrection(item, 2);
      expect(out.ok).toBe(true);
      if (!out.ok) return;
      const row = rows.find((entry) => entry[0] === item.label);
      expect(row?.[1]).toBe(shownMetric(out, "qc"));
      expect(row?.[2]).toBe(shownMetric(out, "di"));
    }
  });

  it("상 불평형 안내 표는 평균편차와 같다", () => {
    const rows = getCalculatorGuide("phase-unbalance")?.lookup?.rows ?? [];
    const loaded = calculatePhaseUnbalance(
      { unbalanceMethod: "avg-dev", vr: "376", vs: "389", vt: "371", ir: "210", is: "160", it: "95" },
      2,
    );
    const balanced = calculatePhaseUnbalance({ unbalanceMethod: "avg-dev", vr: "400", vs: "400", vt: "400" }, 2);
    expect(loaded.ok && balanced.ok).toBe(true);
    if (!loaded.ok || !balanced.ok) return;
    expect(rows[0]?.[1]).toBe(shownMetric(loaded, "vunb"));
    expect(rows[0]?.[2]).toBe(shownMetric(loaded, "iunb"));
    expect(rows[1]?.[1]).toBe(shownMetric(balanced, "vunb"));
    expect(balanced.metrics.find((item) => item.id === "iunb")).toBeUndefined();
  });

  it("배터리 안내 표는 에너지 수지 Ah와 같다", () => {
    const rows = getCalculatorGuide("battery-capacity")?.lookup?.rows ?? [];
    const control = calculateBatteryAh(
      { loadW: "1200", dcV: "48", hours: "2", etaInv: "0.9", etaBatt: "0.85", aging: "0.8", dod: "0.5", cellV: "12", moduleAh: "100" },
      2,
    );
    const plain = calculateBatteryAh(
      { loadW: "800", dcV: "24", hours: "4", etaInv: "1", etaBatt: "1", aging: "1", dod: "1" },
      2,
    );
    expect(control.ok && plain.ok).toBe(true);
    if (!control.ok || !plain.ok) return;
    expect(rows[0]?.[1]).toBe(shownMetric(control, "ah"));
    expect(rows[0]?.[2]).toBe(shownMetric(control, "e"));
    expect(shownMetric(control, "series")).toBe("4 셀");
    expect(shownMetric(control, "parallel")).toBe("2 회");
    expect(rows[1]?.[1]).toBe(shownMetric(plain, "ah"));
    expect(rows[1]?.[2]).toBe(shownMetric(plain, "e"));
  });

  it("안내 문장과 링크는 해당 계산기에만 있고 실제 경로다", () => {
    const markers = [
      ["short-circuit", "17,726 A"],
      ["cable-ampacity", "92.37 A"],
      ["cable-resistance", "0.4029 Ω/km"],
      ["monthly-energy", "4,531.11 kWh"],
      ["transformer-current", "1,139.51 A"],
      ["power-factor-correction", "21.58 kvar"],
      ["phase-unbalance", "38.71%"],
      ["battery-capacity", "163.4 Ah"],
    ] as const;
    const paths = new Set(sitemapEntries());
    const others = ["generator-load", "thd", "three-phase-current", "single-phase-current"];
    for (const [slug, marker] of markers) {
      const guide = getCalculatorGuide(slug);
      expect(JSON.stringify(guide)).toContain(marker);
      for (const other of [...markers.map((item) => item[0]).filter((item) => item !== slug), ...others]) {
        expect(JSON.stringify(getCalculatorGuide(other) ?? {})).not.toContain(marker);
      }
      expect(guide?.links?.length).toBeGreaterThanOrEqual(3);
      for (const link of guide?.links ?? []) {
        expect(paths.has(link.href)).toBe(true);
      }
      const tool = getToolBySlug(slug);
      expect(tool?.faqs.length).toBeGreaterThanOrEqual(2);
      expect(tool?.faqs.length).toBeLessThanOrEqual(
        slug === 'cable-ampacity' || slug === 'monthly-energy' ? 6 : 4,
      );
    }
  });
});

function articleText(slug: string): string {
  const article = getArticleBySlug(slug);
  if (!article) throw new Error(slug);
  return JSON.stringify(article);
}

describe("참고자료 3차 예제", () => {
  it("케이블 기초의 Ib와 Iz'는 계산기와 같고 굵기 순서 글을 반복하지 않는다", () => {
    const current = calculateThreePhaseCurrent(
      { power: "12", powerUnit: "kW", voltage: "380", voltageUnit: "V", pf: "0.95", efficiency: "1" },
      2,
    );
    const ampacity = calculateCableAmpacityReview(
      { designCurrent: "19.19", iz: "25", kTemp: "1", kGroup: "0.8", kOther: "1" },
      2,
    );
    expect(current.ok && ampacity.ok).toBe(true);
    if (!current.ok || !ampacity.ok) return;
    const text = articleText("cable-sizing-basics");
    expect(text).toContain(shownMetric(current, "current"));
    expect(text).toContain(shownMetric(ampacity, "izp"));
    expect(text).toContain(shownMetric(ampacity, "ratio"));
    const basics = getArticleBySlug("cable-sizing-basics");
    expect(basics?.relatedToolIds).toContain("tool-cable-sizing");
    expect(getToolBySlug("cable-sizing")?.href).toBe("/tools/electrical/cable-sizing");
    expect(text).not.toContain("보정된 허용전류가 설계 전류보다");
    expect(text).not.toContain("80.44");
    expect(articleText("cable-sizing")).toContain("80.44");
  });

  it("CT 글의 200/5A와 400/5A는 계산기와 같고 80A→4A 예제를 반복하지 않는다", () => {
    const ct200 = calculateCtRatio({ loadCurrent: "150", primary: "200", secondary: "5" }, 2);
    const ct400 = calculateCtRatio({ loadCurrent: "150", primary: "400", secondary: "5" }, 2);
    expect(ct200.ok && ct400.ok).toBe(true);
    if (!ct200.ok || !ct400.ok) return;
    const text = articleText("ct-ratio");
    expect(text).toContain(shownMetric(ct200, "i2"));
    expect(text).toContain(shownMetric(ct400, "i2"));
    expect(getArticleBySlug("ct-ratio")?.relatedArticleIds).toContain("art-ct-100-5");
    expect(getArticleById("art-ct-100-5")?.href).toBe("/references/ct-100-5a");
    expect(text).not.toContain("80 / 20");
    expect(text).not.toContain("이상 2차 전류는 4 A");
    expect(articleText("ct-100-5a")).toContain("4 A");
  });

  it("UPS 용량 글의 kVA와 84.79분은 서로 다른 계산기와 같다", () => {
    const capacity = calculateUpsCapacity(
      { mode: "basic", loadKw: "40", pf: "0.9", growth: "0.2", outputPf: "0.9" },
      2,
    );
    const backup = calculateUpsBackup(
      {
        mode: "battery",
        batteryV: "384",
        ah: "100",
        load: "20",
        loadUnit: "kW",
        powerBasis: "mechanical-output", efficiency: "0.92",
        dod: "0.8",
        aging: "1",
      },
      2,
    );
    expect(capacity.ok && backup.ok).toBe(true);
    if (!capacity.ok || !backup.ok) return;
    const text = articleText("ups-sizing");
    expect(text).toContain(shownMetric(capacity, "kva"));
    expect(text).toContain(`${backup.metrics.find((item) => item.id === "min")?.value}분`);
    expect(text).toContain(shownMetric(backup, "usable"));
    expect(text).toContain("38.4 kWh");
    const ups = getArticleBySlug("ups-sizing");
    expect(ups?.relatedToolIds).toEqual(expect.arrayContaining(["tool-ups-capacity", "tool-ups-backup-time"]));
    expect(getToolBySlug("ups-capacity")?.href).toBe("/tools/facility/ups-capacity");
    expect(getToolBySlug("ups-backup-time")?.href).toBe("/tools/facility/ups-backup-time");
  });

  it("낮은 역률 글은 100kVA·60kW와 전류가 맞고 설치 위치 절차를 다른 글에 둔다", () => {
    const pf = calculatePowerFactor({ mode: "from-power", kw: "60", kva: "100" }, 2);
    const atLoad = calculateThreePhaseCurrent(
      { power: "60", powerUnit: "kW", voltage: "380", voltageUnit: "V", pf: "0.6", efficiency: "1" },
      2,
    );
    const atUnity = calculateThreePhaseCurrent(
      { power: "60", powerUnit: "kW", voltage: "380", voltageUnit: "V", pf: "1", efficiency: "1" },
      2,
    );
    expect(pf.ok && atLoad.ok && atUnity.ok).toBe(true);
    if (!pf.ok || !atLoad.ok || !atUnity.ok) return;
    const text = articleText("poor-power-factor");
    expect(text).toContain(shownMetric(pf, "q"));
    expect(text).toContain(shownMetric(atLoad, "current"));
    expect(text).toContain(shownMetric(atUnity, "current"));
    expect(getArticleBySlug("poor-power-factor")?.relatedArticleIds).toContain("art-pfc-location");
    expect(getArticleById("art-pfc-location")?.href).toBe("/references/power-factor-correction-location");
    expect(text).not.toContain("부하 근처 또는 수전반");
  });

  it("전압강하 원리 글은 8.06V 예제를 유지하고 출처 없는 한도 문장을 빼었다", () => {
    const out = calculateVoltageDrop(
      {
        phase: "3",
        current: "80",
        length: "80",
        lengthUnit: "m",
        voltage: "380",
        voltageUnit: "V",
        rMode: "ohm",
        resistance: "0.727",
        resistanceUnit: "ohm/km",
      },
      2,
    );
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    const text = articleText("voltage-drop-principles");
    expect(text).toContain(`${out.metrics.find((item) => item.id === "dv")?.value} V`);
    expect(text).toContain(`${out.metrics.find((item) => item.id === "pct")?.value}%`);
    expect(text).toContain(`${out.metrics.find((item) => item.id === "vend")?.value} V`);
    expect(text).not.toContain("많은 프로젝트");
    expect(articleText("voltage-drop")).toContain("1.46%");
  });
});

describe("참고 알림 문구", () => {
  it("발전기 30%·70%는 부하율을 바꾸지 않는 참고 알림이다", () => {
    const low = calculateGeneratorLoad(
      { ratingType: "standby", ratedMode: "kw", ratedKw: "400", pf: "0.8", loadKw: "90" },
      2,
    );
    const high = calculateGeneratorLoad(
      { ratingType: "standby", ratedMode: "kw", ratedKw: "400", pf: "0.8", loadKw: "320" },
      2,
    );
    expect(low.ok && high.ok).toBe(true);
    if (!low.ok || !high.ok) return;
    expect(primaryNumber(low)).toBeCloseTo(22.5, 2);
    expect(primaryNumber(high)).toBeCloseTo(80, 2);
    const lowText = low.warnings.map((item) => item.message).join(" ");
    const highText = high.warnings.map((item) => item.message).join(" ");
    expect(lowText).toContain("참고 알림 조건");
    expect(lowText).toContain("판정값이 아닙니다");
    expect(lowText).not.toContain("장시간 30% 미만 운전 시");
    expect(highText).toContain("참고 알림 조건");
    expect(highText).toContain("공통 운전 한계가 아닙니다");
    expect(highText).not.toContain("제한 시간 비상 운전용입니다");
    const guide = JSON.stringify(getCalculatorGuide("generator-load"));
    expect(guide).toContain("참고 알림");
    expect(guide).toContain("공통 운전 한계가 아니고");
    expect(guide).not.toContain("두지 말라는");
  });

  it("역률 0.9·0.7은 참고 안내이고 전류 계산기의 0.7 안내와 맞다", () => {
    const mid = calculatePowerFactor({ mode: "from-power", kw: "80", kva: "100" }, 2);
    const low = calculatePowerFactor({ mode: "from-power", kw: "60", kva: "100" }, 2);
    const high = calculatePowerFactor({ mode: "from-power", kw: "95", kva: "100" }, 2);
    const current = calculateThreePhaseCurrent(
      { power: "60", powerUnit: "kW", voltage: "380", voltageUnit: "V", pf: "0.6", efficiency: "1" },
      2,
    );
    expect(mid.ok && low.ok && high.ok && current.ok).toBe(true);
    if (!mid.ok || !low.ok || !high.ok || !current.ok) return;
    expect(primaryNumber(mid)).toBeCloseTo(0.8, 3);
    expect(primaryNumber(low)).toBeCloseTo(0.6, 3);
    const midText = mid.warnings.map((item) => item.message).join(" ");
    const lowText = low.warnings.map((item) => item.message).join(" ");
    expect(midText).toContain("참고 안내 조건");
    expect(midText).toContain("피상전력과 전류");
    expect(midText).not.toContain("수전 계약과 변압기");
    expect(mid.warnings).toHaveLength(1);
    expect(low.warnings).toHaveLength(2);
    expect(lowText).toContain("단상·3상 전류 계산기");
    expect(high.warnings.filter((item) => item.title.includes("역률"))).toHaveLength(0);
    expect(current.warnings.map((item) => item.message).join(" ")).toContain("선전류와 필요 kVA");
    expect(current.warnings.map((item) => item.message).join(" ")).not.toContain("합격선");
  });

  it("변압기 80% 문장과 UPS 예제 표기는 계산기 출력과 같다", () => {
    const transformer = getFormulaById("formula-transformer-load");
    expect(transformer?.warnings.join(" ")).not.toContain("상시 80% 이상");
    expect(transformer?.warnings.join(" ")).toContain("냉각 방식");
    expect(transformer?.example.result).toContain("80%");
    const backup = getFormulaById("formula-ups-backup");
    expect(backup?.example.steps.join(" ")).toContain("84.79분");
    expect(backup?.example.result).toBe("84.79분");
    expect(`${backup?.example.steps.join(" ")}${backup?.example.result}`).not.toContain("약 85분");
    expect(`${backup?.example.steps.join(" ")}${backup?.example.result}`).not.toContain("84.8분");
    const capacity = getFormulaById("formula-ups-capacity");
    expect(capacity?.example.result).toBe("53.33 kVA");
    expect(capacity?.example.steps.join(" ")).toContain("53.33 kVA");
    expect(articleText("ups-on-generator")).toContain("53.33 kVA");
    expect(articleText("ups-on-generator")).not.toContain("53.3kVA");
    const calculated = calculateUpsBackup(
      { mode: "battery", batteryV: "384", ah: "100", load: "20", loadUnit: "kW", powerBasis: "mechanical-output", efficiency: "0.92", dod: "0.8", aging: "1" },
      2,
    );
    const kva = calculateUpsCapacity({ mode: "basic", loadKw: "40", pf: "0.9", growth: "0.2", outputPf: "0.9" }, 2);
    expect(calculated.ok && kva.ok).toBe(true);
    if (!calculated.ok || !kva.ok) return;
    expect(backup?.example.result).toBe(`${calculated.metrics.find((item) => item.id === "min")?.value}분`);
    expect(capacity?.example.result).toBe(shownMetric(kva, "kva"));
  });

  it("모터 5배·8배는 정격전류의 참고 배수이고 확정 기동전류가 아니다", () => {
    const out = calculateMotorCurrent(
      { phase: "3", power: "30", powerUnit: "kW", voltage: "380", voltageUnit: "V", pf: "0.85", powerBasis: "mechanical-output", efficiency: "0.92" },
      2,
    );
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    const raw = 30000 / (Math.sqrt(3) * 380 * 0.85 * 0.92);
    const low = out.metrics.find((item) => item.id === "startLow");
    const high = out.metrics.find((item) => item.id === "startHigh");
    expect(Number(String(low?.value).replace(/,/g, ""))).toBeCloseTo(Math.round(raw * 5 * 100) / 100, 2);
    expect(Number(String(high?.value).replace(/,/g, ""))).toBeCloseTo(Math.round(raw * 8 * 100) / 100, 2);
    expect(low?.label).toContain("DOL 참고");
    expect(high?.label).toContain("DOL 참고");
    expect(`${low?.label}${high?.label}`).not.toContain("하한");
    expect(`${low?.label}${high?.label}`).not.toContain("상한");
    expect(out.interpretation).toContain("확정 기동전류가 아닙니다");
    expect(out.interpretation).toContain("명판");
  });
});

describe("남은 참고 알림", () => {
  it("임계값은 유지하고 적합 기준으로 말하지 않는다", () => {
    const parallel = calculateTransformerParallel(
      { s1: "1000", z1: "5", s2: "1000", z2: "6", loadKva: "800" },
      2,
    );
    const close = calculateTransformerParallel(
      { s1: "1000", z1: "5", s2: "1000", z2: "5.2", loadKva: "800" },
      2,
    );
    const bigCurrent = calculateSinglePhaseCurrent(
      { power: "100", powerUnit: "kW", voltage: "220", voltageUnit: "V", pf: "1", efficiency: "1" },
      2,
    );
    const shortBackup = calculateUpsBackup(
      { mode: "battery", batteryV: "384", ah: "100", load: "400", loadUnit: "kW", powerBasis: "mechanical-output", efficiency: "0.92", dod: "0.8", aging: "1" },
      2,
    );
    const longBackup = calculateUpsBackup(
      { mode: "battery", batteryV: "384", ah: "100", load: "5", loadUnit: "kW", powerBasis: "mechanical-output", efficiency: "0.92", dod: "0.8", aging: "1" },
      2,
    );
    const swing = calculateMonthlyEnergy(
      { energy1: "100", days1: "30", energy2: "140", days2: "30", price: "0", demand1: "0", demand2: "0", normalize: "no" },
      2,
    );
    const calm = calculateMonthlyEnergy(
      { energy1: "100", days1: "30", energy2: "110", days2: "30", price: "0", demand1: "0", demand2: "0", normalize: "no" },
      2,
    );
    expect(parallel.ok && close.ok && bigCurrent.ok && shortBackup.ok && longBackup.ok && swing.ok && calm.ok).toBe(true);
    if (!parallel.ok || !close.ok || !bigCurrent.ok || !shortBackup.ok || !longBackup.ok || !swing.ok || !calm.ok) return;
    expect(parallel.warnings.some((item) => item.message.includes("참고 알림") && item.message.includes("병렬 적합 기준이 아닙니다"))).toBe(true);
    expect(close.warnings.some((item) => item.title === "%Z 차이")).toBe(false);
    expect(bigCurrent.warnings.some((item) => item.message.includes("400 A") && item.message.includes("허용 한도가 아닙니다"))).toBe(true);
    expect(primaryNumber(bigCurrent)).toBeGreaterThan(400);
    expect(shortBackup.warnings.some((item) => item.message.includes("5분") && item.message.includes("기준이 아닙니다"))).toBe(true);
    expect(Number(String(shortBackup.metrics.find((item) => item.id === "min")?.value))).toBeLessThan(5);
    expect(longBackup.warnings.some((item) => item.message.includes("180분") && item.message.includes("백업 상한이 아닙니다"))).toBe(true);
    expect(Number(String(longBackup.metrics.find((item) => item.id === "min")?.value).replace(/,/g, ""))).toBeGreaterThan(180);
    expect(swing.warnings.some((item) => item.message.includes("30%") && item.message.includes("판정값이 아닙니다"))).toBe(true);
    expect(calm.warnings.some((item) => item.title === "큰 변동")).toBe(false);
  });
});

describe("전동기 슬립·동기속도", () => {
  it("4극 60Hz 1750RPM 기본 예시로 슬립을 계산한다", () => {
    const out = calculateMotorSlip(
      { calcMode: "from-rpm", freqPreset: "60", poles: "4", rpm: "1750" },
      2,
    );
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    expect(Number(String(out.metrics.find((m) => m.id === "ns")?.value).replace(/,/g, ""))).toBe(1800);
    expect(Number(String(out.metrics.find((m) => m.id === "slip")?.value).replace(/,/g, ""))).toBeCloseTo(2.78, 2);
    expect(out.interpretation).toContain("1800");
    expect(getCalculatorGuide("motor-slip")?.lookup?.rows.some((row) => row[0] === "4극")).toBe(true);
    expect(getToolBySlug("motor-slip")?.href).toBe("/tools/electrical/motor-slip");
    expect(getToolBySlug("motor-slip")?.metaTitle).toContain("슬립");
    expect(getFormulaById("formula-motor-slip")?.example.result).toContain("2.78");
  });

  it("슬립률 입력으로 실제 회전수를 역산한다", () => {
    const out = calculateMotorSlip(
      { calcMode: "from-slip", freqPreset: "50", poles: "4", slipPct: "3" },
      2,
    );
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    expect(Number(String(out.metrics.find((m) => m.id === "ns")?.value).replace(/,/g, ""))).toBe(1500);
    expect(Number(String(out.metrics.find((m) => m.id === "rpm")?.value).replace(/,/g, ""))).toBeCloseTo(1455, 2);
  });

  it("잘못된 극수와 빈 회전수를 거절한다", () => {
    const badPoles = calculateMotorSlip(
      { calcMode: "from-rpm", freqPreset: "60", poles: "3", rpm: "1750" },
      2,
    );
    const emptyRpm = calculateMotorSlip(
      { calcMode: "from-rpm", freqPreset: "60", poles: "4", rpm: "" },
      2,
    );
    expect(badPoles.ok).toBe(false);
    expect(emptyRpm.ok).toBe(false);
    if (!badPoles.ok) expect(badPoles.fieldErrors?.poles).toBeTruthy();
    if (!emptyRpm.ok) expect(emptyRpm.fieldErrors?.rpm || emptyRpm.formError).toBeTruthy();
  });

  it("과동기·음수 슬립에 별도 안내를 붙인다", () => {
    const out = calculateMotorSlip(
      { calcMode: "from-rpm", freqPreset: "60", poles: "4", rpm: "1850" },
      2,
    );
    expect(out.ok).toBe(true);
    if (!out.ok) return;
    expect(Number(String(out.metrics.find((m) => m.id === "slip")?.value).replace(/,/g, ""))).toBeLessThan(0);
    expect(out.warnings.some((w) => w.message.includes("과동기") || w.message.includes("발전"))).toBe(true);
  });

  it("50·60Hz와 2~12극 동기속도가 120f/P와 같다", () => {
    const poles = [2, 4, 6, 8, 10, 12];
    for (const p of poles) {
      for (const freq of [50, 60] as const) {
        const out = calculateMotorSlip(
          { calcMode: "from-rpm", freqPreset: String(freq), poles: String(p), rpm: String((120 * freq) / p) },
          2,
        );
        expect(out.ok, `${freq}Hz ${p}극`).toBe(true);
        if (!out.ok) return;
        expect(Number(String(out.metrics.find((m) => m.id === "ns")?.value).replace(/,/g, ""))).toBe(
          (120 * freq) / p,
        );
        expect(Number(String(out.metrics.find((m) => m.id === "slip")?.value).replace(/,/g, ""))).toBeCloseTo(0, 2);
      }
    }
  });

  it("직접 주파수 입력과 정지·역산 음수 회전수를 처리한다", () => {
    const custom = calculateMotorSlip(
      { calcMode: "from-rpm", freqPreset: "custom", frequency: "45", poles: "4", rpm: "1300" },
      2,
    );
    expect(custom.ok).toBe(true);
    if (custom.ok) {
      expect(Number(String(custom.metrics.find((m) => m.id === "ns")?.value).replace(/,/g, ""))).toBe(1350);
      expect(Number(String(custom.metrics.find((m) => m.id === "slip")?.value).replace(/,/g, ""))).toBeCloseTo(
        ((1350 - 1300) / 1350) * 100,
        2,
      );
    }

    const stall = calculateMotorSlip(
      { calcMode: "from-rpm", freqPreset: "60", poles: "4", rpm: "0" },
      2,
    );
    expect(stall.ok).toBe(true);
    if (stall.ok) {
      expect(Number(String(stall.metrics.find((m) => m.id === "slip")?.value).replace(/,/g, ""))).toBeCloseTo(100, 2);
      expect(stall.warnings.some((w) => w.title.includes("정지") || w.message.includes("스톨"))).toBe(true);
    }

    const overSlip = calculateMotorSlip(
      { calcMode: "from-slip", freqPreset: "60", poles: "4", slipPct: "120" },
      2,
    );
    expect(overSlip.ok).toBe(true);
    if (overSlip.ok) {
      expect(Number(String(overSlip.metrics.find((m) => m.id === "rpm")?.value).replace(/,/g, ""))).toBeLessThan(0);
      expect(overSlip.warnings.some((w) => w.message.includes("음수") || w.message.includes("100%"))).toBe(true);
    }

    const badFreq = calculateMotorSlip(
      { calcMode: "from-rpm", freqPreset: "custom", frequency: "0", poles: "4", rpm: "1750" },
      2,
    );
    expect(badFreq.ok).toBe(false);
  });

  it("사이트맵·SEO·상호 링크가 Phase 1 범위를 만족한다", () => {
    const paths = sitemapEntries();
    expect(paths).toContain("/tools/electrical/motor-slip");
    expect(paths).toHaveLength(152);

    const slip = getToolBySlug("motor-slip");
    expect(slip?.metaTitle).toContain("슬립");
    expect(slip?.metaDescription).toContain("동기속도");
    expect(slip?.relatedToolIds).toEqual(
      expect.arrayContaining(["tool-motor-current", "tool-motor-starting", "tool-vfd-sizing"]),
    );
    expect(slip?.relatedArticleIds).toEqual(
      expect.arrayContaining(["art-motor-current", "art-motor-kw-input"]),
    );

    const breaker = getToolBySlug("breaker-current");
    const short = getToolBySlug("short-circuit");
    expect(breaker?.relatedToolIds).toContain("tool-short-circuit");
    expect(short?.relatedToolIds).toContain("tool-breaker-current");
    expect(breaker?.metaDescription).toContain("자동 선정");
    expect(short?.metaDescription).toContain("차단기");
    expect(short?.metaTitle).toContain("선정 아님");
    expect(getCalculatorGuide("breaker-current")?.cautions.some((c) => c.includes("자동 선정"))).toBe(true);
    expect(getCalculatorGuide("short-circuit")?.interpretation.some((p) => p.includes("자동 선정"))).toBe(true);
    expect(getCalculatorGuide("breaker-current")?.links?.some((l) => l.href === "/tools/electrical/short-circuit")).toBe(
      true,
    );
    expect(getCalculatorGuide("short-circuit")?.links?.some((l) => l.href === "/tools/electrical/breaker-current")).toBe(
      true,
    );
    expect(getArticleBySlug("motor-current")?.relatedToolIds).toContain("tool-motor-slip");
  });

  it("차단기·단락 엔진 숫자는 Phase 1 이전과 같다", () => {
    const breaker = calculateBreakerReference({ current: "87", margin: "1.25" }, 2);
    expect(breaker.ok).toBe(true);
    if (!breaker.ok) return;
    expect(primaryNumber(breaker)).toBeCloseTo(108.75, 2);
    expect(Number(String(breaker.metrics.find((m) => m.id === "near")?.value))).toBe(125);

    const withIcu = calculateBreakerReference(
      { current: "87", margin: "1.25", iscKa: "25", icuKa: "36" },
      2,
    );
    expect(withIcu.ok).toBe(true);
    if (withIcu.ok) {
      expect(Number(String(withIcu.metrics.find((m) => m.id === "isc")?.value))).toBe(25);
      expect(Number(String(withIcu.metrics.find((m) => m.id === "icu")?.value))).toBe(36);
    }

    const short = calculateShortCircuit(
      {
        voltage: "380",
        cFactor: "1.05",
        includeTr: "yes",
        trKva: "500",
        trZpct: "4.5",
        trXr: "8",
        includeCable: "no",
        includeSource: "no",
        includeGen: "no",
        includeMotor: "no",
      },
      2,
    );
    expect(short.ok).toBe(true);
    if (!short.ok) return;
    expect(Number(String(short.metrics.find((m) => m.id === "ik")?.value).replace(/,/g, ""))).toBe(17726);
    expect(Number(String(short.metrics.find((m) => m.id === "ip")?.value).replace(/,/g, ""))).toBe(42454);
  });
});

describe("Phase 2A 가이드·SEO", () => {
  const phase2a = [
    "motor-acceleration",
    "power-triangle",
    "ct-ratio",
    "transformer-loss",
    "vfd-sizing",
  ] as const;

  it("5개 도구에 고유 가이드·메타·FAQ가 있다", () => {
    const paths = new Set(sitemapEntries());
    const firstLines = new Set(calculatorGuides.map((g) => g.whenToUse[0]));
    expect(firstLines.size).toBe(calculatorGuides.length);

    for (const slug of phase2a) {
      const guide = getCalculatorGuide(slug);
      const tool = getToolBySlug(slug);
      expect(guide, slug).toBeTruthy();
      expect(tool?.metaTitle, slug).toBeTruthy();
      expect(tool?.metaDescription, slug).toBeTruthy();
      expect(tool?.metaTitle).not.toContain("|");
      expect(tool?.faqs.length).toBeGreaterThanOrEqual(2);
      expect(tool?.faqs.length).toBeLessThanOrEqual(3);
      expect(guide?.walkthrough?.lines.length).toBeGreaterThanOrEqual(3);
      expect(guide?.lookup?.rows.length).toBeGreaterThanOrEqual(3);
      expect(guide?.links?.length).toBeGreaterThanOrEqual(3);
      for (const link of guide?.links ?? []) {
        expect(paths.has(link.href), `${slug} → ${link.href}`).toBe(true);
      }
    }
  });

  it("가이드 예시 숫자가 엔진 출력과 같다", () => {
    const acc = calculateMotorAcceleration({ inertia: "2.5", rpm: "1450", torque: "80" }, 2);
    expect(acc.ok).toBe(true);
    if (acc.ok) {
      expect(Number(acc.metrics.find((m) => m.id === "time")?.value)).toBe(4.75);
    }
    expect(JSON.stringify(getCalculatorGuide("motor-acceleration"))).toContain("4.75 s");

    const pt = calculatePowerTriangle({ mode: "ps", kw: "80", kva: "100" }, 2);
    expect(pt.ok).toBe(true);
    if (pt.ok) {
      expect(Number(pt.metrics.find((m) => m.id === "q")?.value)).toBe(60);
      expect(Number(pt.metrics.find((m) => m.id === "pf")?.value)).toBe(0.8);
    }

    const ct = calculateCtRatio({ loadCurrent: "80", primary: "100", secondary: "5" }, 2);
    expect(ct.ok).toBe(true);
    if (ct.ok) {
      expect(Number(ct.metrics.find((m) => m.id === "i2")?.value)).toBe(4);
    }
    expect(JSON.stringify(getCalculatorGuide("ct-ratio"))).toContain("3.75 A");

    const loss80 = calculateTransformerLoss(
      { ratedKva: "1000", noLoadKw: "1.2", loadLossKw: "10.5", loadKva: "800", pf: "0.9" },
      2,
    );
    expect(loss80.ok).toBe(true);
    if (loss80.ok) {
      expect(Number(loss80.metrics.find((m) => m.id === "ploss")?.value)).toBe(7.92);
      expect(Number(loss80.metrics.find((m) => m.id === "eta")?.value)).toBe(98.91);
    }

    const vfd = calculateVfdSizing(
      { motorKw: "30", motorA: "60", voltage: "380", margin: "0.1", derate: "1" },
      2,
    );
    expect(vfd.ok).toBe(true);
    if (vfd.ok) {
      expect(Number(vfd.metrics.find((m) => m.id === "s")?.value)).toBe(43.44);
    }
    expect(JSON.stringify(getCalculatorGuide("vfd-sizing"))).toContain("43.44 kVA");
  });
});

describe("Phase 2B 가이드·SEO", () => {
  const phase2b = [
    "cable-parallel",
    "transformer-parallel",
    "busbar",
    "protection-relay",
    "harmonic-filter",
  ] as const;

  it("5개 도구에 고유 가이드·메타·FAQ가 있다", () => {
    const paths = new Set(sitemapEntries());
    const firstLines = new Set(calculatorGuides.map((g) => g.whenToUse[0]));
    expect(firstLines.size).toBe(calculatorGuides.length);

    for (const slug of phase2b) {
      const guide = getCalculatorGuide(slug);
      const tool = getToolBySlug(slug);
      expect(guide, slug).toBeTruthy();
      expect(tool?.metaTitle, slug).toBeTruthy();
      expect(tool?.metaDescription, slug).toBeTruthy();
      expect(tool?.metaTitle).not.toContain("|");
      expect(tool?.faqs.length).toBeGreaterThanOrEqual(2);
      expect(tool?.faqs.length).toBeLessThanOrEqual(3);
      expect(guide?.walkthrough?.lines.length).toBeGreaterThanOrEqual(3);
      expect(guide?.lookup?.rows.length).toBeGreaterThanOrEqual(3);
      expect(guide?.links?.length).toBeGreaterThanOrEqual(3);
      for (const link of guide?.links ?? []) {
        expect(paths.has(link.href), `${slug} → ${link.href}`).toBe(true);
      }
      for (const id of tool?.relatedArticleIds ?? []) {
        expect(getArticleById(id), `${slug} article ${id}`).toBeTruthy();
      }
    }
  });

  it("가이드 예시 숫자가 엔진 출력과 같다", () => {
    const cable = calculateCableParallel(
      { current: "240", parallel: "2", area: "95", length: "60", lengthUnit: "m", material: "cu" },
      2,
    );
    expect(cable.ok).toBe(true);
    if (cable.ok) {
      expect(Number(cable.metrics.find((m) => m.id === "ieach")?.value)).toBe(120);
      expect(Number(cable.metrics.find((m) => m.id === "req")?.value)).toBe(0.0055);
    }
    expect(JSON.stringify(getCalculatorGuide("cable-parallel"))).toContain("120 A");

    const tr = calculateTransformerParallel(
      { s1: "1000", z1: "6", s2: "1000", z2: "6.5", loadKva: "1500" },
      2,
    );
    expect(tr.ok).toBe(true);
    if (tr.ok) {
      expect(Number(tr.metrics.find((m) => m.id === "p1")?.value)).toBe(780);
      expect(Number(tr.metrics.find((m) => m.id === "p2")?.value)).toBe(720);
    }
    expect(JSON.stringify(getCalculatorGuide("transformer-parallel"))).toContain("780 kVA");

    const bb = calculateBusbar(
      { current: "800", width: "80", thickness: "10", bars: "2", jAllow: "1.6", isc: "25", tsc: "1", material: "cu" },
      2,
    );
    expect(bb.ok).toBe(true);
    if (bb.ok) {
      const num = (id: string) => Number(String(bb.metrics.find((m) => m.id === id)?.value).replace(/,/g, ""));
      expect(num("area")).toBe(1600);
      expect(num("j")).toBe(0.5);
      expect(num("i2t")).toBe(625000000);
    }
    expect(JSON.stringify(getCalculatorGuide("busbar"))).toContain("0.5 A/mm²");

    const relay = calculateRelayIec(
      { pickup: "100", faultCurrent: "800", tms: "0.15", curve: "SI" },
      2,
    );
    expect(relay.ok).toBe(true);
    if (relay.ok) {
      expect(Number(relay.metrics.find((m) => m.id === "t")?.value)).toBe(0.495);
    }
    expect(JSON.stringify(getCalculatorGuide("protection-relay"))).toContain("0.495 s");

    const harm = calculateHarmonicFilterReview(
      { qc: "100", voltage: "380", voltageUnit: "V", reactorPct: "7" },
      2,
    );
    expect(harm.ok).toBe(true);
    if (harm.ok) {
      expect(Number(harm.metrics.find((m) => m.id === "n")?.value)).toBe(3.78);
      expect(Number(harm.metrics.find((m) => m.id === "ic")?.value)).toBe(151.93);
    }
    expect(JSON.stringify(getCalculatorGuide("harmonic-filter"))).toContain("3.78");
  });
});

describe("Phase 3A-2 가이드·SEO", () => {
  const phase3a2 = [
    "motor-current",
    "single-phase-current",
    "cable-sizing",
    "path-voltage-drop",
    "power-factor",
    "transformer-sizing",
    "lux",
    "soft-starter",
    "pt-ratio",
    "earth-conductor",
  ] as const;

  it("10개 도구에 고유 가이드·메타·FAQ가 있다", () => {
    const paths = new Set(sitemapEntries());
    const firstLines = new Set(calculatorGuides.map((g) => g.whenToUse[0]));
    expect(firstLines.size).toBe(calculatorGuides.length);

    for (const slug of phase3a2) {
      const guide = getCalculatorGuide(slug);
      const tool = getToolBySlug(slug);
      expect(guide, slug).toBeTruthy();
      expect(tool?.metaTitle, slug).toBeTruthy();
      expect(tool?.metaDescription, slug).toBeTruthy();
      expect(tool?.metaTitle).not.toContain("|");
      expect(tool?.faqs.length).toBeGreaterThanOrEqual(2);
      expect(tool?.faqs.length).toBeLessThanOrEqual(3);
      expect(guide?.walkthrough?.lines.length).toBeGreaterThanOrEqual(3);
      expect(guide?.lookup?.rows.length).toBeGreaterThanOrEqual(3);
      expect(guide?.links?.length).toBeGreaterThanOrEqual(3);
      for (const link of guide?.links ?? []) {
        expect(paths.has(link.href), `${slug} → ${link.href}`).toBe(true);
      }
      for (const id of tool?.relatedArticleIds ?? []) {
        expect(getArticleById(id), `${slug} article ${id}`).toBeTruthy();
      }
    }
  });

  it("가이드 예시 숫자가 엔진 출력과 같다", () => {
    const motor = calculateMotorCurrent(
      { phase: "3", power: "30", powerUnit: "kW", voltage: "380", voltageUnit: "V", pf: "0.85", powerBasis: "mechanical-output", efficiency: "0.92" },
      2,
    );
    expect(motor.ok).toBe(true);
    if (motor.ok) expect(Number(motor.metrics.find((m) => m.id === "flc")?.value)).toBe(58.29);
    expect(JSON.stringify(getCalculatorGuide("motor-current"))).toContain("58.29 A");

    const single = calculateSinglePhaseCurrent(
      { power: "3", powerUnit: "kW", voltage: "220", voltageUnit: "V", pf: "1", efficiency: "1" },
      2,
    );
    expect(single.ok).toBe(true);
    if (single.ok) expect(Number(single.metrics.find((m) => m.id === "current")?.value)).toBe(13.64);
    expect(JSON.stringify(getCalculatorGuide("single-phase-current"))).toContain("13.64 A");

    const cable = calculateCableSizing(
      {
        mode: "basic",
        phase: "3",
        power: "45",
        powerUnit: "kW",
        voltage: "380",
        pf: "0.85",
        efficiency: "1",
        demand: "1",
        length: "80",
        allowPct: "3",
        material: "cu",
      },
      2,
    );
    expect(cable.ok).toBe(true);
    if (cable.ok) {
      expect(Number(cable.metrics.find((m) => m.id === "ib")?.value)).toBe(80.44);
      expect(Number(cable.metrics.find((m) => m.id === "amin")?.value)).toBe(17.11);
    }
    expect(JSON.stringify(getCalculatorGuide("cable-sizing"))).toContain("80.44 A");

    const path = calculatePathVoltageDrop(
      {
        startKind: "meter-2nd",
        startLabel: "계량기 2차",
        kecReview: false,
        kecScope: "utility",
        kecSupply: "lv",
        kecLoad: "other",
        kecDuty: "normal",
        segments: [
          {
            ...emptyPathSegment(0),
            lengthM: 80,
            currentA: 80,
            resistanceOhmKm: 0.727,
            phase: "3",
            voltageV: 380,
          },
        ],
      },
      2,
    );
    expect(path.ok).toBe(true);
    if (path.ok) {
      expect(Number(path.metrics.find((m) => m.id === "dv")?.value)).toBe(8.06);
      expect(Number(path.metrics.find((m) => m.id === "pct")?.value)).toBe(2.12);
    }
    expect(JSON.stringify(getCalculatorGuide("path-voltage-drop"))).toContain("8.06 V");

    const pf = calculatePowerFactor({ mode: "from-power", kw: "80", kva: "100" }, 2);
    expect(pf.ok).toBe(true);
    if (pf.ok) {
      expect(Number(pf.metrics.find((m) => m.id === "pf")?.value)).toBe(0.8);
      expect(Number(pf.metrics.find((m) => m.id === "q")?.value)).toBe(60);
    }
    expect(JSON.stringify(getCalculatorGuide("power-factor"))).toContain("60 kvar");

    const trBasic = calculateTransformerSizing({ demandKw: "720", pf: "0.9", mode: "basic" }, 2);
    expect(trBasic.ok).toBe(true);
    if (trBasic.ok) expect(Number(String(trBasic.metrics.find((m) => m.id === "need")?.value).replace(/,/g, ""))).toBe(800);
    const trDetail = calculateTransformerSizing(
      { demandKw: "720", pf: "0.9", designMargin: "0.1", futureMargin: "0.15", distLoss: "0.03", mode: "detailed" },
      2,
    );
    expect(trDetail.ok).toBe(true);
    if (trDetail.ok) {
      expect(Number(String(trDetail.metrics.find((m) => m.id === "need")?.value).replace(/,/g, ""))).toBe(1042.36);
    }
    expect(JSON.stringify(getCalculatorGuide("transformer-sizing"))).toContain("1,042.36 kVA");

    const lux = calculateLux({ length: "12", width: "8", lux: "300", lumens: "3200", uf: "0.55", mf: "0.8" }, 2);
    expect(lux.ok).toBe(true);
    if (lux.ok) expect(Number(lux.metrics.find((m) => m.id === "n")?.value)).toBe(21);
    expect(JSON.stringify(getCalculatorGuide("lux"))).toContain("21 개");

    const soft = calculateSoftStarter({ flc: "60", startMult: "3.5", startSec: "8", startsPerHour: "4" }, 2);
    expect(soft.ok).toBe(true);
    if (soft.ok) expect(Number(soft.metrics.find((m) => m.id === "istart")?.value)).toBe(210);
    expect(JSON.stringify(getCalculatorGuide("soft-starter"))).toContain("210 A");

    const pt = calculatePtRatio({ vPrimary: "22900", vPrimaryUnit: "V", vSecondary: "110", vSecondaryUnit: "V" }, 2);
    expect(pt.ok).toBe(true);
    if (pt.ok) expect(Number(pt.metrics.find((m) => m.id === "n")?.value)).toBe(208.18);
    expect(JSON.stringify(getCalculatorGuide("pt-ratio"))).toContain("208.18");

    const earth = calculateEarthConductor({ faultA: "5000", time: "0.5", kFactor: "143" }, 2);
    expect(earth.ok).toBe(true);
    if (earth.ok) expect(Number(earth.metrics.find((m) => m.id === "s")?.value)).toBe(24.72);
    expect(JSON.stringify(getCalculatorGuide("earth-conductor"))).toContain("24.72 mm²");
  });
});

describe("검색", () => {
  it("한글·영문·약어를 찾는다", () => {
    expect(searchCatalog("전압강하").some((h) => h.href.includes("voltage-drop"))).toBe(true);
    expect(searchCatalog("voltage drop").some((h) => h.href.includes("voltage-drop"))).toBe(true);
    expect(searchCatalog("UPS").length).toBeGreaterThan(0);
    expect(searchCatalog("변압기").length).toBeGreaterThan(0);
    expect(searchCatalog("kVA").length).toBeGreaterThan(0);
    expect(searchCatalog("역률").length).toBeGreaterThan(0);
    expect(searchCatalog("전선").some((h) => h.href.includes("cable"))).toBe(true);
    expect(searchCatalog("cable").some((h) => h.href.includes("cable"))).toBe(true);
    expect(searchCatalog("CT").some((h) => h.href.includes("ct-ratio"))).toBe(true);
    expect(searchCatalog("콘덴서").some((h) => h.href.includes("power-factor"))).toBe(true);
    expect(searchCatalog("조명").some((h) => h.href.includes("lux"))).toBe(true);
    expect(searchCatalog("태양광").some((h) => h.href.includes("solar"))).toBe(true);
    expect(searchCatalog("모터").some((h) => h.href.includes("motor"))).toBe(true);
    expect(searchCatalog("슬립").some((h) => h.href.includes("motor-slip"))).toBe(true);
    expect(searchCatalog("동기속도").some((h) => h.href.includes("motor-slip"))).toBe(true);
  });
});
