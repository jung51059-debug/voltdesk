import Link from 'next/link';
import { ResistorColorCodeWorkspace } from '@/components/calculators/resistor-color-code-workspace';
import { resistorColorTool as tool, resistorColorFormula } from '@/lib/data/resistor-color-code';
import { JsonLd } from '@/components/seo/json-ld';
import { toolMetadata, calculatorJsonLd, faqJsonLd, breadcrumbJsonLd } from '@/lib/seo';
export function generateMetadata() { return toolMetadata(tool); }
export default function Page() {
  return <article className="mx-auto max-w-3xl space-y-7"><nav aria-label="현재 위치"><Link href="/">홈</Link> / <Link href="/tools/electrical">전기 계산기</Link> / 저항 색띠 계산기</nav><h1 className="text-2xl font-semibold">{tool.pageHeading}</h1><p>{tool.longDescription}</p><ResistorColorCodeWorkspace />
    <section><h2 className="text-lg font-semibold">저항 색띠 읽는 법과 예제</h2><p>4색띠: 갈색·검정·빨강·금색 → 10 × 100 = 1kΩ ±5%, 950~1050Ω. 노랑·보라·갈색·금색 → 470Ω ±5%, 446.5~493.5Ω.</p><p>5색띠: 갈색·검정·검정·빨강·갈색 → 100 × 100 = 10kΩ ±1%, 9900~10100Ω. 빨강·빨강·금색·금색 → 22 × 0.1 = 2.2Ω ±5%.</p></section>
    <section><h2 className="text-lg font-semibold">FAQ</h2>{tool.faqs.map(f => <details key={f.question} className="mt-3"><summary>{f.question}</summary><p className="mt-2">{f.answer}</p></details>)}</section>
    <section><h2 className="text-lg font-semibold">관련 계산기</h2><ul><li><Link className="text-primary underline" href="/tools/electrical/resistor-network">저항 직렬·병렬 합성저항 계산기</Link></li><li><Link className="text-primary underline" href="/tools/electrical/ohms-law">옴의 법칙 계산기</Link></li><li><Link className="text-primary underline" href="/tools/electrical/cable-resistance">전선 길이·단면적에 따른 도체 저항</Link></li></ul></section>
    <section><h2 className="text-lg font-semibold">기술 출처와 지원 범위</h2><ul>{resistorColorFormula.referenceSources.map(s => <li key={s.id}><a className="text-primary underline" href={s.url}>{s.title}</a> — {s.note}</li>)}</ul><p>제조사 표의 검증한 4색띠·5색띠 부분만 구현했습니다. IEC 60062 전문은 열람하지 못해 전체 적합성은 미확인입니다. 6색띠·온도계수·특수 군용 표기·SMD·역변환은 지원하지 않습니다.</p></section>
    <JsonLd data={calculatorJsonLd(tool)} /><JsonLd data={faqJsonLd(tool.faqs)} /><JsonLd data={breadcrumbJsonLd([{ name: '홈', href: '/' }, { name: tool.name, href: tool.href }])} />
  </article>;
}
