"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { useRegion } from "@/components/providers/region-provider";
import { regionalSwitchFallback } from "@/lib/region/switch-fallback";
import { isUsNavPublic } from "@/lib/region/feature-flags";

export function RegionSwitcher() {
  const pathname = usePathname();
  const { region, switchTargets } = useRegion();
  const other = region === "KR" ? "US" : "KR";
  const target = switchTargets[pathname] ?? regionalSwitchFallback(pathname, other);

  if (region === "KR" && !isUsNavPublic()) {
    return null;
  }

  const label =
    other === "US"
      ? "United States (English)"
      : region === "US"
        ? "South Korea (Korean)"
        : "대한민국 (한국어)";
  return (
    <Link
      href={target}
      prefetch={false}
      className="inline-flex min-h-11 max-w-[9rem] items-center justify-center rounded-full border border-border bg-surface px-2.5 text-sm text-muted hover:text-ink sm:max-w-none sm:px-3"
      aria-label={
        `${other}: ${label} — ${region === "KR" ? "Switch to United States site" : "Switch to South Korea site"}`
      }
    >
      <span className="truncate sm:hidden">{other}</span>
      <span className="hidden sm:inline">{label}</span>
    </Link>
  );
}
