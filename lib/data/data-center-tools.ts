import type {CalculatorTool,FormulaDefinition} from '@/lib/types';

export const DATA_CENTER_SOURCES = {
  iso:{
    title:'ISO/IEC 30134-2 — Key performance indicators — Part 2: Power usage effectiveness (PUE)',
    url:'https://www.iso.org/standard/81819.html',
    note:'ISO.org public listing only; full standard text is license-gated and was not verified here.',
  },
  grid:{
    title:'The Green Grid — PUE: A Comprehensive Examination of the Metric',
    url:'https://www.thegreengrid.org/en/resources/library-and-tools/20-PUE:-A-Comprehensive-Examination-of-the-Metric',
    note:'Public white-paper landing page for site-energy PUE concepts — not certification.',
  },
  power:{title:'OpenStax University Physics — Power in an AC Circuit',url:'https://openstax.org/books/university-physics-volume-2/pages/15-4-power-in-an-ac-circuit',note:'AC real power and power-factor relationships; not equipment selection code.'},
  redundancy:{title:'Eaton Critical Power Guide — redundancy arrangements',url:'https://www.eaton.com/content/dam/eaton/markets/buildings/eaton-critical-power-guide-brochure-br153154en.pdf',note:'Manufacturer redundancy overview; A/B assumptions on the calculator are not universal.'},
};
export const DATA_CENTER_TOOLS:CalculatorTool[]=[
  {
    id:'tool-data-center-pue',slug:'data-center-pue',href:'/tools/facility/data-center-pue',categoryId:'cat-data-center',domain:'facility',
    name:'데이터센터 PUE 계산기',nameEn:'Data Center PUE — Site Energy',pageHeading:'데이터센터 PUE 계산기',
    metaTitle:'데이터센터 PUE 계산기, 시설·IT 에너지 비율',
    description:'같은 기간의 시설·IT 에너지로 PUE와 비IT 에너지 비율을 계산합니다.',
    longDescription:'kWh·MWh 기반 PUE, 비IT 에너지와 IT 비율, IT 에너지가 일정한 목표 시나리오를 계산합니다. 계량 경계와 기간을 먼저 확인하세요.',
    metaDescription:'같은 측정 기간의 전체 시설·IT 에너지로 PUE와 비IT 에너지, IT 비율을 계산합니다. kWh·MWh 혼합 입력과 목표 PUE의 에너지 증가·절감 비교를 지원합니다.',
    formulaId:'formula-data-center-pue',tags:['데이터센터','PUE','에너지','IT 에너지 비율'],synonyms:['PUE 계산 공식','데이터센터 전력효율','power usage effectiveness'],
    relatedToolIds:['tool-server-rack-power','tool-energy-intensity','tool-energy-cost'],relatedArticleIds:[],complexity:'intermediate',featured:false,recentlyAdded:true,status:'published',updatedAt:'2026-12-03',
    faqs:[
      {question:'kWh와 MWh를 섞어서 입력할 수 있나요?',answer:'각 입력을 kWh로 변환한 뒤 계산합니다. 1 MWh는 1,000 kWh입니다. 순간 전력 kW는 입력 대상이 아닙니다.'},
      {question:'PUE가 1이면 무엇을 뜻하나요?',answer:'입력한 시설 에너지와 IT 에너지가 같고 비IT 에너지가 0인 이상적인 수학적 경계입니다. 실제 계량 정확성이나 종합 환경효율을 증명하지 않습니다.'},
      {question:'목표 PUE가 현재보다 크면 절감인가요?',answer:'같은 IT 에너지와 기간에서 목표 PUE가 더 크면 시설 에너지가 증가합니다. 이 도구는 절감 대신 증가량을 표시합니다.'},
      {question:'ISO 표준 준수나 인증 결과인가요?',answer:'아닙니다. 공개 자료를 참고한 site-energy 비율 계산입니다. 유료 표준 전문의 측정·보고 요건과 계량 정확성은 별도 확인해야 합니다.'},
    ],
  },
  {
    id:'tool-server-rack-power',slug:'server-rack-power',href:'/tools/facility/server-rack-power',categoryId:'cat-data-center',domain:'facility',
    name:'서버랙 전력용량 계산기',nameEn:'Server Rack Power Calculator',pageHeading:'서버랙 전력용량 계산기',
    metaTitle:'서버랙 전력용량 계산기, kW·전류·A/B 전원',
    description:'장비별 W와 수량으로 랙 부하, 필요 용량과 A/B 장애 시 부하를 비교합니다.',
    longDescription:'서버랙 소비전력과 kVA, 단상·3상 전류를 계산합니다. 목표 부하율 또는 설계 여유율 하나를 선택하고 A/B 정상·장애 부하를 비교하세요.',
    metaDescription:'장비별 소비전력과 수량으로 서버랙 kW·kVA·전류 및 설계 필요 용량을 계산합니다. 목표 부하율·설계 여유율과 A/B 이중 전원의 정상·장애 부하를 구분합니다.',
    formulaId:'formula-server-rack-power',tags:['데이터센터','서버랙','A/B 이중 전원','전력용량'],synonyms:['서버랙 소비전력','서버랙 전력 계산','데이터센터 랙 전력','rack kW to amps'],
    relatedToolIds:['tool-data-center-pue','tool-ups-capacity','tool-single-phase-current','tool-three-phase-current','tool-energy-cost'],relatedArticleIds:[],complexity:'intermediate',featured:false,recentlyAdded:true,status:'published',updatedAt:'2026-12-03',
    faqs:[
      {question:'목표 부하율 80%와 여유율 20%는 같은가요?',answer:'다릅니다. 5 kW 부하에서 부하율 80%는 5/0.8=6.25 kW, 여유율 20%는 5×1.2=6 kW입니다. 두 모드는 함께 적용하지 않습니다.'},
      {question:'A/B 전원 정격을 더하면 서버 소비전력이 되나요?',answer:'아닙니다. 실제 랙 부하는 한 번만 합산합니다. 정상 상태는 각 전원이 절반을 담당한다고 가정하며, 한쪽 장애 시 생존 전원이 전량을 담당하는 조건을 비교합니다.'},
      {question:'모든 이중 PSU가 50:50으로 분담하나요?',answer:'이 계산의 가정입니다. 실제 분담과 전환은 이중 PSU, PDU 및 UPS 제조사 자료와 현장 조건으로 확인해야 합니다.'},
      {question:'결과로 차단기나 PDU를 바로 고를 수 있나요?',answer:'이 도구는 부하 산술과 용량 추정만 제공합니다. 전선·차단기·PDU·UPS의 최종 선정에는 설치 조건, 불평형, 과도부하와 제조사 정격 검토가 필요합니다.'},
    ],
  },
];

export const US_RACK_DESCRIPTION='Estimate server rack power consumption in kW, kVA and amps from equipment watts and quantities. Compare capacity modes and normal versus failed A/B feeds.';
export const US_RACK_FAQS=[
  {question:'Is 80% utilization the same as a 20% margin?',answer:'No. A 5 kW load requires 6.25 kW at 80% utilization, but 6 kW with a 20% margin. The calculator applies one capacity mode at a time.'},
  {question:'Does adding A and B ratings give rack consumption?',answer:'No. Equipment load is counted once. Under the stated model, normal feeds each carry half the load and a surviving feed carries the full load after a failure.'},
  {question:'Do all redundant power supplies share equally?',answer:'No. Equal sharing and full transfer are model assumptions. Check the actual PSU, PDU and UPS manufacturer documentation and site failover conditions.'},
  {question:'Can this select my breaker, wire or PDU?',answer:'No. It estimates electrical load and capacity. Equipment ratings, installation conditions, phase imbalance, transients and local requirements need separate review.'},
];

export const DATA_CENTER_FORMULAS:FormulaDefinition[]=[
  {id:'formula-data-center-pue',title:'동일 기간 시설·IT 에너지 비율',formula:'PUE = Efacility / EIT',variables:[{symbol:'Efacility',name:'전체 시설 에너지',unit:'kWh',description:'같은 데이터센터 범위와 기간의 누적 에너지'},{symbol:'EIT',name:'IT 에너지',unit:'kWh',description:'시설 에너지의 IT 부분'}],units:['kWh','MWh'],assumptions:['동일 측정 기간과 범위의 site energy'],warnings:['범위 확인 입력은 계량기 정확성을 증명하지 않습니다.'],limitations:['ISO 측정·보고 전체 준수 또는 인증이 아닙니다.'],example:{title:'시설 1500 kWh / IT 1000 kWh',given:'같은 기간·경계',steps:['1500/1000 = 1.5','1500−1000 = 500 kWh'],result:'PUE 1.5, 비IT 500 kWh'},referenceSources:[{id:'src-pue-iso-public',publisher:'ISO',title:DATA_CENTER_SOURCES.iso.title,url:DATA_CENTER_SOURCES.iso.url,note:DATA_CENTER_SOURCES.iso.note},{id:'src-pue-green-grid',publisher:'The Green Grid',title:DATA_CENTER_SOURCES.grid.title,url:DATA_CENTER_SOURCES.grid.url,note:DATA_CENTER_SOURCES.grid.note}]},
  {id:'formula-server-rack-power',title:'서버랙 입력 부하 및 설계용량',formula:'P = Σ(W × n)/1000; C = P/u 또는 P(1+m); I = 1000P/(k V PF)',variables:[{symbol:'P',name:'전기 입력 부하',unit:'kW',description:'장비별 W와 수량 합산'},{symbol:'u / m',name:'목표 부하율 / 설계 여유율',unit:'fraction',description:'상호 배타적인 용량 모드'},{symbol:'k',name:'결선 계수',unit:'—',description:'단상 1, 균형 3상 √3'}],units:['W','kW','kVA','V','A'],assumptions:['3상은 균형 부하와 선간전압','A/B는 정상 50:50 분담 및 장애 시 전량 전환 가정'],warnings:['A/B 정격 합계는 실제 소비전력이 아닙니다.'],limitations:['차단기·전선·PDU·UPS 최종 선정 도구가 아닙니다.'],example:{title:'500 W 장비 10개, 단상 220 V, PF 1',given:'목표 부하율 80%',steps:['P=500×10/1000=5 kW','C=5/0.8=6.25 kW','I=5000/220=22.727273 A'],result:'부하 5 kW, 설계 6.25 kW'},referenceSources:[{id:'src-rack-power-ac',publisher:'OpenStax',title:DATA_CENTER_SOURCES.power.title,url:DATA_CENTER_SOURCES.power.url,note:'교류 유효전력과 역률 관계; 제품 선정 규정 아님'}]},
];
