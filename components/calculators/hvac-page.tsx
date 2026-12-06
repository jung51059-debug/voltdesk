import {EngineeringRelatedLinks} from './engineering-related-links';
import Link from 'next/link';
import {HvacCalculator} from './hvac-calculator';
import {HVAC_COPY,HVAC_TOOLS,HVAC_SOURCES,type HvacKind} from '@/lib/data/hvac-tools';
import {JsonLd} from '@/components/seo/json-ld';
import {breadcrumbJsonLd,calculatorJsonLd,faqJsonLd} from '@/lib/seo';
import {SITE} from '@/lib/types';
export function HvacPage({kind,region}:{kind:HvacKind;region:'KR'|'US'}){
  const en=region==='US',t=(ko:string,us:string)=>en?us:ko,c=HVAC_COPY[kind],tool=HVAC_TOOLS.find(t=>t.slug===kind)!,prefix=en?'/us':'',path=prefix+tool.href,title=en?c.en:c.ko,faqs=en?c.faqsEn:c.faqsKo;
  const crumbs=[{name:t('홈','Home'),href:prefix||'/'},{name:t('시설','Facility'),href:prefix+'/tools/facility'},{name:title,href:path}];
  const schema=en?{'@context':'https://schema.org','@type':'WebApplication',name:title,description:c.introEn,url:SITE.url+path,applicationCategory:'UtilitiesApplication',operatingSystem:'Web',inLanguage:'en-US',offers:{'@type':'Offer',price:0,priceCurrency:'USD'}}:calculatorJsonLd(tool);
  return <article className="mx-auto min-w-0 max-w-4xl space-y-7 break-words">
    <JsonLd data={schema}/><JsonLd data={breadcrumbJsonLd(crumbs)}/><JsonLd data={faqJsonLd(faqs)}/>
    <nav aria-label={t('현재 위치','Breadcrumb')} className="flex flex-wrap gap-3 text-sm text-muted">{crumbs.map((r,i)=>i===crumbs.length-1?<span key={r.href} aria-current="page">{r.name}</span>:<Link key={r.href} href={r.href} prefetch={false}>{r.name}</Link>)}</nav>
    <header><h1 className="text-2xl font-semibold sm:text-3xl">{title}</h1><p className="mt-3 leading-7 text-muted">{en?c.introEn:c.introKo}</p></header>
    {kind==='tons-refrigeration-to-kw'?<p>{t('냉동톤은 질량이 아니라 냉각능력 단위입니다.','A refrigeration ton is a unit of cooling capacity, not mass.')}</p>:null}
    {kind==='chiller-cop'?<p>{t('COP는 부하율, 냉수 온도, 응축 조건과 제조사 장비 특성에 따라 달라집니다. 단일 운전점 값을 계절효율로 해석하지 마세요.','COP varies with loading, chilled-water temperature, condensing conditions and manufacturer equipment characteristics. A single operating point is not seasonal efficiency.')}</p>:null}
    <HvacCalculator kind={kind} region={region}/>
    <section className="space-y-3"><h2 className="text-xl font-semibold">{t('공식과 변수','Formulas and variables')}</h2><p className="break-words font-mono text-sm leading-7">{c.formula}</p><p>{t('Q는 냉방 또는 방열 열출력, P는 전기 입력입니다. kW라는 같은 단위라도 물리적 경계가 다릅니다. 내부 계산은 반올림하지 않고 표시 단계에서만 반올림합니다.','Q is cooling or heat-rejection power; P is electrical input. Sharing the unit kW does not make their physical boundaries equal. Internal calculations retain precision; only the display is rounded.')}</p>{kind==='chilled-water-flow'?<p>{t('ρ는 해당 온도·혼합비의 밀도, cp는 정압 비열, V̇는 체적유량, ṁ는 질량유량입니다. ΔT는 환수−공급이며 절댓값으로 뒤집힌 입력을 숨기지 않습니다.','ρ is density at the actual mixture/temperature, cp is specific heat, V̇ is volumetric flow and ṁ is mass flow. ΔT is return minus supply; reversed inputs are rejected rather than hidden by an absolute value.')}</p>:null}</section>
    <section className="space-y-3"><h2 className="text-xl font-semibold">{t('사용 방법','How to use')}</h2><ol className="list-decimal space-y-2 pl-5"><li>{t('계산 모드와 단위, 해당 회로 또는 전기 입력 경계를 선택합니다.','Choose the calculation mode, units and the applicable circuit or electrical boundary.')}</li><li>{t('현재 표시된 입력을 채우고 물성·온도차를 확인합니다.','Fill the visible inputs and verify fluid properties and temperature difference where applicable.')}</li><li>{t('계산 결과와 단위별 비교, 계산 단계를 확인합니다. 입력을 변경하면 다시 계산합니다.','Calculate and inspect the unit comparison and calculation steps. Recalculate after any input changes.')}</li></ol></section>
    <section className="space-y-3"><h2 className="text-xl font-semibold">{t('독립 계산 예제와 결과 해석','Worked examples and interpretation')}</h2><p>{en?c.exampleEn:c.exampleKo}</p></section>
    <section className="space-y-3"><h2 className="text-xl font-semibold">{t('적용 범위와 한계','Scope and limitations')}</h2><p>{en?c.limitsEn:c.limitsKo}</p><p>{t('AHRI·ASHRAE의 시험 조건이나 효율 기준표를 구현한 도구가 아닙니다. 특정 기준의 합격·인증·법적 적합을 판정하지 않습니다.','This tool does not implement AHRI or ASHRAE test conditions or efficiency threshold tables. It does not determine certification or regulatory compliance.')}</p></section>
    <section className="space-y-3"><h2 className="text-xl font-semibold">FAQ</h2>{faqs.map(f=><details key={f.question} className="rounded-xl border border-border p-4"><summary className="cursor-pointer font-medium">{f.question}</summary><p className="mt-3 leading-7">{f.answer}</p></details>)}</section>
    <EngineeringRelatedLinks slug={tool.slug} region={region}/>
    <section className="space-y-3"><h2 className="text-xl font-semibold">{t('기술자료와 단위 정의','Technical references and unit definitions')}</h2><ul className="space-y-3">{HVAC_SOURCES.map(s=><li key={s.url}><a className="text-primary underline" href={s.url} target="_blank" rel="noopener noreferrer">{s.title}</a></li>)}</ul><p className="text-sm text-muted">{t('NIST 표의 반올림된 환산값 대신 IT Btu와 231 in³ US gallon의 정의를 사용했습니다. Trane의 물 근사 계수는 실제 유체에 따라 달라지며 여기의 편집 가능한 물 기본값과 완전히 같다고 간주하지 않습니다.','Uses the IT Btu and 231 in³ US gallon definitions rather than rounded conversion-table entries. Trane water factors are approximations that change with fluid properties; they are not assumed identical to the editable water defaults here.')}</p></section>
    <p className="text-sm text-muted">{t('콘텐츠 수정일: 2026-12-04','Content updated: December 4, 2026')}</p>
  </article>;
}
