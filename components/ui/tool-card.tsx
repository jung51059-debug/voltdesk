import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { CategoryIcon } from "@/components/ui/category-icon";
import { getCategoryById } from "@/lib/data/categories";
import { getStandardBasisBySlug } from "@/lib/data/standard-basis";
import { StandardStatusBadge } from "@/components/calculators/standard-badge";
import type { CalculatorTool } from "@/lib/types";
import { FavoriteButton } from "@/components/ui/favorite-button";

const COMPLEXITY: Record<CalculatorTool["complexity"], string> = {
  basic: "기초",
  intermediate: "중급",
  advanced: "고급",
};
export type ToolCardData = Pick<CalculatorTool, 'id' | 'slug' | 'href' | 'categoryId' | 'name' | 'description' | 'complexity'>;

export function ToolCard({
  tool,
  variant = "dashboard",
}: {
  tool: ToolCardData;
  variant?: "dashboard" | "landing";
}) {
  const category = getCategoryById(tool.categoryId);
  const landing = variant === "landing";
  const basis = getStandardBasisBySlug(tool.slug);
  const tags = [
    category ? (
      <span key="category" className="inline-flex w-fit rounded-full bg-info px-2.5 py-1 text-xs font-medium text-primary">
        {category.name}
      </span>
    ) : null,
    basis ? <StandardStatusBadge key="status" status={basis.standardStatus} size="md" /> : null,
  ].filter(Boolean).slice(0, 2);

  return (
    <article
      className={`tool-card group relative flex h-full flex-col border border-border bg-card transition-[transform,box-shadow,border-color] duration-150 hover:-translate-y-0.5 hover:border-border-strong hover:shadow-[var(--shadow)] ${
        landing ? "rounded-[20px] p-5" : "rounded-[16px] p-4"
      }`}
    >
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="flex size-10 items-center justify-center rounded-[12px] bg-info text-primary">
          <CategoryIcon name={category?.icon ?? "Zap"} className="size-5" />
        </div>
        <FavoriteButton toolId={tool.id} toolName={tool.name} />
      </div>
      {tags.length > 0 ? <div className="mb-1.5 flex flex-wrap items-center gap-1.5">{tags}</div> : null}
      <h3 className={`font-semibold tracking-tight text-ink ${landing ? "text-lg" : "text-[15px] leading-snug"}`}>
        <Link href={tool.href} prefetch={false} className="after:absolute after:inset-0">
          {tool.name}
        </Link>
      </h3>
      <p className={`mt-1.5 flex-1 text-sm text-muted ${landing ? "leading-6" : "line-clamp-1 leading-5"}`}>
        {tool.description}
      </p>
      <p className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-primary">
        {tool.slug === "arc-flash" || tool.slug === "lightning-risk" ? "목록 열기" : landing ? "계산기 열기" : "열기"}
        <ArrowRight className="size-4 transition-transform duration-150 group-hover:translate-x-0.5" aria-hidden />
        <span className="sr-only">
          {COMPLEXITY[tool.complexity]}
        </span>
      </p>
    </article>
  );
}

export function ToolGrid({
  children,
  dense = false,
}: {
  children: React.ReactNode;
  /** true: 긴 계산기 목록(콘텐츠 가시성 지연 비활성 — CLS 방지) */
  dense?: boolean;
}) {
  return (
    <div
      className={`grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4${dense ? " tool-grid-dense" : ""}`}
    >
      {children}
    </div>
  );
}
