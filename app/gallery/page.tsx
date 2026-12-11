import Link from "next/link";
import { GalleryDisabledView } from "./_components/GalleryDisabledView";
import { GalleryShell } from "./_components/GalleryShell";
import { getCatalogRepository } from "@/lib/catalog/repository";
import { getGalleryDictionary } from "@/lib/gallery/dictionary";
import { isGalleryPublicActive } from "@/lib/gallery/visibility";
import { resolveLocale } from "@/lib/i18n/locale";

export const dynamic = "force-dynamic";

interface GalleryHomePageProps {
  readonly searchParams: Promise<{ lang?: string | string[] }>;
}

/** HP-01 (360 px 1 kolom) & HP-07 (tablet/desktop >= 600 px 2 kolom). */
export default async function GalleryHomePage({ searchParams }: GalleryHomePageProps) {
  const params = await searchParams;
  const locale = resolveLocale(params.lang);

  if (!isGalleryPublicActive()) {
    return <GalleryDisabledView locale={locale} currentPath="/gallery" />;
  }

  const dict = getGalleryDictionary(locale);
  const menus = await getCatalogRepository().listMenus();

  return (
    <GalleryShell locale={locale} currentPath="/gallery" showHomeLink={false}>
      <section className="space-y-3 bg-[#00305E] p-5 text-white md:px-8 md:py-7">
        <p className="text-xs font-bold uppercase tracking-widest text-[#F2B04A]">{dict.schoolEyebrow}</p>
        <div className="space-y-3 md:flex md:items-end md:justify-between md:gap-6 md:space-y-0">
          <div className="space-y-1.5">
            <h1 className="font-display text-3xl font-normal leading-tight md:text-4xl">{dict.brand}</h1>
            <p className="text-sm font-medium text-[#FFC46B]">{dict.motto}</p>
            <p className="max-w-xl text-sm text-[#C9D8E8]">{dict.heroSubtitle}</p>
          </div>
          <Link
            href={`/gallery/year?lang=${locale}`}
            className="inline-flex min-h-[44px] w-full shrink-0 items-center justify-center rounded-xl bg-[#F2B04A] px-6 text-sm font-bold text-[#001F3F] transition-colors hover:bg-[#f6ae54] md:w-auto"
          >
            {dict.findYourYear}
          </Link>
        </div>
      </section>

      <section className="space-y-3 p-4 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-bold text-[#00305E]">{dict.exploreTitle}</h2>
          <span className="text-xs font-medium text-[#526179]">{dict.collectionsSummary}</span>
        </div>

        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
          {menus.map((menu) => {
            const p0Count = menu.collections.filter((item) => !item.p1).length;
            return (
              <li key={menu.slug}>
                <Link
                  href={`/gallery/${menu.slug}?lang=${locale}`}
                  className="flex min-h-[44px] items-start justify-between gap-3 rounded-xl border border-[#C8D8EA] bg-white p-4 text-left transition-colors hover:border-[#00305E]"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-[#00305E] px-2 py-0.5 text-xs font-bold text-[#F2B04A]">
                        {String(menu.order).padStart(2, "0")}
                      </span>
                      <span className="text-xs font-semibold text-[#526179]">
                        {p0Count} {dict.collectionsUnit}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-[#00305E]">{menu.title[locale]}</h3>
                    <p className="text-xs leading-snug text-[#24334A]">{menu.tagline[locale]}</p>
                  </div>
                  <span aria-hidden="true" className="shrink-0 text-lg font-bold text-[#00305E]">
                    →
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>
    </GalleryShell>
  );
}
