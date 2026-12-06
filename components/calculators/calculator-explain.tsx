import type { ReactNode } from "react";
import Link from "next/link";
import { HorizontalScrollRegion } from "@/components/ui/horizontal-scroll-region";
import { getCalculatorGuide } from "@/lib/data/calculator-guides";
import {
  formulaSectionTitle,
  getToolContentProfile,
  shouldShowFormulaBlock,
  shouldShowFormulaExample,
  uniqueContentLines,
} from "@/lib/data/tool-content-profile";
import type { FormulaDefinition } from "@/lib/types";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="space-y-3">
      <h2 className="text-lg font-semibold">{title}</h2>
      {children}
    </section>
  );
}

/** 핵심 계산기 본문. 공식·예제 숫자는 FormulaDefinition을 재사용하고 식을 바꾸지 않습니다. */
export function CalculatorExplain({ slug, formula }: { slug: string; formula: FormulaDefinition }) {
  const guide = getCalculatorGuide(slug);
  if (!guide) return null;

  const profile = getToolContentProfile(slug);
  const showFormula = shouldShowFormulaBlock(profile, formula);
  const showExample = shouldShowFormulaExample(profile, formula);
  const cautionItems = uniqueContentLines([...guide.cautions, ...(showFormula ? formula.limitations : [])]);
  const exampleKeys = new Set(
    [formula.example.result, ...formula.example.steps, formula.example.given]
      .map((t) => t.trim().replace(/\s+/g, " "))
      .filter(Boolean),
  );
  const interpretationParagraphs = guide.interpretation.filter(
    (paragraph) => !exampleKeys.has(paragraph.trim().replace(/\s+/g, " ")),
  );

  return (
    <div className="mt-10 space-y-8 border-t border-border pt-8">
      {guide.topics?.map((topic) => (
        <Section key={topic.title} title={topic.title}>
          {topic.paragraphs.map((paragraph) => (
            <p key={paragraph} className="text-sm leading-7 text-muted">
              {paragraph}
            </p>
          ))}
        </Section>
      ))}

      <Section title="이 계산기는 언제 사용하는가">
        {guide.whenToUse.map((paragraph) => (
          <p key={paragraph} className="text-sm leading-7 text-muted">
            {paragraph}
          </p>
        ))}
      </Section>

      {showFormula ? (
        <Section title={formulaSectionTitle(profile)}>
          <p className="font-mono text-base text-primary">{formula.formula}</p>
          <ul className="space-y-1 text-sm leading-6 text-muted">
            {formula.variables.map((variable) => (
              <li key={variable.symbol}>
                <span className="font-mono text-ink">{variable.symbol}</span> · {variable.name} ({variable.unit})
                {variable.description ? ` — ${variable.description}` : ""}
              </li>
            ))}
          </ul>
          {formula.units.length > 0 ? <p className="text-sm text-muted">단위: {formula.units.join(", ")}</p> : null}
        </Section>
      ) : null}

      <Section title="입력값 의미">
        <dl className="space-y-3">
          {guide.inputMeaning.map((item) => (
            <div key={item.label}>
              <dt className="text-sm font-medium">{item.label}</dt>
              <dd className="mt-1 text-sm leading-6 text-muted">{item.text}</dd>
            </div>
          ))}
        </dl>
      </Section>

      {showExample ? (
        <Section title="실무 예제">
          <p className="text-sm font-medium">{formula.example.title}</p>
          <p className="text-sm leading-6 text-muted">입력: {formula.example.given}</p>
          <ol className="list-decimal space-y-1 pl-5 text-sm leading-6 text-muted">
            {formula.example.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          <p className="text-sm font-medium">결과: {formula.example.result}</p>
        </Section>
      ) : null}

      {(guide.walkthroughs ?? (guide.walkthrough ? [guide.walkthrough] : [])).map((example) => (
        <Section key={example.title} title={example.title}>
          {example.lines.map((line) => (
            <p key={line} className="text-sm leading-7 text-muted">
              {line}
            </p>
          ))}
        </Section>
      ))}

      {(guide.lookups?.length ? guide.lookups : guide.lookup ? [guide.lookup] : []).map((table) => (
        <Section key={table.title} title={table.title}>
          {table.note ? <p className="text-sm leading-6 text-muted">{table.note}</p> : null}
          <HorizontalScrollRegion label={table.title} className="overflow-x-auto">
            <table className="w-full min-w-[16rem] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-border">
                  {table.columns.map((column) => (
                    <th key={column} className="whitespace-nowrap px-3 py-2 font-medium">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.rows.map((row) => (
                  <tr key={row.join("|")} className="border-b border-border">
                    {row.map((cell) => (
                      <td key={cell} className="whitespace-nowrap px-3 py-2 text-muted">
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </HorizontalScrollRegion>
        </Section>
      ))}

      {interpretationParagraphs.length > 0 ? (
        <Section title="결과 해석">
          {interpretationParagraphs.map((paragraph) => (
            <p key={paragraph} className="text-sm leading-7 text-muted">
              {paragraph}
            </p>
          ))}
        </Section>
      ) : null}

      {guide.links && guide.links.length > 0 ? (
        <Section title="이어서 볼 곳">
          <ul className="space-y-3">
            {guide.links.map((item) => (
              <li key={item.href} className="text-sm leading-6">
                <Link href={item.href} className="font-medium text-primary hover:underline">
                  {item.label}
                </Link>
                <p className="mt-1 text-muted">{item.text}</p>
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      <Section title="주의사항과 한계">
        <ul className="list-disc space-y-1 pl-5 text-sm leading-6 text-muted">
          {cautionItems.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </Section>

      {formula.referenceSources.length > 0 ? (
        <Section title="출처">
          <ul className="list-disc space-y-1 pl-5 text-sm leading-6 text-muted">
            {formula.referenceSources.map((source) => (
              <li key={source.id}>
                {source.title} ({source.publisher}) — {source.note}
              </li>
            ))}
          </ul>
          <p className="text-sm">
            <Link href="/sources" className="font-medium text-primary hover:underline">
              전체 계산기 출처
            </Link>
          </p>
        </Section>
      ) : (
        <p className="text-sm">
          <Link href="/sources" className="font-medium text-primary hover:underline">
            전체 계산기 출처
          </Link>
        </p>
      )}
    </div>
  );
}
