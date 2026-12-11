import Link from "next/link";
import { GalleryDisabledView } from "../_components/GalleryDisabledView";
import { GalleryShell } from "../_components/GalleryShell";
import { getCatalogRepository } from "@/lib/catalog/repository";
import { formatYearLabel, listYears, parseYearParam, pickText } from "@/lib/content/filters";
import { getGalleryDictionary } from "@/lib/gallery/dictionary";
import { filterGalleryYearEntries, isGalleryPublicActive, listGalleryEntries } from "@/lib/gallery/visibility";
import { formatTranslationFallback } from "@/lib/i18n/dictionary";
import { resolveLocale } from "@/lib/i18n/locale";

export const dynamic = "force-dynamic";

interface GalleryYearPageProps {
  readonly searchParams: Promise<{
    lang?: string | string[];
    year?: string | string[];
    collection?: string | string[];
  }>;
}

/**
 * HP-04 Find Your Year & HP-05.2 Empty filter (AC-03.1..AC-03.4):
 * filter angkatan dinamis + filter koleksi yang bisa digabung, All years, dan Clear filters.
 */
export default async function GalleryYearPage({ searchParams }: GalleryYearPageProps) {
  const query = await searchParams;
  const locale = resolveLocale(query.lang);

  if (!isGalleryPublicActive()) {
    return <GalleryDisabledView locale={locale} currentPath="/gallery/year" />;
  }

  const dict = getGalleryDictionary(locale);
  const [entries, menus] = await Promise.all([listGalleryEntries(), getCatalogRepository().listMenus()]);
  const years = listYears(entries);

  const rawYear = Array.isArray(query.year) ? query.year[0] : query.year;
  const rawCollection = Array.isArray(query.collection) ? query.collection[0] : query.collection;

  const year = parseYearParam(rawYear, years);
  const collectionMap = new Map(
    menus.flatMap((menu) => menu.collections.map((item) => [item.slug, item.title[locale]] as const)),
  );
  const availableCollections = [...new Set(entries.map((entry) => entry.collectionSlug))];
  const selectedCollection =
    rawCollection && collectionMap.has(rawCollection) ? rawCollection : null;

  const filtered = filterGalleryYearEntries(entries, year, selectedCollection);

  const buildFilterHref = (nextYear: number | null, nextCollection: string | null) => {
    const params = new URLSearchParams();
    params.set("lang", locale);
    if (nextYear !== null) params.set("year", String(nextYear));
    if (nextCollection !== null) params.set("collection", nextCollection);
    return `/gallery/year?${params.toString()}`;
  };

  const detailOriginParams = new URLSearchParams();
  detailOriginParams.set("lang", locale);
  detailOriginParams.set("from", "year");
  if (year !== null) detailOriginParams.set("year", String(year));
  if (selectedCollection !== null) detailOriginParams.set("collection", selectedCollection);

  return (
    <GalleryShell
      locale={locale}
      currentPath="/gallery/year"
      currentQuery={{
        year: year === null ? undefined : String(year),
        collection: selectedCollection ?? undefined,
      }}
      backHref={`/gallery?lang=${locale}`}
    >
      <section className="space-y-4 p-4 md:p-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="text-2xl font-extrabold text-[#00305E]">{dict.findYourYear}</h1>
          {(year !== null || selectedCollection !== null) && (
            <Link
              href={`/gallery/year?lang=${locale}`}
              className="inline-flex min-h-[44px] items-center justify-center rounded-lg border border-[#C8D8EA] bg-white px-3.5 text-xs font-semibold text-[#00305E]"
            >
              {dict.clearFilters}
            </Link>
          )}
        </div>

        {/* Filter angkatan (AC-03.1 & AC-03.2) */}
        <div className="flex flex-wrap gap-2">
          <Link
            href={buildFilterHref(null, selectedCollection)}
            aria-current={year === null ? "true" : undefined}
            className={`inline-flex min-h-[44px] items-center justify-center rounded-full border px-4 text-xs font-bold ${
              year === null
                ? "border-[#00305E] bg-[#00305E] text-white"
                : "border-[#C8D8EA] bg-white text-[#00305E]"
            }`}
          >
            {dict.allYears}
          </Link>
          {years.map((candidate) => (
            <Link
              key={candidate}
              href={buildFilterHref(candidate, selectedCollection)}
              aria-current={year === candidate ? "true" : undefined}
              className={`inline-flex min-h-[44px] items-center justify-center rounded-full border px-4 text-xs font-bold ${
                year === candidate
                  ? "border-[#00305E] bg-[#00305E] text-white"
                  : "border-[#C8D8EA] bg-white text-[#00305E]"
              }`}
            >
              {formatYearLabel(candidate)} ({candidate})
            </Link>
          ))}
        </div>

        {/* Filter koleksi kombinasi (AC-03.2) */}
        <div className="flex flex-wrap gap-2">
          <Link
            href={buildFilterHref(year, null)}
            aria-current={selectedCollection === null ? "true" : undefined}
            className={`inline-flex min-h-[44px] items-center justify-center rounded-lg border px-3.5 text-xs font-semibold ${
              selectedCollection === null
                ? "border-[#F2B04A] bg-[#F2B04A] text-[#001F3F]"
                : "border-[#C8D8EA] bg-white text-[#24334A]"
            }`}
          >
            {dict.allCollections}
          </Link>
          {availableCollections.map((slug) => (
            <Link
              key={slug}
              href={buildFilterHref(year, slug)}
              aria-current={selectedCollection === slug ? "true" : undefined}
              className={`inline-flex min-h-[44px] items-center justify-center rounded-lg border px-3.5 text-xs font-semibold ${
                selectedCollection === slug
                  ? "border-[#F2B04A] bg-[#F2B04A] text-[#001F3F]"
                  : "border-[#C8D8EA] bg-white text-[#24334A]"
              }`}
            >
              {collectionMap.get(slug) ?? slug}
            </Link>
          ))}
        </div>

        {/* HP-05.2 Empty filter (AC-03.4) atau daftar hasil */}
        {filtered.length === 0 ? (
          <div className="mx-auto my-6 max-w-md space-y-3 rounded-xl border border-[#C8D8EA] bg-white p-6 text-center">
            <div
              aria-hidden="true"
              className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-[#C8D8EA] bg-[#F3F6FA] text-xl font-bold text-[#00305E]"
            >
              0
            </div>
            <h2 className="text-lg font-bold text-[#00305E]">{dict.emptyFilterTitle}</h2>
            <p className="text-sm text-[#24334A]">{dict.emptyFilterBody}</p>
            <Link
              href={`/gallery/year?lang=${locale}`}
              className="inline-flex min-h-[44px] w-full items-center justify-center rounded-xl bg-[#00305E] px-5 text-sm font-semibold text-white sm:w-auto"
            >
              {dict.clearFilters}
            </Link>
          </div>
        ) : (
          <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-4">
            {filtered.map((entry) => {
              const title = pickText(entry.title, locale);
              const summary = pickText(entry.shortSummary, locale);
              const fallback = title.fallbackLocale ?? summary.fallbackLocale;
              const colName = collectionMap.get(entry.collectionSlug) ?? entry.collectionSlug;

              return (
                <li key={entry.id}>
                  <Link
                    href={`/gallery/entry/${entry.id}?${detailOriginParams.toString()}`}
                    className="flex min-h-[44px] flex-col gap-1.5 rounded-xl border border-[#C8D8EA] bg-white p-4 text-left transition-colors hover:border-[#00305E]"
                  >
                    <span className="inline-block w-fit rounded bg-[#E8EFF7] px-2 py-0.5 text-[11px] font-bold text-[#00305E]">
                      {entry.year !== null ? `${formatYearLabel(entry.year)} · ` : ""}
                      {colName}
                    </span>
                    <h2 className="text-base font-bold text-[#00305E]">{title.value}</h2>
                    <p className="text-xs leading-snug text-[#24334A]">{summary.value}</p>
                    {fallback && (
                      <p className="text-[11px] italic text-[#526179]">
                        {formatTranslationFallback(locale, fallback)}
                      </p>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </GalleryShell>
  );
}
