import { RegionDocument } from "@/components/layout/region-document";
import { inter } from "@/lib/fonts/inter";
import { noto } from "@/lib/fonts/korean";
export { metadata } from "@/components/layout/region-document";
export default function KrLayout({children}: {children: React.ReactNode}) {
  return <RegionDocument region="KR" fontClassName={`${inter.variable} ${noto.variable}`}>{children}</RegionDocument>;
}
