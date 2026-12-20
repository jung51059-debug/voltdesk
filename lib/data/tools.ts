import { resistorColorTool } from './resistor-color-code';
import { electricalPhase4a2Tools } from './electrical-phase4a2';
import {VACUUM_TOOLS} from './vacuum-pressure-tools';
import { ENGINEERING_RELATED_SLUGS } from '@/lib/discovery/engineering-related';
import {EV_TOOLS} from './ev-charging-tools';
import type { CalculatorTool } from "@/lib/types";
import { extraTools } from "@/lib/data/tools-extra";
import { DATA_CENTER_TOOLS } from "@/lib/data/data-center-tools";
import { HVAC_TOOLS } from './hvac-tools';
import {STORAGE_TOOLS} from './energy-storage-tools';
import { formSchemas } from "@/lib/calculations/schemas";

export const baseTools: CalculatorTool[] = [
  {
    id: "tool-single-phase-current",
    slug: "single-phase-current",
    href: "/tools/electrical/single-phase-current",
    categoryId: "cat-electrical-basics",
    domain: "electrical",
    name: "단상 부하전류 계산기",
    nameEn: "Single-phase load current calculator",
    pageHeading: "단상 부하전류 계산기",
    metaTitle: "단상 전류 계산기, 220V kW를 A로 계산",
    metaDescription:
      "단상 I=P_in/(V·PF)로 220V 부하전류를 계산하고, 기계적 출력 모드에서만 효율을 적용합니다. 3kW·220V·PF1이면 13.64A입니다. 3상 선전류와 식을 구분합니다.",
    description: "단상 유효전력, 전압, 역률, 효율로 부하전류를 계산합니다.",
    longDescription:
      "단상 전열, 조명, 소형 동력의 정상 운전 전류를 산정합니다. 결과는 참고용 부하전류이며 차단기나 케이블 선정의 최종 기준이 아닙니다. 3상은 √3가 들어가는 3상 전류 계산기를 쓰세요.",
    formulaId: "formula-single-phase-current",
    tags: ["단상", "전류", "부하", "A", "kW"],
    synonyms: ["단상전류", "single phase current", "1상 전류", "load current", "I=P/V", "220V 전류"],
    relatedToolIds: [
      "tool-three-phase-current",
      "tool-power-factor",
      "tool-voltage-drop",
      "tool-kw-kva-hp",
    ],
    relatedArticleIds: ["art-single-vs-three", "art-kw-vs-kva"],
    complexity: "basic",
    featured: true,
    recentlyAdded: false,
    status: "published",
    updatedAt: "2026-11-01",
    faqs: [
      {
        question: "3상 전류 계산기와 무엇이 다른가요?",
        answer:
          "전기 입력 P_in 기준 단상은 I=P_in/(V·PF), 3상은 I=P_in/(√3·V·PF)입니다. 기계적 출력 모드에서만 P_in=P_out/η를 적용합니다. 380V 3상 선전류가 필요하면 3상 전류 계산기를 쓰세요.",
      },
      {
        question: "역률을 모르면 어떻게 하나요?",
        answer:
          "저항성 전열·백열 부하는 1.0에 가깝습니다. 모터나 전자식 부하는 명판 역률을 사용하세요. 모르면 0.8~0.85를 가정하되, 결과를 설계 확정값으로 쓰지 마세요.",
      },
      {
        question: "효율은 언제 입력하나요?",
        answer:
          "기계적 출력 전력 모드에서만 효율을 한 번 적용합니다. 전기 입력 전력 모드에서는 효율 필드를 사용하지 않습니다.",
      },
    ],
  },
  {
    id: "tool-three-phase-current",
    slug: "three-phase-current",
    href: "/tools/electrical/three-phase-current",
    categoryId: "cat-electrical-basics",
    domain: "electrical",
    name: "3상 부하전류 계산기",
    nameEn: "Three-phase load current calculator",
    pageHeading: "3상 전류 계산기 — 평형 부하 선전류",
    metaTitle: "3상 전류 계산기, 선간전압·kW·역률·A",
    metaDescription:
      "평형 3상: I=P_in/(√3×선간전압×PF). 전기 입력·기계적 출력 기준을 선택하며, 기계적 출력 모드에서만 P_in=P_out/η를 적용합니다. 380V·30kW·PF0.9·η1→50.64A. 불평형·고조파는 미모델.",
    description: "선간전압, 유효전력, 역률로 3상 선전류를 계산합니다.",
    longDescription:
      "380V, 30kW, 역률 0.9, 효율 1이면 선전류는 약 50.64A입니다. 계산된 전류만으로 차단기나 전선 굵기를 정하지 않습니다.",
    formulaId: "formula-three-phase-current",
    tags: ["3상", "전류", "선전류", "380V", "440V"],
    synonyms: [
      "삼상전류",
      "3상 전류",
      "three phase current",
      "선전류",
      "부하전류",
      "load current",
    ],
    relatedToolIds: [
      "tool-kw-kva-hp",
      "tool-power-factor",
      "tool-voltage-drop",
      "tool-transformer-load",
      "tool-single-phase-current",
      "tool-breaker-current",
    ],
    relatedArticleIds: ["art-motor-kw-input", "art-kw-vs-kva", "art-single-vs-three", "art-phase-unbalance-neutral", "art-breaker-and-cable"],
    complexity: "basic",
    featured: true,
    recentlyAdded: false,
    status: "published",
    updatedAt: "2026-08-20",
    faqs: [
      {
        question: "380V 30kW는 몇 A인가요?",
        answer:
          "역률 0.9, 효율 1이면 30,000W / (√3 × 380 × 0.9) = 50.64A입니다. 기계적 출력30kW 모드에서 효율0.92를 적용하면 전기 입력32.6087kW·36.2319kVA·55.05A입니다.",
      },
      {
        question: "역률이 낮아지면 전류는 어떻게 변하나요?",
        answer: "같은 전력과 전압에서 역률은 분모에 있습니다. 역률이 낮아지면 선전류는 커집니다.",
      },
      {
        question: "계산된 전류로 바로 차단기를 선정해도 되나요?",
        answer:
          "안 됩니다. 부하 특성, 기동전류, 허용전류, 설치조건과 제조사 자료를 따로 확인해야 합니다.",
      },
      {
        question: "효율은 언제 1로 두나요?",
        answer:
          "전기 입력 전력 모드에서는 효율을 사용하지 않습니다. 기계적 출력 전력 모드에서는 명판 효율로 한 번 나눕니다. 보관된 효율0.92는 기계적 출력 예제 값입니다.",
      },
      {
        question: "380V와 400V 중 무엇을 넣나요?",
        answer:
          "실제 사용 선간전압을 넣습니다. 한국 저압 동력은 380V가 흔하고, IEC 공칭은 400V인 경우가 있습니다.",
      },
      {
        question: "선전류와 상전류·상전압은 어떻게 다른가요?",
        answer:
          "이 식의 V는 선간전압(VL-L)이고 결과 I는 선전류입니다. 평형 Y결선에서 상전압은 VL-L/√3이지만, 입력 칸에는 선간전압을 넣습니다. 상전류만 따로 구하는 모드는 없습니다.",
      },
    ],
  },
  {
    id: "tool-contract-power-current",
    slug: "contract-power-current",
    href: "/tools/electrical/contract-power-current",
    categoryId: "cat-electrical-basics",
    domain: "electrical",
    name: "계약전력 예상 전류 계산기",
    nameEn: "Contract power to current",
    pageHeading: "계약전력 5kW·10kW는 몇 A일까?",
    metaTitle: "계약전력 5kW·10kW는 몇 A? 예상 전류 계산",
    metaDescription:
      "계약전력 또는 부하전력(kW)을 입력하면 단상 220V·3상 380V 조건에서 예상 부하전류(A)를 계산합니다. 5kW, 10kW 전류 예시와 계약전력·차단기 차이도 확인하세요.",
    description: "입력한 전력(kW)을 단상 또는 3상 예상 부하전류(A)로 환산합니다.",
    longDescription:
      "계약전력 또는 부하전력을 A로 볼 때 참고하는 계산입니다. 한국전력 계약전력을 산정하거나 차단기를 선정하지 않습니다.",
    formulaId: "formula-contract-power-current",
    tags: ["계약전력", "kW", "전류", "단상", "3상"],
    synonyms: [
      "계약전력 계산",
      "계약전력 5kW",
      "계약전력 10kW",
      "5kW 몇 A",
      "10kW 몇 A",
      "5kW 전류",
      "10kW 전류",
      "kW A 변환",
      "계약전력 차단기",
    ],
    relatedToolIds: [
      "tool-single-phase-current",
      "tool-three-phase-current",
      "tool-kw-kva-hp",
      "tool-breaker-current",
      "tool-cable-sizing",
    ],
    relatedArticleIds: ["art-kw-vs-kva", "art-single-vs-three", "art-breaker-and-cable"],
    complexity: "basic",
    featured: false,
    recentlyAdded: true,
    status: "published",
    updatedAt: "2026-10-04",
    faqs: [
      {
        question: "계약전력 5kW는 몇 A인가요?",
        answer:
          "단상 220V, 역률 1.0, 효율 1이면 약 22.73A입니다. 3상 380V, 역률 0.9, 효율 1이면 약 8.44A입니다. 전압·상수·역률이 바뀌면 전류도 바뀝니다.",
      },
      {
        question: "계약전력 10kW는 몇 A인가요?",
        answer:
          "단상 220V, 역률 1.0, 효율 1이면 약 45.45A입니다. 3상 380V, 역률 0.9, 효율 1이면 약 16.88A입니다. 같은 10kW라도 조건마다 전류가 다릅니다.",
      },
      {
        question: "계약전력을 넘으면 차단기가 바로 떨어지나요?",
        answer:
          "그렇게 단순하지 않습니다. 계약전력은 전기사용계약의 전력 기준이고, 차단기는 회로의 전류와 시간 특성으로 동작합니다. 5kW를 조금 넘는 순간 바로 차단된다고 볼 수 없습니다.",
      },
      {
        question: "계약전력과 차단기 용량은 같은 건가요?",
        answer:
          "아닙니다. 계약전력은 kW이고 차단기 정격은 A입니다. 부하전류만으로 차단기를 고르지 않으며, 전선 허용전류, 차단기 특성, 단락전류와 설비 조건을 함께 봅니다.",
      },
      {
        question: "단상 220V와 3상 380V의 전류가 왜 다른가요?",
        answer:
          "같은 전력이라도 전압이 높고 3상이면 전류가 작아집니다. 단상은 P/(V×PF×η), 3상은 P/(√3×V×PF×η)입니다.",
      },
      {
        question: "계산 결과로 차단기 용량을 결정해도 되나요?",
        answer:
          "안 됩니다. 이 값은 입력한 전력의 예상 부하전류입니다. 차단기 정격, 케이블 굵기, 계약전력 변경은 별도 검토가 필요합니다.",
      },
    ],
  },
  {
    id: "tool-power-strip-capacity",
    slug: "power-strip-capacity",
    href: "/tools/electrical/power-strip-capacity",
    categoryId: "cat-electrical-basics",
    domain: "electrical",
    name: "콘센트·멀티탭 용량 계산기",
    nameEn: "Power strip capacity calculator",
    pageHeading: "멀티탭 16A면 몇 W까지 사용할 수 있을까?",
    metaTitle: "멀티탭 16A는 몇 W? 220V 최대용량 계산",
    metaDescription:
      "멀티탭 16A가 몇 W인지 계산하고 여러 전기기기의 소비전력을 합산해 정격과 비교해보세요. 220V 16A 계산 예시와 멀티탭 사용 시 확인할 사항도 함께 정리합니다.",
    description: "멀티탭·콘센트의 정격전류로 이론상 전력(W)을 계산하고, 연결 기기 소비전력 합계와 비교합니다.",
    longDescription:
      "220V 16A는 220 × 16 = 3,520W입니다. 이 값은 표시 정격을 곱한 단순 계산이며, 안전한 사용을 보장하지 않습니다. 전기제품의 소비전력을 더해 그 숫자와 비교할 수 있습니다.",
    formulaId: "formula-power-strip-capacity",
    tags: ["멀티탭", "콘센트", "16A", "소비전력", "W"],
    synonyms: [
      "멀티탭 16A",
      "16A 몇 W",
      "220V 16A",
      "멀티탭 최대용량",
      "멀티탭 허용전력",
      "멀티탭 소비전력",
      "멀티탭 과부하",
      "콘센트 16A",
      "220V 몇 W",
      "전기제품 소비전력 합산",
    ],
    relatedToolIds: [
      "tool-single-phase-current",
      "tool-contract-power-current",
      "tool-breaker-current",
      "tool-cable-sizing",
    ],
    relatedArticleIds: ["art-kw-vs-kva", "art-single-vs-three", "art-breaker-and-cable"],
    complexity: "basic",
    featured: false,
    recentlyAdded: true,
    status: "published",
    updatedAt: "2026-10-04",
    faqs: [
      {
        question: "멀티탭 16A는 몇 W인가요?",
        answer:
          "220V라면 220 × 16 = 3,520W입니다. 전압이 다르면 결과도 달라집니다. 이 값은 단순 계산이며 안전한 사용전력을 보장하지 않습니다.",
      },
      {
        question: "220V 16A는 몇 W인가요?",
        answer: "220 × 16 = 3,520W, 즉 3.52kW입니다. 표시된 전압과 전류를 곱한 계산값입니다.",
      },
      {
        question: "멀티탭에 3,520W까지 연결해도 되나요?",
        answer: "이 계산만으로 그렇다고 말할 수 없습니다. 멀티탭과 연결 기기의 정격, 제조사 사용조건을 확인하세요.",
      },
      {
        question: "전기포트와 전자레인지를 같은 멀티탭에 연결해도 되나요?",
        answer:
          "소비전력을 더해 표시 정격과 비교할 수는 있지만, 연결해도 되는지는 이 페이지가 정하지 않습니다. 고소비전력 제품은 벽면 콘센트 직접 연결을 요구하는 경우가 있으니 사용설명서를 확인하세요.",
      },
      {
        question: "멀티탭을 여러 개 이어서 사용해도 되나요?",
        answer: "이어 꽂으면 구멍 수만 늘고 공급할 수 있는 용량이 늘어나지는 않습니다. 멀티탭을 연속해서 연결하는 방식은 피하세요.",
      },
      {
        question: "멀티탭 정격은 어디에서 확인하나요?",
        answer: "멀티탭 본체 라벨이나 사용설명서의 정격전압·정격전류를 확인합니다. 제품마다 표시가 다릅니다.",
      },
      {
        question: "소비전력은 어디에서 확인하나요?",
        answer: "기기 라벨, 명판, 사용설명서의 소비전력(W)을 확인합니다. 이 페이지의 예시 숫자는 실제 제품과 다를 수 있습니다.",
      },
    ],
  },
  {
    id: "tool-amp-to-kw",
    slug: "amp-to-kw",
    href: "/tools/electrical/amp-to-kw",
    categoryId: "cat-electrical-basics",
    domain: "electrical",
    name: "전류(A) → 예상 전력(kW) 계산기",
    nameEn: "Current to power calculator",
    pageHeading: "20A는 몇 kW일까? 전류(A) → 전력(kW) 계산",
    metaTitle: "20A는 몇 kW? 220V·380V 전력 계산",
    metaDescription:
      "20A, 30A가 몇 kW인지 계산해보세요. 단상 220V와 3상 380V에서 전류(A)를 전력(W·kW)으로 변환하고 계산식과 예시를 함께 확인할 수 있습니다.",
    description: "전압, 전류, 단상·3상, 역률로 전기 입력 전력(W·kW)을 계산합니다.",
    longDescription:
      "단상 220V, 20A, 역률 1.0이면 4,400W, 즉 4.40kW입니다. 이 값은 전력 환산이며 차단기에 그 부하를 연결해도 된다는 뜻이 아닙니다.",
    formulaId: "formula-amp-to-kw",
    tags: ["전류", "kW", "A", "220V", "380V"],
    synonyms: [
      "20A 몇 kW",
      "20A 몇 W",
      "220V 20A",
      "220V 20A 몇 W",
      "30A 몇 kW",
      "30A 몇 W",
      "220V 30A",
      "380V 20A",
      "암페어 와트 변환",
      "A kW 계산",
      "차단기 20A 몇 kW",
      "차단기 30A 몇 kW",
    ],
    relatedToolIds: [
      "tool-single-phase-current",
      "tool-three-phase-current",
      "tool-breaker-current",
      "tool-cable-sizing",
      "tool-kw-kva-hp",
    ],
    relatedArticleIds: ["art-kw-vs-kva", "art-single-vs-three", "art-breaker-and-cable"],
    complexity: "basic",
    featured: false,
    recentlyAdded: true,
    status: "published",
    updatedAt: "2026-10-04",
    faqs: [
      {
        question: "20A는 몇 kW인가요?",
        answer:
          "단상 220V, 역률 1.0이면 220 × 20 × 1 = 4,400W, 즉 4.40kW입니다. 전압, 단상·3상, 역률이 바뀌면 결과도 바뀝니다. 차단기 허용 부하가 아닙니다.",
      },
      {
        question: "220V 20A는 몇 W인가요?",
        answer: "단상, 역률 1.0이면 4,400W입니다. 역률이 1보다 작으면 유효전력은 더 작아집니다.",
      },
      {
        question: "30A는 몇 kW인가요?",
        answer: "단상 220V, 역률 1.0이면 6.60kW입니다. 30A 차단기의 안전 최대 부하는 아닙니다.",
      },
      {
        question: "220V 30A는 몇 W인가요?",
        answer: "단상, 역률 1.0이면 6,600W입니다.",
      },
      {
        question: "380V 20A는 몇 kW인가요?",
        answer: "3상 380V, 역률 0.9이면 약 11.85kW입니다. 단상 220V, 역률 1.0의 4.40kW와는 다릅니다.",
      },
      {
        question: "차단기 20A면 4.4kW까지 사용할 수 있나요?",
        answer:
          "그렇게 단정할 수 없습니다. 4.40kW는 단상 220V, 역률 1.0에서 20A를 전력으로 환산한 값입니다. 부하전류, 차단기 정격, 케이블 허용전류, 설치조건, 부하 특성을 함께 확인해야 합니다.",
      },
      {
        question: "A를 kW로 바꾸려면 무엇을 알아야 하나요?",
        answer: "전압, 단상인지 3상인지, 역률이 필요합니다. 전류만으로는 kW가 하나로 정해지지 않습니다.",
      },
      {
        question: "단상과 3상은 계산식이 왜 다른가요?",
        answer: "단상은 P = V × I × PF이고, 3상은 P = √3 × V × I × PF입니다. 3상은 선간전압에 √3을 곱합니다.",
      },
    ],
  },
  {
    id: "tool-kw-kva-hp",
    slug: "kw-kva-hp",
    href: "/tools/electrical/kw-kva-hp",
    categoryId: "cat-electrical-basics",
    domain: "electrical",
    name: "kW / kVA / HP 환산기",
    nameEn: "kW / kVA / HP converter",
    pageHeading: "kW·kVA 변환 계산기",
    metaTitle: "kW kVA 변환 계산기, 역률 반영",
    metaDescription:
      "역률을 반영해 kW와 kVA를 변환합니다. 100kW·역률 0.8은 125kVA이고, 둘을 같은 값으로 보면 안 되는 경우를 함께 설명합니다.",
    description: "유효전력(kW)과 피상전력(kVA)을 역률로 변환합니다. 마력(HP) 환산도 같은 화면에서 합니다.",
    longDescription:
      "100kW를 역률 0.8로 나누면 125kVA이고, 125kVA에 0.8을 곱하면 100kW입니다. 역률이 1이 아니면 kW와 kVA는 같지 않습니다.",
    formulaId: "formula-kw-kva-hp",
    tags: ["kW", "kVA", "HP", "환산", "마력"],
    synonyms: ["킬로와트", "킬로볼트암페어", "마력", "horsepower", "converter", "단위변환"],
    relatedToolIds: [
      "tool-power-factor",
      "tool-transformer-load",
      "tool-transformer-sizing",
      "tool-three-phase-current",
    ],
    relatedArticleIds: ["art-kw-vs-kva", "art-motor-kw-input", "art-power-factor-poor", "art-transformer-sizing"],
    complexity: "basic",
    featured: true,
    recentlyAdded: false,
    status: "published",
    updatedAt: "2026-08-20",
    faqs: [
      {
        question: "100kW는 몇 kVA인가요?",
        answer: "역률 0.8이면 100 / 0.8 = 125kVA입니다. 역률을 모르면 kVA를 정할 수 없습니다.",
      },
      {
        question: "kW와 kVA는 어떻게 다른가요?",
        answer:
          "kW는 실제로 일을 하는 유효전력입니다. kVA는 전압과 전류가 담당하는 피상전력입니다. kW = kVA × 역률입니다.",
      },
      {
        question: "역률 없이 kW와 kVA를 같은 값으로 봐도 되나요?",
        answer: "역률이 1일 때만 같습니다. 역률이 낮으면 같은 일을 해도 kVA와 전류가 더 커집니다.",
      },
      {
        question: "125kVA는 몇 kW인가요?",
        answer: "역률 0.8이면 125 × 0.8 = 100kW입니다.",
      },
      {
        question: "모터 10HP는 전기 용량이 얼마인가요?",
        answer:
          "출력 10HP는 7.46kW입니다. 전기 입력은 효율로 더 크고, 변압기 용량은 그 입력을 역률로 나눈 kVA로 봅니다.",
      },
    ],
  },
  {
    id: "tool-power-factor",
    slug: "power-factor",
    href: "/tools/electrical/power-factor",
    categoryId: "cat-power-quality",
    domain: "electrical",
    name: "역률 계산기",
    nameEn: "Power factor calculator",
    pageHeading: "역률 계산기",
    metaTitle: "역률 계산기, kW·kVA로 PF와 kvar",
    metaDescription:
      "kW와 kVA 또는 전압·전류로 역률과 무효전력을 계산합니다. 80kW·100kVA면 PF 0.80, Q 60kvar입니다. 전력 삼각형과 역할을 구분합니다.",
    description: "kW와 kVA, 또는 전압·전류로부터 역률과 무효전력을 구합니다.",
    longDescription:
      "유효전력과 피상전력의 비로 역률을 계산하고, 무효전력 크기를 함께 표시합니다. P·Q·S 조합을 바꿔 가며 맞추려면 전력 삼각형 계산기를 쓰세요.",
    formulaId: "formula-power-factor",
    tags: ["역률", "PF", "무효전력", "kvar"],
    synonyms: ["power factor", "cosφ", "코사인파이", "역률개선", "무효전력"],
    relatedToolIds: ["tool-power-triangle", "tool-pfc", "tool-kw-kva-hp", "tool-transformer-load", "tool-three-phase-current"],
    relatedArticleIds: ["art-pfc-location", "art-power-factor-poor", "art-kw-vs-kva"],
    complexity: "basic",
    featured: true,
    recentlyAdded: false,
    status: "published",
    updatedAt: "2026-11-01",
    faqs: [
      {
        question: "전력 삼각형·역률 개선과 무엇이 다른가요?",
        answer:
          "이 화면은 P·S(또는 V·I)로 현재 PF와 Q를 구합니다. 전력 삼각형은 P·Q·S 조합을 바꿀 때, 역률 개선 콘덴서는 현재·목표 역률로 필요 kvar를 볼 때 씁니다.",
      },
      {
        question: "좋은 역률의 기준은 무엇인가요?",
        answer:
          "한 숫자로 좋은 역률을 정하지 않습니다. 같은 유효전력에서 역률이 낮으면 피상전력과 전류가 커질 수 있습니다. 한전 계약의 합격선은 약관으로 확인하세요.",
      },
      {
        question: "필요 kvar도 나오나요?",
        answer: "현재 Q 크기만 보여 줍니다. 목표 역률까지 필요한 콘덴서 kvar는 역률 개선 콘덴서 계산기에서 봅니다.",
      },
    ],
  },
  {
    id: "tool-transformer-load",
    slug: "transformer-load",
    href: "/tools/electrical/transformer-load",
    categoryId: "cat-transformer",
    domain: "electrical",
    name: "변압기 용량·부하율 계산기",
    nameEn: "Transformer capacity and load ratio calculator",
    pageHeading: "변압기 부하율 계산기 — 운전 kVA÷정격",
    metaTitle: "변압기 부하율 계산기, kVA 부하율·역률",
    metaDescription:
      "정격 kVA 대비 운전 부하율(%)만 봅니다. 500kVA·300kW·PF0.8→75%. 신규 TR kVA 산정·과부하 허용시간·온도 상승은 자동 검토하지 않습니다.",
    description: "정격 kVA와 부하(kW 또는 kVA)로 변압기 부하율을 계산합니다.",
    longDescription:
      "부하가 kW이면 역률로 kVA를 만든 다음 정격으로 나눕니다. 500kVA, 300kW, 역률 0.8은 375kVA, 부하율 75%입니다. 전압·전류 측정도 가능하고, 온도·고조파 보정은 하지 않습니다. 수요에서 필요 kVA를 만드는 것은 변압기 용량 산정입니다.",
    formulaId: "formula-transformer-load",
    tags: ["변압기", "부하율", "kVA", "TR"],
    synonyms: ["변압기 부하율", "transformer load", "변압기용량", "TR 부하", "부하율 계산"],
    relatedToolIds: [
      "tool-kw-kva-hp",
      "tool-power-factor",
      "tool-transformer-sizing",
      "tool-three-phase-current",
      "tool-field-compare",
    ],
    relatedArticleIds: ["art-transformer-load", "art-kw-vs-kva", "art-transformer-sizing", "art-demand-vs-load-factor"],
    complexity: "intermediate",
    featured: true,
    recentlyAdded: false,
    status: "published",
    updatedAt: "2026-08-20",
    faqs: [
      {
        question: "500kVA 변압기에 300kW를 사용하면 부하율은 얼마인가요?",
        answer: "역률 0.8이면 300 / 0.8 = 375kVA이고, 375 / 500 × 100 = 75%입니다.",
      },
      {
        question: "kW를 그대로 kVA로 나누면 되나요?",
        answer: "안 됩니다. 부하가 kW이면 역률로 kVA를 만든 다음 정격 kVA로 나눕니다.",
      },
      {
        question: "역률이 변하면 부하율도 변하나요?",
        answer: "kW가 같아도 역률이 낮아지면 부하 kVA가 커져 부하율이 올라갑니다.",
      },
      {
        question: "부하율 몇 %가 적정한가요?",
        answer:
          "이 계산이 정하지 않습니다. 부하 특성, 피크부하, 운전조건, 설비 구성과 적용 기준을 함께 봐야 합니다.",
      },
      {
        question: "변압기 용량을 새로 정하는 기능인가요?",
        answer:
          "아닙니다. 이미 있는 정격 kVA와 운전 kW/kVA로 부하율만 계산합니다. 필요 kVA 산정은 변압기 용량 산정 계산기입니다.",
      },
    ],
  },
  {
    id: "tool-voltage-drop",
    slug: "voltage-drop",
    href: "/tools/electrical/voltage-drop",
    categoryId: "cat-cable",
    domain: "electrical",
    name: "전압강하 계산기",
    nameEn: "Voltage drop calculator",
    metaTitle: "전압강하 계산기, 단상·3상 한 구간 공식·R·X",
    metaDescription:
      "단상·3상 한 구간의 전압강하 V·%를 계산합니다. 편도 길이와 도체 저항을 사용하며 상세 모드에서는 R·X·역률을 반영합니다. 기본 예제는 8.06V·2.12%입니다.",
    description: "전류, 편도 길이, 도체 저항으로 단상·3상 한 구간 전압강하를 계산합니다.",
    longDescription:
      "기본 모드는 3상 √3·I·L·r/1000, 단상 2·I·L·r/1000 저항 근사입니다. 상세 모드는 R·X·역률·온도(이론 저항) 또는 제조사 Ω/km로 정현파 정상상태 ΔV·손실을 근사합니다. 인입~부하 여러 구간은 경로 전압강하 계산기입니다.",
    formulaId: "formula-voltage-drop",
    tags: ["전압강하", "케이블", "VD", "전선"],
    synonyms: ["voltage drop", "전압 강하", "선로전압강하", "케이블 전압강하", "VD%"],
    relatedToolIds: [
      "tool-three-phase-current",
      "tool-single-phase-current",
      "tool-cable-resistance",
      "tool-path-voltage-drop",
    ],
    relatedArticleIds: ["art-voltage-drop", "art-motor-start-dip", "art-voltage-drop-guide", "art-cable-sizing"],
    complexity: "intermediate",
    featured: true,
    recentlyAdded: false,
    status: "published",
    updatedAt: "2026-08-20",
    faqs: [
      {
        question: "전압강하 공식과 기본·상세 모드는 어떻게 다른가요?",
        answer:
          "기본 모드는 ΔV = k·I·L·r/1000(k=2 단상, √3 3상)입니다. 상세 모드는 리액턴스·역률·온도(이론 저항) 또는 제조사 R·X로 정현파 정상상태 ΔV·손실을 근사합니다. 최종 설계 적합 판정이 아닙니다.",
      },
      {
        question: "80A, 80m, 0.727Ω/km, 380V 3상은 얼마인가요?",
        answer:
          "기본 모드(저항만)는 8.06V·2.12%입니다. 상세 모드(r=0.727, x=0.08, PF0.8 지상, 100m)는 약 8.724V·2.296%·손실 1396W 근사입니다.",
      },
      {
        question: "편도 길이와 왕복 길이 중 무엇을 입력하나요?",
        answer: "편도 길이를 입력합니다. 단상 계수 2에 왕복 도체가 반영되므로 길이를 두 배로 입력하지 않습니다. 3상은 평형부하와 선간전압을 기준으로 합니다. 여러 구간은 경로 전압강하 계산기에서 누적하세요.",
      },
      {
        question: "전압강하 허용치는 얼마인가요?",
        answer:
          "기본 계산은 허용 %를 강제하지 않습니다. 수전 수용가면 KEC 232.3.9 검토를 켠 뒤 수전방식·부하종류를 넣을 수 있습니다. 계산 구간이 인입구→기기 전체 경로와 같을 때만 구간 ΔV%와 표 232.3-1 허용 참고값을 비교합니다. 구간만 계산한 경우에는 비교하지 않고, 경로 전압강하 계산기에서 누적합니다. 독립 자가발전기에는 해당하지 않습니다. 적합 판정이 아닙니다.",
      },
    ],
  },
  {
    id: "tool-path-voltage-drop",
    slug: "path-voltage-drop",
    href: "/tools/electrical/path-voltage-drop",
    categoryId: "cat-cable",
    domain: "electrical",
    name: "경로 전압강하 계산기",
    nameEn: "Path voltage drop calculator",
    pageHeading: "경로 전압강하 계산기",
    metaTitle: "경로 전압강하 계산기, 구간 누적 ΔV",
    metaDescription:
      "인입부터 부하까지 여러 구간 전압강하를 합산합니다. 80A·80m·0.727Ω/km 한 구간은 8.06V(2.12%)입니다. 한 구간 전용 계산기와 역할을 구분합니다.",
    description: "인입구부터 최종 부하까지 여러 배선 구간의 누적 전압강하를 검토합니다.",
    longDescription:
      "KEC 232.3.9 관련 검토를 위해 기준점부터 최종 기기까지 구간 ΔV를 합산합니다. 한 케이블만 보면 전압강하 계산기를 쓰세요. 표 비교는 선택이며 적합 판정이 아닙니다.",
    formulaId: "formula-path-voltage-drop",
    tags: ["전압강하", "경로", "KEC", "누적", "VD"],
    synonyms: [
      "path voltage drop",
      "경로 전압강하",
      "누적 전압강하",
      "전체 경로 전압강하",
      "인입 전압강하",
    ],
    relatedToolIds: ["tool-voltage-drop", "tool-cable-sizing", "tool-cable-resistance", "tool-cable-impedance"],
    relatedArticleIds: ["art-voltage-drop-guide", "art-motor-start-dip", "art-voltage-drop", "art-cable-sizing"],
    complexity: "advanced",
    featured: true,
    recentlyAdded: true,
    status: "published",
    updatedAt: "2026-11-01",
    faqs: [
      {
        question: "기존 전압강하 계산기와 무엇이 다른가요?",
        answer:
          "기존 도구는 케이블 한 구간을 빠르게 계산합니다. 이 도구는 구간별 기본(저항) 또는 상세(R·X·역률)를 더해 누적합니다. KEC 232.3.9 관련 참고값 비교는 선택입니다.",
      },
      {
        question: "변압기를 꼭 넣어야 하나요?",
        answer:
          "아닙니다. 저압 수전은 보통 계량기 2차측부터, 고압 이상 수전은 변압기 2차측부터 해당 부하까지입니다. 구간은 자유롭게 추가합니다.",
      },
      {
        question: "모터 기동은 몇 %까지 허용되나요?",
        answer:
          "Ampory가 허용 %를 만들지 않습니다. 기동·돌입 상태에서는 표 232.3-1과 직접 비교하지 않으며, 관련 기기 표준의 전압범위를 확인하세요.",
      },
    ],
  },
  {
    id: "tool-cable-resistance",
    slug: "cable-resistance",
    href: "/tools/electrical/cable-resistance",
    categoryId: "cat-cable",
    domain: "electrical",
    name: "도체 저항 계산기",
    nameEn: "Conductor resistance calculator",
    metaTitle: "도체 저항, Cu·Al 단면·길이로 20°C R·Ω/km",
    metaDescription:
      "구리·알루미늄 저항률과 단면·편도 길이로 편도 Ω과 Ω/km을 냅니다. Al 70 mm²·45 m이면 0.4029 Ω/km. 온도·표피효과 없음. 허용전류·케이블 선정 아님.",
    description: "재질, 단면적, 길이로 도체 저항과 km당 저항을 계산합니다.",
    longDescription:
      "구리·알루미늄의 20°C 저항률 근사값으로 도체 저항을 계산합니다. 전압강하 계산의 입력값(Ω/km)을 준비할 때 사용합니다.",
    formulaId: "formula-cable-resistance",
    tags: ["케이블", "저항", "단면적", "구리", "알루미늄"],
    synonyms: ["전선 저항", "conductor resistance", "Ω/km", "케이블 사이즈"],
    relatedToolIds: [
      "tool-voltage-drop",
      "tool-three-phase-current",
      "tool-transformer-current",
      "tool-cable-sizing",
    ],
    relatedArticleIds: ["art-cable-sizing", "art-voltage-drop"],
    complexity: "basic",
    featured: false,
    recentlyAdded: true,
    status: "published",
    updatedAt: "2026-08-20",
    faqs: [
      {
        question: "이 값으로 케이블을 선정해도 되나요?",
        answer:
          "안 됩니다. 20°C 저항 근사만 나옵니다. 허용전류, 전압강하, 단락, 포설은 따로 봅니다.",
      },
      {
        question: "km당 저항을 전압강하에 넣으면 되나요?",
        answer:
          "Ω/km를 전압강하 계산기의 r에 넣습니다. 단상 왕복 Ω을 그 칸에 넣으면, 단상 식의 2와 겹칩니다.",
      },
      {
        question: "온도가 오르면 저항은?",
        answer:
          "이 계산은 20°C 근사라 더 뜨거울 때의 증가를 반영하지 않습니다. 온도 계수를 곱하는 칸은 없습니다.",
      },
    ],
  },
  {
    id: "tool-breaker-current",
    slug: "breaker-current",
    href: "/tools/electrical/breaker-current",
    categoryId: "cat-breaker",
    domain: "electrical",
    name: "차단기 정격 참고 계산기",
    nameEn: "Breaker rating reference calculator",
    pageHeading: "차단기 용량 계산기 — 정격전류·Icu 참고",
    metaTitle: "차단기 용량 계산기, Ib·여유율·In·Iz 참고",
    metaDescription:
      "부하전류와 임의 여유율로 참고 전류를 보고, 선택 입력으로 Ib·In·Iz·I₂·Icu를 나란히 봅니다. 차단기 자동 선정·KEC 협조 확정·단락 보호협조 검증은 하지 않습니다.",
    description:
      "부하전류 여유율과 선택 입력 시 Ib·In·Iz·I₂·Icu 숫자를 참고로 보여 줍니다. 차단용량 자동 선정이 아닙니다.",
    longDescription:
      "기본은 부하전류 × 임의 여유율입니다. KEC 적합 판정이 아닙니다. In·Iz를 넣으면 숫자만 나란히 표시합니다. I₂는 제조사 기술사양 또는 제품표준에서 확인한 값만 받으며, 없으면 I₂ 조건은 미검토입니다. 단락전류 kA와 Icu kA를 넣으면 두 입력만 비교하며, Ics·카테고리·보호협조·기기 선정을 확정하지 않습니다.",
    formulaId: "formula-breaker-ref",
    tags: ["차단기", "MCCB", "정격전류", "In", "Icu"],
    synonyms: ["MCCB", "ELB", "NFB", "breaker", "차단기 용량", "차단용량", "Icu", "Ics"],
    relatedToolIds: [
      "tool-short-circuit",
      "tool-three-phase-current",
      "tool-single-phase-current",
      "tool-cable-sizing",
      "tool-cable-ampacity",
    ],
    relatedArticleIds: ["art-fault-vs-icu", "art-elb-30a-30ma", "art-mccb-vs-elb", "art-breaker-and-cable"],
    complexity: "intermediate",
    featured: false,
    recentlyAdded: true,
    status: "published",
    updatedAt: "2026-08-20",
    faqs: [
      {
        question: "부하전류와 차단기 정격전류 In은 무엇이 다른가요?",
        answer:
          "부하전류 Ib는 회로 설계전류입니다. In은 차단기 프레임·트립 설정 정격으로, 사용자가 선택 입력에 넣을 때만 Ib/In/Iz 숫자 관계가 표시됩니다. 여유율×부하전류는 임의 참고값이며 In 후보가 아닙니다.",
      },
      {
        question: "단상·3상 부하전류는 여기서 계산하나요?",
        answer:
          "아닙니다. 이 화면은 이미 구한 Ib A를 넣습니다. 전력·전압·역률로 전류를 구할 때는 단상·3상 전류 계산기를 먼저 씁니다.",
      },
      {
        question: "계산 결과의 차단기를 그대로 선정해도 되나요?",
        answer:
          "아니요. 임의 여유율은 KEC 212.4.1 협조 조건이 아닙니다. 모터 기동전류, 트립 곡선, Iz′, 단락전류·Icu를 별도로 확인하세요.",
      },
      {
        question: "Icu를 넣으면 차단용량이 합격인가요?",
        answer:
          "아닙니다. 넣은 단락전류 kA와 Icu kA를 같은 단위로 나란히 볼 뿐입니다. Ics, 직류 성분, 적용 카테고리, 설치 조건은 검토하지 않으며 자동 선정·적합 확정이 아닙니다.",
      },
      {
        question: "단락전류는 어디서 구하나요?",
        answer:
          "3상 단락전류 계산기에서 예상 Ik″를 근사한 뒤, 그 kA를 이 화면의 단락전류 칸에 넣을 수 있습니다. 그 근사만으로 차단기를 정하지 않습니다.",
      },
    ],
  },
  {
    id: "tool-ups-backup-time",
    slug: "ups-backup-time",
    href: "/tools/facility/ups-backup-time",
    categoryId: "cat-ups",
    domain: "facility",
    name: "UPS 백업시간 계산기",
    nameEn: "UPS backup time calculator",
    metaTitle: "UPS 백업시간 계산기, V·Ah·부하 kW로 분 환산",
    metaDescription:
      "384V·100Ah·20kW·η0.92·DOD0.8이면 약 84.79분입니다. Peukert·온도·제조사 런타임 곡선은 대체하지 않으며 UPS kVA는 UPS 용량 계산기를 쓰세요.",
    description: "배터리 전압·용량과 부하전력으로 추정 백업시간을 계산합니다.",
    longDescription:
      "배터리 공칭 에너지에 효율과 방전심도를 곱해 일정한 전력 부하에 대한 백업시간을 추정합니다. 제조사 런타임 테이블을 대체하지 않습니다.",
    formulaId: "formula-ups-backup",
    tags: ["UPS", "배터리", "백업시간", "Ah"],
    synonyms: ["UPS 시간", "battery runtime", "비상전원 시간", "축전지", "방전시간"],
    relatedToolIds: ["tool-ups-capacity", "tool-generator-load"],
    relatedArticleIds: ["art-ups-vs-generator", "art-transformer-load", "art-ups-sizing"],
    complexity: "intermediate",
    featured: true,
    recentlyAdded: false,
    status: "published",
    updatedAt: "2026-08-20",
    faqs: [
      {
        question: "DOD는 얼마로 넣나요?",
        answer:
          "연축전지는 0.5~0.8, 리튬은 제조사 권고를 따릅니다. 수명과 온도를 고려해 보수적으로 넣는 것이 안전합니다.",
      },
      {
        question: "384V 100Ah 20kW 기본 예시의 시간은?",
        answer:
          "η=0.92, DOD=0.8, 노화 1일 때 추정 약 84.79분입니다. t=(V·Ah·η·DOD)/P 에너지 수지이며 제조사 분 표와 다를 수 있습니다.",
      },
      {
        question: "UPS 용량 계산기와 무엇이 다른가요?",
        answer:
          "용량 계산기는 kVA 선정, 이 화면은 이미 정해진 배터리 에너지로 버티는 시간(분)을 봅니다. 순서는 보통 kVA→Ah→시간입니다.",
      },
      {
        question: "Peukert 효과를 반영하나요?",
        answer:
          "아니요. 고율 방전·온도에 따라 실제 Ah가 줄어들 수 있어, 제조사 런타임 곡선과 온도 시험이 우선입니다.",
      },
    ],
  },
  {
    id: "tool-ups-capacity",
    slug: "ups-capacity",
    href: "/tools/facility/ups-capacity",
    categoryId: "cat-ups",
    domain: "facility",
    name: "UPS 용량 계산기",
    nameEn: "UPS capacity calculator",
    pageHeading: "UPS 용량 계산기 — 부하 kW·PF·여유 kVA",
    metaTitle: "UPS 용량 계산기, 부하 kW·역률·여유 kVA",
    metaDescription:
      "부하 kW·역률·여유율·UPS 출력 PF로 필요 kVA를 추정합니다. 40kW·PF0.8·여유25%·UPS PF0.9→62.5kVA. 배터리 런타임·방전곡선·인버터 효율은 백업시간 계산기입니다.",
    description: "부하 kW, 역률, 여유율로 필요 UPS kVA를 산정합니다.",
    longDescription:
      "IT·설비 부하의 유효전력과 역률, 장래 여유, 출력 역률을 반영해 필요 UPS 용량(kVA)을 계산합니다. N+1 구성은 모듈 대수를 별도로 검토하세요.",
    formulaId: "formula-ups-capacity",
    tags: ["UPS", "kVA", "용량", "여유율"],
    synonyms: ["UPS 용량", "UPS sizing", "무정전전원", "인버터 용량"],
    relatedToolIds: ["tool-ups-backup-time", "tool-kw-kva-hp", "tool-power-factor"],
    relatedArticleIds: ["art-ups-on-generator", "art-ups-vs-generator", "art-ups-sizing", "art-kw-vs-kva"],
    complexity: "intermediate",
    featured: false,
    recentlyAdded: true,
    status: "published",
    updatedAt: "2026-08-20",
    faqs: [
      {
        question: "역률이 낮은 부하는 왜 kVA가 커지나요?",
        answer:
          "UPS는 전류(피상전력)를 감당해야 합니다. 같은 kW라도 역률이 낮으면 필요 kVA가 커집니다.",
      },
      {
        question: "40kW PF0.8 여유 25% 예시 kVA는?",
        answer:
          "설계 50kW, max(50/0.8, 50/0.9)=62.5kVA입니다. 부하 PF와 UPS 출력 PF 중 큰 값으로 나눕니다.",
      },
      {
        question: "백업 시간은 여기서 나오나요?",
        answer:
          "기본 모드는 kVA만입니다. Ah·시간은 상세 모드 참고 또는 UPS 백업시간 계산기를 쓰세요.",
      },
      {
        question: "장래 여유 0.2는 무엇인가요?",
        answer:
          "소수로 20% 증가입니다. kW×(1+여유)가 설계 부하 kW가 됩니다. 표준 여유를 자동 넣지 않습니다.",
      },
    ],
  },
  {
    id: "tool-generator-load",
    slug: "generator-load",
    href: "/tools/facility/generator-load",
    categoryId: "cat-generator",
    domain: "facility",
    name: "발전기 부하율 계산기",
    nameEn: "Generator load ratio calculator",
    pageHeading: "발전기 부하율 계산기",
    metaTitle: "발전기 부하율 계산기, 정격 대비 실부하 %",
    metaDescription:
      "이미 있는 발전기 정격 kW 대비 실부하 비율을 계산합니다. 필요 용량 합산은 비상발전기 용량 산정, 기동 ΔV는 발전기 기동 전압강하를 쓰세요.",
    description: "발전기 정격 대비 실부하 비율을 계산합니다.",
    longDescription:
      "프라임 또는 스탠바이 정격 kW와 실제 부하로 부하율을 계산합니다. 30% 미만과 스탠바이 70% 초과는 참고 알림이며, 운전 허용 판정이 아닙니다.",
    formulaId: "formula-generator-load",
    tags: ["발전기", "부하율", "비상발전기", "kW"],
    synonyms: ["generator load", "비상발전기", "GEN 부하", "디젤발전기", "부하율"],
    relatedToolIds: ["tool-transformer-load", "tool-generator-load-test", "tool-generator-sizing"],
    relatedArticleIds: ["art-generator-sizing", "art-ups-vs-generator", "art-demand-vs-load-factor", "art-transformer-load"],
    complexity: "basic",
    featured: true,
    recentlyAdded: false,
    status: "published",
    updatedAt: "2026-08-20",
    faqs: [
      {
        question: "스탠바이와 프라임 정격의 차이는 무엇인가요?",
        answer:
          "스탠바이는 정전 시 제한된 비상 운전용이고, 프라임은 변동 부하의 장시간 주전원용으로 명판에 적힌 출력입니다. 두 칸의 kW가 다르므로, 지금 읽는 명판 종류와 같은 값을 넣습니다.",
      },
      {
        question: "부하율 22.5%면 저부하로 불합격인가요?",
        answer:
          "아닙니다. 스탠바이 400 kW에 실부하 90 kW를 넣으면 22.5%입니다. 30% 미만이면 참고 알림이 나오지만, 그 30%는 운전 허용의 판정값이 아닙니다. 엔진 손상이나 시험 합격을 정하지 않습니다.",
      },
      {
        question: "명판에 kVA만 있으면 어떻게 넣나요?",
        answer:
          "정격 입력을 kVA로 바꾸고 역률을 넣습니다. 625 kVA에 역률 0.8을 곱하면 정격 500 kW입니다. 실부하가 320 kW이면 부하율은 320 / 500 × 100 = 64%입니다.",
      },
    ],
  },
  {
    id: "tool-monthly-energy",
    slug: "monthly-energy",
    href: "/tools/facility/monthly-energy",
    categoryId: "cat-facility-ops",
    domain: "facility",
    name: "월간 전력사용량 비교",
    nameEn: "Monthly electricity consumption comparison",
    pageHeading: "월간 전력량 계산기 — 두 달 kWh 비교·30일 환산",
    metaTitle: "월간 전력량 계산기, 두 달 kWh·30일 환산",
    metaDescription:
      "기준·비교 달 검침 kWh 차이와 %를 계산합니다. 8,600→7,900 kWh면 −8.14%. 30일 환산과 선택 평균 단가만 지원하며, 가전 W×시간 산정·한전 청구 자동 계산은 하지 않습니다.",
    description: "두 달의 kWh, 최대수요, 선택 시 추정 요금 차이를 비교합니다.",
    longDescription:
      "기준 월과 비교 월의 전력량·최대수요를 비교하고, 선택적으로 일수 보정과 평균 단가를 적용합니다. 한전 요금 계산기가 아닙니다.",
    formulaId: "formula-monthly-energy",
    tags: ["전력량", "kWh", "요금", "비교", "EMS"],
    synonyms: [
      "전기사용량",
      "월간 비교",
      "전력소비",
      "electricity consumption",
      "에너지 비교",
      "검침",
    ],
    relatedToolIds: ["tool-energy-cost", "tool-retrofit-compare", "tool-trend-analysis"],
    relatedArticleIds: ["art-kw-vs-kva", "art-power-factor-poor"],
    complexity: "basic",
    featured: true,
    recentlyAdded: false,
    status: "published",
    updatedAt: "2026-08-20",
    faqs: [
      {
        question: "W·kW·kWh는 어떻게 다른가요?",
        answer:
          "W와 kW는 순간 소비전력이고, kWh는 기간 동안 쓴 전력량입니다. 이 계산기는 검침·EMS의 kWh를 넣습니다. 소비전력×시간으로 kWh를 만들 때는 전기요금 계산기의 운전 모드를 쓰세요.",
      },
      {
        question: "전기요금 계산기와 무엇이 다른가요?",
        answer:
          "이 화면은 두 달의 사용량(kWh) 차이·% 중심입니다. 한 달 요금 추정·kW 요금은 에너지 비용 추정(energy-cost) 계산기가 담당합니다.",
      },
      {
        question: "일수가 같으면 보정을 끄나요?",
        answer:
          "두 달 일수가 같으면 원시 검침 비교로 충분합니다. 31일과 28일처럼 다르면 30일 환산을 켜야 사용 강도를 비교합니다.",
      },
      {
        question: "요금 차이가 청구서와 같나요?",
        answer:
          "같지 않습니다. 사용량 차이에 평균 단가만 곱합니다. 기본요금, 계절 차등, 역률 가감은 없습니다.",
      },
      {
        question: "사용량이 줄면 결과가 음수인가요?",
        answer:
          "비교 월에서 기준 월을 빼므로, 비교 월이 더 적으면 사용량 차이와 변화율이 음수입니다.",
      },
    ],
  },
];

export const tools: CalculatorTool[] = [...baseTools, ...electricalPhase4a2Tools, resistorColorTool, ...extraTools, ...DATA_CENTER_TOOLS, ...HVAC_TOOLS, ...STORAGE_TOOLS, ...EV_TOOLS, ...VACUUM_TOOLS].map(tool => {
  const cableRelated = ["voltage-drop", "path-voltage-drop", "cable-resistance", "cable-sizing", "cable-ampacity", "cable-parallel", "short-circuit", "transformer-impedance"];
  const rlcRelated = ["power-factor", "power-triangle", "power-factor-correction"];
  const extra = cableRelated.includes(tool.slug) ? ["tool-cable-impedance"] : rlcRelated.includes(tool.slug) ? ["tool-rlc-impedance"] : [];
  return extra.length ? { ...tool, relatedToolIds: [...new Set([...tool.relatedToolIds, ...extra])] } : tool;
});

export function isElectricalWorkspaceTool(tool: { href: string; slug: string; domain: string }): boolean {
  return tool.domain === "electrical" && tool.href === `/tools/electrical/${tool.slug}` && (Boolean(formSchemas[tool.slug]) || electricalPhase4a2Tools.some(t => t.slug === tool.slug));
}

export function isFacilityWorkspaceTool(tool: { href: string; slug: string; domain: string }): boolean {
  return tool.domain === "facility" && tool.href === `/tools/facility/${tool.slug}` && Boolean(formSchemas[tool.slug]);
}

const TOOL_ID_ALIASES: Record<string, string> = {
  "tool-motor-start-vd": "tool-motor-starting",
};

export function resolveToolId(id: string): string {
  return TOOL_ID_ALIASES[id] ?? id;
}

export function getToolById(id: string): CalculatorTool | undefined {
  const resolved = resolveToolId(id);
  const published = tools.find((tool) => tool.id === resolved && tool.status === "published");
  if (published) return published;
  return tools.find((tool) => tool.id === resolved);
}

export function getToolBySlug(slug: string): CalculatorTool | undefined {
  return tools.find((tool) => tool.slug === slug);
}

export function getToolByHref(href: string): CalculatorTool | undefined {
  return tools.find((tool) => tool.href === href);
}

export function getPublishedTools(): CalculatorTool[] {
  return tools.filter((tool) => tool.status === "published");
}

/** 홈 「빠른 계산」과 검색 제안 앞부분. 나머지는 카탈로그 순. */
const FEATURED_ORDER = [
  "tool-three-phase-current",
  "tool-single-phase-current",
  "tool-voltage-drop",
  "tool-path-voltage-drop",
  "tool-transformer-load",
  "tool-kw-kva-hp",
  "tool-power-factor",
  "tool-ups-backup-time",
  "tool-generator-load",
];

export function getFeaturedTools(): CalculatorTool[] {
  const featured = getPublishedTools().filter((tool) => tool.featured);
  const byId = new Map(featured.map((tool) => [tool.id, tool]));
  const pinned = FEATURED_ORDER.flatMap((id) => {
    const tool = byId.get(id);
    return tool ? [tool] : [];
  });
  const pinnedIds = new Set(FEATURED_ORDER);
  return [...pinned, ...featured.filter((tool) => !pinnedIds.has(tool.id))];
}

export function getRecentlyAddedTools(): CalculatorTool[] {
  return getPublishedTools()
    .filter((tool) => tool.recentlyAdded)
    .sort((a, b) => {
      const byDate = b.updatedAt.localeCompare(a.updatedAt);
      if (byDate !== 0) return byDate;
      return a.name.localeCompare(b.name, "ko");
    });
}

export function getToolsByDomain(domain: CalculatorTool["domain"]): CalculatorTool[] {
  return getPublishedTools().filter((tool) => tool.domain === domain);
}

export function getToolsByCategory(categoryId: string): CalculatorTool[] {
  return getPublishedTools().filter((tool) => tool.categoryId === categoryId);
}

export function getRelatedTools(tool: CalculatorTool): CalculatorTool[] {
  const ids = ENGINEERING_RELATED_SLUGS[tool.slug]?.map(slug => `tool-${slug}`) ?? tool.relatedToolIds;
  return ids
    .map((id) => getToolById(id))
    .filter((item): item is CalculatorTool => item !== undefined && item.status === "published" && item.id !== tool.id);
}
