import Link from 'next/link';
import { JsonLd } from '@/components/seo/json-ld';
import { calculatorJsonLd, faqJsonLd, breadcrumbJsonLd } from '@/lib/seo';
import { getToolBySlug, getRelatedTools } from '@/lib/data/tools';
import { powerConversionFaqs } from '@/lib/data/electrical-phase4a2';

export function ElectricalPhase4a2Page({ slug, us = false, children }: { slug: string; us?: boolean; children: React.ReactNode }) {
  const tool = getToolBySlug(slug)!;
  const extraRelated = !us && ['resistor-network', 'ohms-law'].includes(slug) ? ['resistor-network', 'ohms-law', 'resistor-color-code'].filter(s => s !== slug).map(s => getToolBySlug(s)).filter((t): t is NonNullable<typeof t> => Boolean(t && t.status === 'published')) : [];
  const related = [...getRelatedTools(tool), ...extraRelated].filter((t, i, all) => all.findIndex(x => x.href === t.href) === i);
  const power = slug === 'amp-to-kw';
  const heading = us ? 'Watts to Amps & Amps to Watts Calculator — A to kW' : power ? '와트 암페어 계산기 — W↔A 변환과 A→kW' : tool.pageHeading ?? tool.name;
  const faqs = us ? [
    { question: 'How do I convert watts to amps?', answer: 'DC: I=P/V. Single-phase AC: I=P/(V×PF). Balanced three-phase: I=P/(√3×VLL×PF). For 240V, 1500W and PF1, current is 6.25A.' },
    { question: 'Are watts and VA the same?', answer: 'Watts are real power. Apparent power is VA; AC real power includes power factor. No motor efficiency is applied.' },
    { question: 'Can I use the result to select a breaker?', answer: 'No. This arithmetic does not establish breaker ratings, ampacity or installation safety.' },
  ] : power ? [...tool.faqs, ...powerConversionFaqs] : tool.faqs;
  const formula = power ? 'DC: P=VI; AC: P=VI×PF; 3φ: P=√3×VLL×I×PF' : slug === 'ohms-law' ? 'V=IR; P=VI=I²R=V²/R' : 'Series: Req=ΣRi; Parallel: 1/Req=Σ(1/Ri)';
  return <article className="mx-auto max-w-3xl space-y-7">
    <nav aria-label={us ? 'Breadcrumb' : '현재 위치'}><Link href={us ? '/us' : '/'}>{us ? 'Home' : '홈'}</Link> / <Link href={us ? '/us/tools/electrical' : '/tools/electrical'}>{us ? 'Electrical' : '전기 계산기'}</Link> / {heading}</nav>
    <h1 className="text-2xl font-semibold">{heading}</h1>
    <p>{us ? 'Convert real electrical power in W/kW and current in A for DC, single-phase AC or balanced three-phase AC. The existing amps-to-kW conversion is included.' : power ? '와트 암페어 계산기로 전력(W/kW)과 전류(A)를 양방향 변환합니다. 기존 A→kW 계산과 DC·단상 AC·균형 3상 AC를 지원합니다.' : tool.longDescription}</p>
    {children}
    <section><h2 className="text-lg font-semibold">{us ? 'Formula and example' : '공식과 계산 예제'}</h2><p className="break-words">{formula}</p><p>{power ? '12V × 5A = 60W (DC); 220V × 10A × PF1 = 2200W; √3 × 380V × 10A × PF0.8 ≈ 5265.43W.' : slug === 'ohms-law' ? '12V, 2A → 6Ω, 24W; 5V, 1000Ω → 5mA, 0.025W; 100Ω, 1W → 10V, 0.1A.' : '100Ω + 220Ω + 330Ω = 650Ω; 100Ω ∥ 100Ω = 50Ω; 1kΩ ∥ 1MΩ ≈ 999.001Ω.'}</p><p>{us ? 'AC uses RMS voltage and current. Balanced three-phase uses line-to-line voltage. These formulas calculate real electrical input power, not mechanical motor output.' : power ? 'AC는 RMS 전압·전류, 균형 3상은 선간전압을 사용합니다. 계산 대상은 전기 유효전력입니다. 기계적 모터 출력 추정이나 설비 안전 판단은 제공하지 않습니다.' : slug === 'ohms-law' ? '단위를 선택한 다음 두 값을 입력하세요. V/mV/kV, A/mA/μA, Ω/kΩ/MΩ, W/mW/kW를 지원합니다. DC 및 이상적인 저항성 부하만 대상으로 하며 일반 AC 임피던스와 다릅니다.' : '각 저항값과 단위를 입력하고 연결 방식을 선택하세요. 순수 직렬 또는 순수 병렬 연결만 지원합니다. 정격전력·허용오차·온도계수·발열은 계산하지 않습니다.'}</p></section>
    <section><h2 className="text-lg font-semibold">FAQ</h2>{faqs.map(f => <details key={f.question} className="mt-3"><summary>{f.question}</summary><p className="mt-2">{f.answer}</p></details>)}</section>
    <section><h2>{us ? 'Related calculators' : '관련 계산기 및 가이드'}</h2><ul>{(us ? [{ href: '/us/tools/electrical/single-phase-current', name: 'Single-phase current' }, { href: '/us/tools/electrical/three-phase-current', name: 'Three-phase current' }, { href: '/us/tools/electrical/ohms-law', name: "Ohm’s law" }] : related).map(t => <li key={t.href}><Link href={t.href} className="text-primary underline">{t.name}</Link></li>)}</ul>{!us && <Link href="/references/kw-vs-kva" className="text-primary underline">kW와 kVA 가이드</Link>}</section>
    <section><h2>{us ? 'References' : '기술 출처'}</h2><p><a className="text-primary underline" href="https://openstax.org/books/university-physics-volume-2/pages/9-5-electrical-energy-and-power">OpenStax — Electrical Energy and Power</a></p>{!power && <p><a className="text-primary underline" href="https://openstax.org/books/university-physics-volume-2/pages/10-2-resistors-in-series-and-parallel">OpenStax — Resistors in Series and Parallel</a></p>}</section>
    <JsonLd data={calculatorJsonLd({ ...tool, href: us ? `/us${tool.href}` : tool.href }, { name: heading })} /><JsonLd data={faqJsonLd(faqs)} /><JsonLd data={breadcrumbJsonLd([{ name: us ? 'Home' : '홈', href: us ? '/us' : '/' }, { name: heading, href: us ? `/us${tool.href}` : tool.href }])} />
  </article>;
}
