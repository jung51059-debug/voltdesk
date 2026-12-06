import Link from "next/link";
import { AmporyMark, AmporyWordmark } from "@/components/brand/ampory-mark";
import { getElectricalCategories, getFacilityCategories } from "@/lib/data/categories";
import { OFFICIAL_BLOG_HOME } from "@/lib/official-blog/config";

export function Footer() {
  const electrical = getElectricalCategories();
  const facility = getFacilityCategories();
  const electricalMid = Math.ceil(electrical.length / 2);
  const electricalCols = [electrical.slice(0, electricalMid), electrical.slice(electricalMid)];

  return (
    <footer className="mt-auto border-t border-border bg-card">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-12 sm:px-6 md:grid-cols-4">
        <div>
          <Link href="/" className="inline-flex items-center gap-2.5" aria-label="Ampory 홈">
            <AmporyMark className="size-9 shrink-0" />
            <AmporyWordmark className="text-base" />
          </Link>
          <p className="mt-3 text-sm leading-6 text-muted">전기·시설 실무를 위한 계산과 참고자료.</p>
        </div>
        <div>
          <p className="text-sm font-semibold">전기 계산</p>
          <div className="mt-3 grid grid-cols-2 gap-x-6">
            {electricalCols.map((col, index) => (
              <ul key={index} className="space-y-2 text-sm text-muted">
                {col.map((category) => (
                  <li key={category.id}>
                    <Link href={`/tools/categories/${category.slug}`} className="hover:text-primary">
                      {category.name}
                    </Link>
                  </li>
                ))}
              </ul>
            ))}
          </div>
        </div>
        <div>
          <p className="text-sm font-semibold">시설 관리</p>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            {facility.map((category) => (
              <li key={category.id}>
                <Link href={`/tools/categories/${category.slug}`} className="hover:text-primary">
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <p className="text-sm font-semibold">사이트</p>
          <ul className="mt-3 space-y-2 text-sm text-muted">
            <li>
              <Link href="/about" className="hover:text-primary">
                소개
              </Link>
            </li>
            <li>
              <Link href="/references" className="hover:text-primary">
                실무 참고
              </Link>
            </li>
            <li>
              <Link href="/resources/electrical-qr-card" className="hover:text-primary">
                현장 QR 카드
              </Link>
            </li>
            <li>
              <Link href="/privacy" className="hover:text-primary">
                개인정보 처리방침
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-primary">
                이용약관
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-primary">
                문의
              </Link>
            </li>
            <li>
              <Link href="/sources" className="hover:text-primary">
                참고 문헌·출처
              </Link>
            </li>
            <li>
              <a
                href={OFFICIAL_BLOG_HOME.KR.url}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-primary"
              >
                {OFFICIAL_BLOG_HOME.KR.label}
              </a>
              <p className="text-xs leading-5 text-muted/90">{OFFICIAL_BLOG_HOME.KR.description}</p>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border">
        <p className="mx-auto max-w-6xl px-4 py-4 text-xs leading-5 text-muted sm:px-6">
          계산 결과는 엔지니어링 보조 도구입니다. 실제 설계, 시공, 검사, 기기 선정에는 현장 조건과 적용 규정이 추가로
          필요합니다. 프로젝트별 법규·제조사 데이터를 반드시 확인하세요.
        </p>
      </div>
    </footer>
  );
}
