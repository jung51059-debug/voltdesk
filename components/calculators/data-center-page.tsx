import {EngineeringRelatedLinks} from './engineering-related-links';
import Link from 'next/link';
import {PeriodPueCalculator} from './period-pue-calculator';
import {ServerRackCalculator} from './server-rack-calculator';
import {JsonLd} from '@/components/seo/json-ld';
import {breadcrumbJsonLd,calculatorJsonLd,faqJsonLd} from '@/lib/seo';
import {DATA_CENTER_TOOLS,DATA_CENTER_SOURCES,US_RACK_DESCRIPTION,US_RACK_FAQS} from '@/lib/data/data-center-tools';
import {isUsPublicPath,usBuildMode} from '@/lib/us/release-gate';
import {SITE} from '@/lib/types';

export function DataCenterPage({kind,region}:{kind:'pue'|'rack';region:'KR'|'US'}){
  const en=region==='US',pue=kind==='pue',t=(ko:string,us:string)=>en?us:ko;
  const tool=DATA_CENTER_TOOLS.find(tool=>tool.slug===(pue?'data-center-pue':'server-rack-power'))!;
  const path=(en?'/us':'')+tool.href,title=en?tool.nameEn:tool.name;
  const description=en?US_RACK_DESCRIPTION:tool.longDescription;
  const categoryHref=`${en?'/us':''}/tools/categories/data-center`;
  const categoryVisible=!en||usBuildMode()==='protected-preview'||isUsPublicPath(categoryHref);
  const crumbs=[{name:t('홈','Home'),href:en?'/us':'/'},{name:t('시설','Facility'),href:`${en?'/us':''}/tools/facility`},...(categoryVisible?[{name:t('데이터센터','Data Center'),href:categoryHref}]:[]),{name:title,href:path}];
  const faqs=en?US_RACK_FAQS:tool.faqs;
  const schema=en?{'@context':'https://schema.org','@type':'WebApplication',name:title,description,url:SITE.url+path,applicationCategory:'UtilitiesApplication',operatingSystem:'Web',inLanguage:'en-US',offers:{'@type':'Offer',price:0,priceCurrency:'USD'}}:calculatorJsonLd(tool);
  const references=pue?[DATA_CENTER_SOURCES.iso,DATA_CENTER_SOURCES.grid]:[DATA_CENTER_SOURCES.power,DATA_CENTER_SOURCES.redundancy];
  return <article className="mx-auto max-w-4xl min-w-0 space-y-7 break-words" data-data-center={kind}>
    <JsonLd data={breadcrumbJsonLd(crumbs)}/><JsonLd data={schema}/><JsonLd data={faqJsonLd(faqs)}/>
    <nav aria-label={t('현재 위치','Breadcrumb')} className="flex flex-wrap gap-x-2 gap-y-2 text-sm text-muted">{crumbs.map((c,i)=><span key={c.href} className="min-w-0">{i>0?<span aria-hidden="true" className="mr-2">/</span>:null}{i===crumbs.length-1?<span aria-current="page">{c.name}</span>:<Link href={c.href} prefetch={false}>{c.name}</Link>}</span>)}</nav>
    <header><h1 className="text-2xl font-semibold tracking-tight sm:text-3xl">{title}</h1><p className="mt-3 leading-7 text-muted">{description}</p></header>
    {pue?<PeriodPueCalculator/>:<ServerRackCalculator region={region}/>}
    {pue?<>
      <section className="space-y-3"><h2 className="text-xl font-semibold">PUE 계산 공식과 변수</h2><p className="break-words font-mono text-sm">PUE = E시설 / EIT · 비IT = E시설 − EIT · IT 비율 = 100 × EIT / E시설</p><p>E시설은 선언한 범위의 시설 전체 누적 에너지, EIT는 그 안의 IT 장비 에너지입니다. 두 값을 kWh로 통일하고 동일한 시작·종료일과 범위를 확인합니다. PUE는 무차원 비율입니다. 목표 시설 에너지는 목표 PUE × EIT입니다.</p></section>
      <section className="space-y-3"><h2 className="text-xl font-semibold">사용 방법</h2><ol className="list-decimal space-y-2 pl-5"><li>같은 데이터센터의 시설·IT 에너지와 각각의 단위를 입력합니다.</li><li>두 누적값의 동일 측정 기간과 범위를 확인합니다. 종료일은 기간에 포함하지 않습니다.</li><li>필요하면 목표 PUE를 입력합니다. 비교 시 IT 에너지·기간·범위가 일정하다고 가정합니다.</li><li>PUE, 비IT 에너지, 비율과 목표 대비 증가·절감량을 확인합니다.</li></ol></section>
      <section className="space-y-3"><h2 className="text-xl font-semibold">계산 예제와 결과 해석</h2><p>동일 기간 시설 1,500 kWh, IT 1,000 kWh이면 PUE=1.5, 비IT=500 kWh, IT 비율=66.666667%입니다. 시설 값을 1.5 MWh로 바꿔 입력해도 같습니다.</p><p>IT 1,000 kWh를 고정하면 목표 PUE 1.3은 목표 시설 1,300 kWh, 절감 200 kWh입니다. 목표가 1.8이면 시설 1,800 kWh로 증가 300 kWh이며 절감으로 표시하지 않습니다.</p><p>PUE가 낮아도 IT 부하가 증가하면 총 에너지가 커질 수 있습니다. 서로 다른 경계·기간·용도의 시설을 비율 하나로 우열 평가하지 않습니다.</p></section>
      <section className="space-y-3"><h2 className="text-xl font-semibold">측정 경계와 적용 한계</h2><p>이 도구는 site-energy 산술입니다. 순간 kW 비율, source-energy 환산, 연료별 환산, IT 생산성·탄소·물 사용량은 계산하지 않습니다. 공용 건물의 에너지 배분, 계량기 위치·정확성, 측정 범주와 정식 보고 요건은 별도 검토가 필요합니다.</p><p>ISO/IEC 30134-2:2026 및 The Green Grid의 공개 소개를 참고했습니다. 유료 표준 전문의 모든 측정·보고 조건을 확인한 것은 아니며 인증 또는 완전 준수를 주장하지 않습니다.</p></section>
    </>:<>
      <section className="space-y-3"><h2 className="text-xl font-semibold">{t('공식과 변수','Formulas and variables')}</h2><p className="break-words font-mono text-sm">P = Σ(W × n) / 1,000 · S = P / PF · C = P/u {t('또는','or')} P(1+m)</p><p className="break-words font-mono text-sm">I₁φ = 1,000 P / (V PF) · I₃φ = 1,000 P / (√3 VLL PF)</p><p>{t('W는 장비당 전기 입력전력, n은 정수 수량, P는 부하 kW, S는 kVA입니다. u는 목표 부하율, m은 여유율의 소수 비율이며 두 모드는 상호 배타적입니다. C를 P 대신 넣으면 설계용량 전류입니다.','W is electrical input watts per device, n is quantity, P is connected kW and S is kVA. u is utilization and m is margin as fractions; only one mode is used. Substitute capacity C for P to obtain design capacity current.')}</p></section>
      <section className="space-y-3"><h2 className="text-xl font-semibold">{t('사용 방법','How to use')}</h2><ol className="list-decimal space-y-2 pl-5"><li>{t('장비별 전기 입력 W와 수량을 넣고 필요한 행을 추가합니다. 명판 최대값과 실측값 중 무엇을 썼는지 구분하세요.','Add device electrical input watts and whole-number quantities. Distinguish measured running power from maximum nameplate input.')}</li><li>{t('단상·3상, 실제 부하전압과 역률을 입력합니다. 3상은 선간전압과 균형 부하입니다.','Select single-phase or balanced three-phase, actual voltage and power factor. Three-phase voltage is line-to-line.')}</li><li>{t('목표 부하율 또는 설계 여유율 하나를 선택하고 단일/A/B 전원을 선택합니다.','Choose target utilization or design margin, then single or A/B feeds.')}</li><li>{t('실제 부하와 설계용량을 구분하고 A/B 정상·장애 시 생존 전원의 부하를 비교합니다.','Compare connected load with design capacity and review normal sharing and the surviving-feed scenario.')}</li></ol></section>
      <section className="space-y-3"><h2 className="text-xl font-semibold">{t('계산 예제와 결과 해석','Worked examples and interpretation')}</h2><p>{t('500 W 장비 10개는 5 kW입니다. 단상 220 V, PF 1이면 22.727273 A입니다. 목표 부하율 80%에서는 필요 용량 6.25 kW, 설계 전류 28.409091 A입니다. 여유율 20%는 6 kW로 서로 다릅니다.','Ten 500 W devices total 5 kW. At 208 V single-phase and PF 1, current is 24.038462 A. At 80% utilization, capacity is 6.25 kW and design current is 30.048077 A. A 20% margin gives 6 kW instead.')}</p><p>{t('A/B 정상 분담은 각 2.5 kW, 단일 전원 장애 시 생존 전원은 5 kW입니다. 각 전원은 6.25 kW 설계용량을 단독으로 감당하는 조건입니다.','Under the A/B model, normal feeds each carry 2.5 kW and a surviving feed carries 5 kW. Each feed is checked against the full 6.25 kW design requirement.')}</p><p>{t('3상 예제: 12 kW, 선간 480 V, PF 0.95이면 약 15.193428 A입니다. 예제 전압과 여유율은 설계 권장값이 아닙니다.','Three-phase example: 12 kW at 480 V line-to-line and PF 0.95 gives 15.193428 A. Example voltages and capacity factors are not design recommendations.')}</p></section>
      <section className="space-y-3"><h2 className="text-xl font-semibold">{t('적용 범위와 기술적 한계','Scope and technical limitations')}</h2><p>{t('이 계산은 부하 추정과 선택한 용량 모드의 산술입니다. A/B의 50:50 분담과 장애 시 전량 전환은 가정이며 모든 이중 PSU에서 자동 성립하지 않습니다. 실제 PSU·PDU·UPS의 제조사 정격, 전환 특성과 단일 장애 범위를 확인하세요.','This is load and capacity arithmetic. Equal A/B sharing and full transfer are assumptions, not automatic properties of every dual-PSU device. Verify PSU, PDU and UPS ratings, transfer behavior and the actual failure boundary.')}</p><p>{t('3상 불평형, 고조파·돌입·과도부하, UPS 충전부하, 케이블 허용전류, 보호협조와 제조사 정격 저감은 반영하지 않습니다. 결과는 최종 차단기·전선·PDU·UPS 선정이 아닙니다.','Phase imbalance, harmonics, inrush, transients, UPS charging loads, conductor ampacity, protective coordination and manufacturer derating are outside this model. It does not select a final breaker, wire, PDU or UPS.')}</p></section>
    </>}
    <section className="space-y-3"><h2 className="text-xl font-semibold">FAQ</h2>{faqs.map(f=><details key={f.question} className="rounded-xl border border-border p-4"><summary className="cursor-pointer font-medium">{f.question}</summary><p className="mt-3 leading-7">{f.answer}</p></details>)}</section>
    <EngineeringRelatedLinks slug={tool.slug} region={region}/>
    <section><h2 className="text-xl font-semibold">{t('참고 기술자료','Technical references')}</h2><ul className="mt-3 space-y-3">{references.map(s=><li key={s.url}><a href={s.url} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4">{s.title}</a></li>)}</ul><p className="mt-3 text-sm text-muted">{pue?'공개 설명만 참고했으며 표준 전문이나 도표를 복제하지 않았습니다.':t('전력 관계식과 전원 이중화의 개념 자료입니다. 특정 장비의 선정·적합성을 증명하는 자료로 사용하지 않습니다.','References explain power relationships and redundancy concepts; they do not certify the suitability of a specific installation.')}</p></section>
    <p className="text-sm text-muted">{t('콘텐츠 수정일: 2026-12-03','Content updated: December 3, 2026')}</p>
  </article>;
}
