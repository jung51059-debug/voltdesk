import type {CalculatorTool,FormulaDefinition} from '@/lib/types';
import type {CalculatorGuide} from './calculator-guides';
export const HVAC_SLUGS=['tons-refrigeration-to-kw','chiller-cop','chilled-water-flow'] as const;
export type HvacKind=typeof HVAC_SLUGS[number];
export const HVAC_SOURCES=[
  {title:'NIST SP 811 Appendix B.8 — IT heat and power conversions',url:'https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors/nist-guide-si-appendix-b8',note:'12,000 Btu_IT/h per refrigeration ton and SI thermal definitions; not AHRI certification.'},
  {title:'AHRI 551/591-2026 (SI) — water chilling packages',url:'https://www.ahrinet.org/sites/default/files/AHRI%20551%20591-2026%20SI.pdf',note:'Public PDF scope; COP arithmetic here is not an IPLV/NPLV or rating test result.'},
  {title:'Trane TRG-TRC016-EN (2021) — chilled-water systems',url:'https://www.trane.com/content/dam/Trane/Commercial/global/north-america/en/documents/TRG-TRC016-EN_01292021.pdf',note:'Sensible heat balance context; water property defaults remain user inputs.'},
  {title:'NIST Handbook 133 (2026), Appendix E — US gallon',url:'https://www.nist.gov/system/files/documents/2025/12/23/2026_NIST_HB133_AppendixE-20251222.pdf',note:'231 in³ US gallon definition used in GPM conversions.'},
];
export const HVAC_COPY:Record<HvacKind,{ko:string;en:string;introKo:string;introEn:string;formula:string;exampleKo:string;exampleEn:string;limitsKo:string;limitsEn:string;faqsKo:{question:string;answer:string}[];faqsEn:{question:string;answer:string}[]}>= {
  'tons-refrigeration-to-kw':{
    ko:'냉동톤 RT·kW 변환 계산기',en:'Tons of Refrigeration to kW Calculator',
    introKo:'냉동톤 RT(TR), 열출력 kW·W, Btu_IT/h와 kcal_IT/h를 변환합니다. 냉동기의 전기 소비전력은 COP를 별도로 알아야 계산할 수 있습니다.',
    introEn:'Convert refrigeration tons (TR/RT), thermal kW, W, Btu_IT/h and kcal_IT/h. Thermal capacity alone does not determine electrical consumption; use a stated COP for that calculation.',
    formula:'1 RT = 12,000 Btu_IT/h = 3.516852842066667 kW; 1 kcal_IT = 4,186.8 J',
    exampleKo:'100 RT × 3.516852842066667 = 351.685284206667 kW(열출력)입니다. 1 kW는 1,000 W이며 0은 모든 단위에서 0입니다.',
    exampleEn:'100 TR × 3.516852842066667 = 351.685284206667 thermal kW. One thermal kW is 1,000 W; zero converts to zero in every unit.',
    limitsKo:'IT Btu와 IT kcal 기준입니다. thermochemical calorie(4.184 J) 또는 Imperial gallon과 혼용하지 마세요. 냉방 용량은 전기 입력전력·제품 정격 인증이 아닙니다.',
    limitsEn:'Uses IT Btu and IT kcal, not the thermochemical calorie (4.184 J). A thermal-capacity conversion is not electrical input power or a product rating certification.',
    faqsKo:[{question:'RT와 TR은 다른 단위인가요?',answer:'이 도구에서는 refrigeration ton의 같은 단위 기호로 사용합니다. 1 RT = 12,000 Btu_IT/h입니다.'},{question:'100 RT 냉동기는 전기를 351.7 kW 사용하나요?',answer:'351.7 kW는 열출력입니다. 전기 입력은 선택한 장비 또는 플랜트 경계의 COP로 나눠 계산합니다.'},{question:'kcal는 어떤 정의인가요?',answer:'International Table calorie인 4.1868 J/cal을 사용합니다. 다른 calorie 정의와 결과가 다를 수 있습니다.'}],
    faqsEn:[{question:'Are TR and RT different units?',answer:'They denote the same refrigeration ton here: 12,000 Btu_IT/h per ton.'},{question:'Does a 100-ton chiller consume 351.7 electrical kW?',answer:'No. That number is thermal capacity. Electrical input requires a COP for the declared equipment or plant boundary.'},{question:'Which calorie convention is used?',answer:'International Table calorie, 4.1868 J/cal. Other calorie definitions produce different conversions.'}],
  },
  'chiller-cop':{
    ko:'냉동기 COP 계산기',en:'Chiller COP Calculator',
    introKo:'냉방 열출력·전기 입력·COP 중 두 값을 입력해 나머지를 계산합니다. 냉동기 단독과 펌프·냉각탑·보조기기를 포함하는 플랜트 경계를 구분합니다.',
    introEn:'Solve for cooling capacity, electrical input or COP from the other two values. Declare whether input power covers the chiller alone or the plant including pumps, cooling towers and auxiliaries.',
    formula:'COP = Qcooling / Pelectrical; Pelectrical = Qcooling / COP; kW/RT = 3.516852842066667 / COP',
    exampleKo:'100 RT와 전기 입력 70 kW: 열출력 351.685284206667 kW, COP 5.024075488667, kW/RT 0.7. 100 RT·COP 5이면 전기 입력 70.337056841333 kW입니다.',
    exampleEn:'100 TR and 70 electrical kW: 351.685284206667 thermal kW, COP 5.024075488667 and 0.7 kW/TR. At 100 TR and COP 5, electrical input is 70.337056841333 kW.',
    limitsKo:'같은 시간·운전 조건과 선언한 경계의 값을 사용하세요. 정격/부분부하 COP, IPLV/NPLV, AHRI 시험·인증 또는 효율 합격 판정으로 대체할 수 없습니다.',
    limitsEn:'Use values from the same operating condition, period and declared boundary. This arithmetic is not IPLV/NPLV, an AHRI rating test, certification or an efficiency pass/fail determination.',
    faqsKo:[{question:'플랜트 COP와 냉동기 COP가 같나요?',answer:'전기 입력에 포함한 기기가 다르면 직접 비교할 수 없습니다. 플랜트 입력에는 해당 경계의 펌프·냉각탑·보조기기 전력을 포함해야 합니다.'},{question:'COP가 0일 수 있나요?',answer:'이 정상 운전 비율 모델에서는 냉방 열출력, 전기 입력과 COP가 모두 0보다 커야 합니다.'},{question:'kW/RT는 클수록 좋은가요?',answer:'동일 조건·경계에서 더 작은 전기 kW/RT는 같은 냉방 용량에 더 적은 전기 입력을 뜻합니다. 제품 인증 판정은 아닙니다.'}],
    faqsEn:[{question:'Is plant COP the same as chiller COP?',answer:'Only compare equal boundaries. Plant input must include the pumps, towers and auxiliaries within the declared plant boundary.'},{question:'Can COP be zero?',answer:'This operating-ratio model requires positive cooling capacity, electrical input and COP.'},{question:'What does kW/TR mean?',answer:'Electrical input per refrigeration ton at the same condition and boundary. A smaller value means less input for equal cooling, without certifying a rating.'}],
  },
  'chilled-water-flow':{
    ko:'냉각수 유량 계산기',en:'Chilled Water Flow Calculator',
    introKo:'열부하·공급/환수 온도·밀도·비열로 체적유량과 질량유량을 구하거나 유량으로 열부하를 역산합니다. 냉수 회로와 응축기 냉각수 회로의 열부하는 각각 입력해야 합니다.',
    introEn:'Estimate volumetric and mass flow from heat load, supply/return temperatures, density and specific heat, or solve heat load from flow. Enter chilled-water cooling load and condenser heat rejection independently.',
    formula:'Q [kW] = ρ [kg/m³] × cp [kJ/(kg·K)] × V̇ [m³/s] × ΔT [K]; ṁ = ρ V̇; Δ°F × 5/9 = ΔK',
    exampleKo:'100 kW, 7→12°C, ρ=1,000 kg/m³, cp=4.186 kJ/(kg·K): ΔT 5 K, 4.777830865 kg/s, 286.669851887 L/min, 17.200191113 m³/h입니다. 같은 조건의 44.6→53.6°F는 온도차 9°F=5 K입니다.',
    exampleEn:'100 kW, 44.6→53.6°F (7→12°C), density 1,000 kg/m³ and cp 4.186 kJ/(kg·K): ΔT 5 K, 4.777830865 kg/s, 286.669851887 L/min or 75.730163122 US GPM. Entering that flow in reverse returns 100 kW.',
    limitsKo:'밀도 1,000과 비열 4.186은 물의 근사 기본값이며 온도에 따라 달라집니다. 글리콜은 혼합비·온도의 제조사 물성치를 직접 입력하세요. 펌프·관경·양정·냉각탑 최종 선정은 포함하지 않습니다.',
    limitsEn:'Water defaults 1,000 and 4.186 are approximations and vary with temperature. For glycol, enter manufacturer properties at the actual mixture and temperature. No pump, pipe, head or cooling-tower selection is performed.',
    faqsKo:[{question:'냉수와 응축기 냉각수의 열부하가 같나요?',answer:'아닙니다. 냉수는 증발기 냉방부하, 응축기 회로는 방열량입니다. 회로를 바꾸면 이전 열부하·유량을 지우므로 해당 회로 값을 다시 입력하세요.'},{question:'공급/환수는 어디를 뜻하나요?',answer:'냉수: 냉동기에서 나가는 찬 공급수와 돌아오는 따뜻한 환수. 응축기: 냉각탑에서 응축기로 가는 찬 공급수와 냉각탑으로 돌아가는 따뜻한 환수입니다. 두 경우 모두 환수 온도가 공급보다 높아야 합니다.'},{question:'글리콜 농도만 넣으면 되나요?',answer:'농도로 물성을 추정하지 않습니다. 제조사 자료의 밀도와 비열을 직접 입력해야 합니다.'},{question:'GPM은 영국식인가요?',answer:'US gallon/min입니다. 1 US gallon = 3.785411784 L이며 Imperial gallon과 다릅니다.'}],
    faqsEn:[{question:'Is condenser heat rejection equal to cooling load?',answer:'No. Chilled water uses evaporator cooling load; the condenser circuit uses its heat rejection. Changing circuits clears load and flow so the appropriate value must be entered.'},{question:'What do supply and return mean?',answer:'Chilled: cold water leaving the chiller and warm return entering it. Condenser: cold water from the tower entering the condenser and warm return leaving it for the tower. Return must exceed supply in both definitions.'},{question:'Does glycol concentration select fluid properties?',answer:'No interpolation is provided. Enter density and specific heat from mixture and temperature specific manufacturer data.'},{question:'Which GPM is used?',answer:'US gallons per minute: 3.785411784 L per US gallon, not Imperial gallons.'}],
  },
};
export const HVAC_TOOLS:CalculatorTool[]=HVAC_SLUGS.map(slug=>{const c=HVAC_COPY[slug];return {id:'tool-'+slug,slug,href:'/tools/facility/'+slug,categoryId:'cat-hvac',domain:'facility',name:c.ko,nameEn:c.en,pageHeading:c.ko,metaTitle:c.ko+' — 공식·단위·예제',description:c.introKo,longDescription:c.introKo,metaDescription:c.introKo+' 입력 단위와 경계를 확인하고 계산 예제를 비교하세요.',formulaId:'formula-'+slug,tags:['냉각','공조','냉동기'],synonyms:[c.en,'HVAC','냉각 계산'],relatedToolIds:HVAC_SLUGS.filter(s=>s!==slug).map(s=>'tool-'+s).concat(['tool-data-center-pue','tool-server-rack-power','tool-energy-cost']),relatedArticleIds:[],complexity:'intermediate',featured:false,recentlyAdded:true,status:'published',updatedAt:'2026-12-04',faqs:c.faqsKo};});
export const HVAC_FORMULAS:FormulaDefinition[]=HVAC_SLUGS.map(slug=>{const c=HVAC_COPY[slug];return {id:'formula-'+slug,title:c.ko,formula:c.formula,variables:slug==='chilled-water-flow'?[{symbol:'ρ',name:'밀도',unit:'kg/m³',description:'해당 유체의 운전 온도 물성'},{symbol:'cp',name:'정압 비열',unit:'kJ/(kg·K)',description:'사용자 입력 물성'},{symbol:'ΔT',name:'환수−공급 온도차',unit:'K',description:'0보다 큰 온도차'}]:[{symbol:'Q',name:'냉방 열출력',unit:'kW',description:'전기 입력전력과 구분'},{symbol:'P',name:'전기 입력',unit:'kW',description:'선언한 냉동기 또는 플랜트 경계'}],units:['RT','kW','Btu_IT/h'],assumptions:[c.introKo],warnings:[c.limitsKo],limitations:[c.limitsKo],example:{title:'독립 계산 예제',given:c.introKo,steps:[c.exampleKo],result:c.exampleKo},referenceSources:HVAC_SOURCES.map((s,i)=>({id:'src-hvac-'+i,publisher:i===1?'AHRI':i===2?'Trane':'NIST',...s,note:'단위와 열평형의 기술적 배경; 표준 전체 시험·인증 구현 아님'}))};});
export const HVAC_GUIDES:CalculatorGuide[]=HVAC_SLUGS.map(slug=>({slug,whenToUse:[HVAC_COPY[slug].introKo],inputMeaning:HVAC_FORMULAS.find(f=>f.id==='formula-'+slug)!.variables.map(v=>({label:v.name,text:v.description+' ('+v.unit+')'})),interpretation:['독립 검산 예제의 수치는 선언한 열·전기 경계와 입력 물성이 맞을 때의 산술 결과입니다. AHRI 등급 시험이나 현장 성능을 대체하지 않습니다.'],cautions:[HVAC_COPY[slug].limitsKo]}));
