import type { ReactNode } from "react";

/** 키보드로 가로 스크롤 가능한 표·공식 영역 (scrollable-region-focusable 대응) */
export function HorizontalScrollRegion({
  label,
  className = "",
  children,
}: {
  label: string;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className={`max-w-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${className}`}
    >
      {children}
    </div>
  );
}